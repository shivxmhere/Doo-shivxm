import { DaySummary, ScheduleTask, TaskCategory, TaskStatus } from "@/types/tracker";

export type InsightCategory =
  | "Gym & Health"
  | "Academics (CS/DA)"
  | "Coding / Projects"
  | "Trading"
  | "Sleep / Night Reset";

export const INSIGHT_CATEGORIES: InsightCategory[] = [
  "Gym & Health",
  "Academics (CS/DA)",
  "Coding / Projects",
  "Trading",
  "Sleep / Night Reset",
];

export function mapTaskCategoryToInsight(cat: TaskCategory): InsightCategory {
  switch (cat) {
    case "Gym":
    case "Wellness":
      return "Gym & Health";
    case "Study":
      return "Academics (CS/DA)";
    case "Coding":
      return "Coding / Projects";
    case "Trading":
      return "Trading";
    case "Sleep":
    case "Review":
    case "Lifestyle":
    default:
      return "Sleep / Night Reset";
  }
}

export function getMondayOfDate(dateStr: string): string {
  const base = dateStr ? new Date(`${dateStr}T12:00:00`) : new Date(2026, 0, 1);
  const day = base.getDay(); // 0=Sun, 1=Mon
  const diff = day === 0 ? -6 : 1 - day;
  base.setDate(base.getDate() + diff);
  return toYMD(base);
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T12:00:00`);
  d.setDate(d.getDate() + days);
  return toYMD(d);
}

export function toYMD(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(d.getDate()).padStart(2, "0")}`;
}

export function getWeekDates(mondayStr: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(mondayStr, i));
}

export function formatWeekRange(mondayStr: string): string {
  const start = new Date(`${mondayStr}T12:00:00`);
  const end = new Date(`${addDays(mondayStr, 6)}T12:00:00`);
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  return `${start.toLocaleDateString("en-US", opts)} – ${end.toLocaleDateString(
    "en-US",
    opts
  )}`;
}

export interface DailyChartPoint {
  day: string;
  date: string;
  completionPct: number;
  completed: number;
  total: number;
  sprints: number;
  hasData: boolean;
}

export interface CategoryConsistencyPoint {
  category: InsightCategory;
  shortName: string;
  pct: number;
  done: number;
  total: number;
}

export interface TaskConsistencyItem {
  task: ScheduleTask;
  pct: number;
  doneDays: number;
  skippedDays: number;
  trackedDays: number;
}

export interface HabitStreaks {
  gymStreak: number;
  creatineStreak: number;
  sleepStreak: number;
}

function getEffectiveOutcome(
  dateStr: string,
  taskId: string,
  history: Record<string, DaySummary>,
  todayDate: string,
  tasks: ScheduleTask[]
): TaskStatus | undefined {
  if (dateStr === todayDate) {
    return tasks.find((t) => t.id === taskId)?.status;
  }
  return history[dateStr]?.taskOutcomes?.[taskId];
}

export function computeHabitStreaks(
  todayDate: string,
  history: Record<string, DaySummary>,
  tasks: ScheduleTask[]
): HabitStreaks {
  const gymTask = tasks.find((t) => t.id === "task-0530" || t.category === "Gym");
  const creatineTask = tasks.find(
    (t) =>
      t.id === "task-0730" ||
      t.title.toLowerCase().includes("creatine")
  );
  const sleepTask = tasks.find(
    (t) => t.id === "task-2200" || t.category === "Sleep"
  );

  const countStreak = (taskId?: string): number => {
    if (!taskId || !todayDate) return 0;
    let streak = 0;
    // Check today first; if pending today, start counting from yesterday so active streaks don't break mid-day
    const todayStatus = getEffectiveOutcome(todayDate, taskId, history, todayDate, tasks);
    let cursor = todayDate;
    if (todayStatus === "done") {
      streak = 1;
      cursor = addDays(todayDate, -1);
    } else if (todayStatus === "skipped") {
      return 0;
    } else {
      cursor = addDays(todayDate, -1);
    }

    for (let i = 0; i < 90; i++) {
      const status = history[cursor]?.taskOutcomes?.[taskId];
      if (status === "done") {
        streak += 1;
        cursor = addDays(cursor, -1);
      } else {
        break;
      }
    }
    return streak;
  };

  return {
    gymStreak: countStreak(gymTask?.id),
    creatineStreak: countStreak(creatineTask?.id),
    sleepStreak: countStreak(sleepTask?.id),
  };
}

