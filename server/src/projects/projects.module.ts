import { Module } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module";

import { ProjectsController } from "./projects.controller";
import { ProjectsService } from "./projects.service";
import { CollaborationController } from "./collaboration.controller";
import { CollaborationService } from "./collaboration.service";

import { TeamController } from "./team.controller";
import { TeamService } from "./team.service";

@Module({
  imports: [PrismaModule],
  controllers: [ProjectsController, CollaborationController, TeamController],
  providers: [ProjectsService, CollaborationService, TeamService],
})
export class ProjectsModule {}