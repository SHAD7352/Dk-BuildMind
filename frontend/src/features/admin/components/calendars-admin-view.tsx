"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { AlertTriangle, CalendarDays, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import type { WorkCalendarDto } from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { formatDate } from "@/lib/format";
import { CountryBadge, PageHeader } from "@/components/layout";
import { BdiText, StatusChip } from "@/components/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function CalendarsAdminView({
  initialCalendars,
}: {
  initialCalendars: WorkCalendarDto[];
}) {
  const t = useTranslations("admin");
  const tNav = useTranslations("nav");
  const locale = useLocale() as Locale;
  const [calendars, setCalendars] = React.useState(initialCalendars);

  const toggleWeekendDay = (calendarId: string, dayIdx: number) => {
    setCalendars((prev) =>
      prev.map((cal) => {
        if (cal.id !== calendarId) return cal;
        const exists = cal.weekendDays.includes(dayIdx);
        const nextDays = exists
          ? cal.weekendDays.filter((d) => d !== dayIdx)
          : [...cal.weekendDays, dayIdx].sort();
        return { ...cal, weekendDays: nextDays };
      }),
    );
    toast.success("Calendar weekend pattern updated");
  };

  const confirmException = (calendarId: string, exceptionId: string) => {
    setCalendars((prev) =>
      prev.map((cal) => {
        if (cal.id !== calendarId) return cal;
        return {
          ...cal,
          exceptions: cal.exceptions.map((exc) =>
            exc.id === exceptionId ? { ...exc, isTentative: false } : exc,
          ),
        };
      }),
    );
    toast.success("Tentative holiday confirmed; downstream CPM recalculation queued");
  };

  return (
    <div className="flex flex-col gap-3">
      <PageHeader
        title={t("calendarsTitle")}
        description={t("calendarsSubtitle")}
        breadcrumbs={[{ label: tNav("adminGroup") }, { label: tNav("calendars") }]}
      />

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {calendars.map((cal) => {
          const title = locale === "ar" ? cal.nameAr : cal.nameEn;
          const hasTentative = cal.exceptions.some((e) => e.isTentative);
          return (
            <Card key={cal.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <CountryBadge countryCode={cal.countryCode} />
                  <div>
                    <CardTitle>{title}</CardTitle>
                    <CardDescription>
                      <BdiText>{cal.hoursPerDay}</BdiText> hrs/working day
                    </CardDescription>
                  </div>
                </div>
                {hasTentative ? (
                  <StatusChip status="at-risk" label={t("tentativeWarning")} />
                ) : (
                  <StatusChip status="on-track" label={t("confirmedBadge")} />
                )}
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-muted-foreground">Weekend Days</span>
                  <div className="flex flex-wrap gap-1.5">
                    {DAY_LABELS.map((day, idx) => {
                      const isWeekend = cal.weekendDays.includes(idx);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleWeekendDay(cal.id, idx)}
                          aria-pressed={isWeekend}
                          className={`cursor-pointer rounded-sm border px-2.5 py-1 text-xs font-semibold transition-colors ${
                            isWeekend
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-background text-foreground hover:bg-muted"
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-2 border-t border-border pt-3">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <CalendarDays className="size-3.5" aria-hidden="true" />
                    <span>Exceptions &amp; Holidays</span>
                  </span>
                  {cal.exceptions.map((exc) => (
                    <div
                      key={exc.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border bg-background p-2.5 text-xs"
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-foreground">
                          {locale === "ar" ? exc.nameAr : exc.nameEn}
                        </span>
                        <span className="text-muted-foreground tabular-nums">
                          <BdiText>
                            {formatDate(exc.startDate, { locale })} –{" "}
                            {formatDate(exc.endDate, { locale })}
                          </BdiText>{" "}
                          · Capacity: <BdiText>{exc.capacityFactor}x</BdiText>
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {exc.isTentative ? (
                          <>
                            <Badge variant="atRisk">
                              <AlertTriangle className="size-3" aria-hidden="true" />
                              <span>Tentative</span>
                            </Badge>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => confirmException(cal.id, exc.id)}
                            >
                              {t("confirmHoliday")}
                            </Button>
                          </>
                        ) : (
                          <Badge variant="onTrack">
                            <CheckCircle2 className="size-3" aria-hidden="true" />
                            <span>{t("confirmedBadge")}</span>
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
