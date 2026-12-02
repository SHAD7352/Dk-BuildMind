import { notFound } from "next/navigation";
import { getDataSource } from "@/lib/api";
import { ProjectWorkspaceHeader } from "@/features/projects";

export default async function ProjectWorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const ds = getDataSource();
  const project = await ds.projects.getById(projectId);

  if (!project) {
    notFound();
  }

  const calendar = await ds.scheduling.getCalendar(project.calendarId);

  return (
    <div className="flex flex-col gap-3">
      <ProjectWorkspaceHeader project={project} calendar={calendar} />
      {children}
    </div>
  );
}
