import { notFound } from "next/navigation";
import { getDataSource } from "@/lib/api";
import { WbsGrid } from "@/features/scheduling";

export default async function ProjectPlanPage({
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

  return (
    <WbsGrid
      project={project}
      initialTasks={tasks}
      initialDependencies={dependencies}
    />
  );
}
