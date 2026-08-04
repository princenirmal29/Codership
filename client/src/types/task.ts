export type TaskStatus =
  | "Todo"
  | "In Progress"
  | "Completed";

export type TaskPriority =
  | "High"
  | "Medium"
  | "Low";

export interface Task {
  title: string;
  assignee: string;
  initials: string;
  project: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
}

