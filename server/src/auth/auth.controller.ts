import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";

import type { Response } from "express";
import { AuthService } from "./auth.service";
import { SignupDto } from "./dto/signup.dto";
import { LoginDto } from "./dto/login.dto";
import { RefreshTokenDto } from "./dto/refresh-token.dto";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("signup")
  signup(@Body() signupDto: SignupDto) {
    return this.authService.signup(signupDto);
  }

  @Post("login")
async login(
  @Body() loginDto: LoginDto,
  @Res({ passthrough: true }) res: Response,
) {
  const result = await this.authService.login(loginDto);

  res.cookie("accessToken", result.accessToken, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    maxAge: 1000 * 60 * 15,
  });

  res.cookie("refreshToken", result.refreshToken, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    maxAge: 1000 * 60 * 60 * 24 * 7,
  });

  return {
    user: result.user,
  };
}

  @UseGuards(JwtAuthGuard)
@Get("me")
getProfile(@Req() req: any) {
  return req.user;
}

@Post("logout")
@UseGuards(JwtAuthGuard)
async logout(
  @Req() req: any,
  @Res({ passthrough: true }) res: Response,
) {
  await this.authService.logout(req.user.id);

  res.clearCookie("accessToken", {
  httpOnly: true,
  secure: false,
  sameSite: "lax",
});

res.clearCookie("refreshToken", {
  httpOnly: true,
  secure: false,
  sameSite: "lax",
});

  return {
    message: "Logged out successfully",
  };
}


@Post("refresh")
refresh(@Body() refreshTokenDto: RefreshTokenDto) {
  return this.authService.refresh(refreshTokenDto);
}
}