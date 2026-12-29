import { BadRequestException, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";

export function requireChanges(data: object) {
  if (!Object.values(data).some(value => value !== undefined)) {
    throw new BadRequestException("Provide at least one field to update");
  }
}

export async function ownedMutation<T>(
  operation: () => Promise<T>,
  resource: "Project" | "Task" | "Project member",
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError &&
      ["P2025", "P2018", "P2003"].includes(error.code)) {
      throw new NotFoundException(resource + " not found");
    }
    throw error;
  }
}
