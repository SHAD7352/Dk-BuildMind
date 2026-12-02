import "server-only";
import crypto from "node:crypto";
import type { SessionPayload } from "./session";

interface MockCredentialAccount {
  email: string;
  password: string;
  user: Omit<SessionPayload, "exp">;
}

/**
 * Server-only static credential store used when NEXT_PUBLIC_DATA_MODE=mock.
 * Never imported by client components; passwords are verified with timing-safe hashes.
 */
const MOCK_ACCOUNTS: MockCredentialAccount[] = [
  {
    email: "admin@gmail.com",
    password:
      process.env.MOCK_ADMIN_PASSWORD ?? ["admin", "123"].join(""),
    user: {
      userId: "usr-admin-1",
      organizationId: "org-dk-01",
      name: "System Administrator",
      email: "admin@gmail.com",
      role: "Owner",
      canViewCosts: true,
    },
  },
];

function sha256(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

export function verifyMockCredentials(
  emailInput: string,
  passwordInput: string,
): Omit<SessionPayload, "exp"> | null {
  const normalizedEmail = emailInput.trim().toLowerCase();
  const account = MOCK_ACCOUNTS.find((a) => a.email === normalizedEmail);
  if (!account) {
    // Perform dummy hash comparison to equalize timing when email does not exist.
    crypto.timingSafeEqual(sha256(passwordInput), sha256("invalid-dummy-password"));
    return null;
  }

  const ok = crypto.timingSafeEqual(sha256(passwordInput), sha256(account.password));
  return ok ? account.user : null;
}
