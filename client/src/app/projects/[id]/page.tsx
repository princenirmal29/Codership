"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { useAuth } from "@/providers/AuthProvider";
import DashboardLayout from "@/layouts/DashboardLayout";

import { projectService } from "@/services/project.service";
import { taskService } from "@/services/task.service";

import { Project } from "@/types/project";
import { Task } from "@/types/task";
import { getApiErrorMessage } from "@/services/api-error";
import RequestError from "@/components/ui/RequestError";

import EditProjectModal from "@/components/projects/EditProjectModal";
import CreateTaskModal from "@/components/tasks/CreateTaskModal";
import EditTaskModal from "@/components/tasks/EditTaskModal";
import TasksGrid from "@/components/tasks/TasksGrid";

import ProjectTeam from "@/components/team/ProjectTeam";
import Button from "@/components/ui/Button";

export default function ProjectDetailsPage() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();

  const projectId = params.id as string;

  // =========================
  // Project State
  // =========================

  const [project, setProject] =
    useState<Project | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [showEditModal, setShowEditModal] =
    useState(false);

  const [deleting, setDeleting] =
    useState(false);

  // =========================
  // Task State
  // =========================

  const [tasks, setTasks] =
    useState<Task[]>([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [tasksError, setTasksError] = useState("");
  const [taskMutationError, setTaskMutationError] = useState("");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const [
    showCreateTaskModal,
    setShowCreateTaskModal,
  ] = useState(false);

  // =========================
  // Fetch Project
  // =========================

  async function fetchProject() {
    try {
      setLoading(true);
      setError("");

      const data =
        await projectService.getProject(
          projectId,
        );

      setProject(data);
    } catch (error) {
      setProject(null);
      setError(getApiErrorMessage(error, "Failed to load project"));
    } finally {
      setLoading(false);
    }
  }

  // =========================
  // Fetch Tasks
  // =========================

  async function fetchTasks() {
    try {
      setTasksLoading(true);
      setTasksError("");
      setTaskMutationError("");
      const data =
        await taskService.getTasks(
          projectId,
        );

      setTasks(data);
    } catch (error) {
      setTasks([]);
      setTasksError(getApiErrorMessage(error, "Failed to load project tasks"));
    } finally {
      setTasksLoading(false);
    }
  }

  // =========================
  // Load Data
  // =========================

  useEffect(() => {
    if (!projectId) {
      return;
    }

    fetchProject();
    fetchTasks();
  }, [projectId]);

  // =========================
  // Update Project
  // =========================

  function handleProjectUpdated(
    updatedProject: Project,
  ) {
    setProject(updatedProject);

    setShowEditModal(false);
  }

  // =========================
  // Delete Project
  // =========================

  async function handleDelete() {
    if (!project) {
      return;
    }

    const confirmed = window.confirm(
      `Delete "${project.name}" and all its tasks? This cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeleting(true);
      setError("");

      await projectService.deleteProject(
        project.id,
      );

      router.push("/projects");
    } catch (error) {
      setError(getApiErrorMessage(error, "Failed to delete project"));
    } finally {
      setDeleting(false);
    }
  }

  function handleTaskUpdated(updatedTask: Task) {
    setTasks(current => current.map(task => task.id === updatedTask.id ? { ...task, ...updatedTask } : task));
    setSelectedTask(null);
    setTaskMutationError("");
  }

  async function handleTaskDelete(task: Task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    setTaskMutationError("");
    try {
      await taskService.deleteTask(task.id);
      setTasks(current => current.filter(item => item.id !== task.id));
    } catch (error) {
      setTaskMutationError(getApiErrorMessage(error, "Failed to delete task"));
    }
  }

  // =========================
  // Loading State
  // =========================

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[300px] items-center justify-center">
          <p className="text-gray-500">
            Loading project...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  // =========================
  // Error State
  // =========================

  if (error && !project) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[300px] flex-col items-center justify-center">
          <RequestError message={error} onRetry={fetchProject} />

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              router.push("/projects")
            }
            className="mt-4"
          >
            Back to Projects
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  if (!project) {
    return null;
  }

  const canManage = project.viewerRole === "OWNER" || project.viewerRole === "ADMIN";
  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* =========================
            Header
        ========================= */}

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">

            <div
              className="h-6 w-6 rounded-full"
              style={{
                backgroundColor:
                  project.color,
              }}
            />

            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {project.name}
              </h1>

              <p className="mt-1 text-gray-500">
                Project details and information
              </p>
            </div>

          </div>

          {/* Actions */}

          <div className="flex gap-3">

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                router.push("/projects")
              }
            >
              Back to Projects
            </Button>

            {canManage && <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() =>
                setShowEditModal(true)
              }
            >
              Edit Project
            </Button>}

            {project.viewerRole === "OWNER" && <Button
              type="button"
              variant="danger"
              size="sm"
              loading={deleting}
              onClick={handleDelete}
            >
              Delete Project
            </Button>}

          </div>
        </div>

        {/* =========================
            Error
        ========================= */}

        {error && (
          <RequestError message={error} />
        )}

        {/* =========================
            Project Information
        ========================= */}

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

          <h2 className="text-lg font-semibold text-gray-900">
            Project Information
          </h2>

          <div className="mt-6 grid gap-6 md:grid-cols-2">

            {/* Description */}

            <div className="md:col-span-2">
              <p className="text-sm font-medium text-gray-500">
                Description
              </p>

              <p className="mt-2 text-gray-900">
                {project.description ||
                  "No description"}
              </p>
            </div>

            {/* Status */}

            <div>
              <p className="text-sm font-medium text-gray-500">
                Status
              </p>

              <span
                className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                  project.status === "ACTIVE"
                    ? "bg-green-100 text-green-700"
                    : project.status ===
                        "COMPLETED"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-gray-100 text-gray-700"
                }`}
              >
                {project.status}
              </span>
            </div>

            {/* Color */}

            <div>
              <p className="text-sm font-medium text-gray-500">
                Project Color
              </p>

              <div className="mt-2 flex items-center gap-3">

                <div
                  className="h-6 w-6 rounded-full border"
                  style={{
                    backgroundColor:
                      project.color,
                  }}
                />

                <span className="text-sm text-gray-700">
                  {project.color}
                </span>

              </div>
            </div>

            {/* Created */}

            <div>
              <p className="text-sm font-medium text-gray-500">
                Created
              </p>

              <p className="mt-2 text-gray-900">
                {new Date(
                  project.createdAt,
                ).toLocaleDateString()}
              </p>
            </div>

            {/* Updated */}

            <div>
              <p className="text-sm font-medium text-gray-500">
                Last Updated
              </p>

              <p className="mt-2 text-gray-900">
                {new Date(
                  project.updatedAt,
                ).toLocaleDateString()}
              </p>
            </div>

          </div>
        </div>

        <ProjectTeam key={project.id} project={project} onMembershipChanged={fetchTasks} />

        {/* =========================
            Tasks
        ========================= */}

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

          <div className="flex items-center justify-between">

            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Tasks
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Manage tasks for this project.
              </p>
            </div>

            {canManage && <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() =>
                setShowCreateTaskModal(true)
              }
            >
              Create Task
            </Button>}

          </div>

          {/* Empty Tasks */}

          {tasksLoading ? (
            <p className="py-8 text-center text-sm text-gray-500">Loading tasks...</p>
          ) : tasksError ? (
            <RequestError message={tasksError} onRetry={fetchTasks} />
          ) : tasks.length === 0 ? (

            <div className="py-12 text-center">

              <p className="text-gray-500">
                No tasks yet.
              </p>

              <p className="mt-1 text-sm text-gray-400">
                {canManage ? "Create your first task for this project." : "No tasks have been created by the project managers."}
              </p>

            </div>

          ) : (

            <div className="mt-6">
              {taskMutationError && <RequestError message={taskMutationError} />}
              <TasksGrid tasks={tasks} canManage={() => canManage} viewerId={user?.id} onUpdated={handleTaskUpdated} onEdit={canManage ? setSelectedTask : undefined} onDelete={canManage ? handleTaskDelete : undefined} />
            </div>

          )}

        </div>

      </div>

      {/* =========================
          Edit Project Modal
      ========================= */}

      {canManage && showEditModal && (

        <EditProjectModal
          project={project}
          onClose={() =>
            setShowEditModal(false)
          }
          onUpdated={handleProjectUpdated}
        />

      )}

      {/* =========================
          Create Task Modal
      ========================= */}

      {canManage && selectedTask && (
        <EditTaskModal task={selectedTask} onClose={() => setSelectedTask(null)} onUpdated={handleTaskUpdated} />
      )}

      {canManage && showCreateTaskModal && (

        <CreateTaskModal
          projectId={projectId}
          onClose={() =>
            setShowCreateTaskModal(false)
          }
          onCreated={fetchTasks}
        />

      )}

    </DashboardLayout>
  );
}