import {
  ConflictException,
  Injectable,
} from "@nestjs/common";

import * as bcrypt from "bcrypt";

import { UsersService } from "../users/users.service";

import { SignupDto } from "./dto/signup.dto";
import { LoginDto } from "./dto/login.dto";
import { RefreshTokenDto } from "./dto/refresh-token.dto";
import { JwtService } from "@nestjs/jwt";

@Injectable()
export class AuthService {
 constructor(
  private readonly usersService: UsersService,
  private readonly jwtService: JwtService,
) {}

  async signup(signupDto: SignupDto) {
    const existingUser =
      await this.usersService.findByEmail(
        signupDto.email,
      );

    if (existingUser) {
      throw new ConflictException(
        "Email already exists",
      );
    }

    const hashedPassword =
      await bcrypt.hash(
        signupDto.password,
        10,
      );

    return this.usersService.createUser({
  ...signupDto,
  password: hashedPassword,
});
  }

  async login(loginDto: LoginDto) {
  const user = await this.usersService.findByEmail(loginDto.email);

  if (!user) {
    throw new ConflictException("Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(
    loginDto.password,
    user.password,
  );

  if (!isPasswordValid) {
    throw new ConflictException("Invalid email or password");
  }

  const payload = {
  sub: user.id,
  email: user.email,
};

const accessToken = await this.jwtService.signAsync(payload, {
  expiresIn: "15m",
});

const refreshToken = await this.jwtService.signAsync(payload, {
  expiresIn: "7d",
});

const hashedRefreshToken = await bcrypt.hash(
  refreshToken,
  10,
);

await this.usersService.updateRefreshToken(
  user.id,
  hashedRefreshToken,
);

return {
  accessToken,
  refreshToken,
  user: {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
  },
};
}

async logout(userId: string) {
  await this.usersService.clearRefreshToken(userId);

  return {
    message: "Logged out successfully",
  };
}

async refresh(refreshTokenDto: RefreshTokenDto) {
  const payload = await this.jwtService.verifyAsync(
    refreshTokenDto.refreshToken,
  );

  const user = await this.usersService.findById(payload.sub);

  if (!user || !user.refreshToken) {
    throw new ConflictException("Invalid refresh token");
  }

  const isMatch = await bcrypt.compare(
    refreshTokenDto.refreshToken,
    user.refreshToken,
  );

  if (!isMatch) {
    throw new ConflictException("Invalid refresh token");
  }

  const newPayload = {
    sub: user.id,
    email: user.email,
  };

  const accessToken = await this.jwtService.signAsync(
    newPayload,
    {
      expiresIn: "15m",
    },
  );

  return {
    accessToken,
  };
}
}