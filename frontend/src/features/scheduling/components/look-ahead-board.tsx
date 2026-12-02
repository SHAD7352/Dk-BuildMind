"use client";

import * as React from "react";
import { useLocale } from "next-intl";
import {
  CheckCircle2,
  FileCheck2,
  HardHat,
  Package,
  ShieldAlert,
} from "lucide-react";
import type { ProjectDto, WbsTaskDto } from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { formatDate } from "@/lib/format";
import { BdiText, StatusChip } from "@/components/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type ConstraintType = "material" | "drawings" | "permits" | "crew";

export interface LookAheadBoardProps {
  project: ProjectDto;
  tasks: WbsTaskDto[];
}

export function LookAheadBoard({ project, tasks }: LookAheadBoardProps) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const [horizonWeeks, setHorizonWeeks] = React.useState<2 | 3 | 4 | 6>(3);

  const leafTasks = React.useMemo(
    () => tasks.filter((t) => !t.isSummary),
    [tasks],
  );

  // Local interactive constraint clearance state per task
  const [constraintsByTask, setConstraintsByTask] = React.useState<
    Record<string, Record<ConstraintType, boolean>>
  >(() => {
    const map: Record<string, Record<ConstraintType, boolean>> = {};
    leafTasks.forEach((t, idx) => {
      map[t.id] = {
        material: !(t.isCritical && idx % 2 === 0),
        drawings: idx % 3 !== 1,
        permits: true,
        crew: !(t.isCritical && idx % 4 === 1),
      };
    });
    return map;
  });

  const toggleConstraint = (taskId: string, kind: ConstraintType) => {
    setConstraintsByTask((prev) => {
      const current = prev[taskId] ?? {
        material: true,
        drawings: true,
        permits: true,
        crew: true,
      };
      return {
        ...prev,
        [taskId]: {
          ...current,
          [kind]: !current[kind],
        },
      };
    });
  };

  const windowTasks = React.useMemo(() => {
    const count = Math.min(leafTasks.length, horizonWeeks * 2);
    return leafTasks.slice(0, count);
  }, [horizonWeeks, leafTasks]);

  const constraintMeta: Array<{
    key: ConstraintType;
    en: string;
    ar: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: "material", en: "Material", ar: "المواد", icon: Package },
    { key: "drawings", en: "Drawings", ar: "المخططات", icon: FileCheck2 },
    { key: "permits", en: "Permits", ar: "التصاريح", icon: ShieldAlert },
    { key: "crew", en: "Crew", ar: "العمالة", icon: HardHat },
  ];

  return (
    <div className="flex flex-col gap-3">
      {/* Horizon Selector Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border bg-card px-3 py-2">
        <div className="flex flex-col">
          <h2 className="text-sm font-bold text-foreground">
            {isAr
              ? `لوحة النظرة الاستشرافية (${horizonWeeks} أسابيع) ومخاطر القيود`
              : `${horizonWeeks}-Week Rolling Look-Ahead & Constraint Readiness`}
          </h2>
          <p className="text-xs text-muted-foreground">
            {isAr
              ? "انقر على أي قيد لتحديث جاهزية التنفيذ الميداني قبل إصدار أمر العمل."
              : "Toggle Make-Ready gates (Material, Drawings, Permits, Crew) prior to field release."}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-sm border border-border bg-muted/40 p-0.5">
          {([2, 3, 4, 6] as const).map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setHorizonWeeks(w)}
              className={cn(
                "rounded-xs px-2.5 py-1 text-xs font-semibold tabular-nums",
                horizonWeeks === w
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {w}W
            </button>
          ))}
        </div>
      </div>

      {/* Look-Ahead Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {windowTasks.map((task) => {
          const state = constraintsByTask[task.id] ?? {
            material: true,
            drawings: true,
            permits: true,
            crew: true,
          };
          const allReady = Object.values(state).every(Boolean);

          return (
            <Card key={task.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="muted" className="font-mono">
                      <BdiText>{task.wbsCode}</BdiText>
                    </Badge>
                    {task.isCritical ? (
                      <Badge variant="critical">{isAr ? "حرج" : "Critical"}</Badge>
                    ) : null}
                  </div>
                  <StatusChip
                    status={allReady ? "on-track" : "at-risk"}
                    label={
                      allReady
                        ? isAr
                          ? "جاهز للتنفيذ"
                          : "Make-Ready Cleared"
                        : isAr
                          ? "عوائق قائمة"
                          : "Constraint Open"
                    }
                  />
                </div>
                <CardTitle className="mt-1 text-sm">
                  {isAr ? task.nameAr : task.nameEn}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 text-xs">
                <div className="flex items-center justify-between text-muted-foreground tabular-nums">
                  <span>
                    {isAr ? "البدء:" : "Start:"}{" "}
                    <BdiText>
                      {formatDate(task.earlyStart, { locale, timeZone: project.timeZoneId })}
                    </BdiText>
                  </span>
                  <span>
                    {isAr ? "الحرفة:" : "Trade:"}{" "}
                    {isAr ? task.tradeNameAr : task.tradeNameEn}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {constraintMeta.map((c) => {
                    const Icon = c.icon;
                    const ready = state[c.key];
                    return (
                      <Button
                        key={c.key}
                        type="button"
                        size="sm"
                        variant={ready ? "outline" : "destructive"}
                        onClick={() => toggleConstraint(task.id, c.key)}
                        className="justify-between"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Icon className="size-3.5" aria-hidden="true" />
                          <span>{isAr ? c.ar : c.en}</span>
                        </span>
                        {ready ? (
                          <CheckCircle2
                            className="size-3.5 text-status-on-track"
                            aria-hidden="true"
                          />
                        ) : (
                          <span className="font-semibold">
                            {isAr ? "معلق" : "Hold"}
                          </span>
                        )}
                      </Button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
