import * as React from "react";
import { cn } from "@/lib/utils";

export function BdiText({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <bdi className={cn("tabular-nums", className)}>{children}</bdi>;
}
