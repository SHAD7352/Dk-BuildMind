import { getDataSource } from "@/lib/api";
import { PortfolioMatrixTable } from "@/features/projects";
import { PageHeader } from "@/components/layout";

export default async function ProjectsListPage() {
  const projects = await getDataSource().projects.list();

  return (
    <div className="flex flex-col gap-3">
      <PageHeader
        title="Projects Matrix"
        description="All active construction assets across GCC and India."
        breadcrumbs={[{ label: "Portfolio" }, { label: "Projects" }]}
      />
      <PortfolioMatrixTable projects={projects} />
    </div>
  );
}
