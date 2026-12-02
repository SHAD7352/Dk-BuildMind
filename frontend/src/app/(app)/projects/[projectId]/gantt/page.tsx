import { notFound } from "next/navigation";
import { getDataSource } from "@/lib/api";
import { GanttChartDynamic } from "@/features/scheduling";

export default async function ProjectGanttPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const ds = getDataSource();
  const [project, tasks, dependencies] = await Promise.all([
    ds.projects.getById(projectId),
    ds.scheduling.listTasks(projectId),
    ds.scheduling.listDependencies(projectId),
  ]);

  if (!project) {
    notFound();
  }

  const calendar = await ds.scheduling.getCalendar(project.calendarId);
  if (!calendar) {
    notFound();
  }

  return (
    <GanttChartDynamic
      project={project}
      calendar={calendar}
      initialTasks={tasks}
      initialDependencies={dependencies}
    />
  );
}
