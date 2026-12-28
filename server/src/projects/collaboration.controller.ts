import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import type { Request } from "express";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CollaborationService } from "./collaboration.service";
import { ApplicationSettingsDto, DecideCollaborationDto, InviteCollaboratorDto } from "./dto/collaboration.dto";

type AuthenticatedRequest = Request & { user: { id: string } };

@UseGuards(JwtAuthGuard)
@Controller()
export class CollaborationController {
  constructor(private readonly collaboration: CollaborationService) {}

  @Post("projects/:projectId/invitations")
  invite(@Param("projectId") projectId: string, @Body() dto: InviteCollaboratorDto, @Req() req: AuthenticatedRequest) {
    return this.collaboration.invite(projectId, req.user.id, dto.email);
  }

  @Post("projects/:projectId/applications")
  apply(@Param("projectId") projectId: string, @Body() dto: Record<string, never>, @Req() req: AuthenticatedRequest) {
    return this.collaboration.apply(projectId, req.user.id, dto);
  }

  @Patch("projects/:projectId/applications/settings")
  settings(@Param("projectId") projectId: string, @Body() dto: ApplicationSettingsDto, @Req() req: AuthenticatedRequest) {
    return this.collaboration.setApplications(projectId, req.user.id, dto.acceptingApplications);
  }

  @Get("projects/:projectId/requests")
  projectRequests(@Param("projectId") projectId: string, @Req() req: AuthenticatedRequest) {
    return this.collaboration.projectRequests(projectId, req.user.id);
  }

  @Get("collaboration/requests")
  myRequests(@Req() req: AuthenticatedRequest) {
    return this.collaboration.myRequests(req.user.id);
  }

  @Get("collaboration/open-projects")
  openProjects(@Req() req: AuthenticatedRequest) {
    return this.collaboration.openProjects(req.user.id);
  }

  @Patch("collaboration/requests/:requestId")
  decide(@Param("requestId") requestId: string, @Body() dto: DecideCollaborationDto, @Req() req: AuthenticatedRequest) {
    return this.collaboration.decide(requestId, req.user.id, dto.decision);
  }
}
