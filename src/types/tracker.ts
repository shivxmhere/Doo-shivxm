export type TaskStatus = "pending" | "done" | "skipped";

export type TaskCategory =
  | "Gym"
  | "Study"
  | "Coding"
  | "Trading"
  | "Wellness"
  | "Lifestyle"
  | "Review"
  | "Sleep";

export type MoodLevel =
  | "ecstatic"
  | "energized"
  | "focused"
  | "tired"
  | "stressed"
  | "drained";

export type EnergyMode = "Low" | "Medium" | "High";

export interface ScheduleTask {
  id: string;
  time: string;
  sortMinutes: number;
  title: string;
  category: TaskCategory;
  durationMinutes: number;
  status: TaskStatus;
  alternateAction: string;
  alternateCompleted?: boolean;
  carriedOverTo?: string;
  energyFit?: EnergyMode;
  reminderEnabled?: boolean;
  notes?: string;
}

export type AlertTone = "chime" | "bell" | "pulse" | "classic" | "silent";

export interface ReminderItem {
  id: string;
  time24: string;
  title: string;
  message: string;
  enabled: boolean;
  category: TaskCategory;
  repeatDays?: number[]; // 0=Sun..6=Sat
  snoozedUntil?: number; // epoch ms
  lastTriggeredDate?: string;
}

export interface DaySummary {
  date: string;
  mood?: MoodLevel;
  completedCount: number;
  skippedCount: number;
  totalCount: number;
  sprintsCompleted: number;
  focusMinutes: number;
  gymDone: boolean;
  tradingDone: boolean;
  sleepLoggedHours?: number;
  taskOutcomes?: Record<string, TaskStatus>;
}

export interface WeeklyUpgradeItem {
  id: string;
  text: string;
  time: string;
  category: TaskCategory;
  promoted?: boolean;
}

export interface WeeklyReflection {
  weekStart: string;
  biggestWin: string;
  mainDistraction: string;
  nextWeekPriority: string;
  whatToAdd: WeeklyUpgradeItem[];
}

export type TopicStatus = "Not Started" | "In Progress" | "Revised" | "Mastered";

export interface SyllabusTopic {
  id: string;
  title: string;
  status: TopicStatus;
}

export interface AcademicTask {
  id: string;
  title: string;
  kind: "Lecture" | "Assignment";
  dueDate?: string;
  priority: "High" | "Medium" | "Low";
  done: boolean;
}

export interface ResourceLink {
  id: string;
  label: string;
  url: string;
}

export interface SubjectItem {
  id: string;
  name: string;
  code: string;
  credits: number;
  examDate?: string;
  attendancePct?: number;
  notes: string;
  topics: SyllabusTopic[];
  tasks: AcademicTask[];
  links: ResourceLink[];
}

export type RoadmapStatus = "Learning" | "Practicing" | "Done";

export interface TradingStage {
  id: string;
  order: number;
  title: string;
  status: RoadmapStatus;
  subtopics: { id: string; title: string; done: boolean }[];
  notes: string;
}

export interface TradingMindsetLog {
  date: string;
  preSessionMood: string;
  disciplineScore: number;
  fomoFree: boolean;
  revengeFree: boolean;
}

export interface TradeJournalEntry {
  id: string;
  date: string;
  pair: string;
  session?: "Asian" | "London" | "NY";
  rMultiple?: number;
  setup: string;
  entry: string;
  sl: string;
  tp: string;
  outcome: "Win" | "Loss" | "BE";
  followedPlan: boolean;
  lesson: string;
}

export interface TradingRiskCapital {
  accountBalanceUsd: number;
  maxDailyLossPct: number;
  maxTotalDrawdownPct: number;
  currentDailyPnlUsd: number;
}

export interface TradingData {
  instruments?: string[];
  stages: TradingStage[];
  rules: string[];
  mindsetLogs: Record<string, TradingMindsetLog>;
  journal: TradeJournalEntry[];
  riskCapital?: TradingRiskCapital;
}

// --- Gym, Bulking, Nutrition, Hydration & Wallet ---
export interface ExerciseLog {
  id: string;
  date: string;
  name: string;
  weightKg: number;
  reps: number;
  sets: number;
}

export interface BodyweightEntry {
  date: string;
  weightKg: number;
}

export interface FoodEntry {
  id: string;
  date: string;
  name: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  source: "ai" | "api" | "preset" | "cache";
}

export interface CachedFoodItem {
  name: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
}

export interface HydrationLog {
  date: string;
  waterMl: number;
  creatineTaken: boolean;
}

