"use client";

import { DEFAULT_INSTRUMENTS } from "@/data/defaults";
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
  const instruments = trading.instruments?.length
    ? trading.instruments
    : DEFAULT_INSTRUMENTS;

  const [newTicker, setNewTicker] = useState("");
  const [newRule, setNewRule] = useState("");
  const [newStageTitle, setNewStageTitle] = useState("");
  const [subtopicDrafts, setSubtopicDrafts] = useState<Record<string, string>>({});

  // Journal Filters
  const [filterMarket, setFilterMarket] = useState<string>("ALL");
  const [filterSession, setFilterSession] = useState<string>("ALL");
  const [filterSetup, setFilterSetup] = useState<string>("");

  // Quick Trade Journal form
  const [pair, setPair] = useState(instruments[0] ?? "XAUUSD");
  const [session, setSession] = useState<"Asian" | "London" | "NY">("London");
  const [rMultiple, setRMultiple] = useState("1.5");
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

  const filteredJournal = useMemo(() => {
    const q = filterSetup.trim().toLowerCase();
    return trading.journal.filter((t) => {
      if (filterMarket !== "ALL" && t.pair !== filterMarket) return false;
      if (filterSession !== "ALL" && (t.session ?? "London") !== filterSession)
        return false;
      if (q && !t.setup.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [trading.journal, filterMarket, filterSession, filterSetup]);

  const stats = useMemo(() => {
    const total = filteredJournal.length;
    const wins = filteredJournal.filter((t) => t.outcome === "Win").length;
    const followed = filteredJournal.filter((t) => t.followedPlan).length;
    const avgR =
      total > 0
        ? (
            filteredJournal.reduce(
              (acc, t) =>
                acc +
                (t.rMultiple ??
                  (t.outcome === "Win" ? 1.5 : t.outcome === "Loss" ? -1 : 0)),
              0
            ) / total
          ).toFixed(2)
        : "0.00";
    const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;
    const ruleRate = total > 0 ? Math.round((followed / total) * 100) : 0;
    const doneStages = trading.stages.filter((s) => s.status === "Done").length;
    const roadmapPct =
      trading.stages.length > 0
        ? Math.round((doneStages / trading.stages.length) * 100)
        : 0;
    return { total, winRate, ruleRate, avgR, roadmapPct };
  }, [filteredJournal, trading.stages]);

  const handleAddTicker = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newTicker.trim().toUpperCase();
    if (!clean || instruments.includes(clean)) return;
    onChange({
      ...trading,
      instruments: [...instruments, clean],
    });
    setPair(clean);
    setNewTicker("");
  };

  const handleRemoveTicker = (ticker: string) => {
    if (instruments.length <= 1) return;
    const next = instruments.filter((i) => i !== ticker);
    onChange({ ...trading, instruments: next });
    if (pair === ticker) setPair(next[0]);
    if (filterMarket === ticker) setFilterMarket("ALL");
  };

  const handleAddTrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!setup.trim()) return;
    const item: TradeJournalEntry = {
      id: `trd-${Date.now()}`,
      date: todayDate || "Today",
      pair,
      session,
      rMultiple: Number(rMultiple) || 0,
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
      <div className="glass-card rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold break-words">
              Multi-Market Trading Roadmap &amp; Mindset Hub
            </h2>
            <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF] break-words">
              Forex, Metals, Indices, Crypto &amp; Custom Watchlist • Risk Rules &amp; Journal.
            </p>
          </div>
        </div>
      </div>

      {/* Editable Watchlist / Instrument Selector */}
      <div className="glass-card rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#5C637A] dark:text-[#9AA3BF]">
            Active Markets &amp; Watchlist
          </h3>
          <form onSubmit={handleAddTicker} className="flex gap-1.5">
            <input
              type="text"
              value={newTicker}
              onChange={(e) => setNewTicker(e.target.value)}
              placeholder="Add ticker (e.g. SOLUSD)"
              className="w-36 text-xs rounded-full px-3 py-1.5 bg-white/75 dark:bg-white/10"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-full bg-[#5B62F6] text-white text-xs font-bold cursor-pointer"
            >
              + Add
            </button>
          </form>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {instruments.map((inst) => (
            <span
              key={inst}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                pair === inst
                  ? "bg-[#5B62F6] text-white"
                  : "bg-white/70 dark:bg-white/10"
              }`}
            >
              <button
                type="button"
                onClick={() => setPair(inst)}
                className="cursor-pointer"
              >
                {inst}
              </button>
              {instruments.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveTicker(inst)}
                  className="opacity-70 hover:opacity-100 cursor-pointer"
                  aria-label={`Remove ${inst}`}
                >
                  ×
                </button>
              )}
            </span>
          ))}
        </div>
      </div>

      {/* Dynamic Stats (filtered by Market/Session/Setup) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="glass-card rounded-3xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              Win Rate
            </span>
            <Trophy className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-extrabold mt-1.5">{stats.winRate}%</p>
        </div>

        <div className="glass-card rounded-3xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              Rule-Following
            </span>
            <ShieldAlert className="w-4 h-4 text-[#5B62F6]" />
          </div>
          <p className="text-2xl font-extrabold mt-1.5">{stats.ruleRate}%</p>
        </div>

        <div className="glass-card rounded-3xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              Avg R-Multiple
            </span>
            <TrendingUp className="w-4 h-4 text-[#00C4F0]" />
          </div>
          <p className="text-2xl font-extrabold mt-1.5">{stats.avgR}R</p>
        </div>

        <div className="glass-card rounded-3xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              Trades
            </span>
            <BookMarked className="w-4 h-4 text-[#FF7A45]" />
          </div>
          <p className="text-2xl font-extrabold mt-1.5">{stats.total}</p>
        </div>

        <div className="col-span-2 lg:col-span-1 glass-card rounded-3xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
              Roadmap
            </span>
            <Target className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-extrabold mt-1.5">{stats.roadmapPct}%</p>
        </div>
      </div>

      {/* Trading Rules + Daily Mindset Check-in */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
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
                <span className="text-xs font-semibold break-words min-w-0">
                  {rule}
                </span>
                <button
                  onClick={() =>
                    onChange({
                      ...trading,
                      rules: trading.rules.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-[#5C637A] hover:text-rose-500 cursor-pointer shrink-0"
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
              className="flex-1 min-w-0 text-xs rounded-xl px-3 py-2 bg-white/75 dark:bg-white/10"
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
              className="px-3.5 py-2 rounded-xl bg-[#5B62F6] text-white text-xs font-bold cursor-pointer shrink-0"
            >
              Add Rule
            </button>
          </div>
        </div>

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

      {/* Multi-Market Learning Roadmap */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-extrabold">
            Price Action &amp; Execution Roadmap
          </h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={newStageTitle}
              onChange={(e) => setNewStageTitle(e.target.value)}
              placeholder="Add custom stage..."
              className="w-40 text-xs rounded-full px-3.5 py-1.5 bg-white/75 dark:bg-white/10"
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
              className="glass-card rounded-3xl p-4 sm:p-5 space-y-3 min-w-0"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5C637A] dark:text-[#9AA3BF]">
                    Stage {stage.order}
                  </span>
                  <h4 className="text-sm font-extrabold break-words">
                    {stage.title}
                  </h4>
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
                      className="rounded accent-[#5B62F6] shrink-0"
                    />
                    <span
                      className={`break-words ${
                        sub.done ? "line-through opacity-60" : ""
                      }`}
                    >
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
                  className="flex-1 min-w-0 text-xs rounded-xl px-2.5 py-1.5 bg-white/75 dark:bg-white/10"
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
                                {
                                  id: `sub-${Date.now()}`,
                                  title: val,
                                  done: false,
                                },
                              ],
                            }
                          : s
                      ),
                    });
                    setSubtopicDrafts((p) => ({ ...p, [stage.id]: "" }));
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-[#5B62F6]/15 text-[#5B62F6] text-xs font-bold cursor-pointer shrink-0"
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

      {/* Multi-Market Trade Journal + Dynamic Filters */}
      <div className="glass-card rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-extrabold">Multi-Market Trade Journal</h3>
          <div className="flex flex-wrap gap-2">
            <select
              value={filterMarket}
              onChange={(e) => setFilterMarket(e.target.value)}
              className="text-xs font-bold rounded-full px-3 py-1.5 bg-white/75 dark:bg-white/10"
            >
              <option value="ALL">All Markets</option>
              {instruments.map((inst) => (
                <option key={inst} value={inst}>
                  {inst}
                </option>
              ))}
            </select>
            <select
              value={filterSession}
              onChange={(e) => setFilterSession(e.target.value)}
              className="text-xs font-bold rounded-full px-3 py-1.5 bg-white/75 dark:bg-white/10"
            >
              <option value="ALL">All Sessions</option>
              <option value="Asian">Asian</option>
              <option value="London">London</option>
              <option value="NY">NY</option>
            </select>
            <input
              type="text"
              value={filterSetup}
              onChange={(e) => setFilterSetup(e.target.value)}
              placeholder="Filter setup..."
              className="w-28 text-xs rounded-full px-3 py-1.5 bg-white/75 dark:bg-white/10"
            />
          </div>
        </div>

        <form onSubmit={handleAddTrade} className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
            <select
              value={pair}
              onChange={(e) => setPair(e.target.value)}
              className="rounded-xl px-3 py-2 text-xs font-bold bg-white/75 dark:bg-white/10"
            >
              {instruments.map((inst) => (
                <option key={inst} value={inst}>
                  {inst}
                </option>
              ))}
            </select>
            <select
              value={session}
              onChange={(e) =>
                setSession(e.target.value as "Asian" | "London" | "NY")
              }
              className="rounded-xl px-3 py-2 text-xs font-bold bg-white/75 dark:bg-white/10"
            >
              <option value="Asian">Asian</option>
              <option value="London">London</option>
              <option value="NY">NY</option>
            </select>
            <input
              type="text"
              required
              value={setup}
              onChange={(e) => setSetup(e.target.value)}
              placeholder="Setup / Reason"
              className="col-span-2 rounded-xl px-3 py-2 text-xs bg-white/75 dark:bg-white/10"
            />
            <input
              type="text"
              value={entry}
              onChange={(e) => setEntry(e.target.value)}
              placeholder="Entry"
              className="rounded-xl px-3 py-2 text-xs bg-white/75 dark:bg-white/10"
            />
            <input
              type="number"
              step="0.1"
              value={rMultiple}
              onChange={(e) => setRMultiple(e.target.value)}
              placeholder="R (e.g. 2.0)"
              className="rounded-xl px-3 py-2 text-xs bg-white/75 dark:bg-white/10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="text"
              value={sl}
              onChange={(e) => setSl(e.target.value)}
              placeholder="SL"
              className="w-20 rounded-xl px-3 py-2 text-xs bg-white/75 dark:bg-white/10"
            />
            <input
              type="text"
              value={tp}
              onChange={(e) => setTp(e.target.value)}
              placeholder="TP"
              className="w-20 rounded-xl px-3 py-2 text-xs bg-white/75 dark:bg-white/10"
            />
            <select
              value={outcome}
              onChange={(e) =>
                setOutcome(e.target.value as "Win" | "Loss" | "BE")
              }
              className="rounded-xl px-3 py-2 text-xs font-bold bg-white/75 dark:bg-white/10"
            >
              <option value="Win">Win</option>
              <option value="Loss">Loss</option>
              <option value="BE">Break Even</option>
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
              Plan: {followedPlan ? "Yes ✓" : "No ✗"}
            </button>

            <input
              type="text"
              value={lesson}
              onChange={(e) => setLesson(e.target.value)}
              placeholder="Lesson learned..."
              className="flex-1 min-w-[160px] rounded-xl px-3 py-2 text-xs bg-white/75 dark:bg-white/10"
            />

            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-[#5B62F6] text-white text-xs font-bold glow-indigo cursor-pointer"
            >
              Log Trade
            </button>
          </div>
        </form>

        {filteredJournal.length > 0 && (
          <div className="space-y-2 pt-2">
            {filteredJournal.map((tr) => (
              <div
                key={tr.id}
                className="rounded-2xl p-3.5 bg-white/60 dark:bg-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold">{tr.pair}</span>
                    {tr.session && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#5B62F6]/15 text-[#5B62F6]">
                        {tr.session}
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        tr.outcome === "Win"
                          ? "bg-emerald-500 text-white"
                          : tr.outcome === "Loss"
                          ? "bg-rose-500 text-white"
                          : "bg-slate-400 text-white"
                      }`}
                    >
                      {tr.outcome} ({tr.rMultiple ?? 0}R)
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
                  <p className="text-xs font-semibold break-words">{tr.setup}</p>
                  <p className="text-[11px] text-[#5C637A] dark:text-[#9AA3BF] break-words">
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
                  className="text-[#5C637A] hover:text-rose-500 self-end sm:self-center cursor-pointer shrink-0"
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
