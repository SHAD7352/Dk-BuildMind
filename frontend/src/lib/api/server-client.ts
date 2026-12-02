import "server-only";
import { cookies } from "next/headers";
import { getServerEnv } from "@/lib/env";

/**
 * Server-side BFF HTTP helper (stubbed until .NET 10 OpenAPI is wired in Phase 15).
 * Reads the HttpOnly `bm_access` cookie on the server so the browser never handles raw JWTs.
 */
export async function serverApiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { API_BASE_URL } = getServerEnv();
  const cookieStore = await cookies();
  const token = cookieStore.get("bm_access")?.value;

  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  headers.set("X-Request-Id", crypto.randomUUID());
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}/api/v1${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Server API request failed (${response.status}): ${path}`);
  }

  return (await response.json()) as T;
}
