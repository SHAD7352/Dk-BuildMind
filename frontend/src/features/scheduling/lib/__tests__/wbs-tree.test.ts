import { describe, expect, it } from "vitest";
import type { TaskDependencyDto, WbsTaskDto } from "@/lib/api/contracts";
import {
  flattenVisibleTasks,
  indentTask,
  moveTask,
  outdentTask,
  parseExcelTsv,
  renumberWbs,
  rollUpSummaryMetrics,
  wouldCreateDependencyCycle,
} from "../wbs-tree";

function makeTask(id: string, nameEn: string, parentId: string | null = null, dur = 10): WbsTaskDto {
  return {
    id,
    projectId: "proj-1",
    parentId,
    wbsCode: "1.0",
    nameEn,
    nameAr: nameEn,
    isSummary: false,
    isMilestone: false,
    durationDays: dur,
    earlyStart: "2026-12-01",
    earlyFinish: "2026-12-10",
    baselineStart: "2026-12-01",
    baselineFinish: "2026-12-10",
    totalFloatDays: 0,
    isCritical: false,
    plannedPercent: 50,
    actualPercent: 40,
    costCodeId: null,
    plannedCost: 1000,
    tradeNameEn: "Civil",
    tradeNameAr: "مدني",
    rowVersion: 1,
  };
}

describe("wbs-tree utilities", () => {
  it("renumbers hierarchical WBS codes and flags summary tasks", () => {
    const tasks = renumberWbs([
      makeTask("a", "Phase 1"),
      makeTask("b", "Excavation", "a"),
      makeTask("c", "Piling", "a"),
      makeTask("d", "Phase 2"),
    ]);

    expect(tasks.map((t) => [t.id, t.wbsCode, t.isSummary])).toEqual([
      ["a", "1.0", true],
      ["b", "1.1", false],
      ["c", "1.2", false],
      ["d", "2.0", false],
    ]);
  });

  it("indents, outdents, and moves rows while rolling up summary totals", () => {
    const initial = [
      makeTask("a", "Parent", null, 5),
      makeTask("b", "Child 1", null, 15),
      makeTask("c", "Child 2", "a", 10),
    ];
    const indented = indentTask(initial, "b");
    expect(indented[1]?.parentId).toBe("a");
    expect(indented[0]?.isSummary).toBe(true);
    expect(indented[0]?.plannedCost).toBe(2000);

    const outdented = outdentTask(indented, "b");
    expect(outdented[1]?.parentId).toBeNull();
    expect(outdented[0]?.plannedCost).toBe(1000);

    const moved = moveTask(outdented, "b", "up");
    expect(moved[0]?.id).toBe("b");
  });

  it("flattens visible rows respecting collapsed summary IDs", () => {
    const tasks = rollUpSummaryMetrics([
      makeTask("a", "Group"),
      makeTask("b", "Child 1", "a"),
      makeTask("c", "Group 2"),
    ]);
    expect(flattenVisibleTasks(tasks, new Set())).toHaveLength(3);
    expect(flattenVisibleTasks(tasks, new Set(["a"]))).toHaveLength(2);
  });

  it("parses Excel tab-separated lines and guards dependency cycles", () => {
    const parsed = parseExcelTsv("Foundation Pour\t12\t50000\nCure & Strip\t0\t0", "proj-1");
    expect(parsed).toHaveLength(2);
    expect(parsed[0]?.durationDays).toBe(12);
    expect(parsed[1]?.isMilestone).toBe(true);

    const deps: TaskDependencyDto[] = [
      { id: "1", projectId: "proj-1", predecessorId: "a", successorId: "b", type: "FS", lagDays: 0 },
    ];
    expect(wouldCreateDependencyCycle(deps, "b", "a")).toBe(true);
    expect(wouldCreateDependencyCycle(deps, "b", "c")).toBe(false);
  });
});
