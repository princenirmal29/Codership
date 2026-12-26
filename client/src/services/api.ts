import axios, { type InternalAxiosRequestConfig } from "axios";

const apiBaseURL = (process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:3001").replace(/\/+$/, "");
const config = {
  baseURL: apiBaseURL,
  timeout: 15000,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
};

export const api = axios.create(config);
const sessionApi = axios.create(config);
export const SESSION_EXPIRED_EVENT = "codership:session-expired";
let refreshInFlight: Promise<void> | null = null;

export function refreshSession(): Promise<void> {
  if (!refreshInFlight) {
    refreshInFlight = sessionApi.post("/auth/refresh")
      .then(() => undefined)
      .finally(() => { refreshInFlight = null; });
  }
  return refreshInFlight;
}

function notifyExpired() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
}

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || error.response?.status !== 401 || !error.config) {
      return Promise.reject(error);
    }
    const request = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    const path = request.url?.split("?")[0] ?? "";
    if (/\/auth\/(login|signup|refresh|logout)\/?$/.test(path)) return Promise.reject(error);
    if (request._retry) {
      notifyExpired();
      return Promise.reject(error);
    }
    request._retry = true;
    try {
      await refreshSession();
    } catch (refreshError) {
      if (axios.isAxiosError(refreshError) && refreshError.response?.status === 401) notifyExpired();
      return Promise.reject(refreshError);
    }
    return api(request);
  },
);
