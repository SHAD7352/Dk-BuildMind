import type { TaskDependencyDto, WbsTaskDto } from "@/lib/api/contracts";

export interface FlattenedTaskRow {
  task: WbsTaskDto;
  depth: number;
  hasChildren: boolean;
}

/**
 * Recomputes hierarchical WBS codes (`1`, `1.1`, `1.1.1`) and `isSummary` flags
 * from the flat ordered task list and `parentId` links.
 */
export function renumberWbs(tasks: WbsTaskDto[]): WbsTaskDto[] {
  const childrenMap = new Map<string | null, WbsTaskDto[]>();
  for (const task of tasks) {
    const key = task.parentId ?? null;
    const list = childrenMap.get(key) ?? [];
    list.push(task);
    childrenMap.set(key, list);
  }

  const codeById = new Map<string, string>();
  const hasChildrenSet = new Set<string>();

  const walk = (parentId: string | null, prefix: string) => {
    const siblings = childrenMap.get(parentId) ?? [];
    if (parentId && siblings.length > 0) {
      hasChildrenSet.add(parentId);
    }
    siblings.forEach((child, idx) => {
      const nextCode = prefix ? `${prefix}.${idx + 1}` : `${idx + 1}.0`;
      const normalized = prefix ? nextCode : `${idx + 1}.0`;
      codeById.set(child.id, normalized);
      walk(child.id, prefix ? nextCode : `${idx + 1}`);
    });
  };

  walk(null, "");

  return tasks.map((task) => ({
    ...task,
    wbsCode: codeById.get(task.id) ?? task.wbsCode,
    isSummary: hasChildrenSet.has(task.id),
  }));
}

/**
 * Rolls up start/finish dates, duration, planned cost, and weighted actual %
 * from leaf tasks to summary parents.
 */
export function rollUpSummaryMetrics(tasks: WbsTaskDto[]): WbsTaskDto[] {
  const normalized = renumberWbs(tasks);
  const byId = new Map(normalized.map((t) => [t.id, { ...t }]));

  // Iterate bottom-up by processing deeper nodes first
  const depthOf = (id: string): number => {
    let d = 0;
    let cur = byId.get(id);
    while (cur?.parentId && d < 20) {
      d += 1;
      cur = byId.get(cur.parentId);
    }
    return d;
  };

  const orderedByDepthDesc = [...byId.values()].sort(
    (a, b) => depthOf(b.id) - depthOf(a.id),
  );

  for (const node of orderedByDepthDesc) {
    const children = [...byId.values()].filter((t) => t.parentId === node.id);
    if (children.length === 0) continue;

    const minStart = children.reduce(
      (min, c) => (c.earlyStart < min ? c.earlyStart : min),
      children[0]?.earlyStart ?? node.earlyStart,
    );
    const maxFinish = children.reduce(
      (max, c) => (c.earlyFinish > max ? c.earlyFinish : max),
      children[0]?.earlyFinish ?? node.earlyFinish,
    );
    const totalCost = children.reduce((sum, c) => sum + c.plannedCost, 0);
    const totalDur = children.reduce((sum, c) => sum + Math.max(1, c.durationDays), 0);
    const weightedActual =
      totalDur > 0
        ? children.reduce((sum, c) => sum + c.actualPercent * Math.max(1, c.durationDays), 0) /
          totalDur
        : 0;
    const weightedPlanned =
      totalDur > 0
        ? children.reduce((sum, c) => sum + c.plannedPercent * Math.max(1, c.durationDays), 0) /
          totalDur
        : 0;

    byId.set(node.id, {
      ...node,
      earlyStart: minStart,
      earlyFinish: maxFinish,
      plannedCost: totalCost,
      actualPercent: Math.round(weightedActual),
      plannedPercent: Math.round(weightedPlanned),
    });
  }

  return normalized.map((t) => byId.get(t.id) ?? t);
}

export function flattenVisibleTasks(
  tasks: WbsTaskDto[],
  collapsedIds: ReadonlySet<string>,
): FlattenedTaskRow[] {
  const childrenMap = new Map<string | null, WbsTaskDto[]>();
  for (const task of tasks) {
    const key = task.parentId ?? null;
    const list = childrenMap.get(key) ?? [];
    list.push(task);
    childrenMap.set(key, list);
  }

  const out: FlattenedTaskRow[] = [];
  const visit = (parentId: string | null, depth: number) => {
    const nodes = childrenMap.get(parentId) ?? [];
    for (const node of nodes) {
      const kids = childrenMap.get(node.id) ?? [];
      const hasChildren = kids.length > 0;
      out.push({ task: node, depth, hasChildren });
      if (hasChildren && !collapsedIds.has(node.id)) {
        visit(node.id, depth + 1);
      }
    }
  };

  visit(null, 0);
  return out;
}

