"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/layouts/DashboardLayout";
import Button from "@/components/ui/Button";
import RequestError from "@/components/ui/RequestError";
import RequestRow from "@/components/team/RequestRow";
import { getApiErrorMessage } from "@/services/api-error";
import { teamService } from "@/services/team.service";
import { projectService } from "@/services/project.service";
import type { MyRequest, OpenProject } from "@/types/team";
import type { Project } from "@/types/project";

export default function TeamPage() {
  const [requests, setRequests] = useState<MyRequest[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [discovery, setDiscovery] = useState<OpenProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [mutationError, setMutationError] = useState("");
  const [notice, setNotice] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [nextRequests, nextProjects, nextDiscovery] = await Promise.all([
        teamService.myRequests(), projectService.getProjects(), teamService.discover(),
      ]);
      setRequests(nextRequests); setProjects(nextProjects); setDiscovery(nextDiscovery);
    } catch (err) {
      setRequests([]); setProjects([]); setDiscovery([]);
      setError(getApiErrorMessage(err, "Unable to load collaboration workspace"));
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  async function perform(operation: () => Promise<void>, message: string) {
    setBusy(true); setMutationError(""); setNotice("");
    try {
      await operation();
      setNotice(message);
      await load();
    } catch (err) { setMutationError(getApiErrorMessage(err, "Unable to update request")); }
    finally { setBusy(false); }
  }
  const pending = new Set(requests.filter(request => request.status === "PENDING").map(request => request.projectId));
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h1 className="text-3xl font-bold text-gray-900">Team</h1><p className="mt-1 text-gray-500">Your project teams, invitations and opportunities to collaborate.</p></div>
          <Button type="button" variant="outline" disabled={busy || loading} onClick={load}>Refresh</Button>
        </div>
        {error && <RequestError message={error} onRetry={load} />}
        {mutationError && <RequestError message={mutationError} />}
        {notice && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
        {loading ? <p className="text-gray-500">Loading collaboration workspace...</p> : !error && <>
          <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold">My invitations and applications</h2>
            {requests.length ? <ul className="space-y-2">{requests.map(request => (
              <RequestRow key={request.id} name={request.project.name} kind={request.kind} status={request.status}
                date={request.createdAt} active={request.project.status === "ACTIVE"} busy={busy}
                canDecide={request.kind === "INVITATION"}
                onDecision={decision => void perform(() => teamService.decide(request.id, decision), "Request updated.")} />
            ))}</ul> : <p className="text-sm text-gray-500">No invitations or applications yet.</p>}
          </section>
          <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold">My project teams</h2>
            {projects.length ? <ul className="space-y-2">{projects.map(project => (
              <li key={project.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 p-4">
                <div><p className="font-medium">{project.name}</p><p className="text-xs text-gray-500">{project.viewerRole}</p></div>
                <Link href={`/projects/${project.id}#team-title`} className="font-medium text-blue-600 hover:underline">Open project team</Link>
              </li>
            ))}</ul> : <p className="text-sm text-gray-500">You are not on a team yet.</p>}
          </section>
          <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Projects open to collaboration</h2>
            {discovery.length ? <ul className="space-y-2">{discovery.map(project => (
              <li key={project.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 p-4">
                <span className="font-medium">{project.name}</span>
                <Button type="button" size="sm" disabled={busy || pending.has(project.id)}
                  onClick={() => void perform(() => teamService.apply(project.id), "Join request sent.")}>{pending.has(project.id) ? "Request pending" : "Request to join"}</Button>
              </li>
            ))}</ul> : <p className="text-sm text-gray-500">No open projects available at the moment.</p>}
          </section>
        </>}
      </div>
    </DashboardLayout>
  );
}
