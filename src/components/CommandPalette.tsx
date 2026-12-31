"use client";

import { runAiTask } from "@/lib/aiRouter";
import { AppData } from "@/types/tracker";
import { Command, Sparkles, X, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface CommandPaletteProps {
  open: boolean;
  data: AppData;
  onClose: () => void;
  onExecuteCommand: (raw: string) => Promise<string | null>;
}

const QUICK_EXAMPLES = [
  "ate 3 eggs 220",
  "spent 120 paneer",
  "+500ml",
  "switch sprint",
  "open 2027 calendar",
];

export function CommandPalette({
  open,
  data,
  onClose,
  onExecuteCommand,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => {
        setFeedback(null);
        inputRef.current?.focus();
      }, 40);
      return () => clearTimeout(t);
    }
  }, [open]);

  if (!open) return null;

  const handleRun = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setLoading(true);
    setFeedback(null);
    const localResult = await onExecuteCommand(trimmed);
    if (localResult) {
      setFeedback(localResult);
      setQuery("");
      setLoading(false);
      return;
    }

    // Fallback to Multi-Provider AI Router (Groq primary, Gemini fallback)
    const aiRes = await runAiTask("command", trimmed, data);
    setFeedback(`[${aiRes.provider}] ${aiRes.text}`);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-black/45 backdrop-blur-sm">
      <div className="glass-card w-full max-w-xl rounded-3xl p-5 shadow-2xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-[#5B62F6]/15 text-[#5B62F6] flex items-center justify-center shrink-0">
            <Command className="w-4 h-4" />
          </div>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleRun(query);
              if (e.key === "Escape") onClose();
            }}
            placeholder="Type a command or ask AI (e.g. ate 3 eggs 220, +500ml, spent 120 paneer)..."
            className="flex-1 bg-transparent text-sm font-semibold focus:outline-none"
          />
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_EXAMPLES.map((ex) => (
            <button
              key={ex}
              onClick={() => handleRun(ex)}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-white/75 dark:bg-white/10 hover:bg-[#5B62F6] hover:text-white transition cursor-pointer"
            >
              <Zap className="w-3 h-3" /> {ex}
            </button>
          ))}
        </div>

        {loading && (
          <div className="flex items-center gap-2 text-xs font-bold text-[#5B62F6]">
            <Sparkles className="w-4 h-4 animate-spin" /> Routing via Groq / Gemini...
          </div>
        )}

        {feedback && (
          <div className="rounded-2xl p-3.5 bg-[#5B62F6]/10 border border-[#5B62F6]/20 text-xs font-semibold leading-relaxed">
            {feedback}
          </div>
        )}
      </div>
    </div>
  );
}
