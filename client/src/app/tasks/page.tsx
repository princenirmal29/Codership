"use client";

import { useEffect, useState } from "react";

import DashboardLayout from "@/layouts/DashboardLayout";

import { projectService } from "@/services/project.service";
import { taskService } from "@/services/task.service";
import { Task } from "@/types/task";
import { getApiErrorMessage } from "@/services/api-error";
import RequestError from "@/components/ui/RequestError";

import TasksGrid from "@/components/tasks/TasksGrid";
import EditTaskModal from "@/components/tasks/EditTaskModal";

export default function TasksPage() {
  const [managedProjects, setManagedProjects] = useState<Set<string>>(new Set());
  const [tasks, setTasks] = useState<Task[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [selectedTask, setSelectedTask] =
    useState<Task | null>(null);

  async function fetchTasks() {
    try {
      setLoading(true);
      setError("");

      const [data, projects] = await Promise.all([taskService.getAllTasks(), projectService.getProjects()]);
      setManagedProjects(new Set(projects.filter(project => project.viewerRole === "OWNER" || project.viewerRole === "ADMIN").map(project => project.id)));
      setTasks(data);
    } catch (error) {
      setManagedProjects(new Set());
      setError(getApiErrorMessage(error, "Failed to load tasks"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTasks();
  }, []);

  function handleTaskUpdated(
    updatedTask: Task,
  ) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === updatedTask.id
          ? updatedTask
          : task,
      ),
    );

    setSelectedTask(null);
  }

  async function handleTaskDelete(
    task: Task,
  ) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await taskService.deleteTask(
        task.id,
      );

      setTasks((currentTasks) =>
        currentTasks.filter(
          (currentTask) =>
            currentTask.id !== task.id,
        ),
      );
    } catch (error) {
      setError(getApiErrorMessage(error, "Failed to delete task"));
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[300px] items-center justify-center">
          <p className="text-gray-500">
            Loading tasks...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* Header */}

        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Tasks
          </h1>

          <p className="mt-1 text-gray-500">
            Manage all your tasks.
          </p>
        </div>

        {/* Error */}

        {error && (
          <RequestError message={error} onRetry={fetchTasks} />
        )}

        {/* Empty State */}

        {!error && tasks.length === 0 && (
          <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">
              No tasks yet
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Create tasks inside your projects.
            </p>
          </div>
        )}

        {/* Tasks */}

        {tasks.length > 0 && (
          <TasksGrid
            tasks={tasks}
            canManage={task => managedProjects.has(task.projectId)}
            onEdit={setSelectedTask}
            onDelete={handleTaskDelete}
          />
        )}

      </div>

      {/* Edit Task Modal */}

      {selectedTask && (
        <EditTaskModal
          task={selectedTask}
          onClose={() =>
            setSelectedTask(null)
          }
          onUpdated={handleTaskUpdated}
        />
      )}

    </DashboardLayout>
  );
}