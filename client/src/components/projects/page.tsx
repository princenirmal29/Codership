import { Project } from "@/types/project";

import ProjectCard from "./ProjectCard";

type ProjectsGridProps = {
  projects: Project[];
  onUpdated: (updatedProject: Project) => void;
  onDeleted: (projectId: string) => void;
};

export default function ProjectsGrid({
  projects,
  onUpdated,
  onDeleted,
}: ProjectsGridProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {projects.map((project) => (
        <ProjectCard
          key={project.id}
          project={project}
          onUpdated={onUpdated}
          onDeleted={onDeleted}
        />
      ))}
    </div>
  );
}