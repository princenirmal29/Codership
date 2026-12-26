import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { ConfigService } from "@nestjs/config";
import type { Request } from "express";
import { UsersService } from "../../users/users.service";
import { isTokenClaims } from "../session";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService, private readonly usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([(request: Request) => request?.cookies?.accessToken]),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>("JWT_SECRET"),
      algorithms: ["HS256"],
    });
  }

  async validate(payload: unknown) {
    if (!isTokenClaims(payload, "access")) throw new UnauthorizedException("Invalid access token");
    const user = await this.usersService.findById(payload.sub);
    if (!user?.refreshToken?.startsWith(payload.sid + ":")) throw new UnauthorizedException("Session expired");
    return { id: user.id, fullName: user.fullName, email: user.email };
  }
}
