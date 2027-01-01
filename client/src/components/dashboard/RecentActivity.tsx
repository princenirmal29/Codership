import Link from "next/link";
import type { TaskSummaryRow } from "@/lib/dashboard-summary";

export default function RecentActivity({ rows }: { rows: TaskSummaryRow[] }) {
  return (
    <section className="rounded-2xl border border-neutral-300 bg-card p-6 shadow-sm">
      <h2 className="text-lg font-semibold">Recently updated tasks</h2>
      <p className="mt-1 text-xs text-neutral-500">Last saved task records, not an activity log.</p>
      {rows.length === 0 ? <p className="mt-5 text-sm text-neutral-500">No task updates yet.</p> : (
        <ul className="mt-5 space-y-4">
          {rows.map(({ task, projectName }) => <li key={task.id} className="min-w-0">
            <Link href={`/projects/${task.projectId}`} className="break-words text-sm font-medium text-primary hover:underline">{task.title}</Link>
            <p className="break-words text-xs text-neutral-500">{projectName}</p>
            <time dateTime={task.updatedAt} className="text-xs text-neutral-500">{new Date(task.updatedAt).toLocaleString()}</time>
          </li>)}
        </ul>
      )}
    </section>
  );
}
