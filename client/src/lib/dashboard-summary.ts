import type { Project } from "../types/project";
import type { Task } from "../types/task";

export function summarizeTasks(tasks: readonly Task[]) {
  let done = 0, inProgress = 0, todo = 0;
  for (const task of tasks) {
    if (task.status === "DONE") done++;
    else if (task.status === "IN_PROGRESS") inProgress++;
    else if (task.status === "TODO") todo++;
  }
  const total = tasks.length;
  return { total, done, inProgress, todo, percent: total ? Math.round(done * 100 / total) : null };
}

const recentFirst = (a: { updatedAt: string; id: string }, b: { updatedAt: string; id: string }) =>
  b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id);

export function summarizeDashboard(projects: readonly Project[], tasks: readonly Task[], viewerId: string) {
  const byProject = new Map(projects.map(project => [project.id, [] as Task[]]));
  // Both endpoints enforce project membership; intersect their results so an
  // inconsistent pair of responses cannot introduce an unmatched task.
  const visible: Task[] = [];
  const seen = new Set<string>();
  for (const task of tasks) {
    const group = byProject.get(task.projectId);
    if (!group || seen.has(task.id)) continue;
    seen.add(task.id);
    group.push(task);
    visible.push(task);
  }
  const personal = visible.filter(task => task.assigneeId === viewerId).sort(recentFirst);
  const projectRows = [...projects].sort(recentFirst).map(project => ({
    project,
    progress: summarizeTasks(byProject.get(project.id) ?? []),
  }));
  const projectNames = new Map(projects.map(project => [project.id, project.name]));
  const asRow = (task: Task) => ({ task, projectName: projectNames.get(task.projectId) ?? "Project" });
  return {
    projectCount: projects.length,
    activeProjects: projects.filter(project => project.status === "ACTIVE").length,
    team: summarizeTasks(visible),
    personal: summarizeTasks(personal),
    projectRows,
    personalRows: personal.map(asRow),
    recentRows: visible.sort(recentFirst).slice(0, 4).map(asRow),
  };
}

export type DashboardSummary = ReturnType<typeof summarizeDashboard>;
export type ProjectSummaryRow = DashboardSummary["projectRows"][number];
export type TaskSummaryRow = DashboardSummary["personalRows"][number];
