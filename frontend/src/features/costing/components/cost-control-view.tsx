"use client";

import * as React from "react";
import { parseAsString, useQueryState } from "nuqs";
import { useLocale } from "next-intl";
import type { ColumnDef } from "@tanstack/react-table";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Bot,
  Calendar,
  Download,
  Eye,
  Lock,
  Plus,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import type {
  ActualCostDto,
  BudgetLineDto,
  CostCodeDto,
  EvmSnapshotDto,
  ProjectDto,
} from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { getTerminology } from "@/i18n/terminology";
import { formatDate, formatIndex, formatMoney, formatPercent } from "@/lib/format";
import { deriveAsOfCostState } from "../lib/evm";
import { ChartContainer } from "@/components/charts";
import {
  BdiText,
  DataTable,
  KpiTile,
  PlannedProgressBar,
  StatusChip,
} from "@/components/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { CostDetailDrawer } from "./cost-detail-drawer";

export interface CostControlViewProps {
  project: ProjectDto;
  baseSnapshot: EvmSnapshotDto;
  costCodes: CostCodeDto[];
  budgetLines: BudgetLineDto[];
  actualCosts: ActualCostDto[];
}

interface CostLedgerRow {
  costCode: CostCodeDto;
  line: BudgetLineDto;
  variance: number;
  variancePct: number;
  spentPct: number;
  plannedPct: number;
}

const AS_OF_PRESETS = ["2026-09-30", "2026-10-31", "2026-11-30", "2026-12-15"];

