import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardLayout from "@/layouts/DashboardLayout";
import LiveDashboard from "@/components/dashboard/LiveDashboard";

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <LiveDashboard />
      </DashboardLayout>
    </ProtectedRoute>
  );
}
