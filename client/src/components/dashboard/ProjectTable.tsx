import Link from "next/link";
import ProjectRow from "./ProjectRow";
import type { ProjectSummaryRow } from "@/lib/dashboard-summary";

export default function ProjectTable({ rows }: { rows: ProjectSummaryRow[] }) {
  return (
    <section className="rounded-2xl border border-neutral-300 bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-300 px-6 py-5">
        <h2 className="text-lg font-semibold text-neutral-900">Recent projects ({rows.length})</h2>
        <Link href="/projects" className="text-sm font-medium text-primary hover:underline">View all projects</Link>
      </div>
      {rows.length === 0 ? <p className="p-6 text-sm text-neutral-500">Create or join a project to see its progress here.</p> : (
        <div className="overflow-x-auto"><table className="w-full text-left">
          <thead><tr className="border-b border-neutral-300">{["Project", "Your role", "Status", "Tasks done"].map(label => <th key={label} scope="col" className="px-6 py-4 text-sm font-semibold text-neutral-700">{label}</th>)}</tr></thead>
          <tbody>{rows.slice(0, 6).map(row => <ProjectRow key={row.project.id} {...row} />)}</tbody>
        </table></div>
      )}
    </section>
  );
}
