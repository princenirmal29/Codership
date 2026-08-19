"use client";

import { useState } from "react";

import { projectService } from "@/services/project.service";
import { Project } from "@/types/project";

type EditProjectModalProps = {
  project: Project;
  onClose: () => void;
  onUpdated: (updatedProject: Project) => void;
};

export default function EditProjectModal({
  project,
  onClose,
  onUpdated,
}: EditProjectModalProps) {
  const [name, setName] = useState(project.name);

  const [description, setDescription] = useState(
    project.description ?? "",
  );

  const [color, setColor] = useState(project.color);

  const [status, setStatus] =
    useState<Project["status"]>(project.status);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  async function handleSubmit(
    e: React.FormEvent,
  ) {
    e.preventDefault();

    if (!name.trim()) {
      setError("Project name is required");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const updatedProject =
        await projectService.updateProject(
          project.id,
          {
            name: name.trim(),
            description: description.trim(),
            color,
            status,
          },
        );

      console.log(
        "PROJECT UPDATED SUCCESSFULLY:",
        updatedProject,
      );

      onUpdated(updatedProject);

      onClose();
    } catch (error: any) {
      console.error(
        "EDIT PROJECT ERROR:",
        error,
      );

      console.error(
        "EDIT PROJECT RESPONSE:",
        error.response?.data,
      );

      setError(
        error.response?.data?.message ??
          "Failed to update project",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        {/* Header */}

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Edit Project
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Update your project details.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-2xl text-gray-400 hover:text-gray-700"
          >
            ×
          </button>
        </div>

        {/* Form */}

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          {/* Project Name */}

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Project name
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          {/* Description */}

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Description
            </label>

            <textarea
              value={description}
              onChange={(e) =>
                setDescription(e.target.value)
              }
              rows={4}
              className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          {/* Color */}

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Project color
            </label>

            <div className="flex items-center gap-3">
              <input
                type="color"
                value={color}
                onChange={(e) =>
                  setColor(e.target.value)
                }
                className="h-10 w-14 cursor-pointer rounded border"
              />

              <span className="text-sm text-gray-500">
                {color}
              </span>
            </div>
          </div>

          {/* Status */}

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Status
            </label>

            <select
              value={status}
              onChange={(e) =>
                setStatus(
                  e.target.value as Project["status"],
                )
              }
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
            >
              <option value="ACTIVE">
                Active
              </option>

              <option value="COMPLETED">
                Completed
              </option>

              <option value="ARCHIVED">
                Archived
              </option>
            </select>
          </div>

          {/* Error */}

          {error && (
            <p className="text-sm text-red-600">
              {error}
            </p>
          )}

          {/* Buttons */}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Saving..."
                : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}