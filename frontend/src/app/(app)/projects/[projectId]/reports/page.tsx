import { notFound } from "next/navigation";
import { getDataSource } from "@/lib/api";
import { ReportsLibrary } from "@/features/reports";

export default async function ProjectReportsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const ds = getDataSource();
  const [project, evmSnapshot] = await Promise.all([
    ds.projects.getById(projectId),
    ds.costing.getEvmSnapshot(projectId),
  ]);

  if (!project) {
    notFound();
  }

  return <ReportsLibrary project={project} evmSnapshot={evmSnapshot} />;
}
