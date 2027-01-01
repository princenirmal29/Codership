type PublicUser = { id: string; fullName: string };

export interface TaskComment {
  id: string;
  taskId: string;
  authorId: string | null;
  author: PublicUser | null;
  body: string;
  createdAt: string;
}

export type ContributionStatus = "PENDING" | "APPROVED" | "CHANGES_REQUESTED";
export type ReviewDecision = Exclude<ContributionStatus, "PENDING">;

export interface TaskContribution {
  id: string;
  taskId: string;
  authorId: string | null;
  author: PublicUser | null;
  url: string;
  summary: string;
  status: ContributionStatus;
  createdAt: string;
  reviewerId: string | null;
  reviewer: PublicUser | null;
  feedback: string | null;
  reviewedAt: string | null;
}

export interface TaskCollaboration {
  comments: TaskComment[];
  contributions: TaskContribution[];
  moreComments: boolean;
  moreContributions: boolean;
}
