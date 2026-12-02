import { notFound } from "next/navigation";
import { getDataSource } from "@/lib/api";
import { CostControlView } from "@/features/costing";

export default async function ProjectCostPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const ds = getDataSource();
  const [project, snapshot, costCodes, budgetLines, actualCosts] = await Promise.all([
    ds.projects.getById(projectId),
    ds.costing.getEvmSnapshot(projectId),
    ds.costing.listCostCodes(projectId),
    ds.costing.listBudgetLines(projectId),
    ds.costing.listActualCosts(projectId),
  ]);

  if (!project || !snapshot) {
    notFound();
  }

  return (
    <CostControlView
      project={project}
      baseSnapshot={snapshot}
      costCodes={costCodes}
      budgetLines={budgetLines}
      actualCosts={actualCosts}
    />
  );
}
