import { getDataSource } from "@/lib/api";
import { PortfolioDashboardView } from "@/features/projects";

export default async function DashboardPage() {
  const ds = getDataSource();
  const [projects, attention, cashExposure, retention] = await Promise.all([
    ds.projects.list(),
    ds.ai.listAttentionQueue(),
    ds.projects.getCashExposure("proj-dxb-01"),
    ds.projects.getRetentionBuckets(),
  ]);

  return (
    <PortfolioDashboardView
      initialProjects={projects}
      initialAttention={attention}
      cashExposure={cashExposure}
      retentionBuckets={retention}
    />
  );
}
