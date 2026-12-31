"use client";

import { runAiTask } from "@/lib/aiRouter";
import { getDailySpark } from "@/lib/dailySpark";
import { AppData } from "@/types/tracker";
import { CalendarHeart, Lightbulb, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";

interface DailySparkCardProps {
  data: AppData;
}

export function DailySparkCard({ data }: DailySparkCardProps) {
  const spark = useMemo(() => getDailySpark(data.currentDate), [data.currentDate]);
  const [aiFact, setAiFact] = useState<{ title: string; body: string } | null>(
    null
  );
  const [loading, setLoading] = useState(false);

  const formattedDate = data.currentDate
    ? new Date(`${data.currentDate}T12:00:00`).toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Today";

  const handleFreshAiFact = async () => {
    setLoading(true);
    const res = await runAiTask(
      "motto",
      `Today is ${formattedDate}. Give ONE fascinating, memorable 2-sentence knowledge fact (science, tech, history, or human performance) about today or a cool concept for a CS student. Format as JSON ONLY: {"title":"short title","body":"2 sentence fact"}`,
      data
    );
    try {
      const m = res.text.match(/\{[\s\S]*\}/);
      if (m) {
        const obj = JSON.parse(m[0]);
        setAiFact({
          title: String(obj.title || "Daily Knowledge Spark"),
          body: String(obj.body || res.text),
        });
      } else {
        setAiFact({ title: "Daily AI Knowledge", body: res.text.slice(0, 220) });
      }
    } catch {
      setAiFact({ title: "Daily AI Knowledge", body: res.text.slice(0, 220) });
    }
    setLoading(false);
  };

  const activeTitle = aiFact?.title ?? spark.uniqueFactTitle;
  const activeBody = aiFact?.body ?? spark.uniqueFactBody;

  return (
    <div className="glass-card rounded-3xl p-4 sm:p-5 space-y-3 w-full max-w-full overflow-hidden border-l-4 border-l-[#7C3AED]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <CalendarHeart className="w-4 h-4 text-[#7C3AED] shrink-0" />
          <span className="text-xs font-extrabold text-[#362F8F] dark:text-[#C7D2FE]">
            {formattedDate}
          </span>
          {spark.festivalBanner && (
            <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#4F46E5] to-[#FF6B35] text-white text-[11px] font-extrabold shadow-sm">
              {spark.festivalBanner}
            </span>
          )}
          {spark.tomorrowBanner && (
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-200 text-[11px] font-extrabold">
              {spark.tomorrowBanner}
            </span>
          )}
        </div>

        <button
          onClick={handleFreshAiFact}
          disabled={loading}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#4F46E5]/15 text-[#4338CA] dark:text-[#A5B4FC] text-[11px] font-bold cursor-pointer shrink-0"
        >
          <Sparkles className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
          {loading ? "Loading..." : "Learn Something New"}
        </button>
      </div>

      <div className="rounded-2xl p-3 bg-white/75 dark:bg-white/5 flex items-start gap-2.5">
        <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <div className="min-w-0">
          <p className="text-xs font-extrabold text-[#171433] dark:text-white">
            What&apos;s Unique Today: {activeTitle}
          </p>
          <p className="text-xs font-medium text-[#433E68] dark:text-[#B4BCE0] mt-0.5 leading-relaxed break-words">
            {activeBody}
          </p>
        </div>
      </div>
    </div>
  );
}
