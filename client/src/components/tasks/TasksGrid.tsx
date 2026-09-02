import { Task } from "@/types/task";

import TaskCard from "./TaskCard";

type TasksGridProps = {
  tasks: Task[];

  onEdit: (task: Task) => void;

  onDelete: (task: Task) => void;
};

export default function TasksGrid({
  tasks,
  onEdit,
  onDelete,
}: TasksGridProps) {
  return (
    <div className="space-y-4">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}