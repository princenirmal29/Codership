import {
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { CreateProjectDto } from "./dto/create-project.dto";
import { UpdateProjectDto } from "./dto/update-project.dto";
import { PrismaService } from "../prisma/prisma.service";


@Injectable()
export class ProjectsService {

  constructor(private readonly prisma: PrismaService) {}
 async create(
  createProjectDto: CreateProjectDto,
  ownerId: string,
) {
  return this.prisma.project.create({
    data: {
      ...createProjectDto,
      ownerId,
    },
  });
}
  async findAll(ownerId: string) {
  return this.prisma.project.findMany({
    where: {
      ownerId,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

  async findOne(
  id: string,
  ownerId: string,
) {
  const project = await this.prisma.project.findFirst({
    where: {
      id,
      ownerId,
    },
  });

  if (!project) {
    throw new NotFoundException(
      "Project not found",
    );
  }

  return project;
}

  async update(
  id: string,
  ownerId: string,
  updateProjectDto: UpdateProjectDto,
) {
  const project = await this.prisma.project.findFirst({
    where: {
      id,
      ownerId,
    },
  });

  if (!project) {
    throw new NotFoundException("Project not found");
  }

  return this.prisma.project.update({
    where: {
      id,
    },
    data: updateProjectDto,
  });
}

  async remove(
  id: string,
  ownerId: string,
) {
  const project = await this.prisma.project.findFirst({
    where: {
      id,
      ownerId,
    },
  });

  if (!project) {
    throw new NotFoundException(
      "Project not found",
    );
  }

  return this.prisma.project.delete({
    where: {
      id,
    },
  });
}
}
