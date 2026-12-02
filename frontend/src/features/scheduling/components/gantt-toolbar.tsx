"use client";

import * as React from "react";
import {
  Activity,
  Download,
  Flag,
  Layers,
  PanelRightOpen,
  RefreshCw,
  ArrowLeftRight,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type GanttZoom = "day" | "week" | "month" | "quarter";

export interface GanttToolbarProps {
  zoom: GanttZoom;
  onZoomChange: (zoom: GanttZoom) => void;
  showBaseline: boolean;
  onToggleBaseline: () => void;
  criticalOnly: boolean;
  onToggleCriticalOnly: () => void;
  mirrorTimeline: boolean;
  onToggleMirrorTimeline: () => void;
  stressMode: boolean;
  onToggleStressMode: () => void;
  inspectorOpen: boolean;
  onToggleInspector: () => void;
  onRecalculateCpm: () => void;
  onExportGantt: () => void;
  criticalCount: number;
  projectFinish: string;
  hasCycle: boolean;
  isAr: boolean;
}

const ZOOM_OPTIONS: Array<{ id: GanttZoom; en: string; ar: string }> = [
  { id: "day", en: "DAY", ar: "يوم" },
  { id: "week", en: "WEEK", ar: "أسبوع" },
  { id: "month", en: "MONTH", ar: "شهر" },
  { id: "quarter", en: "QUARTER", ar: "ربع سنة" },
];

export function GanttToolbar({
  zoom,
  onZoomChange,
  showBaseline,
  onToggleBaseline,
  criticalOnly,
  onToggleCriticalOnly,
  mirrorTimeline,
  onToggleMirrorTimeline,
  stressMode,
  onToggleStressMode,
  inspectorOpen,
  onToggleInspector,
  onRecalculateCpm,
  onExportGantt,
  criticalCount,
  projectFinish,
  hasCycle,
  isAr,
}: GanttToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label={isAr ? "أدوات مخطط جانت" : "Gantt schedule controls"}
      className="sticky top-0 z-20 flex min-h-11 flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-3 py-1.5"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <div
          className="inline-flex items-center rounded-sm border border-border bg-muted/40 p-0.5"
          role="group"
          aria-label={isAr ? "مقياس الزمن" : "Timeline zoom"}
        >
          {ZOOM_OPTIONS.map((opt) => {
            const active = zoom === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onZoomChange(opt.id)}
                aria-pressed={active}
                className={cn(
                  "rounded-xs px-2 py-1 text-xs font-semibold transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {isAr ? opt.ar : opt.en}
              </button>
            );
          })}
        </div>

        <Button
          type="button"
          size="sm"
          variant={showBaseline ? "secondary" : "outline"}
          onClick={onToggleBaseline}
          aria-pressed={showBaseline}
        >
          <Layers className="size-3.5" aria-hidden="true" />
          <span>{isAr ? "خط الأساس v2.1" : "Baseline v2.1"}</span>
        </Button>

        <Button
          type="button"
          size="sm"
          variant={criticalOnly ? "destructive" : "outline"}
          onClick={onToggleCriticalOnly}
          aria-pressed={criticalOnly}
        >
          <Flag className="size-3.5" aria-hidden="true" />
          <span>
            {isAr ? `الحرج فقط (${criticalCount})` : `Critical (${criticalCount})`}
          </span>
        </Button>

        <Button
          type="button"
          size="sm"
          variant={mirrorTimeline ? "secondary" : "outline"}
          onClick={onToggleMirrorTimeline}
          aria-pressed={mirrorTimeline}
          title={
            isAr
              ? "يعرض المحور الزمني من اليمين لليسار عند التفعيل"
              : "Time axis stays LTR by default; toggle to mirror"
          }
        >
          <ArrowLeftRight className="size-3.5" aria-hidden="true" />
          <span>{isAr ? "عكس المحور" : "Mirror Axis"}</span>
        </Button>

        <Button
          type="button"
          size="sm"
          variant={stressMode ? "secondary" : "outline"}
          onClick={onToggleStressMode}
          aria-pressed={stressMode}
        >
          <Zap className="size-3.5" aria-hidden="true" />
          <span>{isAr ? "محاكاة 5,000 مهمة" : "5k Tasks Stress"}</span>
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant={hasCycle ? "critical" : "muted"} className="tabular-nums">
          <Activity className="size-3" aria-hidden="true" />
          <span>
            {hasCycle
              ? isAr
                ? "تم كشف حلقة اعتمادية"
                : "Cycle Detected"
              : `${isAr ? "نهاية المشروع:" : "Finish:"} ${projectFinish}`}
          </span>
        </Badge>

        <Button type="button" size="sm" variant="outline" onClick={onRecalculateCpm}>
          <RefreshCw className="size-3.5" aria-hidden="true" />
          <span>{isAr ? "إعادة حساب CPM" : "Recalculate CPM"}</span>
        </Button>

        <Button type="button" size="sm" variant="outline" onClick={onExportGantt}>
          <Download className="size-3.5" aria-hidden="true" />
          <span>{isAr ? "تصدير" : "Export"}</span>
        </Button>

        <Button
          type="button"
          size="sm"
          variant={inspectorOpen ? "default" : "outline"}
          onClick={onToggleInspector}
          aria-expanded={inspectorOpen}
        >
          <PanelRightOpen className="size-3.5" aria-hidden="true" />
          <span>{isAr ? "فحص المهمة" : "Inspect"}</span>
        </Button>
      </div>
    </div>
  );
}
