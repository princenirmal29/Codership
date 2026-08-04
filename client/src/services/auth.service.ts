import { api } from "./api";

export const AuthService = {
  signup: async (data: {
    fullName: string;
    email: string;
    password: string;
  }) => {
    const response = await api.post("/auth/signup", data);
    return response.data;
  },

  login: async (data: {
    email: string;
    password: string;
  }) => {
    const response = await api.post("/auth/login", data);
    return response.data;
  },

  logout: async () => {
    const response = await api.post("/auth/logout");
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },

  refresh: async (refreshToken: string) => {
    const response = await api.post("/auth/refresh", {
      refreshToken,
    });

    return response.data;
  },
};