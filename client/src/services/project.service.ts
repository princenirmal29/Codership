import { api } from "./api";
import { Project } from "@/types/project";

export const projectService = {
  async getProjects(): Promise<Project[]> {
    const response = await api.get("/projects");
    return response.data;
  },

  async getProject(id: string): Promise<Project> {
    const response = await api.get(`/projects/${id}`);
    return response.data;
  },

  async createProject(data: {
    name: string;
    description?: string;
    color: string;
  }): Promise<Project> {
    const response = await api.post("/projects", data);
    return response.data;
  },

  async updateProject(
    id: string,
    data: Partial<{
      name: string;
      description: string;
      color: string;
      status: Project["status"];
    }>,
  ): Promise<Project> {
    const response = await api.patch(`/projects/${id}`, data);
    return response.data;
  },

  async deleteProject(id: string): Promise<Project> {
    const response = await api.delete(`/projects/${id}`);
    return response.data;
  },
};