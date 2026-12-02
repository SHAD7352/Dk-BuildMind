import { notFound } from "next/navigation";
import { getDataSource } from "@/lib/api";
import type { AiPlanDraftDto } from "@/lib/api/contracts";
import { AiWorkspaceView } from "@/features/ai";

export default async function ProjectAiPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const ds = getDataSource();
  const [project, draft, fallbackDraft, attentionQueue] = await Promise.all([
    ds.projects.getById(projectId),
    ds.ai.getPlanDraft(projectId),
    ds.ai.getPlanDraft("proj-bom-04"),
    ds.ai.listAttentionQueue(),
  ]);

  if (!project) {
    notFound();
  }

  const effectiveDraft: AiPlanDraftDto = draft ?? {
    id: `draft-${project.id}`,
    projectId: project.id,
    confidencePct: fallbackDraft?.confidencePct ?? 92.4,
    baselineTotalDays: fallbackDraft?.baselineTotalDays ?? 480,
    proposedTotalDays: fallbackDraft?.proposedTotalDays ?? 461,
    estimatedSavingsAmount:
      fallbackDraft?.estimatedSavingsAmount ?? Math.round(project.sanctionedBudget * 0.015),
    currencyCode: project.currencyCode,
    rows: fallbackDraft?.rows ?? [],
  };

  return (
    <AiWorkspaceView
      project={project}
      planDraft={effectiveDraft}
      attentionItems={attentionQueue}
    />
  );
}
