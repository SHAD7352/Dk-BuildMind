"use client";

import * as React from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export type ProgressTone = "on-track" | "at-risk" | "critical" | "ahead";

export interface PlannedProgressBarProps {
  actualPct: number;
  plannedPct: number;
  tone?: ProgressTone;
  showNumbers?: boolean;
  plannedLabel?: string;
  actualLabel?: string;
  className?: string;
}

function clampPct(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

function inferTone(actual: number, planned: number, explicit?: ProgressTone): ProgressTone {
  if (explicit) return explicit;
  const delta = actual - planned;
  if (delta >= 2) return "ahead";
  if (delta >= -3) return "on-track";
  if (delta >= -7) return "at-risk";
  return "critical";
}

const fillClassByTone: Record<ProgressTone, string> = {
  "on-track": "bg-primary",
  ahead: "bg-status-on-track",
  "at-risk": "bg-accent-indicator",
  critical: "bg-status-critical",
};

const deltaTextClassByTone: Record<ProgressTone, string> = {
  "on-track": "text-muted-foreground",
  ahead: "text-status-on-track",
  "at-risk": "text-status-at-risk",
  critical: "text-status-critical",
};

/**
 * Signature DK BuildMind progress indicator: renders actual progress bar
 * overlaid with a vertical tick mark at the planned % threshold.
 */
export function PlannedProgressBar({
  actualPct,
  plannedPct,
  tone,
  showNumbers = true,
  plannedLabel = "Planned",
  actualLabel = "Actual",
  className,
}: PlannedProgressBarProps) {
  const actual = clampPct(actualPct);
  const planned = clampPct(plannedPct);
  const resolvedTone = inferTone(actual, planned, tone);
  const variance = actual - planned;
  const varianceFormatted = `${variance >= 0 ? "+" : ""}${variance.toFixed(1)}%`;

  return (
    <div className={cn("flex min-w-[140px] flex-col gap-1", className)}>
      {showNumbers ? (
        <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
          <span className="font-semibold text-foreground">
            {actualLabel}: {actual.toFixed(0)}%
          </span>
          <span className={cn("font-medium", deltaTextClassByTone[resolvedTone])}>
            {plannedLabel}: {planned.toFixed(0)}% ({varianceFormatted})
          </span>
        </div>
      ) : null}
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            role="progressbar"
            aria-label={`${actualLabel} ${actual.toFixed(1)}%, ${plannedLabel} ${planned.toFixed(1)}%`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(actual)}
            className="relative h-2.5 w-full rounded-sm bg-muted"
          >
            <div
              className={cn("h-full rounded-sm transition-all", fillClassByTone[resolvedTone])}
              style={{ width: `${actual}%` }}
            />
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -bottom-0.5 w-0.5 -translate-x-1/2 rtl:translate-x-1/2 bg-navy ring-1 ring-card"
              style={{ insetInlineStart: `${planned}%` }}
            />
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <span className="tabular-nums">
            {actualLabel}: {actual.toFixed(1)}% | {plannedLabel}: {planned.toFixed(1)}% (
            {varianceFormatted})
          </span>
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
