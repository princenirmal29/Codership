import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { ownedMutation, requireChanges } from "../prisma/owned-resource";
import { projectScope } from "../prisma/project-access";
import { CreateTaskDto } from "./dto/create-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateTaskDto, userId: string) {
    return ownedMutation(() => this.prisma.task.create({
      data: {
        title: dto.title, description: dto.description, status: dto.status, priority: dto.priority,
        project: { connect: { id: dto.projectId, ...projectScope(userId, "manage") } },
      },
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
      orderBy: { createdAt: "desc" }, include: { project: true },
    });
  }

  async findOne(id: string, userId: string) {
    const task = await this.prisma.task.findUnique({ where: { id, project: projectScope(userId, "read") } });
    if (!task) throw new NotFoundException("Task not found");
    return task;
  }

  update(id: string, userId: string, dto: UpdateTaskDto) {
    const data = { title: dto.title, description: dto.description, status: dto.status, priority: dto.priority };
    requireChanges(data);
    return ownedMutation(() => this.prisma.task.update({
      where: { id, project: projectScope(userId, "manage") }, data,
    }), "Task");
  }

  remove(id: string, userId: string) {
    return ownedMutation(() => this.prisma.task.delete({ where: { id, project: projectScope(userId, "manage") } }), "Task");
  }
}
