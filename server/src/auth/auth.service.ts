import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Prisma } from "@prisma/client";
import * as bcrypt from "bcrypt";
import { randomUUID } from "node:crypto";
import { UsersService } from "../users/users.service";
import { SignupDto } from "./dto/signup.dto";
import { LoginDto } from "./dto/login.dto";
import { ACCESS_SECONDS, REFRESH_SECONDS, isTokenClaims, newSessionId, sessionValue, TokenClaims } from "./session";

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  private publicUser(user: { id: string; fullName: string; email: string }) {
    return { id: user.id, fullName: user.fullName, email: user.email };
  }

  async signup(dto: SignupDto) {
    const fullName = dto.fullName.trim();
    const email = dto.email.trim().toLowerCase();
    if (!fullName) throw new BadRequestException("Full name is required");
    if (Buffer.byteLength(dto.password, "utf8") > 72) {
      throw new BadRequestException("Password must be no more than 72 UTF-8 bytes");
    }
    if (await this.usersService.findByEmail(email)) throw new ConflictException("Email already exists");
    try {
      const user = await this.usersService.createUser({
        fullName, email, password: await bcrypt.hash(dto.password, 10),
      });
      return this.publicUser(user);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ConflictException("Email already exists");
      }
      throw error;
    }
  }

  private async tokens(userId: string, sid: string) {
    const make = (kind: TokenClaims["kind"], expiresIn: number) =>
      this.jwtService.signAsync({ sub: userId, sid, kind, jti: randomUUID() }, { expiresIn, algorithm: "HS256" });
    const [accessToken, refreshToken] = await Promise.all([
      make("access", ACCESS_SECONDS), make("refresh", REFRESH_SECONDS),
    ]);
    return { accessToken, refreshToken };
  }

  private async verify(token: string | undefined, kind: TokenClaims["kind"]) {
    if (!token) throw new UnauthorizedException("Invalid session");
    try {
      const claims: unknown = await this.jwtService.verifyAsync(token, { algorithms: ["HS256"] });
      if (!isTokenClaims(claims, kind)) throw new Error("Unexpected token type");
      return claims;
    } catch {
      throw new UnauthorizedException("Invalid or expired session");
    }
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email.trim().toLowerCase());
    if (!user || Buffer.byteLength(dto.password, "utf8") > 72 || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException("Invalid email or password");
    }
    const sid = newSessionId();
    const tokens = await this.tokens(user.id, sid);
    await this.usersService.updateRefreshToken(user.id, sessionValue(sid, tokens.refreshToken));
    return { ...tokens, user: this.publicUser(user) };
  }

  async refresh(token: string | undefined) {
    const claims = await this.verify(token, "refresh");
    const previous = sessionValue(claims.sid, token!);
    const tokens = await this.tokens(claims.sub, claims.sid);
    const rotated = await this.usersService.rotateRefreshToken(
      claims.sub, previous, sessionValue(claims.sid, tokens.refreshToken),
    );
    if (!rotated) throw new UnauthorizedException("Invalid or expired session");
    return tokens;
  }

  async logout(accessToken?: string, refreshToken?: string) {
    // An expired access cookie must not prevent signing out. A stale session
    // cannot revoke a newer login; revocation is scoped to the matching sid.
    let claims: TokenClaims | undefined;
    try { claims = await this.verify(accessToken, "access"); } catch {
      try { claims = await this.verify(refreshToken, "refresh"); } catch { /* already signed out */ }
    }
    if (claims) await this.usersService.clearSession(claims.sub, claims.sid);
    return { message: "Logged out successfully" };
  }
}
