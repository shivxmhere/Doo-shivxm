"use client";

import { NewsHeadline } from "@/app/api/news/route";
import { ExternalLink, Newspaper, RefreshCw, X } from "lucide-react";

interface DailyNewsModalProps {
  open: boolean;
  headlines: NewsHeadline[];
  loading: boolean;
  onRefresh: () => void;
  onClose: () => void;
}

export function DailyNewsModal({
  open,
  headlines,
  loading,
  onRefresh,
  onClose,
}: DailyNewsModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm">
      <div className="glass-card w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 pb-safe shadow-2xl max-h-[88vh] overflow-y-auto space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#4F46E5]/15 text-[#4338CA] dark:text-[#A5B4FC] flex items-center justify-center">
              <Newspaper className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-extrabold">
                Daily Student Big News
              </h3>
              <p className="text-[11px] font-bold text-[#433E68] dark:text-[#B4BCE0]">
                Top India, Tech, Markets &amp; World headlines
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={onRefresh}
              disabled={loading}
              className="w-8 h-8 rounded-full bg-white/80 dark:bg-white/10 flex items-center justify-center cursor-pointer"
              aria-label="Refresh news"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
              />
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/80 dark:bg-white/10 flex items-center justify-center cursor-pointer"
              aria-label="Close news"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {headlines.map((h, i) => (
            <a
              key={i}
              href={h.link}
              target="_blank"
              rel="noreferrer"
              className="block rounded-2xl p-3.5 bg-white/80 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 border border-[#4F46E5]/10 transition"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-bold leading-snug break-words">
                  {h.title}
                </p>
                <ExternalLink className="w-3.5 h-3.5 text-[#4F46E5] shrink-0 mt-0.5" />
              </div>
              <p className="text-[10px] font-extrabold text-[#433E68] dark:text-[#B4BCE0] mt-1">
                {h.source} {h.pubDate ? `• ${h.pubDate}` : ""}
              </p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
