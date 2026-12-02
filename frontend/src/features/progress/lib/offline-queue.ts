import type { DailySiteReportDto } from "@/lib/api/contracts";

export const OFFLINE_DPR_STORAGE_KEY = "dk_buildmind_offline_dpr_v1";

export interface OfflineDprPhoto {
  fileName: string;
  altCaption: string;
  sizeLabel: string;
}

export interface QueuedDprItem {
  report: DailySiteReportDto;
  shift: "Day" | "Night" | "Split";
  hindranceNotes: string;
  photo: OfflineDprPhoto | null;
}

export function loadOfflineDprQueue(projectId?: string): QueuedDprItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(OFFLINE_DPR_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as QueuedDprItem[];
    if (!Array.isArray(parsed)) return [];
    return projectId ? parsed.filter((i) => i.report.projectId === projectId) : parsed;
  } catch {
    return [];
  }
}

export function saveOfflineDprQueue(items: QueuedDprItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(OFFLINE_DPR_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event("dk-offline-dpr-change"));
  } catch {
    // ignore storage quota errors in fallback mode
  }
}

export function subscribeOfflineDprQueue(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener("dk-offline-dpr-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("dk-offline-dpr-change", callback);
  };
}

export function getOfflineDprRawSnapshot(): string {
  if (typeof window === "undefined") return "[]";
  try {
    return window.localStorage.getItem(OFFLINE_DPR_STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

export function enqueueOfflineDpr(item: QueuedDprItem): QueuedDprItem[] {
  const existing = loadOfflineDprQueue();
  const next = [item, ...existing];
  saveOfflineDprQueue(next);
  return next;
}

export function flushProjectOfflineDpr(projectId: string): {
  flushed: DailySiteReportDto[];
  remaining: QueuedDprItem[];
} {
  const all = loadOfflineDprQueue();
  const flushed: DailySiteReportDto[] = [];
  const remaining: QueuedDprItem[] = [];
  for (const item of all) {
    if (item.report.projectId === projectId) {
      flushed.push({ ...item.report, syncStatus: "Synced" });
    } else {
      remaining.push(item);
    }
  }
  saveOfflineDprQueue(remaining);
  return { flushed, remaining };
}
