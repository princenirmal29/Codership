import { Transform } from "class-transformer";
import { IsIn, IsNotEmpty, IsString, MaxLength } from "class-validator";

const trim = ({ value }: { value: unknown }) => typeof value === "string" ? value.trim() : value;

export class TaskCommentDto {
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  body!: string;
}

export class SubmitContributionDto {
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(2048)
  url!: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  summary!: string;
}

export class ReviewContributionDto {
  @IsIn(["APPROVED", "CHANGES_REQUESTED"])
  decision!: "APPROVED" | "CHANGES_REQUESTED";

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  feedback!: string;
}
