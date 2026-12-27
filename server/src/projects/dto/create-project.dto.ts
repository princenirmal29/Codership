import { Transform } from "class-transformer";
import { IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from "class-validator";

export class CreateProjectDto {
  @Transform(({ value }) => typeof value === "string" ? value.trim() : value)
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;

  @Transform(({ value }) => typeof value === "string" ? value.trim() : value)
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  description?: string | null;

  @IsString()
  @Matches(/^#[0-9a-fA-F]{6}$/, { message: "color must be a six-digit hex color" })
  color!: string;
}
