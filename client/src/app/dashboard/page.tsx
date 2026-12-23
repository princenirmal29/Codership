import ProtectedRoute from "@/components/auth/ProtectedRoute";

import DashboardLayout from "@/layouts/DashboardLayout";
import HeroSection from "@/components/dashboard/HeroSection";
import StatsGrid from "@/components/dashboard/StatsGrid";
import DashboardAnalytics from "@/components/dashboard/DashboardAnalytics";
import ProjectTable from "@/components/dashboard/ProjectTable";
import TaskTable from "@/components/dashboard/TaskTable";

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <main className="space-y-8 p-8">
          <HeroSection />
          <p role="note" className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-700">
            Dashboard preview: statistics, activity and table rows are sample data, not your live project records yet.
          </p>
          <StatsGrid />
          <DashboardAnalytics />
          <ProjectTable />
          <TaskTable />
        </main>
      </DashboardLayout>
    </ProtectedRoute>
  );
}