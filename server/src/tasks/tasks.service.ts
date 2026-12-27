import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { ownedMutation, requireChanges } from "../prisma/owned-resource";
import { CreateTaskDto } from "./dto/create-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateTaskDto, ownerId: string) {
    return ownedMutation(() => this.prisma.task.create({
      data: {
        title: dto.title, description: dto.description, status: dto.status, priority: dto.priority,
        project: { connect: { id: dto.projectId, ownerId } },
      },
    }), "Project");
  }

  async findAll(projectId: string | undefined, ownerId: string) {
    if (projectId !== undefined) {
      const project = await this.prisma.project.findUnique({
        where: { id: projectId, ownerId }, select: { id: true },
      });
      if (!project) throw new NotFoundException("Project not found");
    }
    return this.prisma.task.findMany({
      where: { project: { ownerId }, ...(projectId !== undefined ? { projectId } : {}) },
      orderBy: { createdAt: "desc" }, include: { project: true },
    });
  }

  async findOne(id: string, ownerId: string) {
    const task = await this.prisma.task.findUnique({ where: { id, project: { ownerId } } });
    if (!task) throw new NotFoundException("Task not found");
    return task;
  }

  update(id: string, ownerId: string, dto: UpdateTaskDto) {
    const data = { title: dto.title, description: dto.description, status: dto.status, priority: dto.priority };
    requireChanges(data);
    return ownedMutation(() => this.prisma.task.update({
      where: { id, project: { ownerId } }, data,
    }), "Task");
  }

  remove(id: string, ownerId: string) {
    return ownedMutation(() => this.prisma.task.delete({ where: { id, project: { ownerId } } }), "Task");
  }
}
