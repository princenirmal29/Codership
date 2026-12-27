import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";

import { Request } from "express";

import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { TasksService } from "./tasks.service";

import { CreateTaskDto } from "./dto/create-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";
import { ListTaskDto } from "./dto/list-task.dto";

@UseGuards(JwtAuthGuard)
@Controller("tasks")
export class TasksController {
  constructor(
    private readonly tasksService: TasksService,
  ) {}

  @Post()
  create(
    @Body() createTaskDto: CreateTaskDto,
    @Req()
    req: Request & {
      user: {
        id: string;
      };
    },
  ) {
    return this.tasksService.create(
      createTaskDto,
      req.user.id,
    );
  }

@Get()
findAll(
  @Query() query: ListTaskDto,

  @Req()
  req: Request & {
    user: {
      id: string;
    };
  },
) {
  return this.tasksService.findAll(
    query.projectId,
    req.user.id,
  );
}

  @Get(":id")
  findOne(
    @Param("id") id: string,
    @Req()
    req: Request & {
      user: {
        id: string;
      };
    },
  ) {
    return this.tasksService.findOne(
      id,
      req.user.id,
    );
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @Req()
    req: Request & {
      user: {
        id: string;
      };
    },
  ) {
    return this.tasksService.update(
      id,
      req.user.id,
      updateTaskDto,
    );
  }

  @Delete(":id")
  remove(
    @Param("id") id: string,
    @Req()
    req: Request & {
      user: {
        id: string;
      };
    },
  ) {
    return this.tasksService.remove(
      id,
      req.user.id,
    );
  }
}