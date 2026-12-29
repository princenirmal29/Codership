"use client";

import { useState } from "react";


import { useRouter } from "next/navigation";


import { Project } from "@/types/project";
import { projectService } from "@/services/project.service";
import { getApiErrorMessage } from "@/services/api-error";
import RequestError from "@/components/ui/RequestError";

import EditProjectModal from "./EditProjectModal";
import Button from "@/components/ui/Button";

type ProjectCardProps = {
  project: Project;
  onUpdated: (updatedProject: Project) => void;
  onDeleted: (projectId: string) => void;
};

export default function ProjectCard({
  project,
  onUpdated,
  onDeleted,
}: ProjectCardProps) {
  const canManage = project.viewerRole === "OWNER" || project.viewerRole === "ADMIN";
  const [showEditModal, setShowEditModal] =
    useState(false);

    const router = useRouter();

  const [deleting, setDeleting] =
    useState(false);
  const [deleteError, setDeleteError] = useState("");

  async function handleDelete() {
    const confirmed = window.confirm(
      `Delete "${project.name}" and all its tasks? This cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeleting(true);
      setDeleteError("");

      await projectService.deleteProject(
        project.id,
      );

      onDeleted(project.id);
    } catch (error) {
      setDeleteError(getApiErrorMessage(error, "Failed to delete project"));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md">
        {deleteError && <div className="mb-4"><RequestError message={deleteError} /></div>}
        {/* Top Section */}

        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {/* Project Color */}

            <div
              className="h-4 w-4 rounded-full"
              style={{
                backgroundColor: project.color,
              }}
            />

            {/* Project Information */}

            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {project.name}
              </h2>
              <p className="text-xs font-medium text-blue-700">{project.viewerRole}</p>

              <p className="mt-1 text-sm text-gray-500">
                {project.description ||
                  "No description"}
              </p>
            </div>
          </div>

          {/* Status */}

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${project.status === "ACTIVE"
                ? "bg-green-100 text-green-700"
                : project.status === "COMPLETED"
                  ? "bg-blue-100 text-blue-700"
                  : "bg-gray-100 text-gray-700"
              }`}
          >
            {project.status}
          </span>
        </div>

        {/* Bottom Section */}

        <div className="mt-6 flex items-center justify-between">
          {/* Created Date */}

          <p className="text-xs text-gray-400">
            Created{" "}
            {new Date(
              project.createdAt,
            ).toLocaleDateString()}
          </p>

          {/* Actions */}

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                router.push(`/projects/${project.id}`)
              }
            >
              Open
            </Button>

            {canManage && <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setShowEditModal(true)
              }
            >
              Edit
            </Button>}

            {project.viewerRole === "OWNER" && <Button
              type="button"
              variant="danger"
              size="sm"
              loading={deleting}
              onClick={handleDelete}
            >
              Delete
            </Button>}
          </div>
        </div>
      </div>

      {/* Edit Modal */}

      {canManage && showEditModal && (
        <EditProjectModal
          project={project}
          onClose={() =>
            setShowEditModal(false)
          }
          onUpdated={onUpdated}
        />
      )}
    </>
  );
}