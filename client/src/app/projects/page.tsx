"use client";

import { useEffect, useState } from "react";

import DashboardLayout from "@/layouts/DashboardLayout";

import { projectService } from "@/services/project.service";
import { Project } from "@/types/project";
import { getApiErrorMessage } from "@/services/api-error";
import RequestError from "@/components/ui/RequestError";

import ProjectsGrid from "@/components/projects/ProjectsGrid";
import EmptyProjects from "@/components/projects/EmptyProjects";
import NewProjectButton from "@/components/projects/NewProjectButton";
import CreateProjectModal from "@/components/projects/CreateProjectModal";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateModal, setShowCreateModal] =
    useState(false);

  async function fetchProjects() {
    try {
      setLoading(true);
      setError("");

      const data = await projectService.getProjects();

      setProjects(data);
    } catch (error) {
      setError(getApiErrorMessage(error, "Failed to load projects"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProjects();
  }, []);

  function handleProjectUpdated(
    updatedProject: Project,
  ) {
    setProjects((currentProjects) =>
      currentProjects.map((project) =>
        project.id === updatedProject.id
          ? updatedProject
          : project,
      ),
    );
  }

  function handleProjectDeleted(
  projectId: string,
) {
  setProjects((currentProjects) =>
    currentProjects.filter(
      (project) => project.id !== projectId,
    ),
  );
}

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[300px] items-center justify-center">
          <p className="text-gray-500">
            Loading projects...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* Header */}

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Projects
            </h1>

            <p className="mt-2 text-gray-500">
              Manage and organize your projects.
            </p>
          </div>

          <NewProjectButton
            onClick={() =>
              setShowCreateModal(true)
            }
          />
        </div>

        {/* Projects */}

        {error ? (
          <RequestError message={error} onRetry={fetchProjects} />
        ) : projects.length === 0 ? (
          <EmptyProjects />
        ) : (
         <ProjectsGrid
  projects={projects}
  onUpdated={handleProjectUpdated}
  onDeleted={handleProjectDeleted}
/>
        )}

      </div>

      {/* Create Project Modal */}

      {showCreateModal && (
        <CreateProjectModal
          onClose={() =>
            setShowCreateModal(false)
          }
          onCreated={fetchProjects}
        />
      )}
    </DashboardLayout>
  );
}