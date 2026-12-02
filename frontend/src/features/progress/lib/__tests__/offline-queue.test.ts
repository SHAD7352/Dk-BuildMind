import { beforeEach, describe, expect, it } from "vitest";
import {
  OFFLINE_DPR_STORAGE_KEY,
  enqueueOfflineDpr,
  flushProjectOfflineDpr,
  loadOfflineDprQueue,
} from "../offline-queue";

describe("Offline DPR localStorage queue", () => {
  beforeEach(() => {
    window.localStorage.removeItem(OFFLINE_DPR_STORAGE_KEY);
  });

  it("persists queued reports per project and flushes only the target project", () => {
    enqueueOfflineDpr({
      report: {
        id: "dsr-offline-1",
        projectId: "proj-dxb-01",
        reportDate: "2026-12-02",
        weatherEn: "26C Clear",
        weatherAr: "26 م",
        headcount: 150,
        summaryEn: "Core slab pour completed offline",
        summaryAr: "تم صب البلاطة",
        submittedBy: "Site Engineer",
        syncStatus: "PendingSync",
      },
      shift: "Day",
      hindranceNotes: "",
      photo: null,
    });

    enqueueOfflineDpr({
      report: {
        id: "dsr-offline-2",
        projectId: "proj-bom-04",
        reportDate: "2026-12-02",
        weatherEn: "29C",
        weatherAr: "29 م",
        headcount: 200,
        summaryEn: "Mumbai rebar check",
        summaryAr: "فحص التسليح",
        submittedBy: "Site Engineer",
        syncStatus: "PendingSync",
      },
      shift: "Day",
      hindranceNotes: "",
      photo: null,
    });

    expect(loadOfflineDprQueue("proj-dxb-01")).toHaveLength(1);
    const { flushed, remaining } = flushProjectOfflineDpr("proj-dxb-01");
    expect(flushed).toHaveLength(1);
    expect(flushed[0]?.syncStatus).toBe("Synced");
    expect(remaining).toHaveLength(1);
    expect(loadOfflineDprQueue("proj-dxb-01")).toHaveLength(0);
    expect(loadOfflineDprQueue("proj-bom-04")).toHaveLength(1);
  });
});
