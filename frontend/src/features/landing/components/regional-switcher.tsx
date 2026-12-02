"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { CalendarDays, Coins, FileCheck2, Landmark } from "lucide-react";
import { CountryBadge } from "@/components/layout";
import { BdiText } from "@/components/data";
import { COUNTRY_PACKS, getCountryName } from "@/lib/regional/country-packs";
import { getMinorUnits, type CountryCode } from "@/lib/format";
import { getTerminology } from "@/i18n/terminology";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

const COUNTRY_ORDER: CountryCode[] = ["AE", "SA", "QA", "KW", "OM", "BH", "IN"];

export function RegionalSwitcher({ locale }: { locale: Locale }) {
  const t = useTranslations("landing");
  const [selected, setSelected] = React.useState<CountryCode>("AE");

  const pack = COUNTRY_PACKS[selected];
  const terms = getTerminology(selected, locale);
  const minorUnits = getMinorUnits(pack.defaultCurrency);
  const countryName = getCountryName(selected, locale);
  const weekendLabel = locale === "ar" ? pack.weekendLabelAr : pack.weekendLabelEn;

  return (
    <div className="flex flex-col gap-4 rounded-md border border-border bg-card p-4 md:p-5">
      <div
        role="tablist"
        aria-label={t("navRegional")}
        className="flex flex-wrap items-center gap-2"
      >
        {COUNTRY_ORDER.map((code) => {
          const isSelected = code === selected;
          const label = getCountryName(code, locale);
          return (
            <button
              key={code}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelected(code)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-sm border px-3 py-1.5 text-xs font-semibold transition-colors",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-muted",
              )}
            >
              <CountryBadge
                countryCode={code}
                className={
                  isSelected ? "border-white/30 bg-white/15 text-primary-foreground" : undefined
                }
              />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        aria-label={countryName}
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="rounded-sm border border-border bg-background p-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t("regionalCurrency")}</span>
            <Coins className="size-4 text-primary" aria-hidden="true" />
          </div>
          <div className="mt-1.5 text-sm font-bold text-foreground">
            <BdiText>{pack.defaultCurrency}</BdiText>
          </div>
          <div className="mt-0.5 text-xs text-muted-foreground">
            {t("regionalDecimals")}: <BdiText>{minorUnits}</BdiText>
          </div>
        </div>

        <div className="rounded-sm border border-border bg-background p-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t("regionalWeekend")}</span>
            <CalendarDays className="size-4 text-primary" aria-hidden="true" />
          </div>
          <div className="mt-1.5 text-sm font-bold text-foreground">{weekendLabel}</div>
          <div className="mt-0.5 text-xs text-muted-foreground">
            <BdiText>{pack.defaultTimeZone}</BdiText>
          </div>
        </div>

        <div className="rounded-sm border border-border bg-background p-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t("regionalCertificate")}</span>
            <FileCheck2 className="size-4 text-primary" aria-hidden="true" />
          </div>
          <div className="mt-1.5 text-sm font-bold text-foreground">
            {terms.progressCertificateShort}
          </div>
          <div className="mt-0.5 text-xs text-muted-foreground">{terms.variationShort}</div>
        </div>

        <div className="rounded-sm border border-border bg-background p-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t("regionalTax")}</span>
            <Landmark className="size-4 text-primary" aria-hidden="true" />
          </div>
          <div className="mt-1.5 text-sm font-bold text-foreground">
            {terms.taxName} · {terms.taxId}
          </div>
          <div className="mt-0.5 text-xs text-muted-foreground">
            {locale === "ar" ? pack.contractGovernanceAr : pack.contractGovernanceEn}
          </div>
        </div>
      </div>

      <div className="rounded-sm border border-border bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
        <strong className="font-semibold text-foreground">{t("regionalCalendarNotes")}:</strong>{" "}
        {t("regionalExceptionsValue")}
      </div>
    </div>
  );
}
