import { api } from "./api";
import type { ReviewDecision, TaskCollaboration } from "@/types/task-collaboration";

export const taskCollaborationService = {
  async list(taskId: string): Promise<TaskCollaboration> {
    return (await api.get(`/tasks/${taskId}/collaboration`)).data;
  },
  async comment(taskId: string, body: string) {
    await api.post(`/tasks/${taskId}/comments`, { body });
  },
  async submit(taskId: string, url: string, summary: string) {
    await api.post(`/tasks/${taskId}/contributions`, { url, summary });
  },
  async review(taskId: string, contributionId: string, decision: ReviewDecision, feedback: string) {
    await api.patch(`/tasks/${taskId}/contributions/${contributionId}/review`, { decision, feedback });
  },
};
