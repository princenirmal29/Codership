export type ProjectStatus =
  | "Active"
  | "Completed"
  | "Blocked"
  | "Pending";

export type ProjectPriority =
  | "High"
  | "Medium"
  | "Low";

export interface Project {
  project: string;
  category: string;
  owner: string;
  initials: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  dueDate: string;
  progress: number;
}