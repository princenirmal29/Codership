export function parseClientOrigins(value?: string): string[] {
  const origins = (value ?? "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (!origins.length) throw new Error("CLIENT_ORIGINS must contain at least one origin.");

  return [...new Set(origins.map((origin) => {
    let url: URL;
    try {
      url = new URL(origin);
    } catch {
      throw new Error("CLIENT_ORIGINS must contain absolute HTTP(S) origins.");
    }
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.hostname.includes("*") || url.username || url.password || url.pathname !== "/" ||
      url.search || url.hash
    ) {
      throw new Error("CLIENT_ORIGINS must contain only HTTP(S) origins without paths or credentials.");
    }
    return url.origin;
  }))];
}
