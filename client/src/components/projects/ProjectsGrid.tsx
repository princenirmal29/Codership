import { Project } from "@/types/project";
import ProjectCard from "./ProjectCard";

type ProjectsGridProps = {
  projects: Project[];
};

export default function ProjectsGrid({
  projects,
}: ProjectsGridProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {projects.map((project) => (
        <ProjectCard
          key={project.id}
          project={project}
        />
      ))}
    </div>
  );
}