import { NextRequest, NextResponse } from "next/server";

export interface IngestedHealth {
  date: string;
  steps: number;
  screenTimeMinutes: number;
  updatedAt: string;
}

const globalForHealth = globalThis as unknown as {
  __dooShvXmHealthLatest?: IngestedHealth;
};

/**
 * Webhook / Bridge ingest endpoint for Android Health Connect / Google Fit / MacroDroid / Tasker.
 * Accepts POST JSON: { date?: "YYYY-MM-DD", steps: number, screenTimeMinutes?: number }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const steps = Math.max(0, Math.round(Number(body.steps ?? 0)));
    const screenTimeMinutes = Math.max(
      0,
      Math.round(Number(body.screenTimeMinutes ?? 0))
    );
    const date =
      typeof body.date === "string" && body.date
        ? body.date
        : new Date().toISOString().slice(0, 10);

    const payload: IngestedHealth = {
      date,
      steps,
      screenTimeMinutes,
      updatedAt: new Date().toISOString(),
    };
    globalForHealth.__dooShvXmHealthLatest = payload;

    return NextResponse.json({
      ok: true,
      status: "Synced",
      received: payload,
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
    latest: globalForHealth.__dooShvXmHealthLatest ?? null,
    endpoint: "/api/ingest/health",
    method: "POST",
    expectedPayload: {
      date: "YYYY-MM-DD",
      steps: 8500,
      screenTimeMinutes: 195,
    },
  });
}
