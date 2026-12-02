"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ProjectDto, WbsTaskDto, WorkCalendarDto } from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { ChartContainer } from "@/components/charts";
import { BdiText, StatusChip } from "@/components/data";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface WeeklyResourcePoint {
  week: string;
  demandCrew: number;
  capacityCrew: number;
  calendarNote: string;
}

export function ResourceHistogram({
  project,
  tasks,
  calendar,
}: {
  project: ProjectDto;
  tasks: WbsTaskDto[];
  calendar: WorkCalendarDto | null;
}) {
  const t = useTranslations("scheduling");
  const locale = useLocale() as Locale;
  const trades = Array.from(
    new Set(tasks.filter((item) => !item.isSummary).map((item) => item.tradeNameEn)),
  );
  const [selectedTrade, setSelectedTrade] = React.useState<string>("ALL");

  const hasRamadan = calendar?.exceptions.some((e) => e.kind === "ramadan") ?? false;
  const baseCapacity = selectedTrade === "ALL" ? 180 : 65;

  const weeklyData: WeeklyResourcePoint[] = [
    { week: "W50", demandCrew: Math.round(baseCapacity * 0.85), capacityCrew: baseCapacity, calendarNote: "Standard" },
    { week: "W51", demandCrew: Math.round(baseCapacity * 1.08), capacityCrew: baseCapacity, calendarNote: "Peak Pour" },
    { week: "W52", demandCrew: Math.round(baseCapacity * 0.94), capacityCrew: baseCapacity, calendarNote: "Standard" },
    {
      week: "W01",
      demandCrew: Math.round(baseCapacity * 0.82),
      capacityCrew: hasRamadan ? Math.round(baseCapacity * 0.75) : baseCapacity,
      calendarNote: hasRamadan ? "Ramadan 0.75x" : "Standard",
    },
    {
      week: "W02",
      demandCrew: Math.round(baseCapacity * 0.88),
      capacityCrew: hasRamadan ? Math.round(baseCapacity * 0.75) : baseCapacity,
      calendarNote: hasRamadan ? "Ramadan 0.75x" : "Standard",
    },
  ];

  const overAllocated = weeklyData.filter((w) => w.demandCrew > w.capacityCrew);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col justify-between gap-2 rounded-sm border border-border bg-card p-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-bold text-foreground">{t("resourcesTitle")}</h2>
          <p className="text-xs text-muted-foreground">
            {t("resourcesSubtitle")} · {locale === "ar" ? project.nameAr : project.nameEn}
          </p>
        </div>

        <Select value={selectedTrade} onValueChange={setSelectedTrade}>
          <SelectTrigger aria-label="Filter by trade" className="w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Trades ({trades.length})</SelectItem>
            {trades.map((trade) => (
              <SelectItem key={trade} value={trade}>
                {trade}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <ChartContainer
        title="Weekly Crew Demand vs Calendar Capacity"
        series={[
          { key: "demand", label: "Crew Demand", lineStyle: "solid", colorClassName: "bg-chart-earned" },
          {
            key: "capacity",
            label: "Available Capacity",
            lineStyle: "dashed",
            colorClassName: "border-chart-forecast bg-chart-forecast",
          },
        ]}
      >
        <div className="h-64 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={weeklyData} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
              <CartesianGrid stroke="var(--color-chart-grid)" strokeDasharray="3 3" />
              <XAxis dataKey="week" tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} />
              <YAxis tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} />
              <Tooltip />
              <Bar dataKey="demandCrew" fill="var(--color-chart-earned)" radius={[2, 2, 0, 0]} />
              <Line
                type="stepAfter"
                dataKey="capacityCrew"
                stroke="var(--color-chart-forecast)"
                strokeWidth={2}
                strokeDasharray="5 3"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </ChartContainer>

      <div className="rounded-sm border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Week</TableHead>
              <TableHead>Calendar Regime</TableHead>
              <TableHead className="text-end">Demand (Crews)</TableHead>
              <TableHead className="text-end">Capacity</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {weeklyData.map((row) => {
              const over = row.demandCrew > row.capacityCrew;
              return (
                <TableRow key={row.week}>
                  <TableCell className="font-mono">{row.week}</TableCell>
                  <TableCell>{row.calendarNote}</TableCell>
                  <TableCell className="text-end tabular-nums">
                    <BdiText>{row.demandCrew}</BdiText>
                  </TableCell>
                  <TableCell className="text-end tabular-nums">
                    <BdiText>{row.capacityCrew}</BdiText>
                  </TableCell>
                  <TableCell>
                    {over ? (
                      <StatusChip
                        status="critical"
                        label={`+${row.demandCrew - row.capacityCrew} Over-allocated`}
                      />
                    ) : (
                      <StatusChip status="on-track" label="Balanced" />
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {overAllocated.length > 0 ? (
          <div className="border-t border-border bg-status-at-risk-bg px-3 py-2 text-xs text-status-at-risk">
            {overAllocated.length} week(s) exceed available site crew capacity.
          </div>
        ) : null}
      </div>
    </div>
  );
}
