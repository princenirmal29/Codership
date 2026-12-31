import { Injectable, NotFoundException } from "@nestjs/common";
import { ProjectMemberRole } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { projectScope } from "../prisma/project-access";
import { serializable } from "../prisma/serializable";
import { ownedMutation } from "../prisma/owned-resource";

const userSelect = { id: true, fullName: true };
const memberSelect = { role: true, joinedAt: true, user: { select: userSelect } };

@Injectable()
export class TeamService {
  constructor(private readonly prisma: PrismaService) {}

  async list(projectId: string, actorId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId, ...projectScope(actorId, "read") },
      select: { owner: { select: userSelect }, createdAt: true,
        members: { select: memberSelect, orderBy: [{ joinedAt: "asc" }, { userId: "asc" }] } },
    });
    if (!project) throw new NotFoundException("Project not found");
    return [
      { ...project.owner, role: "OWNER" as const, joinedAt: project.createdAt },
      ...project.members.filter(member => member.user.id !== project.owner.id)
        .map(({ user, role, joinedAt }) => ({ ...user, role, joinedAt })),
    ];
  }

  async changeRole(projectId: string, actorId: string, targetId: string, role: ProjectMemberRole) {
    if (actorId === targetId) throw new NotFoundException("Project member not found");
    const member = await ownedMutation(() => this.prisma.projectMember.update({
      where: { projectId_userId: { projectId, userId: targetId }, project: { ownerId: actorId } },
      data: { role }, select: memberSelect,
    }), "Project member");
    return { ...member.user, role: member.role, joinedAt: member.joinedAt };
  }

  async remove(projectId: string, actorId: string, targetId: string) {
    if (actorId === targetId) throw new NotFoundException("Project member not found");
    await ownedMutation(() => serializable(this.prisma, async tx => {
      await tx.projectMember.delete({
        where: { projectId_userId: { projectId, userId: targetId }, project: { ownerId: actorId } },
        select: { userId: true },
      });
      await tx.task.updateMany({ where: { projectId, assigneeId: targetId }, data: { assigneeId: null } });
    }), "Project member");
    return { id: targetId };
  }
}
