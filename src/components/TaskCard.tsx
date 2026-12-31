"use client";

import { ScheduleTask, TaskCategory, TaskStatus } from "@/types/tracker";
import {
  CheckCircle2,
  Clock,
  Pencil,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useState } from "react";

interface TaskCardProps {
  task: ScheduleTask;
  isActiveTimerTask: boolean;
  onStatusChange: (id: string, status: TaskStatus) => void;
  onUpdateAlternate: (id: string, alternateAction: string) => void;
  onToggleAlternateDone: (id: string) => void;
  onEdit: (task: ScheduleTask) => void;
  onDelete: (id: string) => void;
  onStartSprint: (task: ScheduleTask) => void;
}

const CATEGORY_COLORS: Record<TaskCategory, string> = {
  Gym: "bg-[#FF7A45]/15 text-[#E55B24] dark:text-[#FF956B]",
  Study: "bg-[#5B62F6]/15 text-[#5B62F6] dark:text-[#989DFF]",
  Coding: "bg-[#00C4F0]/15 text-[#0284C7] dark:text-[#38BDF8]",
  Trading: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  Wellness: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  Lifestyle: "bg-pink-500/15 text-pink-700 dark:text-pink-300",
  Review: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  Sleep: "bg-indigo-900/15 text-indigo-800 dark:text-indigo-300",
};

