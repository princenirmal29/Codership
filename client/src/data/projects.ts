import type { DashboardProject } from "@/types/dashboard";

export const projects: DashboardProject[] = [
  {
    project: "Codership",
    category: "Web Platform",
    owner: "Prince",
    initials: "PR",
    status: "Active",
    priority: "High",
    dueDate: "25 Jul 2026",
    progress: 72,
  },
  {
    project: "Connectify",
    category: "Professional Network",
    owner: "Anne",
    initials: "AN",
    status: "Completed",
    priority: "Medium",
    dueDate: "02 Aug 2026",
    progress: 100,
  },
  {
    project: "AI Resume Builder",
    category: "AI Tool",
    owner: "John",
    initials: "JO",
    status: "Blocked",
    priority: "Low",
    dueDate: "10 Aug 2026",
    progress: 38,
  },
];

