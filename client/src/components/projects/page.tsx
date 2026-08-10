return (
  <DashboardLayout>
    <div className="space-y-8">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Projects
          </h1>

          <p className="mt-2 text-gray-500">
            Manage and organize your projects.
          </p>
        </div>

        <NewProjectButton
          onClick={() => setShowCreateModal(true)}
        />
      </div>

      {projects.length === 0 ? (
        <EmptyProjects />
      ) : (
        <ProjectsGrid
          projects={projects}
        />
      )}

    </div>

    {showCreateModal && (
      <CreateProjectModal
        onClose={() => setShowCreateModal(false)}
        onCreated={fetchProjects}
      />
    )}
  </DashboardLayout>
);