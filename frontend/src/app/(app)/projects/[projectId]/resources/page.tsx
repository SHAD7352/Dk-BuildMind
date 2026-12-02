import { notFound } from "next/navigation";
import { getDataSource } from "@/lib/api";
import { ResourceHistogram } from "@/features/scheduling";

export default async function ProjectResourcesPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const ds = getDataSource();
  const project = await ds.projects.getById(projectId);

  if (!project) {
    notFound();
  }

  const [tasks, calendar] = await Promise.all([
    ds.scheduling.listTasks(projectId),
    ds.scheduling.getCalendar(project.calendarId),
  ]);

  return <ResourceHistogram project={project} tasks={tasks} calendar={calendar} />;
}
