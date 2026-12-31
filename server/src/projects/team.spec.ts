import { ExecutionContext, INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { Prisma } from "@prisma/client";
import request from "supertest";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { PrismaService } from "../prisma/prisma.service";
import { TeamController } from "./team.controller";
import { TeamService } from "./team.service";

describe("Project team HTTP contract", () => {
  let app: INestApplication;
  const now = new Date("2026-12-29T00:00:00Z");
  const owner = { id: "owner", fullName: "Alex Owner" };
  const member = { id: "member", fullName: "Morgan Member" };
  const missing = () => new Prisma.PrismaClientKnownRequestError("missing", { code: "P2025", clientVersion: "test" });
  const prisma = { $transaction: jest.fn(), task: { updateMany: jest.fn() }, project: { findUnique: jest.fn() }, projectMember: { update: jest.fn(), delete: jest.fn() } };
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [TeamController],
      providers: [TeamService, { provide: PrismaService, useValue: prisma }],
    }).overrideGuard(JwtAuthGuard).useValue({
      canActivate(ctx: ExecutionContext) {
        const req = ctx.switchToHttp().getRequest();
        if (!req.headers["x-test-user"]) return false;
        req.user = { id: req.headers["x-test-user"] };
        return true;
      },
    }).compile();
    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });
  afterAll(async () => { await app.close(); });
  beforeEach(() => {
    jest.resetAllMocks();
    prisma.$transaction.mockImplementation(action => action(prisma));
    prisma.task.updateMany.mockResolvedValue({ count: 1 });
    prisma.project.findUnique.mockImplementation(({ where }) => {
      const actor = where.OR[0].ownerId;
      return Promise.resolve(where.id === "p1" && ["owner", "admin", "member"].includes(actor)
        ? { owner, createdAt: now, members: [{ user: member, role: "MEMBER", joinedAt: now }] } : null);
    });
    prisma.projectMember.update.mockImplementation(({ where, data }) =>
      where.project.ownerId === "owner" && where.projectId_userId.projectId === "p1" && where.projectId_userId.userId === "member"
        ? Promise.resolve({ user: member, role: data.role, joinedAt: now }) : Promise.reject(missing()));
    prisma.projectMember.delete.mockImplementation(({ where }) =>
      where.project.ownerId === "owner" && where.projectId_userId.projectId === "p1" && where.projectId_userId.userId === "member"
        ? Promise.resolve({ userId: "member" }) : Promise.reject(missing()));
  });
  const http = () => request(app.getHttpServer());
  it.each(["owner", "admin", "member"])("lists only public team fields for %s", async actor => {
    const result = await http().get("/projects/p1/members").set("x-test-user", actor).expect(200);
    expect(result.body).toEqual([
      { ...owner, role: "OWNER", joinedAt: now.toISOString() },
      { ...member, role: "MEMBER", joinedAt: now.toISOString() },
    ]);
    expect(prisma.project.findUnique).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: "p1", OR: [{ ownerId: actor }, { members: { some: { userId: actor } } }] },
      select: expect.objectContaining({ owner: { select: { id: true, fullName: true } },
        members: expect.objectContaining({ select: { role: true, joinedAt: true, user: { select: { id: true, fullName: true } } } }) }),
    }));
  });
  it("denies outsider and missing project", async () => {
    await http().get("/projects/p1/members").set("x-test-user", "outsider").expect(404);
    await http().get("/projects/missing/members").set("x-test-user", "owner").expect(404);
  });
  it("scopes management writes directly to owner, project and target", async () => {
    await http().patch("/projects/p1/members/member").set("x-test-user", "owner").send({ role: "ADMIN" }).expect(200);
    expect(prisma.projectMember.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { projectId_userId: { projectId: "p1", userId: "member" }, project: { ownerId: "owner" } }, data: { role: "ADMIN" },
    }));
    await http().delete("/projects/p1/members/member").set("x-test-user", "owner").expect(200, { id: "member" });
    expect(prisma.task.updateMany).toHaveBeenCalledWith({ where: { projectId: "p1", assigneeId: "member" }, data: { assigneeId: null } });
    expect(prisma.projectMember.delete).toHaveBeenCalledWith(expect.objectContaining({
      where: { projectId_userId: { projectId: "p1", userId: "member" }, project: { ownerId: "owner" } },
    }));
  });
  it.each(["member", "admin", "outsider"])("denies role/removal by %s", async actor => {
    await http().patch("/projects/p1/members/member").set("x-test-user", actor).send({ role: "ADMIN" }).expect(404);
    await http().delete("/projects/p1/members/member").set("x-test-user", actor).expect(404);
  });
  it("protects the owner and rejects missing target or forged project", async () => {
    await http().patch("/projects/p1/members/owner").set("x-test-user", "owner").send({ role: "MEMBER" }).expect(404);
    await http().delete("/projects/p1/members/owner").set("x-test-user", "owner").expect(404);
    expect(prisma.projectMember.update).not.toHaveBeenCalled();
    expect(prisma.projectMember.delete).not.toHaveBeenCalled();
    await http().patch("/projects/p2/members/member").set("x-test-user", "owner").send({ role: "MEMBER" }).expect(404);
    await http().delete("/projects/p1/members/missing").set("x-test-user", "owner").expect(404);
  });
  it.each([{ role: "OWNER" }, { role: null }, {}, { role: "ADMIN", userId: "other" }])("rejects invalid body %j", async body => {
    await http().patch("/projects/p1/members/member").set("x-test-user", "owner").send(body).expect(400);
    expect(prisma.projectMember.update).not.toHaveBeenCalled();
  });
  it("requires authentication", async () => {
    await http().get("/projects/p1/members").expect(403);
    await http().patch("/projects/p1/members/member").send({ role: "ADMIN" }).expect(403);
    await http().delete("/projects/p1/members/member").expect(403);
  });
});
