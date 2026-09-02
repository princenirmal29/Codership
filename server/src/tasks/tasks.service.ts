import {
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service";

import { CreateTaskDto } from "./dto/create-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";

@Injectable()
export class TasksService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Create Task
  async create(
    createTaskDto: CreateTaskDto,
    ownerId: string,
  ) {
    const project =
      await this.prisma.project.findFirst({
        where: {
          id: createTaskDto.projectId,
          ownerId,
        },
      });

    if (!project) {
      throw new NotFoundException(
        "Project not found",
      );
    }

    return this.prisma.task.create({
      data: createTaskDto,
    });
  }

// Get All Tasks
async findAll(
  projectId: string | undefined,
  ownerId: string,
) {
  return this.prisma.task.findMany({
    where: {
      project: {
        ownerId,
      },

      ...(projectId && {
        projectId,
      }),
    },

    orderBy: {
      createdAt: "desc",
    },

    include: {
      project: true,
    },
  });
}

  // Get One Task
  async findOne(
    id: string,
    ownerId: string,
  ) {
    const task =
      await this.prisma.task.findFirst({
        where: {
          id,

          project: {
            ownerId,
          },
        },
      });

    if (!task) {
      throw new NotFoundException(
        "Task not found",
      );
    }

    return task;
  }

  // Update Task
  async update(
    id: string,
    ownerId: string,
    updateTaskDto: UpdateTaskDto,
  ) {
    const task =
      await this.prisma.task.findFirst({
        where: {
          id,

          project: {
            ownerId,
          },
        },
      });

    if (!task) {
      throw new NotFoundException(
        "Task not found",
      );
    }

    return this.prisma.task.update({
      where: {
        id,
      },

      data: updateTaskDto,
    });
  }

  // Delete Task
  async remove(
    id: string,
    ownerId: string,
  ) {
    const task =
      await this.prisma.task.findFirst({
        where: {
          id,

          project: {
            ownerId,
          },
        },
      });

    if (!task) {
      throw new NotFoundException(
        "Task not found",
      );
    }

    return this.prisma.task.delete({
      where: {
        id,
      },
    });
  }
}