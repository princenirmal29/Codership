import { parseClientOrigins } from "./cors";
import { Test } from "@nestjs/testing";
import request from "supertest";

describe("parseClientOrigins", () => {
  it("defaults to local development", () => {
    expect(parseClientOrigins()).toEqual(["http://localhost:3000"]);
  });
  it("normalizes and deduplicates explicit origins", () => {
    expect(parseClientOrigins(" https://example.test/, http://localhost:3000, https://example.test ")).toEqual([
      "https://example.test", "http://localhost:3000",
    ]);
  });
  it.each(["", "*", "https://*.example.test", "null", "ftp://example.test", "https://example.test/path", "https://user:pass@example.test", "https://example.test?q=1"])("rejects invalid origin %s", (origin) => {
    expect(() => parseClientOrigins(origin)).toThrow();
  });
});

describe("credentialed CORS", () => {
  it("allows configured origins and omits CORS headers for outsiders", async () => {
    const fixture = await Test.createTestingModule({}).compile();
    const app = fixture.createNestApplication();
    app.enableCors({
      origin: parseClientOrigins("http://localhost:3000,https://app.example.test"),
      credentials: true,
    });
    try {
      await app.init();
      const allowed = await request(app.getHttpServer())
        .options("/projects")
        .set("Origin", "https://app.example.test")
        .set("Access-Control-Request-Method", "POST");
      expect(allowed.status).toBe(204);
      expect(allowed.headers["access-control-allow-origin"]).toBe("https://app.example.test");
      expect(allowed.headers["access-control-allow-credentials"]).toBe("true");

      const blocked = await request(app.getHttpServer())
        .options("/projects")
        .set("Origin", "https://outsider.example.test")
        .set("Access-Control-Request-Method", "POST");
      expect(blocked.headers["access-control-allow-origin"]).toBeUndefined();
    } finally {
      await app.close();
    }
  });
});
