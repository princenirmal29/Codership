import Link from "next/link";
import TaskRow from "./TaskRow";
import type { TaskSummaryRow } from "@/lib/dashboard-summary";

export default function TaskTable({ rows }: { rows: TaskSummaryRow[] }) {
  return (
    <section className="rounded-2xl border border-neutral-300 bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-300 px-6 py-5">
        <h2 className="text-lg font-semibold text-neutral-900">My recent tasks ({rows.length})</h2>
        <Link href="/tasks" className="text-sm font-medium text-primary hover:underline">View my tasks</Link>
      </div>
      {rows.length === 0 ? <p className="p-6 text-sm text-neutral-500">Tasks assigned to you will appear here.</p> : (
        <div className="overflow-x-auto"><table className="w-full text-left">
          <thead><tr className="border-b border-neutral-300">{["Task", "Status", "Priority", "Updated"].map(label => <th key={label} scope="col" className="px-6 py-4 text-sm font-semibold text-neutral-700">{label}</th>)}</tr></thead>
          <tbody>{rows.slice(0, 6).map(row => <TaskRow key={row.task.id} {...row} />)}</tbody>
        </table></div>
      )}
    </section>
  );
}
