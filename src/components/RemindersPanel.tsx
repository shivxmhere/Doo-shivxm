"use client";

import {
  exportAlarmsToIcs,
  playTone,
  requestNotificationPermission,
  sendBrowserNotification,
} from "@/lib/alerts";
import { AlertTone, ReminderItem, TaskCategory } from "@/types/tracker";
import {
  Bell,
  BellRing,
  CalendarPlus,
  Plus,
  Trash2,
  Volume2,
} from "lucide-react";
import { useState } from "react";

interface RemindersPanelProps {
  reminders: ReminderItem[];
  notificationsEnabled: boolean;
  alarmTone: AlertTone;
  alarmVolume: number;
  onUpdateTone: (tone: AlertTone, volume: number) => void;
  onEnableNotifications: (enabled: boolean) => void;
  onToggleReminder: (id: string) => void;
  onToggleRepeatDay: (id: string, dayIdx: number) => void;
  onAddReminder: (item: Omit<ReminderItem, "id">) => void;
  onDeleteReminder: (id: string) => void;
}

const TONES: { id: AlertTone; label: string }[] = [
  { id: "chime", label: "Chime" },
  { id: "bell", label: "Soft Bell" },
  { id: "pulse", label: "Energizer Pulse" },
  { id: "classic", label: "Classic Alarm" },
  { id: "silent", label: "Silent / Vibrate" },
];

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

