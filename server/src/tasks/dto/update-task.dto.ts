import {
  IsEnum,
  IsOptional,
  IsString,
} from "class-validator";

import {
  TaskPriority,
  TaskStatus,
} from "./create-task.dto";

export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;
}