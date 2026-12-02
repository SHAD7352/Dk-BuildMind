import { publicEnv } from "@/lib/env";
import {
  MOCK_ACTUAL_COSTS,
  MOCK_AI_ATTENTION_QUEUE,
  MOCK_AI_PLAN_DRAFT,
  MOCK_AUDIT_LOG,
  MOCK_BUDGET_LINES,
  MOCK_CALENDARS,
  MOCK_CASH_EXPOSURE_BY_PROJECT,
  MOCK_CERTIFICATES,
  MOCK_COST_CODES,
  MOCK_DAILY_REPORTS,
  MOCK_DEPENDENCIES,
  MOCK_DOCUMENTS,
  MOCK_EVM_SNAPSHOTS,
  MOCK_PROJECTS,
  MOCK_PURCHASE_ORDERS,
  MOCK_RETENTION_BUCKETS,
  MOCK_USERS,
  MOCK_VARIATION_ORDERS,
  MOCK_VENDORS,
  MOCK_WBS_TASKS,
} from "@/mocks";
import type { AiAttentionItemDto, WbsTaskDto } from "./contracts";
import type { DataSource } from "./data-source";

let simulateErrorFlag = false;

export function setMockErrorMode(enabled: boolean) {
  simulateErrorFlag = enabled;
}

export function getMockErrorMode(): boolean {
  return simulateErrorFlag;
}

async function simulateNetwork<T>(value: T): Promise<T> {
  const delay = publicEnv.NEXT_PUBLIC_MOCK_LATENCY_MS;
  if (delay > 0 && typeof window !== "undefined") {
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
  if (simulateErrorFlag) {
    throw new Error("Simulated data-source network failure.");
  }
  return structuredClone(value);
}

const taskStore: WbsTaskDto[] = structuredClone(MOCK_WBS_TASKS);
const attentionStore: AiAttentionItemDto[] = structuredClone(MOCK_AI_ATTENTION_QUEUE);

export function resetMockStores() {
  taskStore.splice(0, taskStore.length, ...structuredClone(MOCK_WBS_TASKS));
  attentionStore.splice(0, attentionStore.length, ...structuredClone(MOCK_AI_ATTENTION_QUEUE));
  simulateErrorFlag = false;
}

export const mockDataSource: DataSource = {
  projects: {
    list: () => simulateNetwork(MOCK_PROJECTS),
    getById: (projectId) =>
      simulateNetwork(MOCK_PROJECTS.find((p) => p.id === projectId) ?? null),
    getCashExposure: (projectId) =>
      simulateNetwork(
        MOCK_CASH_EXPOSURE_BY_PROJECT[projectId] ??
          MOCK_CASH_EXPOSURE_BY_PROJECT["proj-dxb-01"] ??
          [],
      ),
    getRetentionBuckets: () => simulateNetwork(MOCK_RETENTION_BUCKETS),
  },
  scheduling: {
    listTasks: (projectId) =>
      simulateNetwork(taskStore.filter((task) => task.projectId === projectId)),
    listDependencies: (projectId) =>
      simulateNetwork(MOCK_DEPENDENCIES.filter((dep) => dep.projectId === projectId)),
    getCalendar: (calendarId) =>
      simulateNetwork(MOCK_CALENDARS.find((cal) => cal.id === calendarId) ?? null),
    listCalendars: () => simulateNetwork(MOCK_CALENDARS),
    updateTask: async (projectId, taskId, patch) => {
      const idx = taskStore.findIndex((t) => t.projectId === projectId && t.id === taskId);
      if (idx === -1) {
        throw new Error(`Task ${taskId} not found in project ${projectId}.`);
      }
      const existing = taskStore[idx];
      if (!existing) {
        throw new Error(`Task ${taskId} not found.`);
      }
      const updated: WbsTaskDto = {
        ...existing,
        ...patch,
        rowVersion: existing.rowVersion + 1,
      };
      taskStore[idx] = updated;
      return simulateNetwork(updated);
    },
  },
  costing: {
    getEvmSnapshot: (projectId) =>
      simulateNetwork(MOCK_EVM_SNAPSHOTS[projectId] ?? null),
    listCostCodes: (projectId) =>
      simulateNetwork(MOCK_COST_CODES.filter((c) => c.projectId === projectId)),
    listBudgetLines: (projectId) =>
      simulateNetwork(MOCK_BUDGET_LINES.filter((b) => b.projectId === projectId)),
    listActualCosts: (projectId, costCodeId) =>
      simulateNetwork(
        MOCK_ACTUAL_COSTS.filter(
          (a) => a.projectId === projectId && (!costCodeId || a.costCodeId === costCodeId),
        ),
      ),
  },
  procurement: {
    listVendors: () => simulateNetwork(MOCK_VENDORS),
    listPurchaseOrders: (projectId) =>
      simulateNetwork(MOCK_PURCHASE_ORDERS.filter((po) => po.projectId === projectId)),
    listCertificates: (projectId) =>
      simulateNetwork(MOCK_CERTIFICATES.filter((c) => c.projectId === projectId)),
    listVariationOrders: (projectId) =>
      simulateNetwork(MOCK_VARIATION_ORDERS.filter((v) => v.projectId === projectId)),
  },
  progress: {
    listDailyReports: (projectId) =>
      simulateNetwork(MOCK_DAILY_REPORTS.filter((d) => d.projectId === projectId)),
    listDocuments: (projectId) =>
      simulateNetwork(MOCK_DOCUMENTS.filter((doc) => doc.projectId === projectId)),
  },
  ai: {
    listAttentionQueue: () => simulateNetwork(attentionStore),
    updateAttentionStatus: async (id, status) => {
      const idx = attentionStore.findIndex((item) => item.id === id);
      if (idx === -1) {
        throw new Error(`Attention item ${id} not found.`);
      }
      const existing = attentionStore[idx];
      if (!existing) {
        throw new Error(`Attention item ${id} not found.`);
      }
      const updated: AiAttentionItemDto = { ...existing, status };
      attentionStore[idx] = updated;
      return simulateNetwork(updated);
    },
    getPlanDraft: (projectId) =>
      simulateNetwork(
        MOCK_AI_PLAN_DRAFT.projectId === projectId ? MOCK_AI_PLAN_DRAFT : MOCK_AI_PLAN_DRAFT,
      ),
  },
  admin: {
    listUsers: () => simulateNetwork(MOCK_USERS),
    listAuditLog: () => simulateNetwork(MOCK_AUDIT_LOG),
  },
};
