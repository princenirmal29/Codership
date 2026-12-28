import { Module } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module";

import { ProjectsController } from "./projects.controller";
import { ProjectsService } from "./projects.service";
import { CollaborationController } from "./collaboration.controller";
import { CollaborationService } from "./collaboration.service";

@Module({
  imports: [PrismaModule],
  controllers: [ProjectsController, CollaborationController],
  providers: [ProjectsService, CollaborationService],
})
export class ProjectsModule {}