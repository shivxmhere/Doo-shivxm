import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const user = searchParams.get("user")?.trim();
  const apiKey =
    searchParams.get("key")?.trim() || process.env.LASTFM_API_KEY || "";

  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Missing Last.fm username" },
      { status: 400 }
    );
  }
  if (!apiKey) {
    return NextResponse.json(
      { ok: false, error: "Missing Last.fm API key" },
      { status: 400 }
    );
  }

  try {
    const url = `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${encodeURIComponent(
      user
    )}&api_key=${encodeURIComponent(apiKey)}&format=json&limit=15`;
    const res = await fetch(url, { next: { revalidate: 30 } });
    if (!res.ok) throw new Error(`Last.fm ${res.status}`);
    const json = await res.json();
    const rawTracks = json?.recenttracks?.track ?? [];
    const tracks = (Array.isArray(rawTracks) ? rawTracks : [rawTracks]).map(
      (t: {
        name?: string;
        artist?: { "#text"?: string };
        date?: { uts?: string };
        "@attr"?: { nowplaying?: string };
      }) => ({
        title: t.name || "Unknown",
        artist: t.artist?.["#text"] || "Unknown Artist",
        nowPlaying: t["@attr"]?.nowplaying === "true",
        uts: t.date?.uts ? Number(t.date.uts) : Math.floor(Date.now() / 1000),
      })
    );

    return NextResponse.json({ ok: true, tracks });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Last.fm fetch failed",
      },
      { status: 500 }
    );
  }
}
