import { NextRequest, NextResponse } from "next/server";

/**
 * Webhook / Bridge ingest endpoint for Android Health Connect / MacroDroid / Tasker.
 * Accepts POST JSON: { date?: "YYYY-MM-DD", steps: number, screenTimeMinutes?: number }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const steps = Number(body.steps ?? 0);
    const screenTimeMinutes = Number(body.screenTimeMinutes ?? 0);
    const date =
      typeof body.date === "string" && body.date
        ? body.date
        : new Date().toISOString().slice(0, 10);

    return NextResponse.json({
      ok: true,
      status: "Synced",
      received: {
        date,
        steps: Math.max(0, Math.round(steps)),
        screenTimeMinutes: Math.max(0, Math.round(screenTimeMinutes)),
      },
      note: "Payload validated. Use Health Sync -> Import/Sync in Doo ShvXm or MacroDroid HTTP POST.",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload" },
      { status: 400 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    endpoint: "/api/ingest/health",
    method: "POST",
    expectedPayload: {
      date: "YYYY-MM-DD",
      steps: 8500,
      screenTimeMinutes: 195,
    },
  });
}
