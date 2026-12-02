"use client";

import dynamic from "next/dynamic";
import { LoadingSkeleton } from "@/components/data";
import type { GanttChartProps } from "./gantt-chart";

const DynamicGanttChart = dynamic<GanttChartProps>(
  () => import("./gantt-chart").then((mod) => mod.GanttChart),
  {
    ssr: false,
    loading: () => <LoadingSkeleton rows={10} />,
  },
);

export function GanttChartDynamic(props: GanttChartProps) {
  return <DynamicGanttChart {...props} />;
}
