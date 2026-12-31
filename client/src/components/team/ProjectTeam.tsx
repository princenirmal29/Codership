"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import RequestError from "@/components/ui/RequestError";
import RequestRow from "./RequestRow";
import { getApiErrorMessage } from "@/services/api-error";
import { teamService } from "@/services/team.service";
import type { Project } from "@/types/project";
import type { TeamMember, ProjectRequest, CollaboratorRole } from "@/types/team";

export default function ProjectTeam({ project, onMembershipChanged }: { project: Project; onMembershipChanged?: () => void }) {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [requests, setRequests] = useState<ProjectRequest[]>([]);
  const [accepting, setAccepting] = useState(project.acceptingApplications);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mutationError, setMutationError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const owner = project.viewerRole === "OWNER";
  const active = project.status === "ACTIVE";
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [nextMembers, nextRequests] = await Promise.all([
        teamService.members(project.id),
        owner ? teamService.projectRequests(project.id) : Promise.resolve([]),
      ]);
      setMembers(nextMembers);
      setRequests(nextRequests);
    } catch (err) {
      setMembers([]);
      setRequests([]);
      setError(getApiErrorMessage(err, "Unable to load project team"));
    } finally { setLoading(false); }
  }, [project.id, owner]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { setAccepting(project.acceptingApplications); }, [project.acceptingApplications]);
  async function perform(operation: () => Promise<void>, message: string) {
    setBusy(true); setMutationError(""); setNotice("");
    try {
      await operation();
      setNotice(message);
      await load();
      onMembershipChanged?.();
    } catch (err) {
      setMutationError(getApiErrorMessage(err, "Unable to update team"));
    } finally { setBusy(false); }
  }
  function invite(event: FormEvent) {
    event.preventDefault();
    void perform(async () => {
      await teamService.invite(project.id, email.trim());
      setEmail("");
    }, "Invitation sent in Codership.");
  }
  return (
    <section className="space-y-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm" aria-labelledby="team-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="team-title" className="text-lg font-semibold text-gray-900">Project Team</h2>
          <p className="mt-1 text-sm text-gray-500">Collaborators and access permissions. Your role: {project.viewerRole}.</p>
        </div>
        <Button type="button" size="sm" variant="outline" disabled={loading || busy} onClick={load}>Refresh team</Button>
      </div>
      {error && <RequestError message={error} onRetry={load} />}
      {mutationError && <RequestError message={mutationError} />}
      {notice && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      {loading ? <p className="text-sm text-gray-500">Loading team...</p> : !error && <>
        <ul className="space-y-2">
          {members.map(member => (
            <li key={member.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 p-4">
              <div className="min-w-0">
                <p className="break-words font-medium text-gray-900">{member.fullName}</p>
                <p className="text-sm text-gray-500">Joined {new Date(member.joinedAt).toLocaleDateString()}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">{member.role}</span>
                {owner && member.role !== "OWNER" && <>
                  <Button type="button" size="sm" variant="outline" disabled={busy}
                    onClick={() => void perform(async () => {
                      const role: CollaboratorRole = member.role === "ADMIN" ? "MEMBER" : "ADMIN";
                      await teamService.changeRole(project.id, member.id, role);
                    }, "Member role updated.")}>{member.role === "ADMIN" ? "Make member" : "Make admin"}</Button>
                  <Button type="button" size="sm" variant="danger" disabled={busy}
                    onClick={() => {
                      if (window.confirm(`Remove ${member.fullName} from this project?`))
                        void perform(() => teamService.remove(project.id, member.id), "Member removed.");
                    }}>Remove</Button>
                </>}
              </div>
            </li>
          ))}
        </ul>
        {owner && <div className="space-y-5 border-t border-gray-200 pt-5">
          <form onSubmit={invite} className="space-y-2">
            <label htmlFor="invite-email" className="font-medium text-gray-900">Invite a collaborator</label>
            <p className="text-sm text-gray-500">Use an existing account email. Invitations appear in Team, not in email.</p>
            <div className="flex flex-wrap gap-2">
              <input id="invite-email" type="email" value={email} onChange={e => setEmail(e.target.value)}
                maxLength={254} required disabled={!active || busy} placeholder="developer@example.com"
                className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm" />
              <Button type="submit" disabled={!active || busy}>Send invitation</Button>
            </div>
          </form>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gray-50 p-4">
            <div>
              <p className="font-medium text-gray-900">Accepting join requests</p>
              <p className="text-sm text-gray-500">{active ? "Allow other developers to discover and apply to this project." : "Only active projects can receive new requests."}</p>
            </div>
            <Button type="button" variant="outline" disabled={busy || (!active && !accepting)}
              onClick={() => void perform(async () => {
                await teamService.settings(project.id, !accepting);
                setAccepting(!accepting);
              }, accepting ? "Applications closed." : "Applications opened.")}>{accepting ? "Close applications" : "Open applications"}</Button>
          </div>
          <h3 className="font-semibold text-gray-900">Invitations and join requests</h3>
          {requests.length ? <ul className="space-y-2">{requests.map(request => (
            <RequestRow key={request.id} name={request.user.fullName} kind={request.kind} status={request.status}
              date={request.createdAt} active={active} busy={busy} canDecide={request.kind === "APPLICATION"}
              onDecision={decision => void perform(() => teamService.decide(request.id, decision), "Request updated.")} />
          ))}</ul> : <p className="text-sm text-gray-500">No collaboration requests yet.</p>}
        </div>}
      </>}
    </section>
  );
}
