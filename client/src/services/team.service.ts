import { api } from "./api";
import type { CollaboratorRole, TeamMember, ProjectRequest, MyRequest, OpenProject, RequestDecision } from "@/types/team";

export const teamService = {
  async members(id: string): Promise<TeamMember[]> {
    return (await api.get(`/projects/${id}/members`)).data;
  },
  async changeRole(id: string, userId: string, role: CollaboratorRole) {
    return (await api.patch(`/projects/${id}/members/${userId}`, { role })).data as TeamMember;
  },
  async remove(id: string, userId: string) {
    await api.delete(`/projects/${id}/members/${userId}`);
  },
  async projectRequests(id: string): Promise<ProjectRequest[]> {
    return (await api.get(`/projects/${id}/requests`)).data;
  },
  async myRequests(): Promise<MyRequest[]> {
    return (await api.get("/collaboration/requests")).data;
  },
  async discover(): Promise<OpenProject[]> {
    return (await api.get("/collaboration/open-projects")).data;
  },
  async invite(id: string, email: string) {
    await api.post(`/projects/${id}/invitations`, { email });
  },
  async apply(id: string) {
    await api.post(`/projects/${id}/applications`, {});
  },
  async settings(id: string, acceptingApplications: boolean) {
    await api.patch(`/projects/${id}/applications/settings`, { acceptingApplications });
  },
  async decide(id: string, decision: RequestDecision) {
    await api.patch(`/collaboration/requests/${id}`, { decision });
  },
};
