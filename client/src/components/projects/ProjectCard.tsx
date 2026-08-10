import { Project } from "@/types/project";

type ProjectCardProps = {
  project: Project;
};

export default function ProjectCard({
  project,
}: ProjectCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div
            className="h-4 w-4 rounded-full"
            style={{
              backgroundColor: project.color,
            }}
          />

          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {project.name}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {project.description || "No description"}
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            project.status === "ACTIVE"
              ? "bg-green-100 text-green-700"
              : project.status === "COMPLETED"
                ? "bg-blue-100 text-blue-700"
                : "bg-gray-100 text-gray-700"
          }`}
        >
          {project.status}
        </span>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <p className="text-xs text-gray-400">
          Created{" "}
          {new Date(project.createdAt).toLocaleDateString()}
        </p>

        <div className="flex gap-2">
          <button className="rounded-lg border px-3 py-1 text-sm hover:bg-gray-100">
            Open
          </button>

          <button className="rounded-lg border px-3 py-1 text-sm hover:bg-gray-100">
            Edit
          </button>

          <button className="rounded-lg border border-red-300 px-3 py-1 text-sm text-red-600 hover:bg-red-50">
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}