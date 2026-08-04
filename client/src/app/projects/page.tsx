"use client";

import { useEffect, useState } from "react";

import DashboardLayout from "@/layouts/DashboardLayout";
import { projectService } from "@/services/project.service";
import { Project } from "@/types/project";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const data = await projectService.getProjects();
        setProjects(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <h2>Loading projects...</h2>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">
          Projects
        </h1>

        {projects.length === 0 ? (
          <p>No projects found.</p>
        ) : (
          <div className="space-y-4">
            {projects.map((project) => (
              <div
                key={project.id}
                className="rounded-lg border bg-white p-6 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="h-4 w-4 rounded-full"
                    style={{
                      backgroundColor: project.color,
                    }}
                  />

                  <h2 className="text-xl font-semibold">
                    {project.name}
                  </h2>
                </div>

                <p className="mt-2 text-gray-600">
                  {project.description}
                </p>

                <p className="mt-4 text-sm text-gray-500">
                  Status: {project.status}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}