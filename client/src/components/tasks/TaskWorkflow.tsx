"use client";

import { useState } from "react";
import { Task, TaskStatus } from "@/types/task";
import { TeamMember } from "@/types/team";
import { taskService } from "@/services/task.service";
import { teamService } from "@/services/team.service";
import { getApiErrorMessage } from "@/services/api-error";
import Button from "@/components/ui/Button";

export default function TaskWorkflow({ task, canManage, canChangeStatus, onUpdated }: {
  task: Task;
  canManage: boolean;
  canChangeStatus: boolean;
  onUpdated: (task: Task) => void;
}) {
  const [members, setMembers] = useState<TeamMember[] | null>(null);
  const [selected, setSelected] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function chooseAssignee() {
    setBusy(true);
    setError("");
    try {
      setMembers(await teamService.members(task.projectId));
      setSelected(task.assigneeId ?? "");
    } catch (err) { setError(getApiErrorMessage(err, "Unable to load team")); }
    finally { setBusy(false); }
  }

  async function mutate(operation: () => Promise<Task>) {
    setBusy(true);
    setError("");
    try {
      const updated = await operation();
      onUpdated({ ...updated, project: task.project });
      setMembers(null);
    } catch (err) { setError(getApiErrorMessage(err, "Unable to update task")); }
    finally { setBusy(false); }
  }

  return <div className="mt-3 flex flex-wrap items-center gap-3">
    {canChangeStatus && <label className="flex items-center gap-2 text-sm text-gray-600">
      Status
      <select aria-label={`Status for ${task.title}`} className="rounded-md border border-gray-300 p-2" value={task.status}
        disabled={busy} onChange={e => void mutate(() => taskService.changeStatus(task.id, e.target.value as TaskStatus))}>
        <option value="TODO">To do</option>
        <option value="IN_PROGRESS">In progress</option>
        <option value="DONE">Done</option>
      </select>
    </label>}
    {canManage && (members === null
      ? <Button type="button" size="sm" variant="outline" disabled={busy} onClick={chooseAssignee}>Assign task</Button>
      : <>
        <label className="flex items-center gap-2 text-sm text-gray-600">
          Assignee
          <select aria-label={`Assignee for ${task.title}`} className="rounded-md border border-gray-300 p-2" disabled={busy}
            value={selected} onChange={e => setSelected(e.target.value)}>
            <option value="">Unassigned</option>
            {members.map(member => <option key={member.id} value={member.id}>{member.fullName} ({member.role})</option>)}
          </select>
        </label>
        <Button type="button" size="sm" disabled={busy} onClick={() => void mutate(() => taskService.assign(task.id, selected || null))}>Save assignee</Button>
        <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => setMembers(null)}>Cancel</Button>
      </>)}
    {error && <p role="alert" className="w-full text-sm text-red-700">{error}</p>}
  </div>;
}
