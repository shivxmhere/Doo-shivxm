"use client";

import { addDays } from "@/lib/weeklyAnalytics";
import { AppData } from "@/types/tracker";
import {
  Award,
  Clock,
  Download,
  Dumbbell,
  Eye,
  EyeOff,
  Flame,
  Footprints,
  GraduationCap,
  Headphones,
  ShieldCheck,
  Utensils,
  X,
  Zap,
} from "lucide-react";
import Image from "next/image";
import { useMemo, useRef, useState } from "react";

interface InstagramReportModalProps {
  data: AppData;
  weekRange: string;
  completionPct: number;
  gymStreak: number;
  topWin: string;
  onClose: () => void;
}

type ReportScope = "day" | "week" | "month";

export function InstagramReportModal({
  data,
  weekRange,
  completionPct,
  gymStreak,
  topWin,
  onClose,
}: InstagramReportModalProps) {
  const [scope, setScope] = useState<ReportScope>("week");
  const [privacyMask, setPrivacyMask] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const today = data.currentDate || "2026-12-31";
  const monthPrefix = today.slice(0, 7);

  // Aggregate real data for Day / Week / Month
  const metrics = useMemo(() => {
    const historyEntries = Object.values(data.history);
    const scopeDates =
      scope === "day"
        ? [today]
        : scope === "week"
        ? Array.from({ length: 7 }, (_, i) => addDays(today, -(6 - i)))
        : historyEntries
            .filter((h) => h.date.startsWith(monthPrefix))
            .map((h) => h.date);

    const dateSet = new Set(scopeDates.length ? scopeDates : [today]);

    const stepsSum = Array.from(dateSet).reduce(
      (acc, d) => acc + (data.healthMetrics?.[d]?.steps ?? 0),
      0
    );
    const screenMins = Array.from(dateSet).reduce(
      (acc, d) => acc + (data.healthMetrics?.[d]?.screenTimeMinutes ?? 0),
      0
    );
    const focusMins = Array.from(dateSet).reduce((acc, d) => {
      if (d === today) return acc + data.todayFocusMinutes;
      return acc + (data.history[d]?.focusMinutes ?? 0);
    }, 0);

    const gymDays = Array.from(dateSet).filter((d) =>
      d === today
        ? data.tasks.some((t) => t.category === "Gym" && t.status === "done")
        : data.history[d]?.gymDone
    ).length;

    const foods = (data.foodLogs ?? []).filter((f) => dateSet.has(f.date));
    const totalCal = foods.reduce((a, f) => a + f.calories, 0);
    const totalPro = Math.round(foods.reduce((a, f) => a + f.proteinG, 0));

    const songs = (data.songLogs ?? []).filter((s) => dateSet.has(s.date));
    const vibeCounts: Record<string, number> = {};
    for (const s of songs) vibeCounts[s.vibe] = (vibeCounts[s.vibe] ?? 0) + 1;
    const topVibe =
      Object.entries(vibeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ??
      "Deep Focus";

    const scopePct =
      scope === "day"
        ? completionPct
        : (() => {
            const items = Array.from(dateSet)
              .map((d) => data.history[d])
              .filter(Boolean);
            if (items.length === 0) return completionPct;
            const avg =
              items.reduce(
                (acc, h) =>
                  acc +
                  (h.totalCount > 0
                    ? (h.completedCount / h.totalCount) * 100
                    : 0),
                0
              ) / items.length;
            return Math.round(avg);
          })();

    const tier =
      scopePct >= 80
        ? "S-Tier Momentum"
        : scopePct >= 60
        ? "A-Tier Execution"
        : scopePct >= 40
        ? "B-Tier Building"
        : "Reset & Push";

    const thoughtText =
      topWin ||
      (scopePct >= 75
        ? "Crushed 5:30 AM gym, stayed in fast-switch sprints, kept the mindset sharp."
        : "Showing up daily, adapting skipped blocks fast, and stacking momentum.");

    return {
      stepsSum,
      screenHours: `${Math.floor(screenMins / 60)}h ${screenMins % 60}m`,
      studyHours: `${(focusMins / 60).toFixed(1)}h Sprints`,
      gymDays,
      totalDays: dateSet.size,
      totalCal,
      totalPro,
      topVibe,
      songsCount: songs.length,
      scopePct,
      tier,
      thoughtText,
    };
  }, [data, scope, today, monthPrefix, completionPct, topWin]);

  const dateSubtitle =
    scope === "day"
      ? today
      : scope === "week"
      ? weekRange
      : new Date(`${today}T12:00:00`).toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        });

  const handleDownloadPng = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = 1080;
    const h = 1680;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#EEF1FA");
    grad.addColorStop(0.5, "#F6F8FE");
    grad.addColorStop(1, "#E2E8F8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const img = new window.Image();
    img.src = "/logo-mark.png";
    await new Promise<void>((res) => {
      img.onload = () => res();
      img.onerror = () => res();
    });

    const pad = 64;
    let y = 70;

    // Header Logo + Doo ShvXm
    if (img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(w / 2 - 220, y, 86, 86, 22);
      ctx.clip();
      ctx.drawImage(img, w / 2 - 220, y, 86, 86);
      ctx.restore();
    }
    ctx.fillStyle = "#362F8F";
    ctx.font = "800 50px sans-serif";
    ctx.fillText("Doo ShvXm", w / 2 - 110, y + 52);
    ctx.fillStyle = "#433E68";
    ctx.font = "700 18px sans-serif";
    ctx.fillText(
      (data.motto?.pinned ?? "FAST-SWITCH PRODUCTIVITY • GYM • TRADING").slice(0, 44),
      w / 2 - 110,
      y + 80
    );

    y += 125;
    // Scope & Date Pill
    ctx.fillStyle = "#4F46E5";
    ctx.beginPath();
    ctx.roundRect(w / 2 - 180, y, 360, 48, 24);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 22px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${scope.toUpperCase()} • ${dateSubtitle}`, w / 2, y + 32);
    ctx.textAlign = "left";

    y += 80;
    // Hero Tier Card
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.beginPath();
    ctx.roundRect(pad, y, w - pad * 2, 240, 36);
    ctx.fill();

    if (img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(pad + 32, y + 32, 176, 176, 36);
      ctx.clip();
      ctx.drawImage(img, pad + 32, y + 32, 176, 176);
      ctx.restore();
    }

    ctx.fillStyle = "#171433";
    ctx.font = "800 40px sans-serif";
    ctx.fillText(`👑 ${metrics.tier}`, pad + 240, y + 86);
    ctx.fillStyle = "#433E68";
    ctx.font = "600 25px sans-serif";
    ctx.fillText(metrics.thoughtText.slice(0, 46), pad + 240, y + 140);
    ctx.fillText(metrics.thoughtText.slice(46, 92), pad + 240, y + 178);

    y += 280;
    const cards = [
      { label: "Steps Walked", val: metrics.stepsSum.toLocaleString(), sub: "Daily Target", color: "#4F46E5" },
      { label: "Study Sprints", val: metrics.studyHours, sub: "IIT Patna CS & DA", color: "#4338CA" },
      { label: "Gym & Exercise", val: `${metrics.gymDays}/${metrics.totalDays} Days`, sub: `${gymStreak}d Streak`, color: "#FF6B35" },
      { label: "Music Top Vibe", val: metrics.topVibe, sub: `${metrics.songsCount} tracks logged`, color: "#7C3AED" },
      { label: "Nutrition & Fuel", val: `${metrics.totalCal} kcal`, sub: `${metrics.totalPro}g Protein`, color: "#10B981" },
      {
        label: "Screen Time & Focus",
        val: metrics.screenHours,
        sub: privacyMask ? "Wallet Masked" : `₹${(data.wallet?.totalBalanceInr ?? 0).toLocaleString()}`,
        color: "#00B4FF",
      },
    ];

    const cw = (w - pad * 2 - 28) / 2;
    const ch = 220;
    cards.forEach((c, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = pad + col * (cw + 28);
      const cy = y + row * (ch + 24);
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(x, cy, cw, ch, 32);
      ctx.fill();
      ctx.fillStyle = "#433E68";
      ctx.font = "700 24px sans-serif";
      ctx.fillText(c.label, x + 32, cy + 56);
      ctx.fillStyle = "#171433";
      ctx.font = "800 44px sans-serif";
      ctx.fillText(c.val, x + 32, cy + 124);
      ctx.fillStyle = c.color;
      ctx.font = "700 22px sans-serif";
      ctx.fillText(c.sub, x + 32, cy + 172);
    });

    y += 3 * (ch + 24) + 20;
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(pad, y, w - pad * 2, 170, 32);
    ctx.fill();
    ctx.fillStyle = "#171433";
    ctx.font = "800 28px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Accomplishment Badges", w / 2, y + 52);
    ctx.fillStyle = "#4F46E5";
    ctx.font = "800 26px sans-serif";
    ctx.fillText("🏅 Iron Morning   •   ⚡ Sprint Switcher   •   🛡️ Calm Trader", w / 2, y + 115);

    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `doo-shvxm-${scope}-report-${today}.png`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/55 backdrop-blur-sm">
      <div className="w-full sm:max-w-xl rounded-t-3xl sm:rounded-3xl bg-gradient-to-b from-[#EEF1FB] via-[#F5F7FE] to-[#E2E8F8] text-[#171433] p-4 sm:p-6 pb-safe shadow-2xl max-h-[92vh] overflow-y-auto space-y-4">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl overflow-hidden shadow ring-2 ring-[#4F46E5]/30">
              <Image src="/logo-mark.png" alt="Doo ShvXm" width={40} height={40} />
            </div>
            <div>
              <div className="text-lg font-extrabold leading-none">
                <span className="text-[#362F8F]">Doo </span>
                <span className="text-[#4E46E5]">Shv</span>
                <span className="bg-gradient-to-br from-[#00E1FF] to-[#5B46F6] bg-clip-text text-transparent font-black">
                  X
                </span>
                <span className="text-[#4E46E5]">m</span>
              </div>
              <p className="text-[9px] font-extrabold tracking-wider uppercase text-[#433E68] mt-0.5">
                {data.motto?.pinned ?? "FAST-SWITCH PRODUCTIVITY • GYM • TRADING"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPrivacyMask((v) => !v)}
              className="w-8 h-8 rounded-full bg-white shadow flex items-center justify-center cursor-pointer"
              title="Toggle Privacy Mask"
            >
              {privacyMask ? <EyeOff className="w-4 h-4 text-[#4338CA]" /> : <Eye className="w-4 h-4 text-[#4338CA]" />}
            </button>
            <button
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#4F46E5] text-white text-xs font-extrabold shadow cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Save PNG
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white shadow flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Day | Week | Month Segmented Pill */}
        <div className="flex flex-col items-center gap-1">
          <div className="inline-flex p-1 rounded-full bg-white shadow-sm border border-indigo-100">
            {(["day", "week", "month"] as ReportScope[]).map((s) => (
              <button
                key={s}
                onClick={() => setScope(s)}
                className={`px-5 py-1.5 rounded-full text-xs font-extrabold capitalize transition cursor-pointer ${
                  scope === s
                    ? "bg-[#5B62F6] text-white shadow"
                    : "text-[#433E68]"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <span className="text-[11px] font-bold text-[#433E68]">
            {dateSubtitle}
          </span>
        </div>

        {/* Hero Mascot + Tier + Thought Bubble */}
        <div className="rounded-3xl p-4 bg-gradient-to-r from-[#E5E2FB] via-[#EFEFFD] to-[#DCE4FA] border border-white shadow-md flex items-center gap-4">
          <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-lg ring-2 ring-white shrink-0 bg-white">
            <Image src="/logo-mark.png" alt="Mascot" width={80} height={80} />
          </div>
          <div className="space-y-1.5 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white shadow-sm text-xs font-extrabold text-[#171433]">
              👑 {metrics.tier} ({metrics.scopePct}%)
            </div>
            <p className="text-xs font-semibold text-[#2E295C] leading-snug bg-white/80 rounded-2xl px-3 py-2 break-words">
              {metrics.thoughtText}
            </p>
          </div>
        </div>

        {/* 6 Metric Tiles (2x3 Grid matching reference image) */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-3xl p-3.5 bg-white shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-[#4F46E5] flex items-center justify-center shrink-0">
              <Footprints className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#433E68]">Steps Walked</p>
              <p className="text-lg font-extrabold leading-tight">
                {metrics.stepsSum.toLocaleString()}
              </p>
              <p className="text-[10px] font-bold text-[#4F46E5]">
                Daily Target
              </p>
            </div>
          </div>

          <div className="rounded-3xl p-3.5 bg-white shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-violet-100 text-[#6D28D9] flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#433E68]">Study Sprints</p>
              <p className="text-lg font-extrabold leading-tight">
                {metrics.studyHours}
              </p>
              <p className="text-[10px] font-bold text-[#6D28D9]">
                IIT Patna CS &amp; DA
              </p>
            </div>
          </div>

          <div className="rounded-3xl p-3.5 bg-white shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-100 text-[#FF6B35] flex items-center justify-center shrink-0">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#433E68]">Gym &amp; Exercise</p>
              <p className="text-lg font-extrabold leading-tight">
                {metrics.gymDays}/{metrics.totalDays} Days
              </p>
              <p className="text-[10px] font-bold text-[#FF6B35]">
                {gymStreak}d 5:30 AM Streak
              </p>
            </div>
          </div>

          <div className="rounded-3xl p-3.5 bg-white shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-100 text-[#7C3AED] flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#433E68]">Music Top Vibe</p>
              <p className="text-sm font-extrabold leading-tight truncate">
                {metrics.topVibe}
              </p>
              <p className="text-[10px] font-bold text-[#7C3AED]">
                {metrics.songsCount} songs logged
              </p>
            </div>
          </div>

          <div className="rounded-3xl p-3.5 bg-white shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <Utensils className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#433E68]">Nutrition &amp; Fuel</p>
              <p className="text-base font-extrabold leading-tight">
                {metrics.totalCal} kcal
              </p>
              <p className="text-[10px] font-bold text-emerald-600">
                {metrics.totalPro}g Protein
              </p>
            </div>
          </div>

          <div className="rounded-3xl p-3.5 bg-white shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-100 text-[#0284C7] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#433E68]">Screen &amp; Focus</p>
              <p className="text-base font-extrabold leading-tight">
                {metrics.screenHours}
              </p>
              <p className="text-[10px] font-bold text-[#0284C7]">
                {privacyMask
                  ? "Wallet Masked"
                  : `₹${(data.wallet?.totalBalanceInr ?? 0).toLocaleString()}`}
              </p>
            </div>
          </div>
        </div>

        {/* Accomplishment Badges */}
        <div className="rounded-3xl p-4 bg-white shadow-sm text-center space-y-3">
          <h4 className="text-xs font-extrabold text-[#171433]">
            Accomplishment Badges
          </h4>
          <div className="grid grid-cols-3 gap-2">
            <div className="flex flex-col items-center gap-1">
              <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center ring-2 ring-amber-300">
                <Flame className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-extrabold">Iron Morning</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className="w-12 h-12 rounded-full bg-indigo-100 text-[#4F46E5] flex items-center justify-center ring-2 ring-indigo-300">
                <Zap className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-extrabold">Sprint Switcher</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center ring-2 ring-emerald-300">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-extrabold">Calm Trader</span>
            </div>
          </div>
        </div>

        <div className="text-center text-[11px] font-extrabold text-[#433E68] flex items-center justify-center gap-1.5">
          <Award className="w-3.5 h-3.5 text-[#4F46E5]" />
          Doo ShvXm • Shareable Report 🎉
        </div>

        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
}
