import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateProjectDto } from "./dto/create-project.dto";
import { UpdateProjectDto } from "./dto/update-project.dto";
import { PrismaService } from "../prisma/prisma.service";
import { ownedMutation, requireChanges } from "../prisma/owned-resource";

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateProjectDto, ownerId: string) {
    return this.prisma.project.create({
      data: { name: dto.name, description: dto.description, color: dto.color, ownerId },
    });
  }

  findAll(ownerId: string) {
    return this.prisma.project.findMany({
      where: { ownerId }, orderBy: { createdAt: "desc" },
    });
  }

  async findOne(id: string, ownerId: string) {
    const project = await this.prisma.project.findUnique({ where: { id, ownerId } });
    if (!project) throw new NotFoundException("Project not found");
    return project;
  }

  update(id: string, ownerId: string, dto: UpdateProjectDto) {
    const data = { name: dto.name, description: dto.description, color: dto.color, status: dto.status };
    requireChanges(data);
    return ownedMutation(() => this.prisma.project.update({ where: { id, ownerId }, data }), "Project");
  }

  remove(id: string, ownerId: string) {
    return ownedMutation(() => this.prisma.project.delete({ where: { id, ownerId } }), "Project");
  }
}
