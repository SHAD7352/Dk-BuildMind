import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { UserRole } from "@/lib/api/contracts";
import { getServerEnv } from "@/lib/env";

export const ACCESS_COOKIE = "bm_access";
export const REFRESH_COOKIE = "bm_refresh";

export interface SessionPayload {
  userId: string;
  organizationId: string;
  name: string;
  email: string;
  role: UserRole;
  canViewCosts: boolean;
  exp: number;
}

function sign(encodedPayload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(encodedPayload).digest("base64url");
}

export function createSignedToken(payload: SessionPayload, secret: string): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = sign(encoded, secret);
  return `${encoded}.${signature}`;
}

export function verifySignedToken(token: string, secret: string): SessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = sign(encoded, secret);
  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (!parsed.userId || !parsed.email || typeof parsed.exp !== "number") return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getServerSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ACCESS_COOKIE)?.value;
  if (!token) return null;
  const { SESSION_SECRET } = getServerEnv();
  return verifySignedToken(token, SESSION_SECRET);
}

export async function setSessionCookies(
  user: Omit<SessionPayload, "exp">,
  rememberMe = false,
): Promise<void> {
  const { SESSION_SECRET } = getServerEnv();
  const now = Date.now();
  const accessTtlMs = 15 * 60 * 1000;
  const refreshTtlMs = (rememberMe ? 30 : 1) * 24 * 60 * 60 * 1000;

  const accessToken = createSignedToken({ ...user, exp: now + accessTtlMs }, SESSION_SECRET);
  const refreshToken = createSignedToken({ ...user, exp: now + refreshTtlMs }, SESSION_SECRET);

  const isProd = process.env.NODE_ENV === "production";
  const cookieStore = await cookies();

  cookieStore.set(ACCESS_COOKIE, accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: Math.floor(accessTtlMs / 1000),
  });

  cookieStore.set(REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: Math.floor(refreshTtlMs / 1000),
  });
}

export async function refreshSessionFromCookie(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;
  if (!refreshToken) return null;

  const { SESSION_SECRET } = getServerEnv();
  const payload = verifySignedToken(refreshToken, SESSION_SECRET);
  if (!payload) return null;

  const user: Omit<SessionPayload, "exp"> = {
    userId: payload.userId,
    organizationId: payload.organizationId,
    name: payload.name,
    email: payload.email,
    role: payload.role,
    canViewCosts: payload.canViewCosts,
  };
  await setSessionCookies(user, true);
  return { ...user, exp: Date.now() + 15 * 60 * 1000 };
}

export async function clearSessionCookies(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ACCESS_COOKIE);
  cookieStore.delete(REFRESH_COOKIE);
}