export function TaskCard({
  task,
  isActiveTimerTask,
  onStatusChange,
  onUpdateAlternate,
  onToggleAlternateDone,
  onEdit,
  onDelete,
  onStartSprint,
}: TaskCardProps) {
  const [editingAlt, setEditingAlt] = useState(false);
  const [altDraft, setAltDraft] = useState(task.alternateAction);

  const isDone = task.status === "done";
  const isSkipped = task.status === "skipped";

  const saveAlternate = () => {
    onUpdateAlternate(task.id, altDraft.trim() || task.alternateAction);
    setEditingAlt(false);
  };

  return (
    <div
      className={`glass-card rounded-3xl p-4 sm:p-5 transition-all duration-200 ${
        isActiveTimerTask ? "ring-2 ring-[#5B62F6] dark:ring-[#7C82FF]" : ""
      } ${isDone ? "opacity-80" : ""}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Left: Time + Title + Category */}
        <div className="flex items-start gap-3 min-w-0">
          <button
            onClick={() =>
              onStatusChange(task.id, isDone ? "pending" : "done")
            }
            aria-label={isDone ? "Mark pending" : "Mark done"}
            className={`mt-0.5 shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition cursor-pointer ${
              isDone
                ? "bg-emerald-500 text-white shadow-sm"
                : isSkipped
                ? "bg-[#FF7A45]/20 text-[#FF7A45]"
                : "bg-white/80 dark:bg-white/10 border border-black/10 dark:border-white/15 text-transparent hover:border-[#5B62F6]"
            }`}
          >
            {isSkipped ? (
              <SkipForward className="w-3.5 h-3.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#5B62F6] dark:text-[#989DFF]">
                <Clock className="w-3 h-3" />
                {task.time}
              </span>
              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                  CATEGORY_COLORS[task.category]
                }`}
              >
                {task.category}
              </span>
              <span className="text-[11px] font-medium text-[#5C637A] dark:text-[#9AA3BF]">
                {task.durationMinutes}m
              </span>
            </div>

            <h4
              className={`text-sm sm:text-base font-bold leading-snug ${
                isDone
                  ? "line-through text-[#5C637A] dark:text-[#9AA3BF]"
                  : "text-[#1A1D2E] dark:text-white"
              }`}
            >
              {task.title}
            </h4>
          </div>
        </div>

        {/* Right: Status Switcher + Actions */}
        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
          <div className="inline-flex items-center p-1 rounded-full bg-black/5 dark:bg-white/10">
            <button
              onClick={() => onStatusChange(task.id, "done")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                isDone
                  ? "bg-emerald-500 text-white shadow-sm"
                  : "text-[#5C637A] dark:text-[#9AA3BF] hover:text-[#1A1D2E] dark:hover:text-white"
              }`}
            >
              Done
            </button>
            <button
              onClick={() => onStatusChange(task.id, "pending")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                task.status === "pending"
                  ? "bg-white dark:bg-white/20 text-[#1A1D2E] dark:text-white shadow-sm"
                  : "text-[#5C637A] dark:text-[#9AA3BF] hover:text-[#1A1D2E] dark:hover:text-white"
              }`}
            >
              Pending
            </button>
            <button
              onClick={() => {
                setAltDraft(task.alternateAction);
                onStatusChange(task.id, "skipped");
              }}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                isSkipped
                  ? "bg-[#FF7A45] text-white shadow-sm"
                  : "text-[#5C637A] dark:text-[#9AA3BF] hover:text-[#1A1D2E] dark:hover:text-white"
              }`}
            >
              Skipped
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => onStartSprint(task)}
              title="Start Sprint Timer for this block"
              className="w-8 h-8 rounded-full bg-[#5B62F6]/12 hover:bg-[#5B62F6] text-[#5B62F6] hover:text-white flex items-center justify-center transition cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
            </button>
            <button
              onClick={() => onEdit(task)}
              title="Edit task"
              className="w-8 h-8 rounded-full bg-white/60 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 text-[#5C637A] dark:text-[#CBD5E1] flex items-center justify-center transition cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDelete(task.id)}
              title="Delete task"
              className="w-8 h-8 rounded-full bg-white/60 dark:bg-white/10 hover:bg-rose-500 hover:text-white text-[#5C637A] dark:text-[#CBD5E1] flex items-center justify-center transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Smart Alternate Action Drawer (auto-expands when Skipped) */}
      {isSkipped && (
        <div className="mt-3.5 pt-3.5 border-t border-black/5 dark:border-white/10">
          <div className="rounded-2xl p-3.5 bg-[#FF7A45]/10 dark:bg-[#FF7A45]/15 border border-[#FF7A45]/25">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#E55B24] dark:text-[#FF956B]">
                <Sparkles className="w-3.5 h-3.5" />
                Smart Alternate Action
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onToggleAlternateDone(task.id)}
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full transition cursor-pointer ${
                    task.alternateCompleted
                      ? "bg-emerald-500 text-white"
                      : "bg-white/80 dark:bg-white/15 text-[#1A1D2E] dark:text-white hover:bg-white"
                  }`}
                >
                  {task.alternateCompleted ? "Alternate Done ✓" : "Mark Alternate Done"}
                </button>
                <button
                  onClick={() => onStatusChange(task.id, "pending")}
                  title="Restore to Pending"
                  className="text-[11px] font-semibold text-[#5C637A] dark:text-[#CBD5E1] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Undo
                </button>
              </div>
            </div>

            {editingAlt ? (
              <div className="flex flex-col sm:flex-row gap-2 mt-2">
                <input
                  type="text"
                  value={altDraft}
                  onChange={(e) => setAltDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && saveAlternate()}
                  className="flex-1 text-xs rounded-xl px-3 py-2 bg-white/90 dark:bg-[#14192D] border border-[#FF7A45]/30 focus:outline-none focus:ring-2 focus:ring-[#FF7A45]/40"
                  placeholder="Enter alternate recovery action..."
                />
                <button
                  onClick={saveAlternate}
                  className="px-3 py-1.5 rounded-xl bg-[#FF7A45] text-white text-xs font-bold cursor-pointer"
                >
                  Save
                </button>
              </div>
            ) : (
              <div className="flex items-start justify-between gap-2">
                <p
                  className={`text-xs sm:text-sm font-medium ${
                    task.alternateCompleted
                      ? "line-through text-[#5C637A] dark:text-[#9AA3BF]"
                      : "text-[#1A1D2E] dark:text-white"
                  }`}
                >
                  {task.alternateAction}
                </p>
                <button
                  onClick={() => {
                    setAltDraft(task.alternateAction);
                    setEditingAlt(true);
                  }}
                  className="text-[11px] font-bold text-[#E55B24] dark:text-[#FF956B] hover:underline shrink-0 cursor-pointer"
                >
                  Edit
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
