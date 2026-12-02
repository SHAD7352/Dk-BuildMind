"use client";

import * as React from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  ClipboardPaste,
  Flag,
  GripVertical,
  IndentDecrease,
  IndentIncrease,
  Link2,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import type { ProjectDto, TaskDependencyDto, WbsTaskDto } from "@/lib/api/contracts";
import type { Locale } from "@/i18n/config";
import { formatDate, formatMoney } from "@/lib/format";
import {
  flattenVisibleTasks,
  indentTask,
  moveTask,
  outdentTask,
  reorderTasks,
  rollUpSummaryMetrics,
} from "../lib/wbs-tree";
import { BdiText, EmptyState, PlannedProgressBar } from "@/components/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DependencyPickerDialog } from "./dependency-picker";
import { BulkPasteDialog } from "./bulk-paste-dialog";
import { BaselineDialog } from "./baseline-dialog";

type EditableField = "nameEn" | "durationDays" | "actualPercent";

export function WbsGrid({
  project,
  initialTasks,
  initialDependencies,
}: {
  project: ProjectDto;
  initialTasks: WbsTaskDto[];
  initialDependencies: TaskDependencyDto[];
}) {
  const t = useTranslations("scheduling");
  const tCommon = useTranslations("common");
  const locale = useLocale() as Locale;

  const [tasks, setTasks] = React.useState<WbsTaskDto[]>(() => rollUpSummaryMetrics(initialTasks));
  const [dependencies, setDependencies] = React.useState<TaskDependencyDto[]>(initialDependencies);
  const [collapsedIds, setCollapsedIds] = React.useState<Set<string>>(() => new Set());
  const [selectedTaskId, setSelectedTaskId] = React.useState<string | null>(
    initialTasks[0]?.id ?? null,
  );
  const [editingCell, setEditingCell] = React.useState<{
    taskId: string;
    field: EditableField;
  } | null>(null);
  const [draftValue, setDraftValue] = React.useState("");
  const [draggedId, setDraggedId] = React.useState<string | null>(null);

  const [depOpen, setDepOpen] = React.useState(false);
  const [pasteOpen, setPasteOpen] = React.useState(false);
  const [baselineOpen, setBaselineOpen] = React.useState(false);

  const scrollRef = React.useRef<HTMLDivElement>(null);
  const visibleRows = flattenVisibleTasks(tasks, collapsedIds);

  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: visibleRows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 40,
    overscan: 12,
  });

  const toggleCollapse = (taskId: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return next;
    });
  };

  const startEdit = (task: WbsTaskDto, field: EditableField) => {
    if (task.isSummary && field !== "nameEn") return;
    setEditingCell({ taskId: task.id, field });
    setDraftValue(String(task[field]));
  };

  const commitEdit = () => {
    if (!editingCell) return;
    const { taskId, field } = editingCell;
    setTasks((prev) =>
      rollUpSummaryMetrics(
        prev.map((task) => {
          if (task.id !== taskId) return task;
          if (field === "nameEn") {
            const trimmed = draftValue.trim();
            return trimmed ? { ...task, nameEn: trimmed } : task;
          }
          const num = Number.parseFloat(draftValue);
          if (!Number.isFinite(num)) return task;
          if (field === "durationDays") {
            return { ...task, durationDays: Math.max(0, Math.min(3650, num)) };
          }
          return { ...task, actualPercent: Math.max(0, Math.min(100, num)) };
        }),
      ),
    );
    setEditingCell(null);
  };

  const handleAddTask = () => {
    const created: WbsTaskDto = {
      id: `task-${Date.now()}`,
      projectId: project.id,
      parentId: null,
      wbsCode: `${tasks.length + 1}.0`,
      nameEn: "New Work Package",
      nameAr: "حزمة عمل جديدة",
      isSummary: false,
      isMilestone: false,
      durationDays: 10,
      earlyStart: "2027-01-05",
      earlyFinish: "2027-01-18",
      baselineStart: "2027-01-05",
      baselineFinish: "2027-01-18",
      totalFloatDays: 3,
      isCritical: false,
      plannedPercent: 0,
      actualPercent: 0,
      costCodeId: null,
      plannedCost: 0,
      tradeNameEn: "General Crew",
      tradeNameAr: "فريق عام",
      rowVersion: 1,
    };
    setTasks((prev) => rollUpSummaryMetrics([...prev, created]));
    setSelectedTaskId(created.id);
    toast.success("Task added to WBS");
  };

  const handleGridKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (editingCell) return;
    const currentIdx = visibleRows.findIndex((r) => r.task.id === selectedTaskId);
    if (currentIdx === -1) return;
    const current = visibleRows[currentIdx];
    if (!current) return;

    if (event.key === "ArrowDown" && currentIdx < visibleRows.length - 1) {
      event.preventDefault();
      setSelectedTaskId(visibleRows[currentIdx + 1]?.task.id ?? null);
    } else if (event.key === "ArrowUp" && currentIdx > 0) {
      event.preventDefault();
      setSelectedTaskId(visibleRows[currentIdx - 1]?.task.id ?? null);
    } else if (event.key === "Enter") {
      event.preventDefault();
      startEdit(current.task, "nameEn");
    } else if ((event.ctrlKey || event.metaKey) && event.key === "]") {
      event.preventDefault();
      setTasks((prev) => indentTask(prev, current.task.id));
    } else if ((event.ctrlKey || event.metaKey) && event.key === "[") {
      event.preventDefault();
      setTasks((prev) => outdentTask(prev, current.task.id));
    }
  };

  const virtualItems = virtualizer.getVirtualItems();
  const paddingTop = virtualItems.length > 0 ? (virtualItems[0]?.start ?? 0) : 0;
  const paddingBottom =
    virtualItems.length > 0
      ? virtualizer.getTotalSize() - (virtualItems[virtualItems.length - 1]?.end ?? 0)
      : 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col justify-between gap-2 rounded-sm border border-border bg-card p-3 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-sm font-bold text-foreground">{t("planTitle")}</h2>
          <p className="text-xs text-muted-foreground">{t("planSubtitle")}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            disabled={!selectedTaskId}
            onClick={() => selectedTaskId && setTasks((prev) => indentTask(prev, selectedTaskId))}
            title="Indent (Ctrl+])"
          >
            <IndentIncrease className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Indent</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={!selectedTaskId}
            onClick={() => selectedTaskId && setTasks((prev) => outdentTask(prev, selectedTaskId))}
            title="Outdent (Ctrl+[)"
          >
            <IndentDecrease className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Outdent</span>
          </Button>
          <Button size="sm" variant="outline" onClick={() => setDepOpen(true)}>
            <Link2 className="size-3.5" aria-hidden="true" />
            <span>{t("dependencies")}</span>
          </Button>
          <Button size="sm" variant="outline" onClick={() => setPasteOpen(true)}>
            <ClipboardPaste className="size-3.5" aria-hidden="true" />
            <span>{t("bulkPaste")}</span>
          </Button>
          <Button size="sm" variant="outline" onClick={() => setBaselineOpen(true)}>
            <Flag className="size-3.5" aria-hidden="true" />
            <span>{t("saveBaseline")}</span>
          </Button>
          <Button size="sm" onClick={handleAddTask}>
            <Plus className="size-3.5" aria-hidden="true" />
            <span>{t("addTask")}</span>
          </Button>
        </div>
      </div>

      {visibleRows.length === 0 ? (
        <EmptyState
          title="No WBS tasks yet"
          description="Add a task or paste rows from Excel to build your project schedule."
          actionLabel={t("addTask")}
          onAction={handleAddTask}
        />
      ) : (
        <div
          ref={scrollRef}
          tabIndex={0}
          role="grid"
          aria-label={t("planTitle")}
          onKeyDown={handleGridKeyDown}
          className="max-h-[560px] overflow-auto rounded-sm border border-border bg-card focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <Table>
            <TableHeader className="sticky top-0 z-10 bg-muted">
              <TableRow>
                <TableHead className="w-24">WBS</TableHead>
                <TableHead className="min-w-[240px]">Task Work Package</TableHead>
                <TableHead className="w-24 text-end">Dur (d)</TableHead>
                <TableHead className="w-28">Start</TableHead>
                <TableHead className="w-28">Finish</TableHead>
                <TableHead className="w-20 text-end">Float</TableHead>
                <TableHead className="min-w-[180px]">Progress</TableHead>
                <TableHead className="w-32 text-end">Planned Cost</TableHead>
                <TableHead className="w-24 text-end">Order</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paddingTop > 0 ? (
                <tr>
                  <td colSpan={9} style={{ height: `${paddingTop}px` }} />
                </tr>
              ) : null}

              {virtualItems.map((vi) => {
                const row = visibleRows[vi.index];
                if (!row) return null;
                const { task, depth, hasChildren } = row;
                const isSelected = selectedTaskId === task.id;
                const isCollapsed = collapsedIds.has(task.id);
                const taskTitle = locale === "ar" ? task.nameAr : task.nameEn;

                return (
                  <TableRow
                    key={task.id}
                    draggable
                    onDragStart={() => setDraggedId(task.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (draggedId && draggedId !== task.id) {
                        setTasks((prev) => reorderTasks(prev, draggedId, task.id));
                      }
                      setDraggedId(null);
                    }}
                    data-state={isSelected ? "selected" : undefined}
                    onClick={() => setSelectedTaskId(task.id)}
                    className={task.isSummary ? "bg-muted/40 font-semibold" : undefined}
                  >
                    <TableCell className="font-mono text-xs tabular-nums">
                      <BdiText>{task.wbsCode}</BdiText>
                    </TableCell>

                    <TableCell>
                      <div
                        className="flex items-center gap-1.5"
                        style={{ paddingInlineStart: `${depth * 18}px` }}
                      >
                        <GripVertical
                          className="size-3.5 shrink-0 cursor-grab text-muted-foreground"
                          aria-hidden="true"
                        />
                        {hasChildren ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleCollapse(task.id);
                            }}
                            aria-label={isCollapsed ? "Expand group" : "Collapse group"}
                            aria-expanded={!isCollapsed}
                            className="cursor-pointer rounded-sm p-0.5 hover:bg-muted"
                          >
                            {isCollapsed ? (
                              <ChevronRight
                                className="size-3.5 rtl:rotate-180"
                                aria-hidden="true"
                              />
                            ) : (
                              <ChevronDown className="size-3.5" aria-hidden="true" />
                            )}
                          </button>
                        ) : (
                          <span className="inline-block w-4 shrink-0" />
                        )}

                        {editingCell?.taskId === task.id && editingCell.field === "nameEn" ? (
                          <Input
                            autoFocus
                            value={draftValue}
                            onChange={(e) => setDraftValue(e.target.value)}
                            onBlur={commitEdit}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") commitEdit();
                              if (e.key === "Escape") setEditingCell(null);
                            }}
                            className="h-7 text-xs"
                          />
                        ) : (
                          <button
                            type="button"
                            onDoubleClick={() => startEdit(task, "nameEn")}
                            className="truncate text-start hover:text-primary"
                          >
                            {taskTitle}
                          </button>
                        )}

                        {task.isCritical && !task.isSummary ? (
                          <Badge variant="critical">CPM</Badge>
                        ) : null}
                      </div>
                    </TableCell>

                    <TableCell className="text-end tabular-nums">
                      {editingCell?.taskId === task.id && editingCell.field === "durationDays" ? (
                        <Input
                          autoFocus
                          type="number"
                          value={draftValue}
                          onChange={(e) => setDraftValue(e.target.value)}
                          onBlur={commitEdit}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") commitEdit();
                            if (e.key === "Escape") setEditingCell(null);
                          }}
                          className="h-7 w-16 text-end text-xs"
                        />
                      ) : (
                        <button
                          type="button"
                          onDoubleClick={() => startEdit(task, "durationDays")}
                          className="cursor-pointer tabular-nums hover:text-primary"
                        >
                          <BdiText>{task.durationDays}d</BdiText>
                        </button>
                      )}
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-xs tabular-nums">
                      <BdiText>
                        {formatDate(task.earlyStart, { locale, timeZone: project.timeZoneId })}
                      </BdiText>
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-xs tabular-nums">
                      <BdiText>
                        {formatDate(task.earlyFinish, { locale, timeZone: project.timeZoneId })}
                      </BdiText>
                    </TableCell>

                    <TableCell className="text-end tabular-nums">
                      <span
                        className={
                          task.totalFloatDays <= 0
                            ? "font-bold text-status-critical"
                            : "text-muted-foreground"
                        }
                      >
                        <BdiText>{task.totalFloatDays}d</BdiText>
                      </span>
                    </TableCell>

                    <TableCell>
                      {editingCell?.taskId === task.id && editingCell.field === "actualPercent" ? (
                        <Input
                          autoFocus
                          type="number"
                          min={0}
                          max={100}
                          value={draftValue}
                          onChange={(e) => setDraftValue(e.target.value)}
                          onBlur={commitEdit}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") commitEdit();
                            if (e.key === "Escape") setEditingCell(null);
                          }}
                          className="h-7 w-20 text-end text-xs"
                        />
                      ) : (
                        <div onDoubleClick={() => startEdit(task, "actualPercent")}>
                          <PlannedProgressBar
                            actualPct={task.actualPercent}
                            plannedPct={task.plannedPercent}
                            showNumbers={false}
                            plannedLabel={tCommon("planned")}
                            actualLabel={tCommon("actual")}
                          />
                        </div>
                      )}
                    </TableCell>

                    <TableCell className="text-end whitespace-nowrap tabular-nums">
                      <BdiText>
                        {formatMoney(task.plannedCost, project.currencyCode, {
                          locale,
                          compact: project.currencyCode === "INR",
                        })}
                      </BdiText>
                    </TableCell>

                    <TableCell className="text-end">
                      <div className="inline-flex items-center gap-0.5">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="size-7"
                          aria-label={`Move ${taskTitle} up`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setTasks((prev) => moveTask(prev, task.id, "up"));
                          }}
                        >
                          <ArrowUp className="size-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="size-7"
                          aria-label={`Move ${taskTitle} down`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setTasks((prev) => moveTask(prev, task.id, "down"));
                          }}
                        >
                          <ArrowDown className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}

              {paddingBottom > 0 ? (
                <tr>
                  <td colSpan={9} style={{ height: `${paddingBottom}px` }} />
                </tr>
              ) : null}
            </TableBody>
          </Table>
        </div>
      )}

      <DependencyPickerDialog
        open={depOpen}
        onOpenChange={setDepOpen}
        projectId={project.id}
        tasks={tasks}
        dependencies={dependencies}
        onAddDependency={(dep) => setDependencies((prev) => [...prev, dep])}
        onRemoveDependency={(id) => setDependencies((prev) => prev.filter((d) => d.id !== id))}
      />
      <BulkPasteDialog
        open={pasteOpen}
        onOpenChange={setPasteOpen}
        projectId={project.id}
        onImportTasks={(imported) =>
          setTasks((prev) => rollUpSummaryMetrics([...prev, ...imported]))
        }
      />
      <BaselineDialog
        open={baselineOpen}
        onOpenChange={setBaselineOpen}
        taskCount={tasks.length}
      />
    </div>
  );
}
