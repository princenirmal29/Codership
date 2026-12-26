import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

import { CreateUserDto } from "./dto/create-user.dto";

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async createUser(createUserDto: CreateUserDto) {
    return this.prisma.user.create({
      data: createUserDto,
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findFirst({
      where: { email: { equals: email, mode: "insensitive" } },
    });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: {
        id,
      },
    });
  }
  async updateRefreshToken(
  userId: string,
  refreshToken: string | null,
) {
  return this.prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      refreshToken,
    },
  });
}

async clearRefreshToken(userId: string) {
  return this.prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      refreshToken: null,
    },
  });
}
  async rotateRefreshToken(userId: string, previous: string, next: string) {
    const result = await this.prisma.user.updateMany({
      where: { id: userId, refreshToken: previous },
      data: { refreshToken: next },
    });
    return result.count === 1;
  }

  async clearSession(userId: string, sid: string) {
    await this.prisma.user.updateMany({
      where: { id: userId, refreshToken: { startsWith: sid + ":" } },
      data: { refreshToken: null },
    });
  }
}