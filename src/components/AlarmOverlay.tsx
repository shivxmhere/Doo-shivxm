"use client";

import { ReminderItem } from "@/types/tracker";
import { AlarmClock, BellOff, Clock } from "lucide-react";
import Image from "next/image";

interface AlarmOverlayProps {
  alarm: ReminderItem | null;
  onSnooze: (minutes: number) => void;
  onDismiss: () => void;
}

export function AlarmOverlay({
  alarm,
  onSnooze,
  onDismiss,
}: AlarmOverlayProps) {
  if (!alarm) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-md">
      <div className="glass-card w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-6 pb-safe text-center space-y-5 shadow-2xl">
        <div className="flex justify-center">
          <div className="w-20 h-20 rounded-3xl overflow-hidden shadow-xl ring-4 ring-[#5B62F6]/40 animate-bounce">
            <Image
              src="/logo-mark.png"
              alt="Doo ShvXm Alarm"
              width={80}
              height={80}
            />
          </div>
        </div>

        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF7A45]/15 text-[#FF7A45] text-xs font-extrabold">
            <AlarmClock className="w-3.5 h-3.5" /> {alarm.time24} ALARM
          </div>
          <h3 className="text-xl font-extrabold break-words">{alarm.title}</h3>
          <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF] break-words">
            {alarm.message}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => onSnooze(5)}
            className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-2xl bg-white/80 dark:bg-white/10 text-xs font-bold cursor-pointer"
          >
            <Clock className="w-4 h-4 text-[#5B62F6]" /> Snooze 5m
          </button>
          <button
            onClick={() => onSnooze(10)}
            className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-2xl bg-white/80 dark:bg-white/10 text-xs font-bold cursor-pointer"
          >
            <Clock className="w-4 h-4 text-[#5B62F6]" /> Snooze 10m
          </button>
        </div>

        <button
          onClick={onDismiss}
          className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-full bg-[#5B62F6] text-white text-sm font-extrabold glow-indigo cursor-pointer"
        >
          <BellOff className="w-4 h-4" /> Dismiss &amp; Execute
        </button>
      </div>
    </div>
  );
}
