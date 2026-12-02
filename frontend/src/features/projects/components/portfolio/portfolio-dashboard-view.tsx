"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Download, PlusCircle } from "lucide-react";
import { toast } from "sonner";
import type {
  AiAttentionItemDto,
  CashExposurePointDto,
  ProjectDto,
  RetentionBucketDto,
} from "@/lib/api/contracts";
import { PageHeader } from "@/components/layout";
import { OnboardingChecklist } from "@/features/auth";
import { Button } from "@/components/ui/button";
import { PortfolioSummaryStrip } from "./portfolio-summary-strip";
import { NeedsAttentionQueue } from "./needs-attention-queue";
import { PortfolioMatrixTable } from "./portfolio-matrix-table";
import { CashExposureChart } from "./cash-exposure-chart";
import { RetentionAgingPanel } from "./retention-aging-panel";
import { NewProjectDialog } from "./new-project-dialog";

export function PortfolioDashboardView({
  initialProjects,
  initialAttention,
  cashExposure,
  retentionBuckets,
}: {
  initialProjects: ProjectDto[];
  initialAttention: AiAttentionItemDto[];
  cashExposure: CashExposurePointDto[];
  retentionBuckets: RetentionBucketDto[];
}) {
  const t = useTranslations("portfolio");
  const tNav = useTranslations("nav");
  const [projects, setProjects] = React.useState(initialProjects);
  const [attentionQueue, setAttentionQueue] = React.useState(initialAttention);
  const [dialogOpen, setDialogOpen] = React.useState(false);

  const handleUpdateAttention = (id: string, status: AiAttentionItemDto["status"]) => {
    setAttentionQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item)),
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        breadcrumbs={[{ label: tNav("portfolioGroup") }, { label: tNav("dashboard") }]}
        actions={
          <>
            <Button
              size="sm"
              variant="outline"
              onClick={() => toast.success("Prepared Portfolio CSV export preview (UI stub)")}
            >
              <Download className="size-3.5" aria-hidden="true" />
              <span>{t("exportCsv")}</span>
            </Button>
            <Button size="sm" onClick={() => setDialogOpen(true)}>
              <PlusCircle className="size-3.5" aria-hidden="true" />
              <span>{t("newProject")}</span>
            </Button>
          </>
        }
      />

      <OnboardingChecklist />
      <PortfolioSummaryStrip projects={projects} attentionQueue={attentionQueue} />
      <NeedsAttentionQueue items={attentionQueue} onUpdateStatus={handleUpdateAttention} />
      <PortfolioMatrixTable projects={projects} />

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <CashExposureChart
            data={cashExposure}
            currencyCode={projects[0]?.currencyCode ?? "AED"}
          />
        </div>
        <div className="lg:col-span-4">
          <RetentionAgingPanel buckets={retentionBuckets} />
        </div>
      </div>

      <NewProjectDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onCreate={(project) => setProjects((prev) => [project, ...prev])}
      />
    </div>
  );
}
