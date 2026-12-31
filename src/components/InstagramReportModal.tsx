"use client";

import { AppData } from "@/types/tracker";
import { Download, Eye, EyeOff, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

interface InstagramReportModalProps {
  data: AppData;
  weekRange: string;
  completionPct: number;
  gymStreak: number;
  topWin: string;
  onClose: () => void;
}

type ReportScope = "weekly" | "today";
type FormatMode = "story" | "feed";
type ThemePreset = "lavender" | "midnight" | "daylight";

export function InstagramReportModal({
  data,
  weekRange,
  completionPct,
  gymStreak,
  topWin,
  onClose,
}: InstagramReportModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scope, setScope] = useState<ReportScope>("weekly");
  const [format, setFormat] = useState<FormatMode>("story");
  const [theme, setTheme] = useState<ThemePreset>("lavender");
  const [privacyMask, setPrivacyMask] = useState(true);

  const grade =
    completionPct >= 85
      ? "S"
      : completionPct >= 70
      ? "A"
      : completionPct >= 50
      ? "B"
      : "C";

  const todayHealth = data.healthMetrics?.[data.currentDate];
  const todayFoods = (data.foodLogs ?? []).filter(
    (f) => f.date === data.currentDate
  );
  const totalCal = todayFoods.reduce((a, f) => a + f.calories, 0);
  const totalPro = Math.round(todayFoods.reduce((a, f) => a + f.proteinG, 0));

  const renderCanvas = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = 1080;
    const h = format === "story" ? 1920 : 1350;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background Gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    if (theme === "lavender") {
      grad.addColorStop(0, "#E3E8F4");
      grad.addColorStop(0.5, "#EFF2F9");
      grad.addColorStop(1, "#D5DDF2");
    } else if (theme === "midnight") {
      grad.addColorStop(0, "#0D101D");
      grad.addColorStop(0.5, "#171D36");
      grad.addColorStop(1, "#0B0E1A");
    } else {
      grad.addColorStop(0, "#FFFFFF");
      grad.addColorStop(1, "#F1F5F9");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const isDark = theme === "midnight";
    const textPrimary = isDark ? "#F8FAFC" : "#1A1D2E";
    const textMuted = isDark ? "#94A3B8" : "#5C637A";
    const cardFill = isDark
      ? "rgba(255,255,255,0.07)"
      : "rgba(255,255,255,0.75)";

    // Load Logo
    const img = new window.Image();
    img.src = "/logo-mark.png";
    await new Promise<void>((res) => {
      img.onload = () => res();
      img.onerror = () => res();
    });

    const pad = 72;
    let y = format === "story" ? 120 : 80;

    // Oversized Logo + Brand
    if (img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(pad, y, 130, 130, 32);
      ctx.clip();
      ctx.drawImage(img, pad, y, 130, 130);
      ctx.restore();
    }

    ctx.fillStyle = isDark ? "#A5A1FF" : "#362F8F";
    ctx.font = "800 58px sans-serif";
    ctx.fillText("Doo ", pad + 160, y + 65);
    const dooW = ctx.measureText("Doo ").width;
    ctx.fillStyle = isDark ? "#8489FF" : "#4E46E5";
    ctx.fillText("Shv", pad + 160 + dooW, y + 65);
    const shvW = ctx.measureText("Shv").width;
    const xGrad = ctx.createLinearGradient(
      pad + 160 + dooW + shvW,
      y + 15,
      pad + 160 + dooW + shvW + 44,
      y + 70
    );
    xGrad.addColorStop(0, "#00E1FF");
    xGrad.addColorStop(1, "#5B46F6");
    ctx.fillStyle = xGrad;
    ctx.fillText("X", pad + 160 + dooW + shvW, y + 65);
    const xW = ctx.measureText("X").width;
    ctx.fillStyle = isDark ? "#8489FF" : "#4E46E5";
    ctx.fillText("m", pad + 160 + dooW + shvW + xW, y + 65);

    ctx.fillStyle = textMuted;
    ctx.font = "700 24px sans-serif";
    ctx.fillText(
      (data.motto?.pinned ?? "FAST-SWITCH PRODUCTIVITY • GYM • TRADING").slice(0, 48),
      pad + 160,
      y + 110
    );

    y += 180;

    // Scope Range & Grade Badge
    ctx.fillStyle = cardFill;
    ctx.beginPath();
    ctx.roundRect(pad, y, w - pad * 2, 170, 36);
    ctx.fill();

    ctx.fillStyle = textMuted;
    ctx.font = "700 26px sans-serif";
    const headerLabel =
      scope === "today"
        ? `TODAY REPORT • ${(data.currentDate || "TODAY").toUpperCase()}`
        : `WEEKLY REPORT • ${weekRange.toUpperCase()}`;
    ctx.fillText(headerLabel, pad + 40, y + 58);

    ctx.fillStyle = textPrimary;
    ctx.font = "800 54px sans-serif";
    ctx.fillText(`${completionPct}% Consistency`, pad + 40, y + 126);

    // Grade Orb
    ctx.fillStyle = "#5B62F6";
    ctx.beginPath();
    ctx.arc(w - pad - 85, y + 85, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 56px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(grade, w - pad - 85, y + 104);
    ctx.textAlign = "left";

    y += 210;

    const doneToday = data.tasks.filter((t) => t.status === "done").length;
    const tiles =
      scope === "today"
        ? [
            {
              label: "BLOCKS DONE",
              value: `${doneToday}/${data.tasks.length}`,
              accent: "#4F46E5",
            },
            {
              label: "SPRINTS TODAY",
              value: `${data.todaySprintsCompleted} (${data.todayFocusMinutes}m)`,
              accent: "#FF6B35",
            },
            {
              label: "STEPS TODAY",
              value: `${(todayHealth?.steps ?? 0).toLocaleString()}`,
              accent: "#10B981",
            },
            {
              label: "BULK FUEL",
              value: `${totalCal} kcal • ${totalPro}g P`,
              accent: "#00B4FF",
            },
            {
              label: "GYM STREAK",
              value: `${gymStreak}d Streak`,
              accent: "#F59E0B",
            },
            {
              label: "WALLET / PNL",
              value: privacyMask
                ? "•••••• (Masked)"
                : `₹${(data.wallet?.totalBalanceInr ?? 0).toLocaleString()}`,
              accent: "#7C3AED",
            },
          ]
        : [
            { label: "COMPLETION", value: `${completionPct}%`, accent: "#4F46E5" },
            { label: "5:30 AM GYM", value: `${gymStreak}d Streak`, accent: "#FF6B35" },
            {
              label: "STEPS TODAY",
              value: `${(todayHealth?.steps ?? 0).toLocaleString()}`,
              accent: "#10B981",
            },
            {
              label: "BULK FUEL",
              value: `${totalCal} kcal • ${totalPro}g P`,
              accent: "#00B4FF",
            },
            {
              label: "SCREEN TIME",
              value: `${Math.round(((todayHealth?.screenTimeMinutes ?? 0) / 60) * 10) / 10}h`,
              accent: "#F59E0B",
            },
            {
              label: "WALLET / PNL",
              value: privacyMask
                ? "•••••• (Masked)"
                : `₹${(data.wallet?.totalBalanceInr ?? 0).toLocaleString()}`,
              accent: "#7C3AED",
            },
          ];

    const colW = (w - pad * 2 - 28) / 2;
    const tileH = format === "story" ? 210 : 165;

    tiles.forEach((tile, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const tx = pad + col * (colW + 28);
      const ty = y + row * (tileH + 24);

      ctx.fillStyle = cardFill;
      ctx.beginPath();
      ctx.roundRect(tx, ty, colW, tileH, 32);
      ctx.fill();

      ctx.fillStyle = tile.accent;
      ctx.font = "800 22px sans-serif";
      ctx.fillText(tile.label, tx + 32, ty + 54);

      ctx.fillStyle = textPrimary;
      ctx.font = "800 42px sans-serif";
      ctx.fillText(tile.value, tx + 32, ty + tileH - 46);
    });

    y += 3 * (tileH + 24) + 20;

    // Top Win Banner
    ctx.fillStyle = cardFill;
    ctx.beginPath();
    ctx.roundRect(pad, y, w - pad * 2, 160, 32);
    ctx.fill();

    ctx.fillStyle = "#10B981";
    ctx.font = "800 24px sans-serif";
    ctx.fillText("TOP WIN THIS WEEK", pad + 36, y + 54);

    ctx.fillStyle = textPrimary;
    ctx.font = "700 32px sans-serif";
    ctx.fillText(
      (topWin || "Protected 45-min fast-switch sprints & 5 AM gym.").slice(0, 48),
      pad + 36,
      y + 112
    );
  }, [
    scope,
    format,
    theme,
    privacyMask,
    data,
    weekRange,
    completionPct,
    gymStreak,
    grade,
    todayHealth,
    totalCal,
    totalPro,
    topWin,
  ]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `doo-shvxm-weekly-${format}-${data.currentDate || "report"}.png`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/55 backdrop-blur-sm">
      <div className="glass-card w-full sm:max-w-3xl rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 pb-safe shadow-2xl max-h-[92vh] overflow-y-auto space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-extrabold">
              Instagram Weekly Report Exporter
            </h3>
            <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF]">
              High-res PNG export for Stories (9:16) or Feed (4:5).
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-full bg-black/5 dark:bg-white/10">
            <button
              onClick={() => setScope("weekly")}
              className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                scope === "weekly" ? "bg-[#4F46E5] text-white" : ""
              }`}
            >
              Weekly
            </button>
            <button
              onClick={() => setScope("today")}
              className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                scope === "today" ? "bg-[#4F46E5] text-white" : ""
              }`}
            >
              Today
            </button>
          </div>

          <div className="inline-flex p-1 rounded-full bg-black/5 dark:bg-white/10">
            <button
              onClick={() => setFormat("story")}
              className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                format === "story" ? "bg-[#5B62F6] text-white" : ""
              }`}
            >
              9:16 Story
            </button>
            <button
              onClick={() => setFormat("feed")}
              className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                format === "feed" ? "bg-[#5B62F6] text-white" : ""
              }`}
            >
              4:5 Feed
            </button>
          </div>

          <div className="inline-flex p-1 rounded-full bg-black/5 dark:bg-white/10">
            {(["lavender", "midnight", "daylight"] as ThemePreset[]).map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={`px-3 py-1 rounded-full text-xs font-bold capitalize cursor-pointer ${
                  theme === t ? "bg-white dark:bg-white/20 shadow-sm" : ""
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <button
            onClick={() => setPrivacyMask((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
              privacyMask
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
            }`}
          >
            {privacyMask ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            Privacy Mask: {privacyMask ? "ON" : "OFF"}
          </button>

          <button
            onClick={handleDownload}
            className="ml-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#5B62F6] text-white text-xs font-bold glow-indigo cursor-pointer"
          >
            <Download className="w-4 h-4" /> Download PNG
          </button>
        </div>

        {/* Preview Canvas */}
        <div className="flex justify-center bg-black/5 dark:bg-black/25 rounded-2xl p-3">
          <canvas
            ref={canvasRef}
            className="max-h-[55vh] w-auto rounded-2xl shadow-xl"
          />
        </div>
      </div>
    </div>
  );
}
