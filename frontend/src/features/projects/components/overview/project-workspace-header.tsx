"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { AlertTriangle, CalendarDays } from "lucide-react";
import type { ProjectDto, WorkCalendarDto } from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { getCountryPack } from "@/lib/regional/country-packs";
import { getTerminology } from "@/i18n/terminology";
import { Breadcrumbs, CountryBadge } from "@/components/layout";
import { BdiText, StatusChip } from "@/components/data";
import { Badge } from "@/components/ui/badge";
import { useUiStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";

export function ProjectWorkspaceHeader({
  project,
  calendar,
}: {
  project: ProjectDto;
  calendar: WorkCalendarDto | null;
}) {
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const tProject = useTranslations("project");
  const tNav = useTranslations("nav");
  const tStatus = useTranslations("status");
  const setActiveProjectId = useUiStore((s) => s.setActiveProjectId);

  React.useEffect(() => {
    setActiveProjectId(project.id);
  }, [project.id, setActiveProjectId]);

  const base = `/projects/${project.id}`;
  const name = locale === "ar" ? project.nameAr : project.nameEn;
  const city = locale === "ar" ? project.cityAr : project.cityEn;
  const pack = getCountryPack(project.countryCode);
  const terms = getTerminology(project.countryCode, locale);
  const hasTentativeHoliday = calendar?.exceptions.some((e) => e.isTentative) ?? false;

  const statusLabel = (() => {
    switch (project.status) {
      case "ahead":
        return tStatus("ahead");
      case "on-track":
        return tStatus("onTrack");
      case "at-risk":
        return tStatus("atRisk");
      case "critical":
        return tStatus("critical");
    }
  })();

  const tabs = [
    { href: base, label: tProject("overviewTab"), exact: true },
    { href: `${base}/plan`, label: tProject("planTab") },
    { href: `${base}/gantt`, label: tProject("ganttTab") },
    { href: `${base}/look-ahead`, label: tProject("lookAheadTab") },
    { href: `${base}/resources`, label: tProject("resourcesTab") },
    { href: `${base}/cost`, label: tProject("costTab") },
    { href: `${base}/procurement`, label: tProject("procurementTab") },
    { href: `${base}/progress`, label: tProject("progressTab") },
    { href: `${base}/documents`, label: tProject("documentsTab") },
    { href: `${base}/reports`, label: tProject("reportsTab") },
    { href: `${base}/ai`, label: tProject("aiTab") },
  ];

  return (
    <div className="flex flex-col gap-3 rounded-sm border border-border bg-card p-3">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div className="flex min-w-0 flex-col gap-1">
          <Breadcrumbs
            items={[
              { label: tNav("portfolioGroup"), href: "/dashboard" },
              { label: project.code },
            ]}
          />
          <div className="flex flex-wrap items-center gap-2">
            <CountryBadge countryCode={project.countryCode} />
            <h1 className="text-lg font-bold tracking-tight text-foreground">{name}</h1>
            <StatusChip status={project.status} label={statusLabel} />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>{city}</span>
            <span>·</span>
            <span>
              <BdiText>{project.currencyCode}</BdiText>
            </span>
            <span>·</span>
            <span>{terms.progressCertificateShort}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              <span>{locale === "ar" ? pack.weekendLabelAr : pack.weekendLabelEn}</span>
            </span>
            {hasTentativeHoliday ? (
              <Badge variant="atRisk">
                <AlertTriangle className="size-3" aria-hidden="true" />
                <span>Tentative Eid Holiday</span>
              </Badge>
            ) : null}
          </div>
        </div>
      </div>

      <nav
        aria-label="Project sections"
        className="flex items-center gap-1 overflow-x-auto border-t border-border pt-2"
      >
        {tabs.map((tab) => {
          const active = tab.exact
            ? pathname === tab.href
            : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "whitespace-nowrap rounded-sm px-2.5 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
