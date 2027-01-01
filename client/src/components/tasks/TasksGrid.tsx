import { Task } from "@/types/task";

import TaskCard from "./TaskCard";

type TasksGridProps = {
  tasks: Task[];
  canManage?: (task: Task) => boolean;
  viewerId?: string;
  onUpdated?: (task: Task) => void;

  onEdit?: (task: Task) => void;

  onDelete?: (task: Task) => void;
};

export default function TasksGrid({
  tasks,
  canManage = () => true,
  viewerId,
  onUpdated,
  onEdit,
  onDelete,
}: TasksGridProps) {
  return (
    <div className="space-y-4">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          viewerId={viewerId}
          canManage={canManage(task)}
          canChangeStatus={canManage(task) || (!!viewerId && task.assigneeId === viewerId)}
          onUpdated={onUpdated}
          onEdit={canManage(task) ? onEdit : undefined}
          onDelete={canManage(task) ? onDelete : undefined}
        />
      ))}
    </div>
  );
}