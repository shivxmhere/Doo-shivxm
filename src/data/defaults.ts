import { AppData, AppSettings, MoodLevel, ReminderItem, ScheduleTask, TradingData } from "@/types/tracker";

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const MOOD_OPTIONS: {
  id: MoodLevel;
  emoji: string;
  label: string;
  color: string;
  score: number;
}[] = [
  { id: "ecstatic", emoji: "😄", label: "Unstoppable", color: "#4ADE80", score: 6 },
  { id: "energized", emoji: "🤩", label: "Energized", color: "#60A5FA", score: 5 },
  { id: "focused", emoji: "🎯", label: "Locked In", color: "#5B62F6", score: 4 },
  { id: "tired", emoji: "😪", label: "Low Battery", color: "#FBBF24", score: 3 },
  { id: "stressed", emoji: "😣", label: "Stressed", color: "#FB923C", score: 2 },
  { id: "drained", emoji: "😵", label: "Drained", color: "#F87171", score: 1 },
];

export const DEFAULT_TASKS: ScheduleTask[] = [
  {
    id: "task-0500",
    time: "5:00 AM",
    sortMinutes: 300,
    title: "Wake up, hydrate, light pre-workout snack",
    category: "Wellness",
    durationMinutes: 30,
    status: "pending",
    alternateAction: "Drink 500ml water immediately + grab a banana or handful of almonds before starting.",
    reminderEnabled: true,
  },
  {
    id: "task-0530",
    time: "5:30 AM – 7:30 AM",
    sortMinutes: 330,
    title: "Gym Session",
    category: "Gym",
    durationMinutes: 120,
    status: "pending",
    alternateAction: "Missed morning gym? Do a 20-min evening resistance-band or bodyweight HIIT session at 5:00 PM.",
    reminderEnabled: true,
  },
  {
    id: "task-0730",
    time: "7:30 AM",
    sortMinutes: 450,
    title: "Recovery, skincare, high-protein breakfast + 3g creatine",
    category: "Wellness",
    durationMinutes: 45,
    status: "pending",
    alternateAction: "Quick 5-min cold splash + whey shake with 3g creatine and Greek yogurt.",
    reminderEnabled: true,
  },
  {
    id: "task-0815",
    time: "8:15 AM",
    sortMinutes: 495,
    title: "Sprint 1: Deep Study (CS/DA)",
    category: "Study",
    durationMinutes: 45,
    status: "pending",
    alternateAction: "Move to 6:30 PM light review: summarize 1 core concept + solve 3 flashcards.",
  },
  {
    id: "task-0900",
    time: "9:00 AM",
    sortMinutes: 540,
    title: "Sprint 2: Coding / Building",
    category: "Coding",
    durationMinutes: 45,
    status: "pending",
    alternateAction: "Ship one 15-min micro-commit or fix a single UI/API bug during afternoon block.",
  },
  {
    id: "task-1000",
    time: "10:00 AM",
    sortMinutes: 600,
    title: "Sprint 3: XAUUSD Trading Prep",
    category: "Trading",
    durationMinutes: 45,
    status: "pending",
    alternateAction: "Review HTF (4H/Daily) key levels and economic calendar for 10 mins before NY open.",
  },
  {
    id: "task-1045",
    time: "10:45 AM",
    sortMinutes: 645,
    title: "Sprint 4: Active Problem Solving",
    category: "Study",
    durationMinutes: 45,
    status: "pending",
    alternateAction: "Solve 1 timed medium DSA/SQL problem or debug one tricky edge case.",
  },
  {
    id: "task-1130",
    time: "11:30 AM",
    sortMinutes: 690,
    title: "Midday snack + water check",
    category: "Wellness",
    durationMinutes: 15,
    status: "pending",
    alternateAction: "Drink 500ml water right now + grab protein bar or fruit.",
    reminderEnabled: true,
  },
  {
    id: "task-1215",
    time: "12:15 PM",
    sortMinutes: 735,
    title: "Sprint 5: Outreach / Portfolio / Hackathon prep",
    category: "Coding",
    durationMinutes: 45,
    status: "pending",
    alternateAction: "Send 2 cold DMs/applications or polish 1 README/portfolio bullet.",
  },
  {
    id: "task-1315",
    time: "1:15 PM",
    sortMinutes: 795,
    title: "Lunch + 20–30 min power nap",
    category: "Wellness",
    durationMinutes: 60,
    status: "pending",
    alternateAction: "No time for nap? Do 10-min NSDR / eyes-closed breathing reset after lunch.",
  },
  {
    id: "task-1415",
    time: "2:15 PM",
    sortMinutes: 855,
    title: "Sprint 6 & 7: Lecture (45m) → Apply/Code (45m)",
    category: "Study",
    durationMinutes: 90,
    status: "pending",
    alternateAction: "Watch lecture at 1.5x speed and build a 15-min minimal code snippet from it.",
  },
  {
    id: "task-1600",
    time: "4:00 PM",
    sortMinutes: 960,
    title: "Sprint 8: Trading Session / Backtesting",
    category: "Trading",
    durationMinutes: 60,
    status: "pending",
    alternateAction: "Backtest 5 clean XAUUSD setups on replay & log screenshots in journal.",
  },
  {
    id: "task-1700",
    time: "5:00 PM",
    sortMinutes: 1020,
    title: "Free / Social / Sports Block",
    category: "Lifestyle",
    durationMinutes: 90,
    status: "pending",
    alternateAction: "Take a 20-min outdoor walk without phone to decompress.",
  },
  {
    id: "task-1830",
    time: "6:30 PM",
    sortMinutes: 1110,
    title: "Sprint 9: Daily Review & Next-Day Plan",
    category: "Review",
    durationMinutes: 45,
    status: "pending",
    alternateAction: "Write 3 wins from today and top 3 priorities for tomorrow in 5 minutes.",
  },
  {
    id: "task-1915",
    time: "7:15 PM",
    sortMinutes: 1155,
    title: "Dinner",
    category: "Wellness",
    durationMinutes: 45,
    status: "pending",
    alternateAction: "Prioritize lean protein + veggies, avoid heavy sugar before bed.",
  },
  {
    id: "task-2030",
    time: "8:30 PM",
    sortMinutes: 1230,
    title: "Pack gym bag, night skincare",
    category: "Wellness",
    durationMinutes: 30,
    status: "pending",
    alternateAction: "Set out gym clothes + bottle by the door so 5:00 AM is frictionless.",
    reminderEnabled: true,
  },
  {
    id: "task-2200",
    time: "10:00 PM",
    sortMinutes: 1320,
    title: "Lights out (7 hrs sleep)",
    category: "Sleep",
    durationMinutes: 420,
    status: "pending",
    alternateAction: "Screens off immediately, dim lights, 4-7-8 breathing for 3 minutes.",
    reminderEnabled: true,
  },
];

