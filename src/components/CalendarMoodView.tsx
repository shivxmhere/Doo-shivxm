"use client";

import { MOOD_OPTIONS } from "@/data/defaults";
import { addDays } from "@/lib/weeklyAnalytics";
import {
  CalendarCategory2027,
  CalendarEvent2027,
  DailyHealthMetric,
  DaySummary,
  HealthSyncSource,
} from "@/types/tracker";
import {
  ArrowRight,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Footprints,
  Plus,
  Smartphone,
  Trash2,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";

interface CalendarMoodViewProps {
  history: Record<string, DaySummary>;
  todayDate: string;
  healthMetrics: Record<string, DailyHealthMetric>;
  calendar2027: CalendarEvent2027[];
  defaultYear?: number;
  onSaveHealthMetric: (metric: DailyHealthMetric) => void;
  onUpdateCalendar2027: (events: CalendarEvent2027[]) => void;
}

const CAT_FILTERS: ("All" | CalendarCategory2027)[] = [
  "All",
  "Gym",
  "Academics",
  "Trading",
  "Expenses",
  "Trips",
];

export function CalendarMoodView({
  history,
  todayDate,
  healthMetrics,
  calendar2027,
  defaultYear = 2027,
  onSaveHealthMetric,
  onUpdateCalendar2027,
}: CalendarMoodViewProps) {
  const [viewMode, setViewMode] = useState<"month" | "week" | "day">("month");
  const [cursor, setCursor] = useState(() =>
    defaultYear === 2027
      ? new Date(2027, 0, 1)
      : todayDate
      ? new Date(`${todayDate}T12:00:00`)
      : new Date(2027, 0, 1)
  );
  const [selectedDate, setSelectedDate] = useState<string>(
    defaultYear === 2027 ? "2027-01-01" : todayDate || "2027-01-01"
  );
  const [catFilter, setCatFilter] = useState<"All" | CalendarCategory2027>("All");
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventCat, setNewEventCat] =
    useState<CalendarCategory2027>("Academics");

  // Health Sync Drawer state
  const [showHealthImport, setShowHealthImport] = useState(false);
  const [stepsInput, setStepsInput] = useState(
    String(healthMetrics[todayDate]?.steps ?? 0)
  );
  const [screenInput, setScreenInput] = useState(
    String(healthMetrics[todayDate]?.screenTimeMinutes ?? 0)
  );
  const importFileRef = useRef<HTMLInputElement>(null);

  const todayHealth = healthMetrics[todayDate];
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const monthName = cursor.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: { dateStr: string | null; dayNum: number | null }[] = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    cells.push({ dateStr: null, dayNum: null });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(
      d
    ).padStart(2, "0")}`;
    cells.push({ dateStr, dayNum: d });
  }

  const displayedCells =
    viewMode === "week"
      ? (() => {
          const idx = cells.findIndex((c) => c.dateStr === selectedDate);
          const anchor =
            idx >= 0 ? idx : Math.min(cells.length - 1, firstDayOfMonth);
          const weekStart = Math.floor(anchor / 7) * 7;
          return cells.slice(weekStart, weekStart + 7);
        })()
      : cells;

  const eventsForSelected = calendar2027.filter((ev) => {
    if (ev.date !== selectedDate) return false;
    if (catFilter !== "All" && ev.category !== catFilter) return false;
    return true;
  });

  const handleSaveManualHealth = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveHealthMetric({
      date: todayDate,
      steps: Math.max(0, Number(stepsInput) || 0),
      screenTimeMinutes: Math.max(0, Number(screenInput) || 0),
      source: "Manual",
      updatedAt: new Date().toISOString(),
    });
  };

  const handleImportHealthFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    try {
      if (file.name.endsWith(".json")) {
        const parsed = JSON.parse(text);
        const steps = Number(parsed.steps ?? parsed?.received?.steps ?? 0);
        const screen = Number(
          parsed.screenTimeMinutes ?? parsed?.received?.screenTimeMinutes ?? 0
        );
        const date = String(parsed.date || todayDate);
        onSaveHealthMetric({
          date,
          steps,
          screenTimeMinutes: screen,
          source: "Imported",
          updatedAt: new Date().toISOString(),
        });
      } else {
        // Simple CSV: date,steps,screenTimeMinutes
        const lines = text.trim().split(/\r?\n/);
        const last = lines[lines.length - 1]?.split(",") ?? [];
        const steps = Number(last[1] ?? last[0] ?? 0);
        const screen = Number(last[2] ?? 0);
        onSaveHealthMetric({
          date: todayDate,
          steps: isNaN(steps) ? 0 : steps,
          screenTimeMinutes: isNaN(screen) ? 0 : screen,
          source: "Imported",
          updatedAt: new Date().toISOString(),
        });
      }
    } catch {
      // ignore invalid file
    }
    e.target.value = "";
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;
    const ev: CalendarEvent2027 = {
      id: `cal-${Date.now()}`,
      date: selectedDate,
      title: newEventTitle.trim(),
      category: newEventCat,
      completed: false,
    };
    onUpdateCalendar2027([ev, ...calendar2027]);
    setNewEventTitle("");
  };

  const handleCarryOver = (ev: CalendarEvent2027) => {
    const nextDate = addDays(ev.date, 1);
    const carried: CalendarEvent2027 = {
      id: `cal-${Date.now()}`,
      date: nextDate,
      title: ev.title,
      category: ev.category,
      completed: false,
      carriedOverFrom: ev.date,
    };
    onUpdateCalendar2027([carried, ...calendar2027]);
  };

  const badgeClass = (src?: HealthSyncSource) =>
    src === "Synced"
      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
      : src === "Imported"
      ? "bg-[#00C4F0]/15 text-[#0284C7] dark:text-[#38BDF8]"
      : "bg-amber-500/15 text-amber-700 dark:text-amber-300";

  return (
    <div className="space-y-4">
      {/* Steps & Screen Time Sync Bar */}
      <div className="glass-card rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Footprints className="w-5 h-5 text-emerald-500" />
              <div>
                <p className="text-[11px] font-bold text-[#5C637A] dark:text-[#9AA3BF]">
                  Steps Today
                </p>
                <p className="text-base font-extrabold">
                  {(todayHealth?.steps ?? 0).toLocaleString()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-[#5B62F6]" />
              <div>
                <p className="text-[11px] font-bold text-[#5C637A] dark:text-[#9AA3BF]">
                  Screen Time
                </p>
                <p className="text-base font-extrabold">
                  {Math.round(((todayHealth?.screenTimeMinutes ?? 0) / 60) * 10) /
                    10}
                  h ({todayHealth?.screenTimeMinutes ?? 0}m)
                </p>
              </div>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${badgeClass(
                todayHealth?.source
              )}`}
            >
              {todayHealth?.source ?? "Manual"}
            </span>
          </div>

          <button
            onClick={() => setShowHealthImport((v) => !v)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/75 dark:bg-white/10 text-xs font-bold cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Sync / Import
          </button>
        </div>

        {showHealthImport && (
          <div className="pt-3 border-t border-black/5 dark:border-white/10 space-y-3">
            <form
              onSubmit={handleSaveManualHealth}
              className="flex flex-wrap items-center gap-2"
            >
              <input
                type="number"
                value={stepsInput}
                onChange={(e) => setStepsInput(e.target.value)}
                placeholder="Steps"
                className="w-28 text-xs rounded-xl px-3 py-1.5 bg-white/80 dark:bg-white/10"
              />
              <input
                type="number"
                value={screenInput}
                onChange={(e) => setScreenInput(e.target.value)}
                placeholder="Screen mins"
                className="w-28 text-xs rounded-xl px-3 py-1.5 bg-white/80 dark:bg-white/10"
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-xl bg-[#5B62F6] text-white text-xs font-bold cursor-pointer"
              >
                Save Manual
              </button>
              <button
                type="button"
                onClick={() => importFileRef.current?.click()}
                className="px-3.5 py-1.5 rounded-xl bg-[#00C4F0] text-white text-xs font-bold cursor-pointer"
              >
                Import CSV / JSON
              </button>
              <input
                ref={importFileRef}
                type="file"
                accept=".csv,.json,application/json,text/csv"
                onChange={handleImportHealthFile}
                className="hidden"
              />
            </form>
            <p className="text-[11px] text-[#5C637A] dark:text-[#9AA3BF]">
              Android Health Connect / MacroDroid Webhook:{" "}
              <code className="px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10">
                POST /api/ingest/health
              </code>{" "}
              with{" "}
              <code className="px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10">
                {"{ steps, screenTimeMinutes }"}
              </code>
              .
            </p>
          </div>
        )}
      </div>

      {/* 2027 & Mood Calendar */}
      <div className="glass-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#5B62F6]/15 text-[#5B62F6] dark:text-[#989DFF] flex items-center justify-center">
              <CalendarIcon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold">
                2027 Master Calendar &amp; Mood Grid
              </h2>
              <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF]">
                {monthName}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-1 rounded-full bg-black/5 dark:bg-white/10">
              {(["month", "week", "day"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setViewMode(m)}
                  className={`px-3 py-1 rounded-full text-xs font-bold capitalize cursor-pointer ${
                    viewMode === m
                      ? "bg-white dark:bg-white/20 shadow-sm"
                      : "text-[#5C637A]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <button
              onClick={() => setCursor(new Date(2027, 0, 1))}
              className="px-3 py-1.5 rounded-full bg-[#5B62F6]/12 text-[#5B62F6] dark:text-[#989DFF] text-xs font-bold cursor-pointer"
            >
              Jan 2027
            </button>

            <button
              onClick={() => setCursor(new Date(year, month - 1, 1))}
              className="w-8 h-8 rounded-full bg-white/70 dark:bg-white/10 flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCursor(new Date(year, month + 1, 1))}
              className="w-8 h-8 rounded-full bg-white/70 dark:bg-white/10 flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-1.5">
          {CAT_FILTERS.map((c) => (
            <button
              key={c}
              onClick={() => setCatFilter(c)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                catFilter === c
                  ? "bg-[#5B62F6] text-white"
                  : "bg-white/60 dark:bg-white/10 text-[#5C637A]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {viewMode !== "day" && (
          <>
            <div className="grid grid-cols-7 gap-2 text-center">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <span
                  key={d}
                  className="text-[11px] font-bold uppercase tracking-wider text-[#5C637A] dark:text-[#9AA3BF]"
                >
                  {d}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {displayedCells.map((cell, i) => {
                if (!cell.dateStr || !cell.dayNum) {
                  return <div key={`empty-${i}`} className="h-14 sm:h-16" />;
                }
                const summary = history[cell.dateStr];
                const moodMeta = summary?.mood
                  ? MOOD_OPTIONS.find((m) => m.id === summary.mood)
                  : null;
                const dayEvents = calendar2027.filter(
                  (e) =>
                    e.date === cell.dateStr &&
                    (catFilter === "All" || e.category === catFilter)
                );
                const isSelected = cell.dateStr === selectedDate;

                return (
                  <button
                    key={cell.dateStr}
                    onClick={() => setSelectedDate(cell.dateStr!)}
                    className={`h-14 sm:h-16 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition cursor-pointer ${
                      isSelected
                        ? "bg-[#5B62F6] text-white glow-indigo"
                        : "bg-white/55 dark:bg-white/5 hover:bg-white/85 dark:hover:bg-white/10"
                    }`}
                  >
                    <span className="text-[11px] font-bold leading-none">
                      {cell.dayNum}
                    </span>
                    <span className="text-sm leading-none">
                      {moodMeta ? moodMeta.emoji : dayEvents.length > 0 ? "📌" : "·"}
                    </span>
                    {dayEvents.length > 0 && (
                      <span className="text-[9px] font-extrabold opacity-80">
                        {dayEvents.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Selected Day Events + Add + Carry-Over */}
        <div className="pt-3 border-t border-black/5 dark:border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold">
              Schedule for {selectedDate}
            </h3>
          </div>

          <form onSubmit={handleAddEvent} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={newEventTitle}
              onChange={(e) => setNewEventTitle(e.target.value)}
              placeholder="Add 2027 event, exam, trip, or goal..."
              className="flex-1 min-w-[180px] text-xs rounded-xl px-3 py-2 bg-white/75 dark:bg-white/10"
            />
            <select
              value={newEventCat}
              onChange={(e) =>
                setNewEventCat(e.target.value as CalendarCategory2027)
              }
              className="text-xs font-bold rounded-xl px-2.5 py-2 bg-white/75 dark:bg-white/10"
            >
              <option value="Academics">Academics</option>
              <option value="Gym">Gym</option>
              <option value="Trading">Trading</option>
              <option value="Expenses">Expenses</option>
              <option value="Trips">Trips</option>
              <option value="General">General</option>
            </select>
            <button
              type="submit"
              className="flex items-center gap-1 px-4 py-2 rounded-xl bg-[#5B62F6] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>

          <div className="space-y-1.5">
            {eventsForSelected.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center justify-between gap-2 rounded-2xl px-3 py-2 bg-white/60 dark:bg-white/5"
              >
                <label className="flex items-center gap-2 min-w-0 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ev.completed}
                    onChange={() =>
                      onUpdateCalendar2027(
                        calendar2027.map((item) =>
                          item.id === ev.id
                            ? { ...item, completed: !item.completed }
                            : item
                        )
                      )
                    }
                    className="rounded accent-[#5B62F6]"
                  />
                  <span
                    className={`text-xs font-bold truncate ${
                      ev.completed ? "line-through opacity-60" : ""
                    }`}
                  >
                    [{ev.category}] {ev.title}
                  </span>
                </label>
                <div className="flex items-center gap-1.5 shrink-0">
                  {!ev.completed && (
                    <button
                      onClick={() => handleCarryOver(ev)}
                      title="Carry over to next day"
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FF7A45]/15 text-[#FF7A45] text-[10px] font-bold cursor-pointer"
                    >
                      Carry +1d <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    onClick={() =>
                      onUpdateCalendar2027(
                        calendar2027.filter((item) => item.id !== ev.id)
                      )
                    }
                    className="text-[#5C637A] hover:text-rose-500 cursor-pointer"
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
  );
}
