import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BdiText, KpiTile, PlannedProgressBar, StatusChip } from "@/components/data";
import { formatDate, formatMoney } from "@/lib/format";
import type { Locale } from "@/i18n/config";

const SWATCHES = [
  { name: "Blueprint Navy", className: "bg-navy text-navy-foreground", varName: "--color-navy" },
  {
    name: "Engineering Blue",
    className: "bg-primary text-primary-foreground",
    varName: "--color-primary",
  },
  {
    name: "Site Amber",
    className: "bg-accent text-accent-foreground",
    varName: "--color-accent",
  },
  {
    name: "On Track Emerald",
    className: "bg-status-on-track text-primary-foreground",
    varName: "--color-status-on-track",
  },
  {
    name: "Critical Crimson",
    className: "bg-status-critical text-destructive-foreground",
    varName: "--color-status-critical",
  },
  {
    name: "Slate Canvas",
    className: "bg-muted text-foreground border border-border",
    varName: "--color-muted",
  },
];

export default async function DesignSystemPage() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("designSystem");
  const tStatus = await getTranslations("status");

  return (
    <TooltipProvider>
      <main className="mx-auto flex max-w-5xl flex-col gap-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-border bg-card p-4">
          <div>
            <h1 className="text-lg font-bold text-foreground">{t("title")}</h1>
            <p className="text-xs text-muted-foreground">{t("subtitle")}</p>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href="/dashboard">Open AppShell Preview</Link>
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t("paletteTitle")}</CardTitle>
            <CardDescription>Token-only CSS variables (zero hard-coded hex)</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6">
            {SWATCHES.map((swatch) => (
              <div
                key={swatch.varName}
                className={`flex flex-col justify-between rounded-sm p-3 text-xs ${swatch.className}`}
              >
                <span className="font-semibold">{swatch.name}</span>
                <code className="mt-4 font-mono text-xs opacity-90">{swatch.varName}</code>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>{t("statusTitle")}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <StatusChip status="on-track" label={tStatus("onTrack")} />
              <StatusChip status="ahead" label={tStatus("ahead")} />
              <StatusChip status="at-risk" label={tStatus("atRisk")} />
              <StatusChip status="critical" label={tStatus("critical")} />
              <StatusChip status="draft" label={tStatus("draft")} />
              <StatusChip status="approved" label={tStatus("approved")} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("progressTitle")}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <PlannedProgressBar actualPct={62} plannedPct={64} tone="on-track" />
              <PlannedProgressBar actualPct={48} plannedPct={55} tone="critical" />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t("typographyTitle")}</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <KpiTile
              label="Kuwait (KWD · 3 decimals)"
              value={<BdiText>{formatMoney(9_731_868.132, "KWD", { locale })}</BdiText>}
              subtitle={formatDate("2026-11-11", { locale, timeZone: "Asia/Kuwait" })}
              tone="critical"
            />
            <KpiTile
              label="Dubai (AED · 2 decimals)"
              value={<BdiText>{formatMoney(320_000_000, "AED", { locale })}</BdiText>}
              subtitle={formatDate("2026-11-11", { locale, timeZone: "Asia/Dubai" })}
              tone="primary"
            />
            <KpiTile
              label="Mumbai (INR · Lakh/Crore)"
              value={<BdiText>{formatMoney(485_000_000, "INR", { locale, compact: true })}</BdiText>}
              subtitle="Hijri: Umm al-Qura optional"
              tone="at-risk"
            />
          </CardContent>
        </Card>
      </main>
    </TooltipProvider>
  );
}
