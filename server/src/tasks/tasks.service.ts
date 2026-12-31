import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { TaskStatus } from "@prisma/client";
import { serializable } from "../prisma/serializable";
import { PrismaService } from "../prisma/prisma.service";
import { ownedMutation, requireChanges } from "../prisma/owned-resource";
import { projectScope } from "../prisma/project-access";
import { CreateTaskDto } from "./dto/create-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";

const assignee = { select: { id: true, fullName: true } };

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateTaskDto, userId: string) {
    return ownedMutation(() => this.prisma.task.create({
      data: {
        title: dto.title, description: dto.description, status: dto.status, priority: dto.priority,
        project: { connect: { id: dto.projectId, ...projectScope(userId, "manage") } },
      }, include: { assignee },
    }), "Project");
  }

  async findAll(projectId: string | undefined, userId: string) {
    if (projectId !== undefined) {
      const project = await this.prisma.project.findUnique({
        where: { id: projectId, ...projectScope(userId, "read") }, select: { id: true },
      });
      if (!project) throw new NotFoundException("Project not found");
    }
    return this.prisma.task.findMany({
      where: { project: projectScope(userId, "read"), ...(projectId !== undefined ? { projectId } : {}) },
      orderBy: { createdAt: "desc" }, include: { project: { select: { id: true, name: true } }, assignee },
    });
  }

  async findOne(id: string, userId: string) {
    const task = await this.prisma.task.findUnique({ where: { id, project: projectScope(userId, "read") }, include: { assignee } });
    if (!task) throw new NotFoundException("Task not found");
    return task;
  }

  update(id: string, userId: string, dto: UpdateTaskDto) {
    const data = { title: dto.title, description: dto.description, status: dto.status, priority: dto.priority };
    requireChanges(data);
    return ownedMutation(() => this.prisma.task.update({
      where: { id, project: projectScope(userId, "manage") }, data, include: { assignee },
    }), "Task");
  }

  assign(id: string, userId: string, assigneeId: string | null) {
    return ownedMutation(() => serializable(this.prisma, async tx => {
      const task = await tx.task.findUnique({
        where: { id, project: projectScope(userId, "manage") },
        select: { projectId: true },
      });
      if (!task) throw new NotFoundException("Task not found");
      if (assigneeId !== null) {
        const eligible = await tx.project.findUnique({
          where: { id: task.projectId, ...projectScope(assigneeId, "read") },
          select: { id: true },
        });
        if (!eligible) throw new BadRequestException("Choose an accepted member or the project owner");
      }
      return tx.task.update({
        where: { id, project: projectScope(userId, "manage") },
        data: { assigneeId }, include: { assignee },
      });
    }), "Task");
  }

  changeStatus(id: string, userId: string, status: TaskStatus) {
    return ownedMutation(() => serializable(this.prisma, tx => tx.task.update({
      where: { id, OR: [
        { project: projectScope(userId, "manage") },
        { assigneeId: userId, project: projectScope(userId, "read") },
      ] },
      data: { status }, include: { assignee },
    })), "Task");
  }

  remove(id: string, userId: string) {
    return ownedMutation(() => this.prisma.task.delete({ where: { id, project: projectScope(userId, "manage") } }), "Task");
  }
}
