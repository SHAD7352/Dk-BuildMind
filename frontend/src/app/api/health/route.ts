import { NextResponse } from "next/server";
import { publicEnv } from "@/lib/env";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    app: publicEnv.NEXT_PUBLIC_APP_NAME,
    dataMode: publicEnv.NEXT_PUBLIC_DATA_MODE,
    timestamp: new Date().toISOString(),
  });
}
