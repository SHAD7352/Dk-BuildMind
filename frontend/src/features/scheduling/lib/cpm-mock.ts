// TEMPORARY CLIENT CPM MOCK — REMOVE WHEN .NET SCHEDULING API IS CONNECTED
// The authoritative CPM engine belongs on the .NET 10 server (Documents/architecture.md §2).

import type { TaskDependencyDto, WbsTaskDto, WorkCalendarDto } from "@/lib/api/contracts";
import { addWorkingDays, shiftWorkingDays, workingDaysBetween } from "./work-calendar";

export interface ScheduleConstraint {
  type: "SNET" | "FNLT";
  date: string;
}

export interface CpmInput {
  projectStart: string;
  calendar: WorkCalendarDto;
  tasks: WbsTaskDto[];
  dependencies: TaskDependencyDto[];
  constraints?: Record<string, ScheduleConstraint>;
}

export interface CpmTaskResult {
  taskId: string;
  earlyStart: string;
  earlyFinish: string;
  lateStart: string;
  lateFinish: string;
  totalFloatDays: number;
  isCritical: boolean;
}

export interface CpmResult {
  hasCycle: boolean;
  cycleTaskIds: string[];
  projectFinish: string;
  resultsById: Record<string, CpmTaskResult>;
  updatedTasks: WbsTaskDto[];
}

function maxIso(a: string, b: string): string {
  return a >= b ? a : b;
}

function minIso(a: string, b: string): string {
  return a <= b ? a : b;
}

/**
 * Pure Critical Path Method (CPM) forward & backward pass supporting
 * FS, SS, FF, SF dependencies, positive/negative lags, SNET/FNLT constraints,
 * WorkCalendar weekend/holiday/Ramadan/summer capacity exceptions, and cycle detection.
 */
