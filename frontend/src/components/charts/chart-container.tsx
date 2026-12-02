"use client";

import * as React from "react";
import { Table2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface ChartSeriesItem {
  key: string;
  label: string;
  lineStyle?: "solid" | "dashed" | "dotted";
  colorClassName: string;
}

export interface ChartContainerProps {
  title: string;
  description?: string;
  series?: ChartSeriesItem[];
  tableFallback?: React.ReactNode;
  showTableLabel?: string;
  hideTableLabel?: string;
  children: React.ReactNode;
  className?: string;
}

export function ChartContainer({
  title,
  description,
  series,
  tableFallback,
  showTableLabel = "View data table",
  hideTableLabel = "Hide data table",
  children,
  className,
}: ChartContainerProps) {
  const [showTable, setShowTable] = React.useState(false);

  return (
    <Card className={cn("flex flex-col", className)}>
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>{title}</CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {series && series.length > 0 ? (
            <ul className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              {series.map((item) => (
                <li key={item.key} className="flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-block h-0.5 w-4",
                      item.colorClassName,
                      item.lineStyle === "dashed" && "border-t-2 border-dashed bg-transparent",
                      item.lineStyle === "dotted" && "border-t-2 border-dotted bg-transparent",
                    )}
                  />
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {tableFallback ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowTable((prev) => !prev)}
              aria-expanded={showTable}
            >
              <Table2 className="size-3.5" aria-hidden="true" />
              <span>{showTable ? hideTableLabel : showTableLabel}</span>
            </Button>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div>{children}</div>
        {showTable && tableFallback ? (
          <div className="border-t border-border pt-3">{tableFallback}</div>
        ) : null}
      </CardContent>
    </Card>
  );
}
