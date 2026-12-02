"use client";

import * as React from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { parseAsStringEnum, useQueryState } from "nuqs";
import { useLocale } from "next-intl";
import { Flag, Diamond, Moon, Sun, CalendarOff } from "lucide-react";
import { toast } from "sonner";
import type {
  CalendarExceptionDto,
  ProjectDto,
  TaskDependencyDto,
  WbsTaskDto,
  WorkCalendarDto,
} from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { formatDate } from "@/lib/format";
import { calculateSchedule } from "../lib/cpm-mock";
import { shiftWorkingDays } from "../lib/work-calendar";
import { flattenVisibleTasks, rollUpSummaryMetrics } from "../lib/wbs-tree";
import { BdiText, EmptyState } from "@/components/data";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { GanttToolbar, type GanttZoom } from "./gantt-toolbar";
import { CriticalTaskInspector } from "./critical-task-inspector";

export interface GanttChartProps {
  project: ProjectDto;
  calendar: WorkCalendarDto;
  initialTasks: WbsTaskDto[];
  initialDependencies: TaskDependencyDto[];
}

const ZOOM_PX_PER_DAY: Record<GanttZoom, number> = {
  day: 32,
  week: 14,
  month: 6,
  quarter: 3,
};

const ROW_HEIGHT = 40;
const MS_PER_DAY = 86_400_000;

function isoToDayIndex(iso: string, originMs: number): number {
  const ms = Date.parse(`${iso.slice(0, 10)}T00:00:00Z`);
  return Math.round((ms - originMs) / MS_PER_DAY);
}

function dayIndexToIso(originMs: number, dayIndex: number): string {
  return new Date(originMs + dayIndex * MS_PER_DAY).toISOString().slice(0, 10);
}

/** Pure stress-fixture generator for 5,000-row virtualisation benchmarking. */
function buildStressTasks(baseTasks: WbsTaskDto[], projectId: string): WbsTaskDto[] {
  const synthetic: WbsTaskDto[] = [...baseTasks];
  const baseOriginMs = Date.parse("2026-09-01T00:00:00Z");
  const countNeeded = 5000 - baseTasks.length;
  for (let i = 0; i < countNeeded; i += 1) {
    const startOffset = (i % 120) * 2;
    const duration = 4 + (i % 10);
    const s = new Date(baseOriginMs + startOffset * MS_PER_DAY).toISOString().slice(0, 10);
    const f = new Date(baseOriginMs + (startOffset + duration) * MS_PER_DAY).toISOString().slice(0, 10);
    synthetic.push({
      id: `stress-${i}`,
      projectId,
      parentId: null,
      wbsCode: `99.${i + 1}`,
      nameEn: `Simulated Package Activity #${i + 1}`,
      nameAr: `نشاط محاكاة رقم ${i + 1}`,
      isSummary: false,
      isMilestone: i % 50 === 0,
      durationDays: i % 50 === 0 ? 0 : duration,
      earlyStart: s,
      earlyFinish: i % 50 === 0 ? s : f,
      baselineStart: s,
      baselineFinish: i % 50 === 0 ? s : f,
      totalFloatDays: i % 7 === 0 ? 0 : (i % 9) + 1,
      isCritical: i % 7 === 0,
      plannedPercent: 55,
      actualPercent: i % 7 === 0 ? 48 : 56,
      costCodeId: "cc-sim",
      plannedCost: 120_000,
      tradeNameEn: "Structural Crew",
      tradeNameAr: "طاقم إنشائي",
      rowVersion: 1,
    });
  }
  return synthetic;
}

function getExceptionKind(
  iso: string,
  weekendDays: readonly number[],
  exceptions: CalendarExceptionDto[],
): "weekend" | "holiday" | "ramadan" | "summer" | null {
  const exc = exceptions.find((e) => iso >= e.startDate && iso <= e.endDate);
  if (exc) {
    if (exc.kind === "ramadan") return "ramadan";
    if (exc.kind === "summer-ban") return "summer";
    return "holiday";
  }
  const day = new Date(`${iso}T00:00:00Z`).getUTCDay();
  if (weekendDays.includes(day)) return "weekend";
  return null;
}

