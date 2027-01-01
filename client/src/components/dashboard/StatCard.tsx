import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  theme: "primary" | "warning" | "purple" | "success";
}
const themes = {
  primary: "bg-blue-100 text-blue-600",
  warning: "bg-orange-100 text-orange-600",
  purple: "bg-purple-100 text-purple-600",
  success: "bg-green-100 text-green-600",
};

export default function StatCard({ title, value, description, icon: Icon, theme }: StatCardProps) {
  return (
    <div className="min-w-0 rounded-2xl border border-neutral-300 bg-card p-6 shadow-sm">
      <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-full ${themes[theme]}`}><Icon size={20} aria-hidden="true" /></div>
      <p className="text-sm font-medium text-neutral-700">{title}</p>
      <h2 className="text-[32px] font-bold leading-10 text-neutral-900">{value}</h2>
      <p className="mt-3 text-xs text-neutral-500">{description}</p>
    </div>
  );
}
