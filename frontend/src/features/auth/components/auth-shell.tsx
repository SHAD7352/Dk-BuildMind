import * as React from "react";
import { getTranslations } from "next-intl/server";
import { ShieldCheck } from "lucide-react";
import { BrandMark, LocaleThemeControls } from "@/components/layout";

export async function AuthShell({ children }: { children: React.ReactNode }) {
  const tApp = await getTranslations("app");
  const tAuth = await getTranslations("auth");

  return (
    <div className="grid min-h-screen grid-cols-1 bg-background lg:grid-cols-12">
      {/* Start Panel: Blueprint Precision Architectural Context */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-sidebar p-8 text-sidebar-foreground lg:col-span-5 lg:flex">
        <svg
          aria-hidden="true"
          viewBox="0 0 400 400"
          className="pointer-events-none absolute inset-0 size-full opacity-10"
        >
          <defs>
            <pattern id="blueprint-grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.75"
              />
            </pattern>
          </defs>
          <rect width="400" height="400" fill="url(#blueprint-grid)" />
        </svg>

        <div className="relative z-10 flex items-center gap-3">
          <BrandMark />
          <div className="flex flex-col">
            <span className="text-base font-bold tracking-tight text-sidebar-foreground">
              {tApp("name")}
            </span>
            <span className="text-xs text-sidebar-muted">{tApp("subtitle")}</span>
          </div>
        </div>

        <div className="relative z-10 flex max-w-md flex-col gap-4">
          <span className="inline-flex w-fit items-center rounded-sm border border-sidebar-border bg-white/5 px-2.5 py-1 text-xs font-semibold text-accent-indicator">
            {tAuth("heroEyebrow")}
          </span>
          <h1 className="text-2xl font-bold leading-snug tracking-tight text-sidebar-foreground">
            {tAuth("heroTitle")}
          </h1>
          <p className="text-sm leading-relaxed text-sidebar-muted">{tAuth("heroDescription")}</p>
        </div>

        <div className="relative z-10 flex items-center gap-2 border-t border-sidebar-border pt-4 text-xs text-sidebar-muted">
          <ShieldCheck className="size-4 text-status-on-track" aria-hidden="true" />
          <span>{tAuth("securityBadge")}</span>
        </div>
      </aside>

      {/* End Panel: Auth Form Card */}
      <div className="flex flex-col justify-between p-4 sm:p-8 lg:col-span-7">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 lg:hidden">
            <BrandMark />
            <span className="text-sm font-bold text-foreground">{tApp("name")}</span>
          </div>
          <div className="ms-auto">
            <LocaleThemeControls />
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
          <div className="rounded-md border border-border bg-card p-6 text-card-foreground">
            {children}
          </div>
        </main>

        <footer className="text-center text-xs text-muted-foreground">
          <span>
            {tApp("name")} · {tApp("modeMock")}
          </span>
        </footer>
      </div>
    </div>
  );
}