export function GanttChart({
  project,
  calendar,
  initialTasks,
  initialDependencies,
}: GanttChartProps) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";

  const [zoom, setZoom] = useQueryState(
    "zoom",
    parseAsStringEnum<GanttZoom>(["day", "week", "month", "quarter"]).withDefault("week"),
  );

  const [tasks, setTasks] = React.useState<WbsTaskDto[]>(() =>
    rollUpSummaryMetrics(initialTasks),
  );
  const [dependencies] = React.useState<TaskDependencyDto[]>(initialDependencies);
  const [constraints, setConstraints] = React.useState<
    Record<string, { type: "SNET"; date: string }>
  >({});
  const [showBaseline, setShowBaseline] = React.useState(true);
  const [criticalOnly, setCriticalOnly] = React.useState(false);
  const [mirrorTimeline, setMirrorTimeline] = React.useState(false);
  const [stressMode, setStressMode] = React.useState(false);
  const [collapsedIds, setCollapsedIds] = React.useState<Set<string>>(() => new Set());
  const [selectedTaskId, setSelectedTaskId] = React.useState<string | null>(
    initialTasks.find((t) => t.isCritical)?.id ?? initialTasks[0]?.id ?? null,
  );
  const [inspectorOpen, setInspectorOpen] = React.useState(false);
  const [hasCycle, setHasCycle] = React.useState(false);
  const [dragPreview, setDragPreview] = React.useState<{
    taskId: string;
    deltaDays: number;
    pointerX: number;
  } | null>(null);

  const scrollParentRef = React.useRef<HTMLDivElement>(null);

  const effectiveTasks = React.useMemo(
    () => (stressMode ? buildStressTasks(tasks, project.id) : tasks),
    [stressMode, tasks, project.id],
  );

  const visibleRows = React.useMemo(() => {
    const flat = flattenVisibleTasks(effectiveTasks, collapsedIds);
    return criticalOnly ? flat.filter((r) => r.task.isCritical || r.task.isSummary) : flat;
  }, [effectiveTasks, collapsedIds, criticalOnly]);

  // eslint-disable-next-line react-hooks/incompatible-library
  const rowVirtualizer = useVirtualizer({
    count: visibleRows.length,
    getScrollElement: () => scrollParentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  });

  // Compute timeline bounds cleanly
  const { originMs, totalDays, projectFinishIso } = React.useMemo(() => {
    let minIso = project.startDate.slice(0, 10);
    let maxIso = project.targetFinishDate.slice(0, 10);
    for (const t of effectiveTasks) {
      if (t.earlyStart && t.earlyStart < minIso) minIso = t.earlyStart.slice(0, 10);
      if (t.baselineStart && t.baselineStart < minIso) minIso = t.baselineStart.slice(0, 10);
      if (t.earlyFinish && t.earlyFinish > maxIso) maxIso = t.earlyFinish.slice(0, 10);
      if (t.baselineFinish && t.baselineFinish > maxIso) maxIso = t.baselineFinish.slice(0, 10);
    }
    const minMs = Date.parse(`${minIso}T00:00:00Z`) - 7 * MS_PER_DAY;
    const maxMs = Date.parse(`${maxIso}T00:00:00Z`) + 21 * MS_PER_DAY;
    const days = Math.max(60, Math.ceil((maxMs - minMs) / MS_PER_DAY));
    return { originMs: minMs, totalDays: days, projectFinishIso: maxIso };
  }, [effectiveTasks, project.startDate, project.targetFinishDate]);

  const pxPerDay = ZOOM_PX_PER_DAY[zoom];
  const canvasWidth = totalDays * pxPerDay;

  const runCpmRecalculation = React.useCallback(
    (
      nextTasks: WbsTaskDto[],
      nextConstraints: Record<string, { type: "SNET"; date: string }> = constraints,
    ) => {
      const result = calculateSchedule({
        projectStart: project.startDate.slice(0, 10),
        calendar,
        tasks: nextTasks,
        dependencies,
        constraints: nextConstraints,
      });
      setHasCycle(result.hasCycle);
      if (result.hasCycle) {
        toast.error(
          isAr
            ? "تم اكتشاف حلقة اعتمادية في الجدول"
            : "Circular dependency detected during CPM calculation",
        );
        return;
      }
      setTasks(rollUpSummaryMetrics(result.updatedTasks));
    },
    [calendar, constraints, dependencies, isAr, project.startDate],
  );

  const handleNudgeTask = React.useCallback(
    (taskId: string, deltaDays: number) => {
      const target = tasks.find((t) => t.id === taskId);
      if (!target || target.isSummary) return;

      const shiftedStart = shiftWorkingDays(target.earlyStart, deltaDays, calendar);
      const nextConstraints = {
        ...constraints,
        [taskId]: { type: "SNET" as const, date: shiftedStart },
      };
      setConstraints(nextConstraints);
      runCpmRecalculation(tasks, nextConstraints);
      toast.success(
        isAr
          ? `تم تحديث جدولة المهمة (${deltaDays > 0 ? `+${deltaDays}` : deltaDays} يوم)`
          : `Rescheduled ${target.wbsCode} by ${deltaDays > 0 ? `+${deltaDays}` : deltaDays}d & ran CPM`,
      );
    },
    [calendar, constraints, isAr, runCpmRecalculation, tasks],
  );

  const handleApplyRecovery = React.useCallback(
    (taskId: string) => {
      const nextTasks = tasks.map((t) =>
        t.id === taskId && !t.isSummary && t.durationDays > 1
          ? { ...t, durationDays: t.durationDays - 1 }
          : t,
      );
      runCpmRecalculation(nextTasks);
      toast.success(
        isAr
          ? "تم تقليص مدة المهمة ومحاكاة المسار الحرج"
          : "Simulated -1d duration recovery & recalculated CPM",
      );
    },
    [isAr, runCpmRecalculation, tasks],
  );

  const selectedTask = React.useMemo(
    () => effectiveTasks.find((t) => t.id === selectedTaskId) ?? null,
    [effectiveTasks, selectedTaskId],
  );

  const criticalCount = React.useMemo(
    () => effectiveTasks.filter((t) => !t.isSummary && t.isCritical).length,
    [effectiveTasks],
  );

  // Build non-overlapping date scale ticks based on zoom tier
  const headerTicks = React.useMemo(() => {
    const stepDays = zoom === "day" ? 2 : zoom === "week" ? 7 : zoom === "month" ? 15 : 30;
    const ticks: Array<{ dayIdx: number; label: string }> = [];
    for (let d = 0; d < totalDays; d += stepDays) {
      const iso = dayIndexToIso(originMs, d);
      ticks.push({
        dayIdx: d,
        label: formatDate(iso, { locale, timeZone: project.timeZoneId }),
      });
    }
    return ticks;
  }, [locale, originMs, project.timeZoneId, totalDays, zoom]);

  // Precompute vertical shading bands for calendar exceptions & weekends (capped at visible range)
  const calendarBands = React.useMemo(() => {
    if (zoom === "quarter") return [];
    const bands: Array<{ dayIdx: number; widthDays: number; kind: "weekend" | "holiday" | "ramadan" | "summer" }> = [];
    for (let d = 0; d < totalDays; d += 1) {
      const iso = dayIndexToIso(originMs, d);
      const kind = getExceptionKind(iso, calendar.weekendDays, calendar.exceptions);
      if (!kind) continue;
      if (zoom === "month" && kind === "weekend") continue;
      const last = bands[bands.length - 1];
      if (last && last.kind === kind && last.dayIdx + last.widthDays === d) {
        last.widthDays += 1;
      } else {
        bands.push({ dayIdx: d, widthDays: 1, kind });
      }
    }
    return bands;
  }, [calendar.exceptions, calendar.weekendDays, originMs, totalDays, zoom]);

  // Row index map for SVG dependency lines
  const rowIndexById = React.useMemo(() => {
    const map = new Map<string, number>();
    visibleRows.forEach((r, idx) => map.set(r.task.id, idx));
    return map;
  }, [visibleRows]);

  const todayIso = "2026-12-02";
  const todayDayIdx = isoToDayIndex(todayIso, originMs);

  const toggleCollapse = (id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (initialTasks.length === 0) {
    return (
      <EmptyState
        title={isAr ? "لا توجد مهام مجدولة" : "No WBS tasks scheduled"}
        description={
          isAr
            ? "أضف مهامًا من شبكة التخطيط لعرض مخطط جانت والمسار الحرج."
            : "Add activities in the Plan Grid to generate the Gantt chart and critical path."
        }
      />
    );
  }

  const virtualItems = rowVirtualizer.getVirtualItems();
  const totalHeight = rowVirtualizer.getTotalSize();

  return (
    <div className="flex flex-col rounded-sm border border-border bg-card">
      <GanttToolbar
        zoom={zoom}
        onZoomChange={(next) => {
          void setZoom(next);
        }}
        showBaseline={showBaseline}
        onToggleBaseline={() => setShowBaseline((prev) => !prev)}
        criticalOnly={criticalOnly}
        onToggleCriticalOnly={() => setCriticalOnly((prev) => !prev)}
        mirrorTimeline={mirrorTimeline}
        onToggleMirrorTimeline={() => setMirrorTimeline((prev) => !prev)}
        stressMode={stressMode}
        onToggleStressMode={() => setStressMode((prev) => !prev)}
        inspectorOpen={inspectorOpen}
        onToggleInspector={() => setInspectorOpen((prev) => !prev)}
        onRecalculateCpm={() => {
          runCpmRecalculation(tasks);
          toast.success(isAr ? "تم إعادة حساب المسار الحرج" : "CPM schedule recalculated");
        }}
        onExportGantt={() =>
          toast.info(
            isAr
              ? "سيتم تصدير ملف PDF / XER عند ربط الخادم"
              : "Gantt PDF / P6 XER export will stream from the .NET Reporting engine",
          )
        }
        criticalCount={criticalCount}
        projectFinish={formatDate(projectFinishIso, {
          locale,
          timeZone: project.timeZoneId,
        })}
        hasCycle={hasCycle}
        isAr={isAr}
      />

      {/* Calendar exception legend strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/20 px-3 py-1.5 text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-4 rounded-xs bg-status-critical" aria-hidden="true" />
            <span>{isAr ? "مسار حرج (Float ≤ 0)" : "Critical Path (Float ≤ 0)"}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-4 rounded-xs bg-primary" aria-hidden="true" />
            <span>{isAr ? "غير حرج" : "Non-Critical"}</span>
          </span>
          {showBaseline ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-1.5 w-4 rounded-xs bg-muted-foreground/50" aria-hidden="true" />
              <span>{isAr ? "خط الأساس المعتمد" : "Baseline"}</span>
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1">
            <Moon className="size-3 text-accent-indicator" aria-hidden="true" />
            <span>{isAr ? "رمضان (0.75x)" : "Ramadan (0.75x)"}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Sun className="size-3 text-accent-indicator" aria-hidden="true" />
            <span>{isAr ? "حظر منتصف الصيف" : "Summer Midday Ban"}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <CalendarOff className="size-3" aria-hidden="true" />
            <span>
              {isAr
                ? `عطلة نهاية الأسبوع: ${calendar.nameAr}`
                : `Weekends & Holidays: ${calendar.nameEn}`}
            </span>
          </span>
        </div>
        <span className="tabular-nums">
          {visibleRows.length.toLocaleString()} {isAr ? "صف مرئي" : "visible rows"}
        </span>
      </div>

      {/* Synchronised Split Pane with Single Scroll Container */}
      <div
        ref={scrollParentRef}
        className="relative h-[540px] overflow-auto"
        onKeyDown={(e) => {
          if (!selectedTaskId) return;
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            handleNudgeTask(selectedTaskId, mirrorTimeline ? 1 : -1);
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            handleNudgeTask(selectedTaskId, mirrorTimeline ? -1 : 1);
          }
        }}
      >
        <div className="flex min-w-max">
          {/* Left/Inline-Start Sticky WBS Pane */}
          <div className="sticky start-0 z-10 w-[330px] shrink-0 border-e border-border bg-card">
            <div className="sticky top-0 z-20 flex h-10 items-center justify-between border-b border-border bg-muted/60 px-3 text-xs font-semibold text-muted-foreground">
              <span>{isAr ? "هيكل تجزئة العمل (WBS)" : "WBS Activity"}</span>
              <span className="tabular-nums">{isAr ? "المدة / الفائض" : "Dur / Float"}</span>
            </div>
            <div className="relative" style={{ height: totalHeight }}>
              {virtualItems.map((vRow) => {
                const flatRow = visibleRows[vRow.index];
                if (!flatRow) return null;
                const { task, depth, hasChildren } = flatRow;
                const selected = task.id === selectedTaskId;
                return (
                  <div
                    key={task.id}
                    role="row"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedTaskId(task.id);
                    }}
                    onDoubleClick={() => {
                      setSelectedTaskId(task.id);
                      setInspectorOpen(true);
                    }}
                    className={cn(
                      "absolute inset-x-0 flex h-10 cursor-pointer items-center justify-between gap-2 border-b border-border/60 px-3 text-xs transition-colors hover:bg-muted/40 focus-visible:bg-muted/60 focus-visible:outline-2 focus-visible:outline-ring",
                      selected && "bg-primary/10",
                      task.isSummary && "bg-muted/30 font-semibold",
                    )}
                    style={{
                      transform: `translateY(${vRow.start}px)`,
                      paddingInlineStart: `${10 + depth * 14}px`,
                    }}
                  >
                    <div className="flex min-w-0 items-center gap-1.5">
                      {hasChildren ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCollapse(task.id);
                          }}
                          className="rounded-xs p-0.5 text-muted-foreground hover:bg-muted"
                          aria-label={isAr ? "طي/توسيع" : "Toggle summary group"}
                        >
                          {collapsedIds.has(task.id) ? "+" : "−"}
                        </button>
                      ) : task.isCritical ? (
                        <Flag
                          className="size-3.5 shrink-0 text-status-critical"
                          aria-label={isAr ? "مهمة حرجة" : "Critical activity"}
                        />
                      ) : null}
                      <span className="shrink-0 font-mono text-muted-foreground">
                        <BdiText>{task.wbsCode}</BdiText>
                      </span>
                      <span className="truncate text-foreground">
                        {isAr ? task.nameAr : task.nameEn}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5 tabular-nums">
                      <Badge variant="muted">
                        {task.isMilestone ? "0d" : `${task.durationDays}d`}
                      </Badge>
                      <span
                        className={cn(
                          "w-8 text-end",
                          task.isCritical
                            ? "font-semibold text-status-critical"
                            : "text-muted-foreground",
                        )}
                      >
                        {task.totalFloatDays}d
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Timeline Canvas (LTR by default per DESIGN/regional rule; optional Mirror toggle) */}
          <div
            dir={mirrorTimeline ? "rtl" : "ltr"}
            className="relative shrink-0 bg-background"
            style={{ width: canvasWidth }}
          >
            {/* Non-overlapping Sticky Scale Header */}
            <div className="sticky top-0 z-10 h-10 border-b border-border bg-muted/50">
              {headerTicks.map((tick) => (
                <div
                  key={tick.dayIdx}
                  className="absolute top-0 flex h-full items-center border-s border-border/70 px-1.5 text-xs font-medium text-muted-foreground tabular-nums"
                  style={{ insetInlineStart: tick.dayIdx * pxPerDay }}
                >
                  <span className="whitespace-nowrap">{tick.label}</span>
                </div>
              ))}
            </div>

            {/* Canvas Body */}
            <div className="relative" style={{ height: totalHeight }}>
              {/* Calendar exception & weekend vertical shading bands */}
              {calendarBands.map((band, idx) => (
                <div
                  key={`${band.dayIdx}-${idx}`}
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute top-0 bottom-0",
                    band.kind === "weekend" && "bg-muted/35",
                    band.kind === "holiday" && "bg-status-critical/10",
                    band.kind === "ramadan" && "bg-accent-indicator/10",
                    band.kind === "summer" && "bg-primary/10",
                  )}
                  style={{
                    insetInlineStart: band.dayIdx * pxPerDay,
                    width: Math.max(2, band.widthDays * pxPerDay),
                  }}
                />
              ))}

              {/* Today Reference Line */}
              {todayDayIdx >= 0 && todayDayIdx <= totalDays ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 z-10 w-0.5 bg-accent-indicator"
                  style={{ insetInlineStart: todayDayIdx * pxPerDay }}
                >
                  <span className="inline-block rounded-xs bg-accent-indicator px-1 py-0.5 text-xs font-bold text-foreground">
                    {isAr ? "اليوم" : "Today"}
                  </span>
                </div>
              ) : null}

              {/* SVG Dependency Arrows (visible non-stress mode for crisp orthogonal paths) */}
              {!stressMode ? (
                <svg
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  <defs>
                    <marker
                      id="gantt-arrow"
                      viewBox="0 0 8 8"
                      refX="6"
                      refY="4"
                      markerWidth="5"
                      markerHeight="5"
                      orient="auto"
                    >
                      <path d="M 0 0 L 8 4 L 0 8 z" className="fill-muted-foreground" />
                    </marker>
                    <marker
                      id="gantt-arrow-critical"
                      viewBox="0 0 8 8"
                      refX="6"
                      refY="4"
                      markerWidth="5"
                      markerHeight="5"
                      orient="auto"
                    >
                      <path d="M 0 0 L 8 4 L 0 8 z" className="fill-status-critical" />
                    </marker>
                  </defs>
                  {dependencies.map((dep) => {
                    const predIdx = rowIndexById.get(dep.predecessorId);
                    const succIdx = rowIndexById.get(dep.successorId);
                    if (predIdx === undefined || succIdx === undefined) return null;
                    const predRow = visibleRows[predIdx];
                    const succRow = visibleRows[succIdx];
                    if (!predRow || !succRow) return null;
                    const pred = predRow.task;
                    const succ = succRow.task;
                    const x1 =
                      (dep.type === "SS" || dep.type === "SF"
                        ? isoToDayIndex(pred.earlyStart, originMs)
                        : isoToDayIndex(pred.earlyFinish, originMs) + 1) * pxPerDay;
                    const y1 = predIdx * ROW_HEIGHT + ROW_HEIGHT / 2;
                    const x2 =
                      (dep.type === "FF" || dep.type === "SF"
                        ? isoToDayIndex(succ.earlyFinish, originMs) + 1
                        : isoToDayIndex(succ.earlyStart, originMs)) * pxPerDay;
                    const y2 = succIdx * ROW_HEIGHT + ROW_HEIGHT / 2;
                    const midX = x1 + (x2 >= x1 ? 10 : -10);
                    const isCritLink = pred.isCritical && succ.isCritical;
                    return (
                      <path
                        key={dep.id}
                        d={`M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`}
                        fill="none"
                        strokeWidth={isCritLink ? 1.75 : 1.2}
                        className={
                          isCritLink ? "stroke-status-critical" : "stroke-muted-foreground/70"
                        }
                        markerEnd={
                          isCritLink ? "url(#gantt-arrow-critical)" : "url(#gantt-arrow)"
                        }
                      />
                    );
                  })}
                </svg>
              ) : null}

              {/* Virtualised Task Bars */}
              {virtualItems.map((vRow) => {
                const flatRow = visibleRows[vRow.index];
                if (!flatRow) return null;
                const { task } = flatRow;
                const startIdx = isoToDayIndex(task.earlyStart, originMs);
                const finishIdx = isoToDayIndex(task.earlyFinish, originMs);
                const durationSpanDays = Math.max(1, finishIdx - startIdx + 1);
                const isDragging = dragPreview !== null && dragPreview.taskId === task.id;
                const dragDelta = isDragging && dragPreview ? dragPreview.deltaDays : 0;
                const barStartPx = (startIdx + dragDelta) * pxPerDay;
                const barWidthPx = Math.max(12, durationSpanDays * pxPerDay);

                const baseStartIdx = isoToDayIndex(task.baselineStart, originMs);
                const baseFinishIdx = isoToDayIndex(task.baselineFinish, originMs);
                const baseWidthPx = Math.max(
                  10,
                  (baseFinishIdx - baseStartIdx + 1) * pxPerDay,
                );

                const floatTailPx =
                  !task.isSummary && task.totalFloatDays > 0
                    ? task.totalFloatDays * pxPerDay
                    : 0;

                return (
                  <div
                    key={task.id}
                    className="absolute inset-x-0 flex h-10 items-center border-b border-border/50"
                    style={{ transform: `translateY(${vRow.start}px)` }}
                  >
                    {/* Baseline Ghost Bar underneath */}
                    {showBaseline ? (
                      <div
                        aria-hidden="true"
                        className="absolute bottom-1 h-1.5 rounded-xs bg-muted-foreground/40"
                        style={{
                          insetInlineStart: baseStartIdx * pxPerDay,
                          width: baseWidthPx,
                        }}
                      />
                    ) : null}

                    {/* Total Float Tail */}
                    {floatTailPx > 0 ? (
                      <div
                        aria-hidden="true"
                        className="absolute top-1/2 h-0.5 -translate-y-1/2 border-t border-dashed border-muted-foreground"
                        style={{
                          insetInlineStart: barStartPx + barWidthPx,
                          width: floatTailPx,
                        }}
                      />
                    ) : null}

                    {/* Bar / Milestone */}
                    {task.isMilestone ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTaskId(task.id);
                          setInspectorOpen(true);
                        }}
                        className="absolute top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded-xs bg-accent-indicator text-foreground shadow-xs"
                        style={{ insetInlineStart: barStartPx - 10 }}
                        aria-label={`${isAr ? task.nameAr : task.nameEn} (${task.earlyStart})`}
                      >
                        <Diamond className="size-3.5 fill-current" aria-hidden="true" />
                      </button>
                    ) : (
                      <div
                        role="button"
                        tabIndex={0}
                        onPointerDown={(e) => {
                          if (task.isSummary) return;
                          const originX = e.clientX;
                          setSelectedTaskId(task.id);

                          const handleMove = (mv: PointerEvent) => {
                            const dx = mirrorTimeline ? originX - mv.clientX : mv.clientX - originX;
                            const deltaDays = Math.round(dx / pxPerDay);
                            setDragPreview({
                              taskId: task.id,
                              deltaDays,
                              pointerX: mv.clientX,
                            });
                          };

                          const handleUp = (up: PointerEvent) => {
                            window.removeEventListener("pointermove", handleMove);
                            window.removeEventListener("pointerup", handleUp);
                            const dx = mirrorTimeline ? originX - up.clientX : up.clientX - originX;
                            const deltaDays = Math.round(dx / pxPerDay);
                            setDragPreview(null);
                            if (deltaDays !== 0) {
                              handleNudgeTask(task.id, deltaDays);
                            } else {
                              setInspectorOpen(true);
                            }
                          };

                          window.addEventListener("pointermove", handleMove);
                          window.addEventListener("pointerup", handleUp);
                        }}
                        className={cn(
                          "group absolute top-2 flex h-5 cursor-grab items-center overflow-hidden rounded-xs border text-xs select-none active:cursor-grabbing",
                          task.isSummary
                            ? "h-3 border-foreground/70 bg-foreground/80 text-background"
                            : task.isCritical
                              ? "border-status-critical bg-status-critical/20 text-foreground"
                              : "border-primary bg-primary/20 text-foreground",
                          dragPreview?.taskId === task.id && "ring-2 ring-accent-indicator",
                        )}
                        style={{
                          insetInlineStart: barStartPx,
                          width: barWidthPx,
                        }}
                      >
                        {/* Actual Progress Fill + Signature Planned Tick */}
                        {!task.isSummary ? (
                          <>
                            <div
                              aria-hidden="true"
                              className={cn(
                                "h-full transition-all",
                                task.isCritical ? "bg-status-critical" : "bg-primary",
                              )}
                              style={{ width: `${Math.min(100, Math.max(0, task.actualPercent))}%` }}
                            />
                            <div
                              aria-hidden="true"
                              className="absolute top-0 bottom-0 w-0.5 bg-foreground"
                              style={{
                                insetInlineStart: `${Math.min(100, Math.max(0, task.plannedPercent))}%`,
                              }}
                            />
                          </>
                        ) : null}

                        {/* Bar label positioned just past bar end for readability */}
                        <span className="pointer-events-none relative z-10 px-1.5 text-xs font-medium whitespace-nowrap">
                          {barWidthPx > 72 ? `${task.actualPercent}%` : ""}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Live drag slippage tooltip */}
      {dragPreview && dragPreview.deltaDays !== 0 ? (
        <div
          role="status"
          className="border-t border-border bg-accent-indicator/15 px-3 py-1.5 text-xs font-medium text-foreground"
        >
          {isAr
            ? `معاينة التحريك: ${dragPreview.deltaDays > 0 ? `+${dragPreview.deltaDays}` : dragPreview.deltaDays} يوم — سيتم إعادة حساب المسار الحرج عند الإفلات`
            : `Drag Preview: ${dragPreview.deltaDays > 0 ? `+${dragPreview.deltaDays}` : dragPreview.deltaDays}d shift — release to recalculate CPM`}
        </div>
      ) : null}

      <CriticalTaskInspector
        open={inspectorOpen}
        onOpenChange={setInspectorOpen}
        task={selectedTask}
        allTasks={effectiveTasks}
        dependencies={dependencies}
        currencyCode={project.currencyCode}
        timeZoneId={project.timeZoneId}
        locale={locale}
        onNudgeTask={handleNudgeTask}
        onApplyRecovery={handleApplyRecovery}
      />
    </div>
  );
}
