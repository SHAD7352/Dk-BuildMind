import { NextResponse } from "next/server";
import { refreshSessionFromCookie } from "@/lib/auth/session";

export async function POST() {
  const session = await refreshSessionFromCookie();
  if (!session) {
    return NextResponse.json(
      { title: "Unauthorized", detail: "Session refresh failed.", status: 401 },
      { status: 401 },
    );
  }

  return NextResponse.json({
    user: {
      userId: session.userId,
      organizationId: session.organizationId,
      name: session.name,
      email: session.email,
      role: session.role,
      canViewCosts: session.canViewCosts,
    },
  });
}
