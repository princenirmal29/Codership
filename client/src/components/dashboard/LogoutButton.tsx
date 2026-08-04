"use client";

import { useAuth } from "@/providers/AuthProvider";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { AuthService } from "@/services/auth.service";

export default function LogoutButton() {
  const router = useRouter();
  const { logout } = useAuth();

  const handleLogout = async () => {
  try {
    await logout();
  } finally {
    router.replace("/auth/login");
  }
};

  return (
    <Button onClick={handleLogout}>
      Logout
    </Button>
  );
}