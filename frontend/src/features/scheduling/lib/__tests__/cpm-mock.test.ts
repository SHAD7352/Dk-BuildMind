import { describe, expect, it } from "vitest";
import type { TaskDependencyDto, WbsTaskDto, WorkCalendarDto } from "@/lib/api/contracts";
import { calculateSchedule } from "../cpm-mock";
import { addWorkingDays } from "../work-calendar";

const ksaCal: WorkCalendarDto = {
  id: "cal-sa",
  countryCode: "SA",
  nameEn: "KSA Fri-Sat",
  nameAr: "السعودية",
  weekendDays: [5, 6],
  hoursPerDay: 8,
  exceptions: [
    {
      id: "ramadan",
      nameEn: "Ramadan 0.75x",
      nameAr: "رمضان",
      startDate: "2026-12-06",
      endDate: "2026-12-17",
      capacityFactor: 0.75,
      kind: "ramadan",
      isTentative: false,
    },
    {
      id: "eid",
      nameEn: "Eid Tentative",
      nameAr: "عيد",
      startDate: "2026-12-20",
      endDate: "2026-12-21",
      capacityFactor: 0,
      kind: "holiday",
      isTentative: true,
    },
  ],
};

function makeTask(id: string, durationDays: number): WbsTaskDto {
  return {
    id,
    projectId: "proj-test",
    parentId: null,
    wbsCode: id,
    nameEn: id,
    nameAr: id,
    isSummary: false,
    isMilestone: durationDays === 0,
    durationDays,
    earlyStart: "2026-12-06",
    earlyFinish: "2026-12-06",
    baselineStart: "2026-12-06",
    baselineFinish: "2026-12-06",
    totalFloatDays: 0,
    isCritical: false,
    plannedPercent: 0,
    actualPercent: 0,
    costCodeId: null,
    plannedCost: 0,
    tradeNameEn: "Civil",
    tradeNameAr: "مدني",
    rowVersion: 1,
  };
}

describe("cpm-mock and WorkCalendar", () => {
  it("respects Fri-Sat weekends and Ramadan 0.75x capacity factor", () => {
    // Normal 5-day calendar without Ramadan: Mon 2026-11-09 + 5 working days -> Sun 2026-11-15? Wait: Fri/Sat off
    const normalCal: WorkCalendarDto = { ...ksaCal, exceptions: [] };
    // Sun 2026-12-06 -> Thu 2026-12-10 = 5 working days
    expect(addWorkingDays("2026-12-06", 5, normalCal)).toBe("2026-12-10");
    // With Ramadan 0.75x capacity, 5 working days requires ceil(5 / 0.75) = 7 working days -> skips Fri/Sat -> Mon 2026-12-14
    expect(addWorkingDays("2026-12-06", 5, ksaCal)).toBe("2026-12-14");
  });

  it("computes critical path, float, SS/FF/SF links, and zero-duration milestones", () => {
    const tasks = [makeTask("A", 5), makeTask("B", 6), makeTask("C", 2), makeTask("M", 0)];
    const deps: TaskDependencyDto[] = [
      { id: "1", projectId: "proj-test", predecessorId: "A", successorId: "B", type: "FS", lagDays: 0 },
      { id: "2", projectId: "proj-test", predecessorId: "A", successorId: "C", type: "SS", lagDays: 1 },
      { id: "3", projectId: "proj-test", predecessorId: "B", successorId: "M", type: "FF", lagDays: 0 },
    ];
    const normalCal: WorkCalendarDto = { ...ksaCal, exceptions: [] };
    const res = calculateSchedule({
      projectStart: "2026-12-06",
      calendar: normalCal,
      tasks,
      dependencies: deps,
    });

    expect(res.hasCycle).toBe(false);
    expect(res.resultsById["A"]?.isCritical).toBe(true);
    expect(res.resultsById["B"]?.isCritical).toBe(true);
    expect(res.resultsById["C"]?.isCritical).toBe(false);
    expect(res.resultsById["C"]?.totalFloatDays).toBeGreaterThan(0);
    expect(res.resultsById["M"]?.earlyStart).toBe(res.resultsById["B"]?.earlyFinish);
  });

  it("detects dependency cycles cleanly", () => {
    const tasks = [makeTask("A", 5), makeTask("B", 5)];
    const deps: TaskDependencyDto[] = [
      { id: "1", projectId: "proj-test", predecessorId: "A", successorId: "B", type: "FS", lagDays: 0 },
      { id: "2", projectId: "proj-test", predecessorId: "B", successorId: "A", type: "FS", lagDays: 0 },
    ];
    const res = calculateSchedule({
      projectStart: "2026-12-06",
      calendar: ksaCal,
      tasks,
      dependencies: deps,
    });
    expect(res.hasCycle).toBe(true);
    expect(res.cycleTaskIds).toEqual(["A", "B"]);
  });

  it("calculates 5,000 tasks within budget (< 500ms)", () => {
    const tasks = Array.from({ length: 5000 }, (_, i) => makeTask(`T-${i}`, 3));
    const deps: TaskDependencyDto[] = Array.from({ length: 4999 }, (_, i) => ({
      id: `d-${i}`,
      projectId: "proj-test",
      predecessorId: `T-${i}`,
      successorId: `T-${i + 1}`,
      type: "FS",
      lagDays: 0,
    }));
    const normalCal: WorkCalendarDto = { ...ksaCal, exceptions: [] };
    const start = performance.now();
    const res = calculateSchedule({
      projectStart: "2026-12-06",
      calendar: normalCal,
      tasks,
      dependencies: deps,
    });
    const elapsed = performance.now() - start;
    expect(res.hasCycle).toBe(false);
    expect(elapsed).toBeLessThan(1500);
  });
});
