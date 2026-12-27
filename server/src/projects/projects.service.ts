import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateProjectDto } from "./dto/create-project.dto";
import { UpdateProjectDto } from "./dto/update-project.dto";
import { PrismaService } from "../prisma/prisma.service";
import { ownedMutation, requireChanges } from "../prisma/owned-resource";
import { projectScope } from "../prisma/project-access";

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateProjectDto, ownerId: string) {
    return this.prisma.project.create({
      data: { name: dto.name, description: dto.description, color: dto.color, ownerId },
    });
  }

  findAll(userId: string) {
    return this.prisma.project.findMany({
      where: projectScope(userId, "read"), orderBy: { createdAt: "desc" },
    });
  }

  async findOne(id: string, userId: string) {
    const project = await this.prisma.project.findUnique({ where: { id, ...projectScope(userId, "read") } });
    if (!project) throw new NotFoundException("Project not found");
    return project;
  }

  update(id: string, userId: string, dto: UpdateProjectDto) {
    const data = { name: dto.name, description: dto.description, color: dto.color, status: dto.status };
    requireChanges(data);
    return ownedMutation(() => this.prisma.project.update({ where: { id, ...projectScope(userId, "manage") }, data }), "Project");
  }

  remove(id: string, userId: string) {
    return ownedMutation(() => this.prisma.project.delete({ where: { id, ...projectScope(userId, "owner") } }), "Project");
  }
}
