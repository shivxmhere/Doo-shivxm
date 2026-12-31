"use client";

import { runAiTask } from "@/lib/aiRouter";
import { addDays, getMondayOfDate } from "@/lib/weeklyAnalytics";
import { AppData, SongPlayLog, SongVibe } from "@/types/tracker";
import {
  Check,
  Copy,
  Disc3,
  Flame,
  Headphones,
  Music,
  Pause,
  Play,
  Plus,
  Radio,
  RefreshCw,
  Repeat,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface MusicTrackerViewProps {
  data: AppData;
  onUpdateData: (updater: (prev: AppData) => AppData) => void;
}

const VIBES: SongVibe[] = [
  "Gym Hype",
  "Deep Focus",
  "Trading Calm",
  "Chill / Drive",
  "Late Night",
];

export function MusicTrackerView({
  data,
  onUpdateData,
}: MusicTrackerViewProps) {
  const today = data.currentDate;
  const songs = useMemo(() => data.songLogs ?? [], [data.songLogs]);

  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [vibe, setVibe] = useState<SongVibe>("Gym Hype");
  const [durationMinutes, setDurationMinutes] = useState("4");
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Futuristic Live Deck state (local audio + auto-counting timer)
  const [deckTitle, setDeckTitle] = useState("");
  const [deckArtist, setDeckArtist] = useState("");
  const [deckVibe, setDeckVibe] = useState<SongVibe>("Deep Focus");
  const [deckDurationSec, setDeckDurationSec] = useState(240);
  const [deckElapsedSec, setDeckElapsedSec] = useState(0);
  const [deckPlaying, setDeckPlaying] = useState(false);
  const [deckAutoLoop, setDeckAutoLoop] = useState(true);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  // 24/7 Background Bridge (Webhook + Last.fm)
  const [showBridge, setShowBridge] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [lastfmUser, setLastfmUser] = useState(() =>
    typeof window !== "undefined"
      ? window.localStorage.getItem("doo_lastfm_user") ?? ""
      : ""
  );
  const [lastfmKey, setLastfmKey] = useState(() =>
    typeof window !== "undefined"
      ? window.localStorage.getItem("doo_lastfm_key") ?? ""
      : ""
  );

  const logSong = useCallback(
    (
      songTitle: string,
      songArtist: string,
      songVibe: SongVibe,
      mins: number,
      customId?: string
    ) => {
      const entry: SongPlayLog = {
        id:
          customId ??
          `song-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date: today,
        timestamp: new Date().toISOString(),
        title: songTitle.trim(),
        artist: songArtist.trim() || "Unknown Artist",
        vibe: songVibe,
        durationMinutes: Math.max(1, Math.round(mins) || 4),
      };
      onUpdateData((prev) => {
        const existing = prev.songLogs ?? [];
        if (customId && existing.some((s) => s.id === customId)) return prev;
        return {
          ...prev,
          songLogs: [entry, ...existing],
        };
      });
    },
    [today, onUpdateData]
  );

  // Pull any tracks queued by MacroDroid/Tasker webhook on mount
  const pullWebhookTracks = useCallback(async () => {
    try {
      const res = await fetch("/api/ingest/music");
      const json = await res.json();
      if (json?.ok && Array.isArray(json.tracks) && json.tracks.length > 0) {
        let added = 0;
        onUpdateData((prev) => {
          const existingIds = new Set((prev.songLogs ?? []).map((s) => s.id));
          const fresh: SongPlayLog[] = [];
          for (const t of json.tracks) {
            if (!existingIds.has(t.id)) {
              added += 1;
              fresh.push({
                id: t.id,
                date: t.date || prev.currentDate,
                timestamp: t.timestamp,
                title: t.title,
                artist: t.artist,
                vibe: "Deep Focus",
                durationMinutes: t.durationMinutes || 4,
              });
            }
          }
          if (fresh.length === 0) return prev;
          return {
            ...prev,
            songLogs: [...fresh, ...(prev.songLogs ?? [])],
          };
        });
        if (added > 0) setSyncStatus(`Synced ${added} background track(s)!`);
      }
    } catch {
      // offline
    }
  }, [onUpdateData]);

  useEffect(() => {
    let active = true;
    fetch("/api/ingest/music")
      .then((r) => r.json())
      .then((json) => {
        if (!active || !json?.ok || !Array.isArray(json.tracks) || json.tracks.length === 0) return;
        let added = 0;
        onUpdateData((prev) => {
          const existingIds = new Set((prev.songLogs ?? []).map((s) => s.id));
          const fresh: SongPlayLog[] = [];
          for (const t of json.tracks) {
            if (!existingIds.has(t.id)) {
              added += 1;
              fresh.push({
                id: t.id,
                date: t.date || prev.currentDate,
                timestamp: t.timestamp,
                title: t.title,
                artist: t.artist,
                vibe: "Deep Focus",
                durationMinutes: t.durationMinutes || 4,
              });
            }
          }
          if (fresh.length === 0) return prev;
          return { ...prev, songLogs: [...fresh, ...(prev.songLogs ?? [])] };
        });
        if (added > 0) setSyncStatus(`Synced ${added} background track(s)!`);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [onUpdateData]);

  // Live Deck timer + auto-increment on completion
  useEffect(() => {
    if (!deckPlaying || !deckTitle) return;
    const id = setInterval(() => {
      setDeckElapsedSec((prev) => {
        if (prev + 1 >= deckDurationSec) {
          logSong(
            deckTitle,
            deckArtist,
            deckVibe,
            Math.max(1, Math.round(deckDurationSec / 60))
          );
          if (!deckAutoLoop) {
            setDeckPlaying(false);
            return 0;
          }
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [
    deckPlaying,
    deckTitle,
    deckArtist,
    deckVibe,
    deckDurationSec,
    deckAutoLoop,
    logSong,
  ]);

  // Media Session lock-screen metadata when playing audio in Doo ShvXm
  useEffect(() => {
    if (
      typeof navigator !== "undefined" &&
      "mediaSession" in navigator &&
      deckTitle
    ) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: deckTitle,
          artist: deckArtist || "Doo ShvXm Live Deck",
          album: "Doo ShvXm",
        });
      } catch {
        // ignore
      }
    }
  }, [deckTitle, deckArtist]);

  const monday = useMemo(() => getMondayOfDate(today), [today]);
  const monthPrefix = today.slice(0, 7);

  const stats = useMemo(() => {
    const todayPlays = songs.filter((s) => s.date === today);
    const weekPlays = songs.filter((s) => s.date >= monday && s.date <= today);
    const monthPlays = songs.filter((s) => s.date.startsWith(monthPrefix));

    const counts = new Map<
      string,
      {
        key: string;
        title: string;
        artist: string;
        vibe: SongVibe;
        durationMinutes: number;
        count: number;
        todayCount: number;
      }
    >();

    for (const s of songs) {
      const k = `${s.title.trim().toLowerCase()}::${s.artist
        .trim()
        .toLowerCase()}`;
      const existing = counts.get(k);
      if (existing) {
        existing.count += 1;
        if (s.date === today) existing.todayCount += 1;
      } else {
        counts.set(k, {
          key: k,
          title: s.title,
          artist: s.artist || "Unknown Artist",
          vibe: s.vibe,
          durationMinutes: s.durationMinutes || 4,
          count: 1,
          todayCount: s.date === today ? 1 : 0,
        });
      }
    }

    const leaderboard = Array.from(counts.values()).sort(
      (a, b) => b.count - a.count
    );
    const topSong = leaderboard[0] ?? null;

    const vibeCounts: Record<string, number> = {};
    for (const s of songs) {
      vibeCounts[s.vibe] = (vibeCounts[s.vibe] ?? 0) + 1;
    }
    const topVibe =
      Object.entries(vibeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ??
      "Deep Focus";

    const totalMinutes = songs.reduce(
      (acc, s) => acc + (s.durationMinutes || 4),
      0
    );

    const chartData = Array.from({ length: 7 }).map((_, i) => {
      const d = addDays(today || "2026-12-31", -(6 - i));
      const plays = songs.filter((s) => s.date === d).length;
      return { day: d.slice(5), plays };
    });

    return {
      todayCount: todayPlays.length,
      weekCount: weekPlays.length,
      monthCount: monthPlays.length,
      totalHours: (totalMinutes / 60).toFixed(1),
      leaderboard,
      topSong,
      topVibe,
      chartData,
    };
  }, [songs, today, monday, monthPrefix]);

  const personalitySummary = useMemo(() => {
    if (songs.length === 0) {
      return "Start a track in the Live Deck, drop an audio file, or connect Last.fm / MacroDroid 24/7 sync to build your Music Identity.";
    }
    const top = stats.topSong;
    const repeatRatio = top ? Math.round((top.count / songs.length) * 100) : 0;
    const style =
      repeatRatio >= 35
        ? `Repeat Loyalist (${repeatRatio}% on "${top?.title}") — you lock into a single high-energy loop to enter deep flow.`
        : `Dynamic Explorer — you rotate tracks to match shifting ${stats.topVibe} energy blocks.`;
    return `${style} Dominant vibe: ${stats.topVibe}.`;
  }, [songs.length, stats.topSong, stats.topVibe]);

  const startLiveDeck = (
    songTitle: string,
    songArtist: string,
    songVibe: SongVibe,
    mins: number
  ) => {
    setDeckTitle(songTitle);
    setDeckArtist(songArtist);
    setDeckVibe(songVibe);
    setDeckDurationSec(Math.max(30, Math.round(mins * 60)));
    setDeckElapsedSec(0);
    setDeckPlaying(true);
  };

  const handleLoadAudioFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\.[^/.]+$/, "");
    setAudioUrl(url);
    setDeckTitle(cleanName);
    setDeckArtist("Local Audio");
    setDeckVibe(vibe);
    setDeckElapsedSec(0);
    setDeckPlaying(true);
    logSong(cleanName, "Local Audio", vibe, 4);
    e.target.value = "";
  };

  const handleSyncLastfm = async () => {
    if (!lastfmUser.trim() || !lastfmKey.trim()) {
      setSyncStatus("Enter both Last.fm username and API key.");
      return;
    }
    window.localStorage.setItem("doo_lastfm_user", lastfmUser.trim());
    window.localStorage.setItem("doo_lastfm_key", lastfmKey.trim());
    setSyncStatus("Syncing Last.fm...");
    try {
      const res = await fetch(
        `/api/music/lastfm?user=${encodeURIComponent(
          lastfmUser.trim()
        )}&key=${encodeURIComponent(lastfmKey.trim())}`
      );
      const json = await res.json();
      if (!json?.ok || !Array.isArray(json.tracks)) {
        setSyncStatus(json?.error || "Last.fm sync failed.");
        return;
      }
      let added = 0;
      for (const t of json.tracks) {
        if (t.nowPlaying) {
          setDeckTitle(t.title);
          setDeckArtist(t.artist);
        }
        const id = `lfm-${t.uts}-${t.title.slice(0, 12)}`;
        logSong(t.title, t.artist, "Deep Focus", 4, id);
        added += 1;
      }
      setSyncStatus(`Synced ${added} tracks from Last.fm!`);
    } catch {
      setSyncStatus("Network error syncing Last.fm.");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const mins = Number(durationMinutes) || 4;
    logSong(title, artist, vibe, mins);
    startLiveDeck(title.trim(), artist.trim() || "Unknown Artist", vibe, mins);
    setTitle("");
    setArtist("");
  };

  const handleAiPersonality = async () => {
    if (songs.length === 0) return;
    setAiLoading(true);
    const top3 = stats.leaderboard
      .slice(0, 3)
      .map((s) => `${s.title} by ${s.artist} (${s.count}x, ${s.vibe})`)
      .join("; ");
    const prompt = `Based on my listening data — Today: ${stats.todayCount} songs, Week: ${stats.weekCount}, Month: ${stats.monthCount}, Top repeated: ${top3}, Dominant vibe: ${stats.topVibe} — tell me in 2 punchy sentences what my music habits reveal about my psychology, focus, and discipline.`;
    const res = await runAiTask("weekly_coach", prompt, data);
    setAiInsight(res.text);
    setAiLoading(false);
  };

  const fmtSec = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(
      2,
      "0"
    )}`;

  return (
    <div className="space-y-5 w-full max-w-full overflow-hidden">
      {/* Futuristic Live Now-Playing Deck */}
      <div className="rounded-3xl p-5 bg-gradient-to-br from-[#2E267A] via-[#4338CA] to-[#312E81] text-white shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-[#00E1FF] animate-pulse" />
            <span className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-indigo-200">
              Futuristic Live Audio Deck
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => audioInputRef.current?.click()}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-[11px] font-bold cursor-pointer"
            >
              <Upload className="w-3 h-3" /> Play Local MP3
            </button>
            <input
              ref={audioInputRef}
              type="file"
              accept="audio/*"
              onChange={handleLoadAudioFile}
              className="hidden"
            />
            <button
              onClick={() => setShowBridge((v) => !v)}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#00E1FF]/20 text-[#7DF3FF] text-[11px] font-bold cursor-pointer"
            >
              <Headphones className="w-3 h-3" /> 24/7 Spotify/YT Sync
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center shrink-0 ${
                deckPlaying ? "ring-2 ring-[#00E1FF]" : ""
              }`}
            >
              <Disc3
                className={`w-8 h-8 text-[#00E1FF] ${
                  deckPlaying ? "animate-spin" : ""
                }`}
              />
            </div>
            <div className="min-w-0">
              <p className="text-base font-extrabold truncate">
                {deckTitle || "No active track in Live Deck"}
              </p>
              <p className="text-xs text-indigo-200 truncate">
                {deckTitle
                  ? `${deckArtist || "Unknown"} • ${fmtSec(
                      deckElapsedSec
                    )} / ${fmtSec(deckDurationSec)} (Auto-counts on loop)`
                  : "Log a song below, drop an MP3, or tap Play on any track"}
              </p>
            </div>
          </div>

          {deckTitle && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  const next = !deckPlaying;
                  setDeckPlaying(next);
                  if (audioRef.current) {
                    if (next) audioRef.current.play().catch(() => {});
                    else audioRef.current.pause();
                  }
                }}
                className="w-10 h-10 rounded-full bg-white text-[#312E81] flex items-center justify-center shadow-md cursor-pointer"
              >
                {deckPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4 fill-current" />
                )}
              </button>
              <button
                onClick={() => setDeckAutoLoop((v) => !v)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold cursor-pointer ${
                  deckAutoLoop
                    ? "bg-[#00E1FF] text-[#171433]"
                    : "bg-white/15 text-white"
                }`}
              >
                Loop: {deckAutoLoop ? "ON" : "OFF"}
              </button>
              <button
                onClick={() =>
                  logSong(
                    deckTitle,
                    deckArtist,
                    deckVibe,
                    Math.max(1, Math.round(deckDurationSec / 60))
                  )
                }
                className="px-3 py-1.5 rounded-full bg-white/20 text-white text-[11px] font-bold cursor-pointer"
              >
                +1 Count
              </button>
            </div>
          )}
        </div>

        {audioUrl && (
          <audio
            ref={audioRef}
            src={audioUrl}
            autoPlay
            loop={deckAutoLoop}
            onEnded={() => {
              logSong(deckTitle, deckArtist, deckVibe, 4);
            }}
            controls
            className="w-full h-9 opacity-90"
          />
        )}

        {/* 24/7 Background Sync Drawer (Last.fm + Android MacroDroid Webhook) */}
        {showBridge && (
          <div className="rounded-2xl p-4 bg-black/25 border border-white/15 space-y-3 text-xs">
            <p className="text-indigo-100 leading-relaxed">
              <strong>Why Chrome needs a bridge:</strong> Android/iOS browsers
              block websites from silently reading other apps (Spotify/YouTube
              Music) for privacy. Connect either <strong>Last.fm</strong>{" "}
              (auto-scrobbles Spotify/YT Music 24/7) or{" "}
              <strong>MacroDroid/Tasker</strong> below:
            </p>

            {/* Last.fm Sync */}
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={lastfmUser}
                onChange={(e) => setLastfmUser(e.target.value)}
                placeholder="Last.fm username"
                className="flex-1 min-w-[120px] rounded-xl px-3 py-1.5 bg-white/15 text-white placeholder:text-indigo-200"
              />
              <input
                type="password"
                value={lastfmKey}
                onChange={(e) => setLastfmKey(e.target.value)}
                placeholder="Last.fm API key"
                className="flex-1 min-w-[120px] rounded-xl px-3 py-1.5 bg-white/15 text-white placeholder:text-indigo-200"
              />
              <button
                onClick={handleSyncLastfm}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-[#00E1FF] text-[#171433] font-extrabold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Sync Last.fm
              </button>
            </div>

            {/* MacroDroid / Tasker Webhook */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10">
              <span className="text-[11px] text-indigo-200 break-all">
                Webhook POST:{" "}
                <code>https://doo-shvxm.vercel.app/api/ingest/music</code>
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(
                      "https://doo-shvxm.vercel.app/api/ingest/music"
                    );
                    setCopiedWebhook(true);
                    setTimeout(() => setCopiedWebhook(false), 1800);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 text-[11px] font-bold cursor-pointer"
                >
                  {copiedWebhook ? (
                    <Check className="w-3 h-3" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  {copiedWebhook ? "Copied" : "Copy URL"}
                </button>
                <button
                  onClick={pullWebhookTracks}
                  className="px-2.5 py-1 rounded-lg bg-white/20 text-[11px] font-bold cursor-pointer"
                >
                  Pull Queue
                </button>
              </div>
            </div>

            {syncStatus && (
              <p className="text-[11px] font-bold text-[#7DF3FF]">
                {syncStatus}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Today / Weekly / Monthly / Hours KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="glass-card rounded-3xl p-4">
          <span className="text-xs font-bold text-[#433E68] dark:text-[#B4BCE0]">
            Today
          </span>
          <p className="text-2xl sm:text-3xl font-extrabold mt-1">
            {stats.todayCount}
          </p>
          <p className="text-[11px] font-bold text-[#4338CA] dark:text-[#A5B4FC]">
            songs played
          </p>
        </div>

        <div className="glass-card rounded-3xl p-4">
          <span className="text-xs font-bold text-[#433E68] dark:text-[#B4BCE0]">
            This Week
          </span>
          <p className="text-2xl sm:text-3xl font-extrabold mt-1">
            {stats.weekCount}
          </p>
          <p className="text-[11px] font-bold text-[#FF6B35]">songs played</p>
        </div>

        <div className="glass-card rounded-3xl p-4">
          <span className="text-xs font-bold text-[#433E68] dark:text-[#B4BCE0]">
            This Month
          </span>
          <p className="text-2xl sm:text-3xl font-extrabold mt-1">
            {stats.monthCount}
          </p>
          <p className="text-[11px] font-bold text-[#00A8D6]">songs played</p>
        </div>

        <div className="glass-card rounded-3xl p-4">
          <span className="text-xs font-bold text-[#433E68] dark:text-[#B4BCE0]">
            Listening Time
          </span>
          <p className="text-2xl sm:text-3xl font-extrabold mt-1">
            {stats.totalHours}h
          </p>
          <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-300">
            total logged
          </p>
        </div>
      </div>

      {/* Quick Log Song Form */}
      <form
        onSubmit={handleSubmit}
        className="glass-card rounded-3xl p-4 sm:p-5 space-y-3"
      >
        <div className="flex items-center gap-2">
          <Music className="w-4 h-4 text-[#4338CA]" />
          <h3 className="text-sm font-extrabold">
            Log &amp; Start Track in Live Deck
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Song title..."
            className="sm:col-span-2 text-xs rounded-2xl px-3.5 py-2.5 bg-white/85 dark:bg-white/10"
          />
          <input
            type="text"
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            placeholder="Artist (optional)"
            className="text-xs rounded-2xl px-3.5 py-2.5 bg-white/85 dark:bg-white/10"
          />
          <div className="flex gap-2">
            <select
              value={vibe}
              onChange={(e) => setVibe(e.target.value as SongVibe)}
              className="flex-1 text-xs font-bold rounded-2xl px-3 py-2.5 bg-white/85 dark:bg-white/10"
            >
              {VIBES.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              max={60}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
              title="Minutes"
              className="w-16 text-xs rounded-2xl px-2.5 py-2.5 bg-white/85 dark:bg-white/10 text-center"
            />
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#4F46E5] text-white text-xs font-bold glow-indigo cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Log &amp; Play in Deck
        </button>
      </form>

      {/* Most Repeated Song + What Your Music Says About You */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass-card rounded-3xl p-5 space-y-3 border-l-4 border-l-[#4F46E5]">
          <div className="flex items-center gap-2">
            <Repeat className="w-5 h-5 text-[#4F46E5]" />
            <h3 className="text-sm font-extrabold">
              Most Repeated Songs (Tap +1 or Play)
            </h3>
          </div>

          {stats.topSong ? (
            <div className="rounded-2xl p-3.5 bg-gradient-to-r from-[#4338CA] to-[#5B62F6] text-white flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-200">
                  #1 On Repeat • {stats.topSong.count} plays
                </p>
                <p className="text-sm font-extrabold truncate">
                  {stats.topSong.title}
                </p>
                <p className="text-[11px] text-indigo-100 truncate">
                  {stats.topSong.artist} • {stats.topSong.vibe}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() =>
                    startLiveDeck(
                      stats.topSong!.title,
                      stats.topSong!.artist,
                      stats.topSong!.vibe,
                      stats.topSong!.durationMinutes
                    )
                  }
                  className="px-2.5 py-1.5 rounded-full bg-[#00E1FF] text-[#171433] text-xs font-extrabold cursor-pointer"
                >
                  Play
                </button>
                <button
                  onClick={() =>
                    logSong(
                      stats.topSong!.title,
                      stats.topSong!.artist,
                      stats.topSong!.vibe,
                      stats.topSong!.durationMinutes
                    )
                  }
                  className="px-3 py-1.5 rounded-full bg-white text-[#362F8F] text-xs font-extrabold cursor-pointer"
                >
                  +1
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#433E68] dark:text-[#B4BCE0]">
              No songs logged yet.
            </p>
          )}

          <div className="space-y-2 max-h-56 overflow-y-auto">
            {stats.leaderboard.slice(1, 8).map((item, idx) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-2 rounded-2xl px-3 py-2 bg-white/70 dark:bg-white/5"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">
                    #{idx + 2} {item.title} — {item.artist}
                  </p>
                  <p className="text-[10px] font-semibold text-[#433E68] dark:text-[#B4BCE0]">
                    {item.count} total plays ({item.todayCount} today) •{" "}
                    {item.vibe}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() =>
                      startLiveDeck(
                        item.title,
                        item.artist,
                        item.vibe,
                        item.durationMinutes
                      )
                    }
                    className="px-2 py-1 rounded-full bg-[#00C4F0]/15 text-[#0284C7] text-[10px] font-extrabold cursor-pointer"
                  >
                    Play
                  </button>
                  <button
                    onClick={() =>
                      logSong(
                        item.title,
                        item.artist,
                        item.vibe,
                        item.durationMinutes
                      )
                    }
                    className="px-2.5 py-1 rounded-full bg-[#4F46E5]/15 text-[#4338CA] dark:text-[#A5B4FC] text-[11px] font-extrabold cursor-pointer"
                  >
                    +1
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="glass-card rounded-3xl p-5 space-y-3 border-l-4 border-l-[#FF6B35]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-[#FF6B35]" />
                <h3 className="text-sm font-extrabold">
                  What Your Music Says About You
                </h3>
              </div>
              <button
                onClick={handleAiPersonality}
                disabled={aiLoading || songs.length === 0}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#4F46E5]/15 text-[#4338CA] dark:text-[#A5B4FC] text-[11px] font-bold cursor-pointer disabled:opacity-40"
              >
                <Sparkles
                  className={`w-3 h-3 ${aiLoading ? "animate-spin" : ""}`}
                />
                {aiLoading ? "Analyzing..." : "AI Deep Read"}
              </button>
            </div>
            <p className="text-xs font-semibold leading-relaxed break-words">
              {aiInsight ?? personalitySummary}
            </p>
          </div>

          <div className="glass-card rounded-3xl p-5">
            <h3 className="text-sm font-extrabold mb-2">
              7-Day Listening Frequency
            </h3>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.chartData}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar
                    dataKey="plays"
                    name="Songs"
                    fill="#4F46E5"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Plays */}
      {songs.length > 0 && (
        <div className="glass-card rounded-3xl p-4 sm:p-5 space-y-2">
          <h3 className="text-sm font-extrabold">Recent Song Plays</h3>
          <div className="space-y-1.5 max-h-52 overflow-y-auto">
            {songs.slice(0, 15).map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-2 rounded-2xl px-3 py-2 bg-white/65 dark:bg-white/5 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-bold">{s.title}</span>{" "}
                  <span className="text-[#433E68] dark:text-[#B4BCE0]">
                    • {s.artist} ({s.vibe}, {s.date})
                  </span>
                </div>
                <button
                  onClick={() =>
                    onUpdateData((prev) => ({
                      ...prev,
                      songLogs: (prev.songLogs ?? []).filter(
                        (item) => item.id !== s.id
                      ),
                    }))
                  }
                  className="text-[#433E68] hover:text-rose-500 cursor-pointer shrink-0"
                  aria-label="Delete song log"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
