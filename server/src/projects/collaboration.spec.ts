import { ExecutionContext, INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CollaborationController } from "./collaboration.controller";
import { CollaborationService } from "./collaboration.service";

describe("Collaboration request HTTP contract", () => {
  let app: INestApplication;
  const service = {
    invite: jest.fn(), apply: jest.fn(), setApplications: jest.fn(),
    projectRequests: jest.fn(), myRequests: jest.fn(), openProjects: jest.fn(), decide: jest.fn(),
  };
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [CollaborationController],
      providers: [{ provide: CollaborationService, useValue: service }],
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
  beforeEach(() => { jest.resetAllMocks(); });
  const http = () => request(app.getHttpServer());
  it("uses authenticated inviter and normalizes the recipient email", async () => {
    service.invite.mockResolvedValue({ id: "r1", status: "PENDING" });
    await http().post("/projects/p1/invitations").set("x-test-user", "owner").send({ email: " Alice@Example.Test " }).expect(201);
    expect(service.invite).toHaveBeenCalledWith("p1", "owner", "alice@example.test");
  });
  it.each([{ email: "bad" }, { email: null }, { email: "alice@example.test", role: "ADMIN" }, { email: "alice@example.test", userId: "victim" }])(
    "rejects invalid or injected invitation fields: %j", async body => {
      await http().post("/projects/p1/invitations").set("x-test-user", "owner").send(body).expect(400);
      expect(service.invite).not.toHaveBeenCalled();
    },
  );
  it("passes authenticated applicant and no claimed user ID", async () => {
    service.apply.mockResolvedValue({ id: "r2", status: "PENDING" });
    await http().post("/projects/p1/applications").set("x-test-user", "member").send({}).expect(201);
    expect(service.apply).toHaveBeenCalledWith("p1", "member", {});
  });
  it("accepts a boolean switch and rejects strings/null/unknown fields", async () => {
    service.setApplications.mockResolvedValue({ id: "p1", acceptingApplications: true });
    await http().patch("/projects/p1/applications/settings").set("x-test-user", "owner").send({ acceptingApplications: true }).expect(200);
    expect(service.setApplications).toHaveBeenCalledWith("p1", "owner", true);
    for (const body of [{ acceptingApplications: "true" }, { acceptingApplications: null }, {}, { acceptingApplications: true, ownerId: "other" }]) {
      await http().patch("/projects/p1/applications/settings").set("x-test-user", "owner").send(body).expect(400);
    }
  });
  it.each(["ACCEPTED", "REJECTED", "CANCELLED"])("passes a scoped %s decision", async decision => {
    service.decide.mockResolvedValue({ id: "r1", status: decision });
    await http().patch("/collaboration/requests/r1").set("x-test-user", "actor").send({ decision }).expect(200);
    expect(service.decide).toHaveBeenCalledWith("r1", "actor", decision);
  });
  it.each([{ decision: "PENDING" }, { decision: "ACCEPTED", role: "ADMIN" }, { decision: null }, {}])(
    "rejects malformed decision %j", async body => {
      await http().patch("/collaboration/requests/r1").set("x-test-user", "actor").send(body).expect(400);
      expect(service.decide).not.toHaveBeenCalled();
    },
  );
  it("scopes listing to the authenticated user", async () => {
    service.projectRequests.mockResolvedValue([]);
    service.myRequests.mockResolvedValue([]);
    service.openProjects.mockResolvedValue([]);
    await http().get("/projects/p1/requests").set("x-test-user", "owner").expect(200, []);
    await http().get("/collaboration/requests").set("x-test-user", "member").expect(200, []);
    await http().get("/collaboration/open-projects").set("x-test-user", "member").expect(200, []);
    expect(service.projectRequests).toHaveBeenCalledWith("p1", "owner");
    expect(service.myRequests).toHaveBeenCalledWith("member");
    expect(service.openProjects).toHaveBeenCalledWith("member");
  });
  it("requires authentication on every route", async () => {
    await http().post("/projects/p1/invitations").send({ email: "example@example.test" }).expect(403);
    await http().post("/projects/p1/applications").send({}).expect(403);
    await http().patch("/projects/p1/applications/settings").send({ acceptingApplications: true }).expect(403);
    await http().get("/projects/p1/requests").expect(403);
    await http().get("/collaboration/requests").expect(403);
    await http().get("/collaboration/open-projects").expect(403);
    await http().patch("/collaboration/requests/r1").send({ decision: "ACCEPTED" }).expect(403);
  });
});
