import { publicEnv } from "@/lib/env";
import type { DataSource } from "./data-source";
import { mockDataSource } from "./mock-data-source";

export * from "./contracts";
export * from "./schemas";
export * from "./data-source";
export { getMockErrorMode, setMockErrorMode, resetMockStores } from "./mock-data-source";

/**
 * Returns the active DataSource controlled by NEXT_PUBLIC_DATA_MODE=mock|api.
 * Phase 4–14 serve deterministic mock fixtures; Phase 15 documents swapping to ApiDataSource.
 */
export function getDataSource(): DataSource {
  if (publicEnv.NEXT_PUBLIC_DATA_MODE === "api") {
    throw new Error(
      "NEXT_PUBLIC_DATA_MODE=api is not connected yet. See frontend/docs/connect-backend.md (Phase 15).",
    );
  }
  return mockDataSource;
}
