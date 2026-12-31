import { NextRequest, NextResponse } from "next/server";

export interface IngestedTrack {
  id: string;
  title: string;
  artist: string;
  durationMinutes: number;
  timestamp: string;
  date: string;
}

// Ephemeral server buffer for recent webhook events (until synced by client IndexedDB)
const globalForMusic = globalThis as unknown as {
  __dooShvXmMusicBuffer?: IngestedTrack[];
};
const buffer = (globalForMusic.__dooShvXmMusicBuffer ??= []);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const title = String(body.title || body.track || "").trim();
    if (!title) {
      return NextResponse.json(
        { ok: false, error: "Missing song title" },
        { status: 400 }
      );
    }
    const artist = String(body.artist || "Unknown Artist").trim();
    const durationMinutes = Math.max(1, Number(body.durationMinutes ?? 4));
    const now = new Date();
    const entry: IngestedTrack = {
      id: `wh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      artist,
      durationMinutes,
      timestamp: now.toISOString(),
      date: now.toISOString().slice(0, 10),
    };
    buffer.unshift(entry);
    if (buffer.length > 50) buffer.length = 50;

    return NextResponse.json({ ok: true, synced: entry });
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
    tracks: buffer,
  });
}
