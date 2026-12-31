import { api } from "./api";

import {
  Task,
  TaskPriority,
  TaskStatus,
} from "@/types/task";

type CreateTaskData = {
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: string;
};

export const taskService = {
  async assign(id: string, assigneeId: string | null): Promise<Task> {
    return (await api.patch(`/tasks/${id}/assignee`, { assigneeId })).data;
  },
  async changeStatus(id: string, status: TaskStatus): Promise<Task> {
    return (await api.patch(`/tasks/${id}/status`, { status })).data;
  },
  createTask: async (
    data: CreateTaskData,
  ): Promise<Task> => {
    const response = await api.post(
      "/tasks",
      data,
    );

    return response.data;
  },

  deleteTask: async (
  id: string,
): Promise<Task> => {
  const response = await api.delete(
    `/tasks/${id}`,
  );

  return response.data;
},


  updateTask: async (
  id: string,
  data: {
    title?: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
  },
): Promise<Task> => {
  const response = await api.patch(
    `/tasks/${id}`,
    data,
  );

  return response.data;
},


  // Tasks for one project
  getTasks: async (
    projectId: string,
  ): Promise<Task[]> => {
    const response = await api.get("/tasks", {
      params: {
        projectId,
      },
    });

    return response.data;
  },

  // All tasks for logged-in user
  getAllTasks: async (): Promise<Task[]> => {
    const response = await api.get("/tasks");

    return response.data;
  },
};