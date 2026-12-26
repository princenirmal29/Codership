import { INestApplication, ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtModule, JwtService } from "@nestjs/jwt";
import { Test } from "@nestjs/testing";
import cookieParser from "cookie-parser";
import request from "supertest";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtStrategy } from "./strategies/jwt.strategy";
import { UsersService } from "../users/users.service";

type TestUser = { id: string; email: string; password: string; fullName: string; refreshToken: string | null };
const secret = "isolated-auth-session-test-secret-only";
const cookieValue = (cookies: string[], key: string) =>
  cookies.find((value) => value.startsWith(key + "="))!.split(";")[0];
const cookieHeader = (response: { headers: Record<string, unknown> }, key: string) =>
  cookieValue(response.headers["set-cookie"] as string[], key);

describe("Cookie session lifecycle", () => {
  let app: INestApplication;
  let jwt: JwtService;
  let users: TestUser[];

  beforeEach(async () => {
    users = [];
    const repository = {
      findByEmail: async (email: string) => users.find((u) => u.email === email),
      findById: async (id: string) => users.find((u) => u.id === id),
      createUser: async (data: Omit<TestUser, "id" | "refreshToken">) => {
        const user = { ...data, id: String(users.length + 1), refreshToken: null };
        users.push(user);
        return user;
      },
      updateRefreshToken: async (id: string, refreshToken: string) => {
        users.find((u) => u.id === id)!.refreshToken = refreshToken;
      },
      rotateRefreshToken: async (id: string, previous: string, next: string) => {
        const user = users.find((u) => u.id === id);
        if (!user || user.refreshToken !== previous) return false;
        user.refreshToken = next;
        return true;
      },
      clearSession: async (id: string, sid: string) => {
        const user = users.find((u) => u.id === id);
        if (user?.refreshToken?.startsWith(sid + ":")) user.refreshToken = null;
      },
    };
    const module = await Test.createTestingModule({
      imports: [JwtModule.register({ secret })],
      controllers: [AuthController],
      providers: [AuthService, JwtStrategy,
        { provide: UsersService, useValue: repository },
        { provide: ConfigService, useValue: { getOrThrow: () => secret } },
      ],
    }).compile();
    jwt = module.get(JwtService);
    app = module.createNestApplication();
    app.use(cookieParser());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterEach(async () => { await app.close(); });

  async function signup() {
    return request(app.getHttpServer()).post("/auth/signup")
      .send({ fullName: " Alex Test ", email: "Alex@EXAMPLE.test", password: "correct-password" });
  }

  async function login(password = "correct-password") {
    return request(app.getHttpServer()).post("/auth/login").send({ email: "alex@example.test", password });
  }

  it("registers safely, rejects duplicates and bad credentials, and returns a complete profile", async () => {
    const created = await signup();
    expect(created.status).toBe(201);
    expect(created.body).toEqual({ id: "1", fullName: "Alex Test", email: "alex@example.test" });
    expect(users[0].password).not.toBe("correct-password");
    expect((await signup()).status).toBe(409);
    expect((await login("wrong-password")).status).toBe(401);
    const loggedIn = await login();
    expect(loggedIn.status).toBe(200);
    expect(loggedIn.body).toEqual({ user: created.body });
    const cookies = loggedIn.headers["set-cookie"] as unknown as string[];
    expect(cookies.every((c) => c.includes("HttpOnly") && c.includes("SameSite=Lax"))).toBe(true);
    const profile = await request(app.getHttpServer()).get("/auth/me").set("Cookie", cookieValue(cookies, "accessToken"));
    expect(profile.body).toEqual(created.body);
  });

  it("rejects refresh-as-access and access-as-refresh, rotates and rejects replay", async () => {
    await signup();
    const loggedIn = await login();
    const access = cookieHeader(loggedIn, "accessToken");
    const refresh = cookieHeader(loggedIn, "refreshToken");
    const rawAccess = access.slice(access.indexOf("=") + 1);
    const rawRefresh = refresh.slice(refresh.indexOf("=") + 1);
    await request(app.getHttpServer()).get("/auth/me").set("Cookie", "accessToken=" + rawRefresh).expect(401);
    await request(app.getHttpServer()).post("/auth/refresh").set("Cookie", "refreshToken=" + rawAccess).expect(401);
    await request(app.getHttpServer()).post("/auth/refresh").send({ refreshToken: rawRefresh }).expect(401);
    const rotated = await request(app.getHttpServer()).post("/auth/refresh").set("Cookie", refresh).expect(200);
    expect(cookieHeader(rotated, "refreshToken")).not.toEqual(refresh);
    expect(rotated.body).toEqual({ message: "Session refreshed" });
    await request(app.getHttpServer()).post("/auth/refresh").set("Cookie", refresh).expect(401);
    await request(app.getHttpServer()).get("/auth/me").set("Cookie", cookieHeader(rotated, "accessToken")).expect(200);
  });

  it("revokes access and refresh on logout even with expired access; stale sessions cannot revoke a newer login", async () => {
    await signup();
    const first = await login();
    const second = await login();
    const access = cookieHeader(second, "accessToken");
    const refresh = cookieHeader(second, "refreshToken");
    await request(app.getHttpServer()).get("/auth/me").set("Cookie", cookieHeader(first, "accessToken")).expect(401);
    await request(app.getHttpServer()).post("/auth/logout").set("Cookie", cookieHeader(first, "refreshToken")).expect(200);
    await request(app.getHttpServer()).get("/auth/me").set("Cookie", access).expect(200);
    const { sub, sid, kind, jti } = jwt.decode(access.slice(access.indexOf("=") + 1));
    const expired = jwt.sign({ sub, sid, kind, jti }, { expiresIn: -1 });
    await request(app.getHttpServer()).get("/auth/me").set("Cookie", "accessToken=" + expired).expect(401);
    const loggedOut = await request(app.getHttpServer()).post("/auth/logout").set("Cookie", ["accessToken=" + expired, refresh]).expect(200);
    expect((loggedOut.headers["set-cookie"] as unknown as string[]).every((c) => c.includes("Expires=Thu, 01 Jan 1970"))).toBe(true);
    await request(app.getHttpServer()).get("/auth/me").set("Cookie", access).expect(401);
    await request(app.getHttpServer()).post("/auth/refresh").set("Cookie", refresh).expect(401);
    await request(app.getHttpServer()).post("/auth/logout").expect(200);
  });

  it("allows only one successful concurrent refresh", async () => {
    await signup();
    const refresh = cookieHeader(await login(), "refreshToken");
    const results = await Promise.all([1, 2].map(() => request(app.getHttpServer()).post("/auth/refresh").set("Cookie", refresh)));
    expect(results.map((r) => r.status).sort()).toEqual([200, 401]);
  });
});
