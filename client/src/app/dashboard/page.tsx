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
          <StatsGrid />
          <DashboardAnalytics />
          <ProjectTable />
          <TaskTable />
        </main>
      </DashboardLayout>
    </ProtectedRoute>
  );
}