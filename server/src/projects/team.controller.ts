import { Body, Controller, Delete, Get, Param, Patch, Req, UseGuards } from "@nestjs/common";
import { IsIn } from "class-validator";
import type { Request } from "express";
import type { ProjectMemberRole } from "@prisma/client";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { TeamService } from "./team.service";

class MemberRoleDto {
  @IsIn(["ADMIN", "MEMBER"])
  role!: ProjectMemberRole;
}
type AuthenticatedRequest = Request & { user: { id: string } };

@UseGuards(JwtAuthGuard)
@Controller("projects/:projectId/members")
export class TeamController {
  constructor(private readonly team: TeamService) {}

  @Get()
  list(@Param("projectId") projectId: string, @Req() req: AuthenticatedRequest) {
    return this.team.list(projectId, req.user.id);
  }

  @Patch(":userId")
  changeRole(@Param("projectId") projectId: string, @Param("userId") userId: string,
    @Body() dto: MemberRoleDto, @Req() req: AuthenticatedRequest) {
    return this.team.changeRole(projectId, req.user.id, userId, dto.role);
  }

  @Delete(":userId")
  remove(@Param("projectId") projectId: string, @Param("userId") userId: string, @Req() req: AuthenticatedRequest) {
    return this.team.remove(projectId, req.user.id, userId);
  }
}
