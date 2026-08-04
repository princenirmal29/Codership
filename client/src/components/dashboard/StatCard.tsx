import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  description: string;

  icon: LucideIcon;

  theme: "primary" | "warning" | "purple" | "success";
}

const themes = {
  primary: {
    bg: "bg-blue-100",
    icon: "text-blue-600",
  },

  warning: {
    bg: "bg-orange-100",
    icon: "text-orange-600",
  },

  purple: {
    bg: "bg-purple-100",
    icon: "text-purple-600",
  },

  success: {
    bg: "bg-green-100",
    icon: "text-green-600",
  },
};

export default function StatCard({
  title,
  value,
  change,
  description,
  icon: Icon,
  theme,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-neutral-300 bg-card p-6 shadow-md">

      <div className="mb-6 flex items-center justify-between">

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-full ${themes[theme].bg}`}
        >
          <Icon
            size={20}
            className={themes[theme].icon}
          />
        </div>

        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
          {change}
        </span>

      </div>

      <h2 className="text-[32px] font-bold leading-10 text-neutral-900">
        {value}
      </h2>

      <p className="mt-1 text-sm font-medium text-neutral-700">
        {title}
      </p>

      <p className="mt-3 text-xs text-neutral-500">
        {description}
      </p>

    </div>
  );
}