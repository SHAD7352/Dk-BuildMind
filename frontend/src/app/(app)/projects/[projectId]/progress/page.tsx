import { notFound } from "next/navigation";
import { getDataSource } from "@/lib/api";
import { DailySiteReportForm } from "@/features/progress";

export default async function ProjectProgressPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const ds = getDataSource();
  const [project, reports, tasks] = await Promise.all([
    ds.projects.getById(projectId),
    ds.progress.listDailyReports(projectId),
    ds.scheduling.listTasks(projectId),
  ]);

  if (!project) {
    notFound();
  }

  return (
    <DailySiteReportForm
      project={project}
      initialReports={reports}
      leafTasks={tasks.filter((t) => !t.isSummary)}
    />
  );
}
