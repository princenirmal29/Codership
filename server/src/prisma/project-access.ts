import { Prisma, ProjectMemberRole } from "@prisma/client";

export type ProjectCapability = "read" | "manage" | "owner";

/**
 * Keep the authorization predicate in every database statement. Ownership is
 * canonical in Project.ownerId; only accepted collaborator rows grant access.
 * Members can read, admins can manage project settings and tasks, and only the
 * owner may delete the project. Assignment-specific access is handled separately.
 */
export function projectScope(userId: string, capability: ProjectCapability): Pick<Prisma.ProjectWhereInput, "ownerId" | "OR"> {
  if (!userId) throw new Error("Authenticated user ID is required");
  if (capability === "owner") return { ownerId: userId };
  return {
    OR: [
      { ownerId: userId },
      { members: { some: {
        userId,
        ...(capability === "manage" ? { role: ProjectMemberRole.ADMIN } : {}),
      } } },
    ],
  };
}
