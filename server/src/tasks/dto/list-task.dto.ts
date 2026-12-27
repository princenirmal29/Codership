import { IsNotEmpty, IsString, MaxLength, ValidateIf } from "class-validator";

export class ListTaskDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  projectId?: string;
}
