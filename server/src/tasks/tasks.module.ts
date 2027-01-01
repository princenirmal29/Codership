import { Module } from "@nestjs/common";

import { TasksController } from "./tasks.controller";
import { TaskCollaborationController } from "./task-collaboration.controller";
import { TaskCollaborationService } from "./task-collaboration.service";
import { TasksService } from "./tasks.service";

@Module({
  controllers: [TasksController, TaskCollaborationController],
  providers: [TasksService, TaskCollaborationService],
})
export class TasksModule {}