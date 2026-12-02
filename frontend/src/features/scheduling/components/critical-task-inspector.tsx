"use client";

import * as React from "react";
import {
  AlertTriangle,
  Bot,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Flag,
  HardHat,
  Link2,
  Sparkles,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { TaskDependencyDto, WbsTaskDto } from "@/lib/api/contracts";
import type { CurrencyCode } from "@/lib/format";
import { formatDate, formatMoney } from "@/lib/format";
import { BdiText, PlannedProgressBar, StatusChip } from "@/components/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export interface CriticalTaskInspectorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: WbsTaskDto | null;
  allTasks: WbsTaskDto[];
  dependencies: TaskDependencyDto[];
  currencyCode: CurrencyCode;
  timeZoneId: string;
  locale: Locale;
  onNudgeTask: (taskId: string, deltaDays: number) => void;
  onApplyRecovery: (taskId: string) => void;
}

export function CriticalTaskInspector({
  open,
  onOpenChange,
  task,
  allTasks,
  dependencies,
  currencyCode,
  timeZoneId,
  locale,
  onNudgeTask,
  onApplyRecovery,
}: CriticalTaskInspectorProps) {
  const isAr = locale === "ar";
  const taskMap = React.useMemo(
    () => new Map(allTasks.map((t) => [t.id, t])),
    [allTasks],
  );

  if (!task) {
    return null;
  }

  const predecessors = dependencies.filter((d) => d.successorId === task.id);
  const successors = dependencies.filter((d) => d.predecessorId === task.id);

  const baselineFinishMs = Date.parse(task.baselineFinish);
  const earlyFinishMs = Date.parse(task.earlyFinish);
  const varianceDays = Math.round((earlyFinishMs - baselineFinishMs) / 86_400_000);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="end" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader className="border-b border-border pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="muted" className="font-mono">
              <BdiText>{task.wbsCode}</BdiText>
            </Badge>
            <StatusChip
              status={
                task.isCritical
                  ? "critical"
                  : varianceDays > 0
                    ? "at-risk"
                    : "on-track"
              }
              label={
                task.isCritical
                  ? isAr
                    ? "مسار حرج"
                    : "Critical Path"
                  : varianceDays > 0
                    ? isAr
                      ? "انزلاق متوقع"
                      : "Slipping"
                    : isAr
                      ? "على المسار"
                      : "On Track"
              }
            />
          </div>
          <SheetTitle className="text-base">
            {isAr ? task.nameAr : task.nameEn}
          </SheetTitle>
          <SheetDescription>
            {isAr
              ? "تحليل المسار الحرج وتفاصيل المقاول الفرعي والبنود المالية"
              : "Critical path inspection, crew allocation, and linked BOQ cost package"}
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-4 p-4">
          {varianceDays > 0 ? (
            <div
              role="status"
              className="flex items-start gap-2 rounded-sm border border-status-critical/40 bg-status-critical/10 p-2.5 text-xs text-foreground"
            >
              <AlertTriangle
                className="mt-0.5 size-4 shrink-0 text-status-critical"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">
                  {isAr
                    ? `تأخر ${varianceDays} يوم عن خط الأساس`
                    : `Slipping +${varianceDays}d vs Baseline`}
                </p>
                <p className="text-muted-foreground">
                  {isAr
                    ? "أي تأخير إضافي سيؤثر مباشرة على موعد تسليم المشروع."
                    : "Zero total float available; further slippage impacts milestone delivery."}
                </p>
              </div>
            </div>
          ) : null}

          {/* Nudge keyboard / accessible controls */}
          {!task.isSummary ? (
            <div className="flex items-center justify-between gap-2 rounded-sm border border-border bg-muted/30 p-2.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                <CalendarClock className="size-4 text-primary" aria-hidden="true" />
                <span>{isAr ? "تعديل الجدول السريع" : "Reschedule Task"}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => onNudgeTask(task.id, -1)}
                  aria-label={isAr ? "تقديم يوم واحد" : "Move task 1 working day earlier"}
                >
                  <ChevronLeft className="size-3.5" aria-hidden="true" />
                  <span>-1d</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => onNudgeTask(task.id, 1)}
                  aria-label={isAr ? "تأخير يوم واحد" : "Move task 1 working day later"}
                >
                  <span>+1d</span>
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ) : null}

          {/* Schedule & Float Metrics */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-sm border border-border p-2.5">
              <p className="text-muted-foreground">{isAr ? "البداية المبكرة" : "Early Start"}</p>
              <p className="mt-0.5 font-semibold tabular-nums">
                <BdiText>
                  {formatDate(task.earlyStart, { locale, timeZone: timeZoneId })}
                </BdiText>
              </p>
            </div>
            <div className="rounded-sm border border-border p-2.5">
              <p className="text-muted-foreground">{isAr ? "النهاية المبكرة" : "Early Finish"}</p>
              <p className="mt-0.5 font-semibold tabular-nums">
                <BdiText>
                  {formatDate(task.earlyFinish, { locale, timeZone: timeZoneId })}
                </BdiText>
              </p>
            </div>
            <div className="rounded-sm border border-border p-2.5">
              <p className="text-muted-foreground">{isAr ? "نهاية خط الأساس" : "Baseline Finish"}</p>
              <p className="mt-0.5 font-semibold tabular-nums">
                <BdiText>
                  {formatDate(task.baselineFinish, { locale, timeZone: timeZoneId })}
                </BdiText>
              </p>
            </div>
            <div className="rounded-sm border border-border p-2.5">
              <p className="text-muted-foreground">{isAr ? "الفائض الكلي" : "Total Float"}</p>
              <p className="mt-0.5 flex items-center gap-1 font-semibold tabular-nums">
                <Flag
                  className={
                    task.isCritical
                      ? "size-3.5 text-status-critical"
                      : "size-3.5 text-status-on-track"
                  }
                  aria-hidden="true"
                />
                <span>
                  {task.totalFloatDays} {isAr ? "يوم عمل" : "working days"}
                </span>
              </p>
            </div>
          </div>

          {/* Planned vs Actual Bar */}
          <div className="rounded-sm border border-border p-3">
            <PlannedProgressBar
              actualPct={task.actualPercent}
              plannedPct={task.plannedPercent}
              plannedLabel={isAr ? "المخطط" : "Planned"}
              actualLabel={isAr ? "الفعلي" : "Actual"}
            />
          </div>

          <Separator />

          {/* Subcontractor Deployment & BOQ */}
          <div className="flex flex-col gap-2 text-xs">
            <h4 className="flex items-center gap-1.5 font-semibold text-foreground">
              <HardHat className="size-4 text-primary" aria-hidden="true" />
              <span>
                {isAr
                  ? "الطاقم المخصص وبند التكلفة"
                  : "Subcontractor Deployment & Linked BOQ"}
              </span>
            </h4>
            <div className="rounded-sm border border-border bg-muted/20 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">{isAr ? "الحرفة" : "Trade"}</span>
                <span className="font-medium text-foreground">
                  {isAr ? task.tradeNameAr : task.tradeNameEn}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span className="text-muted-foreground">{isAr ? "كود التكلفة" : "Cost Code"}</span>
                <Badge variant="muted" className="font-mono">
                  <BdiText>{task.costCodeId}</BdiText>
                </Badge>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span className="text-muted-foreground">{isAr ? "الميزانية المخططة" : "Planned Cost"}</span>
                <span className="font-semibold tabular-nums">
                  <BdiText>
                    {formatMoney(task.plannedCost, currencyCode, { locale })}
                  </BdiText>
                </span>
              </div>
            </div>
          </div>

          {/* Dependencies */}
          <div className="flex flex-col gap-2 text-xs">
            <h4 className="flex items-center gap-1.5 font-semibold text-foreground">
              <Link2 className="size-4 text-primary" aria-hidden="true" />
              <span>{isAr ? "الاعتماديات المنطقية" : "Schedule Dependencies"}</span>
            </h4>
            <div className="flex flex-col gap-1.5">
              {predecessors.length === 0 && successors.length === 0 ? (
                <p className="text-muted-foreground">
                  {isAr ? "لا توجد اعتماديات مرتبطة" : "No direct task links"}
                </p>
              ) : null}
              {predecessors.map((dep) => {
                const pred = taskMap.get(dep.predecessorId);
                return (
                  <div
                    key={dep.id}
                    className="flex items-center justify-between gap-2 rounded-sm border border-border px-2.5 py-1.5"
                  >
                    <span className="truncate text-foreground">
                      {isAr ? "يسبقه:" : "Pred:"}{" "}
                      <BdiText>{pred?.wbsCode ?? dep.predecessorId}</BdiText> —{" "}
                      {pred ? (isAr ? pred.nameAr : pred.nameEn) : ""}
                    </span>
                    <Badge variant="muted" className="shrink-0 font-mono">
                      {dep.type}
                      {dep.lagDays !== 0
                        ? ` ${dep.lagDays > 0 ? `+${dep.lagDays}` : dep.lagDays}d`
                        : ""}
                    </Badge>
                  </div>
                );
              })}
              {successors.map((dep) => {
                const succ = taskMap.get(dep.successorId);
                return (
                  <div
                    key={dep.id}
                    className="flex items-center justify-between gap-2 rounded-sm border border-border px-2.5 py-1.5"
                  >
                    <span className="truncate text-foreground">
                      {isAr ? "يليه:" : "Succ:"}{" "}
                      <BdiText>{succ?.wbsCode ?? dep.successorId}</BdiText> —{" "}
                      {succ ? (isAr ? succ.nameAr : succ.nameEn) : ""}
                    </span>
                    <Badge variant="muted" className="shrink-0 font-mono">
                      {dep.type}
                      {dep.lagDays !== 0
                        ? ` ${dep.lagDays > 0 ? `+${dep.lagDays}` : dep.lagDays}d`
                        : ""}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </div>

          <Separator />

          {/* AI CPM Optimization Suggestion (Clearly Badged Advisory) */}
          <div className="rounded-sm border border-primary/30 bg-primary/5 p-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
                <Bot className="size-4" aria-hidden="true" />
                <span>{isAr ? "توصية الذكاء الاصطناعي" : "AI CPM Optimization"}</span>
              </span>
              <Badge variant="muted">{isAr ? "استشاري" : "Advisory"}</Badge>
            </div>
            <p className="mt-1.5 text-muted-foreground">
              {isAr
                ? "يمكن تقليص التأخير بمقدار يوم عمل واحد عبر تنفيذ تداخل سريع (Fast-Track) بمقدار يوم مع المهمة اللاحقة."
                : "Fast-tracking 1 working day via parallel shift overlap can recover schedule float without exceeding daily WorkCalendar capacity."}
            </p>
            {!task.isSummary && task.durationDays > 2 ? (
              <Button
                type="button"
                size="sm"
                className="mt-2.5 w-full"
                onClick={() => onApplyRecovery(task.id)}
              >
                <Sparkles className="size-3.5" aria-hidden="true" />
                <span>
                  {isAr
                    ? "تطبيق محاكاة التداخل (-1 يوم)"
                    : "Simulate 1-Day Recovery (-1d duration)"}
                </span>
              </Button>
            ) : null}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
