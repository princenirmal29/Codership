import type { DashboardPriority } from "@/types/dashboard";

interface PriorityBadgeProps {
  priority: DashboardPriority;
}

const variants = {
  High: {
    bg: "bg-red-100",
    text: "text-red-700",
  },

  Medium: {
    bg: "bg-yellow-100",
    text: "text-yellow-700",
  },

  Low: {
    bg: "bg-green-100",
    text: "text-green-700",
  },
};

export default function PriorityBadge({
  priority,
}: PriorityBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${variants[priority].bg} ${variants[priority].text}`}
    >
      {priority}
    </span>
  );
}