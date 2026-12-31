"use client";

import { runAiTask } from "@/lib/aiRouter";
import { AppData, MottoConfig } from "@/types/tracker";
import {
  Award,
  Check,
  Droplets,
  Dumbbell,
  Footprints,
  Pencil,
  Play,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { useState } from "react";

interface HeroIdentityBarProps {
  data: AppData;
  gymStreak: number;
  creatineStreak: number;
  waterMl: number;
  codingDone: number;
  zeroRuleBreakDays: number;
  stepsToday: number;
  nextActionTitle: string;
  onAddSteps: (delta: number) => void;
  onStartNextAction: () => void;
  onUpdateMotto: (motto: MottoConfig) => void;
}

function StreakRing({
  label,
  valueText,
  pct,
  color,
  icon: Icon,
}: {
  label: string;
  valueText: string;
  pct: number;
  color: string;
  icon: typeof Dumbbell;
}) {
  const clamped = Math.min(100, Math.max(0, pct));
  const r = 18;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;

  return (
    <div className="flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-white/55 dark:bg-white/5 border border-white/80 dark:border-white/10">
      <div className="relative w-11 h-11 flex items-center justify-center shrink-0">
        <svg className="w-11 h-11 -rotate-90" viewBox="0 0 44 44">
          <circle
            cx="22"
            cy="22"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.12}
            strokeWidth="4"
          />
          <circle
            cx="22"
            cy="22"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
          />
        </svg>
        <Icon className="w-3.5 h-3.5 absolute" style={{ color }} />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-bold text-[#3F3A6E] dark:text-[#B4BCE0] truncate">
          {label}
        </p>
        <p className="text-xs font-extrabold text-[#171433] dark:text-white">
          {valueText}
        </p>
      </div>
    </div>
  );
}

export function HeroIdentityBar({
  data,
  gymStreak,
  creatineStreak,
  waterMl,
  codingDone,
  zeroRuleBreakDays,
  stepsToday,
  nextActionTitle,
  onAddSteps,
  onStartNextAction,
  onUpdateMotto,
}: HeroIdentityBarProps) {
  const motto = data.motto ?? {
    pinned: "FAST-SWITCH PRODUCTIVITY • GYM • TRADING",
    presets: [],
    rotating: false,
  };
  const xp = data.xp ?? {
    totalXp: 120,
    level: 2,
    switchCountToday: 0,
    distractionCountToday: 0,
    milestones: [],
  };

  const [editingMotto, setEditingMotto] = useState(false);
  const [mottoDraft, setMottoDraft] = useState(motto.pinned);
  const [generating, setGenerating] = useState(false);

  const xpInLevel = xp.totalXp % 250;
  const xpPct = Math.round((xpInLevel / 250) * 100);

  const handleGenerateMotto = async () => {
    setGenerating(true);
    const res = await runAiTask(
      "motto",
      "Generate one punchy 6-9 word all-caps motivational motto for a 5 AM gym, CS/DA coding, and XAUUSD disciplined trader. Return ONLY the motto text.",
      data
    );
    const clean = res.text.replace(/["']/g, "").trim();
    if (clean) {
      onUpdateMotto({
        ...motto,
        pinned: clean,
        presets: Array.from(new Set([clean, ...motto.presets])).slice(0, 8),
      });
      setMottoDraft(clean);
    }
    setGenerating(false);
  };

  return (
    <div className="glass-card rounded-3xl p-4 sm:p-5 space-y-4 w-full max-w-full overflow-hidden">
      {/* Top Row: Motto + XP Level + Share IG Button */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 min-w-0">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
          {editingMotto ? (
            <div className="flex items-center gap-2 flex-1">
              <input
                type="text"
                value={mottoDraft}
                onChange={(e) => setMottoDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    onUpdateMotto({ ...motto, pinned: mottoDraft.trim() || motto.pinned });
                    setEditingMotto(false);
                  }
                }}
                className="flex-1 text-xs font-extrabold uppercase tracking-wider rounded-xl px-3 py-1.5 bg-white/80 dark:bg-white/10"
              />
              <button
                onClick={() => {
                  onUpdateMotto({ ...motto, pinned: mottoDraft.trim() || motto.pinned });
                  setEditingMotto(false);
                }}
                className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <>
              <span className="px-3 py-1 rounded-full bg-[#4338CA] text-white text-[11px] font-extrabold tracking-wider uppercase max-w-full truncate shadow-sm">
                {motto.pinned}
              </span>
              <button
                onClick={() => {
                  setMottoDraft(motto.pinned);
                  setEditingMotto(true);
                }}
                title="Edit motto"
                className="w-7 h-7 rounded-full bg-white/60 dark:bg-white/10 flex items-center justify-center text-[#5C637A] cursor-pointer shrink-0"
              >
                <Pencil className="w-3 h-3" />
              </button>
              <button
                onClick={handleGenerateMotto}
                disabled={generating}
                title="AI Generate Motto"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/70 dark:bg-white/10 text-[10px] font-bold text-[#5B62F6] dark:text-[#989DFF] cursor-pointer shrink-0"
              >
                <Sparkles className={`w-3 h-3 ${generating ? "animate-spin" : ""}`} />
                AI Motto
              </button>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Level & XP Bar */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/75 dark:bg-white/10">
            <Award className="w-4 h-4 text-[#FF7A45]" />
            <span className="text-xs font-extrabold">Lv.{xp.level}</span>
            <div className="w-14 h-1.5 rounded-full bg-black/10 dark:bg-white/15 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#5B62F6] to-[#00C4F0]"
                style={{ width: `${xpPct}%` }}
              />
            </div>
            <span className="text-[10px] font-bold text-[#433E68] dark:text-[#B4BCE0]">
              {xp.totalXp} XP
            </span>
          </div>

          {/* Steps Count Pill */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 text-xs font-extrabold">
            <Footprints className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-300" />
            <span>{stepsToday.toLocaleString()} steps</span>
            <button
              onClick={() => onAddSteps(1000)}
              className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold cursor-pointer"
            >
              +1k
            </button>
          </div>

          {/* What To Do Next Pill */}
          <button
            onClick={onStartNextAction}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#4F46E5] text-white text-xs font-extrabold shadow-sm cursor-pointer max-w-[230px]"
          >
            <Play className="w-3 h-3 fill-current shrink-0" />
            <span className="truncate">Next: {nextActionTitle}</span>
          </button>
        </div>
      </div>

      {/* 5 Streak Rings */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        <StreakRing
          label="5:30 AM Gym"
          valueText={`${gymStreak}d streak`}
          pct={Math.min(100, gymStreak * 14)}
          color="#FF7A45"
          icon={Dumbbell}
        />
        <StreakRing
          label="3g Creatine"
          valueText={`${creatineStreak}d streak`}
          pct={Math.min(100, creatineStreak * 14)}
          color="#10B981"
          icon={Sparkles}
        />
        <StreakRing
          label="Water (3–4L)"
          valueText={`${(waterMl / 1000).toFixed(1)}L / 3.5L`}
          pct={(waterMl / 3500) * 100}
          color="#00C4F0"
          icon={Droplets}
        />
        <StreakRing
          label="Coding Sprints"
          valueText={`${codingDone} today`}
          pct={Math.min(100, codingDone * 50)}
          color="#5B62F6"
          icon={Zap}
        />
        <StreakRing
          label="Zero-Rule-Break"
          valueText={`${zeroRuleBreakDays} trades`}
          pct={Math.min(100, zeroRuleBreakDays * 20)}
          color="#F59E0B"
          icon={TrendingUp}
        />
      </div>
    </div>
  );
}
