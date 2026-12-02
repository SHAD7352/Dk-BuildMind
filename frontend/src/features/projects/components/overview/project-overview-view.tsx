"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Bot, CalendarCheck2, Copy, DollarSign, Flag, Gauge } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import type {
  AiAttentionItemDto,
  CashExposurePointDto,
  EvmSnapshotDto,
  ProjectDto,
  WbsTaskDto,
} from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { formatDate, formatIndex, formatMoney } from "@/lib/format";
import { BdiText, KpiTile, PlannedProgressBar, StatusChip } from "@/components/data";
import { ChartContainer } from "@/components/charts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function ProjectOverviewView({
  project,
  evm,
  tasks,
  sCurve,
  risks,
}: {
  project: ProjectDto;
  evm: EvmSnapshotDto | null;
  tasks: WbsTaskDto[];
  sCurve: CashExposurePointDto[];
  risks: AiAttentionItemDto[];
}) {
  const locale = useLocale() as Locale;
  const t = useTranslations("project");
  const tCommon = useTranslations("common");

  const remainingBudget = project.sanctionedBudget - project.committedAmount;
  const criticalTasks = tasks.filter((item) => item.isCritical && !item.isSummary);

  const summaryBullets = [
    `Physical execution is at ${project.actualProgressPct.toFixed(1)}% vs ${project.plannedProgressPct.toFixed(1)}% planned (${(project.actualProgressPct - project.plannedProgressPct).toFixed(1)}% variance).`,
    `Cost efficiency CPI stands at ${formatIndex(project.cpi)} with ${formatMoney(remainingBudget, project.currencyCode, { locale })} uncommitted balance.`,
    `${criticalTasks.length} critical path tasks currently carry 0d float; monitor upcoming milestone ${locale === "ar" ? project.nextMilestoneAr : project.nextMilestoneEn}.`,
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <KpiTile
          label="Schedule Progress"
          value={<BdiText>{project.actualProgressPct.toFixed(1)}%</BdiText>}
          subtitle={
            <PlannedProgressBar
              actualPct={project.actualProgressPct}
              plannedPct={project.plannedProgressPct}
              tone={project.status}
              showNumbers={false}
              plannedLabel={tCommon("planned")}
              actualLabel={tCommon("actual")}
              className="mt-1"
            />
          }
          icon={<CalendarCheck2 className="size-4" aria-hidden="true" />}
          tone={project.status === "critical" ? "critical" : "primary"}
        />
        <KpiTile
          label="Performance Indices (SPI / CPI)"
          value={
            <BdiText>
              {formatIndex(project.spi)} / {formatIndex(project.cpi)}
            </BdiText>
          }
          subtitle={evm ? `TCPI to recover: ${formatIndex(evm.tcpi)}` : undefined}
          icon={<Gauge className="size-4" aria-hidden="true" />}
          tone={project.cpi < 0.95 || project.spi < 0.95 ? "at-risk" : "on-track"}
        />
        <KpiTile
          label="Remaining Uncommitted"
          value={
            <BdiText>
              {formatMoney(remainingBudget, project.currencyCode, { locale })}
            </BdiText>
          }
          subtitle={`Budget: ${formatMoney(project.sanctionedBudget, project.currencyCode, { locale, compact: project.currencyCode === "INR" })}`}
          icon={<DollarSign className="size-4" aria-hidden="true" />}
          tone="default"
        />
        <KpiTile
          label="Forecast Handover"
          value={
            <BdiText>
              {formatDate(project.forecastFinishDate, { locale, timeZone: project.timeZoneId })}
            </BdiText>
          }
          subtitle={`Baseline: ${formatDate(project.targetFinishDate, { locale, timeZone: project.timeZoneId })}`}
          icon={<Flag className="size-4" aria-hidden="true" />}
          tone={project.forecastFinishDate > project.targetFinishDate ? "at-risk" : "on-track"}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ChartContainer
            title={t("sCurveTitle")}
            description="Baseline Planned Value (PV) vs Certified Billing vs Collected"
            series={[
              {
                key: "pv",
                label: "Planned PV",
                lineStyle: "dashed",
                colorClassName: "border-chart-planned bg-chart-planned",
              },
              {
                key: "ev",
                label: "Certified",
                lineStyle: "solid",
                colorClassName: "bg-chart-earned",
              },
            ]}
          >
            <div className="h-64 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sCurve} margin={{ top: 8, right: 16, left: 8, bottom: 4 }}>
                  <CartesianGrid stroke="var(--color-chart-grid)" strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} />
                  <YAxis
                    tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }}
                    tickFormatter={(v: number) =>
                      formatMoney(v, project.currencyCode, { compact: true })
                    }
                    width={86}
                  />
                  <Tooltip
                    formatter={(value) =>
                      formatMoney(Number(value ?? 0), project.currencyCode, { locale, compact: true })
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="plannedPv"
                    stroke="var(--color-chart-planned)"
                    strokeWidth={2}
                    strokeDasharray="6 3"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="certifiedBilling"
                    stroke="var(--color-chart-earned)"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartContainer>
        </div>

        <Card className="flex flex-col justify-between lg:col-span-5">
          <CardHeader className="flex flex-row items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Bot className="size-4 text-primary" aria-hidden="true" />
                <CardTitle>{t("aiSummaryTitle")}</CardTitle>
              </div>
              <CardDescription className="mt-1">
                <Badge variant="atRisk">{tCommon("aiDraftNotice")}</Badge>
              </CardDescription>
            </div>
            <Button
              size="icon"
              variant="outline"
              aria-label="Copy AI summary"
              onClick={() => toast.success("Copied weekly summary")}
            >
              <Copy className="size-3.5" aria-hidden="true" />
            </Button>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between gap-3">
            <ul className="flex flex-col gap-2 text-xs text-foreground">
              {summaryBullets.map((line) => (
                <li key={line} className="rounded-sm border border-border bg-background p-2.5">
                  {line}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm" variant="outline">
                <Link href={`/projects/${project.id}/plan`}>Open WBS Plan</Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href={`/projects/${project.id}/cost`}>Open Cost &amp; EVM</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("milestonesTitle")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col divide-y divide-border p-0">
            <div className="flex items-center justify-between gap-2 px-4 py-3 text-xs">
              <div className="flex flex-col">
                <span className="font-semibold text-foreground">
                  {locale === "ar" ? project.nextMilestoneAr : project.nextMilestoneEn}
                </span>
                <span className="text-muted-foreground tabular-nums">
                  Target:{" "}
                  <BdiText>
                    {formatDate(project.nextMilestoneDate, {
                      locale,
                      timeZone: project.timeZoneId,
                    })}
                  </BdiText>
                </span>
              </div>
              <StatusChip status={project.status} label="Next Milestone" />
            </div>

            {criticalTasks.slice(0, 3).map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between gap-2 px-4 py-2.5 text-xs"
              >
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-medium text-foreground">
                    <BdiText className="me-1.5 font-mono text-primary">{task.wbsCode}</BdiText>
                    {locale === "ar" ? task.nameAr : task.nameEn}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    Finish:{" "}
                    <BdiText>{formatDate(task.earlyFinish, { locale })}</BdiText>
                  </span>
                </div>
                <Badge variant="critical">0d Float</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("risksTitle")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col divide-y divide-border p-0">
            {risks.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-muted-foreground">
                No active project alerts.
              </div>
            ) : (
              risks.map((risk) => (
                <div key={risk.id} className="flex flex-col gap-1 px-4 py-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <StatusChip
                      status={risk.severity === "critical" ? "critical" : "at-risk"}
                      label={locale === "ar" ? risk.categoryLabelAr : risk.categoryLabelEn}
                    />
                    <span className="text-muted-foreground">
                      {locale === "ar" ? risk.detectedAgoAr : risk.detectedAgoEn}
                    </span>
                  </div>
                  <p className="font-medium text-foreground">
                    {locale === "ar" ? risk.titleAr : risk.titleEn}
                  </p>
                  <span className="text-muted-foreground">
                    {locale === "ar" ? risk.impactLabelAr : risk.impactLabelEn}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
