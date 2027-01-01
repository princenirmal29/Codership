import { Check, FolderOpen, ClipboardList, TrendingUp } from "lucide-react";
import StatCard from "./StatCard";
import type { DashboardSummary } from "@/lib/dashboard-summary";

export default function StatsGrid({ summary }: { summary: DashboardSummary }) {
  return (
    <section aria-label="Workspace totals" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard title="Total projects" value={String(summary.projectCount)} description={`${summary.activeProjects} active`} icon={FolderOpen} theme="primary" />
      <StatCard title="Team tasks" value={String(summary.team.total)} description={`${summary.team.done} completed across your projects`} icon={Check} theme="success" />
      <StatCard title="Task completion" value={summary.team.percent === null ? "—" : `${summary.team.percent}%`} description={summary.team.total ? `${summary.team.done} of ${summary.team.total} tasks done` : "No tasks yet"} icon={TrendingUp} theme="warning" />
      <StatCard title="My open tasks" value={String(summary.personal.total - summary.personal.done)} description={`${summary.personal.done} of ${summary.personal.total} assigned tasks done`} icon={ClipboardList} theme="purple" />
    </section>
  );
}
