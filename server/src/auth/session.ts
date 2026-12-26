import { createHash, randomUUID } from "node:crypto";

export const ACCESS_SECONDS = 15 * 60;
export const REFRESH_SECONDS = 7 * 24 * 60 * 60;

export type TokenClaims = {
  sub: string;
  sid: string;
  kind: "access" | "refresh";
  jti: string;
};

export function sessionValue(sid: string, token: string) {
  return sid + ":" + createHash("sha256").update(token).digest("hex");
}

export function newSessionId() {
  return randomUUID();
}

export function isTokenClaims(value: unknown, kind: TokenClaims["kind"]): value is TokenClaims {
  if (!value || typeof value !== "object") return false;
  const claims = value as Partial<TokenClaims>;
  return claims.kind === kind &&
    typeof claims.sub === "string" && !!claims.sub &&
    typeof claims.sid === "string" && /^[0-9a-f-]{36}$/i.test(claims.sid) &&
    typeof claims.jti === "string" && !!claims.jti;
}