export const DEFAULT_REMINDERS: ReminderItem[] = [
  {
    id: "rem-wake",
    time24: "05:00",
    title: "5:00 AM Wake-up & Hydrate",
    message: "Drink water + light pre-workout snack. Time to move!",
    enabled: true,
    category: "Wellness",
  },
  {
    id: "rem-creatine",
    time24: "07:30",
    title: "Breakfast + 3g Creatine",
    message: "Post-gym recovery: skincare, high-protein breakfast & 3g creatine.",
    enabled: true,
    category: "Wellness",
  },
  {
    id: "rem-water-1",
    time24: "11:30",
    title: "Midday Water & Snack Check",
    message: "Pause between sprints—hydrate (500ml) and refuel.",
    enabled: true,
    category: "Wellness",
  },
  {
    id: "rem-water-2",
    time24: "15:45",
    title: "Pre-Trading Water Check",
    message: "Hydrate and clear your head before Sprint 8 XAUUSD session.",
    enabled: true,
    category: "Trading",
  },
  {
    id: "rem-bag",
    time24: "20:30",
    title: "Pack Gym Bag & Skincare",
    message: "Prep tomorrow's gym gear so 5:00 AM has zero friction.",
    enabled: true,
    category: "Gym",
  },
  {
    id: "rem-sleep",
    time24: "22:00",
    title: "Lights Out (7 hrs Sleep)",
    message: "Protect your 5:00 AM energy. Phone down, lights out!",
    enabled: true,
    category: "Sleep",
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  userName: "Shivam",
  theme: "light",
  soundEnabled: true,
  alarmTone: "chime",
  alarmVolume: 0.75,
  notificationsEnabled: false,
  defaultSprintMinutes: 45,
};

export const DEFAULT_INSTRUMENTS = [
  "XAUUSD",
  "EURUSD",
  "GBPUSD",
  "USDJPY",
  "NAS100",
  "US30",
  "NIFTY50",
  "BTCUSD",
  "ETHUSD",
];

export const DEFAULT_TRADING_DATA: TradingData = {
  instruments: DEFAULT_INSTRUMENTS,
  rules: [
    "Max 1% risk per trade (strict SL, never move SL wider)",
    "Max 2 trades per day — stop after 2 losses",
    "Only trade active session windows (Asian / London / NY)",
    "No FOMO entries; wait for candle close confirmation",
  ],
  mindsetLogs: {},
  journal: [],
  riskCapital: {
    accountBalanceUsd: 10000,
    maxDailyLossPct: 3,
    maxTotalDrawdownPct: 8,
    currentDailyPnlUsd: 0,
  },
  stages: [
    {
      id: "stg-1",
      order: 1,
      title: "Market Structure & Liquidity",
      status: "Learning",
      subtopics: [
        { id: "sub-1a", title: "BOS vs CHoCH (HTF & LTF alignment)", done: false },
        { id: "sub-1b", title: "Buy-side & Sell-side Liquidity Sweeps", done: false },
        { id: "sub-1c", title: "Premium vs Discount zones", done: false },
      ],
      notes: "",
    },
    {
      id: "stg-2",
      order: 2,
      title: "Candlestick Patterns & Order Blocks",
      status: "Learning",
      subtopics: [
        { id: "sub-2a", title: "Bullish & Bearish Order Blocks + Mitigation", done: false },
        { id: "sub-2b", title: "Fair Value Gaps (FVG) & Imbalances", done: false },
        { id: "sub-2c", title: "Rejection wicks at key HTF levels", done: false },
      ],
      notes: "",
    },
    {
      id: "stg-3",
      order: 3,
      title: "Volume Profile & Key Session Levels (London / NY Overlap)",
      status: "Learning",
      subtopics: [
        { id: "sub-3a", title: "Asian Range High/Low sweep setups", done: false },
        { id: "sub-3b", title: "POC, VAH, VAL reaction on XAUUSD", done: false },
        { id: "sub-3c", title: "Previous Day High/Low (PDH/PDL)", done: false },
      ],
      notes: "",
    },
    {
      id: "stg-4",
      order: 4,
      title: "Risk Management & Prop-Firm Rules (Drawdown, Lot Sizing)",
      status: "Learning",
      subtopics: [
        { id: "sub-4a", title: "Fixed fractional lot size calculator (0.5%–1%)", done: false },
        { id: "sub-4b", title: "Daily drawdown & max trailing drawdown guardrails", done: false },
      ],
      notes: "",
    },
    {
      id: "stg-5",
      order: 5,
      title: "Backtesting & Strategy Validation",
      status: "Learning",
      subtopics: [
        { id: "sub-5a", title: "Backtest 50–100 XAUUSD replay trades", done: false },
        { id: "sub-5b", title: "Log win rate, avg R:R, and best session window", done: false },
      ],
      notes: "",
    },
    {
      id: "stg-6",
      order: 6,
      title: "Live Execution & Journaling",
      status: "Learning",
      subtopics: [
        { id: "sub-6a", title: "Pre-session checklist & mindset check-in", done: false },
        { id: "sub-6b", title: "Post-trade screenshot + lesson logged", done: false },
      ],
      notes: "",
    },
  ],
};

export const DEFAULT_FOOD_CACHE = {
  "3 boiled eggs": { name: "3 Boiled Eggs", calories: 220, proteinG: 19, carbsG: 2, fatsG: 15 },
  "100g paneer": { name: "100g Paneer", calories: 265, proteinG: 18, carbsG: 3, fatsG: 20 },
  "1 scoop whey": { name: "1 Scoop Whey + Water", calories: 120, proteinG: 24, carbsG: 3, fatsG: 1.5 },
  "150g chicken breast": { name: "150g Chicken Breast", calories: 248, proteinG: 46, carbsG: 0, fatsG: 5 },
  "oats 60g + milk": { name: "Oats 60g + 250ml Milk", calories: 380, proteinG: 16, carbsG: 55, fatsG: 10 },
  "1 banana": { name: "1 Medium Banana", calories: 105, proteinG: 1.3, carbsG: 27, fatsG: 0.4 },
};

export const DEFAULT_MOTTO_PRESETS = [
  "FAST-SWITCH PRODUCTIVITY • GYM • TRADING",
  "45-MIN SPRINTS. ZERO GUILT. RELENTLESS MOMENTUM.",
  "5 AM GYM • CLEAN CODE • DISCIPLINED XAUUSD.",
  "EXECUTE THE BLOCK OR ADAPT IMMEDIATELY.",
];

export function createDefaultAppData(dateStr = ""): AppData {
  return {
    schemaVersion: 3,
    version: 3,
    currentDate: dateStr,
    tasks: DEFAULT_TASKS.map((t) => ({ ...t })),
    reminders: DEFAULT_REMINDERS.map((r) => ({ ...r, repeatDays: [0, 1, 2, 3, 4, 5, 6] })),
    history: {},
    weeklyReflections: {},
    academics: [],
    trading: structuredClone(DEFAULT_TRADING_DATA),
    energyMode: "High",
    motto: {
      pinned: DEFAULT_MOTTO_PRESETS[0],
      presets: DEFAULT_MOTTO_PRESETS,
      rotating: false,
    },
    xp: {
      totalXp: 120,
      level: 2,
      switchCountToday: 0,
      distractionCountToday: 0,
      milestones: [],
    },
    exercises: [],
    bodyweight: [],
    foodLogs: [],
    foodCache: { ...DEFAULT_FOOD_CACHE },
    hydration: {},
    wallet: {
      totalBalanceInr: 15000,
      monthlyBudgetInr: 12000,
      expenses: [],
      impulseCooldown: [],
    },
    healthMetrics: {},
    calendar2027: [],
    aiQueue: [],
    smartZones: [],
    locationState: {
      city: "Patna",
      status: "Manual",
      updatedAt: 0,
    },
    songLogs: [],
    todayMood: undefined,
    todaySprintsCompleted: 0,
    todayFocusMinutes: 0,
    settings: { ...DEFAULT_SETTINGS },
  };
}
