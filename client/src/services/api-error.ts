import axios from "axios";

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) return fallback;

  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return "The server took too long to respond. Please try again.";
  }
  if (!error.response) {
    return "Could not connect to the server. Check your connection and try again.";
  }

  const { status, data } = error.response;
  if (status >= 500) return "The server could not complete your request. Please try again.";
  if (status === 401) return "Your session is invalid or your credentials are incorrect.";
  if (status === 403) return "You do not have permission to perform this action.";
  if (status === 429) return "Too many requests. Please try again later.";

  const message = data && typeof data === "object" ? data.message : undefined;
  if (typeof message === "string" && message.trim()) return message;
  if (Array.isArray(message)) {
    const messages = message.filter((item): item is string => typeof item === "string" && !!item.trim());
    if (messages.length) return messages.join(". ");
  }
  return fallback;
}
