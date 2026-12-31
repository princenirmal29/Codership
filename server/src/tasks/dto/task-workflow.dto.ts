import { TaskStatus } from "@prisma/client";
import { IsDefined, IsEnum, IsNotEmpty, IsString, MaxLength, ValidateIf } from "class-validator";

export class AssignTaskDto {
  @ValidateIf((_, value) => value !== null)
  @IsDefined()
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  assigneeId!: string | null;
}

export class TaskStatusDto {
  @IsEnum(TaskStatus)
  status!: TaskStatus;
}
