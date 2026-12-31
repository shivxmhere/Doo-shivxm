"use client";

import { runAiTask } from "@/lib/aiRouter";
import { addDays, getMondayOfDate } from "@/lib/weeklyAnalytics";
import { AppData, SongPlayLog, SongVibe } from "@/types/tracker";
import {
  Disc3,
  Flame,
  Headphones,
  Music,
  Plus,
  Repeat,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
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

  const monday = useMemo(() => getMondayOfDate(today), [today]);
  const monthPrefix = today.slice(0, 7); // YYYY-MM

  const stats = useMemo(() => {
    const todayPlays = songs.filter((s) => s.date === today);
    const weekPlays = songs.filter((s) => s.date >= monday && s.date <= today);
    const monthPlays = songs.filter((s) => s.date.startsWith(monthPrefix));

    // Group by title + artist (case-insensitive) for repeat leaderboard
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
          durationMinutes: s.durationMinutes || 3.5,
          count: 1,
          todayCount: s.date === today ? 1 : 0,
        });
      }
    }

    const leaderboard = Array.from(counts.values()).sort(
      (a, b) => b.count - a.count
    );
    const topSong = leaderboard[0] ?? null;

    // Dominant vibe
    const vibeCounts: Record<string, number> = {};
    for (const s of songs) {
      vibeCounts[s.vibe] = (vibeCounts[s.vibe] ?? 0) + 1;
    }
    const topVibe =
      Object.entries(vibeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ??
      "Deep Focus";

    const totalMinutes = songs.reduce(
      (acc, s) => acc + (s.durationMinutes || 3.5),
      0
    );

    // Last 7 days chart
    const chartData = Array.from({ length: 7 }).map((_, i) => {
      const d = addDays(today || "2026-12-31", -(6 - i));
      const plays = songs.filter((s) => s.date === d).length;
      return {
        day: d.slice(5),
        plays,
      };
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

  // Rule-based self-insight from listening behavior
  const personalitySummary = useMemo(() => {
    if (songs.length === 0) {
      return "Log your first song or tap +1 Replay on your favorite tracks to unlock your Music Identity & Repeat Profile.";
    }
    const top = stats.topSong;
    const repeatRatio = top ? Math.round((top.count / songs.length) * 100) : 0;
    const style =
      repeatRatio >= 35
        ? `Repeat Loyalist (${repeatRatio}% of plays on "${top?.title}") — you lock into a single high-energy loop to enter flow state fast.`
        : `Dynamic Explorer — you rotate tracks to match shifting ${stats.topVibe} energy blocks.`;
    return `${style} Dominant vibe: ${stats.topVibe}.`;
  }, [songs.length, stats.topSong, stats.topVibe]);

  const logSong = (
    songTitle: string,
    songArtist: string,
    songVibe: SongVibe,
    mins: number
  ) => {
    const entry: SongPlayLog = {
      id: `song-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: today,
      timestamp: new Date().toISOString(),
      title: songTitle.trim(),
      artist: songArtist.trim() || "Unknown Artist",
      vibe: songVibe,
      durationMinutes: Math.max(1, mins || 4),
    };
    onUpdateData((prev) => ({
      ...prev,
      songLogs: [entry, ...(prev.songLogs ?? [])],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    logSong(title, artist, vibe, Number(durationMinutes) || 4);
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

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="glass-card rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-[#4F46E5]/15 text-[#4338CA] dark:text-[#A5B4FC] flex items-center justify-center shrink-0">
            <Headphones className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold">
              Music &amp; Repeat Tracker
            </h2>
            <p className="text-xs text-[#433E68] dark:text-[#B4BCE0] break-words">
              Track songs played Today, Weekly &amp; Monthly + discover what your
              repeat loops say about you.
            </p>
          </div>
        </div>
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
          <h3 className="text-sm font-extrabold">Log a Song You&apos;re Playing</h3>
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
          <Plus className="w-4 h-4" /> Log Song Play
        </button>
      </form>

      {/* Most Repeated Song + What Your Music Says About You */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* On Repeat #1 & Leaderboard */}
        <div className="glass-card rounded-3xl p-5 space-y-3 border-l-4 border-l-[#4F46E5]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Repeat className="w-5 h-5 text-[#4F46E5]" />
              <h3 className="text-sm font-extrabold">
                Most Repeated Songs (Tap +1 to Replay)
              </h3>
            </div>
          </div>

          {stats.topSong ? (
            <div className="rounded-2xl p-3.5 bg-gradient-to-r from-[#4338CA] to-[#5B62F6] text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Disc3 className="w-8 h-8 animate-spin shrink-0" />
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
              </div>
              <button
                onClick={() =>
                  logSong(
                    stats.topSong!.title,
                    stats.topSong!.artist,
                    stats.topSong!.vibe,
                    stats.topSong!.durationMinutes
                  )
                }
                className="px-3 py-1.5 rounded-full bg-white text-[#362F8F] text-xs font-extrabold shrink-0 cursor-pointer"
              >
                +1 Replay
              </button>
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
                <button
                  onClick={() =>
                    logSong(
                      item.title,
                      item.artist,
                      item.vibe,
                      item.durationMinutes
                    )
                  }
                  className="px-2.5 py-1 rounded-full bg-[#4F46E5]/15 text-[#4338CA] dark:text-[#A5B4FC] text-[11px] font-extrabold shrink-0 cursor-pointer"
                >
                  +1
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Self-Insight & 7-Day Listening Chart */}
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
                <Sparkles className={`w-3 h-3 ${aiLoading ? "animate-spin" : ""}`} />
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
