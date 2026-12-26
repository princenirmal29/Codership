"use client";

import { type ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import RequestError from "@/components/ui/RequestError";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { loading, isAuthenticated, sessionError, fetchCurrentUser } = useAuth();

  useEffect(() => {
    if (!loading && !isAuthenticated && !sessionError) router.replace("/auth/login");
  }, [loading, isAuthenticated, sessionError, router]);

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
  if (sessionError && !isAuthenticated) {
    return <div className="mx-auto mt-20 max-w-lg p-4"><RequestError message={sessionError} onRetry={fetchCurrentUser} /></div>;
  }
  return isAuthenticated ? <>{children}</> : null;
}
