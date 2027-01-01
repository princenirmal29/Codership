import ChartCard from "./ChartCard";
import RecentActivity from "./RecentActivity";
import type { DashboardSummary } from "@/lib/dashboard-summary";

export default function DashboardAnalytics({ summary }: { summary: DashboardSummary }) {
  return (
    <section className="grid gap-6 xl:grid-cols-3">
      <div className="xl:col-span-2"><ChartCard summary={summary.team} /></div>
      <RecentActivity rows={summary.recentRows} />
    </section>
  );
}
