"use client";

import { runAiTask } from "@/lib/aiRouter";
import {
  AppData,
  CachedFoodItem,
  ExerciseLog,
  FoodEntry,
  HydrationLog,
  ImpulseItem,
  TradingRiskCapital,
  WalletExpense,
} from "@/types/tracker";
import {
  Camera,
  Clock,
  Droplets,
  Dumbbell,
  Flame,
  Plus,
  ShieldAlert,
  Trash2,
  Utensils,
  Wallet,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface GymFuelWalletViewProps {
  data: AppData;
  onUpdateData: (updater: (prev: AppData) => AppData) => void;
}

export function GymFuelWalletView({
  data,
  onUpdateData,
}: GymFuelWalletViewProps) {
  const today = data.currentDate;

  // Gym state
  const [exName, setExName] = useState("Bench Press");
  const [exWeight, setExWeight] = useState(60);
  const [exReps, setExReps] = useState(8);
  const exSets = 3;
  const [bwInput, setBwInput] = useState("");
  const [nowMs] = useState(() => Date.now());

  // Food state
  const [foodQuery, setFoodQuery] = useState("");
  const [aiFoodLoading, setAiFoodLoading] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);

  // Wallet state
  const [expTitle, setExpTitle] = useState("");
  const [expAmount, setExpAmount] = useState("");
  const [expTag, setExpTag] = useState<"UPI" | "Cash" | "Card">("UPI");
  const [impulseTitle, setImpulseTitle] = useState("");
  const [impulsePrice, setImpulsePrice] = useState("");

  const exercises = useMemo(() => data.exercises ?? [], [data.exercises]);
  const bodyweight = data.bodyweight ?? [];
  const foodLogs = data.foodLogs ?? [];
  const foodCache = data.foodCache ?? {};
  const todayHydration: HydrationLog = data.hydration?.[today] ?? {
    date: today,
    waterMl: 0,
    creatineTaken: false,
  };
  const wallet = data.wallet ?? {
    totalBalanceInr: 15000,
    monthlyBudgetInr: 12000,
    expenses: [],
    impulseCooldown: [],
  };
  const riskCapital: TradingRiskCapital = data.trading?.riskCapital ?? {
    accountBalanceUsd: 10000,
    maxDailyLossPct: 3,
    maxTotalDrawdownPct: 8,
    currentDailyPnlUsd: 0,
  };

  // Beat Last Session Target for selected exercise
  const lastExerciseMatch = useMemo(() => {
    return exercises.find(
      (e) => e.name.toLowerCase() === exName.trim().toLowerCase()
    );
  }, [exercises, exName]);

  const todayFoods = foodLogs.filter((f) => f.date === today);
  const totals = todayFoods.reduce(
    (acc, f) => ({
      cal: acc.cal + f.calories,
      pro: acc.pro + f.proteinG,
      carb: acc.carb + f.carbsG,
      fat: acc.fat + f.fatsG,
    }),
    { cal: 0, pro: 0, carb: 0, fat: 0 }
  );

  const handleLogExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exName.trim()) return;
    const entry: ExerciseLog = {
      id: `ex-${Date.now()}`,
      date: today,
      name: exName.trim(),
      weightKg: Number(exWeight) || 0,
      reps: Number(exReps) || 0,
      sets: Number(exSets) || 1,
    };
    onUpdateData((prev) => ({
      ...prev,
      exercises: [entry, ...(prev.exercises ?? [])],
    }));
  };

  const handleLogBodyweight = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(bwInput);
    if (!val || val < 30) return;
    onUpdateData((prev) => {
      const filtered = (prev.bodyweight ?? []).filter((b) => b.date !== today);
      return {
        ...prev,
        bodyweight: [...filtered, { date: today, weightKg: val }].sort((a, b) =>
          a.date.localeCompare(b.date)
        ),
      };
    });
    setBwInput("");
  };

  const addWater = (ml: number) => {
    onUpdateData((prev) => {
      const cur = prev.hydration?.[today] ?? {
        date: today,
        waterMl: 0,
        creatineTaken: false,
      };
      return {
        ...prev,
        hydration: {
          ...(prev.hydration ?? {}),
          [today]: { ...cur, waterMl: Math.max(0, cur.waterMl + ml) },
        },
      };
    });
  };

  const toggleCreatine = () => {
    onUpdateData((prev) => {
      const cur = prev.hydration?.[today] ?? {
        date: today,
        waterMl: 0,
        creatineTaken: false,
      };
      return {
        ...prev,
        hydration: {
          ...(prev.hydration ?? {}),
          [today]: { ...cur, creatineTaken: !cur.creatineTaken },
        },
      };
    });
  };

  const logFoodFromCacheOrAi = async (
    queryText: string,
    imageBase64?: string
  ) => {
    const key = queryText.trim().toLowerCase();
    if (!imageBase64 && foodCache[key]) {
      const cached = foodCache[key];
      const entry: FoodEntry = {
        id: `food-${Date.now()}`,
        date: today,
        ...cached,
        source: "cache",
      };
      onUpdateData((prev) => ({
        ...prev,
        foodLogs: [entry, ...(prev.foodLogs ?? [])],
      }));
      setFoodQuery("");
      return;
    }

    setAiFoodLoading(true);
    const prompt = imageBase64
      ? `Estimate nutrition for this food photo (${queryText || "meal"}). Return ONLY valid JSON: {"name":"string","calories":number,"proteinG":number,"carbsG":number,"fatsG":number}`
      : `Estimate nutrition for "${queryText}". Return ONLY valid JSON: {"name":"string","calories":number,"proteinG":number,"carbsG":number,"fatsG":number}`;

    const res = await runAiTask("food_estimate", prompt, data, imageBase64);
    let parsed: CachedFoodItem = {
      name: queryText || "Photo Meal",
      calories: 300,
      proteinG: 20,
      carbsG: 30,
      fatsG: 10,
    };
    try {
      const match = res.text.match(/\{[\s\S]*\}/);
      if (match) {
        const obj = JSON.parse(match[0]);
        parsed = {
          name: String(obj.name || queryText || "Meal"),
          calories: Number(obj.calories) || 0,
          proteinG: Number(obj.proteinG) || 0,
          carbsG: Number(obj.carbsG) || 0,
          fatsG: Number(obj.fatsG) || 0,
        };
      }
    } catch {
      // keep safe parsed defaults
    }

    const entry: FoodEntry = {
      id: `food-${Date.now()}`,
      date: today,
      ...parsed,
      source: res.provider === "offline-fallback" ? "preset" : "ai",
    };

    onUpdateData((prev) => ({
      ...prev,
      foodLogs: [entry, ...(prev.foodLogs ?? [])],
      foodCache: key
        ? { ...(prev.foodCache ?? {}), [key]: parsed }
        : prev.foodCache,
      aiQueue: res.queueItem
        ? [...(prev.aiQueue ?? []), res.queueItem]
        : prev.aiQueue,
    }));
    setFoodQuery("");
    setAiFoodLoading(false);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const b64 = typeof reader.result === "string" ? reader.result : "";
      if (b64) logFoodFromCacheOrAi(foodQuery || file.name, b64);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(expAmount);
    if (!expTitle.trim() || !amt) return;
    const item: WalletExpense = {
      id: `exp-${Date.now()}`,
      date: today,
      amountInr: amt,
      title: expTitle.trim(),
      tag: expTag,
      category: "Personal",
    };
    onUpdateData((prev) => {
      const w = prev.wallet ?? wallet;
      return {
        ...prev,
        wallet: {
          ...w,
          totalBalanceInr: w.totalBalanceInr - amt,
          expenses: [item, ...w.expenses],
        },
      };
    });
    setExpTitle("");
    setExpAmount("");
  };

  const handleAddImpulse = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(impulsePrice);
    if (!impulseTitle.trim() || !price) return;
    const now = Date.now();
    const item: ImpulseItem = {
      id: `imp-${now}`,
      title: impulseTitle.trim(),
      priceInr: price,
      addedAt: new Date(now).toISOString(),
      unlockAt: new Date(now + 72 * 3600 * 1000).toISOString(),
      status: "cooling",
    };
    onUpdateData((prev) => {
      const w = prev.wallet ?? wallet;
      return {
        ...prev,
        wallet: { ...w, impulseCooldown: [item, ...w.impulseCooldown] },
      };
    });
    setImpulseTitle("");
    setImpulsePrice("");
  };

  return (
    <div className="space-y-5">
      {/* Row 1: Hydration & Creatine + Nutrition & Macros */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Hydration + Creatine */}
        <div className="glass-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Droplets className="w-5 h-5 text-[#00C4F0]" />
              <h3 className="text-sm font-extrabold">Hydration &amp; Creatine</h3>
            </div>
            <span className="text-xs font-extrabold text-[#00C4F0]">
              {(todayHydration.waterMl / 1000).toFixed(2)}L / 3.5L
            </span>
          </div>

          <div className="h-3 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#00C4F0] to-[#5B62F6] transition-all"
              style={{
                width: `${Math.min(100, (todayHydration.waterMl / 3500) * 100)}%`,
              }}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => addWater(250)}
              className="px-3.5 py-2 rounded-full bg-[#00C4F0]/15 text-[#0284C7] dark:text-[#38BDF8] text-xs font-bold cursor-pointer"
            >
              +250ml
            </button>
            <button
              onClick={() => addWater(500)}
              className="px-3.5 py-2 rounded-full bg-[#00C4F0] text-white text-xs font-bold cursor-pointer"
            >
              +500ml
            </button>
            <button
              onClick={toggleCreatine}
              className={`ml-auto px-3.5 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                todayHydration.creatineTaken
                  ? "bg-emerald-500 text-white"
                  : "bg-white/75 dark:bg-white/10 text-[#5C637A]"
              }`}
            >
              {todayHydration.creatineTaken ? "3g Creatine ✓" : "Take 3g Creatine"}
            </button>
          </div>
        </div>

        {/* Food & Calorie AI + Offline Cache */}
        <div className="lg:col-span-2 glass-card rounded-3xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Utensils className="w-5 h-5 text-[#FF7A45]" />
              <h3 className="text-sm font-extrabold">
                Lean-Bulk Fuel (AI + Offline Cache)
              </h3>
            </div>
            <div className="flex items-center gap-3 text-xs font-extrabold">
              <span className="text-[#FF7A45]">{totals.cal} kcal</span>
              <span className="text-emerald-600 dark:text-emerald-300">
                {Math.round(totals.pro)}g Protein
              </span>
              <span className="text-[#5C637A] dark:text-[#9AA3BF]">
                {Math.round(totals.carb)}g C • {Math.round(totals.fat)}g F
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={foodQuery}
              onChange={(e) => setFoodQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && foodQuery.trim()) {
                  logFoodFromCacheOrAi(foodQuery);
                }
              }}
              placeholder="Type meal (e.g. 200g chicken breast + rice) or snap photo..."
              className="flex-1 text-xs rounded-2xl px-3.5 py-2.5 bg-white/75 dark:bg-white/10"
            />
            <button
              onClick={() => photoRef.current?.click()}
              title="Estimate from food photo (Gemini)"
              className="px-3 py-2 rounded-2xl bg-white/80 dark:bg-white/10 text-[#5B62F6] cursor-pointer"
            >
              <Camera className="w-4 h-4" />
            </button>
            <input
              ref={photoRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <button
              onClick={() => foodQuery.trim() && logFoodFromCacheOrAi(foodQuery)}
              disabled={aiFoodLoading}
              className="px-4 py-2 rounded-2xl bg-[#5B62F6] text-white text-xs font-bold glow-indigo cursor-pointer"
            >
              {aiFoodLoading ? "..." : "Log Food"}
            </button>
          </div>

          {/* 1-Tap Cached Meal Presets */}
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(foodCache)
              .slice(0, 6)
              .map(([k, item]) => (
                <button
                  key={k}
                  onClick={() => logFoodFromCacheOrAi(k)}
                  className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/65 dark:bg-white/10 hover:bg-[#5B62F6] hover:text-white transition cursor-pointer"
                >
                  + {item.name} ({item.proteinG}g P)
                </button>
              ))}
          </div>

          {todayFoods.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {todayFoods.map((f) => (
                <span
                  key={f.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/70 dark:bg-white/10 text-[11px] font-semibold"
                >
                  {f.name} ({f.calories} kcal, {f.proteinG}g P)
                  <button
                    onClick={() =>
                      onUpdateData((prev) => ({
                        ...prev,
                        foodLogs: (prev.foodLogs ?? []).filter(
                          (item) => item.id !== f.id
                        ),
                      }))
                    }
                    className="text-rose-500 font-bold cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Gym Weight x Reps Logger + Bodyweight Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass-card rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Dumbbell className="w-5 h-5 text-[#FF7A45]" />
              <h3 className="text-sm font-extrabold">
                Gym Lift Logger &amp; Beat Last Session
              </h3>
            </div>
            {lastExerciseMatch && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#FF7A45]/15 text-[#E55B24] dark:text-[#FF956B] text-[11px] font-bold">
                Target: {lastExerciseMatch.weightKg + 2.5}kg ×{" "}
                {lastExerciseMatch.reps}
              </span>
            )}
          </div>

          <form onSubmit={handleLogExercise} className="grid grid-cols-4 gap-2">
            <input
              type="text"
              value={exName}
              onChange={(e) => setExName(e.target.value)}
              placeholder="Exercise"
              className="col-span-2 text-xs rounded-xl px-3 py-2 bg-white/75 dark:bg-white/10"
            />
            <input
              type="number"
              step="0.5"
              value={exWeight}
              onChange={(e) => setExWeight(Number(e.target.value))}
              placeholder="kg"
              className="text-xs rounded-xl px-2.5 py-2 bg-white/75 dark:bg-white/10"
            />
            <div className="flex gap-1">
              <input
                type="number"
                value={exReps}
                onChange={(e) => setExReps(Number(e.target.value))}
                placeholder="Reps"
                className="w-full text-xs rounded-xl px-2 py-2 bg-white/75 dark:bg-white/10"
              />
              <button
                type="submit"
                className="px-3 rounded-xl bg-[#FF7A45] text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </form>

          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {exercises.slice(0, 6).map((ex) => (
              <div
                key={ex.id}
                className="flex items-center justify-between text-xs rounded-2xl px-3 py-2 bg-white/55 dark:bg-white/5"
              >
                <span className="font-bold">
                  {ex.name} — {ex.weightKg}kg × {ex.reps} ({ex.sets} sets)
                </span>
                <span className="text-[11px] text-[#5C637A] dark:text-[#9AA3BF]">
                  {ex.date}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Weekly Bodyweight Trendline */}
        <div className="glass-card rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-[#5B62F6]" />
              <h3 className="text-sm font-extrabold">Bodyweight Trend (kg)</h3>
            </div>
            <form onSubmit={handleLogBodyweight} className="flex gap-1.5">
              <input
                type="number"
                step="0.1"
                value={bwInput}
                onChange={(e) => setBwInput(e.target.value)}
                placeholder="Today kg"
                className="w-24 text-xs rounded-xl px-2.5 py-1.5 bg-white/75 dark:bg-white/10"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-[#5B62F6] text-white text-xs font-bold cursor-pointer"
              >
                Log
              </button>
            </form>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={bodyweight.slice(-10)}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis domain={["auto", "auto"]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="weightKg"
                  stroke="#5B62F6"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3: Personal Wallet & 72-Hr Impulse Cooldown vs. Trading Risk Capital */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Personal Wallet */}
        <div className="lg:col-span-2 glass-card rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wallet className="w-5 h-5 text-emerald-500" />
              <h3 className="text-sm font-extrabold">
                Personal Wallet (Separate from Trading Capital)
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
                Balance:
              </span>
              <input
                type="number"
                value={wallet.totalBalanceInr}
                onChange={(e) =>
                  onUpdateData((prev) => ({
                    ...prev,
                    wallet: {
                      ...(prev.wallet ?? wallet),
                      totalBalanceInr: Number(e.target.value) || 0,
                    },
                  }))
                }
                className="w-28 text-sm font-extrabold rounded-xl px-2.5 py-1 bg-white/75 dark:bg-white/10 text-right"
              />
            </div>
          </div>

          <form onSubmit={handleAddExpense} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={expTitle}
              onChange={(e) => setExpTitle(e.target.value)}
              placeholder="Expense (e.g. Paneer / Metro)"
              className="flex-1 min-w-[140px] text-xs rounded-xl px-3 py-2 bg-white/75 dark:bg-white/10"
            />
            <input
              type="number"
              value={expAmount}
              onChange={(e) => setExpAmount(e.target.value)}
              placeholder="₹ Amount"
              className="w-24 text-xs rounded-xl px-3 py-2 bg-white/75 dark:bg-white/10"
            />
            <select
              value={expTag}
              onChange={(e) =>
                setExpTag(e.target.value as "UPI" | "Cash" | "Card")
              }
              className="text-xs font-bold rounded-xl px-2.5 py-2 bg-white/75 dark:bg-white/10"
            >
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-500 text-white text-xs font-bold cursor-pointer"
            >
              Spend
            </button>
          </form>

          {/* 72-Hr Impulse Cooldown */}
          <div className="pt-2 border-t border-black/5 dark:border-white/10 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#FF7A45]">
              <Clock className="w-3.5 h-3.5" /> 72-Hour Impulse Cooldown List
            </div>
            <form onSubmit={handleAddImpulse} className="flex gap-2">
              <input
                type="text"
                value={impulseTitle}
                onChange={(e) => setImpulseTitle(e.target.value)}
                placeholder="Want to buy..."
                className="flex-1 text-xs rounded-xl px-3 py-1.5 bg-white/75 dark:bg-white/10"
              />
              <input
                type="number"
                value={impulsePrice}
                onChange={(e) => setImpulsePrice(e.target.value)}
                placeholder="₹"
                className="w-24 text-xs rounded-xl px-3 py-1.5 bg-white/75 dark:bg-white/10"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-[#FF7A45] text-white text-xs font-bold cursor-pointer"
              >
                Freeze 72h
              </button>
            </form>
            <div className="flex flex-wrap gap-2">
              {wallet.impulseCooldown
                .filter((i) => i.status === "cooling")
                .map((item) => {
                  const hrsLeft = Math.max(
                    0,
                    Math.ceil(
                      (new Date(item.unlockAt).getTime() - nowMs) / 3600000
                    )
                  );
                  return (
                    <div
                      key={item.id}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#FF7A45]/10 text-xs font-semibold"
                    >
                      <span>
                        {item.title} (₹{item.priceInr}) • {hrsLeft}h left
                      </span>
                      <button
                        onClick={() =>
                          onUpdateData((prev) => ({
                            ...prev,
                            wallet: {
                              ...(prev.wallet ?? wallet),
                              impulseCooldown: (
                                prev.wallet ?? wallet
                              ).impulseCooldown.filter((x) => x.id !== item.id),
                            },
                          }))
                        }
                        className="text-rose-500 cursor-pointer"
                        title="Skip & Save"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Trading Capital & Prop-Firm Guardrails */}
        <div className="glass-card rounded-3xl p-5 space-y-3 border-l-4 border-l-amber-500">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-500" />
            <h3 className="text-sm font-extrabold">
              Trading Capital &amp; Prop Guardrails
            </h3>
          </div>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#5C637A] dark:text-[#9AA3BF]">
                Account ($)
              </span>
              <input
                type="number"
                value={riskCapital.accountBalanceUsd}
                onChange={(e) =>
                  onUpdateData((prev) => ({
                    ...prev,
                    trading: {
                      ...(prev.trading!),
                      riskCapital: {
                        ...riskCapital,
                        accountBalanceUsd: Number(e.target.value) || 0,
                      },
                    },
                  }))
                }
                className="w-24 font-extrabold rounded-xl px-2.5 py-1 bg-white/75 dark:bg-white/10 text-right"
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#5C637A] dark:text-[#9AA3BF]">
                Max Daily Loss ({riskCapital.maxDailyLossPct}%)
              </span>
              <span className="font-extrabold text-rose-500">
                -$
                {(
                  (riskCapital.accountBalanceUsd * riskCapital.maxDailyLossPct) /
                  100
                ).toFixed(0)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#5C637A] dark:text-[#9AA3BF]">
                Max Drawdown ({riskCapital.maxTotalDrawdownPct}%)
              </span>
              <span className="font-extrabold text-amber-600 dark:text-amber-300">
                -$
                {(
                  (riskCapital.accountBalanceUsd *
                    riskCapital.maxTotalDrawdownPct) /
                  100
                ).toFixed(0)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-black/5 dark:border-white/10">
              <span className="font-bold">Today PnL ($)</span>
              <input
                type="number"
                value={riskCapital.currentDailyPnlUsd}
                onChange={(e) =>
                  onUpdateData((prev) => ({
                    ...prev,
                    trading: {
                      ...(prev.trading!),
                      riskCapital: {
                        ...riskCapital,
                        currentDailyPnlUsd: Number(e.target.value) || 0,
                      },
                    },
                  }))
                }
                className="w-24 font-extrabold rounded-xl px-2.5 py-1 bg-white/75 dark:bg-white/10 text-right"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
