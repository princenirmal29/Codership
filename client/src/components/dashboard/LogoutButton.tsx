"use client";

import { useState } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { getApiErrorMessage } from "@/services/api-error";

export default function LogoutButton() {
  const router = useRouter();
  const { logout } = useAuth();
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    setWorking(true);
    setError("");
    try {
      await logout();
      router.replace("/auth/login");
    } catch (err) {
      setError(getApiErrorMessage(err, "Logout failed. Please retry."));
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button type="button" variant="outline" size="sm" loading={working} onClick={handleLogout}>Logout</Button>
      {error && <p role="alert" className="max-w-64 text-xs text-red-600">{error}</p>}
    </div>
  );
}
