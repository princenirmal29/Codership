import ChartCard from "./ChartCard";
import RecentActivity from "./RecentActivity";

export default function DashboardAnalytics() {
  return (
    <section className="grid grid-cols-3 gap-6">

      <div className="col-span-2">
        <ChartCard />
      </div>

      <div>
        <RecentActivity />
      </div>

    </section>
  );
}