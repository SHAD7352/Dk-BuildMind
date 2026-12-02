import { notFound } from "next/navigation";
import { getDataSource } from "@/lib/api";
import { LookAheadBoard } from "@/features/scheduling";

export default async function ProjectLookAheadPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const ds = getDataSource();
  const [project, tasks] = await Promise.all([
    ds.projects.getById(projectId),
    ds.scheduling.listTasks(projectId),
  ]);

  if (!project) {
    notFound();
  }

  return <LookAheadBoard project={project} tasks={tasks} />;
}
