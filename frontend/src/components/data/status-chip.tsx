import * as React from "react";
import { AlertTriangle, CheckCircle2, Clock, OctagonAlert, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type SemanticStatus = "on-track" | "at-risk" | "critical" | "ahead" | "draft" | "approved";

const STATUS_META: Record<
  SemanticStatus,
  {
    variant: "onTrack" | "atRisk" | "critical" | "default" | "muted";
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  "on-track": { variant: "onTrack", icon: CheckCircle2 },
  ahead: { variant: "onTrack", icon: TrendingUp },
  "at-risk": { variant: "atRisk", icon: AlertTriangle },
  critical: { variant: "critical", icon: OctagonAlert },
  draft: { variant: "muted", icon: Clock },
  approved: { variant: "default", icon: CheckCircle2 },
};

/**
 * Accessible semantic chip: always combines icon + text label + token colour.
 */
export function StatusChip({
  status,
  label,
  className,
}: {
  status: SemanticStatus;
  label: string;
  className?: string;
}) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;

  return (
    <Badge variant={meta.variant} className={cn("whitespace-nowrap", className)}>
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </Badge>
  );
}
