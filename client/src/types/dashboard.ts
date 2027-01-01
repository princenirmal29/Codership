// Presentation models for the existing dashboard preview data.
// These are not API entities and must not be sent to project/task endpoints.
export type DashboardProjectStatus = "Active" | "Completed" | "Blocked" | "Pending" | "Archived";
export type DashboardTaskStatus = "Todo" | "In Progress" | "Completed";
export type DashboardPriority = "High" | "Medium" | "Low";

export interface DashboardProject {
  project: string;
  category: string;
  owner: string;
  initials: string;
  status: DashboardProjectStatus;
  priority: DashboardPriority;
  dueDate: string;
  progress: number;
}

export interface DashboardTask {
  title: string;
  project: string;
  assignee: string;
  initials: string;
  status: DashboardTaskStatus;
  priority: DashboardPriority;
  dueDate: string;
}
