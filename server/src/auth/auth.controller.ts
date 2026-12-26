import { Body, Controller, Get, HttpCode, Post, Req, Res, UseGuards } from "@nestjs/common";
import type { CookieOptions, Request, Response } from "express";
import { AuthService } from "./auth.service";
import { SignupDto } from "./dto/signup.dto";
import { LoginDto } from "./dto/login.dto";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";
import { ACCESS_SECONDS, REFRESH_SECONDS } from "./session";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private cookieOptions(): CookieOptions {
    return { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" };
  }

  private setCookies(res: Response, tokens: { accessToken: string; refreshToken: string }) {
    res.cookie("accessToken", tokens.accessToken, { ...this.cookieOptions(), maxAge: ACCESS_SECONDS * 1000 });
    res.cookie("refreshToken", tokens.refreshToken, { ...this.cookieOptions(), maxAge: REFRESH_SECONDS * 1000 });
  }

  @Post("signup")
  signup(@Body() dto: SignupDto) {
    return this.authService.signup(dto);
  }

  @Post("login")
  @HttpCode(200)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.login(dto);
    this.setCookies(res, result);
    return { user: result.user };
  }

  @UseGuards(JwtAuthGuard)
  @Get("me")
  getProfile(@Req() req: Request) {
    return req.user;
  }

  @Post("refresh")
  @HttpCode(200)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.refresh(req.cookies?.refreshToken);
    this.setCookies(res, result);
    return { message: "Session refreshed" };
  }

  @Post("logout")
  @HttpCode(200)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.logout(req.cookies?.accessToken, req.cookies?.refreshToken);
    res.clearCookie("accessToken", this.cookieOptions());
    res.clearCookie("refreshToken", this.cookieOptions());
    return result;
  }
}
