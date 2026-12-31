"use client";

import {
  addDays,
  computeHabitStreaks,
  computeInsights,
  formatWeekRange,
  getMondayOfDate,
  getWeekDates,
} from "@/lib/weeklyAnalytics";
import {
  DaySummary,
  ScheduleTask,
  TaskCategory,
  WeeklyReflection,
  WeeklyUpgradeItem,
} from "@/types/tracker";
import {
  ArrowRightCircle,
  CalendarRange,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Dumbbell,
  Flame,
  Moon,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wrench,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface WeeklyInsightsViewProps {
  history: Record<string, DaySummary>;
  tasks: ScheduleTask[];
  todayDate: string;
  weeklyReflections: Record<string, WeeklyReflection>;
  onUpdateAlternate: (taskId: string, alternateAction: string) => void;
  onRescheduleTask: (taskId: string, newTime: string) => void;
  onReplaceTask: (taskId: string, newTitle: string) => void;
  onDeleteTask: (taskId: string) => void;
  onPromoteToDashboard: (item: WeeklyUpgradeItem) => void;
  onUpdateReflection: (weekStart: string, reflection: WeeklyReflection) => void;
}

export function WeeklyInsightsView({
  history,
  tasks,
  todayDate,
  weeklyReflections,
  onUpdateAlternate,
  onRescheduleTask,
  onReplaceTask,
  onDeleteTask,
  onPromoteToDashboard,
  onUpdateReflection,
}: WeeklyInsightsViewProps) {
  const currentMonday = useMemo(
    () => getMondayOfDate(todayDate),
    [todayDate]
  );

  const [mode, setMode] = useState<"week" | "overall">("week");
  const [weekOffset, setWeekOffset] = useState(0); // 0 = current week, -1 = last week, etc.

  const selectedMonday = useMemo(
    () => addDays(currentMonday, weekOffset * 7),
    [currentMonday, weekOffset]
  );

  const scopeDates = useMemo(() => {
    if (mode === "overall") {
      const keys = Object.keys(history).sort();
      if (todayDate && !keys.includes(todayDate)) keys.push(todayDate);
      return keys.slice(-14); // last 14 tracked days for clean chart readability
    }
    return getWeekDates(selectedMonday);
  }, [mode, history, todayDate, selectedMonday]);

  const insights = useMemo(
    () =>
      computeInsights(
        scopeDates,
        history,
        todayDate,
        tasks,
        mode === "overall"
      ),
    [scopeDates, history, todayDate, tasks, mode]
  );

  const streaks = useMemo(
    () => computeHabitStreaks(todayDate, history, tasks),
    [todayDate, history, tasks]
  );

  // Reflection state for selected week
  const activeReflection: WeeklyReflection = weeklyReflections[selectedMonday] ?? {
    weekStart: selectedMonday,
    biggestWin: "",
    mainDistraction: "",
    nextWeekPriority: "",
    whatToAdd: [],
  };

  // Local inline edit states for Matrix
  const [altDrafts, setAltDrafts] = useState<Record<string, string>>({});
  const [rescheduleTarget, setRescheduleTarget] = useState<string | null>(null);
  const [rescheduleTime, setRescheduleTime] = useState("6:30 PM");
  const [replaceTarget, setReplaceTarget] = useState<string | null>(null);
  const [replaceTitle, setReplaceTitle] = useState("");

  // What to Add form state
  const [newUpgradeText, setNewUpgradeText] = useState("");
  const [newUpgradeTime, setNewUpgradeTime] = useState("8:00 PM");
  const [newUpgradeCat, setNewUpgradeCat] = useState<TaskCategory>("Coding");

  const saveReflectionField = (
    field: "biggestWin" | "mainDistraction" | "nextWeekPriority",
    value: string
  ) => {
    onUpdateReflection(selectedMonday, {
      ...activeReflection,
      [field]: value,
    });
  };

  const handleAddUpgrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUpgradeText.trim()) return;
    const item: WeeklyUpgradeItem = {
      id: `upg-${Date.now()}`,
      text: newUpgradeText.trim(),
      time: newUpgradeTime.trim() || "6:30 PM",
      category: newUpgradeCat,
      promoted: false,
    };
    onUpdateReflection(selectedMonday, {
      ...activeReflection,
      whatToAdd: [...activeReflection.whatToAdd, item],
    });
    setNewUpgradeText("");
  };

  const handlePromote = (item: WeeklyUpgradeItem) => {
    onPromoteToDashboard(item);
    onUpdateReflection(selectedMonday, {
      ...activeReflection,
      whatToAdd: activeReflection.whatToAdd.map((u) =>
        u.id === item.id ? { ...u, promoted: true } : u
      ),
    });
  };

  const handleRemoveUpgrade = (id: string) => {
    onUpdateReflection(selectedMonday, {
      ...activeReflection,
      whatToAdd: activeReflection.whatToAdd.filter((u) => u.id !== id),
    });
  };

  return (
    <div className="space-y-5">
      {/* 1. Week Selector Header */}
      <div className="glass-card rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#5B62F6]/15 text-[#5B62F6] dark:text-[#989DFF] flex items-center justify-center">
            <CalendarRange className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold">
              Weekly Insights & Consistency
            </h2>
            <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF]">
              {mode === "overall"
                ? `Overall Trends (${insights.trackedDaysCount} tracked days)`
                : `${
                    weekOffset === 0
                      ? "Current Week"
                      : weekOffset === -1
                      ? "Last Week"
                      : `${Math.abs(weekOffset)} Weeks Ago`
                  } • ${formatWeekRange(selectedMonday)}`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-full bg-black/5 dark:bg-white/10">
            <button
              onClick={() => {
                setMode("week");
                setWeekOffset(0);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                mode === "week" && weekOffset === 0
                  ? "bg-[#5B62F6] text-white glow-indigo"
                  : "text-[#5C637A] dark:text-[#9AA3BF]"
              }`}
            >
              This Week
            </button>
            <button
              onClick={() => setMode("overall")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                mode === "overall"
                  ? "bg-[#5B62F6] text-white glow-indigo"
                  : "text-[#5C637A] dark:text-[#9AA3BF]"
              }`}
            >
              Overall Trends
            </button>
          </div>

          {mode === "week" && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => setWeekOffset((w) => w - 1)}
                className="w-9 h-9 rounded-full bg-white/75 dark:bg-white/10 flex items-center justify-center cursor-pointer"
                aria-label="Previous week"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setWeekOffset((w) => Math.min(0, w + 1))}
                disabled={weekOffset >= 0}
                className="w-9 h-9 rounded-full bg-white/75 dark:bg-white/10 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                aria-label="Next week"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 2. Key Habit Streaks + Overall Rate */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="glass-card rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              Avg Consistency
            </span>
            <Flame className="w-4 h-4 text-[#5B62F6]" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-2">
            {insights.avgCompletion}%
          </p>
          <p className="text-[11px] text-[#5C637A] dark:text-[#9AA3BF] mt-0.5">
            Across {insights.trackedDaysCount} active day(s)
          </p>
        </div>

        <div className="glass-card rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              5:30 AM Gym Streak
            </span>
            <Dumbbell className="w-4 h-4 text-[#FF7A45]" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-2">
            {streaks.gymStreak}d
          </p>
          <p className="text-[11px] text-[#5C637A] dark:text-[#9AA3BF] mt-0.5">
            Consecutive gym days
          </p>
        </div>

        <div className="glass-card rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              3g Creatine Streak
            </span>
            <Sparkles className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-2">
            {streaks.creatineStreak}d
          </p>
          <p className="text-[11px] text-[#5C637A] dark:text-[#9AA3BF] mt-0.5">
            7:30 AM recovery block
          </p>
        </div>

        <div className="glass-card rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              10:00 PM Sleep Streak
            </span>
            <Moon className="w-4 h-4 text-[#00C4F0]" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-2">
            {streaks.sleepStreak}d
          </p>
          <p className="text-[11px] text-[#5C637A] dark:text-[#9AA3BF] mt-0.5">
            Lights out on time
          </p>
        </div>
      </div>

      {/* 3. Consistency Heatmap & Recharts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Daily Completion % Bar + Line Chart + Heatmap Strip */}
        <div className="glass-card rounded-3xl p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-sm font-extrabold">
              Daily Completion Rate (%)
            </h3>
            <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF] mb-3">
              {mode === "overall" ? "Recent tracked days" : "Mon–Sun execution rate"}
            </p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={insights.dailyPoints}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "16px",
                      border: "none",
                      boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                    }}
                  />
                  <Bar
                    dataKey="completionPct"
                    name="Completion %"
                    fill="#5B62F6"
                    radius={[8, 8, 0, 0]}
                  />
                  <Line
                    type="monotone"
                    dataKey="completionPct"
                    name="Trend"
                    stroke="#FF7A45"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Consistency Heatmap Strip */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C637A] dark:text-[#9AA3BF] mb-2">
              Consistency Heatmap
            </p>
            <div className="grid grid-cols-7 gap-1.5">
              {insights.dailyPoints.slice(-7).map((pt) => {
                const bg = !pt.hasData
                  ? "bg-black/5 dark:bg-white/5 text-[#5C637A]"
                  : pt.completionPct >= 75
                  ? "bg-emerald-500 text-white"
                  : pt.completionPct >= 40
                  ? "bg-[#5B62F6] text-white"
                  : "bg-[#FF7A45]/85 text-white";
                return (
                  <div
                    key={pt.date}
                    className={`rounded-2xl py-2 px-1 text-center ${bg}`}
                    title={`${pt.date}: ${pt.completionPct}%`}
                  >
                    <div className="text-[10px] font-bold opacity-90">
                      {pt.day}
                    </div>
                    <div className="text-xs font-extrabold">
                      {pt.hasData ? `${pt.completionPct}%` : "—"}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 5-Category Consistency Chart */}
        <div className="glass-card rounded-3xl p-5">
          <h3 className="text-sm font-extrabold">
            5-Pillar Category Consistency
          </h3>
          <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF] mb-3">
            Gym & Health • Academics (CS/DA) • Coding • Trading • Sleep/Reset
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={insights.categoryPoints} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
                <YAxis
                  type="category"
                  dataKey="shortName"
                  width={82}
                  tick={{ fontSize: 11, fontWeight: 600 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "16px",
                    border: "none",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                  }}
                />
                <Bar
                  dataKey="pct"
                  name="Consistency %"
                  fill="#00C4F0"
                  radius={[0, 8, 8, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 4. Smart Action Matrix (Auto-generated + Editable, synced live) */}
      <div className="space-y-3">
        <div>
          <h3 className="text-base font-extrabold">
            Smart Action Matrix (Auto-Generated from Your Real Logs)
          </h3>
          <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF]">
            Edits here sync immediately with your Daily Dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Keep Doing >= 75% */}
          <div className="glass-card rounded-3xl p-5 border-l-4 border-l-emerald-500">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              <h4 className="text-sm font-extrabold">
                Keep Doing (≥ 75% Consistency)
              </h4>
            </div>
            {insights.keepDoing.length === 0 ? (
              <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF]">
                Complete blocks on your Today dashboard to see your top strengths here.
              </p>
            ) : (
              <div className="space-y-2">
                {insights.keepDoing.map((item) => (
                  <div
                    key={item.task.id}
                    className="rounded-2xl p-3 bg-emerald-500/10 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">
                        {item.task.title}
                      </p>
                      <p className="text-[11px] text-[#5C637A] dark:text-[#9AA3BF]">
                        {item.task.time} • {item.doneDays}/{item.trackedDays} days
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[11px] font-extrabold shrink-0">
                      {item.pct}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Fix or Give Alternate 40% - 74% */}
          <div className="glass-card rounded-3xl p-5 border-l-4 border-l-amber-500">
            <div className="flex items-center gap-2 mb-3">
              <Wrench className="w-5 h-5 text-amber-500" />
              <h4 className="text-sm font-extrabold">
                Fix or Give Alternate (40%–74%)
              </h4>
            </div>
            {insights.fixOrAlternate.length === 0 ? (
              <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF]">
                No mid-consistency blocks flagged right now.
              </p>
            ) : (
              <div className="space-y-3">
                {insights.fixOrAlternate.map((item) => {
                  const draft =
                    altDrafts[item.task.id] ?? item.task.alternateAction;
                  return (
                    <div
                      key={item.task.id}
                      className="rounded-2xl p-3 bg-amber-500/10 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold truncate">
                          {item.task.title}
                        </p>
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[11px] font-extrabold shrink-0">
                          {item.pct}%
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={draft}
                          onChange={(e) =>
                            setAltDrafts((prev) => ({
                              ...prev,
                              [item.task.id]: e.target.value,
                            }))
                          }
                          className="flex-1 text-xs rounded-xl px-3 py-1.5 bg-white/80 dark:bg-[#14192D] border border-amber-500/30"
                          placeholder="Better alternate approach..."
                        />
                        <button
                          onClick={() =>
                            onUpdateAlternate(item.task.id, draft)
                          }
                          className="px-3 py-1.5 rounded-xl bg-amber-500 text-white text-[11px] font-bold cursor-pointer"
                        >
                          Sync
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Consider Removing / Replacing < 40% */}
          <div className="glass-card rounded-3xl p-5 border-l-4 border-l-rose-500">
            <div className="flex items-center gap-2 mb-3">
              <Trash2 className="w-5 h-5 text-rose-500" />
              <h4 className="text-sm font-extrabold">
                Consider Removing / Replacing (&lt; 40%)
              </h4>
            </div>
            {insights.considerRemoving.length === 0 ? (
              <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF]">
                Zero chronic-skip blocks! Keep protecting your schedule.
              </p>
            ) : (
              <div className="space-y-3">
                {insights.considerRemoving.map((item) => (
                  <div
                    key={item.task.id}
                    className="rounded-2xl p-3 bg-rose-500/10 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">
                          {item.task.title}
                        </p>
                        <p className="text-[11px] text-[#5C637A] dark:text-[#9AA3BF]">
                          {item.task.time} • Skipped {item.skippedDays}x
                        </p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-[11px] font-extrabold shrink-0">
                        {item.pct}%
                      </span>
                    </div>

                    {/* One-click Remove / Reschedule / Replace */}
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        onClick={() => onDeleteTask(item.task.id)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-500 text-white text-[11px] font-bold cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                      <button
                        onClick={() => {
                          setRescheduleTarget(item.task.id);
                          setRescheduleTime(item.task.time);
                          setReplaceTarget(null);
                        }}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 dark:bg-white/15 text-[11px] font-bold cursor-pointer"
                      >
                        <Clock className="w-3 h-3" /> Reschedule Time
                      </button>
                      <button
                        onClick={() => {
                          setReplaceTarget(item.task.id);
                          setReplaceTitle(item.task.title);
                          setRescheduleTarget(null);
                        }}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 dark:bg-white/15 text-[11px] font-bold cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" /> Replace
                      </button>
                    </div>

                    {rescheduleTarget === item.task.id && (
                      <div className="flex gap-2 pt-1">
                        <input
                          type="text"
                          value={rescheduleTime}
                          onChange={(e) => setRescheduleTime(e.target.value)}
                          placeholder="e.g. 6:00 PM"
                          className="flex-1 text-xs rounded-xl px-3 py-1.5 bg-white/90 dark:bg-[#14192D]"
                        />
                        <button
                          onClick={() => {
                            onRescheduleTask(item.task.id, rescheduleTime);
                            setRescheduleTarget(null);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#5B62F6] text-white text-[11px] font-bold cursor-pointer"
                        >
                          Save Time
                        </button>
                      </div>
                    )}

                    {replaceTarget === item.task.id && (
                      <div className="flex gap-2 pt-1">
                        <input
                          type="text"
                          value={replaceTitle}
                          onChange={(e) => setReplaceTitle(e.target.value)}
                          placeholder="New block title..."
                          className="flex-1 text-xs rounded-xl px-3 py-1.5 bg-white/90 dark:bg-[#14192D]"
                        />
                        <button
                          onClick={() => {
                            onReplaceTask(item.task.id, replaceTitle);
                            setReplaceTarget(null);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#5B62F6] text-white text-[11px] font-bold cursor-pointer"
                        >
                          Replace
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* What to Add (Promote directly to Daily Dashboard) */}
          <div className="glass-card rounded-3xl p-5 border-l-4 border-l-[#00C4F0] space-y-3">
            <div className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#00C4F0]" />
              <h4 className="text-sm font-extrabold">
                What to Add Next Week (1-Click Promote)
              </h4>
            </div>

            <form onSubmit={handleAddUpgrade} className="space-y-2">
              <input
                type="text"
                value={newUpgradeText}
                onChange={(e) => setNewUpgradeText(e.target.value)}
                placeholder="New habit or upgrade (e.g. 15m Mobility Flow)..."
                className="w-full text-xs rounded-2xl px-3.5 py-2.5 bg-white/75 dark:bg-white/10 border border-white/80 dark:border-white/10"
              />
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={newUpgradeTime}
                  onChange={(e) => setNewUpgradeTime(e.target.value)}
                  placeholder="Time"
                  className="w-24 text-xs rounded-xl px-3 py-1.5 bg-white/75 dark:bg-white/10"
                />
                <select
                  value={newUpgradeCat}
                  onChange={(e) =>
                    setNewUpgradeCat(e.target.value as TaskCategory)
                  }
                  className="text-xs rounded-xl px-3 py-1.5 bg-white/75 dark:bg-white/10"
                >
                  <option value="Coding">Coding</option>
                  <option value="Study">Study</option>
                  <option value="Gym">Gym</option>
                  <option value="Trading">Trading</option>
                  <option value="Wellness">Wellness</option>
                  <option value="Sleep">Sleep</option>
                </select>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-full bg-[#5B62F6] text-white text-xs font-bold glow-indigo cursor-pointer ml-auto"
                >
                  Save Idea
                </button>
              </div>
            </form>

            <div className="space-y-2 pt-1">
              {activeReflection.whatToAdd.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl p-3 bg-white/60 dark:bg-white/5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{item.text}</p>
                    <p className="text-[11px] text-[#5C637A] dark:text-[#9AA3BF]">
                      {item.time} • {item.category}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.promoted ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" /> On Today
                      </span>
                    ) : (
                      <button
                        onClick={() => handlePromote(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#00C4F0]/15 text-[#0284C7] dark:text-[#38BDF8] text-[11px] font-bold cursor-pointer"
                      >
                        <ArrowRightCircle className="w-3.5 h-3.5" /> Promote
                      </button>
                    )}
                    <button
                      onClick={() => handleRemoveUpgrade(item.id)}
                      className="text-[#5C637A] hover:text-rose-500 p-1 cursor-pointer"
                      aria-label="Delete idea"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 5. Weekly Reflection Log */}
      <div className="glass-card rounded-3xl p-5 space-y-4">
        <div>
          <h3 className="text-sm font-extrabold">
            Weekly Reflection Log ({formatWeekRange(selectedMonday)})
          </h3>
          <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF]">
            Auto-saved locally per week.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1.5 text-emerald-600 dark:text-emerald-300">
              Biggest Win
            </label>
            <textarea
              rows={3}
              value={activeReflection.biggestWin}
              onChange={(e) =>
                saveReflectionField("biggestWin", e.target.value)
              }
              placeholder="What moved the needle most this week?"
              className="w-full rounded-2xl p-3 text-xs bg-white/75 dark:bg-white/10 border border-white/80 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#5B62F6]/40"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5 text-[#FF7A45]">
              Main Distraction
            </label>
            <textarea
              rows={3}
              value={activeReflection.mainDistraction}
              onChange={(e) =>
                saveReflectionField("mainDistraction", e.target.value)
              }
              placeholder="What broke your sprint momentum?"
              className="w-full rounded-2xl p-3 text-xs bg-white/75 dark:bg-white/10 border border-white/80 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#5B62F6]/40"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5 text-[#5B62F6] dark:text-[#989DFF]">
              Next Week&apos;s #1 Priority
            </label>
            <textarea
              rows={3}
              value={activeReflection.nextWeekPriority}
              onChange={(e) =>
                saveReflectionField("nextWeekPriority", e.target.value)
              }
              placeholder="Single non-negotiable focus next week..."
              className="w-full rounded-2xl p-3 text-xs bg-white/75 dark:bg-white/10 border border-white/80 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#5B62F6]/40"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