export function calculateSchedule(input: CpmInput): CpmResult {
  const leafTasks = input.tasks.filter((t) => !t.isSummary);
  const leafIds = new Set(leafTasks.map((t) => t.id));
  const taskMap = new Map(leafTasks.map((t) => [t.id, t]));

  const outgoing = new Map<string, TaskDependencyDto[]>();
  const incoming = new Map<string, TaskDependencyDto[]>();
  const inDegree = new Map<string, number>();

  for (const id of leafIds) {
    outgoing.set(id, []);
    incoming.set(id, []);
    inDegree.set(id, 0);
  }

  for (const dep of input.dependencies) {
    if (!leafIds.has(dep.predecessorId) || !leafIds.has(dep.successorId)) continue;
    outgoing.get(dep.predecessorId)?.push(dep);
    incoming.get(dep.successorId)?.push(dep);
    inDegree.set(dep.successorId, (inDegree.get(dep.successorId) ?? 0) + 1);
  }

  // Kahn topological sort + cycle check
  const queue: string[] = [];
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) queue.push(id);
  }

  const topoOrder: string[] = [];
  while (queue.length > 0) {
    const id = queue.shift();
    if (!id) continue;
    topoOrder.push(id);
    for (const dep of outgoing.get(id) ?? []) {
      const nextDeg = (inDegree.get(dep.successorId) ?? 0) - 1;
      inDegree.set(dep.successorId, nextDeg);
      if (nextDeg === 0) queue.push(dep.successorId);
    }
  }

  if (topoOrder.length !== leafTasks.length) {
    const cycleTaskIds = leafTasks.filter((t) => !topoOrder.includes(t.id)).map((t) => t.id);
    return {
      hasCycle: true,
      cycleTaskIds,
      projectFinish: input.projectStart,
      resultsById: {},
      updatedTasks: input.tasks,
    };
  }

  // Forward pass
  const earlyStart = new Map<string, string>();
  const earlyFinish = new Map<string, string>();
  const normalizedProjectStart = addWorkingDays(input.projectStart, 0, input.calendar);

  for (const id of topoOrder) {
    const task = taskMap.get(id);
    if (!task) continue;
    const durSpan = Math.max(0, task.durationDays - 1);
    let es = normalizedProjectStart;

    for (const dep of incoming.get(id) ?? []) {
      const predEs = earlyStart.get(dep.predecessorId) ?? normalizedProjectStart;
      const predEf = earlyFinish.get(dep.predecessorId) ?? normalizedProjectStart;

      let candidateEs = es;
      if (dep.type === "FS") {
        candidateEs = shiftWorkingDays(predEf, 1 + dep.lagDays, input.calendar);
      } else if (dep.type === "SS") {
        candidateEs = shiftWorkingDays(predEs, dep.lagDays, input.calendar);
      } else if (dep.type === "FF") {
        const reqEf = shiftWorkingDays(predEf, dep.lagDays, input.calendar);
        candidateEs = shiftWorkingDays(reqEf, -durSpan, input.calendar);
      } else if (dep.type === "SF") {
        const reqEf = shiftWorkingDays(predEs, dep.lagDays, input.calendar);
        candidateEs = shiftWorkingDays(reqEf, -durSpan, input.calendar);
      }
      es = maxIso(es, candidateEs);
    }

    const constraint = input.constraints?.[id];
    if (constraint?.type === "SNET") {
      es = maxIso(es, addWorkingDays(constraint.date, 0, input.calendar));
    }

    const ef =
      task.durationDays === 0 ? es : addWorkingDays(es, task.durationDays, input.calendar);
    earlyStart.set(id, es);
    earlyFinish.set(id, ef);
  }

  let projectFinish = normalizedProjectStart;
  for (const ef of earlyFinish.values()) {
    projectFinish = maxIso(projectFinish, ef);
  }

  // Backward pass
  const lateStart = new Map<string, string>();
  const lateFinish = new Map<string, string>();

  for (let i = topoOrder.length - 1; i >= 0; i -= 1) {
    const id = topoOrder[i];
    if (!id) continue;
    const task = taskMap.get(id);
    if (!task) continue;
    const durSpan = Math.max(0, task.durationDays - 1);

    let lf = projectFinish;
    const constraint = input.constraints?.[id];
    if (constraint?.type === "FNLT") {
      lf = minIso(lf, constraint.date);
    }

    for (const dep of outgoing.get(id) ?? []) {
      const succLs = lateStart.get(dep.successorId) ?? projectFinish;
      const succLf = lateFinish.get(dep.successorId) ?? projectFinish;

      let candidateLf = lf;
      if (dep.type === "FS") {
        candidateLf = shiftWorkingDays(succLs, -(1 + dep.lagDays), input.calendar);
      } else if (dep.type === "SS") {
        const reqLs = shiftWorkingDays(succLs, -dep.lagDays, input.calendar);
        candidateLf = addWorkingDays(reqLs, task.durationDays, input.calendar);
      } else if (dep.type === "FF") {
        candidateLf = shiftWorkingDays(succLf, -dep.lagDays, input.calendar);
      } else if (dep.type === "SF") {
        const reqLs = shiftWorkingDays(succLf, -dep.lagDays, input.calendar);
        candidateLf = addWorkingDays(reqLs, task.durationDays, input.calendar);
      }
      lf = minIso(lf, candidateLf);
    }

    const ls =
      task.durationDays === 0 ? lf : shiftWorkingDays(lf, -durSpan, input.calendar);
    lateFinish.set(id, lf);
    lateStart.set(id, ls);
  }

  const resultsById: Record<string, CpmTaskResult> = {};
  for (const id of topoOrder) {
    const es = earlyStart.get(id) ?? normalizedProjectStart;
    const ef = earlyFinish.get(id) ?? normalizedProjectStart;
    const ls = lateStart.get(id) ?? ef;
    const lf = lateFinish.get(id) ?? ef;

    const floatSigned =
      ls >= es
        ? workingDaysBetween(es, ls, input.calendar)
        : -workingDaysBetween(ls, es, input.calendar);
    const totalFloatDays = Math.round(floatSigned * 10) / 10;

    resultsById[id] = {
      taskId: id,
      earlyStart: es,
      earlyFinish: ef,
      lateStart: ls,
      lateFinish: lf,
      totalFloatDays,
      isCritical: totalFloatDays <= 0,
    };
  }

  const updatedTasks = input.tasks.map((task) => {
    const res = resultsById[task.id];
    if (!res) return task;
    return {
      ...task,
      earlyStart: res.earlyStart,
      earlyFinish: res.earlyFinish,
      totalFloatDays: res.totalFloatDays,
      isCritical: res.isCritical,
    };
  });

  return {
    hasCycle: false,
    cycleTaskIds: [],
    projectFinish,
    resultsById,
    updatedTasks,
  };
}
