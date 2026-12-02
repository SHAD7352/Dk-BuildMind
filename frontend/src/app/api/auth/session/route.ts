import { NextResponse } from "next/server";
import { getServerSession, refreshSessionFromCookie } from "@/lib/auth/session";

export async function GET() {
  let session = await getServerSession();
  if (!session) {
    session = await refreshSessionFromCookie();
  }

  if (!session) {
    return NextResponse.json(
      { title: "Unauthorized", detail: "No active session.", status: 401 },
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
