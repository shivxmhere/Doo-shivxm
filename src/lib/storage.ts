import {
  createDefaultAppData,
  DEFAULT_REMINDERS,
  DEFAULT_TASKS,
  getTodayDateString,
} from "@/data/defaults";
import { AppData, DaySummary, ResetSection } from "@/types/tracker";

const DB_NAME = "doo-shvxm-db";
const DB_VERSION = 1;
const STORE_NAME = "app_state";
const STATE_KEY = "primary";
const LS_FALLBACK_KEY = "doo_shvxm_state_v1";
const INITIALIZED_FLAG_KEY = "doo_shvxm_initialized";

/**
 * Clean persistence interface so a remote provider (Supabase/Firebase)
 * can be plugged in later without changing UI components.
 */
export interface DataRepository {
  load(): Promise<AppData>;
  save(data: AppData): Promise<void>;
  exportJson(data: AppData): string;
  importJson(raw: string): Promise<AppData>;
  resetSection(current: AppData, section: ResetSection): Promise<AppData>;
}

function openIndexedDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB open error"));
  });
}

async function readFromIDB(): Promise<AppData | null> {
  try {
    const db = await openIndexedDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(STATE_KEY);
      req.onsuccess = () => resolve((req.result as AppData) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function writeToIDB(data: AppData): Promise<void> {
  try {
    const db = await openIndexedDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(data, STATE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // LocalStorage mirror already handles persistence fallback
  }
}

function readFromLocalStorage(): AppData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LS_FALLBACK_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AppData;
  } catch {
    return null;
  }
}

function writeToLocalStorage(data: AppData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors
  }
}

/**
 * Rolls over yesterday's summary into `history` when a new calendar day starts,
 * while preserving the user's customized schedule template and resetting statuses to pending.
 */
export function rolloverIfNewDay(data: AppData): AppData {
  const today = getTodayDateString();
  if (data.currentDate === today) return data;

  const prevDate = data.currentDate;
  const completedCount = data.tasks.filter((t) => t.status === "done").length;
  const skippedCount = data.tasks.filter((t) => t.status === "skipped").length;
  const gymDone = data.tasks.some((t) => t.category === "Gym" && t.status === "done");
  const tradingDone = data.tasks.some((t) => t.category === "Trading" && t.status === "done");

  const taskOutcomes = Object.fromEntries(
    data.tasks.map((t) => [t.id, t.status])
  );

  const prevSummary: DaySummary = {
    date: prevDate,
    mood: data.todayMood,
    completedCount,
    skippedCount,
    totalCount: data.tasks.length,
    sprintsCompleted: data.todaySprintsCompleted,
    focusMinutes: data.todayFocusMinutes,
    gymDone,
    tradingDone,
    taskOutcomes,
  };

  return {
    ...data,
    currentDate: today,
    history: {
      ...data.history,
      [prevDate]: prevSummary,
    },
    tasks: data.tasks.map((t) => ({
      ...t,
      status: "pending",
      alternateCompleted: false,
    })),
    xp: data.xp
      ? {
          ...data.xp,
          switchCountToday: 0,
          distractionCountToday: 0,
        }
      : undefined,
    todayMood: undefined,
    todaySprintsCompleted: 0,
    todayFocusMinutes: 0,
  };
}

export function buildTodaySnapshot(data: AppData): DaySummary {
  const completedCount = data.tasks.filter((t) => t.status === "done").length;
  const skippedCount = data.tasks.filter((t) => t.status === "skipped").length;
  const gymDone = data.tasks.some((t) => t.category === "Gym" && t.status === "done");
  const tradingDone = data.tasks.some((t) => t.category === "Trading" && t.status === "done");
  const taskOutcomes = Object.fromEntries(
    data.tasks.map((t) => [t.id, t.status])
  );
  return {
    date: data.currentDate,
    mood: data.todayMood,
    completedCount,
    skippedCount,
    totalCount: data.tasks.length,
    sprintsCompleted: data.todaySprintsCompleted,
    focusMinutes: data.todayFocusMinutes,
    gymDone,
    tradingDone,
    taskOutcomes,
  };
}

export function migrateAppData(raw: Partial<AppData>): AppData {
  const defaults = createDefaultAppData(getTodayDateString());
  return {
    ...defaults,
    ...raw,
    schemaVersion: 3,
    version: 3,
    currentDate: raw.currentDate || getTodayDateString(),
    tasks: Array.isArray(raw.tasks) ? raw.tasks : defaults.tasks,
    reminders: Array.isArray(raw.reminders) ? raw.reminders : defaults.reminders,
    history: raw.history ?? {},
    weeklyReflections: raw.weeklyReflections ?? {},
    academics: Array.isArray(raw.academics) ? raw.academics : [],
    trading: raw.trading
      ? {
          ...defaults.trading!,
          ...raw.trading,
          instruments:
            Array.isArray(raw.trading.instruments) &&
            raw.trading.instruments.length > 0
              ? raw.trading.instruments
              : defaults.trading!.instruments,
        }
      : defaults.trading,
    energyMode: raw.energyMode ?? defaults.energyMode,
    motto: raw.motto ?? defaults.motto,
    xp: raw.xp ?? defaults.xp,
    exercises: Array.isArray(raw.exercises) ? raw.exercises : [],
    bodyweight: Array.isArray(raw.bodyweight) ? raw.bodyweight : [],
    foodLogs: Array.isArray(raw.foodLogs) ? raw.foodLogs : [],
    foodCache: { ...defaults.foodCache, ...(raw.foodCache ?? {}) },
    hydration: raw.hydration ?? {},
    wallet: raw.wallet ?? defaults.wallet,
    healthMetrics: raw.healthMetrics ?? {},
    calendar2027: Array.isArray(raw.calendar2027) ? raw.calendar2027 : [],
    aiQueue: Array.isArray(raw.aiQueue) ? raw.aiQueue : [],
    smartZones: Array.isArray(raw.smartZones) ? raw.smartZones : [],
    locationState: raw.locationState ?? defaults.locationState,
    songLogs: Array.isArray(raw.songLogs) ? raw.songLogs : [],
    weatherCache: raw.weatherCache,
    settings: { ...defaults.settings, ...(raw.settings ?? {}) },
  };
}

export const localRepository: DataRepository = {
  async load(): Promise<AppData> {
    const idbData = await readFromIDB();
    const lsData = readFromLocalStorage();
    // Always pick the most recently saved copy between IndexedDB and LocalStorage
    const raw =
      idbData && lsData
        ? (lsData.updatedAt ?? 0) >= (idbData.updatedAt ?? 0)
          ? lsData
          : idbData
        : lsData ?? idbData;
    const isInitialized =
      typeof window !== "undefined" &&
      window.localStorage.getItem(INITIALIZED_FLAG_KEY) === "true";

    if (!raw) {
      if (isInitialized) {
        const lsRetry = readFromLocalStorage();
        if (lsRetry) return rolloverIfNewDay(migrateAppData(lsRetry));
      }
      const fresh = createDefaultAppData(getTodayDateString());
      if (typeof window !== "undefined") {
        window.localStorage.setItem(INITIALIZED_FLAG_KEY, "true");
      }
      await this.save(fresh);
      return fresh;
    }

    if (typeof window !== "undefined" && !isInitialized) {
      window.localStorage.setItem(INITIALIZED_FLAG_KEY, "true");
    }

    const migrated = migrateAppData(raw);
    const rolled = rolloverIfNewDay(migrated);
    if (rolled !== migrated || (raw.schemaVersion ?? 0) < 3) {
      await this.save(rolled);
    }
    return rolled;
  },

  async save(data: AppData): Promise<void> {
    const snapshot = buildTodaySnapshot(data);
    const enriched: AppData = {
      ...data,
      updatedAt: Date.now(),
      history: {
        ...data.history,
        [data.currentDate]: snapshot,
      },
    };
    if (typeof window !== "undefined") {
      window.localStorage.setItem(INITIALIZED_FLAG_KEY, "true");
    }
    writeToLocalStorage(enriched);
    await writeToIDB(enriched);
  },

  exportJson(data: AppData): string {
    return JSON.stringify(data, null, 2);
  },

  async importJson(raw: string): Promise<AppData> {
    const parsed = JSON.parse(raw) as Partial<AppData>;
    if (!parsed || !Array.isArray(parsed.tasks) || !parsed.settings) {
      throw new Error("Invalid Doo ShvXm backup file.");
    }
    const migrated = migrateAppData(parsed);
    const rolled = rolloverIfNewDay(migrated);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(INITIALIZED_FLAG_KEY, "true");
    }
    await this.save(rolled);
    return rolled;
  },

  async resetSection(current: AppData, section: ResetSection): Promise<AppData> {
    let next: AppData;
    switch (section) {
      case "today_status":
        next = {
          ...current,
          tasks: current.tasks.map((t) => ({
            ...t,
            status: "pending",
            alternateCompleted: false,
          })),
          todayMood: undefined,
          todaySprintsCompleted: 0,
          todayFocusMinutes: 0,
        };
        break;
      case "default_schedule":
        next = {
          ...current,
          tasks: DEFAULT_TASKS.map((t) => ({ ...t })),
        };
        break;
      case "history":
        next = {
          ...current,
          history: {},
          todayMood: undefined,
          todaySprintsCompleted: 0,
          todayFocusMinutes: 0,
        };
        break;
      case "reminders":
        next = {
          ...current,
          reminders: DEFAULT_REMINDERS.map((r) => ({ ...r })),
        };
        break;
      case "all":
      default:
        next = createDefaultAppData(getTodayDateString());
        break;
    }
    await this.save(next);
    return next;
  },
};
