import { ExecutionContext, INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { PrismaService } from "../prisma/prisma.service";
import { TaskCollaborationController } from "./task-collaboration.controller";
import { TaskCollaborationService, contributionUrl } from "./task-collaboration.service";

describe("Task discussion and contribution HTTP contract", () => {
  let app: INestApplication;
  const roles = new Map([["admin", "ADMIN"], ["member", "MEMBER"], ["other", "MEMBER"]]);
  const readable = (id: string) => id === "owner" || roles.has(id);
  const manageable = (id: string) => id === "owner" || roles.get(id) === "ADMIN";
  let assigned: string | null;
  let pending: boolean;
  let status: string;
  let author: string;
  const prisma = {
    $transaction: jest.fn(),
    task: { findUnique: jest.fn() },
    taskComment: { create: jest.fn() },
    taskContribution: { findFirst: jest.fn(), create: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
  };
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [TaskCollaborationController],
      providers: [TaskCollaborationService, { provide: PrismaService, useValue: prisma }],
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
    pending = false;
    status = "PENDING";
    author = "member";
    prisma.$transaction.mockImplementation(action => action(prisma));
    prisma.task.findUnique.mockImplementation(({ where, select }) =>
      Promise.resolve(where.id === "t1" && readable(where.project.OR[0].ownerId) &&
        (where.assigneeId === undefined || where.assigneeId === assigned)
        ? select.comments ? { comments: [], contributions: [] } : { id: "t1" } : null));
    prisma.taskComment.create.mockImplementation(({ data }) => Promise.resolve({ id: "comment", ...data }));
    prisma.taskContribution.findFirst.mockImplementation(() => Promise.resolve(pending ? { id: "c1" } : null));
    prisma.taskContribution.create.mockImplementation(({ data }) => { pending = true; return Promise.resolve({ id: "c1", ...data, status: "PENDING" }); });
    prisma.taskContribution.findUnique.mockImplementation(({ where }) => {
      const actor = where.task.project.OR[0].ownerId;
      return Promise.resolve(where.id === "c1" && where.taskId === "t1" && manageable(actor) && actor !== author ? { status } : null);
    });
    prisma.taskContribution.update.mockImplementation(({ data }) => { status = data.status; return Promise.resolve({ id: "c1", ...data }); });
  });
  const http = () => request(app.getHttpServer());
  const post = (path: string, actor: string, body: object) => http().post(path).set("x-test-user", actor).send(body);
  const review = (actor: string, body: object, task = "t1") => http().patch(`/tasks/${task}/contributions/c1/review`).set("x-test-user", actor).send(body);
  const submission = { url: "https://github.com/example/repo/pull/1", summary: "Updated tests" };
  const approval = { decision: "APPROVED", feedback: "Looks good" };
  it.each(["owner", "admin", "member"])("allows %s to read and post comments", async actor => {
    await http().get("/tasks/t1/collaboration").set("x-test-user", actor).expect(200, { comments: [], contributions: [], moreComments: false, moreContributions: false });
    expect(prisma.task.findUnique).toHaveBeenCalledWith(expect.objectContaining({ where: { id: "t1", project: { OR: [{ ownerId: actor }, { members: { some: { userId: actor } } }] } },
      select: expect.objectContaining({ comments: expect.objectContaining({ include: { author: { select: { id: true, fullName: true } } } }) }) }));
    await post("/tasks/t1/comments", actor, { body: "  Hello  " }).expect(201);
    expect(prisma.taskComment.create).toHaveBeenCalledWith({ data: { taskId: "t1", authorId: actor, body: "Hello" }, include: { author: { select: { id: true, fullName: true } } } });
  });
  it("denies outsiders, removed members and unrelated tasks", async () => {
    for (const actor of ["outsider", "member"]) {
      if (actor === "member") roles.delete(actor);
      await http().get("/tasks/t1/collaboration").set("x-test-user", actor).expect(404);
      await post("/tasks/t1/comments", actor, { body: "No" }).expect(404);
      await post("/tasks/t1/contributions", actor, submission).expect(404);
    }
    await post("/tasks/other/comments", "owner", { body: "No" }).expect(404);
    await review("owner", approval, "other").expect(404);
    expect(prisma.taskComment.create).not.toHaveBeenCalled();
    expect(prisma.taskContribution.create).not.toHaveBeenCalled();
    expect(prisma.taskContribution.update).not.toHaveBeenCalled();
  });
  it.each([{}, { body: null }, { body: " " }, { body: "x".repeat(2001) }, { body: "Hi", authorId: "other" }])("rejects invalid comment", async body => {
    await post("/tasks/t1/comments", "member", body).expect(400);
    expect(prisma.taskComment.create).not.toHaveBeenCalled();
  });
  it("assignee can submit, pending duplicate denied, unassigned member and managers cannot submit for someone else", async () => {
    await post("/tasks/t1/contributions", "member", submission).expect(201);
    expect(prisma.taskContribution.create).toHaveBeenCalledWith({ data: { taskId: "t1", authorId: "member", ...submission },
      include: { author: { select: { id: true, fullName: true } }, reviewer: { select: { id: true, fullName: true } } } });
    await post("/tasks/t1/contributions", "member", submission).expect(409);
    for (const actor of ["other", "owner", "admin"]) await post("/tasks/t1/contributions", actor, submission).expect(404);
    pending = false;
    assigned = "owner";
    await post("/tasks/t1/contributions", "owner", submission).expect(201);
    assigned = null;
    await post("/tasks/t1/contributions", "member", submission).expect(404);
  });
  it.each(["javascript:alert(1)", "http://example.com", "https://user:pass@example.com", "https:///","https://example.com/a b", "https://example.com\\foo", "data:text/html,x"])("rejects unsafe link %s", async url => {
    await post("/tasks/t1/contributions", "member", { ...submission, url }).expect(400);
    expect(prisma.taskContribution.create).not.toHaveBeenCalled();
  });
  it.each([{}, { ...submission, summary: "  " }, { ...submission, status: "APPROVED" }, { ...submission, taskId: "other" }])("rejects forged or malformed contribution", async body => {
    await post("/tasks/t1/contributions", "member", body).expect(400);
  });
  it("manager requests changes or approves, review is final and self review denied", async () => {
    await review("owner", { decision: "CHANGES_REQUESTED", feedback: "Fix tests" }).expect(200);
    expect(prisma.taskContribution.update).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ id: "c1", taskId: "t1", status: "PENDING", task: { project: { OR: [{ ownerId: "owner" }, { members: { some: { userId: "owner", role: "ADMIN" } } }] } } }),
      data: expect.objectContaining({ status: "CHANGES_REQUESTED", feedback: "Fix tests", reviewerId: "owner" }),
    }));
    await review("owner", approval).expect(409);
    status = "PENDING";
    await review("admin", approval).expect(200);
    status = "PENDING"; author = "owner";
    await review("owner", approval).expect(404);
    for (const actor of ["member", "other", "outsider"]) await review(actor, approval).expect(404);
  });
  it.each([{}, { decision: "PENDING", feedback: "x" }, { decision: "APPROVED", feedback: "" }, { ...approval, reviewerId: "outsider" }])("rejects invalid review", async body => {
    await review("owner", body).expect(400);
  });
  it("limits returned history explicitly", async () => {
    prisma.task.findUnique.mockResolvedValueOnce({ comments: Array(101).fill({ id: "comment" }), contributions: Array(51).fill({ id: "c" }) });
    const res = await http().get("/tasks/t1/collaboration").set("x-test-user", "owner").expect(200);
    expect(res.body.comments).toHaveLength(100);
    expect(res.body.contributions).toHaveLength(50);
    expect(res.body.moreComments && res.body.moreContributions).toBe(true);
  });
  it("requires authentication and normalizes valid URLs", async () => {
    await http().get("/tasks/t1/collaboration").expect(403);
    await http().post("/tasks/t1/comments").send({ body: "Hi" }).expect(403);
    await http().post("/tasks/t1/contributions").send(submission).expect(403);
    await http().patch("/tasks/t1/contributions/c1/review").send(approval).expect(403);
    expect(contributionUrl("https://Example.COM/pull/1")).toBe("https://example.com/pull/1");
  });
});
