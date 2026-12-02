"use client";

/**
 * Browser-side BFF pass-through helper.
 * Calls `/api/proxy/*` so authentication tokens stay strictly inside HttpOnly cookies.
 */
export async function browserApiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const response = await fetch(`/api/proxy${normalized}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`Browser API request failed (${response.status}): ${normalized}`);
  }

  return (await response.json()) as T;
}
