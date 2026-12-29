import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateProjectDto } from "./dto/create-project.dto";
import { UpdateProjectDto } from "./dto/update-project.dto";
import { PrismaService } from "../prisma/prisma.service";
import { ownedMutation, requireChanges } from "../prisma/owned-resource";
import { projectScope } from "../prisma/project-access";

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateProjectDto, ownerId: string) {
    const project = await this.prisma.project.create({
      data: { name: dto.name, description: dto.description, color: dto.color, ownerId },
    });
    return { ...project, viewerRole: "OWNER" as const };
  }

  async findAll(userId: string) {
    const projects = await this.prisma.project.findMany({
      where: projectScope(userId, "read"), orderBy: { createdAt: "desc" },
      include: { members: { where: { userId }, select: { role: true } } },
    });
    return projects.map(({ members, ...project }) => ({ ...project, viewerRole: project.ownerId === userId ? "OWNER" : members[0]?.role ?? "MEMBER" }));
  }

  async findOne(id: string, userId: string) {
    const project = await this.prisma.project.findUnique({ where: { id, ...projectScope(userId, "read") }, include: { members: { where: { userId }, select: { role: true } } } });
    if (!project) throw new NotFoundException("Project not found");
    const { members, ...record } = project;
    return { ...record, viewerRole: record.ownerId === userId ? "OWNER" : members[0]?.role ?? "MEMBER" };
  }

  async update(id: string, userId: string, dto: UpdateProjectDto) {
    const data = { name: dto.name, description: dto.description, color: dto.color, status: dto.status };
    requireChanges(data);
    const project = await ownedMutation(() => this.prisma.project.update({ where: { id, ...projectScope(userId, "manage") }, data }), "Project");
    return { ...project, viewerRole: project.ownerId === userId ? "OWNER" : "ADMIN" };
  }

  remove(id: string, userId: string) {
    return ownedMutation(() => this.prisma.project.delete({ where: { id, ...projectScope(userId, "owner") } }), "Project");
  }
}
