import { describe, expect, it, vi } from "vitest";
import { sanitizeRedirectPath } from "../redirect";
import { loginSchema, resetPasswordSchema } from "@/features/auth";

vi.mock("server-only", () => ({}));

describe("auth security and validation helpers", () => {
  it("sanitizes post-login redirect paths against open redirects", () => {
    expect(sanitizeRedirectPath(undefined)).toBe("/dashboard");
    expect(sanitizeRedirectPath("https://evil.example")).toBe("/dashboard");
    expect(sanitizeRedirectPath("//evil.example/steal")).toBe("/dashboard");
    expect(sanitizeRedirectPath("/\\evil")).toBe("/dashboard");
    expect(sanitizeRedirectPath("/projects/proj-dxb-01/cost?asOf=2026-12-15")).toBe(
      "/projects/proj-dxb-01/cost?asOf=2026-12-15",
    );
  });

  it("creates and verifies HMAC-signed session tokens and rejects tampering/expiry", async () => {
    const { createSignedToken, verifySignedToken } = await import("../session");
    const secret = "test-secret-key-at-least-16-chars";
    const token = createSignedToken(
      {
        userId: "usr-1",
        organizationId: "org-1",
        name: "Admin",
        email: "admin@gmail.com",
        role: "Owner",
        canViewCosts: true,
        exp: Date.now() + 60_000,
      },
      secret,
    );

    const verified = verifySignedToken(token, secret);
    expect(verified?.email).toBe("admin@gmail.com");

    const tampered = `${token.slice(0, -2)}xx`;
    expect(verifySignedToken(tampered, secret)).toBeNull();
    expect(verifySignedToken(token, "wrong-secret-key-at-least-16")).toBeNull();

    const expiredToken = createSignedToken(
      {
        userId: "usr-1",
        organizationId: "org-1",
        name: "Admin",
        email: "admin@gmail.com",
        role: "Owner",
        canViewCosts: true,
        exp: Date.now() - 1_000,
      },
      secret,
    );
    expect(verifySignedToken(expiredToken, secret)).toBeNull();
  });

  it("validates login and reset password schemas", () => {
    expect(loginSchema.safeParse({ email: "admin@gmail.com", password: "x", rememberMe: false }).success).toBe(true);
    expect(loginSchema.safeParse({ email: "not-an-email", password: "", rememberMe: false }).success).toBe(false);

    expect(
      resetPasswordSchema.safeParse({ password: "Password1", confirmPassword: "Password1" }).success,
    ).toBe(true);
    expect(
      resetPasswordSchema.safeParse({ password: "Password1", confirmPassword: "Password2" }).success,
    ).toBe(false);
  });
});
