"use client";

import { NewsHeadline } from "@/app/api/news/route";
import { AcademicsView } from "@/components/AcademicsView";
import { AlarmOverlay } from "@/components/AlarmOverlay";
import { BrandLogo } from "@/components/BrandLogo";
import { CalendarMoodView } from "@/components/CalendarMoodView";
import { CommandPalette } from "@/components/CommandPalette";
import { DailyNewsModal } from "@/components/DailyNewsModal";
import { DailySparkCard } from "@/components/DailySparkCard";
import { GymFuelWalletView } from "@/components/GymFuelWalletView";
import { HeroIdentityBar } from "@/components/HeroIdentityBar";
import { InstagramReportModal } from "@/components/InstagramReportModal";
import { LiveGuidanceCard } from "@/components/LiveGuidanceCard";
import { MusicTrackerView } from "@/components/MusicTrackerView";
import { RemindersPanel } from "@/components/RemindersPanel";
import { SettingsBackupModal } from "@/components/SettingsBackupModal";
import { SplashScreen } from "@/components/SplashScreen";
import { SprintTimerCard } from "@/components/SprintTimerCard";
import { TaskCard } from "@/components/TaskCard";
import { TaskModal } from "@/components/TaskModal";
import { TradingView } from "@/components/TradingView";
import { WeeklyInsightsView } from "@/components/WeeklyInsightsView";
import {
  createDefaultAppData,
  DEFAULT_MOTTO_PRESETS,
  DEFAULT_TRADING_DATA,
  getTodayDateString,
  MOOD_OPTIONS,
} from "@/data/defaults";
import { playTone, sendBrowserNotification } from "@/lib/alerts";
import { localRepository } from "@/lib/storage";
import { computeHabitStreaks, formatWeekRange, getMondayOfDate } from "@/lib/weeklyAnalytics";
import {
  AppData,
  AppSettings,
  EnergyMode,
  MoodLevel,
  ReminderItem,
  ResetSection,
  ScheduleTask,
  TaskStatus,
  TimerState,
  WeeklyReflection,
  WeeklyUpgradeItem,
} from "@/types/tracker";
import {
  AlertCircle,
  BarChart3,
  Bell,
  Calendar,
  CloudSun,
  Command,
  Dumbbell,
  Flame,
  Footprints,
  GraduationCap,
  Home,
  Moon,
  Music,
  Newspaper,
  Plus,
  Search,
  Settings,
  Shuffle,
  Sun,
  TrendingUp,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type ActiveTab =
  | "today"
  | "gym"
  | "music"
  | "academics"
  | "trading"
  | "analytics"
  | "calendar"
  | "reminders";
type StatusFilter = "all" | "pending" | "done" | "skipped";

export function DooShvXmApp() {
  const [data, setData] = useState<AppData>(() => createDefaultAppData());
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>("today");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const [editingTask, setEditingTask] = useState<ScheduleTask | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [showIgModal, setShowIgModal] = useState(false);
  const [activeAlarm, setActiveAlarm] = useState<ReminderItem | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("saved");
  const [pedometerOn, setPedometerOn] = useState(false);
  const [showNewsModal, setShowNewsModal] = useState(false);
  const [newsHeadlines, setNewsHeadlines] = useState<NewsHeadline[]>([]);
  const [newsLoading, setNewsLoading] = useState(false);
  const hydratedRef = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [timer, setTimer] = useState<TimerState>({
    durationSeconds: 45 * 60,
    remainingSeconds: 45 * 60,
    isRunning: false,
    activeTaskId: null,
    modeLabel: "45m Sprint",
  });

  // Load persisted data, rotate fresh motivation line on launch, & register PWA service worker
  useEffect(() => {
    let mounted = true;
    localRepository.load().then((loaded) => {
      if (!mounted) return;
      const pool = Array.from(
        new Set([...(loaded.motto?.presets ?? []), ...DEFAULT_MOTTO_PRESETS])
      );
      const otherLines = pool.filter((m) => m !== loaded.motto?.pinned);
      const freshLine =
        otherLines[Math.floor(Math.random() * otherLines.length)] ??
        pool[0];
      const withFreshMotto: AppData = {
        ...loaded,
        motto: {
          pinned: freshLine,
          presets: pool,
          rotating: true,
        },
      };
      setData(withFreshMotto);
      localRepository.save(withFreshMotto);
      setTimer((prev) => ({
        ...prev,
        durationSeconds: loaded.settings.defaultSprintMinutes * 60,
        remainingSeconds: loaded.settings.defaultSprintMinutes * 60,
        modeLabel: `${loaded.settings.defaultSprintMinutes}m Sprint`,
      }));
      setHydrated(true);
      hydratedRef.current = true;
    });

    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    return () => {
      mounted = false;
    };
  }, []);

  // Sync dark mode class on <html> & Ctrl/Cmd+K shortcut + Weather fetch
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", data.settings.theme === "dark");
  }, [data.settings.theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowCommandPalette((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const lastFetch = data.weatherCache?.fetchedAt ?? 0;
    if (Date.now() - lastFetch < 30 * 60 * 1000) return;
    const city = data.settings.apiKeys?.city || "Patna";
    const key = data.settings.apiKeys?.weatherKey || "";
    fetch(`/api/weather?city=${encodeURIComponent(city)}&key=${encodeURIComponent(key)}`)
      .then((r) => r.json())
      .then((w) => {
        if (w?.city) {
          setData((prev) => {
            const next: AppData = {
              ...prev,
              weatherCache: {
                city: w.city,
                tempC: Number(w.tempC ?? 24),
                condition: String(w.condition ?? "Clear"),
                aqiLabel: w.aqiLabel,
                fetchedAt: Date.now(),
              },
            };
            localRepository.save(next);
            return next;
          });
        }
      })
      .catch(() => {});
  }, [hydrated, data.weatherCache?.fetchedAt, data.settings.apiKeys?.city, data.settings.apiKeys?.weatherKey]);

  // Auto-save whenever data changes after hydration (150ms debounce + immediate IDB/LS write)
  const saveData = useCallback((updater: (prev: AppData) => AppData) => {
    setData((prev) => {
      const next = updater(prev);
      if (!hydratedRef.current) return next;
      setSaveState("saving");
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        localRepository.save(next).then(() => setSaveState("saved"));
      }, 150);
      return next;
    });
  }, []);

  // Sprint Timer tick
  const timerCompletedRef = useRef(false);
  useEffect(() => {
    if (!timer.isRunning) return;
    timerCompletedRef.current = false;

    const interval = setInterval(() => {
      setTimer((prev) => {
        if (!prev.isRunning) return prev;
        if (prev.remainingSeconds <= 1) {
          if (!timerCompletedRef.current) {
            timerCompletedRef.current = true;
            const completedMins = Math.round(prev.durationSeconds / 60);
            if (data.settings.soundEnabled) {
              playTone(
                data.settings.alarmTone ?? "chime",
                data.settings.alarmVolume ?? 0.75
              );
            }
            if (data.settings.notificationsEnabled) {
              sendBrowserNotification(
                "Sprint Complete! ⚡",
                `${prev.modeLabel} finished. Take a quick breath and switch cleanly.`
              );
            }
            saveData((d) => ({
              ...d,
              todaySprintsCompleted: d.todaySprintsCompleted + 1,
              todayFocusMinutes: d.todayFocusMinutes + completedMins,
            }));
          }
          return {
            ...prev,
            remainingSeconds: 0,
            isRunning: false,
          };
        }
        return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [
    timer.isRunning,
    data.settings.soundEnabled,
    data.settings.alarmTone,
    data.settings.alarmVolume,
    data.settings.notificationsEnabled,
    saveData,
  ]);

  // Minute-tick Alarm & Reminder checker (respects repeatDays + snoozedUntil)
  useEffect(() => {
    if (!hydrated) return;
    const checkReminders = () => {
      const now = new Date();
      const nowMs = now.getTime();
      const dayOfWeek = now.getDay();
      const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(
        now.getMinutes()
      ).padStart(2, "0")}`;
      const today = getTodayDateString();

      const due = data.reminders.filter((r) => {
        if (!r.enabled) return false;
        if (r.snoozedUntil && nowMs >= r.snoozedUntil) return true;
        const allowedDay = !r.repeatDays || r.repeatDays.includes(dayOfWeek);
        return allowedDay && r.time24 === hhmm && r.lastTriggeredDate !== today;
      });
      if (due.length === 0) return;

      const first = due[0];
      setActiveAlarm(first);
      if (data.settings.soundEnabled) {
        playTone(
          data.settings.alarmTone ?? "chime",
          data.settings.alarmVolume ?? 0.75
        );
      }
      if (data.settings.notificationsEnabled) {
        due.forEach((r) =>
          sendBrowserNotification(`Doo ShvXm • ${r.title}`, r.message)
        );
      }

      saveData((prev) => ({
        ...prev,
        reminders: prev.reminders.map((r) =>
          due.some((d) => d.id === r.id)
            ? { ...r, lastTriggeredDate: today, snoozedUntil: undefined }
            : r
        ),
      }));
    };

    const id = setInterval(checkReminders, 20000);
    return () => clearInterval(id);
  }, [
    hydrated,
    data.reminders,
    data.settings.soundEnabled,
    data.settings.alarmTone,
    data.settings.alarmVolume,
    data.settings.notificationsEnabled,
    saveData,
  ]);

  // Automatic Live Screen Time Tracker (ticks every 60s while app is active) & Background Webhook Sync
  useEffect(() => {
    if (!hydrated) return;

    const syncExternalBridges = () => {
      fetch("/api/ingest/health")
        .then((r) => r.json())
        .then((json) => {
          const latest = json?.latest;
          if (!latest || !latest.date) return;
          saveData((prev) => {
            const cur = prev.healthMetrics?.[latest.date];
            const nextSteps = Math.max(cur?.steps ?? 0, latest.steps ?? 0);
            const nextScreen = Math.max(
              cur?.screenTimeMinutes ?? 0,
              latest.screenTimeMinutes ?? 0
            );
            if (
              cur &&
              cur.steps === nextSteps &&
              cur.screenTimeMinutes === nextScreen
            ) {
              return prev;
            }
            return {
              ...prev,
              healthMetrics: {
                ...(prev.healthMetrics ?? {}),
                [latest.date]: {
                  date: latest.date,
                  steps: nextSteps,
                  screenTimeMinutes: nextScreen,
                  source: "Synced",
                  updatedAt: latest.updatedAt,
                },
              },
            };
          });
        })
        .catch(() => {});

      fetch("/api/ingest/music")
        .then((r) => r.json())
        .then((json) => {
          if (!json?.ok || !Array.isArray(json.tracks) || json.tracks.length === 0)
            return;
          saveData((prev) => {
            const existingIds = new Set((prev.songLogs ?? []).map((s) => s.id));
            const fresh = json.tracks
              .filter((t: { id: string }) => !existingIds.has(t.id))
              .map(
                (t: {
                  id: string;
                  date?: string;
                  timestamp: string;
                  title: string;
                  artist: string;
                  durationMinutes?: number;
                }) => ({
                  id: t.id,
                  date: t.date || prev.currentDate,
                  timestamp: t.timestamp,
                  title: t.title,
                  artist: t.artist,
                  vibe: "Deep Focus" as const,
                  durationMinutes: t.durationMinutes || 4,
                })
              );
            if (fresh.length === 0) return prev;
            return { ...prev, songLogs: [...fresh, ...(prev.songLogs ?? [])] };
          });
        })
        .catch(() => {});
    };

    syncExternalBridges();
    const tickId = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        saveData((prev) => {
          const cur = prev.healthMetrics?.[prev.currentDate];
          return {
            ...prev,
            healthMetrics: {
              ...(prev.healthMetrics ?? {}),
              [prev.currentDate]: {
                date: prev.currentDate,
                steps: cur?.steps ?? 0,
                screenTimeMinutes: (cur?.screenTimeMinutes ?? 0) + 1,
                source: cur?.source ?? "Manual",
                updatedAt: new Date().toISOString(),
              },
            },
          };
        });
      }
      syncExternalBridges();
    }, 60000);

    return () => clearInterval(tickId);
  }, [hydrated, saveData]);

  // Fetch Daily Student News & send once-daily headline notification if enabled
  const fetchDailyNews = useCallback(() => {
    setNewsLoading(true);
    fetch("/api/news")
      .then((r) => r.json())
      .then((json) => {
        if (json?.ok && Array.isArray(json.headlines)) {
          setNewsHeadlines(json.headlines);
          const today = getTodayDateString();
          const notifiedKey = "doo_news_notified_date";
          if (
            data.settings.notificationsEnabled &&
            json.headlines[0] &&
            typeof window !== "undefined" &&
            window.localStorage.getItem(notifiedKey) !== today
          ) {
            window.localStorage.setItem(notifiedKey, today);
            sendBrowserNotification(
              "Doo ShvXm • Today's Big News",
              json.headlines[0].title
            );
          }
        }
      })
      .catch(() => {})
      .finally(() => setNewsLoading(false));
  }, [data.settings.notificationsEnabled]);

  useEffect(() => {
    if (!hydrated) return;
    const t = setTimeout(() => fetchDailyNews(), 300);
    return () => clearTimeout(t);
  }, [hydrated, fetchDailyNews]);

  // Live Accelerometer Step Detector (when enabled on mobile)
  useEffect(() => {
    if (!pedometerOn || typeof window === "undefined") return;
    let lastStepMs = 0;
    const onMotion = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const mag = Math.sqrt(
        (acc.x ?? 0) ** 2 + (acc.y ?? 0) ** 2 + (acc.z ?? 0) ** 2
      );
      const now = Date.now();
      if (mag > 12.2 && now - lastStepMs > 380) {
        lastStepMs = now;
        saveData((prev) => {
          const cur = prev.healthMetrics?.[prev.currentDate];
          return {
            ...prev,
            healthMetrics: {
              ...(prev.healthMetrics ?? {}),
              [prev.currentDate]: {
                date: prev.currentDate,
                steps: (cur?.steps ?? 0) + 1,
                screenTimeMinutes: cur?.screenTimeMinutes ?? 0,
                source: "Synced",
                updatedAt: new Date().toISOString(),
              },
            },
          };
        });
      }
    };
    window.addEventListener("devicemotion", onMotion);
    return () => window.removeEventListener("devicemotion", onMotion);
  }, [pedometerOn, saveData]);

  // Task handlers
  const handleStatusChange = (id: string, status: TaskStatus) => {
    saveData((prev) => {
      const prevTask = prev.tasks.find((t) => t.id === id);
      const xpDelta =
        status === "done" && prevTask?.status !== "done" ? 25 : 0;
      const prevXp = prev.xp ?? {
        totalXp: 120,
        level: 2,
        switchCountToday: 0,
        distractionCountToday: 0,
        milestones: [],
      };
      const nextXpTotal = prevXp.totalXp + xpDelta;
      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === id
            ? {
                ...t,
                status,
                alternateCompleted:
                  status === "skipped" ? t.alternateCompleted : false,
              }
            : t
        ),
        xp: {
          ...prevXp,
          totalXp: nextXpTotal,
          level: Math.floor(nextXpTotal / 250) + 1,
        },
      };
    });
  };

  const handleSwitchSprintNow = () => {
    const pending = data.tasks.filter(
      (t) => t.status === "pending" && t.id !== timer.activeTaskId
    );
    const nextTask = pending[0] ?? data.tasks.find((t) => t.status === "pending");
    if (nextTask) {
      handleStartSprintForTask(nextTask);
    }
    saveData((prev) => {
      const prevXp = prev.xp ?? {
        totalXp: 120,
        level: 2,
        switchCountToday: 0,
        distractionCountToday: 0,
        milestones: [],
      };
      return {
        ...prev,
        xp: { ...prevXp, switchCountToday: prevXp.switchCountToday + 1 },
      };
    });
  };

  const handleLogDistraction = () => {
    saveData((prev) => {
      const prevXp = prev.xp ?? {
        totalXp: 120,
        level: 2,
        switchCountToday: 0,
        distractionCountToday: 0,
        milestones: [],
      };
      return {
        ...prev,
        xp: {
          ...prevXp,
          distractionCountToday: prevXp.distractionCountToday + 1,
        },
      };
    });
  };

  const handleExecuteCommand = async (raw: string): Promise<string | null> => {
    const low = raw.toLowerCase();
    // +500ml / +250ml
    const waterMatch = low.match(/^\+?(\d+)\s*ml$/);
    if (waterMatch) {
      const ml = Number(waterMatch[1]);
      saveData((prev) => {
        const cur = prev.hydration?.[prev.currentDate] ?? {
          date: prev.currentDate,
          waterMl: 0,
          creatineTaken: false,
        };
        return {
          ...prev,
          hydration: {
            ...(prev.hydration ?? {}),
            [prev.currentDate]: { ...cur, waterMl: cur.waterMl + ml },
          },
        };
      });
      return `Added +${ml}ml water to today's hydration!`;
    }

    // ate <food> <cal?>
    if (low.startsWith("ate ")) {
      const rest = raw.slice(4).trim();
      const calMatch = rest.match(/(\d{2,4})\s*$/);
      const cal = calMatch ? Number(calMatch[1]) : 250;
      const name = calMatch ? rest.replace(calMatch[0], "").trim() : rest;
      saveData((prev) => ({
        ...prev,
        foodLogs: [
          {
            id: `food-${Date.now()}`,
            date: prev.currentDate,
            name: name || "Quick Meal",
            calories: cal,
            proteinG: Math.round(cal * 0.08),
            carbsG: Math.round(cal * 0.1),
            fatsG: Math.round(cal * 0.03),
            source: "preset",
          },
          ...(prev.foodLogs ?? []),
        ],
      }));
      return `Logged "${name}" (${cal} kcal) to Bulk Fuel!`;
    }

    // spent <amt> <title>
    const spentMatch = raw.match(/^spent\s+(\d+)\s+(.+)$/i);
    if (spentMatch) {
      const amt = Number(spentMatch[1]);
      const title = spentMatch[2].trim();
      saveData((prev) => {
        const w = prev.wallet ?? {
          totalBalanceInr: 15000,
          monthlyBudgetInr: 12000,
          expenses: [],
          impulseCooldown: [],
        };
        return {
          ...prev,
          wallet: {
            ...w,
            totalBalanceInr: w.totalBalanceInr - amt,
            expenses: [
              {
                id: `exp-${Date.now()}`,
                date: prev.currentDate,
                amountInr: amt,
                title,
                tag: "UPI",
                category: "Personal",
              },
              ...w.expenses,
            ],
          },
        };
      });
      return `Logged ₹${amt} for "${title}" in Personal Wallet.`;
    }

    if (low.includes("switch sprint")) {
      handleSwitchSprintNow();
      return "Switched to your next pending sprint!";
    }
    if (low.includes("2027") || low.includes("calendar")) {
      setActiveTab("calendar");
      setShowCommandPalette(false);
      return "Opened 2027 Calendar.";
    }
    if (low.includes("gym") || low.includes("fuel") || low.includes("wallet")) {
      setActiveTab("gym");
      setShowCommandPalette(false);
      return "Opened Gym, Fuel & Wallet Hub.";
    }
    if (low.includes("trading")) {
      setActiveTab("trading");
      setShowCommandPalette(false);
      return "Opened XAUUSD Trading Hub.";
    }
    if (low.startsWith("song ")) {
      const songTitle = raw.slice(5).trim();
      if (songTitle) {
        saveData((prev) => ({
          ...prev,
          songLogs: [
            {
              id: `song-${Date.now()}`,
              date: prev.currentDate,
              timestamp: new Date().toISOString(),
              title: songTitle,
              artist: "Unknown Artist",
              vibe: "Deep Focus",
              durationMinutes: 4,
            },
            ...(prev.songLogs ?? []),
          ],
        }));
        return `Logged song "${songTitle}" to Music Tracker!`;
      }
    }
    if (low.includes("music") || low.includes("song")) {
      setActiveTab("music");
      setShowCommandPalette(false);
      return "Opened Music & Repeat Tracker.";
    }
    if (low.includes("academics")) {
      setActiveTab("academics");
      setShowCommandPalette(false);
      return "Opened IIT Patna Sem 4 Academics.";
    }
    return null;
  };

  const handleUpdateAlternate = (id: string, alternateAction: string) => {
    saveData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id ? { ...t, alternateAction } : t
      ),
    }));
  };

  const handleToggleAlternateDone = (id: string) => {
    saveData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id ? { ...t, alternateCompleted: !t.alternateCompleted } : t
      ),
    }));
  };

  const handleSaveTask = (
    payload: Omit<ScheduleTask, "id" | "status"> & { id?: string }
  ) => {
    saveData((prev) => {
      if (payload.id) {
        return {
          ...prev,
          tasks: prev.tasks
            .map((t) => (t.id === payload.id ? { ...t, ...payload } : t))
            .sort((a, b) => a.sortMinutes - b.sortMinutes),
        };
      }
      const newTask: ScheduleTask = {
        ...payload,
        id: `task-${Date.now()}`,
        status: "pending",
      };
      return {
        ...prev,
        tasks: [...prev.tasks, newTask].sort(
          (a, b) => a.sortMinutes - b.sortMinutes
        ),
      };
    });
    setShowTaskModal(false);
    setEditingTask(null);
  };

  const handleDeleteTask = (id: string) => {
    saveData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  };

  const handleStartSprintForTask = (task: ScheduleTask) => {
    const mins = Math.min(Math.max(task.durationMinutes, 15), 90);
    setTimer({
      durationSeconds: mins * 60,
      remainingSeconds: mins * 60,
      isRunning: true,
      activeTaskId: task.id,
      modeLabel: `${mins}m Sprint`,
    });
  };

  // Mood check-in
  const handleSelectMood = (mood: MoodLevel) => {
    saveData((prev) => ({ ...prev, todayMood: mood }));
  };

  // Settings & Backup handlers
  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    saveData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleExport = () => {
    const json = localRepository.exportJson(data);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `doo-shvxm-backup-${data.currentDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (file: File) => {
    const text = await file.text();
    const restored = await localRepository.importJson(text);
    setData(restored);
  };

  const handleResetSection = async (section: ResetSection) => {
    const next = await localRepository.resetSection(data, section);
    setData(next);
  };

  // Derived Today Metrics
  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.tasks.filter((t) => {
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (
        q &&
        !t.title.toLowerCase().includes(q) &&
        !t.category.toLowerCase().includes(q) &&
        !t.time.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [data.tasks, searchQuery, statusFilter]);

  const doneCount = data.tasks.filter((t) => t.status === "done").length;
  const skippedCount = data.tasks.filter((t) => t.status === "skipped").length;
  const totalCount = data.tasks.length;
  const completionPct =
    totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const gymDone = data.tasks.some(
    (t) => t.category === "Gym" && t.status === "done"
  );
  const tradingDone = data.tasks.some(
    (t) => t.category === "Trading" && t.status === "done"
  );
  const enabledRemindersCount = data.reminders.filter((r) => r.enabled).length;

  const navItems: { id: ActiveTab; label: string; icon: typeof Home }[] = [
    { id: "today", label: "Today", icon: Home },
    { id: "gym", label: "Gym & Fuel", icon: Dumbbell },
    { id: "music", label: "Music", icon: Music },
    { id: "academics", label: "Academics", icon: GraduationCap },
    { id: "trading", label: "Trading", icon: TrendingUp },
    { id: "analytics", label: "Insights", icon: BarChart3 },
    { id: "calendar", label: "2027 Cal", icon: Calendar },
    { id: "reminders", label: "Reminders", icon: Bell },
  ];

  const streaks = useMemo(
    () => computeHabitStreaks(data.currentDate, data.history, data.tasks),
    [data.currentDate, data.history, data.tasks]
  );
  const codingDoneToday = data.tasks.filter(
    (t) => t.category === "Coding" && t.status === "done"
  ).length;
  const zeroRuleBreakTrades = (data.trading?.journal ?? []).filter(
    (j) => j.followedPlan
  ).length;
  const todayWaterMl = data.hydration?.[data.currentDate]?.waterMl ?? 0;

  return (
    <>
      <SplashScreen ready={hydrated} userName={data.settings.userName} />

      <div className="min-h-screen w-full max-w-[1440px] mx-auto flex flex-col lg:flex-row px-3 sm:px-6 py-4 sm:py-6 gap-5 pb-28 lg:pb-6 overflow-x-clip">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col justify-between w-64 shrink-0 glass-card rounded-3xl p-5 h-[calc(100vh-3rem)] sticky top-6">
          <div className="space-y-7">
            <BrandLogo
              size="md"
              showMotto
              onClick={() => setShowIgModal(true)}
            />

            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-bold transition cursor-pointer ${
                      active
                        ? "bg-[#5B62F6] text-white glow-indigo"
                        : "text-[#5C637A] dark:text-[#9AA3BF] hover:bg-white/60 dark:hover:bg-white/10"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </span>
                    {item.id === "reminders" && enabledRemindersCount > 0 && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full ${
                          active
                            ? "bg-white/25 text-white"
                            : "bg-[#5B62F6]/15 text-[#5B62F6]"
                        }`}
                      >
                        {enabledRemindersCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Quick Progress Card in Sidebar */}
            <div className="rounded-2xl p-4 bg-white/55 dark:bg-white/5 border border-white/80 dark:border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#5C637A] dark:text-[#9AA3BF]">
                  Daily Momentum
                </span>
                <span className="text-[#5B62F6] dark:text-[#989DFF]">
                  {completionPct}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#5B62F6] to-[#00C4F0] transition-all duration-300"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
              <p className="text-[11px] text-[#5C637A] dark:text-[#9AA3BF]">
                {doneCount} done • {skippedCount} skipped • {totalCount - doneCount - skippedCount} left
              </p>
            </div>
          </div>

          {/* Bottom Sidebar Controls */}
          <div className="flex items-center gap-2 pt-4 border-t border-black/5 dark:border-white/10">
            <button
              onClick={() =>
                handleUpdateSettings({
                  theme: data.settings.theme === "light" ? "dark" : "light",
                })
              }
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-white/70 dark:bg-white/10 text-xs font-bold cursor-pointer"
              title="Toggle theme"
            >
              {data.settings.theme === "light" ? (
                <>
                  <Moon className="w-3.5 h-3.5" /> Dark
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" /> Light
                </>
              )}
            </button>
            <button
              onClick={() => setShowSettingsModal(true)}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-[#5B62F6]/12 text-[#5B62F6] dark:text-[#989DFF] text-xs font-bold cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" /> Backup
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 space-y-5">
          {/* Top Header */}
          <header className="flex items-center justify-between gap-2 min-w-0">
            <div className="lg:hidden min-w-0">
              <BrandLogo size="sm" onClick={() => setShowIgModal(true)} />
            </div>

            <div className="hidden lg:block min-w-0">
              <p className="text-xs font-bold text-[#433E68] dark:text-[#B4BCE0]">
                {data.currentDate
                  ? new Date(`${data.currentDate}T12:00:00`).toLocaleDateString(
                      "en-US",
                      {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                      }
                    )
                  : "Today"}
              </p>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#171433] dark:text-white">
                Hey {data.settings.userName},{" "}
                <span className="text-[#4338CA] dark:text-[#A5B4FC]">
                  how&apos;s your energy today?
                </span>
              </h1>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <div className="relative hidden sm:block">
                <Search className="w-4 h-4 text-[#433E68] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search sprints..."
                  className="pl-9 pr-4 py-2 rounded-full text-xs font-medium bg-white/85 dark:bg-white/10 border border-[#4F46E5]/15 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/40 w-40 md:w-48"
                />
              </div>

              <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full bg-white/75 dark:bg-white/10 text-[10px] font-bold text-[#433E68] dark:text-[#B4BCE0]">
                {saveState === "saving" ? "Saving..." : "Saved locally"}
              </span>

              <button
                onClick={() => setShowNewsModal(true)}
                title="Daily Student Big News"
                aria-label="Daily Student Big News"
                className="relative w-9 h-9 sm:w-auto sm:px-3 sm:py-2 rounded-full glass-card flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer shrink-0"
              >
                <Newspaper className="w-4 h-4 text-[#00A8D6]" />
                <span className="hidden md:inline">News</span>
                {newsHeadlines.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 sm:static w-2 h-2 rounded-full bg-[#00C4F0]" />
                )}
              </button>

              <button
                onClick={() => setShowCommandPalette(true)}
                title="Command Palette (Ctrl/Cmd + K)"
                className="flex items-center justify-center gap-1 w-9 h-9 sm:w-auto sm:px-3 sm:py-2 rounded-full glass-card text-xs font-bold cursor-pointer shrink-0"
              >
                <Command className="w-3.5 h-3.5 text-[#4338CA] dark:text-[#A5B4FC]" />
                <span className="hidden md:inline">Ctrl+K</span>
              </button>

              <button
                onClick={() => setActiveTab("reminders")}
                aria-label="Open Reminders"
                className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full glass-card flex items-center justify-center cursor-pointer shrink-0"
              >
                <Bell className="w-4 h-4 text-[#171433] dark:text-white" />
                {enabledRemindersCount > 0 && (
                  <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#FF6B35]" />
                )}
              </button>

              <button
                onClick={() =>
                  handleUpdateSettings({
                    theme: data.settings.theme === "light" ? "dark" : "light",
                  })
                }
                aria-label="Toggle theme"
                className="lg:hidden w-9 h-9 rounded-full glass-card flex items-center justify-center cursor-pointer shrink-0"
              >
                {data.settings.theme === "light" ? (
                  <Moon className="w-4 h-4 text-[#362F8F]" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-300" />
                )}
              </button>

              <button
                onClick={() => setShowSettingsModal(true)}
                aria-label="Settings and Backup"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full glass-card flex items-center justify-center cursor-pointer shrink-0"
              >
                <Settings className="w-4 h-4 text-[#171433] dark:text-white" />
              </button>
            </div>
          </header>

          {/* Mobile Greeting */}
          <div className="lg:hidden">
            <h1 className="text-lg font-extrabold tracking-tight text-[#171433] dark:text-white">
              Hey {data.settings.userName},{" "}
              <span className="text-[#4338CA] dark:text-[#A5B4FC]">
                how&apos;s your energy today?
              </span>
            </h1>
          </div>

          {activeTab === "today" && (
            <div className="space-y-5">
              {/* Hero Social, Motto, XP, Steps, Next Action & 5 Streak Rings */}
              <HeroIdentityBar
                data={data}
                gymStreak={streaks.gymStreak}
                creatineStreak={streaks.creatineStreak}
                waterMl={todayWaterMl}
                codingDone={codingDoneToday}
                zeroRuleBreakDays={zeroRuleBreakTrades}
                stepsToday={data.healthMetrics?.[data.currentDate]?.steps ?? 0}
                nextActionTitle={
                  data.tasks.find((t) => t.status === "pending")?.title ??
                  "Daily Review"
                }
                onAddSteps={(delta) =>
                  saveData((prev) => {
                    const cur = prev.healthMetrics?.[prev.currentDate];
                    return {
                      ...prev,
                      healthMetrics: {
                        ...(prev.healthMetrics ?? {}),
                        [prev.currentDate]: {
                          date: prev.currentDate,
                          steps: (cur?.steps ?? 0) + delta,
                          screenTimeMinutes: cur?.screenTimeMinutes ?? 0,
                          source: "Manual",
                          updatedAt: new Date().toISOString(),
                        },
                      },
                    };
                  })
                }
                onStartNextAction={() => {
                  const next = data.tasks.find((t) => t.status === "pending");
                  if (next) handleStartSprintForTask(next);
                }}
                onUpdateMotto={(motto) =>
                  saveData((prev) => ({ ...prev, motto }))
                }
              />

              {/* Today's Festival / Special Day Gesture & Unique Knowledge Spark */}
              <DailySparkCard data={data} />

              {/* Live Auto-Location, Smart Zones & AI Next-Best-Action Advisor */}
              <LiveGuidanceCard
                data={data}
                onUpdateData={saveData}
                onStartTask={handleStartSprintForTask}
                onSwitchTask={handleSwitchSprintNow}
                onOpenTab={(tab) => setActiveTab(tab)}
              />

              {/* Fast-Switch Control Strip: Energy Mode + Switch Now + Distraction +1 + Weather */}
              <div className="glass-card rounded-3xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-[#5C637A] dark:text-[#9AA3BF]">
                    Energy:
                  </span>
                  {(["Low", "Medium", "High"] as EnergyMode[]).map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() =>
                        saveData((prev) => ({ ...prev, energyMode: lvl }))
                      }
                      className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                        (data.energyMode ?? "High") === lvl
                          ? "bg-[#5B62F6] text-white glow-indigo"
                          : "bg-white/65 dark:bg-white/10 text-[#5C637A]"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {data.weatherCache && (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/65 dark:bg-white/10 text-xs font-bold">
                      <CloudSun className="w-3.5 h-3.5 text-[#00C4F0]" />
                      {data.weatherCache.city} {data.weatherCache.tempC}°C
                    </span>
                  )}
                  <button
                    onClick={handleSwitchSprintNow}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#5B62F6]/15 text-[#5B62F6] dark:text-[#989DFF] text-xs font-bold cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    Switch Now ({data.xp?.switchCountToday ?? 0})
                  </button>
                  <button
                    onClick={handleLogDistraction}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FF7A45]/15 text-[#E55B24] dark:text-[#FF956B] text-xs font-bold cursor-pointer"
                  >
                    <AlertCircle className="w-3.5 h-3.5" />
                    Distraction +1 ({data.xp?.distractionCountToday ?? 0})
                  </button>
                  <button
                    onClick={() => {
                      const reqPerm = (
                        DeviceMotionEvent as unknown as {
                          requestPermission?: () => Promise<string>;
                        }
                      )?.requestPermission;
                      if (typeof reqPerm === "function") {
                        reqPerm()
                          .then((res) => {
                            if (res === "granted") setPedometerOn((v) => !v);
                          })
                          .catch(() => setPedometerOn((v) => !v));
                      } else {
                        setPedometerOn((v) => !v);
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                      pedometerOn
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    }`}
                  >
                    <Footprints className="w-3.5 h-3.5" />
                    {pedometerOn ? "Live Steps ON" : "Live Step Sensor"}
                  </button>
                </div>
              </div>

              {/* Emoji Energy / Mood Check-In Row (mirrors UI reference) */}
              <div className="glass-card rounded-3xl p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="grid grid-cols-6 gap-2 sm:gap-4 w-full sm:w-auto flex-1">
                    {MOOD_OPTIONS.map((m) => {
                      const selected = data.todayMood === m.id;
                      return (
                        <button
                          key={m.id}
                          onClick={() => handleSelectMood(m.id)}
                          className={`flex flex-col items-center gap-1 py-2 px-1 rounded-2xl transition cursor-pointer ${
                            selected
                              ? "bg-[#5B62F6]/15 ring-2 ring-[#5B62F6] scale-105"
                              : "hover:bg-white/60 dark:hover:bg-white/10"
                          }`}
                        >
                          <span className="text-2xl sm:text-3xl leading-none">
                            {m.emoji}
                          </span>
                          <span className="text-[10px] font-bold text-[#5C637A] dark:text-[#9AA3BF] truncate max-w-full">
                            {m.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Top Bento Row: Sprint Timer + Mini Metric Cards */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                <div className="xl:col-span-2">
                  <SprintTimerCard
                    timer={timer}
                    tasks={data.tasks}
                    onToggleRun={() =>
                      setTimer((prev) => ({
                        ...prev,
                        isRunning: !prev.isRunning,
                      }))
                    }
                    onReset={() =>
                      setTimer((prev) => ({
                        ...prev,
                        remainingSeconds: prev.durationSeconds,
                        isRunning: false,
                      }))
                    }
                    onSelectPreset={(minutes, label) =>
                      setTimer((prev) => ({
                        ...prev,
                        durationSeconds: minutes * 60,
                        remainingSeconds: minutes * 60,
                        isRunning: false,
                        modeLabel: label,
                      }))
                    }
                    onSelectTask={(taskId) =>
                      setTimer((prev) => ({ ...prev, activeTaskId: taskId }))
                    }
                    sprintsToday={data.todaySprintsCompleted}
                    focusMinutesToday={data.todayFocusMinutes}
                  />
                </div>

                {/* Right Mini Cards (inspired by Sleep Level & Stress Score cards in reference) */}
                <div className="grid grid-cols-2 xl:grid-cols-1 gap-4">
                  <div className="glass-card rounded-3xl p-4 sm:p-5 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
                        <Flame className="w-3.5 h-3.5 text-[#FF7A45]" />
                        Momentum
                      </div>
                      <p className="text-2xl font-extrabold mt-1">
                        {doneCount}
                        <span className="text-sm font-bold text-[#5C637A] dark:text-[#9AA3BF]">
                          /{totalCount}
                        </span>
                      </p>
                      <p className="text-[11px] font-semibold text-[#5B62F6] dark:text-[#989DFF]">
                        {completionPct}% complete
                      </p>
                    </div>
                    {/* Mini vertical bar indicator matching reference UI */}
                    <div className="flex items-end gap-1 h-12">
                      {[35, 65, 90, 50, 75, 45].map((h, i) => (
                        <div
                          key={i}
                          className={`w-2 rounded-full ${
                            i === 2
                              ? "bg-[#FF7A45]"
                              : "bg-[#5B62F6]/25 dark:bg-white/15"
                          }`}
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="glass-card rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-bold text-[#5C637A] dark:text-[#9AA3BF]">
                      Daily Pillars
                    </span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          gymDone
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : "bg-black/5 dark:bg-white/10 text-[#5C637A]"
                        }`}
                      >
                        <Dumbbell className="w-3 h-3" /> Gym
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          tradingDone
                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                            : "bg-black/5 dark:bg-white/10 text-[#5C637A]"
                        }`}
                      >
                        <TrendingUp className="w-3 h-3" /> XAUUSD
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Schedule Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {(["all", "pending", "done", "skipped"] as StatusFilter[]).map(
                    (f) => (
                      <button
                        key={f}
                        onClick={() => setStatusFilter(f)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold capitalize transition cursor-pointer ${
                          statusFilter === f
                            ? "bg-[#5B62F6] text-white glow-indigo"
                            : "bg-white/65 dark:bg-white/10 text-[#5C637A] dark:text-[#9AA3BF]"
                        }`}
                      >
                        {f}
                      </button>
                    )
                  )}
                </div>

                <button
                  onClick={() => {
                    setEditingTask(null);
                    setShowTaskModal(true);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#5B62F6] text-white text-xs font-bold glow-indigo cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Sprint / Block
                </button>
              </div>

              {/* Task Cards List */}
              <div className="space-y-3">
                {filteredTasks.length === 0 ? (
                  <div className="glass-card rounded-3xl p-8 text-center">
                    <p className="text-sm font-bold text-[#5C637A] dark:text-[#9AA3BF]">
                      No blocks match this filter.
                    </p>
                  </div>
                ) : (
                  filteredTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      isActiveTimerTask={timer.activeTaskId === task.id}
                      onStatusChange={handleStatusChange}
                      onUpdateAlternate={handleUpdateAlternate}
                      onToggleAlternateDone={handleToggleAlternateDone}
                      onEdit={(t) => {
                        setEditingTask(t);
                        setShowTaskModal(true);
                      }}
                      onDelete={handleDeleteTask}
                      onStartSprint={handleStartSprintForTask}
                    />
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === "reminders" && (
            <RemindersPanel
              reminders={data.reminders}
              notificationsEnabled={data.settings.notificationsEnabled}
              alarmTone={data.settings.alarmTone ?? "chime"}
              alarmVolume={data.settings.alarmVolume ?? 0.75}
              onUpdateTone={(alarmTone, alarmVolume) =>
                handleUpdateSettings({ alarmTone, alarmVolume })
              }
              onEnableNotifications={(enabled) =>
                handleUpdateSettings({ notificationsEnabled: enabled })
              }
              onToggleReminder={(id) =>
                saveData((prev) => ({
                  ...prev,
                  reminders: prev.reminders.map((r) =>
                    r.id === id ? { ...r, enabled: !r.enabled } : r
                  ),
                }))
              }
              onToggleRepeatDay={(id, dayIdx) =>
                saveData((prev) => ({
                  ...prev,
                  reminders: prev.reminders.map((r) => {
                    if (r.id !== id) return r;
                    const cur = r.repeatDays ?? [0, 1, 2, 3, 4, 5, 6];
                    const next = cur.includes(dayIdx)
                      ? cur.filter((d) => d !== dayIdx)
                      : [...cur, dayIdx];
                    return { ...r, repeatDays: next };
                  }),
                }))
              }
              onAddReminder={(item: Omit<ReminderItem, "id">) =>
                saveData((prev) => ({
                  ...prev,
                  reminders: [
                    ...prev.reminders,
                    { ...item, id: `rem-${Date.now()}` },
                  ],
                }))
              }
              onDeleteReminder={(id) =>
                saveData((prev) => ({
                  ...prev,
                  reminders: prev.reminders.filter((r) => r.id !== id),
                }))
              }
            />
          )}

          {activeTab === "calendar" && (
            <CalendarMoodView
              history={data.history}
              todayDate={data.currentDate}
              healthMetrics={data.healthMetrics ?? {}}
              calendar2027={data.calendar2027 ?? []}
              onSaveHealthMetric={(metric) =>
                saveData((prev) => ({
                  ...prev,
                  healthMetrics: {
                    ...(prev.healthMetrics ?? {}),
                    [metric.date]: metric,
                  },
                }))
              }
              onUpdateCalendar2027={(events) =>
                saveData((prev) => ({ ...prev, calendar2027: events }))
              }
            />
          )}

          {activeTab === "gym" && (
            <GymFuelWalletView data={data} onUpdateData={saveData} />
          )}

          {activeTab === "music" && (
            <MusicTrackerView data={data} onUpdateData={saveData} />
          )}

          {activeTab === "academics" && (
            <AcademicsView
              subjects={data.academics ?? []}
              todayDate={data.currentDate}
              onChange={(subjects) =>
                saveData((prev) => ({ ...prev, academics: subjects }))
              }
            />
          )}

          {activeTab === "trading" && (
            <TradingView
              trading={data.trading ?? DEFAULT_TRADING_DATA}
              todayDate={data.currentDate}
              onChange={(trading) =>
                saveData((prev) => ({ ...prev, trading }))
              }
            />
          )}

          {activeTab === "analytics" && (
            <WeeklyInsightsView
              history={data.history}
              tasks={data.tasks}
              todayDate={data.currentDate}
              weeklyReflections={data.weeklyReflections ?? {}}
              onUpdateAlternate={handleUpdateAlternate}
              onRescheduleTask={(taskId, newTime) => {
                const match = newTime.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
                let sortMinutes = 720;
                if (match) {
                  let h = parseInt(match[1], 10);
                  const m = parseInt(match[2], 10);
                  const mer = match[3]?.toUpperCase();
                  if (mer === "PM" && h < 12) h += 12;
                  if (mer === "AM" && h === 12) h = 0;
                  sortMinutes = h * 60 + m;
                }
                saveData((prev) => ({
                  ...prev,
                  tasks: prev.tasks
                    .map((t) =>
                      t.id === taskId ? { ...t, time: newTime, sortMinutes } : t
                    )
                    .sort((a, b) => a.sortMinutes - b.sortMinutes),
                }));
              }}
              onReplaceTask={(taskId, newTitle) =>
                saveData((prev) => ({
                  ...prev,
                  tasks: prev.tasks.map((t) =>
                    t.id === taskId
                      ? { ...t, title: newTitle, status: "pending" }
                      : t
                  ),
                }))
              }
              onDeleteTask={handleDeleteTask}
              onPromoteToDashboard={(item: WeeklyUpgradeItem) => {
                const match = item.time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
                let sortMinutes = 1100;
                if (match) {
                  let h = parseInt(match[1], 10);
                  const m = parseInt(match[2], 10);
                  const mer = match[3]?.toUpperCase();
                  if (mer === "PM" && h < 12) h += 12;
                  if (mer === "AM" && h === 12) h = 0;
                  sortMinutes = h * 60 + m;
                }
                const newTask: ScheduleTask = {
                  id: `task-${Date.now()}`,
                  time: item.time,
                  sortMinutes,
                  title: item.text,
                  category: item.category,
                  durationMinutes: 45,
                  status: "pending",
                  alternateAction: "Do a 15-min condensed version at 6:30 PM.",
                };
                saveData((prev) => ({
                  ...prev,
                  tasks: [...prev.tasks, newTask].sort(
                    (a, b) => a.sortMinutes - b.sortMinutes
                  ),
                }));
              }}
              onUpdateReflection={(
                weekStart: string,
                reflection: WeeklyReflection
              ) =>
                saveData((prev) => ({
                  ...prev,
                  weeklyReflections: {
                    ...(prev.weeklyReflections ?? {}),
                    [weekStart]: reflection,
                  },
                }))
              }
            />
          )}
        </main>

        {/* Floating Bottom Pill Navigation (Mobile / Tablet — 44px tap targets, zero horizontal overflow) */}
        <nav className="lg:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-40 glass-pill rounded-full px-2 py-1.5 flex items-center gap-1 max-w-[calc(100vw-1rem)] overflow-x-auto no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                aria-label={item.label}
                className={`min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center shrink-0 transition cursor-pointer ${
                  active
                    ? "bg-[#5B62F6] text-white glow-indigo"
                    : "text-[#5C637A] dark:text-[#9AA3BF]"
                }`}
              >
                <Icon className="w-5 h-5" />
              </button>
            );
          })}
        </nav>
      </div>

      {showTaskModal && (
        <TaskModal
          initialTask={editingTask}
          onClose={() => {
            setShowTaskModal(false);
            setEditingTask(null);
          }}
          onSave={handleSaveTask}
        />
      )}

      {showSettingsModal && (
        <SettingsBackupModal
          settings={data.settings}
          onClose={() => setShowSettingsModal(false)}
          onUpdateSettings={handleUpdateSettings}
          onExport={handleExport}
          onImport={handleImport}
          onResetSection={handleResetSection}
        />
      )}

      <CommandPalette
        open={showCommandPalette}
        data={data}
        onClose={() => setShowCommandPalette(false)}
        onExecuteCommand={handleExecuteCommand}
      />

      {showIgModal && (
        <InstagramReportModal
          data={data}
          weekRange={formatWeekRange(getMondayOfDate(data.currentDate))}
          completionPct={completionPct}
          gymStreak={streaks.gymStreak}
          topWin={
            data.weeklyReflections?.[getMondayOfDate(data.currentDate)]
              ?.biggestWin ?? ""
          }
          onClose={() => setShowIgModal(false)}
        />
      )}

      <DailyNewsModal
        open={showNewsModal}
        headlines={newsHeadlines}
        loading={newsLoading}
        onRefresh={fetchDailyNews}
        onClose={() => setShowNewsModal(false)}
      />

      <AlarmOverlay
        alarm={activeAlarm}
        onSnooze={(mins) => {
          if (!activeAlarm) return;
          const snoozedUntil = Date.now() + mins * 60 * 1000;
          saveData((prev) => ({
            ...prev,
            reminders: prev.reminders.map((r) =>
              r.id === activeAlarm.id ? { ...r, snoozedUntil } : r
            ),
          }));
          setActiveAlarm(null);
        }}
        onDismiss={() => setActiveAlarm(null)}
      />
    </>
  );
}
