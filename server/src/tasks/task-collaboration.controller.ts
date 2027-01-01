import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import type { Request } from "express";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { ReviewContributionDto, SubmitContributionDto, TaskCommentDto } from "./dto/task-collaboration.dto";
import { TaskCollaborationService } from "./task-collaboration.service";

type AuthRequest = Request & { user: { id: string } };

@UseGuards(JwtAuthGuard)
@Controller("tasks/:taskId")
export class TaskCollaborationController {
  constructor(private readonly collaboration: TaskCollaborationService) {}

  @Get("collaboration")
  list(@Param("taskId") taskId: string, @Req() req: AuthRequest) {
    return this.collaboration.list(taskId, req.user.id);
  }

  @Post("comments")
  comment(@Param("taskId") taskId: string, @Body() dto: TaskCommentDto, @Req() req: AuthRequest) {
    return this.collaboration.comment(taskId, req.user.id, dto.body);
  }

  @Post("contributions")
  submit(@Param("taskId") taskId: string, @Body() dto: SubmitContributionDto, @Req() req: AuthRequest) {
    return this.collaboration.submit(taskId, req.user.id, dto);
  }

  @Patch("contributions/:contributionId/review")
  review(@Param("taskId") taskId: string, @Param("contributionId") id: string,
    @Body() dto: ReviewContributionDto, @Req() req: AuthRequest) {
    return this.collaboration.review(taskId, id, req.user.id, dto);
  }
}
