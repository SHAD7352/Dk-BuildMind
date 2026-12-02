"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { CheckCircle2, Circle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface ChecklistStep {
  id: string;
  label: string;
  href: string;
  done: boolean;
}

const INITIAL_STEPS: ChecklistStep[] = [
  { id: "pack", label: "Verify regional country packs & tax codes", href: "/admin/calendars", done: true },
  { id: "eid", label: "Confirm tentative Islamic holidays in calendars", href: "/admin/calendars", done: false },
  { id: "roles", label: "Review role cost-visibility permissions", href: "/admin/users", done: true },
  { id: "ai", label: "Configure AI quota & regional endpoint", href: "/admin/ai", done: false },
];

export function OnboardingChecklist() {
  const t = useTranslations("admin");
  const [dismissed, setDismissed] = React.useState(false);
  const [steps, setSteps] = React.useState(INITIAL_STEPS);

  if (dismissed) return null;

  const completed = steps.filter((s) => s.done).length;

  return (
    <Card className="border-s-4 border-s-primary">
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div>
          <CardTitle>
            {t("onboardingTitle")} ({completed}/{steps.length})
          </CardTitle>
          <CardDescription>{t("onboardingSubtitle")}</CardDescription>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Dismiss checklist"
          onClick={() => setDismissed(true)}
        >
          <X className="size-4" aria-hidden="true" />
        </Button>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step) => (
          <div
            key={step.id}
            className="flex items-start justify-between gap-2 rounded-sm border border-border bg-background p-2.5 text-xs"
          >
            <button
              type="button"
              onClick={() =>
                setSteps((prev) =>
                  prev.map((item) =>
                    item.id === step.id ? { ...item, done: !item.done } : item,
                  ),
                )
              }
              aria-pressed={step.done}
              className="flex cursor-pointer items-start gap-2 text-start"
            >
              {step.done ? (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-status-on-track" aria-hidden="true" />
              ) : (
                <Circle className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              )}
              <span className={step.done ? "line-through text-muted-foreground" : "font-medium"}>
                {step.label}
              </span>
            </button>
            <Link href={step.href} className="shrink-0 font-semibold text-primary hover:underline">
              Open
            </Link>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
