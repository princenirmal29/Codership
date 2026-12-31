import { ExecutionContext, INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { Prisma } from "@prisma/client";
import request from "supertest";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { PrismaService } from "../prisma/prisma.service";
import { TasksController } from "./tasks.controller";
import { TasksService } from "./tasks.service";

describe("Task assignment and status HTTP contract", () => {
  let app: INestApplication;
  const missing = () => new Prisma.PrismaClientKnownRequestError("missing", { code: "P2025", clientVersion: "test" });
  const roles = new Map([["admin", "ADMIN"], ["member", "MEMBER"], ["other", "MEMBER"]]);
  const manager = (actor: string) => actor === "owner" || roles.get(actor) === "ADMIN";
  const reader = (actor: string) => actor === "owner" || roles.has(actor);
  let assigned: string | null;
  const prisma = { $transaction: jest.fn(), project: { findUnique: jest.fn() }, task: { findUnique: jest.fn(), update: jest.fn() } };
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [TasksService, { provide: PrismaService, useValue: prisma }],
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
    roles.set("member", "MEMBER");
    assigned = "member";
    prisma.$transaction.mockImplementation(action => action(prisma));
    prisma.task.findUnique.mockImplementation(({ where }) => Promise.resolve(where.id === "t1" && manager(where.project.OR[0].ownerId) ? { projectId: "p1" } : null));
    prisma.project.findUnique.mockImplementation(({ where }) => Promise.resolve(where.id === "p1" && reader(where.OR[0].ownerId) ? { id: "p1" } : null));
    prisma.task.update.mockImplementation(({ where, data }) => {
      const permitted = where.project ? manager(where.project.OR[0].ownerId) :
        manager(where.OR[0].project.OR[0].ownerId) || (assigned === where.OR[1].assigneeId && reader(where.OR[1].project.OR[0].ownerId));
      if (where.id !== "t1" || !permitted) return Promise.reject(missing());
      if ("assigneeId" in data) assigned = data.assigneeId;
      return Promise.resolve({ id: "t1", assigneeId: assigned, assignee: assigned ? { id: assigned, fullName: "Developer" } : null, ...data });
    });
  });
  const patch = (path: string, actor: string, body: object) => request(app.getHttpServer()).patch(path).set("x-test-user", actor).send(body);
  it.each(["owner", "admin"])("allows %s to assign, reassign and clear", async actor => {
    for (const assigneeId of ["owner", "other", "member", null]) {
      const res = await patch("/tasks/t1/assignee", actor, { assigneeId }).expect(200);
      expect(res.body.assigneeId).toBe(assigneeId);
      expect(prisma.task.update).toHaveBeenLastCalledWith(expect.objectContaining({ data: { assigneeId }, include: { assignee: { select: { id: true, fullName: true } } } }));
    }
    expect(prisma.$transaction).toHaveBeenCalledWith(expect.any(Function), { isolationLevel: "Serializable" });
  });
  it("rejects non-member assignee and inaccessible task before mutation", async () => {
    await patch("/tasks/t1/assignee", "owner", { assigneeId: "outsider" }).expect(400);
    await patch("/tasks/missing/assignee", "owner", { assigneeId: null }).expect(404);
    expect(prisma.task.update).not.toHaveBeenCalled();
  });
  it.each(["member", "outsider"])("denies assignment by %s", async actor => {
    await patch("/tasks/t1/assignee", actor, { assigneeId: "other" }).expect(404);
    expect(prisma.task.update).not.toHaveBeenCalled();
  });
  it.each([{}, { assigneeId: "" }, { assigneeId: 12 }, { assigneeId: ["member"] }, { assigneeId: "member", status: "DONE" }])("rejects malformed assignment %j", async body => {
    await patch("/tasks/t1/assignee", "owner", body).expect(400);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });
  it("lets assigned member change only status, with read membership checked", async () => {
    for (const status of ["IN_PROGRESS", "DONE", "TODO"]) {
      await patch("/tasks/t1/status", "member", { status }).expect(200);
      expect(prisma.task.update).toHaveBeenLastCalledWith(expect.objectContaining({ data: { status },
        where: { id: "t1", OR: [
          { project: { OR: [{ ownerId: "member" }, { members: { some: { userId: "member", role: "ADMIN" } } }] } },
          { assigneeId: "member", project: { OR: [{ ownerId: "member" }, { members: { some: { userId: "member" } } }] } },
        ] } }));
    }
    await patch("/tasks/t1", "member", { title: "Forbidden" }).expect(404);
    roles.delete("member");
    await patch("/tasks/t1/status", "member", { status: "DONE" }).expect(404);
  });
  it("manager can change any status; unassigned members and outsiders cannot", async () => {
    await patch("/tasks/t1/status", "other", { status: "DONE" }).expect(404);
    await patch("/tasks/t1/status", "outsider", { status: "DONE" }).expect(404);
    await patch("/tasks/t1/status", "owner", { status: "DONE" }).expect(200);
    await patch("/tasks/t1/status", "admin", { status: "TODO" }).expect(200);
    assigned = null;
    await patch("/tasks/t1/status", "member", { status: "IN_PROGRESS" }).expect(404);
  });
  it.each([{}, { status: null }, { status: "BAD" }, { status: "DONE", title: "Injected" }, { status: "DONE", assigneeId: "other" }])("rejects invalid status update %j", async body => {
    await patch("/tasks/t1/status", "member", body).expect(400);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });
  it("retries serialization conflict and reports a persistent conflict", async () => {
    const conflict = () => new Prisma.PrismaClientKnownRequestError("conflict", { code: "P2034", clientVersion: "test" });
    prisma.$transaction.mockRejectedValueOnce(conflict());
    await patch("/tasks/t1/assignee", "owner", { assigneeId: "member" }).expect(200);
    expect(prisma.$transaction).toHaveBeenCalledTimes(2);
    prisma.$transaction.mockRejectedValue(conflict());
    await patch("/tasks/t1/status", "member", { status: "DONE" }).expect(409);
  });
  it("requires authentication", async () => {
    await request(app.getHttpServer()).patch("/tasks/t1/assignee").send({ assigneeId: null }).expect(403);
    await request(app.getHttpServer()).patch("/tasks/t1/status").send({ status: "DONE" }).expect(403);
  });
});
