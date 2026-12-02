import { notFound } from "next/navigation";
import { getDataSource } from "@/lib/api";
import { DocumentsView } from "@/features/documents";

export default async function ProjectDocumentsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const ds = getDataSource();
  const [project, documents] = await Promise.all([
    ds.projects.getById(projectId),
    ds.progress.listDocuments(projectId),
  ]);

  if (!project) {
    notFound();
  }

  return <DocumentsView project={project} initialDocuments={documents} />;
}
