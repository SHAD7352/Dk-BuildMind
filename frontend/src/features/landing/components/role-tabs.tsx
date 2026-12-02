"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  BarChart3,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  GanttChartSquare,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

export function RoleTabs({ ctaHref }: { ctaHref: string }) {
  const t = useTranslations("landing");

  const roles = [
    {
      id: "director",
      label: t("roleDirectorLabel"),
      icon: BarChart3,
      headline: t("roleDirectorHeadline"),
      body: t("roleDirectorBody"),
      points: [t("roleDirectorPoint1"), t("roleDirectorPoint2"), t("roleDirectorPoint3")],
    },
    {
      id: "planner",
      label: t("rolePlannerLabel"),
      icon: GanttChartSquare,
      headline: t("rolePlannerHeadline"),
      body: t("rolePlannerBody"),
      points: [t("rolePlannerPoint1"), t("rolePlannerPoint2"), t("rolePlannerPoint3")],
    },
    {
      id: "qs",
      label: t("roleQsLabel"),
      icon: Calculator,
      headline: t("roleQsHeadline"),
      body: t("roleQsBody"),
      points: [t("roleQsPoint1"), t("roleQsPoint2"), t("roleQsPoint3")],
    },
    {
      id: "site",
      label: t("roleSiteLabel"),
      icon: ClipboardCheck,
      headline: t("roleSiteHeadline"),
      body: t("roleSiteBody"),
      points: [t("roleSitePoint1"), t("roleSitePoint2"), t("roleSitePoint3")],
    },
  ];

  return (
    <Tabs defaultValue="director" className="w-full">
      <TabsList className="grid h-auto w-full grid-cols-2 gap-1 p-1 sm:grid-cols-4">
        {roles.map((role) => {
          const Icon = role.icon;
          return (
            <TabsTrigger key={role.id} value={role.id} className="gap-2 py-2">
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{role.label}</span>
            </TabsTrigger>
          );
        })}
      </TabsList>

      {roles.map((role) => {
        const Icon = role.icon;
        return (
          <TabsContent key={role.id} value={role.id}>
            <div className="grid grid-cols-1 gap-6 rounded-md border border-border bg-card p-5 lg:grid-cols-12 lg:items-center">
              <div className="flex flex-col gap-3 lg:col-span-7">
                <div className="inline-flex w-fit items-center gap-2 rounded-sm border border-border bg-muted px-2.5 py-1 text-xs font-semibold text-primary">
                  <Icon className="size-3.5" aria-hidden="true" />
                  <span>{role.label}</span>
                </div>
                <h3 className="text-lg font-bold tracking-tight text-foreground">
                  {role.headline}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{role.body}</p>
                <div className="pt-1">
                  <Button asChild size="sm">
                    <Link href={ctaHref}>
                      <span>{t("heroPrimaryCta")}</span>
                      <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </div>

              <ul className="flex flex-col gap-2.5 rounded-sm border border-border bg-background p-4 lg:col-span-5">
                {role.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-xs text-foreground">
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0 text-status-on-track"
                      aria-hidden="true"
                    />
                    <span className="leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
