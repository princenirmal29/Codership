import type { DashboardProjectStatus, DashboardTaskStatus } from "@/types/dashboard";

interface StatusBadgeProps {
  status: DashboardProjectStatus | DashboardTaskStatus;
}

const variants: Record<
  DashboardProjectStatus | DashboardTaskStatus,
  { bg: string; text: string }
>  = {
  Active: {
    bg: "bg-green-100",
    text: "text-green-700",
  },

  Completed: {
    bg: "bg-blue-100",
    text: "text-blue-700",
  },

  Archived: {
    bg: "bg-gray-100",
    text: "text-gray-700",
  },
  Blocked: {
    bg: "bg-red-100",
    text: "text-red-700",
  },

  Pending: {
    bg: "bg-yellow-100",
    text: "text-yellow-700",
  },

  Todo: {
    bg: "bg-gray-100",
    text: "text-gray-700",
  },

  "In Progress": {
    bg: "bg-blue-100",
    text: "text-blue-700",
  },
};

export default function StatusBadge({
  status,
}: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${variants[status].bg} ${variants[status].text}`}
    >
      {status}
    </span>
    
  );
}