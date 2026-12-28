-- Existing projects remain private and closed to applications by default.
ALTER TABLE "Project" ADD COLUMN "acceptingApplications" BOOLEAN NOT NULL DEFAULT false;

CREATE TYPE "CollaborationRequestKind" AS ENUM ('INVITATION', 'APPLICATION');
CREATE TYPE "CollaborationRequestStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED');

CREATE TABLE "CollaborationRequest" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" "CollaborationRequestKind" NOT NULL,
    "status" "CollaborationRequestStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "decidedAt" TIMESTAMP(3),
    CONSTRAINT "CollaborationRequest_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CollaborationRequest_projectId_userId_key" ON "CollaborationRequest"("projectId", "userId");
CREATE INDEX "CollaborationRequest_userId_status_idx" ON "CollaborationRequest"("userId", "status");
CREATE INDEX "CollaborationRequest_projectId_status_idx" ON "CollaborationRequest"("projectId", "status");

ALTER TABLE "CollaborationRequest" ADD CONSTRAINT "CollaborationRequest_projectId_fkey"
    FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CollaborationRequest" ADD CONSTRAINT "CollaborationRequest_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
