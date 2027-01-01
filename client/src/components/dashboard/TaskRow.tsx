import Link from "next/link";
import StatusBadge from "@/components/ui/StatusBadge";
import PriorityBadge from "@/components/ui/PriorityBadge";
import type { TaskSummaryRow } from "@/lib/dashboard-summary";

const statuses = { TODO: "Todo", IN_PROGRESS: "In Progress", DONE: "Completed" } as const;
const priorities = { LOW: "Low", MEDIUM: "Medium", HIGH: "High" } as const;
export default function TaskRow({ task, projectName }: TaskSummaryRow) {
  return (
    <tr className="border-b border-neutral-200 hover:bg-neutral-50">
      <td className="px-6 py-4">
        <Link href={`/projects/${task.projectId}`} className="break-words text-sm font-medium text-neutral-900 hover:underline">{task.title}</Link>
        <p className="mt-1 text-xs text-neutral-500">{projectName}</p>
      </td>
      <td className="px-6 py-4"><StatusBadge status={statuses[task.status]} /></td>
      <td className="px-6 py-4"><PriorityBadge priority={priorities[task.priority]} /></td>
      <td className="px-6 py-4 text-sm text-neutral-700"><time dateTime={task.updatedAt}>{new Date(task.updatedAt).toLocaleDateString()}</time></td>
    </tr>
  );
}
