import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { projectScope } from "../prisma/project-access";
import { ownedMutation } from "../prisma/owned-resource";
import { serializable } from "../prisma/serializable";
import { ReviewContributionDto, SubmitContributionDto } from "./dto/task-collaboration.dto";

const publicUser = { select: { id: true, fullName: true } } as const;
const commentInclude = { author: publicUser } as const;
const contributionInclude = { author: publicUser, reviewer: publicUser } as const;

export function contributionUrl(value: string): string {
  try {
    if (!/^https:\/\/[^/?#\\]+/i.test(value) || /[\s\\\u0000-\u001f\u007f]/.test(value)) throw new Error();
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || !url.hostname) throw new Error();
    return url.href;
  } catch {
    throw new BadRequestException("Provide a valid HTTPS contribution link without credentials");
  }
}

@Injectable()
export class TaskCollaborationService {
  constructor(private readonly prisma: PrismaService) {}

  async list(taskId: string, userId: string) {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId, project: projectScope(userId, "read") },
      select: {
        comments: { include: commentInclude, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 101 },
        contributions: { include: contributionInclude, orderBy: [{ status: "asc" }, { createdAt: "desc" }, { id: "desc" }], take: 51 },
      },
    });
    if (!task) throw new NotFoundException("Task not found");
    return {
      comments: task.comments.slice(0, 100),
      contributions: task.contributions.slice(0, 50),
      moreComments: task.comments.length > 100,
      moreContributions: task.contributions.length > 50,
    };
  }

  comment(taskId: string, userId: string, body: string) {
    return ownedMutation(() => serializable(this.prisma, async tx => {
      const task = await tx.task.findUnique({
        where: { id: taskId, project: projectScope(userId, "read") }, select: { id: true },
      });
      if (!task) throw new NotFoundException("Task not found");
      return tx.taskComment.create({ data: { taskId, authorId: userId, body }, include: commentInclude });
    }), "Task");
  }

  submit(taskId: string, userId: string, dto: SubmitContributionDto) {
    const url = contributionUrl(dto.url);
    return ownedMutation(() => serializable(this.prisma, async tx => {
      const task = await tx.task.findUnique({
        where: { id: taskId, assigneeId: userId, project: projectScope(userId, "read") }, select: { id: true },
      });
      if (!task) throw new NotFoundException("Assigned task not found");
      const pending = await tx.taskContribution.findFirst({
        where: { taskId, authorId: userId, status: "PENDING" }, select: { id: true },
      });
      if (pending) throw new ConflictException("Your previous contribution is awaiting review");
      return tx.taskContribution.create({
        data: { taskId, authorId: userId, url, summary: dto.summary }, include: contributionInclude,
      });
    }), "Task");
  }

  review(taskId: string, contributionId: string, userId: string, dto: ReviewContributionDto) {
    return ownedMutation(() => serializable(this.prisma, async tx => {
      const scope: Prisma.TaskContributionWhereInput = {
        taskId, task: { project: projectScope(userId, "manage") },
        OR: [{ authorId: null }, { authorId: { not: userId } }],
      };
      const record = await tx.taskContribution.findUnique({
        where: { ...scope, id: contributionId }, select: { status: true },
      });
      if (!record) throw new NotFoundException("Contribution not found");
      if (record.status !== "PENDING") throw new ConflictException("Contribution already reviewed");
      return tx.taskContribution.update({
        where: { ...scope, id: contributionId, status: "PENDING" },
        data: { status: dto.decision, feedback: dto.feedback, reviewerId: userId, reviewedAt: new Date() },
        include: contributionInclude,
      });
    }), "Task");
  }
}
