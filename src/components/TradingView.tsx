"use client";

import {
  RoadmapStatus,
  TradeJournalEntry,
  TradingData,
  TradingMindsetLog,
  TradingStage,
} from "@/types/tracker";
import {
  BookMarked,
  Brain,
  CheckCircle2,
  Plus,
  ShieldAlert,
  Target,
  Trash2,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { useMemo, useState } from "react";

interface TradingViewProps {
  trading: TradingData;
  todayDate: string;
  onChange: (next: TradingData) => void;
}

const ROADMAP_STATUSES: RoadmapStatus[] = ["Learning", "Practicing", "Done"];

const STAGE_BADGE: Record<RoadmapStatus, string> = {
  Learning: "bg-[#5B62F6]/15 text-[#5B62F6] dark:text-[#989DFF]",
  Practicing: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  Done: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
};

export function TradingView({ trading, todayDate, onChange }: TradingViewProps) {
  const [newRule, setNewRule] = useState("");
  const [newStageTitle, setNewStageTitle] = useState("");
  const [subtopicDrafts, setSubtopicDrafts] = useState<Record<string, string>>({});

  // Quick Trade Journal form
  const [pair, setPair] = useState("XAUUSD");
  const [setup, setSetup] = useState("");
  const [entry, setEntry] = useState("");
  const [sl, setSl] = useState("");
  const [tp, setTp] = useState("");
  const [outcome, setOutcome] = useState<"Win" | "Loss" | "BE">("Win");
  const [followedPlan, setFollowedPlan] = useState(true);
  const [lesson, setLesson] = useState("");

  const todayMindset: TradingMindsetLog = trading.mindsetLogs[todayDate] ?? {
    date: todayDate,
    preSessionMood: "Calm & Focused",
    disciplineScore: 8,
    fomoFree: true,
    revengeFree: true,
  };

  const updateMindset = (patch: Partial<TradingMindsetLog>) => {
    onChange({
      ...trading,
      mindsetLogs: {
        ...trading.mindsetLogs,
        [todayDate]: { ...todayMindset, ...patch },
      },
    });
  };

  // Auto-calculated Journal Stats
  const stats = useMemo(() => {
    const total = trading.journal.length;
    const wins = trading.journal.filter((t) => t.outcome === "Win").length;
    const followed = trading.journal.filter((t) => t.followedPlan).length;
    const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;
    const ruleRate = total > 0 ? Math.round((followed / total) * 100) : 0;
    const doneStages = trading.stages.filter((s) => s.status === "Done").length;
    const roadmapPct =
      trading.stages.length > 0
        ? Math.round((doneStages / trading.stages.length) * 100)
        : 0;
    return { total, winRate, ruleRate, roadmapPct };
  }, [trading]);

  const handleAddTrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!setup.trim()) return;
    const item: TradeJournalEntry = {
      id: `trd-${Date.now()}`,
      date: todayDate || "Today",
      pair: pair.trim().toUpperCase() || "XAUUSD",
      setup: setup.trim(),
      entry: entry.trim() || "—",
      sl: sl.trim() || "—",
      tp: tp.trim() || "—",
      outcome,
      followedPlan,
      lesson: lesson.trim() || "Executed per plan.",
    };
    onChange({
      ...trading,
      journal: [item, ...trading.journal],
    });
    setSetup("");
    setEntry("");
    setSl("");
    setTp("");
    setLesson("");
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="glass-card rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-300 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold">
              XAUUSD Learning Roadmap &amp; Mindset Hub
            </h2>
            <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF]">
              Price action mastery, strict risk rules, psychology &amp; trade journal.
            </p>
          </div>
        </div>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="glass-card rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              Win Rate
            </span>
            <Trophy className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-2">
            {stats.winRate}%
          </p>
        </div>

        <div className="glass-card rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              Rule-Following
            </span>
            <ShieldAlert className="w-4 h-4 text-[#5B62F6]" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-2">
            {stats.ruleRate}%
          </p>
        </div>

        <div className="glass-card rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              Total Trades
            </span>
            <BookMarked className="w-4 h-4 text-[#00C4F0]" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-2">
            {stats.total}
          </p>
        </div>

        <div className="glass-card rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              Roadmap Done
            </span>
            <Target className="w-4 h-4 text-[#FF7A45]" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-2">
            {stats.roadmapPct}%
          </p>
        </div>
      </div>

      {/* Trading Rules + Daily Mindset Check-in */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Always-Visible Editable Trading Rules */}
        <div className="glass-card rounded-3xl p-5 space-y-3 border-l-4 border-l-[#5B62F6]">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#5B62F6]" />
            <h3 className="text-sm font-extrabold">
              Non-Negotiable Trading Rules
            </h3>
          </div>
          <div className="space-y-2">
            {trading.rules.map((rule, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2 bg-white/60 dark:bg-white/5"
              >
                <span className="text-xs font-semibold">{rule}</span>
                <button
                  onClick={() =>
                    onChange({
                      ...trading,
                      rules: trading.rules.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-[#5C637A] hover:text-rose-500 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2 pt-1">
            <input
              type="text"
              value={newRule}
              onChange={(e) => setNewRule(e.target.value)}
              placeholder="Add a strict trading rule..."
              className="flex-1 text-xs rounded-xl px-3 py-2 bg-white/75 dark:bg-white/10"
            />
            <button
              onClick={() => {
                if (!newRule.trim()) return;
                onChange({
                  ...trading,
                  rules: [...trading.rules, newRule.trim()],
                });
                setNewRule("");
              }}
              className="px-3.5 py-2 rounded-xl bg-[#5B62F6] text-white text-xs font-bold cursor-pointer"
            >
              Add Rule
            </button>
          </div>
        </div>

        {/* Daily Mindset & Psychology Tracker */}
        <div className="glass-card rounded-3xl p-5 space-y-4 border-l-4 border-l-[#FF7A45]">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-[#FF7A45]" />
            <h3 className="text-sm font-extrabold">
              Daily Mindset &amp; Psychology Check-in
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF] mb-1">
                Pre-Session State
              </label>
              <select
                value={todayMindset.preSessionMood}
                onChange={(e) =>
                  updateMindset({ preSessionMood: e.target.value })
                }
                className="w-full text-xs font-semibold rounded-xl px-3 py-2 bg-white/75 dark:bg-white/10"
              >
                <option value="Calm & Focused">Calm &amp; Focused</option>
                <option value="Sharp & Patient">Sharp &amp; Patient</option>
                <option value="Rushed / Anxious">Rushed / Anxious</option>
                <option value="Tired (No-Trade Bias)">
                  Tired (No-Trade Bias)
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF] mb-1">
                Discipline Score: {todayMindset.disciplineScore}/10
              </label>
              <input
                type="range"
                min={1}
                max={10}
                value={todayMindset.disciplineScore}
                onChange={(e) =>
                  updateMindset({ disciplineScore: Number(e.target.value) })
                }
                className="w-full accent-[#5B62F6]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() =>
                updateMindset({ fomoFree: !todayMindset.fomoFree })
              }
              className={`px-3.5 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                todayMindset.fomoFree
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-rose-500/15 text-rose-600 dark:text-rose-300"
              }`}
            >
              {todayMindset.fomoFree ? "FOMO-Free ✓" : "Felt FOMO ⚠"}
            </button>
            <button
              onClick={() =>
                updateMindset({ revengeFree: !todayMindset.revengeFree })
              }
              className={`px-3.5 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                todayMindset.revengeFree
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-rose-500/15 text-rose-600 dark:text-rose-300"
              }`}
            >
              {todayMindset.revengeFree
                ? "Zero Revenge Trading ✓"
                : "Revenge Urge ⚠"}
            </button>
          </div>
        </div>
      </div>

      {/* XAUUSD Learning Roadmap Tracker */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-extrabold">
            XAUUSD Price Action Learning Roadmap
          </h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={newStageTitle}
              onChange={(e) => setNewStageTitle(e.target.value)}
              placeholder="Add custom stage..."
              className="text-xs rounded-full px-3.5 py-1.5 bg-white/75 dark:bg-white/10"
            />
            <button
              onClick={() => {
                if (!newStageTitle.trim()) return;
                const st: TradingStage = {
                  id: `stg-${Date.now()}`,
                  order: trading.stages.length + 1,
                  title: newStageTitle.trim(),
                  status: "Learning",
                  subtopics: [],
                  notes: "",
                };
                onChange({ ...trading, stages: [...trading.stages, st] });
                setNewStageTitle("");
              }}
              className="flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#5B62F6] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Stage
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {trading.stages.map((stage) => (
            <div
              key={stage.id}
              className="glass-card rounded-3xl p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5C637A] dark:text-[#9AA3BF]">
                    Stage {stage.order}
                  </span>
                  <h4 className="text-sm font-extrabold">{stage.title}</h4>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <select
                    value={stage.status}
                    onChange={(e) =>
                      onChange({
                        ...trading,
                        stages: trading.stages.map((s) =>
                          s.id === stage.id
                            ? { ...s, status: e.target.value as RoadmapStatus }
                            : s
                        ),
                      })
                    }
                    className={`text-[11px] font-bold rounded-full px-2.5 py-1 cursor-pointer ${
                      STAGE_BADGE[stage.status]
                    }`}
                  >
                    {ROADMAP_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() =>
                      onChange({
                        ...trading,
                        stages: trading.stages.filter((s) => s.id !== stage.id),
                      })
                    }
                    className="text-[#5C637A] hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                {stage.subtopics.map((sub) => (
                  <label
                    key={sub.id}
                    className="flex items-center gap-2 text-xs font-medium cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={sub.done}
                      onChange={() =>
                        onChange({
                          ...trading,
                          stages: trading.stages.map((s) =>
                            s.id === stage.id
                              ? {
                                  ...s,
                                  subtopics: s.subtopics.map((item) =>
                                    item.id === sub.id
                                      ? { ...item, done: !item.done }
                                      : item
                                  ),
                                }
                              : s
                          ),
                        })
                      }
                      className="rounded accent-[#5B62F6]"
                    />
                    <span className={sub.done ? "line-through opacity-60" : ""}>
                      {sub.title}
                    </span>
                  </label>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={subtopicDrafts[stage.id] ?? ""}
                  onChange={(e) =>
                    setSubtopicDrafts((p) => ({
                      ...p,
                      [stage.id]: e.target.value,
                    }))
                  }
                  placeholder="Add sub-topic..."
                  className="flex-1 text-xs rounded-xl px-2.5 py-1.5 bg-white/75 dark:bg-white/10"
                />
                <button
                  onClick={() => {
                    const val = (subtopicDrafts[stage.id] ?? "").trim();
                    if (!val) return;
                    onChange({
                      ...trading,
                      stages: trading.stages.map((s) =>
                        s.id === stage.id
                          ? {
                              ...s,
                              subtopics: [
                                ...s.subtopics,
                                { id: `sub-${Date.now()}`, title: val, done: false },
                              ],
                            }
                          : s
                      ),
                    });
                    setSubtopicDrafts((p) => ({ ...p, [stage.id]: "" }));
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-[#5B62F6]/15 text-[#5B62F6] text-xs font-bold cursor-pointer"
                >
                  +
                </button>
              </div>

              <textarea
                rows={2}
                value={stage.notes}
                onChange={(e) =>
                  onChange({
                    ...trading,
                    stages: trading.stages.map((s) =>
                      s.id === stage.id ? { ...s, notes: e.target.value } : s
                    ),
                  })
                }
                placeholder="Stage notes & observations..."
                className="w-full text-xs rounded-2xl p-2.5 bg-white/65 dark:bg-white/5"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Quick Trade Journal */}
      <div className="glass-card rounded-3xl p-5 space-y-4">
        <h3 className="text-base font-extrabold">Quick XAUUSD Trade Journal</h3>

        <form onSubmit={handleAddTrade} className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
            <input
              type="text"
              value={pair}
              onChange={(e) => setPair(e.target.value)}
              placeholder="Pair"
              className="rounded-xl px-3 py-2 text-xs font-bold bg-white/75 dark:bg-white/10"
            />
            <input
              type="text"
              required
              value={setup}
              onChange={(e) => setSetup(e.target.value)}
              placeholder="Setup / Reason (e.g. NY Sweep + OB)"
              className="col-span-2 sm:col-span-2 rounded-xl px-3 py-2 text-xs bg-white/75 dark:bg-white/10"
            />
            <input
              type="text"
              value={entry}
              onChange={(e) => setEntry(e.target.value)}
              placeholder="Entry"
              className="rounded-xl px-3 py-2 text-xs bg-white/75 dark:bg-white/10"
            />
            <input
              type="text"
              value={sl}
              onChange={(e) => setSl(e.target.value)}
              placeholder="SL"
              className="rounded-xl px-3 py-2 text-xs bg-white/75 dark:bg-white/10"
            />
            <input
              type="text"
              value={tp}
              onChange={(e) => setTp(e.target.value)}
              placeholder="TP"
              className="rounded-xl px-3 py-2 text-xs bg-white/75 dark:bg-white/10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={outcome}
              onChange={(e) =>
                setOutcome(e.target.value as "Win" | "Loss" | "BE")
              }
              className="rounded-xl px-3 py-2 text-xs font-bold bg-white/75 dark:bg-white/10"
            >
              <option value="Win">Outcome: Win</option>
              <option value="Loss">Outcome: Loss</option>
              <option value="BE">Outcome: Break Even</option>
            </select>

            <button
              type="button"
              onClick={() => setFollowedPlan((v) => !v)}
              className={`px-3.5 py-2 rounded-full text-xs font-bold cursor-pointer ${
                followedPlan
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-rose-500/15 text-rose-600 dark:text-rose-300"
              }`}
            >
              Followed Plan: {followedPlan ? "Yes ✓" : "No ✗"}
            </button>

            <input
              type="text"
              value={lesson}
              onChange={(e) => setLesson(e.target.value)}
              placeholder="Lesson learned..."
              className="flex-1 min-w-[180px] rounded-xl px-3 py-2 text-xs bg-white/75 dark:bg-white/10"
            />

            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-[#5B62F6] text-white text-xs font-bold glow-indigo cursor-pointer"
            >
              Log Trade
            </button>
          </div>
        </form>

        {trading.journal.length > 0 && (
          <div className="space-y-2 pt-2">
            {trading.journal.map((tr) => (
              <div
                key={tr.id}
                className="rounded-2xl p-3.5 bg-white/60 dark:bg-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold">{tr.pair}</span>
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        tr.outcome === "Win"
                          ? "bg-emerald-500 text-white"
                          : tr.outcome === "Loss"
                          ? "bg-rose-500 text-white"
                          : "bg-slate-400 text-white"
                      }`}
                    >
                      {tr.outcome}
                    </span>
                    <span className="text-[11px] font-bold text-[#5C637A] dark:text-[#9AA3BF]">
                      {tr.date} • E:{tr.entry} / SL:{tr.sl} / TP:{tr.tp}
                    </span>
                    {tr.followedPlan && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" /> Plan
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold">{tr.setup}</p>
                  <p className="text-[11px] text-[#5C637A] dark:text-[#9AA3BF]">
                    Lesson: {tr.lesson}
                  </p>
                </div>
                <button
                  onClick={() =>
                    onChange({
                      ...trading,
                      journal: trading.journal.filter((j) => j.id !== tr.id),
                    })
                  }
                  className="text-[#5C637A] hover:text-rose-500 self-end sm:self-center cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