export function CostControlView({
  project,
  baseSnapshot,
  costCodes,
  budgetLines,
  actualCosts,
}: CostControlViewProps) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const terms = getTerminology(project.countryCode, locale);

  const [asOf, setAsOf] = useQueryState(
    "asOf",
    parseAsString.withDefault(baseSnapshot.asOfDate),
  );
  const [selectedCostCodeFilter, setSelectedCostCodeFilter] = React.useState<string>("all");
  const [editableLines, setEditableLines] = React.useState<BudgetLineDto[]>(budgetLines);
  const [drawerCostCodeId, setDrawerCostCodeId] = React.useState<string | null>(null);

  const { snapshot, lines, sCurve } = React.useMemo(
    () => deriveAsOfCostState(baseSnapshot, editableLines, asOf),
    [asOf, baseSnapshot, editableLines],
  );

  const costCodeMap = React.useMemo(
    () => new Map(costCodes.map((cc) => [cc.id, cc])),
    [costCodes],
  );

  const ledgerRows = React.useMemo<CostLedgerRow[]>(() => {
    return lines
      .map((line) => {
        const cc = costCodeMap.get(line.costCodeId);
        if (!cc) return null;
        if (selectedCostCodeFilter !== "all" && cc.id !== selectedCostCodeFilter) {
          return null;
        }
        const variance = line.plannedToDate - line.actualAmount;
        const variancePct =
          line.plannedToDate > 0 ? (variance / line.plannedToDate) * 100 : 0;
        const spentPct =
          line.currentBudget > 0 ? (line.actualAmount / line.currentBudget) * 100 : 0;
        const plannedPct =
          line.currentBudget > 0 ? (line.plannedToDate / line.currentBudget) * 100 : 0;
        return {
          costCode: cc,
          line,
          variance,
          variancePct,
          spentPct,
          plannedPct,
        };
      })
      .filter((r): r is CostLedgerRow => r !== null);
  }, [costCodeMap, lines, selectedCostCodeFilter]);

  const worstOverrunRow = React.useMemo(() => {
    return [...ledgerRows].sort((a, b) => a.variance - b.variance)[0] ?? null;
  }, [ledgerRows]);

  const netVariance = React.useMemo(
    () => ledgerRows.reduce((acc, r) => acc + r.variance, 0),
    [ledgerRows],
  );

  const columns = React.useMemo<ColumnDef<CostLedgerRow>[]>(
    () => [
      {
        id: "code",
        header: isAr ? "بند التكلفة" : "Cost Code & Package",
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className="font-mono text-xs font-semibold text-primary">
              <BdiText>{row.original.costCode.code}</BdiText>
            </span>
            <span className="text-xs font-medium text-foreground">
              {isAr ? row.original.costCode.nameAr : row.original.costCode.nameEn}
            </span>
          </div>
        ),
      },
      {
        id: "boqQty",
        header: isAr ? "كمية BOQ" : "BOQ Qty",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground tabular-nums">
            <BdiText>
              {row.original.costCode.boqQuantity.toLocaleString()} {row.original.costCode.unit}
            </BdiText>
          </span>
        ),
      },
      {
        id: "currentBudget",
        header: isAr ? "الميزانية المعتمدة" : "Current Budget",
        cell: ({ row }) => (
          <span className="text-xs font-medium tabular-nums">
            <BdiText>
              {formatMoney(row.original.line.currentBudget, project.currencyCode, { locale })}
            </BdiText>
          </span>
        ),
      },
      {
        id: "committed",
        header: isAr ? "الالتزامات" : "Committed",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground tabular-nums">
            <BdiText>
              {formatMoney(row.original.line.committedAmount, project.currencyCode, { locale })}
            </BdiText>
          </span>
        ),
      },
      {
        id: "actual",
        header: isAr ? "المعتمد الفعلي" : "Certified Actual",
        cell: ({ row }) => (
          <span className="text-xs font-semibold tabular-nums">
            <BdiText>
              {formatMoney(row.original.line.actualAmount, project.currencyCode, { locale })}
            </BdiText>
          </span>
        ),
      },
      {
        id: "variance",
        header: isAr ? "الانحراف" : "Variance",
        cell: ({ row }) => {
          const isOverrun = row.original.variance < 0;
          return (
            <Badge
              variant={isOverrun ? "critical" : "onTrack"}
              className="whitespace-nowrap tabular-nums"
            >
              {isOverrun ? (
                <TrendingDown className="size-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <TrendingUp className="size-3.5 shrink-0" aria-hidden="true" />
              )}
              <BdiText>
                {formatMoney(row.original.variance, project.currencyCode, {
                  compact: true,
                  locale,
                  showSign: true,
                })}{" "}
                ({row.original.variancePct >= 0 ? "+" : ""}
                {row.original.variancePct.toFixed(1)}%)
              </BdiText>
            </Badge>
          );
        },
      },
      {
        id: "spent",
        header: isAr ? "المخطط مقابل الفعلي" : "Planned vs Actual",
        cell: ({ row }) => (
          <PlannedProgressBar
            actualPct={row.original.spentPct}
            plannedPct={row.original.plannedPct}
            showNumbers={false}
          />
        ),
      },
      {
        id: "inspect",
        header: "",
        cell: ({ row }) => (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              setDrawerCostCodeId(row.original.costCode.id);
            }}
            aria-label={isAr ? "تفاصيل التكلفة" : "Inspect cost transactions"}
          >
            <Eye className="size-3.5" aria-hidden="true" />
          </Button>
        ),
      },
    ],
    [isAr, locale, project.currencyCode],
  );

  const activeDrawerCostCode = drawerCostCodeId
    ? costCodeMap.get(drawerCostCodeId) ?? null
    : null;
  const activeDrawerBudgetLine = drawerCostCodeId
    ? lines.find((l) => l.costCodeId === drawerCostCodeId) ?? null
    : null;
  const activeDrawerTx = drawerCostCodeId
    ? actualCosts.filter((tx) => tx.costCodeId === drawerCostCodeId)
    : [];

  return (
    <div className="flex flex-col gap-3">
      {/* Sticky Cutoff Ribbon synced with URL ?asOf= */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border bg-card px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Calendar className="size-4 text-primary" aria-hidden="true" />
            <label htmlFor="evm-asof-date">{isAr ? "تاريخ القطع (As of):" : "As-of Cutoff:"}</label>
          </div>
          <Input
            id="evm-asof-date"
            type="date"
            value={asOf}
            onChange={(e) => {
              if (e.target.value) void setAsOf(e.target.value);
            }}
            className="h-8 w-36 text-xs tabular-nums"
          />
          <div className="flex flex-wrap items-center gap-1">
            {AS_OF_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => void setAsOf(preset)}
                className={cn(
                  "rounded-xs border px-2 py-1 text-xs tabular-nums transition-colors",
                  asOf === preset
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-muted/40 text-muted-foreground hover:text-foreground",
                )}
              >
                {formatDate(preset, { locale })}
              </button>
            ))}
          </div>
          <Badge variant="muted">
            <Lock className="size-3" aria-hidden="true" />
            <span>{isAr ? "خط أساس التكلفة مقفل" : "Baseline v2.1 Locked"}</span>
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              toast.info(
                isAr
                  ? "سيتم تصدير تقرير القيمة المكتسبة عند ربط الخادم"
                  : "EVM Excel / PDF report export will stream from .NET Reporting",
              )
            }
          >
            <Download className="size-3.5" aria-hidden="true" />
            <span>{isAr ? "تصدير EVM" : "Export EVM"}</span>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() =>
              toast.success(
                isAr
                  ? `تم تجهيز مسودة ${terms.progressCertificateShort}`
                  : `Draft ${terms.progressCertificateShort} entry staged under Procurement`,
              )
            }
          >
            <Plus className="size-3.5" aria-hidden="true" />
            <span>
              {isAr
                ? `تسجيل ${terms.progressCertificateShort}`
                : `Book ${terms.progressCertificateShort}`}
            </span>
          </Button>
        </div>
      </div>

      {/* 5 EVM KPI Tiles */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <KpiTile
          label={isAr ? "الميزانية عند الإنجاز (BAC)" : "Budget at Completion (BAC)"}
          value={
            <BdiText>
              {formatMoney(snapshot.bac, project.currencyCode, { compact: true, locale })}
            </BdiText>
          }
          subtitle={
            <BdiText>
              {formatMoney(snapshot.bac, project.currencyCode, { locale })}
            </BdiText>
          }
          tone="default"
        />

        <KpiTile
          label={isAr ? "القيمة المخططة والمكتسبة (PV / EV)" : "Planned vs Earned Value"}
          value={
            <BdiText>
              {formatMoney(snapshot.ev, project.currencyCode, { compact: true, locale })}
            </BdiText>
          }
          subtitle={
            <div className="mt-1">
              <PlannedProgressBar
                actualPct={snapshot.bac > 0 ? (snapshot.ev / snapshot.bac) * 100 : 0}
                plannedPct={snapshot.bac > 0 ? (snapshot.pv / snapshot.bac) * 100 : 0}
                showNumbers={false}
              />
            </div>
          }
          tone={snapshot.spi >= 1 ? "on-track" : snapshot.spi >= 0.92 ? "at-risk" : "critical"}
        />

        <KpiTile
          label={isAr ? "التكلفة الفعلية (ACWP)" : "Actual Cost (ACWP)"}
          value={
            <BdiText>
              {formatMoney(snapshot.ac, project.currencyCode, { compact: true, locale })}
            </BdiText>
          }
          subtitle={
            <span className="tabular-nums">
              {isAr ? "الالتزامات:" : "Committed:"}{" "}
              <BdiText>
                {formatMoney(snapshot.committedTotal, project.currencyCode, {
                  compact: true,
                  locale,
                })}
              </BdiText>
            </span>
          }
          tone="primary"
        />

        <KpiTile
          label={isAr ? "مؤشرات الأداء (CPI / SPI)" : "Performance Indices"}
          value={
            <span className="flex items-center gap-2 tabular-nums">
              <span>CPI {formatIndex(snapshot.cpi)}</span>
              <span className="text-sm font-medium text-muted-foreground">
                SPI {formatIndex(snapshot.spi)}
              </span>
            </span>
          }
          subtitle={
            <span className="tabular-nums">
              TCPI {formatIndex(snapshot.tcpi)} • SV{" "}
              <BdiText>
                {formatMoney(snapshot.sv, project.currencyCode, {
                  compact: true,
                  locale,
                  showSign: true,
                })}
              </BdiText>
            </span>
          }
          tone={snapshot.cpi >= 1 ? "on-track" : snapshot.cpi >= 0.94 ? "at-risk" : "critical"}
        />

        <KpiTile
          label={isAr ? "التقدير عند الإنجاز (EAC & VAC)" : "Forecast EAC & VAC"}
          value={
            <BdiText>
              {formatMoney(snapshot.eac, project.currencyCode, { compact: true, locale })}
            </BdiText>
          }
          subtitle={
            <span
              className={cn(
                "font-medium tabular-nums",
                snapshot.vac < 0 ? "text-status-critical" : "text-status-on-track",
              )}
            >
              VAC{" "}
              <BdiText>
                {formatMoney(snapshot.vac, project.currencyCode, {
                  compact: true,
                  locale,
                  showSign: true,
                })}
              </BdiText>
            </span>
          }
          tone={snapshot.vac < 0 ? "critical" : "on-track"}
        />
      </div>

      {/* AI Predictive Diagnostic Banner */}
      {worstOverrunRow ? (
        <div
          role="region"
          aria-label={isAr ? "تحليل التكلفة بالذكاء الاصطناعي" : "AI Cost Diagnostic"}
          className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-primary/30 bg-primary/5 px-3 py-2 text-xs"
        >
          <div className="flex items-center gap-2">
            <Bot className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <Badge variant="muted">{isAr ? "ذكاء اصطناعي · استشاري" : "AI Diagnostic · Advisory"}</Badge>
            <span className="text-foreground">
              {isAr
                ? `أعلى انحراف تكلفة مرصود في ${worstOverrunRow.costCode.code} (${worstOverrunRow.costCode.nameAr}).`
                : `Primary cost variance driver detected on ${worstOverrunRow.costCode.code} (${worstOverrunRow.costCode.nameEn}).`}
            </span>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setDrawerCostCodeId(worstOverrunRow.costCode.id)}
          >
            {isAr ? "فحص المعاملات" : "Inspect Transactions"}
          </Button>
        </div>
      ) : null}

      <Tabs defaultValue="analysis">
        <TabsList>
          <TabsTrigger value="analysis">
            {isAr ? "منحنى S وسجل التكاليف" : "EVM S-Curve & Cost Ledger"}
          </TabsTrigger>
          <TabsTrigger value="budget-grid">
            {isAr ? "شبكة الميزانية والاعتماد" : "Budget Grid"}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="analysis" className="mt-3 flex flex-col gap-3">
          {/* Cost S-Curve + Package Variance Side-by-Side */}
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <ChartContainer
                title={isAr ? "منحنى التكلفة التراكمي (PV / EV / AC / EAC)" : "Cost S-Curve (PV / EV / AC / Forecast EAC)"}
                description={
                  isAr
                    ? `ب عملة المشروع (${project.currencyCode}) حتى ${formatDate(asOf, { locale })}`
                    : `Cumulative ${project.currencyCode} curve through ${formatDate(asOf, { locale })}`
                }
                series={[
                  { key: "pv", label: "PV", lineStyle: "dashed", colorClassName: "border-primary" },
                  { key: "ev", label: "EV", lineStyle: "solid", colorClassName: "bg-status-on-track" },
                  { key: "ac", label: "AC", lineStyle: "solid", colorClassName: "bg-status-critical" },
                  { key: "eac", label: "EAC", lineStyle: "dotted", colorClassName: "border-accent-indicator" },
                ]}
                tableFallback={
                  <div className="overflow-x-auto text-xs">
                    <table className="w-full text-start tabular-nums">
                      <thead>
                        <tr className="border-b border-border text-muted-foreground">
                          <th className="py-1.5 text-start">{isAr ? "الفترة" : "Period"}</th>
                          <th className="py-1.5 text-end">PV</th>
                          <th className="py-1.5 text-end">EV</th>
                          <th className="py-1.5 text-end">AC</th>
                          <th className="py-1.5 text-end">EAC</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sCurve.map((pt) => (
                          <tr key={pt.period} className="border-b border-border/60">
                            <td className="py-1.5 font-mono">{pt.period}</td>
                            <td className="py-1.5 text-end">
                              <BdiText>{formatMoney(pt.pv, project.currencyCode, { compact: true, locale })}</BdiText>
                            </td>
                            <td className="py-1.5 text-end">
                              <BdiText>{formatMoney(pt.ev, project.currencyCode, { compact: true, locale })}</BdiText>
                            </td>
                            <td className="py-1.5 text-end">
                              <BdiText>
                                {pt.ac !== null
                                  ? formatMoney(pt.ac, project.currencyCode, { compact: true, locale })
                                  : "—"}
                              </BdiText>
                            </td>
                            <td className="py-1.5 text-end">
                              <BdiText>
                                {pt.projectedEac !== null
                                  ? formatMoney(pt.projectedEac, project.currencyCode, { compact: true, locale })
                                  : "—"}
                              </BdiText>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                }
              >
                <div className="h-72 w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={sCurve} margin={{ top: 8, right: 16, left: 8, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="period" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
                      <YAxis
                        tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                        tickFormatter={(v) =>
                          formatMoney(Number(v), project.currencyCode, { compact: true, locale: "en" })
                        }
                      />
                      <Tooltip
                        formatter={(val) =>
                          formatMoney(Number(val ?? 0), project.currencyCode, { locale })
                        }
                      />
                      <ReferenceLine
                        x={asOf.slice(0, 7)}
                        stroke="var(--accent-indicator)"
                        strokeDasharray="4 4"
                      />
                      <Line
                        type="monotone"
                        dataKey="pv"
                        name="PV"
                        stroke="var(--primary)"
                        strokeWidth={2}
                        strokeDasharray="6 4"
                        dot={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="ev"
                        name="EV"
                        stroke="var(--status-on-track)"
                        strokeWidth={2.5}
                        dot={{ r: 3 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="ac"
                        name="AC"
                        stroke="var(--status-critical)"
                        strokeWidth={2.5}
                        connectNulls={false}
                        dot={{ r: 3 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="projectedEac"
                        name="EAC"
                        stroke="var(--accent-indicator)"
                        strokeWidth={2}
                        strokeDasharray="2 3"
                        connectNulls
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </ChartContainer>
            </div>

            {/* Package Variance Delta Panel with Signature Planned Tick Mark */}
            <Card className="flex flex-col lg:col-span-5">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">
                  {isAr ? "تباين حزم التكلفة (المخطط مقابل الفعلي)" : "Package Variance vs Planned"}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-3">
                <div className="flex flex-col gap-3">
                  {ledgerRows.map((row) => {
                    const isOverrun = row.variance < 0;
                    return (
                      <button
                        key={row.costCode.id}
                        type="button"
                        onClick={() => setDrawerCostCodeId(row.costCode.id)}
                        className="flex flex-col gap-1.5 rounded-sm border border-border/70 p-2.5 text-start transition-colors hover:bg-muted/40"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-medium text-foreground">
                            <BdiText>{row.costCode.code}</BdiText> —{" "}
                            {isAr ? row.costCode.nameAr : row.costCode.nameEn}
                          </span>
                          <span
                            className={cn(
                              "inline-flex shrink-0 items-center gap-1 font-semibold whitespace-nowrap tabular-nums",
                              isOverrun ? "text-status-critical" : "text-status-on-track",
                            )}
                          >
                            {isOverrun ? (
                              <TrendingDown className="size-3.5" aria-hidden="true" />
                            ) : (
                              <TrendingUp className="size-3.5" aria-hidden="true" />
                            )}
                            <BdiText>
                              {formatMoney(row.variance, project.currencyCode, {
                                compact: true,
                                locale,
                                showSign: true,
                              })}
                            </BdiText>
                          </span>
                        </div>
                        <PlannedProgressBar
                          actualPct={row.spentPct}
                          plannedPct={row.plannedPct}
                          showNumbers={false}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs">
                  <span className="font-semibold text-muted-foreground">
                    {isAr ? "صافي التباين التراكمي" : "Net Cumulative Variance"}
                  </span>
                  <StatusChip
                    status={netVariance < 0 ? "critical" : "on-track"}
                    label={formatMoney(netVariance, project.currencyCode, {
                      compact: true,
                      locale,
                      showSign: true,
                    })}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Cost Code Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCostCodeFilter("all")}
              className={cn(
                "rounded-xs border px-2.5 py-1 text-xs font-medium",
                selectedCostCodeFilter === "all"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {isAr ? "كل البنود" : "All Packages"} ({costCodes.length})
            </button>
            {costCodes.map((cc) => (
              <button
                key={cc.id}
                type="button"
                onClick={() => setSelectedCostCodeFilter(cc.id)}
                className={cn(
                  "rounded-xs border px-2.5 py-1 text-xs font-medium",
                  selectedCostCodeFilter === cc.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                <BdiText>{cc.code}</BdiText>
              </button>
            ))}
          </div>

          {/* Bilingual Cost Ledger Table */}
          <DataTable
            data={ledgerRows}
            columns={columns}
            onRowClick={(row) => setDrawerCostCodeId(row.costCode.id)}
            emptyTitle={isAr ? "لا توجد بنود تكلفة" : "No cost packages found"}
          />
        </TabsContent>

        <TabsContent value="budget-grid" className="mt-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">
                {isAr
                  ? "تخصيص الميزانية المعتمدة وأوامر التغيير"
                  : "Editable Budget Baseline & Approved Variations Grid"}
              </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2 text-start">{isAr ? "البند" : "Cost Code"}</th>
                    <th className="py-2 text-end">{isAr ? "الأصلية" : "Original Budget"}</th>
                    <th className="py-2 text-end">{terms.variationShort}</th>
                    <th className="py-2 text-end">{isAr ? "المعتمدة الحالية" : "Current Budget"}</th>
                    <th className="py-2 text-end">{isAr ? "نسبة المخطط حتى تاريخه" : "Planned Spend"}</th>
                  </tr>
                </thead>
                <tbody>
                  {editableLines.map((line) => {
                    const cc = costCodeMap.get(line.costCodeId);
                    return (
                      <tr key={line.id} className="border-b border-border/60">
                        <td className="py-2 font-medium text-foreground">
                          <span className="font-mono text-primary">
                            <BdiText>{cc?.code ?? line.costCodeId}</BdiText>
                          </span>{" "}
                          — {cc ? (isAr ? cc.nameAr : cc.nameEn) : ""}
                        </td>
                        <td className="py-2 text-end">
                          <Input
                            type="number"
                            value={line.originalBudget}
                            onChange={(e) => {
                              const nextOrig = Number(e.target.value) || 0;
                              setEditableLines((prev) =>
                                prev.map((item) =>
                                  item.id === line.id
                                    ? {
                                        ...item,
                                        originalBudget: nextOrig,
                                        currentBudget: nextOrig + item.approvedChanges,
                                      }
                                    : item,
                                ),
                              );
                            }}
                            aria-label={`Original budget for ${cc?.code ?? line.costCodeId}`}
                            className="ms-auto h-7 w-36 text-end text-xs"
                          />
                        </td>
                        <td className="py-2 text-end">
                          <BdiText>
                            {formatMoney(line.approvedChanges, project.currencyCode, {
                              locale,
                              showSign: true,
                            })}
                          </BdiText>
                        </td>
                        <td className="py-2 text-end font-semibold">
                          <BdiText>
                            {formatMoney(line.currentBudget, project.currencyCode, { locale })}
                          </BdiText>
                        </td>
                        <td className="py-2 text-end">
                          {formatPercent(
                            line.currentBudget > 0
                              ? (line.plannedToDate / line.currentBudget) * 100
                              : 0,
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <CostDetailDrawer
        open={drawerCostCodeId !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setDrawerCostCodeId(null);
        }}
        costCode={activeDrawerCostCode}
        budgetLine={activeDrawerBudgetLine}
        transactions={activeDrawerTx}
        currencyCode={project.currencyCode}
        countryCode={project.countryCode}
        timeZoneId={project.timeZoneId}
        locale={locale}
      />
    </div>
  );
}
