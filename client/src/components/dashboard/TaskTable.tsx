import { tasks } from "@/data/tasks";
import TaskRow from "./TaskRow";

export default function TaskTable() {
  return (
    <section className="rounded-2xl border border-neutral-300 bg-card shadow-sm">

      {/* Header */}

      <div className="flex items-center justify-between border-b border-neutral-300 px-6 py-5">

        <h2 className="text-lg font-semibold text-neutral-900">
          Recent Tasks
        </h2>

        <button className="text-sm font-medium text-primary hover:underline">
          View All
        </button>

      </div>

      {/* Table */}

      <div className="overflow-x-auto">

        <table className="w-full">

          <thead>

            <tr className="border-b border-neutral-300 text-left">

              <th className="px-6 py-4"></th>

              <th className="px-6 py-4 text-sm font-semibold text-neutral-700">
                Task
              </th>

              <th className="px-6 py-4 text-sm font-semibold text-neutral-700">
                Assignee
              </th>

              <th className="px-6 py-4 text-sm font-semibold text-neutral-700">
                Status
              </th>

              <th className="px-6 py-4 text-sm font-semibold text-neutral-700">
                Priority
              </th>

              <th className="px-6 py-4 text-sm font-semibold text-neutral-700">
                Due Date
              </th>

            </tr>

          </thead>

          <tbody>

            {tasks.map((task) => (
              <TaskRow
                key={task.title}
                {...task}
              />
            ))}

          </tbody>

        </table>

      </div>

    </section>
  );
}