"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { AlertTriangle, Clock, Info, OctagonAlert, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import type { AiAttentionItemDto } from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { BdiText } from "@/components/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function NeedsAttentionQueue({
  items,
  onUpdateStatus,
}: {
  items: AiAttentionItemDto[];
  onUpdateStatus: (id: string, status: AiAttentionItemDto["status"]) => void;
}) {
  const t = useTranslations("portfolio");
  const tCommon = useTranslations("common");
  const locale = useLocale() as Locale;
  const [filterCritical, setFilterCritical] = React.useState(false);
  const [expandedWhyId, setExpandedWhyId] = React.useState<string | null>(null);

  const visibleItems = items.filter(
    (item) => item.status === "active" && (!filterCritical || item.severity === "critical"),
  );

  return (
    <Card>
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>{t("queueTitle")}</CardTitle>
          <Badge variant="critical">
            <BdiText>{items.filter((i) => i.status === "active").length}</BdiText>
          </Badge>
          <Badge variant="muted">{tCommon("aiDraftNotice")}</Badge>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant={!filterCritical ? "default" : "outline"}
            onClick={() => setFilterCritical(false)}
          >
            {t("queueFilterAll")}
          </Button>
          <Button
            size="sm"
            variant={filterCritical ? "default" : "outline"}
            onClick={() => setFilterCritical(true)}
          >
            {t("queueFilterCritical")}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col divide-y divide-border p-0">
        {visibleItems.length === 0 ? (
          <div className="px-4 py-6 text-center text-xs text-muted-foreground">
            All attention items are resolved or snoozed.
          </div>
        ) : (
          visibleItems.map((item) => {
            const title = locale === "ar" ? item.titleAr : item.titleEn;
            const projectName = locale === "ar" ? item.projectNameAr : item.projectNameEn;
            const category = locale === "ar" ? item.categoryLabelAr : item.categoryLabelEn;
            const impact = locale === "ar" ? item.impactLabelAr : item.impactLabelEn;
            const rationale = locale === "ar" ? item.rationaleAr : item.rationaleEn;
            const actionLabel = locale === "ar" ? item.primaryActionAr : item.primaryActionEn;
            const ago = locale === "ar" ? item.detectedAgoAr : item.detectedAgoEn;
            const whyOpen = expandedWhyId === item.id;

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 px-4 py-3 lg:flex-row lg:items-center"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  {item.severity === "critical" ? (
                    <OctagonAlert
                      className="mt-0.5 size-4 shrink-0 text-status-critical"
                      aria-hidden="true"
                    />
                  ) : item.severity === "at-risk" ? (
                    <AlertTriangle
                      className="mt-0.5 size-4 shrink-0 text-accent-indicator"
                      aria-hidden="true"
                    />
                  ) : (
                    <Sparkles
                      className="mt-0.5 size-4 shrink-0 text-status-on-track"
                      aria-hidden="true"
                    />
                  )}

                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <Badge
                        variant={
                          item.severity === "critical"
                            ? "critical"
                            : item.severity === "at-risk"
                              ? "atRisk"
                              : "onTrack"
                        }
                      >
                        {category}
                      </Badge>
                      <span className="font-semibold text-foreground">{projectName}</span>
                      <span className="text-muted-foreground">
                        <BdiText>{item.projectCode}</BdiText> · {ago}
                      </span>
                    </div>

                    <p className="text-xs font-medium text-foreground">{title}</p>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">{impact}</span>
                      <button
                        type="button"
                        onClick={() => setExpandedWhyId(whyOpen ? null : item.id)}
                        aria-expanded={whyOpen}
                        className="inline-flex cursor-pointer items-center gap-1 font-medium text-primary hover:underline"
                      >
                        <Info className="size-3.5" aria-hidden="true" />
                        <span>{t("why")}</span>
                      </button>
                    </div>

                    {whyOpen ? (
                      <div className="mt-1 rounded-sm border border-border bg-muted/50 px-2.5 py-1.5 text-xs text-foreground">
                        {rationale}
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <Button asChild size="sm" variant={item.severity === "critical" ? "destructive" : "default"}>
                    <Link href={`/projects/${item.projectId}`}>{actionLabel}</Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      onUpdateStatus(item.id, "snoozed");
                      toast.success("Alert snoozed for 24h");
                    }}
                  >
                    <Clock className="size-3.5" aria-hidden="true" />
                    <span>{t("snooze24h")}</span>
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={t("dismiss")}
                    onClick={() => {
                      onUpdateStatus(item.id, "dismissed");
                      toast.success("Alert dismissed");
                    }}
                  >
                    <X className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
