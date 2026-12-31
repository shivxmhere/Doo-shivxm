import { AiQueueItem, AiTaskType, AppData, WeatherCache } from "@/types/tracker";

export function buildLiveContext(data: AppData, weather?: WeatherCache): string {
  const now = new Date();
  const istTime = now.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  const done = data.tasks.filter((t) => t.status === "done").length;
  const total = data.tasks.length || 1;
  const pct = Math.round((done / total) * 100);
  const steps = data.healthMetrics?.[data.currentDate]?.steps ?? 0;
  const balance = data.wallet?.totalBalanceInr ?? 0;
  const weatherText = weather
    ? `${weather.city} ${weather.tempC}°C (${weather.condition})`
    : "Weather unavailable";

  return [
    `Local Time (IST): ${istTime}`,
    `Location/Weather: ${weatherText}`,
    `Energy Mode: ${data.energyMode ?? "High"}`,
    `Today Sprint Completion: ${done}/${total} (${pct}%)`,
    `Today Steps: ${steps}`,
    `Personal Wallet Balance: ₹${balance}`,
  ].join(" | ");
}

export function getOfflineFallback(taskType: AiTaskType, prompt: string): string {
  switch (taskType) {
    case "motto":
      return "45-MIN SPRINTS. ZERO GUILT. RELENTLESS MOMENTUM.";
    case "food_estimate":
      return JSON.stringify({
        name: prompt.slice(0, 40) || "Custom Meal",
        calories: 320,
        proteinG: 22,
        carbsG: 30,
        fatsG: 11,
      });
    case "suggest_alternate":
      return "Switch to a 20-min indoor bodyweight circuit or a 15-min focused flashcard sprint at 6:30 PM.";
    case "weekly_coach":
      return "Protect your 5:30 AM Gym & 7:30 AM Creatine streak. Trim or reschedule <40% blocks to your highest-energy morning window.";
    default:
      return "Offline mode active: saved locally and queued for AI sync.";
  }
}

export interface AiCallResult {
  text: string;
  provider: "groq" | "gemini" | "offline-fallback";
  queued?: boolean;
  queueItem?: AiQueueItem;
}

export async function runAiTask(
  taskType: AiTaskType,
  prompt: string,
  data: AppData,
  imageBase64?: string
): Promise<AiCallResult> {
  const context = buildLiveContext(data, data.weatherCache);
  const online = typeof navigator === "undefined" ? true : navigator.onLine;

  if (!online) {
    const queueItem: AiQueueItem = {
      id: `aiq-${Date.now()}`,
      createdAt: new Date().toISOString(),
      taskType,
      prompt,
      contextSummary: context,
      status: "pending",
    };
    return {
      text: getOfflineFallback(taskType, prompt),
      provider: "offline-fallback",
      queued: true,
      queueItem,
    };
  }

  try {
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        taskType,
        prompt,
        context,
        imageBase64,
        clientKeys: {
          groqKey: data.settings.apiKeys?.groqKey,
          geminiKey: data.settings.apiKeys?.geminiKey,
        },
      }),
    });

    const json = await res.json();
    if (res.ok && json.ok && json.text) {
      return {
        text: json.text,
        provider: json.provider,
      };
    }
    throw new Error(json.error || "AI request failed");
  } catch {
    const queueItem: AiQueueItem = {
      id: `aiq-${Date.now()}`,
      createdAt: new Date().toISOString(),
      taskType,
      prompt,
      contextSummary: context,
      status: "pending",
    };
    return {
      text: getOfflineFallback(taskType, prompt),
      provider: "offline-fallback",
      queued: true,
      queueItem,
    };
  }
}
