export type TaskStatus =
  | "TODO"
  | "IN_PROGRESS"
  | "DONE";

export type TaskPriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH";

export interface Task {
  id: string;

  title: string;

  description?: string | null;

  status: TaskStatus;

  priority: TaskPriority;

  projectId: string;
  project?: { id: string; name: string };
  assigneeId: string | null;
  assignee: { id: string; fullName: string } | null;

  createdAt: string;

  updatedAt: string;
}