export interface WalletExpense {
  id: string;
  date: string;
  amountInr: number;
  title: string;
  tag: "UPI" | "Cash" | "Card";
  category: string;
}

export interface ImpulseItem {
  id: string;
  title: string;
  priceInr: number;
  addedAt: string; // ISO
  unlockAt: string; // ISO + 72h
  status: "cooling" | "bought" | "skipped";
}

export interface WalletData {
  totalBalanceInr: number;
  monthlyBudgetInr: number;
  expenses: WalletExpense[];
  impulseCooldown: ImpulseItem[];
}

// --- Health Sync & 2027 Calendar ---
export type HealthSyncSource = "Synced" | "Imported" | "Manual";

export interface DailyHealthMetric {
  date: string;
  steps: number;
  screenTimeMinutes: number;
  source: HealthSyncSource;
  updatedAt: string;
}

export type CalendarCategory2027 =
  | "Gym"
  | "Academics"
  | "Trading"
  | "Expenses"
  | "Trips"
  | "General";

export interface CalendarEvent2027 {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  category: CalendarCategory2027;
  completed: boolean;
  carriedOverFrom?: string;
}

// --- AI Router, Context, Motto & XP ---
export type AiTaskType =
  | "fast_parse"
  | "suggest_alternate"
  | "motto"
  | "food_estimate"
  | "weekly_coach"
  | "command";

export interface AiQueueItem {
  id: string;
  createdAt: string;
  taskType: AiTaskType;
  prompt: string;
  contextSummary: string;
  status: "pending" | "completed" | "failed";
  result?: string;
}

export interface WeatherCache {
  city: string;
  tempC: number;
  condition: string;
  aqiLabel?: string;
  fetchedAt: number;
}

export interface ApiKeysConfig {
  groqKey?: string;
  geminiKey?: string;
  weatherKey?: string;
  city?: string;
}

export interface MottoConfig {
  pinned: string;
  presets: string[];
  rotating: boolean;
}

export interface XpStats {
  totalXp: number;
  level: number;
  switchCountToday: number;
  distractionCountToday: number;
  milestones: { id: string; label: string; date: string }[];
}

export interface TimerState {
  durationSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
  activeTaskId: string | null;
  modeLabel: string;
}

export interface SmartZone {
  id: string;
  name: string;
  lat: number;
  lon: number;
  radiusMeters: number;
}

export interface LocationState {
  lat?: number;
  lon?: number;
  city: string;
  area?: string;
  status: "Live" | "Cached" | "Manual";
  activeZoneName?: string;
  updatedAt: number;
}

export interface AppSettings {
  userName: string;
  theme: "light" | "dark";
  soundEnabled: boolean;
  alarmTone?: AlertTone;
  alarmVolume?: number;
  notificationsEnabled: boolean;
  defaultSprintMinutes: number;
  apiKeys?: ApiKeysConfig;
}

export type SongVibe =
  | "Gym Hype"
  | "Deep Focus"
  | "Trading Calm"
  | "Chill / Drive"
  | "Late Night";

export interface SongPlayLog {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: string; // ISO
  title: string;
  artist: string;
  vibe: SongVibe;
  durationMinutes: number;
}

export interface AppData {
  schemaVersion?: number;
  version: number;
  updatedAt?: number;
  currentDate: string;
  tasks: ScheduleTask[];
  reminders: ReminderItem[];
  history: Record<string, DaySummary>;
  weeklyReflections?: Record<string, WeeklyReflection>;
  academics?: SubjectItem[];
  trading?: TradingData;
  // Upgraded stores:
  energyMode?: EnergyMode;
  motto?: MottoConfig;
  xp?: XpStats;
  exercises?: ExerciseLog[];
  bodyweight?: BodyweightEntry[];
  foodLogs?: FoodEntry[];
  foodCache?: Record<string, CachedFoodItem>;
  hydration?: Record<string, HydrationLog>;
  wallet?: WalletData;
  healthMetrics?: Record<string, DailyHealthMetric>;
  calendar2027?: CalendarEvent2027[];
  aiQueue?: AiQueueItem[];
  weatherCache?: WeatherCache;
  smartZones?: SmartZone[];
  locationState?: LocationState;
  songLogs?: SongPlayLog[];
  todayMood?: MoodLevel;
  todaySprintsCompleted: number;
  todayFocusMinutes: number;
  settings: AppSettings;
}

export type ResetSection =
  | "today_status"
  | "default_schedule"
  | "history"
  | "reminders"
  | "all";
