import * as React from "react";
import { cn } from "@/lib/utils";

export type KpiTone = "default" | "primary" | "on-track" | "at-risk" | "critical";

const accentEdgeByTone: Record<KpiTone, string> = {
  default: "border-s-4 border-s-navy",
  primary: "border-s-4 border-s-primary",
  "on-track": "border-s-4 border-s-status-on-track",
  "at-risk": "border-s-4 border-s-accent-indicator",
  critical: "border-s-4 border-s-status-critical",
};

export interface KpiTileProps {
  label: string;
  value: React.ReactNode;
  subtitle?: React.ReactNode;
  footer?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: KpiTone;
  className?: string;
}

export function KpiTile({
  label,
  value,
  subtitle,
  footer,
  icon,
  tone = "default",
  className,
}: KpiTileProps) {
  return (
    <section
      className={cn(
        "flex flex-col justify-between gap-2 rounded-sm border border-border bg-card p-3 text-card-foreground",
        accentEdgeByTone[tone],
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-semibold text-muted-foreground">{label}</span>
        {icon ? <span className="shrink-0 text-muted-foreground">{icon}</span> : null}
      </div>
      <div className="flex flex-col gap-0.5">
        <div className="text-xl font-bold tracking-tight text-foreground tabular-nums">{value}</div>
        {subtitle ? <div className="text-xs text-muted-foreground">{subtitle}</div> : null}
      </div>
      {footer ? (
        <div className="border-t border-border pt-2 text-xs text-muted-foreground">{footer}</div>
      ) : null}
    </section>
  );
}
