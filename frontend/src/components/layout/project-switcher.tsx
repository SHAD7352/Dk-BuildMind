"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronsUpDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BdiText } from "@/components/data";
import { CountryBadge } from "./country-badge";
import type { ProjectDto } from "@/lib/api/contracts";
import { useUiStore } from "@/stores/ui-store";
import type { Locale } from "@/i18n/config";

export function ProjectSwitcher({ projects }: { projects: ProjectDto[] }) {
  const t = useTranslations("common");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const { activeProjectId, setActiveProjectId } = useUiStore();

  const active =
    projects.find((p) => p.id === activeProjectId) ?? projects[0] ?? null;

  if (!active) return null;

  const activeName = locale === "ar" ? active.nameAr : active.nameEn;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          aria-label={t("switchProject")}
          className="max-w-[260px] justify-between gap-2 bg-card"
        >
          <span className="flex min-w-0 items-center gap-2">
            <CountryBadge countryCode={active.countryCode} />
            <span className="truncate font-semibold text-foreground">{activeName}</span>
          </span>
          <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-80">
        <DropdownMenuLabel>{t("switchProject")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {projects.map((project) => {
          const name = locale === "ar" ? project.nameAr : project.nameEn;
          const city = locale === "ar" ? project.cityAr : project.cityEn;
          const isSelected = project.id === active.id;

          return (
            <DropdownMenuItem
              key={project.id}
              onClick={() => {
                setActiveProjectId(project.id);
                router.push(`/projects/${project.id}`);
              }}
              className="flex items-center justify-between gap-2 py-2"
            >
              <div className="flex min-w-0 items-center gap-2">
                <CountryBadge countryCode={project.countryCode} />
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-semibold text-foreground">{name}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    <BdiText>{project.code}</BdiText> · {city} ·{" "}
                    <BdiText>{project.currencyCode}</BdiText>
                  </span>
                </div>
              </div>
              {isSelected ? (
                <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />
              ) : null}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
