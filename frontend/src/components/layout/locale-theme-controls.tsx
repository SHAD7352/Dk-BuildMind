"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/providers/theme-provider";
import type { Locale } from "@/i18n/config";

export function LocaleThemeControls() {
  const tCommon = useTranslations("common");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [switchingLocale, setSwitchingLocale] = React.useState(false);

  const handleLocaleSwitch = async (nextLocale: Locale) => {
    if (nextLocale === locale || switchingLocale) return;
    setSwitchingLocale(true);
    try {
      await fetch("/api/locale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: nextLocale }),
      });
      router.refresh();
    } finally {
      setSwitchingLocale(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <div
        role="group"
        aria-label={tCommon("language")}
        className="inline-flex items-center rounded-sm border border-border bg-muted p-0.5"
      >
        <button
          type="button"
          disabled={switchingLocale}
          onClick={() => void handleLocaleSwitch("en")}
          className={`cursor-pointer rounded-sm px-2 py-1 text-xs font-semibold transition-colors ${
            locale === "en"
              ? "bg-card text-primary shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          EN
        </button>
        <button
          type="button"
          disabled={switchingLocale}
          onClick={() => void handleLocaleSwitch("ar")}
          className={`cursor-pointer rounded-sm px-2 py-1 text-xs font-semibold transition-colors ${
            locale === "ar"
              ? "bg-card text-primary shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          عربي
        </button>
      </div>

      <Button
        variant="outline"
        size="icon"
        onClick={toggleTheme}
        aria-label={resolvedTheme === "dark" ? tCommon("themeLight") : tCommon("themeDark")}
      >
        {resolvedTheme === "dark" ? (
          <Sun className="size-4" aria-hidden="true" />
        ) : (
          <Moon className="size-4" aria-hidden="true" />
        )}
      </Button>
    </div>
  );
}
