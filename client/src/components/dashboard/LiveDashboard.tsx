"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { projectService } from "@/services/project.service";
import { taskService } from "@/services/task.service";
import { getApiErrorMessage } from "@/services/api-error";
import { summarizeDashboard, type DashboardSummary } from "@/lib/dashboard-summary";
import CreateProjectModal from "@/components/projects/CreateProjectModal";
import RequestError from "@/components/ui/RequestError";
import HeroSection from "./HeroSection";
import StatsGrid from "./StatsGrid";
import DashboardAnalytics from "./DashboardAnalytics";
import ProjectTable from "./ProjectTable";
import TaskTable from "./TaskTable";

type LoadResult =
  | { request: number; data: DashboardSummary; error?: never }
  | { request: number; error: string; data?: never };

export default function LiveDashboard() {
  const { user } = useAuth();
  return user ? <DashboardContent key={user.id} userId={user.id} fullName={user.fullName} /> : null;
}

function DashboardContent({ userId, fullName }: { userId: string; fullName: string }) {
  const [request, setRequest] = useState(0);
  const [result, setResult] = useState<LoadResult | null>(null);
  const [creating, setCreating] = useState(false);
  const refresh = () => setRequest(value => value + 1);

  useEffect(() => {
    let active = true;
    Promise.all([projectService.getProjects(), taskService.getAllTasks()])
      .then(([projects, tasks]) => {
        if (active) setResult({ request, data: summarizeDashboard(projects, tasks, userId) });
      })
      .catch(error => {
        if (active) setResult({ request, error: getApiErrorMessage(error, "Failed to load dashboard") });
      });
    return () => { active = false; };
  }, [request, userId]);

  const current = result?.request === request ? result : null;
  return (
    <div className="space-y-8">
      <HeroSection fullName={fullName} onCreate={() => setCreating(true)} onRefresh={refresh} loading={!current} />
      {!current ? (
        <p role="status" className="rounded-xl border border-neutral-200 bg-white p-8 text-center text-neutral-500">Loading dashboard...</p>
      ) : current.error !== undefined ? (
        <RequestError message={current.error} onRetry={refresh} />
      ) : current.data ? (
        <>
          <p className="text-sm text-neutral-500">Showing projects you own or have joined, including completed and archived projects. Task progress reflects workflow status, not contribution approval.</p>
          <StatsGrid summary={current.data} />
          <DashboardAnalytics summary={current.data} />
          <ProjectTable rows={current.data.projectRows} />
          <TaskTable rows={current.data.personalRows} />
        </>
      ) : null}
      {creating && <CreateProjectModal onClose={() => setCreating(false)} onCreated={refresh} />}
    </div>
  );
}
