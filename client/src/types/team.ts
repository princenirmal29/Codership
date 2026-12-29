export type MemberRole = "OWNER" | "ADMIN" | "MEMBER";
export type CollaboratorRole = Exclude<MemberRole, "OWNER">;
export interface TeamMember {
  id: string;
  fullName: string;
  role: MemberRole;
  joinedAt: string;
}
export type RequestKind = "INVITATION" | "APPLICATION";
export type RequestStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED";
export type RequestDecision = Exclude<RequestStatus, "PENDING">;
interface CollaborationRequest {
  id: string;
  projectId: string;
  userId: string;
  kind: RequestKind;
  status: RequestStatus;
  createdAt: string;
  decidedAt: string | null;
}
export interface ProjectRequest extends CollaborationRequest {
  user: { id: string; fullName: string };
}
export interface MyRequest extends CollaborationRequest {
  project: { id: string; name: string; status: string };
}
export interface OpenProject {
  id: string;
  name: string;
}
