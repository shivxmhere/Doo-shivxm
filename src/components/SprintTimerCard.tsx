"use client";

import { ScheduleTask, TimerState } from "@/types/tracker";
import { Pause, Play, RotateCcw, Zap } from "lucide-react";

interface SprintTimerCardProps {
  timer: TimerState;
  tasks: ScheduleTask[];
  onToggleRun: () => void;
  onReset: () => void;
  onSelectPreset: (minutes: number, label: string) => void;
  onSelectTask: (taskId: string | null) => void;
  sprintsToday: number;
  focusMinutesToday: number;
}

const PRESETS = [
  { label: "45m Sprint", minutes: 45 },
  { label: "60m Deep", minutes: 60 },
  { label: "20m Nap", minutes: 20 },
  { label: "15m Reset", minutes: 15 },
];

export function SprintTimerCard({
  timer,
  tasks,
  onToggleRun,
  onReset,
  onSelectPreset,
  onSelectTask,
  sprintsToday,
  focusMinutesToday,
}: SprintTimerCardProps) {
  const mins = Math.floor(timer.remainingSeconds / 60);
  const secs = timer.remainingSeconds % 60;
  const formatted = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  const progress =
    timer.durationSeconds > 0
      ? ((timer.durationSeconds - timer.remainingSeconds) / timer.durationSeconds) * 100
      : 0;

  const activeTask = tasks.find((t) => t.id === timer.activeTaskId);

  return (
    <div className="glass-card rounded-3xl p-5 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#5B62F6]/15 text-[#5B62F6] dark:text-[#8E94FF] flex items-center justify-center">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold leading-none">Sprint Timer</h3>
            <p className="text-[11px] text-[#5C637A] dark:text-[#9AA3BF] mt-0.5">
              {timer.modeLabel} • {sprintsToday} sprints ({focusMinutesToday}m today)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {PRESETS.map((p) => {
            const active = timer.modeLabel === p.label;
            return (
              <button
                key={p.label}
                onClick={() => onSelectPreset(p.minutes, p.label)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                  active
                    ? "bg-[#5B62F6] text-white glow-indigo"
                    : "bg-white/60 dark:bg-white/10 text-[#5C637A] dark:text-[#9AA3BF] hover:bg-white/90 dark:hover:bg-white/20"
                }`}
              >
                {p.minutes}m
              </button>
            );
          })}
        </div>
      </div>

      {/* Main countdown + controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <span className="text-4xl sm:text-5xl font-extrabold tracking-tight tabular-nums text-[#1A1D2E] dark:text-white">
            {formatted}
          </span>
          {activeTask && (
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#FF7A45]/15 text-[#E55B24] dark:text-[#FF956B] max-w-[200px] truncate">
              {activeTask.title}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onToggleRun}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#5B62F6] hover:bg-[#4B52E6] text-white text-sm font-bold glow-indigo transition cursor-pointer"
          >
            {timer.isRunning ? (
              <>
                <Pause className="w-4 h-4" /> Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" /> Start
              </>
            )}
          </button>
          <button
            onClick={onReset}
            aria-label="Reset timer"
            className="w-10 h-10 rounded-full bg-white/75 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 flex items-center justify-center text-[#5C637A] dark:text-[#CBD5E1] transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress bar + linked task selector */}
      <div className="space-y-2.5">
        <div className="h-2 w-full rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#5B62F6] via-[#7A7FFF] to-[#00C4F0] transition-all duration-500"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
        <select
          value={timer.activeTaskId ?? ""}
          onChange={(e) => onSelectTask(e.target.value || null)}
          className="w-full text-xs font-medium rounded-2xl px-3 py-2 bg-white/65 dark:bg-white/10 border border-white/80 dark:border-white/10 text-[#1A1D2E] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5B62F6]/40"
        >
          <option value="">Link a sprint / task (optional)...</option>
          {tasks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.time} — {t.title}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
