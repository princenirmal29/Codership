import { ExecutionContext, INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { Prisma } from "@prisma/client";
import request from "supertest";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { PrismaService } from "../prisma/prisma.service";
import { ProjectsController } from "./projects.controller";
import { ProjectsService } from "./projects.service";
import { TasksController } from "../tasks/tasks.controller";
import { TasksService } from "../tasks/tasks.service";

const missing = () => new Prisma.PrismaClientKnownRequestError("missing", { code: "P2025", clientVersion: "test" });

describe("Project and task ownership HTTP contract", () => {
  let app: INestApplication;
  const project = { id: "p1", ownerId: "owner", name: "Project", color: "#123456" };
  const task = { id: "t1", projectId: "p1", title: "Task", status: "TODO", priority: "MEDIUM" };
  const prisma = {
    project: { create: jest.fn(), findMany: jest.fn(), findUnique: jest.fn(), update: jest.fn(), delete: jest.fn() },
    task: { create: jest.fn(), findMany: jest.fn(), findUnique: jest.fn(), update: jest.fn(), delete: jest.fn() },
  };
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [ProjectsController, TasksController],
      providers: [ProjectsService, TasksService, { provide: PrismaService, useValue: prisma }],
    }).overrideGuard(JwtAuthGuard).useValue({
      canActivate(ctx: ExecutionContext) {
        const req = ctx.switchToHttp().getRequest<{ headers: Record<string, string>; user?: { id: string } }>();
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
    prisma.project.create.mockResolvedValue(project);
    prisma.project.findMany.mockImplementation(({ where }) => Promise.resolve(where.ownerId === "owner" ? [project] : []));
    prisma.project.findUnique.mockImplementation(({ where }) => Promise.resolve(where.id === "p1" && where.ownerId === "owner" ? project : null));
    for (const method of [prisma.project.update, prisma.project.delete]) {
      method.mockImplementation(({ where, data }) => where.id === "p1" && where.ownerId === "owner"
        ? Promise.resolve({ ...project, ...data }) : Promise.reject(missing()));
    }
    prisma.task.create.mockImplementation(({ data }) => data.project.connect.id === "p1" && data.project.connect.ownerId === "owner"
      ? Promise.resolve(task) : Promise.reject(missing()));
    prisma.task.findMany.mockImplementation(({ where }) => Promise.resolve(where.project.ownerId === "owner" ? [task] : []));
    prisma.task.findUnique.mockImplementation(({ where }) => Promise.resolve(where.id === "t1" && where.project.ownerId === "owner" ? task : null));
    for (const method of [prisma.task.update, prisma.task.delete]) {
      method.mockImplementation(({ where, data }) => where.id === "t1" && where.project.ownerId === "owner"
        ? Promise.resolve({ ...task, ...data }) : Promise.reject(missing()));
    }
  });
  const http = () => request(app.getHttpServer());
  it("creates projects with authenticated owner and validated trimmed fields", async () => {
    await http().post("/projects").set("x-test-user", "owner").send({ name: " Project ", color: "#123456" }).expect(201);
    expect(prisma.project.create).toHaveBeenCalledWith({ data: { name: "Project", color: "#123456", description: undefined, ownerId: "owner" } });
  });
  it.each([
    { name: "   ", color: "#123456" }, { name: null, color: "#123456" },
    { name: "A", color: "red" }, { name: "A", color: "#123456", ownerId: "outsider" },
  ])("rejects malformed or injected project fields: %j", async body => {
    await http().post("/projects").set("x-test-user", "owner").send(body).expect(400);
    expect(prisma.project.create).not.toHaveBeenCalled();
  });
  it("scopes listing and retrieval including missing and outsider records", async () => {
    await http().get("/projects").set("x-test-user", "owner").expect(200, [project]);
    await http().get("/projects").set("x-test-user", "outsider").expect(200, []);
    await http().get("/projects/p1").set("x-test-user", "outsider").expect(404);
    await http().get("/projects/missing").set("x-test-user", "owner").expect(404);
  });
  it("persists project status while rejecting null or unknown fields and empty updates", async () => {
    await http().patch("/projects/p1").set("x-test-user", "owner").send({ status: "ARCHIVED" }).expect(200);
    expect(prisma.project.update).toHaveBeenCalledWith({ where: { id: "p1", ownerId: "owner" }, data: { name: undefined, description: undefined, color: undefined, status: "ARCHIVED" } });
    for (const data of [{ status: "UNKNOWN" }, { status: null }, { name: null }, { name: " " }, {}, { ownerId: "outsider" }]) {
      await http().patch("/projects/p1").set("x-test-user", "owner").send(data).expect(400);
    }
  });
  it("scopes project mutations directly rather than unguarded writes", async () => {
    await http().patch("/projects/p1").set("x-test-user", "outsider").send({ name: "Changed" }).expect(404);
    await http().delete("/projects/p1").set("x-test-user", "outsider").expect(404);
    await http().delete("/projects/p1").set("x-test-user", "owner").expect(200);
    expect(prisma.project.delete).toHaveBeenLastCalledWith({ where: { id: "p1", ownerId: "owner" } });
  });
  it("requires owned connection for task creation and validates values", async () => {
    const body = { title: " Task ", projectId: "p1", priority: "HIGH" };
    await http().post("/tasks").set("x-test-user", "owner").send(body).expect(201);
    expect(prisma.task.create).toHaveBeenCalledWith({ data: { title: "Task", description: undefined, status: undefined, priority: "HIGH", project: { connect: { id: "p1", ownerId: "owner" } } } });
    await http().post("/tasks").set("x-test-user", "outsider").send(body).expect(404);
    for (const invalid of [{ ...body, title: " " }, { ...body, priority: null }, { ...body, status: "bad" }, { ...body, projectId: [] }]) {
      await http().post("/tasks").set("x-test-user", "owner").send(invalid).expect(400);
    }
  });
  it("scopes task list and project filters, rejects malformed query", async () => {
    await http().get("/tasks").set("x-test-user", "owner").expect(200, [task]);
    await http().get("/tasks").set("x-test-user", "outsider").expect(200, []);
    await http().get("/tasks?projectId=p1").set("x-test-user", "owner").expect(200, [task]);
    await http().get("/tasks?projectId=p1").set("x-test-user", "outsider").expect(404);
    await http().get("/tasks?projectId=p1&projectId=p2").set("x-test-user", "owner").expect(400);
    await http().get("/tasks?projectId=").set("x-test-user", "owner").expect(400);
  });
  it("rejects outsiders on all task detail/mutation routes and blocks transfer", async () => {
    await http().get("/tasks/t1").set("x-test-user", "outsider").expect(404);
    await http().patch("/tasks/t1").set("x-test-user", "outsider").send({ status: "DONE" }).expect(404);
    await http().delete("/tasks/t1").set("x-test-user", "outsider").expect(404);
    await http().patch("/tasks/t1").set("x-test-user", "owner").send({ status: "DONE", priority: "HIGH" }).expect(200);
    expect(prisma.task.update).toHaveBeenLastCalledWith({ where: { id: "t1", project: { ownerId: "owner" } }, data: { title: undefined, description: undefined, status: "DONE", priority: "HIGH" } });
    for (const invalid of [{ projectId: "p2" }, { title: " " }, { priority: null }, {}, { title: null }]) {
      await http().patch("/tasks/t1").set("x-test-user", "owner").send(invalid).expect(400);
    }
    await http().delete("/tasks/t1").set("x-test-user", "owner").expect(200);
  });
  it("does not allow requests without authentication", async () => {
    await http().get("/projects").expect(403);
    await http().get("/tasks").expect(403);
  });
});
