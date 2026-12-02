import { notFound } from "next/navigation";
import { getDataSource } from "@/lib/api";
import { ProjectOverviewView } from "@/features/projects";

export default async function ProjectOverviewPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const ds = getDataSource();
  const [project, evm, tasks, sCurve, allAttention] = await Promise.all([
    ds.projects.getById(projectId),
    ds.costing.getEvmSnapshot(projectId),
    ds.scheduling.listTasks(projectId),
    ds.projects.getCashExposure(projectId),
    ds.ai.listAttentionQueue(),
  ]);

  if (!project) {
    notFound();
  }

  const risks = allAttention.filter((a) => a.projectId === projectId && a.status === "active");

  return (
    <ProjectOverviewView
      project={project}
      evm={evm}
      tasks={tasks}
      sCurve={sCurve}
      risks={risks}
    />
  );
}
