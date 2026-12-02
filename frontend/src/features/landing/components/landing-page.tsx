import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  ArrowRight,
  Bot,
  Calculator,
  CheckCircle2,
  GanttChartSquare,
  Globe2,
  Layers,
  LockKeyhole,
  PackageCheck,
  ShieldCheck,
  Wifi,
} from "lucide-react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BrandMark, CountryBadge, LocaleThemeControls } from "@/components/layout";
import { BdiText, PlannedProgressBar, StatusChip } from "@/components/data";
import { RegionalSwitcher } from "./regional-switcher";
import { RoleTabs } from "./role-tabs";
import { formatMoney } from "@/lib/format";
import type { ProjectDto } from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";

export async function LandingPage({
  projects,
  locale,
  isAuthenticated,
}: {
  projects: ProjectDto[];
  locale: Locale;
  isAuthenticated: boolean;
}) {
  const tApp = await getTranslations("app");
  const t = await getTranslations("landing");
  const tCommon = await getTranslations("common");
  const tStatus = await getTranslations("status");

  const primaryHref = isAuthenticated ? "/dashboard" : "/login";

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

  const pillars = [
    { icon: GanttChartSquare, title: t("pillar1Title"), body: t("pillar1Body") },
    { icon: Calculator, title: t("pillar2Title"), body: t("pillar2Body") },
    { icon: PackageCheck, title: t("pillar3Title"), body: t("pillar3Body") },
    { icon: Bot, title: t("pillar4Title"), body: t("pillar4Body") },
  ];

  const fieldHighlights = [
    { icon: Wifi, title: t("fieldPoint1Title"), body: t("fieldPoint1Body") },
    { icon: ShieldCheck, title: t("fieldPoint2Title"), body: t("fieldPoint2Body") },
    { icon: CheckCircle2, title: t("fieldPoint3Title"), body: t("fieldPoint3Body") },
  ];

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground">
        {/* Sticky Top Navbar */}
        <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur-xs">
          <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
            <Link href="/" className="flex items-center gap-2.5">
              <BrandMark />
              <span className="text-sm font-bold tracking-tight text-foreground">
                {tApp("name")}
              </span>
            </Link>

            <nav aria-label="Primary" className="hidden items-center gap-6 text-xs md:flex">
              <a
                href="#capabilities"
                className="font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("navPlatform")}
              </a>
              <a
                href="#roles"
                className="font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("navRoles")}
              </a>
              <a
                href="#regional"
                className="font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("navRegional")}
              </a>
            </nav>

            <div className="flex items-center gap-2">
              <LocaleThemeControls />
              <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
                <Link href="/login">{t("navSignIn")}</Link>
              </Button>
              <Button asChild size="sm">
                <Link href={primaryHref}>
                  <span>{isAuthenticated ? t("navWorkspace") : t("navSignIn")}</span>
                  <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </header>

        <main className="mx-auto flex max-w-[1200px] flex-col gap-14 px-4 py-10 sm:px-6 md:py-14">
          {/* Section 1: Enterprise Hero + Visual Tower Command & Portfolio Telemetry */}
          <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="flex flex-col gap-5 lg:col-span-6">
              <Badge variant="default" className="w-fit">
                {t("heroEyebrow")}
              </Badge>

              <h1 className="max-w-[20ch] text-balance text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl">
                {t("heroTitle")}
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {t("heroSubtitle")}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button asChild size="lg">
                  <Link href={primaryHref}>
                    <span>{t("heroPrimaryCta")}</span>
                    <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <a href="#capabilities">{t("heroSecondaryCta")}</a>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-4 border-t border-border pt-4 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <LockKeyhole className="size-3.5 text-primary" aria-hidden="true" />
                  <span>{t("trustSession")}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe2 className="size-3.5 text-primary" aria-hidden="true" />
                  <span>{t("trustRtl")}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="size-3.5 text-primary" aria-hidden="true" />
                  <span>{t("trustPrecision")}</span>
                </span>
              </div>
            </div>

            {/* Hero Tower Visual + Telemetry Card */}
            <div className="flex flex-col gap-3 lg:col-span-6">
              <div className="relative overflow-hidden rounded-md border border-border bg-card shadow-sm">
                <Image
                  src="/images/hero-tower-command.jpg"
                  alt="High-rise commercial construction site illuminated at twilight with dual tower cranes"
                  width={1280}
                  height={720}
                  priority
                  className="aspect-video w-full object-cover"
                />
              </div>

              <div className="rounded-md border border-border bg-card p-4 shadow-xs">
                <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
                    <h2 className="text-sm font-bold text-foreground">{t("previewTitle")}</h2>
                  </div>
                  <Badge variant="outline">{t("previewBadge")}</Badge>
                </div>

                <div className="mt-2.5 flex flex-col divide-y divide-border">
                  {projects.slice(0, 3).map((project) => {
                    const name = locale === "ar" ? project.nameAr : project.nameEn;
                    return (
                      <div
                        key={project.id}
                        className="flex flex-col gap-2 py-2.5 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <CountryBadge countryCode={project.countryCode} />
                          <div className="flex min-w-0 flex-col">
                            <span className="truncate text-xs font-semibold text-foreground">
                              {name}
                            </span>
                            <span className="text-xs text-muted-foreground tabular-nums">
                              <BdiText>{project.code}</BdiText> ·{" "}
                              <BdiText>
                                {formatMoney(project.sanctionedBudget, project.currencyCode, {
                                  locale,
                                  compact: project.currencyCode === "INR",
                                })}
                              </BdiText>
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 sm:min-w-[250px]">
                          <PlannedProgressBar
                            actualPct={project.actualProgressPct}
                            plannedPct={project.plannedProgressPct}
                            tone={project.status}
                            plannedLabel={tCommon("planned")}
                            actualLabel={tCommon("actual")}
                            className="flex-1"
                          />
                          <StatusChip status={project.status} label={statusLabel(project.status)} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Field-to-Executive Visual Showcase */}
          <section className="grid grid-cols-1 gap-8 rounded-md border border-border bg-card p-5 lg:grid-cols-12 lg:items-center lg:p-6">
            <div className="overflow-hidden rounded-md border border-border lg:col-span-6">
              <Image
                src="/images/field-control-showcase.jpg"
                alt="Construction project director and planning engineer reviewing blueprints on tablet overlooking infrastructure project"
                width={1280}
                height={720}
                className="aspect-video w-full object-cover"
              />
            </div>

            <div className="flex flex-col gap-4 lg:col-span-6">
              <Badge variant="muted" className="w-fit">
                {t("fieldEyebrow")}
              </Badge>
              <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {t("fieldTitle")}
              </h2>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {t("fieldSubtitle")}
              </p>

              <div className="flex flex-col gap-3 pt-1">
                {fieldHighlights.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-3">
                      <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-sm bg-muted text-primary">
                        <Icon className="size-4" aria-hidden="true" />
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <h3 className="text-xs font-bold text-foreground sm:text-sm">
                          {item.title}
                        </h3>
                        <p className="text-xs leading-relaxed text-muted-foreground">{item.body}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Section 3: Four Platform Pillars */}
          <section id="capabilities" className="flex flex-col gap-4 scroll-mt-20">
            <h2 className="text-xl font-bold tracking-tight text-foreground">{t("pillarsTitle")}</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {pillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <article
                    key={pillar.title}
                    className="flex flex-col gap-2.5 rounded-md border border-border border-s-4 border-s-primary bg-card p-4"
                  >
                    <div className="flex size-8 items-center justify-center rounded-sm bg-muted text-primary">
                      <Icon className="size-4" aria-hidden="true" />
                    </div>
                    <h3 className="text-sm font-bold text-foreground">{pillar.title}</h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">{pillar.body}</p>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Section 4: Solutions by Role */}
          <section id="roles" className="flex flex-col gap-4 scroll-mt-20">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-bold tracking-tight text-foreground">{t("rolesTitle")}</h2>
              <p className="max-w-2xl text-xs text-muted-foreground sm:text-sm">
                {t("rolesSubtitle")}
              </p>
            </div>
            <RoleTabs ctaHref={primaryHref} />
          </section>

          {/* Section 5: Multi-Region Market Configurator */}
          <section id="regional" className="flex flex-col gap-4 scroll-mt-20">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                {t("regionalTitle")}
              </h2>
              <p className="max-w-2xl text-xs text-muted-foreground sm:text-sm">
                {t("regionalSubtitle")}
              </p>
            </div>
            <RegionalSwitcher locale={locale} />
          </section>

          {/* Section 6: Final Conversion CTA */}
          <section className="flex flex-col justify-between gap-4 rounded-md border border-border bg-navy p-6 text-navy-foreground sm:flex-row sm:items-center">
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-bold tracking-tight">{t("ctaTitle")}</h2>
              <p className="text-xs opacity-90 sm:text-sm">{t("ctaSubtitle")}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild size="lg" className="bg-accent-indicator text-navy hover:opacity-90">
                <Link href={primaryHref}>
                  <span>{t("heroPrimaryCta")}</span>
                  <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </section>
        </main>

        {/* Clean Enterprise Footer (zero internal tech-stack disclosures) */}
        <footer className="border-t border-border bg-card py-6">
          <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-3 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
            <span>{t("footerCopy")}</span>
            <div className="flex items-center gap-5">
              <a href="#capabilities" className="hover:text-foreground hover:underline">
                {t("navPlatform")}
              </a>
              <a href="#roles" className="hover:text-foreground hover:underline">
                {t("navRoles")}
              </a>
              <Link href="/login" className="font-medium text-foreground hover:underline">
                {t("navSignIn")}
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </TooltipProvider>
  );
}
