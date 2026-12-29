// Project returned by the NestJS API (matches the Prisma Project model).
import type { MemberRole } from "./team";

export type ProjectStatus = "ACTIVE" | "COMPLETED" | "ARCHIVED";

export interface Project {
  id: string;
  name: string;
  description: string | null;
  color: string;
  status: ProjectStatus;
  ownerId: string;
  viewerRole: MemberRole;
  acceptingApplications: boolean;
  createdAt: string;
  updatedAt: string;
}
