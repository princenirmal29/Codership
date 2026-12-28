import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { CollaborationRequestKind, CollaborationRequestStatus, Prisma } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { PrismaService } from "../prisma/prisma.service";
import { ownedMutation } from "../prisma/owned-resource";
import type { CollaborationDecision } from "./dto/collaboration.dto";

const requestSelect = {
  id: true, projectId: true, userId: true, kind: true, status: true,
  createdAt: true, decidedAt: true,
} satisfies Prisma.CollaborationRequestSelect;

@Injectable()
export class CollaborationService {
  constructor(private readonly prisma: PrismaService) {}

  private async transaction<T>(operation: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await this.prisma.$transaction(operation, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
          if (error.code === "P2034" && attempt < 2) continue;
          if (["P2034", "P2002"].includes(error.code)) throw new ConflictException("Request changed; refresh and try again");
          if (["P2025", "P2003", "P2018"].includes(error.code)) throw new NotFoundException("Project or request not found");
        }
        throw error;
      }
    }
    throw new ConflictException("Request changed; refresh and try again");
  }

  private async startRequest(tx: Prisma.TransactionClient, projectId: string, userId: string, kind: CollaborationRequestKind) {
    if (await tx.projectMember.findUnique({ where: { projectId_userId: { projectId, userId } } })) {
      throw new ConflictException("Already a project member");
    }
    const previous = await tx.collaborationRequest.findUnique({ where: { projectId_userId: { projectId, userId } } });
    if (previous?.status === "PENDING") throw new ConflictException("A request is already pending");
    const data = { id: randomUUID(), kind, status: CollaborationRequestStatus.PENDING, createdAt: new Date(), decidedAt: null };
    return previous
      ? tx.collaborationRequest.update({ where: { id: previous.id, status: previous.status }, data, select: requestSelect })
      : tx.collaborationRequest.create({ data: { ...data, projectId, userId }, select: requestSelect });
  }

  invite(projectId: string, ownerId: string, email: string) {
    return this.transaction(async tx => {
      const project = await tx.project.findUnique({ where: { id: projectId, ownerId, status: "ACTIVE" }, select: { ownerId: true } });
      if (!project) throw new NotFoundException("Project not found");
      const target = await tx.user.findUnique({ where: { email }, select: { id: true } });
      if (!target) throw new NotFoundException("Account not found");
      if (target.id === project.ownerId) throw new ConflictException("Owner is already on the team");
      return this.startRequest(tx, projectId, target.id, "INVITATION");
    });
  }

  apply(projectId: string, userId: string, body: Record<string, never> = {}) {
    if (body === null || typeof body !== "object" || Array.isArray(body) || Object.keys(body).length) {
      throw new BadRequestException("Application body must be empty");
    }
    return this.transaction(async tx => {
      const project = await tx.project.findUnique({
        where: { id: projectId, status: "ACTIVE", acceptingApplications: true }, select: { ownerId: true },
      });
      if (!project) throw new NotFoundException("Project not found or applications closed");
      if (project.ownerId === userId) throw new ConflictException("Owner is already on the team");
      return this.startRequest(tx, projectId, userId, "APPLICATION");
    });
  }

  setApplications(projectId: string, ownerId: string, acceptingApplications: boolean) {
    return ownedMutation(() => this.prisma.project.update({
      where: { id: projectId, ownerId }, data: { acceptingApplications },
      select: { id: true, acceptingApplications: true },
    }), "Project");
  }

  async projectRequests(projectId: string, ownerId: string) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId, ownerId }, select: { id: true } });
    if (!project) throw new NotFoundException("Project not found");
    return this.prisma.collaborationRequest.findMany({
      where: { projectId, project: { ownerId } },
      select: { ...requestSelect, user: { select: { id: true, fullName: true } } },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    });
  }

  myRequests(userId: string) {
    return this.prisma.collaborationRequest.findMany({
      where: { userId },
      select: { ...requestSelect, project: { select: { id: true, name: true, status: true } } },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    });
  }

  openProjects(userId: string) {
    return this.prisma.project.findMany({
      where: { status: "ACTIVE", acceptingApplications: true, ownerId: { not: userId }, members: { none: { userId } } },
      select: { id: true, name: true },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 100,
    });
  }

  decide(requestId: string, actorId: string, decision: CollaborationDecision) {
    return this.transaction(async tx => {
      const request = await tx.collaborationRequest.findUnique({
        where: { id: requestId, OR: [{ userId: actorId }, { project: { ownerId: actorId } }] },
        select: { ...requestSelect, project: { select: { ownerId: true, status: true } } },
      });
      if (!request) throw new NotFoundException("Request not found");
      const isOwner = request.project.ownerId === actorId;
      const isTarget = request.userId === actorId;
      const decisionMaker = request.kind === "INVITATION" ? isTarget : isOwner;
      const initiator = request.kind === "INVITATION" ? isOwner : isTarget;
      if (!(decision === "CANCELLED" ? initiator : decisionMaker)) throw new NotFoundException("Request not found");
      if (request.status !== "PENDING") throw new ConflictException("Request is no longer pending");
      if (decision === "ACCEPTED" && request.project.status !== "ACTIVE") throw new ConflictException("Project is not active");

      // Claim the single pending request and grant membership together, or roll both back.
      const result = await tx.collaborationRequest.update({
        where: { id: requestId, status: "PENDING" },
        data: { status: decision, decidedAt: new Date() }, select: requestSelect,
      });
      if (decision === "ACCEPTED") {
        await tx.projectMember.create({ data: { projectId: request.projectId, userId: request.userId, role: "MEMBER" } });
      }
      return result;
    });
  }
}
