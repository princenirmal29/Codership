import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";

import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { Request } from "express";
import { ProjectsService } from "./projects.service";
import { CreateProjectDto } from "./dto/create-project.dto";
import { UpdateProjectDto } from "./dto/update-project.dto";


@UseGuards(JwtAuthGuard)
@Controller("projects")
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) { }

  @Post()
  create(
    @Body() createProjectDto: CreateProjectDto,
    @Req() req: Request & {
      user: {
        id: string;
      };
    },
  ) {
    return this.projectsService.create(
      createProjectDto,
      req.user.id,
    );
  }

 @Get()
findAll(
  @Req() req: Request & {
    user: {
      id: string;
    };
  },
) {
  return this.projectsService.findAll(
    req.user.id,
  );
}

  @Get(":id")
findOne(
  @Param("id") id: string,
  @Req() req: Request & {
    user: {
      id: string;
    };
  },
) {
  return this.projectsService.findOne(
    id,
    req.user.id,
  );
}

  @Patch(":id")
update(
  @Param("id") id: string,
  @Body() updateProjectDto: UpdateProjectDto,
  @Req() req: Request & {
    user: {
      id: string;
    };
  },
) {
  return this.projectsService.update(
    id,
    req.user.id,
    updateProjectDto,
  );
}

  @Delete(":id")
remove(
  @Param("id") id: string,
  @Req() req: Request & {
    user: {
      id: string;
    };
  },
) {
  return this.projectsService.remove(
    id,
    req.user.id,
  );
}
}
