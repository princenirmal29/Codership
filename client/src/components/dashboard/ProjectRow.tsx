import Link from "next/link";
import StatusBadge from "@/components/ui/StatusBadge";
import ProgressBar from "@/components/ui/ProgressBar";
import type { ProjectSummaryRow } from "@/lib/dashboard-summary";

const statuses = { ACTIVE: "Active", COMPLETED: "Completed", ARCHIVED: "Archived" } as const;
export default function ProjectRow({ project, progress }: ProjectSummaryRow) {
  return (
    <tr className="border-b border-neutral-200 hover:bg-neutral-50">
      <td className="px-6 py-4"><Link href={`/projects/${project.id}`} className="flex items-center gap-2 text-sm font-semibold text-neutral-900 hover:underline"><span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: project.color }} />{project.name}</Link></td>
      <td className="px-6 py-4 text-sm">{project.viewerRole}</td>
      <td className="px-6 py-4"><StatusBadge status={statuses[project.status]} /></td>
      <td className="px-6 py-4">{progress.percent === null ? <span className="text-sm text-neutral-500">No tasks</span> : <><ProgressBar value={progress.percent} /><p className="mt-1 text-xs text-neutral-500">{progress.done} of {progress.total} done</p></>}</td>
    </tr>
  );
}