export function RemindersPanel({
  reminders,
  notificationsEnabled,
  alarmTone,
  alarmVolume,
  onUpdateTone,
  onEnableNotifications,
  onToggleReminder,
  onToggleRepeatDay,
  onAddReminder,
  onDeleteReminder,
}: RemindersPanelProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [time24, setTime24] = useState("15:00");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState<TaskCategory>("Wellness");
  const [repeatDays, setRepeatDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);

  const handleRequestPerms = async () => {
    const perm = await requestNotificationPermission();
    if (perm === "granted") {
      onEnableNotifications(true);
      playTone(alarmTone, alarmVolume);
      sendBrowserNotification(
        "Doo ShvXm Alarms Active",
        "Alerts enabled for wake-up, creatine, water checks, and sleep."
      );
    } else {
      onEnableNotifications(false);
    }
  };

  const handleExportIcs = () => {
    const ics = exportAlarmsToIcs(reminders);
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "doo-shvxm-alarms.ics";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddReminder({
      time24,
      title: title.trim(),
      message: message.trim() || "Time for your scheduled Doo ShvXm block!",
      enabled: true,
      category,
      repeatDays,
    });
    setTitle("");
    setMessage("");
    setShowAdd(false);
  };

  const sorted = [...reminders].sort((a, b) => a.time24.localeCompare(b.time24));

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="glass-card rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-[#5B62F6]/15 text-[#5B62F6] dark:text-[#989DFF] flex items-center justify-center shrink-0">
            <BellRing className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold">
              Alarms &amp; Notifications
            </h2>
            <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF] break-words">
              In-app alarm modal + Web Audio tones + native `.ics` export for
              Android/iOS wake-up reliability.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleRequestPerms}
            className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
              notificationsEnabled
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                : "bg-[#5B62F6] text-white glow-indigo"
            }`}
          >
            {notificationsEnabled ? "Browser Alerts On ✓" : "Enable Alerts"}
          </button>
          <button
            onClick={handleExportIcs}
            className="min-h-[40px] flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#FF7A45]/15 text-[#E55B24] dark:text-[#FF956B] cursor-pointer"
          >
            <CalendarPlus className="w-3.5 h-3.5" /> Export Phone Alarm (.ics)
          </button>
          <button
            onClick={() => setShowAdd((v) => !v)}
            className="min-h-[40px] flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-white/80 dark:bg-white/10 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>
      </div>

      {/* Tone Engine & Volume Controls */}
      <div className="glass-card rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Volume2 className="w-4 h-4 text-[#5B62F6] shrink-0" />
          <span className="text-xs font-extrabold">Alert Tone:</span>
          {TONES.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                onUpdateTone(t.id, alarmVolume);
                playTone(t.id, alarmVolume);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                alarmTone === t.id
                  ? "bg-[#5B62F6] text-white glow-indigo"
                  : "bg-white/70 dark:bg-white/10 text-[#5C637A]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
            Vol {Math.round(alarmVolume * 100)}%
          </span>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={alarmVolume}
            onChange={(e) => onUpdateTone(alarmTone, Number(e.target.value))}
            className="w-24 accent-[#5B62F6]"
          />
          <button
            onClick={() => playTone(alarmTone, alarmVolume)}
            className="px-3.5 py-1.5 rounded-full bg-[#00C4F0] text-white text-xs font-bold cursor-pointer"
          >
            Test Tone
          </button>
        </div>
      </div>

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="glass-card rounded-3xl p-4 sm:p-5 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="time"
              value={time24}
              onChange={(e) => setTime24(e.target.value)}
              className="rounded-2xl px-3.5 py-2.5 text-sm bg-white/75 dark:bg-white/10"
            />
            <input
              type="text"
              required
              placeholder="Alarm title (e.g. 5:00 AM Wake Up)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="sm:col-span-2 rounded-2xl px-3.5 py-2.5 text-sm bg-white/75 dark:bg-white/10"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#5C637A]">Repeat:</span>
            {DAY_LABELS.map((lbl, idx) => {
              const active = repeatDays.includes(idx);
              return (
                <button
                  type="button"
                  key={idx}
                  onClick={() =>
                    setRepeatDays((prev) =>
                      prev.includes(idx)
                        ? prev.filter((d) => d !== idx)
                        : [...prev, idx]
                    )
                  }
                  className={`w-8 h-8 rounded-full text-xs font-bold cursor-pointer ${
                    active
                      ? "bg-[#5B62F6] text-white"
                      : "bg-white/70 dark:bg-white/10 text-[#5C637A]"
                  }`}
                >
                  {lbl}
                </button>
              );
            })}
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Alert message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="flex-1 rounded-2xl px-3.5 py-2.5 text-sm bg-white/75 dark:bg-white/10"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as TaskCategory)}
              className="rounded-2xl px-3.5 py-2.5 text-sm bg-white/75 dark:bg-white/10"
            >
              <option value="Wellness">Wellness</option>
              <option value="Gym">Gym</option>
              <option value="Trading">Trading</option>
              <option value="Study">Study</option>
              <option value="Coding">Coding</option>
              <option value="Sleep">Sleep</option>
            </select>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full bg-[#5B62F6] text-white text-xs font-bold glow-indigo cursor-pointer"
            >
              Save Alarm
            </button>
          </div>
        </form>
      )}

      {/* Reminder / Alarm List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {sorted.map((r) => {
          const days = r.repeatDays ?? [0, 1, 2, 3, 4, 5, 6];
          return (
            <div
              key={r.id}
              className={`glass-card rounded-3xl p-4 space-y-3 ${
                !r.enabled ? "opacity-60" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-[#5B62F6]/12 text-[#5B62F6] dark:text-[#989DFF] flex flex-col items-center justify-center shrink-0">
                    <Bell className="w-3.5 h-3.5 mb-0.5" />
                    <span className="text-[11px] font-extrabold tabular-nums">
                      {r.time24}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold truncate">{r.title}</h4>
                    <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF] break-words">
                      {r.message}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onToggleReminder(r.id)}
                    className={`w-11 h-6 rounded-full p-0.5 transition cursor-pointer ${
                      r.enabled
                        ? "bg-[#5B62F6]"
                        : "bg-black/15 dark:bg-white/15"
                    }`}
                    aria-label="Toggle alarm"
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        r.enabled ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                  <button
                    onClick={() => onDeleteReminder(r.id)}
                    className="w-8 h-8 rounded-full bg-white/60 dark:bg-white/10 hover:bg-rose-500 hover:text-white flex items-center justify-center text-[#5C637A] transition cursor-pointer"
                    aria-label="Delete alarm"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Repeat Days Row */}
              <div className="flex items-center gap-1">
                {DAY_LABELS.map((lbl, idx) => {
                  const active = days.includes(idx);
                  return (
                    <button
                      key={idx}
                      onClick={() => onToggleRepeatDay(r.id, idx)}
                      className={`w-6 h-6 rounded-full text-[10px] font-bold cursor-pointer ${
                        active
                          ? "bg-[#5B62F6]/20 text-[#5B62F6] dark:text-[#989DFF]"
                          : "bg-black/5 dark:bg-white/5 text-[#5C637A]"
                      }`}
                    >
                      {lbl}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
