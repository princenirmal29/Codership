import { api, refreshSession } from "./api";
import type { User } from "@/types/auth.types";

export const AuthService = {
  async signup(data: { fullName: string; email: string; password: string }): Promise<User> {
    const response = await api.post<User>("/auth/signup", data);
    return response.data;
  },
  async login(data: { email: string; password: string }): Promise<{ user: User }> {
    const response = await api.post<{ user: User }>("/auth/login", data);
    return response.data;
  },
  async logout(): Promise<void> {
    await api.post("/auth/logout");
  },
  async getProfile(): Promise<User> {
    const response = await api.get<User>("/auth/me");
    return response.data;
  },
  refresh: refreshSession,
};
