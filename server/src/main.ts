import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import cookieParser from "cookie-parser";
import type { Request, Response, NextFunction } from "express";
import { parseClientOrigins } from "./config/cors";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser());

  const clientOrigins = parseClientOrigins(process.env.CLIENT_ORIGINS);
  app.use((req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin;
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && origin && !clientOrigins.includes(origin)) {
      res.status(403).json({ message: "Origin not allowed" });
      return;
    }
    next();
  });

  app.enableCors({
    origin: clientOrigins,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(process.env.PORT ?? 3001);
}

bootstrap();