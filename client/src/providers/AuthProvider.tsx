"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

import { AuthContextType } from "@/types/auth.types";
import { AuthService } from "@/services/auth.service";
import { User } from "@/types/auth.types";

export const AuthContext =
  createContext<AuthContextType | null>(null);

  interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [user, setUser] =
    useState<User | null>(null);

  const [loading, setLoading] =
    useState(true);

    const fetchCurrentUser = async () => {
  try {

    const user = await AuthService.getProfile();

    setUser(user);
  } catch (error) {

    setUser(null);
  } finally {
    setLoading(false);
  }
};

const logout = async () => {
  await AuthService.logout();

  setUser(null);
};

useEffect(() => {
  fetchCurrentUser();
}, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,

        fetchCurrentUser,

        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within AuthProvider",
    );
  }

  return context;
}