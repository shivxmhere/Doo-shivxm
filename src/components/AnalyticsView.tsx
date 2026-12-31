"use client";

import { DaySummary, ScheduleTask } from "@/types/tracker";
import { Flame, Target, Timer, Trophy } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface AnalyticsViewProps {
  history: Record<string, DaySummary>;
  tasks: ScheduleTask[];
  todayDate: string;
}

export function AnalyticsView({ history, tasks, todayDate }: AnalyticsViewProps) {
  // Build last 7 days dataset
  const weeklyData = Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - idx));
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(d.getDate()).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-US", { weekday: "short" });
    const entry = history[dateStr];
    return {
      day: label,
      completed: entry?.completedCount ?? 0,
      sprints: entry?.sprintsCompleted ?? 0,
      focusHours: Number(((entry?.focusMinutes ?? 0) / 60).toFixed(1)),
    };
  });

  // Category breakdown for today's schedule
  const categoryMap: Record<string, { category: string; done: number; total: number }> = {};
  for (const t of tasks) {
    if (!categoryMap[t.category]) {
      categoryMap[t.category] = { category: t.category, done: 0, total: 0 };
    }
    categoryMap[t.category].total += 1;
    if (t.status === "done") categoryMap[t.category].done += 1;
  }
  const categoryData = Object.values(categoryMap);

  const allDays = Object.values(history);
  const totalSprints = allDays.reduce((acc, d) => acc + d.sprintsCompleted, 0);
  const totalFocusHours = (
    allDays.reduce((acc, d) => acc + d.focusMinutes, 0) / 60
  ).toFixed(1);
  const todayStats = history[todayDate];
  const completionPct =
    todayStats && todayStats.totalCount > 0
      ? Math.round((todayStats.completedCount / todayStats.totalCount) * 100)
      : 0;

  return (
    <div className="space-y-4">
      {/* Top KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="glass-card rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              Today Rate
            </span>
            <Target className="w-4 h-4 text-[#5B62F6]" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-2">{completionPct}%</p>
        </div>

        <div className="glass-card rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              Total Sprints
            </span>
            <Flame className="w-4 h-4 text-[#FF7A45]" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-2">{totalSprints}</p>
        </div>

        <div className="glass-card rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              Focus Hours
            </span>
            <Timer className="w-4 h-4 text-[#00C4F0]" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-2">{totalFocusHours}h</p>
        </div>

        <div className="glass-card rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              Tracked Days
            </span>
            <Trophy className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-2">
            {allDays.length}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass-card rounded-3xl p-5">
          <h3 className="text-sm font-extrabold mb-1">Weekly Blocks & Sprints</h3>
          <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF] mb-4">
            Completed blocks vs. timed sprints over the last 7 days
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "16px",
                    border: "none",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                  }}
                />
                <Bar dataKey="completed" name="Blocks Done" fill="#5B62F6" radius={[8, 8, 0, 0]} />
                <Bar dataKey="sprints" name="Timed Sprints" fill="#FF7A45" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-3xl p-5">
          <h3 className="text-sm font-extrabold mb-1">Today by Category</h3>
          <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF] mb-4">
            Done vs. planned blocks across Gym, Coding, Study & Trading
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "16px",
                    border: "none",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                  }}
                />
                <Bar dataKey="done" name="Completed" fill="#00C4F0" radius={[8, 8, 0, 0]} />
                <Bar dataKey="total" name="Planned" fill="#9AA3BF" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
