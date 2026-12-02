import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "border-border bg-secondary text-secondary-foreground",
        muted: "border-border bg-muted text-muted-foreground",
        primary: "border-primary/30 bg-primary text-primary-foreground",
        onTrack:
          "border-status-on-track-border bg-status-on-track-bg text-status-on-track",
        atRisk:
          "border-status-at-risk-border bg-status-at-risk-bg text-status-at-risk",
        critical:
          "border-status-critical-border bg-status-critical-bg text-status-critical",
        outline: "border-border-strong bg-transparent text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
