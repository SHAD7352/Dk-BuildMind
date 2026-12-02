import { NextResponse } from "next/server";
import { z } from "zod";

const bodySchema = z.object({
  token: z.string().trim().min(6),
  password: z
    .string()
    .min(8)
    .regex(/[A-Z]/)
    .regex(/[a-z]/)
    .regex(/[0-9]/),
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
      {
        title: "Validation failed",
        detail: "Reset token or password complexity requirements not met.",
        status: 400,
      },
      { status: 400 },
    );
  }

  return NextResponse.json({ status: "password_updated" });
}
