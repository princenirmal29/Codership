"use client";

import {
  Bell,
  ChevronDown,
  CircleHelp,
  Menu,
  Plus,
} from "lucide-react";

import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import SearchInput from "@/components/ui/SearchInput";
import Avatar from "@/components/ui/Avatar";
import { useAuth } from "@/providers/AuthProvider";
import LogoutButton from "@/components/dashboard/LogoutButton";
export default function Navbar() {
  const { user } = useAuth();
  const initials = user?.fullName.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "U";
  return (

<header className="h-[72px] border-b border-gray-200 bg-white px-6">
  <div className="flex h-full items-center justify-between">

    <div className="flex items-center gap-4">
      <IconButton>
        <Menu size={20}/>
      </IconButton>

      <h1 className="text-[18px] font-semibold leading-7 text-neutral-900">
        Dashboard
      </h1>
    </div>

    <div className="flex items-center gap-4">

      <SearchInput placeholder="Search..." />

      <Button leftIcon={<Plus size={18} />}>
        New Project
      </Button>

      <div className="relative">

        <IconButton>
          <Bell size={20}/>
        </IconButton>

        <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-semibold text-white">
          3
        </span>

      </div>

      <IconButton>
        <CircleHelp size={20}/>
      </IconButton>

     <button className="flex items-center gap-2 rounded-xl px-2 py-1 transition hover:bg-gray-50">

        <Avatar initials={initials}/>

        <span className="text-sm font-medium">
          {user?.fullName ?? "Developer"}
        </span>

        <ChevronDown size={18}/>

      </button>
      <LogoutButton />

    </div>

  </div>
</header>
  );
}