export default function EmptyProjects() {
  return (
    <div className="rounded-xl border-2 border-dashed border-gray-300 bg-white p-16 text-center">
      <h2 className="text-2xl font-semibold text-gray-800">
        No projects yet
      </h2>

      <p className="mt-3 text-gray-500">
        Create your first project to start managing tasks.
      </p>

      <button className="mt-8 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700">
        + Create Project
      </button>
    </div>
  );
}