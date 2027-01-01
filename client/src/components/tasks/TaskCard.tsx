import { Task } from "@/types/task";

import TaskCollaboration from "./TaskCollaboration";
import TaskWorkflow from "./TaskWorkflow";
import Button from "@/components/ui/Button";

type TaskCardProps = {
  task: Task;
  canManage?: boolean;
  viewerId?: string;
  canChangeStatus?: boolean;
  onUpdated?: (task: Task) => void;

  onEdit?: (task: Task) => void;

  onDelete?: (task: Task) => void;
};

export default function TaskCard({
  task,
  canManage = false,
  viewerId,
  canChangeStatus = false,
  onUpdated,
  onEdit,
  onDelete,
}: TaskCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">

        {/* Task Information */}

        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-gray-900">
            {task.title}
          </h2>

          <p className="mt-1 text-sm text-gray-600">{task.project?.name && `${task.project.name} · `}Assignee: {task.assignee?.fullName ?? "Unassigned"}</p>
          {task.description && (
            <p className="mt-2 text-sm text-gray-500">
              {task.description}
            </p>
          )}
        </div>

        {/* Status, Priority and Actions */}

        <div className="flex flex-wrap items-center gap-2">

          {/* Status */}

          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              task.status === "TODO"
                ? "bg-gray-100 text-gray-700"
                : task.status === "IN_PROGRESS"
                  ? "bg-blue-100 text-blue-700"
                  : "bg-green-100 text-green-700"
            }`}
          >
            {task.status}
          </span>

          {/* Priority */}

          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              task.priority === "HIGH"
                ? "bg-red-100 text-red-700"
                : task.priority === "MEDIUM"
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-green-100 text-green-700"
            }`}
          >
            {task.priority}
          </span>

          {/* Edit */}

          {onEdit && <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onEdit(task)}
          >
            Edit
          </Button>}

          {/* Delete */}

          {onDelete && <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={() => onDelete(task)}
          >
            Delete
          </Button>}

        </div>

      </div>
      {onUpdated && (canManage || canChangeStatus) && <TaskWorkflow task={task} canManage={canManage} canChangeStatus={canChangeStatus} onUpdated={onUpdated} />}
      <TaskCollaboration task={task} canManage={canManage} viewerId={viewerId} />
    </div>
  );
}