export function indentTask(tasks: WbsTaskDto[], taskId: string): WbsTaskDto[] {
  const index = tasks.findIndex((t) => t.id === taskId);
  if (index <= 0) return tasks;
  const target = tasks[index];
  if (!target) return tasks;

  // Previous sibling sharing the same parent becomes the new parent
  let newParent: WbsTaskDto | null = null;
  for (let i = index - 1; i >= 0; i -= 1) {
    const candidate = tasks[i];
    if (candidate && candidate.parentId === target.parentId) {
      newParent = candidate;
      break;
    }
  }
  if (!newParent) return tasks;

  const updated = tasks.map((t) =>
    t.id === taskId ? { ...t, parentId: newParent.id, rowVersion: t.rowVersion + 1 } : t,
  );
  return rollUpSummaryMetrics(updated);
}

export function outdentTask(tasks: WbsTaskDto[], taskId: string): WbsTaskDto[] {
  const target = tasks.find((t) => t.id === taskId);
  if (!target?.parentId) return tasks;
  const currentParent = tasks.find((t) => t.id === target.parentId);
  const nextParentId = currentParent?.parentId ?? null;

  const updated = tasks.map((t) =>
    t.id === taskId ? { ...t, parentId: nextParentId, rowVersion: t.rowVersion + 1 } : t,
  );
  return rollUpSummaryMetrics(updated);
}

export function moveTask(
  tasks: WbsTaskDto[],
  taskId: string,
  direction: "up" | "down",
): WbsTaskDto[] {
  const idx = tasks.findIndex((t) => t.id === taskId);
  if (idx === -1) return tasks;
  const swapIdx = direction === "up" ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= tasks.length) return tasks;

  const copy = [...tasks];
  const a = copy[idx];
  const b = copy[swapIdx];
  if (!a || !b) return tasks;
  copy[idx] = b;
  copy[swapIdx] = a;
  return rollUpSummaryMetrics(copy);
}

export function reorderTasks(
  tasks: WbsTaskDto[],
  sourceId: string,
  targetId: string,
): WbsTaskDto[] {
  if (sourceId === targetId) return tasks;
  const fromIdx = tasks.findIndex((t) => t.id === sourceId);
  const toIdx = tasks.findIndex((t) => t.id === targetId);
  if (fromIdx === -1 || toIdx === -1) return tasks;

  const copy = [...tasks];
  const [moved] = copy.splice(fromIdx, 1);
  if (!moved) return tasks;
  copy.splice(toIdx, 0, moved);
  return rollUpSummaryMetrics(copy);
}

export function wouldCreateDependencyCycle(
  dependencies: TaskDependencyDto[],
  predecessorId: string,
  successorId: string,
): boolean {
  if (predecessorId === successorId) return true;
  const adj = new Map<string, string[]>();
  for (const dep of dependencies) {
    const list = adj.get(dep.predecessorId) ?? [];
    list.push(dep.successorId);
    adj.set(dep.predecessorId, list);
  }
  const existing = adj.get(predecessorId) ?? [];
  adj.set(predecessorId, [...existing, successorId]);

  const visited = new Set<string>();
  const stack = [successorId];
  while (stack.length > 0) {
    const curr = stack.pop();
    if (!curr) continue;
    if (curr === predecessorId) return true;
    if (visited.has(curr)) continue;
    visited.add(curr);
    for (const next of adj.get(curr) ?? []) {
      stack.push(next);
    }
  }
  return false;
}

/**
 * Parses tab-separated Excel clipboard text (`Task Name \t Duration \t Cost`)
 * into WBS task drafts ready to append to a project schedule.
 */
export function parseExcelTsv(tsvText: string, projectId: string): WbsTaskDto[] {
  const lines = tsvText
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line.trim().length > 0);

  return lines.map((line, index) => {
    const cols = line.split("\t");
    const rawName = (cols[0] ?? "").trim() || `Imported Task ${index + 1}`;
    const durationNum = Number.parseFloat((cols[1] ?? "5").trim());
    const costNum = Number.parseFloat((cols[2] ?? "0").trim());
    const durationDays = Number.isFinite(durationNum) && durationNum >= 0 ? durationNum : 5;
    const plannedCost = Number.isFinite(costNum) && costNum >= 0 ? costNum : 0;

    return {
      id: `imp-${Date.now()}-${index}`,
      projectId,
      parentId: null,
      wbsCode: `${index + 1}.0`,
      nameEn: rawName,
      nameAr: rawName,
      isSummary: false,
      isMilestone: durationDays === 0,
      durationDays,
      earlyStart: "2027-01-05",
      earlyFinish: "2027-01-12",
      baselineStart: "2027-01-05",
      baselineFinish: "2027-01-12",
      totalFloatDays: 2,
      isCritical: false,
      plannedPercent: 0,
      actualPercent: 0,
      costCodeId: null,
      plannedCost,
      tradeNameEn: "General Crew",
      tradeNameAr: "فريق عام",
      rowVersion: 1,
    };
  });
}
