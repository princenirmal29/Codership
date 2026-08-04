import ProjectRow from "./ProjectRow";
import { Project } from "@/types/project";
import { projects } from "@/data/projects";

export default function ProjectTable() {
  return (
    <section className="rounded-2xl border border-neutral-300 bg-card shadow-sm">

      {/* Header */}

      <div className="flex items-center justify-between border-b border-neutral-300 px-6 py-5">

        <h2 className="text-lg font-semibold text-neutral-900">
          Recent Projects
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
                Project
              </th>

              <th className="px-6 py-4 text-sm font-semibold text-neutral-700">
                Owner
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

              <th className="px-6 py-4 text-sm font-semibold text-neutral-700">
                Progress
              </th>

            </tr>

          </thead>

          <tbody>

            {projects.map((project) => (
              <ProjectRow
                key={project.project}
                {...project}
              />
            ))}

          </tbody>

        </table>

      </div>

    </section>
  );
}