import { describe, expect, it } from "vitest";
import {
  MOCK_BUDGET_LINES,
  MOCK_DEPENDENCIES,
  MOCK_EVM_SNAPSHOTS,
  MOCK_PROJECTS,
  MOCK_WBS_TASKS,
} from "@/mocks";
import { roundToMinorUnits } from "@/lib/format";

describe("mock fixture mathematical & schedule consistency", () => {
  it("matches BAC to the sum of budgetLines for every project", () => {
    for (const project of MOCK_PROJECTS) {
      const lines = MOCK_BUDGET_LINES.filter((b) => b.projectId === project.id);
      const sumBudget = lines.reduce((acc, l) => acc + l.currentBudget, 0);
      const sumActual = roundToMinorUnits(
        lines.reduce((acc, l) => acc + l.actualAmount, 0),
        project.currencyCode,
      );
      const evm = MOCK_EVM_SNAPSHOTS[project.id];

      expect(sumBudget).toBe(project.sanctionedBudget);
      expect(sumActual).toBe(roundToMinorUnits(project.certifiedSpent, project.currencyCode));
      expect(evm).toBeDefined();
      if (evm) {
        expect(evm.bac).toBe(project.sanctionedBudget);
        expect(roundToMinorUnits(evm.ev / evm.ac, "USD")).toBe(evm.cpi);
        expect(roundToMinorUnits(evm.ev / evm.pv, "USD")).toBe(evm.spi);
        expect(roundToMinorUnits(evm.ev - evm.ac, project.currencyCode)).toBe(evm.cv);
        expect(roundToMinorUnits(evm.ev - evm.pv, project.currencyCode)).toBe(evm.sv);
      }
    }
  });

  it("maintains 3-decimal precision for Kuwait KWD fixtures", () => {
    const kwi = MOCK_PROJECTS.find((p) => p.id === "proj-kwi-03");
    expect(kwi?.currencyCode).toBe("KWD");
    expect(kwi?.certifiedSpent).toBe(9_731_868.132);
    const evm = MOCK_EVM_SNAPSHOTS["proj-kwi-03"];
    expect(evm?.vac).toBe(-1_824_725.275);
  });

  it("has acyclic task dependencies across all projects", () => {
    const adj = new Map<string, string[]>();
    for (const dep of MOCK_DEPENDENCIES) {
      const next = adj.get(dep.predecessorId) ?? [];
      next.push(dep.successorId);
      adj.set(dep.predecessorId, next);
    }

    const visiting = new Set<string>();
    const visited = new Set<string>();

    const hasCycle = (nodeId: string): boolean => {
      if (visiting.has(nodeId)) return true;
      if (visited.has(nodeId)) return false;
      visiting.add(nodeId);
      for (const nextId of adj.get(nodeId) ?? []) {
        if (hasCycle(nextId)) return true;
      }
      visiting.delete(nodeId);
      visited.add(nodeId);
      return false;
    };

    for (const task of MOCK_WBS_TASKS) {
      expect(hasCycle(task.id)).toBe(false);
    }
  });
});
