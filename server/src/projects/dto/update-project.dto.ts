import { PartialType } from "@nestjs/mapped-types";
import { ProjectStatus } from "@prisma/client";
import { IsEnum, ValidateIf } from "class-validator";
import { CreateProjectDto } from "./create-project.dto";

export class UpdateProjectDto extends PartialType(CreateProjectDto, { skipNullProperties: false }) {
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(ProjectStatus)
  status?: ProjectStatus;
}
