"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { type ColumnDef } from "@tanstack/react-table";
import { useQueryState } from "nuqs";
import type { ProjectDto } from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { formatDate, formatIndex, formatMoney } from "@/lib/format";
import { getTerminology } from "@/i18n/terminology";
import { CountryBadge } from "@/components/layout";
import { BdiText, DataTable, PlannedProgressBar, StatusChip } from "@/components/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function PortfolioMatrixTable({ projects }: { projects: ProjectDto[] }) {
  const t = useTranslations("portfolio");
  const tCommon = useTranslations("common");
  const tStatus = useTranslations("status");
  const locale = useLocale() as Locale;

  const [regionScope, setRegionScope] = useQueryState("region", { defaultValue: "all" });
  const [search, setSearch] = useQueryState("q", { defaultValue: "" });

  const filtered = projects.filter((p) => {
    if (regionScope === "critical" && p.status !== "critical" && p.status !== "at-risk") {
      return false;
    }
    if (regionScope === "gcc" && p.countryCode === "IN") {
      return false;
    }
    if (regionScope === "in" && p.countryCode !== "IN") {
      return false;
    }
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.code.toLowerCase().includes(q) ||
      p.nameEn.toLowerCase().includes(q) ||
      p.nameAr.includes(q) ||
      p.currencyCode.toLowerCase().includes(q)
    );
  });

  const statusLabel = (status: ProjectDto["status"]) => {
    switch (status) {
      case "ahead":
        return tStatus("ahead");
      case "on-track":
        return tStatus("onTrack");
      case "at-risk":
        return tStatus("atRisk");
      case "critical":
        return tStatus("critical");
    }
  };

  const columns: ColumnDef<ProjectDto>[] = [
    {
      accessorKey: "nameEn",
      header: "Project & Contract",
      cell: ({ row }) => {
        const p = row.original;
        const name = locale === "ar" ? p.nameAr : p.nameEn;
        const city = locale === "ar" ? p.cityAr : p.cityEn;
        const terms = getTerminology(p.countryCode, locale);
        return (
          <div className="flex min-w-[210px] items-center gap-2.5">
            <CountryBadge countryCode={p.countryCode} />
            <div className="flex min-w-0 flex-col">
              <Link
                href={`/projects/${p.id}`}
                className="truncate font-semibold text-foreground hover:text-primary hover:underline"
              >
                {name}
              </Link>
              <span className="truncate text-xs text-muted-foreground">
                <BdiText>{p.code}</BdiText> · {city} · {terms.progressCertificateShort}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: tCommon("status"),
      cell: ({ row }) => (
        <StatusChip status={row.original.status} label={statusLabel(row.original.status)} />
      ),
    },
    {
      accessorKey: "sanctionedBudget",
      header: "Sanctioned vs Spent",
      cell: ({ row }) => {
        const p = row.original;
        return (
          <div className="flex flex-col items-end whitespace-nowrap tabular-nums">
            <span className="font-semibold text-foreground">
              <BdiText>{formatMoney(p.sanctionedBudget, p.currencyCode, { locale })}</BdiText>
            </span>
            <span className="text-xs text-muted-foreground">
              <BdiText>{formatMoney(p.certifiedSpent, p.currencyCode, { locale })}</BdiText>
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "spi",
      header: "SPI",
      cell: ({ row }) => {
        const spi = row.original.spi;
        return (
          <Badge variant={spi < 0.9 ? "critical" : spi < 0.98 ? "atRisk" : "onTrack"}>
            <BdiText>{formatIndex(spi)}</BdiText>
          </Badge>
        );
      },
    },
    {
      accessorKey: "cpi",
      header: "CPI",
      cell: ({ row }) => {
        const cpi = row.original.cpi;
        return (
          <Badge variant={cpi < 0.92 ? "critical" : cpi < 0.98 ? "atRisk" : "onTrack"}>
            <BdiText>{formatIndex(cpi)}</BdiText>
          </Badge>
        );
      },
    },
    {
      accessorKey: "actualProgressPct",
      header: "Physical Progress",
      cell: ({ row }) => (
        <PlannedProgressBar
          actualPct={row.original.actualProgressPct}
          plannedPct={row.original.plannedProgressPct}
          tone={row.original.status}
          plannedLabel={tCommon("planned")}
          actualLabel={tCommon("actual")}
          className="min-w-[180px]"
        />
      ),
    },
    {
      accessorKey: "nextMilestoneDate",
      header: "Next Milestone",
      cell: ({ row }) => {
        const p = row.original;
        const milestone = locale === "ar" ? p.nextMilestoneAr : p.nextMilestoneEn;
        return (
          <div className="flex min-w-[160px] flex-col">
            <span className="truncate font-medium text-foreground">{milestone}</span>
            <span className="text-xs text-muted-foreground whitespace-nowrap tabular-nums">
              <BdiText>{formatDate(p.nextMilestoneDate, { locale, timeZone: p.timeZoneId })}</BdiText>
            </span>
          </div>
        );
      },
    },
    {
      id: "actions",
      header: tCommon("actions"),
      cell: ({ row }) => {
        const id = row.original.id;
        return (
          <div className="flex items-center gap-1 whitespace-nowrap">
            <Button asChild size="sm" variant="outline" className="h-7 px-2">
              <Link href={`/projects/${id}/plan`}>Plan</Link>
            </Button>
            <Button asChild size="sm" variant="outline" className="h-7 px-2">
              <Link href={`/projects/${id}/cost`}>Cost</Link>
            </Button>
          </div>
        );
      },
    },
  ];

  const filterButtons = [
    { key: "all", label: `All (${projects.length})` },
    {
      key: "critical",
      label: `Flagged (${projects.filter((p) => p.status === "critical" || p.status === "at-risk").length})`,
    },
    { key: "gcc", label: "GCC" },
    { key: "in", label: "India" },
  ];

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          <h2 className="me-2 text-sm font-bold text-foreground">{t("matrixTitle")}</h2>
          {filterButtons.map((btn) => (
            <Button
              key={btn.key}
              size="sm"
              variant={regionScope === btn.key ? "default" : "outline"}
              onClick={() => void setRegionScope(btn.key)}
            >
              {btn.label}
            </Button>
          ))}
        </div>

        <Input
          type="search"
          aria-label="Filter portfolio matrix"
          placeholder="Search code, asset, or currency..."
          value={search}
          onChange={(e) => void setSearch(e.target.value)}
          className="h-8 w-full sm:w-64"
        />
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        onResetFilters={() => {
          void setRegionScope("all");
          void setSearch("");
        }}
      />
    </div>
  );
}
