"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle, Bot, Building2, TrendingUp } from "lucide-react";
import type { AiAttentionItemDto, ProjectDto } from "@/lib/api/contracts";
import { BdiText, KpiTile, PlannedProgressBar } from "@/components/data";

export function PortfolioSummaryStrip({
  projects,
  attentionQueue,
}: {
  projects: ProjectDto[];
  attentionQueue: AiAttentionItemDto[];
}) {
  const t = useTranslations("portfolio");
  const tCommon = useTranslations("common");

  const activeCount = projects.length;
  const criticalCount = projects.filter(
    (p) => p.status === "critical" || p.status === "at-risk",
  ).length;
  const activeAlerts = attentionQueue.filter((a) => a.status === "active").length;

  const avgActual =
    activeCount > 0
      ? projects.reduce((sum, p) => sum + p.actualProgressPct, 0) / activeCount
      : 0;
  const avgPlanned =
    activeCount > 0
      ? projects.reduce((sum, p) => sum + p.plannedProgressPct, 0) / activeCount
      : 0;

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
      <KpiTile
        label={t("summaryActive")}
        value={<BdiText>{activeCount}</BdiText>}
        subtitle={`${activeCount - criticalCount} on track · ${criticalCount} flagged`}
        icon={<Building2 className="size-4" aria-hidden="true" />}
        tone="primary"
      />
      <KpiTile
        label={t("summaryProgress")}
        value={<BdiText>{avgActual.toFixed(1)}%</BdiText>}
        subtitle={
          <PlannedProgressBar
            actualPct={avgActual}
            plannedPct={avgPlanned}
            showNumbers={false}
            plannedLabel={tCommon("planned")}
            actualLabel={tCommon("actual")}
            className="mt-1"
          />
        }
        icon={<TrendingUp className="size-4 text-primary" aria-hidden="true" />}
        tone="default"
      />
      <KpiTile
        label={t("summaryCapex")}
        value="4 Currencies"
        subtitle="AED · SAR · KWD (3dp) · INR"
        icon={<AlertTriangle className="size-4 text-accent-indicator" aria-hidden="true" />}
        tone={criticalCount > 0 ? "at-risk" : "on-track"}
      />
      <KpiTile
        label={t("summaryAlerts")}
        value={<BdiText>{activeAlerts}</BdiText>}
        subtitle={tCommon("aiDraftNotice")}
        icon={<Bot className="size-4 text-status-critical" aria-hidden="true" />}
        tone={activeAlerts > 0 ? "critical" : "on-track"}
      />
    </div>
  );
}
