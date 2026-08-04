import Link from "next/link";
import { LucideIcon } from "lucide-react";

type SidebarItemProps = {
  title: string;
  href: string;
  icon: LucideIcon;
};

export default function SidebarItem({
  title,
  href,
  icon: Icon,
}: SidebarItemProps) {
  return (
    <Link
      href={href}
      className="
        flex
        h-11
        items-center
        gap-3
        rounded-lg
        px-3
        text-sm
        font-medium
        text-gray-700
        hover:bg-gray-100
      "
    >
      <Icon size={20} />

      <span>{title}</span>
    </Link>
  );
}