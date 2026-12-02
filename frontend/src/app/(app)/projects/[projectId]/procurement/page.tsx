import { notFound } from "next/navigation";
import { getDataSource } from "@/lib/api";
import { ProcurementView } from "@/features/procurement";

export default async function ProjectProcurementPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const ds = getDataSource();
  const [project, vendors, costCodes, budgetLines, pos, certificates, vos] =
    await Promise.all([
      ds.projects.getById(projectId),
      ds.procurement.listVendors(),
      ds.costing.listCostCodes(projectId),
      ds.costing.listBudgetLines(projectId),
      ds.procurement.listPurchaseOrders(projectId),
      ds.procurement.listCertificates(projectId),
      ds.procurement.listVariationOrders(projectId),
    ]);

  if (!project) {
    notFound();
  }

  return (
    <ProcurementView
      project={project}
      vendors={vendors}
      costCodes={costCodes}
      budgetLines={budgetLines}
      initialPos={pos}
      initialCertificates={certificates}
      initialVos={vos}
    />
  );
}
