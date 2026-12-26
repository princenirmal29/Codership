"use client";

import { useAuth } from "@/providers/AuthProvider";
import SidebarItem from "./SidebarItem";
import {
  GENERAL_MENU,
  WORKSPACE_MENU,
  BOTTOM_MENU,
} from "@/constants/sidebar";

export default function Sidebar() {
  const { user } = useAuth();
  return (
    <aside className="w-[280px] border-r border-gray-200 bg-white">
      <div className="flex h-full flex-col px-5 py-6">
        {/* Logo */}
        <div className="mb-8 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-blue-600" />
          <span className="text-xl font-bold">Codership</span>
        </div>

        {/* General */}
        <div className="space-y-3">
          <p className="text-[11px] font-semibold uppercase text-gray-500">
            General
          </p>

          <div className="space-y-2">
            {GENERAL_MENU.map((item) => (
              <SidebarItem
                key={item.title}
                title={item.title}
                href={item.href}
                icon={item.icon}
              />
            ))}
          </div>
        </div>

        {/* Workspace */}
        <div className="mt-8 space-y-3">
          <p className="text-xs font-semibold uppercase text-gray-500">
            Workspace
          </p>

          <div className="space-y-2">
            {WORKSPACE_MENU.map((item) => (
              <SidebarItem
                key={item.title}
                title={item.title}
                href={item.href}
                icon={item.icon}
              />
            ))}
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-auto">
          <SidebarItem
            title={BOTTOM_MENU.title}
            href={BOTTOM_MENU.href}
            icon={BOTTOM_MENU.icon}
          />

          <div className="mt-6 flex items-center gap-3 border-t border-gray-200 pt-6">
            <div className="h-10 w-10 rounded-full bg-gray-300" />

            <div>
              <p className="text-sm font-semibold">{user?.fullName ?? "Developer"}</p>
              <p className="text-xs text-gray-500">
                {user?.email ?? ""}
              </p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}