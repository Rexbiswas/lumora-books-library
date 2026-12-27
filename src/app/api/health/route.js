import { NextResponse } from "next/server";
import { getDatabaseStatus } from "@backend/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const dbStatus = await getDatabaseStatus();
    const isHealthy = dbStatus.state === "connected";

    return NextResponse.json(
      {
        success: isHealthy,
        status: isHealthy ? "healthy" : "degraded",
        database: dbStatus.state,
        timestamp: new Date().toISOString(),
      },
      { status: isHealthy ? 200 : 503 }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        status: "unhealthy",
        database: "disconnected",
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
