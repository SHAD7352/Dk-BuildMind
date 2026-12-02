import { NextResponse } from "next/server";
import { z } from "zod";

const bodySchema = z.object({
  email: z.string().trim().email(),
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

  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { title: "Validation failed", detail: "Please enter a valid email address.", status: 400 },
      { status: 400 },
    );
  }

  // Never disclose whether an account exists in password reset responses.
  return NextResponse.json({
    status: "accepted",
    message: "If an account exists for that email, reset instructions have been queued.",
  });
}
