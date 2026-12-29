import { Task } from "@/types/task";

import TaskCard from "./TaskCard";

type TasksGridProps = {
  tasks: Task[];
  canManage?: (task: Task) => boolean;

  onEdit?: (task: Task) => void;

  onDelete?: (task: Task) => void;
};

export default function TasksGrid({
  tasks,
  canManage = () => true,
  onEdit,
  onDelete,
}: TasksGridProps) {
  return (
    <div className="space-y-4">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onEdit={canManage(task) ? onEdit : undefined}
          onDelete={canManage(task) ? onDelete : undefined}
        />
      ))}
    </div>
  );
}