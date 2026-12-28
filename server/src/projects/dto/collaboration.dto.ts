import { Transform } from "class-transformer";
import { IsBoolean, IsEmail, IsIn, MaxLength } from "class-validator";

export class InviteCollaboratorDto {
  @Transform(({ value }) => typeof value === "string" ? value.trim().toLowerCase() : value)
  @IsEmail()
  @MaxLength(254)
  email!: string;
}

export class ApplicationSettingsDto {
  @IsBoolean()
  acceptingApplications!: boolean;
}

export const collaborationDecisions = ["ACCEPTED", "REJECTED", "CANCELLED"] as const;
export type CollaborationDecision = typeof collaborationDecisions[number];

export class DecideCollaborationDto {
  @IsIn(collaborationDecisions)
  decision!: CollaborationDecision;
}
