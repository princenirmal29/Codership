import Checkbox from "@/components/ui/Checkbox";
import Avatar from "@/components/ui/Avatar";
import StatusBadge from "@/components/ui/StatusBadge";
import PriorityBadge from "@/components/ui/PriorityBadge";
import ProgressBar from "@/components/ui/ProgressBar";
import type { DashboardProject } from "@/types/dashboard";


type ProjectRowProps = DashboardProject;
export default function ProjectRow({
    project,
    category,
    owner,
    initials,
    status,
    priority,
    dueDate,
    progress,
}: ProjectRowProps) {
    return (
        <tr className="border-b border-neutral-200 hover:bg-neutral-100 transition-colors">

            <td className="px-6 py-4">
                <Checkbox />
            </td>

            <td className="px-6 py-4">
                <div>
                    <h3 className="text-sm font-semibold text-neutral-900">
                        {project}
                    </h3>

                    <p className="mt-1 text-xs text-neutral-500">
                        {category}
                    </p>
                </div>
            </td>

            <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                    <Avatar initials={initials} />

                    <span className="text-sm font-medium text-neutral-900">
                        {owner}
                    </span>
                </div>
            </td>

            <td className="px-6 py-4">
                <StatusBadge status={status} />
            </td>

            <td className="px-6 py-4">
                <PriorityBadge priority={priority} />
            </td>

            <td className="px-6 py-4 text-sm text-neutral-700">
                {dueDate}
            </td>

            <td className="px-6 py-4">
                <ProgressBar value={progress} />
            </td>

        </tr>
    );
}