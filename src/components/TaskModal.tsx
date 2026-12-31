"use client";

import { ScheduleTask, TaskCategory } from "@/types/tracker";
import { X } from "lucide-react";
import { useState } from "react";

interface TaskModalProps {
  initialTask?: ScheduleTask | null;
  onClose: () => void;
  onSave: (task: Omit<ScheduleTask, "id" | "status"> & { id?: string }) => void;
}

const CATEGORIES: TaskCategory[] = [
  "Study",
  "Coding",
  "Trading",
  "Gym",
  "Wellness",
  "Lifestyle",
  "Review",
  "Sleep",
];

function parseSortMinutes(timeStr: string): number {
  const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return 720;
  let hours = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);
  const meridiem = match[3]?.toUpperCase();
  if (meridiem === "PM" && hours < 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;
  return hours * 60 + mins;
}

export function TaskModal({ initialTask, onClose, onSave }: TaskModalProps) {
  const [time, setTime] = useState(initialTask?.time ?? "9:00 AM");
  const [title, setTitle] = useState(initialTask?.title ?? "");
  const [category, setCategory] = useState<TaskCategory>(
    initialTask?.category ?? "Coding"
  );
  const [durationMinutes, setDurationMinutes] = useState(
    initialTask?.durationMinutes ?? 45
  );
  const [alternateAction, setAlternateAction] = useState(
    initialTask?.alternateAction ??
      "Do a 15-min condensed version during the 6:30 PM review block."
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      id: initialTask?.id,
      time: time.trim() || "Anytime",
      sortMinutes: parseSortMinutes(time),
      title: title.trim(),
      category,
      durationMinutes: Number(durationMinutes) || 45,
      alternateAction:
        alternateAction.trim() ||
        "Move to evening 6:30 PM light review block.",
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-sm">
      <div className="glass-card w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 pb-safe shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-extrabold">
            {initialTask ? "Edit Sprint / Block" : "Add New Sprint / Block"}
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF] mb-1">
                Time Slot
              </label>
              <input
                type="text"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                placeholder="e.g. 8:15 AM"
                className="w-full rounded-2xl px-3.5 py-2.5 text-sm bg-white/75 dark:bg-white/10 border border-white/80 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#5B62F6]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF] mb-1">
                Duration (mins)
              </label>
              <input
                type="number"
                min={5}
                max={600}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full rounded-2xl px-3.5 py-2.5 text-sm bg-white/75 dark:bg-white/10 border border-white/80 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#5B62F6]/40"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF] mb-1">
              Task / Sprint Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Sprint 2: Coding / Building"
              className="w-full rounded-2xl px-3.5 py-2.5 text-sm bg-white/75 dark:bg-white/10 border border-white/80 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#5B62F6]/40"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF] mb-1">
              Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                    category === cat
                      ? "bg-[#5B62F6] text-white glow-indigo"
                      : "bg-white/65 dark:bg-white/10 text-[#5C637A] dark:text-[#9AA3BF]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF] mb-1">
              Smart Alternate Action (if skipped)
            </label>
            <textarea
              rows={2}
              value={alternateAction}
              onChange={(e) => setAlternateAction(e.target.value)}
              className="w-full rounded-2xl px-3.5 py-2.5 text-sm bg-white/75 dark:bg-white/10 border border-white/80 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#5B62F6]/40"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full text-sm font-bold bg-black/5 dark:bg-white/10 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full text-sm font-bold bg-[#5B62F6] text-white glow-indigo cursor-pointer"
            >
              {initialTask ? "Save Changes" : "Add Block"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
