"use client";

import { requestNotificationPermission, sendBrowserNotification, playChime } from "@/lib/alerts";
import { ReminderItem, TaskCategory } from "@/types/tracker";
import { Bell, BellRing, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

interface RemindersPanelProps {
  reminders: ReminderItem[];
  notificationsEnabled: boolean;
  onEnableNotifications: (enabled: boolean) => void;
  onToggleReminder: (id: string) => void;
  onAddReminder: (item: Omit<ReminderItem, "id">) => void;
  onDeleteReminder: (id: string) => void;
}

export function RemindersPanel({
  reminders,
  notificationsEnabled,
  onEnableNotifications,
  onToggleReminder,
  onAddReminder,
  onDeleteReminder,
}: RemindersPanelProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [time24, setTime24] = useState("15:00");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState<TaskCategory>("Wellness");

  const handleRequestPerms = async () => {
    const perm = await requestNotificationPermission();
    if (perm === "granted") {
      onEnableNotifications(true);
      playChime("reminder");
      sendBrowserNotification(
        "Doo ShvXm Reminders Active",
        "You will receive alerts for wake-up, creatine, water checks, and lights out."
      );
    } else {
      onEnableNotifications(false);
    }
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
    });
    setTitle("");
    setMessage("");
    setShowAdd(false);
  };

  const sorted = [...reminders].sort((a, b) => a.time24.localeCompare(b.time24));

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="glass-card rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#5B62F6]/15 text-[#5B62F6] dark:text-[#989DFF] flex items-center justify-center">
            <BellRing className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold">Smart Reminders</h2>
            <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF]">
              Browser notifications + subtle chime while Doo ShvXm is open.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRequestPerms}
            className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
              notificationsEnabled
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                : "bg-[#5B62F6] text-white glow-indigo"
            }`}
          >
            {notificationsEnabled ? "Browser Alerts On ✓" : "Enable Browser Alerts"}
          </button>
          <button
            onClick={() => setShowAdd((v) => !v)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-white/80 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>
      </div>

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="glass-card rounded-3xl p-5 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="time"
              value={time24}
              onChange={(e) => setTime24(e.target.value)}
              className="rounded-2xl px-3.5 py-2.5 text-sm bg-white/75 dark:bg-white/10 border border-white/80 dark:border-white/10"
            />
            <input
              type="text"
              required
              placeholder="Reminder title (e.g. Creatine 3g)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="sm:col-span-2 rounded-2xl px-3.5 py-2.5 text-sm bg-white/75 dark:bg-white/10 border border-white/80 dark:border-white/10"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Alert message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="flex-1 rounded-2xl px-3.5 py-2.5 text-sm bg-white/75 dark:bg-white/10 border border-white/80 dark:border-white/10"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as TaskCategory)}
              className="rounded-2xl px-3.5 py-2.5 text-sm bg-white/75 dark:bg-white/10 border border-white/80 dark:border-white/10"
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
              Save Reminder
            </button>
          </div>
        </form>
      )}

      {/* Reminder List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {sorted.map((r) => (
          <div
            key={r.id}
            className={`glass-card rounded-3xl p-4 flex items-center justify-between gap-3 ${
              !r.enabled ? "opacity-60" : ""
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-[#5B62F6]/12 text-[#5B62F6] dark:text-[#989DFF] flex flex-col items-center justify-center shrink-0">
                <Bell className="w-3.5 h-3.5 mb-0.5" />
                <span className="text-[11px] font-extrabold tabular-nums">
                  {r.time24}
                </span>
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-bold truncate">{r.title}</h4>
                <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF] line-clamp-1">
                  {r.message}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => onToggleReminder(r.id)}
                className={`w-11 h-6 rounded-full p-0.5 transition cursor-pointer ${
                  r.enabled ? "bg-[#5B62F6]" : "bg-black/15 dark:bg-white/15"
                }`}
                aria-label="Toggle reminder"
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
                aria-label="Delete reminder"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
