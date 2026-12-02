import { NextResponse } from "next/server";
import { z } from "zod";
import { publicEnv } from "@/lib/env";
import { setSessionCookies } from "@/lib/auth/session";
import { verifyMockCredentials } from "@/lib/auth/mock-credentials";

const loginBodySchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
  rememberMe: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json(
      { title: "Invalid request", detail: "Malformed JSON body.", status: 400 },
      { status: 400 },
    );
  }

  const parsed = loginBodySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        title: "Validation failed",
        detail: "Please provide a valid email address and password.",
        status: 400,
      },
      { status: 400 },
    );
  }

  if (publicEnv.NEXT_PUBLIC_DATA_MODE === "api") {
    return NextResponse.json(
      {
        title: "API mode not connected",
        detail: "Backend auth endpoint is not yet connected.",
        status: 501,
      },
      { status: 501 },
    );
  }

  const user = verifyMockCredentials(parsed.data.email, parsed.data.password);
  if (!user) {
    return NextResponse.json(
      {
        title: "Authentication failed",
        detail: "Invalid email or password.",
        status: 401,
      },
      { status: 401 },
    );
  }

  await setSessionCookies(user, parsed.data.rememberMe);

  return NextResponse.json({
    user: {
      userId: user.userId,
      organizationId: user.organizationId,
      name: user.name,
      email: user.email,
      role: user.role,
      canViewCosts: user.canViewCosts,
    },
  });
}
