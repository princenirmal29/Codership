import {
  LayoutDashboard,
  FolderKanban,
  ClipboardList,
  BarChart3,
  Users,
  Calendar,
  FileText,
  Settings,
} from "lucide-react";

export const GENERAL_MENU = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    href: "/dashboard",
  },
  {
    title: "Projects",
    icon: FolderKanban,
    href: "/projects",
  },
  {
    title: "Tasks",
    icon: ClipboardList,
    href: "/tasks",
  },
  {
    title: "Analytics",
    icon: BarChart3,
    href: "/analytics",
  },
];

export const WORKSPACE_MENU = [
  {
    title: "Team",
    icon: Users,
    href: "/team",
  },
  {
    title: "Calendar",
    icon: Calendar,
    href: "/calendar",
  },
  {
    title: "Documents",
    icon: FileText,
    href: "/documents",
  },
];

export const BOTTOM_MENU = {
  title: "Settings",
  icon: Settings,
  href: "/settings",
};