export function computeInsights(
  scopeDates: string[],
  history: Record<string, DaySummary>,
  todayDate: string,
  tasks: ScheduleTask[],
  isOverall: boolean
) {
  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // 1. Daily completion chart points
  const dailyPoints: DailyChartPoint[] = scopeDates.map((dateStr, idx) => {
    const isToday = dateStr === todayDate;
    const summary = history[dateStr];
    const completed = isToday
      ? tasks.filter((t) => t.status === "done").length
      : summary?.completedCount ?? 0;
    const total = isToday ? tasks.length : summary?.totalCount ?? 0;
    const sprints = isToday
      ? summary?.sprintsCompleted ?? 0
      : summary?.sprintsCompleted ?? 0;
    const hasData = isToday || Boolean(summary);
    const completionPct =
      total > 0 ? Math.round((completed / total) * 100) : 0;

    const label = isOverall
      ? dateStr.slice(5)
      : dayNames[idx % 7];

    return {
      day: label,
      date: dateStr,
      completionPct,
      completed,
      total,
      sprints,
      hasData,
    };
  });

  // 2. Category consistency across tracked dates in scope
  const catAccum: Record<InsightCategory, { done: number; total: number }> = {
    "Gym & Health": { done: 0, total: 0 },
    "Academics (CS/DA)": { done: 0, total: 0 },
    "Coding / Projects": { done: 0, total: 0 },
    Trading: { done: 0, total: 0 },
    "Sleep / Night Reset": { done: 0, total: 0 },
  };

  const trackedDates = scopeDates.filter(
    (d) => d === todayDate || Boolean(history[d])
  );

  for (const d of trackedDates) {
    for (const t of tasks) {
      const outcome = getEffectiveOutcome(d, t.id, history, todayDate, tasks);
      if (!outcome) continue;
      // On today, only count tasks that have been acted on (done or skipped) or count all if past day
      if (d === todayDate && outcome === "pending") continue;
      const insightCat = mapTaskCategoryToInsight(t.category);
      catAccum[insightCat].total += 1;
      if (outcome === "done") catAccum[insightCat].done += 1;
    }
  }

  const shortNames: Record<InsightCategory, string> = {
    "Gym & Health": "Gym/Health",
    "Academics (CS/DA)": "CS/DA",
    "Coding / Projects": "Coding",
    Trading: "Trading",
    "Sleep / Night Reset": "Sleep/Reset",
  };

  const categoryPoints: CategoryConsistencyPoint[] = INSIGHT_CATEGORIES.map(
    (cat) => {
      const { done, total } = catAccum[cat];
      return {
        category: cat,
        shortName: shortNames[cat],
        pct: total > 0 ? Math.round((done / total) * 100) : 0,
        done,
        total,
      };
    }
  );

  // 3. Per-task Smart Action Matrix
  const taskStats: TaskConsistencyItem[] = [];
  for (const t of tasks) {
    let doneDays = 0;
    let skippedDays = 0;
    let evaluatedDays = 0;

    for (const d of trackedDates) {
      const outcome = getEffectiveOutcome(d, t.id, history, todayDate, tasks);
      if (!outcome) continue;
      // Don't penalize a pending task on today's active day
      if (d === todayDate && outcome === "pending") continue;
      evaluatedDays += 1;
      if (outcome === "done") doneDays += 1;
      if (outcome === "skipped") skippedDays += 1;
    }

    if (evaluatedDays === 0) continue;
    const pct = Math.round((doneDays / evaluatedDays) * 100);
    taskStats.push({
      task: t,
      pct,
      doneDays,
      skippedDays,
      trackedDays: evaluatedDays,
    });
  }

  const keepDoing = taskStats
    .filter((i) => i.pct >= 75)
    .sort((a, b) => b.pct - a.pct);
  const fixOrAlternate = taskStats
    .filter((i) => i.pct >= 40 && i.pct < 75)
    .sort((a, b) => b.pct - a.pct);
  const considerRemoving = taskStats
    .filter((i) => i.pct < 40)
    .sort((a, b) => a.pct - b.pct);

  const avgCompletion =
    dailyPoints.filter((p) => p.hasData && p.total > 0).length > 0
      ? Math.round(
          dailyPoints
            .filter((p) => p.hasData && p.total > 0)
            .reduce((acc, p) => acc + p.completionPct, 0) /
            dailyPoints.filter((p) => p.hasData && p.total > 0).length
        )
      : 0;

  return {
    dailyPoints,
    categoryPoints,
    keepDoing,
    fixOrAlternate,
    considerRemoving,
    avgCompletion,
    trackedDaysCount: trackedDates.length,
  };
}
