"use client";

import axios from "axios";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { AuthContextType, User } from "@/types/auth.types";
import { AuthService } from "@/services/auth.service";
import { SESSION_EXPIRED_EVENT } from "@/services/api";
import { getApiErrorMessage } from "@/services/api-error";

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState("");
  const generation = useRef(0);

  const setAuthenticatedUser = useCallback((next: User | null) => {
    generation.current++;
    setUser(next);
    setSessionError("");
    setLoading(false);
  }, []);

  const fetchCurrentUser = useCallback(async () => {
    const current = ++generation.current;
    try {
      const profile = await AuthService.getProfile();
      if (generation.current === current) {
        setUser(profile);
        setSessionError("");
      }
    } catch (error) {
      if (generation.current !== current) return;
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        setUser(null);
        setSessionError("");
      } else {
        setSessionError(getApiErrorMessage(error, "Unable to verify your session"));
      }
    } finally {
      if (generation.current === current) setLoading(false);
    }
  }, []);

  const logout = async () => {
    await AuthService.logout();
    setAuthenticatedUser(null);
  };

  useEffect(() => {
    let active = true;
    const onExpired = () => setAuthenticatedUser(null);
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    // Defer the initial network request until this effect is mounted; the
    // cleanup also cancels the unused first mount in React Strict Mode.
    queueMicrotask(() => { if (active) void fetchCurrentUser(); });
    return () => {
      active = false;
      window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
    };
  }, [fetchCurrentUser, setAuthenticatedUser]);

  return (
    <AuthContext.Provider value={{
      user, loading, sessionError, isAuthenticated: !!user,
      fetchCurrentUser, setAuthenticatedUser, logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
