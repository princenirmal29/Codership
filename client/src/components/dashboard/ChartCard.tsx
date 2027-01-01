import type { DashboardSummary } from "@/lib/dashboard-summary";

export default function ChartCard({ summary }: { summary: DashboardSummary["team"] }) {
  const segments = [
    { title: "Done", count: summary.done, color: "bg-green-600" },
    { title: "In progress", count: summary.inProgress, color: "bg-blue-500" },
    { title: "To do", count: summary.todo, color: "bg-neutral-300" },
  ];
  return (
    <div className="rounded-2xl border border-neutral-300 bg-card p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-neutral-900">Team task progress</h2>
      <p className="mt-1 text-sm text-neutral-500">Current status of all tasks in your projects.</p>
      {summary.total === 0 ? <p className="py-10 text-sm text-neutral-500">No tasks to measure yet.</p> : (
        <div className="mt-6 space-y-5">
          <div aria-hidden="true" className="flex h-6 overflow-hidden rounded-full bg-neutral-100">
            {segments.map(segment => <div key={segment.title} className={segment.color} style={{ width: `${segment.count * 100 / summary.total}%` }} />)}
          </div>
          <ul className="grid gap-4 sm:grid-cols-3">
            {segments.map(segment => <li key={segment.title} className="flex items-center gap-2 text-sm"><span aria-hidden="true" className={`h-3 w-3 rounded-full ${segment.color}`} />{segment.title}: <strong>{segment.count}</strong></li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
