"use client";

import { runAiTask } from "@/lib/aiRouter";
import { detectActiveZone, reverseGeocode } from "@/lib/locationEngine";
import { AppData, ScheduleTask, SmartZone } from "@/types/tracker";
import {
  Compass,
  MapPin,
  Navigation,
  Play,
  RefreshCw,
  Shuffle,
  Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";

interface LiveGuidanceCardProps {
  data: AppData;
  onUpdateData: (updater: (prev: AppData) => AppData) => void;
  onStartTask: (task: ScheduleTask) => void;
  onSwitchTask: () => void;
  onOpenTab: (tab: "gym" | "academics" | "trading" | "calendar") => void;
}

export function LiveGuidanceCard({
  data,
  onUpdateData,
  onStartTask,
  onSwitchTask,
  onOpenTab,
}: LiveGuidanceCardProps) {
  const [locLoading, setLocLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [showZoneSave, setShowZoneSave] = useState(false);
  const [zoneName, setZoneName] = useState("Gym");
  const [zoneRadius, setZoneRadius] = useState(200);
  const [guidance, setGuidance] = useState<{
    doNow: string;
    skipOrMove: string;
    provider?: string;
  } | null>(null);

  const loc = data.locationState ?? {
    city: "Patna",
    status: "Manual",
    updatedAt: 0,
  };
  const zones = data.smartZones ?? [];
  const nextPending = useMemo(
    () => data.tasks.find((t) => t.status === "pending"),
    [data.tasks]
  );

  // Rule-based instant guidance (works 100% offline)
  const fallbackGuidance = useMemo(() => {
    const zone = loc.activeZoneName;
    if (zone === "Gym") {
      return {
        doNow: "Log your heavy compound sets in Gym Hub & drink 500ml water.",
        skipOrMove: "Defer laptop coding sprints until you are back Home.",
      };
    }
    if (zone === "Outside") {
      return {
        doNow: "Use Quick Capture (Ctrl+K) for expenses/steps & light flashcard review.",
        skipOrMove: "Skip deep IDE coding blocks until you reach Home or Study zone.",
      };
    }
    if (data.energyMode === "Low") {
      return {
        doNow: nextPending
          ? `Run a 20-min light version of "${nextPending.title}".`
          : "Hydrate + do a 10-min Daily Review.",
        skipOrMove: "Skip high-cognitive blocks; protect 10:00 PM sleep.",
      };
    }
    return {
      doNow: nextPending
        ? `Start 45m sprint: ${nextPending.title} (${nextPending.time})`
        : "All blocks complete — review tomorrow's top 3 priorities.",
      skipOrMove: "Keep distractions at zero; move any missed block to 6:30 PM.",
    };
  }, [loc.activeZoneName, data.energyMode, nextPending]);

  const activeAdvice = guidance ?? fallbackGuidance;

  const handleDetectGps = () => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      return;
    }
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const geo = await reverseGeocode(lat, lon);
        const matchedZone = detectActiveZone(lat, lon, zones);
        onUpdateData((prev) => ({
          ...prev,
          locationState: {
            lat,
            lon,
            city: geo.city,
            area: geo.area,
            status: "Live",
            activeZoneName: matchedZone?.name,
            updatedAt: Date.now(),
          },
        }));

        // Also refresh weather for live coords
        const key = data.settings.apiKeys?.weatherKey || "";
        fetch(`/api/weather?lat=${lat}&lon=${lon}&key=${encodeURIComponent(key)}`)
          .then((r) => r.json())
          .then((w) => {
            if (w?.city) {
              onUpdateData((prev) => ({
                ...prev,
                weatherCache: {
                  city: w.city,
                  tempC: Number(w.tempC ?? 24),
                  condition: String(w.condition ?? "Clear"),
                  aqiLabel: w.aqiLabel,
                  fetchedAt: Date.now(),
                },
              }));
            }
          })
          .catch(() => {});

        setLocLoading(false);
      },
      () => {
        setLocLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSaveZone = () => {
    if (loc.lat === undefined || loc.lon === undefined) return;
    const newZone: SmartZone = {
      id: `zone-${Date.now()}`,
      name: zoneName,
      lat: loc.lat,
      lon: loc.lon,
      radiusMeters: zoneRadius,
    };
    onUpdateData((prev) => ({
      ...prev,
      smartZones: [
        ...(prev.smartZones ?? []).filter((z) => z.name !== zoneName),
        newZone,
      ],
      locationState: {
        ...(prev.locationState ?? loc),
        activeZoneName: zoneName,
      },
    }));
    setShowZoneSave(false);
  };

  const handleAskAiAdvisor = async () => {
    setAiLoading(true);
    const pendingList = data.tasks
      .filter((t) => t.status === "pending")
      .slice(0, 4)
      .map((t) => `${t.time} ${t.title}`)
      .join("; ");
    const prompt = `Zone: ${loc.activeZoneName ?? "Unassigned"} (${loc.city}). Pending tasks: ${pendingList}. Give JSON ONLY: {"doNow":"one concrete action max 14 words","skipOrMove":"what to skip or reschedule max 14 words"}`;
    const res = await runAiTask("suggest_alternate", prompt, data);
    try {
      const m = res.text.match(/\{[\s\S]*\}/);
      if (m) {
        const obj = JSON.parse(m[0]);
        setGuidance({
          doNow: String(obj.doNow || fallbackGuidance.doNow),
          skipOrMove: String(obj.skipOrMove || fallbackGuidance.skipOrMove),
          provider: res.provider,
        });
      }
    } catch {
      setGuidance({
        doNow: res.text.slice(0, 90),
        skipOrMove: fallbackGuidance.skipOrMove,
        provider: res.provider,
      });
    }
    setAiLoading(false);
  };

  return (
    <div className="glass-card rounded-3xl p-4 sm:p-5 space-y-3 border-l-4 border-l-[#00C4F0] w-full max-w-full overflow-hidden">
      {/* Top Location & Smart Zone Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <MapPin className="w-4 h-4 text-[#00C4F0] shrink-0" />
          <span className="text-xs font-extrabold truncate">
            {loc.area ? `${loc.area}, ${loc.city}` : loc.city}
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
              loc.status === "Live"
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "bg-black/8 dark:bg-white/10 text-[#5C637A]"
            }`}
          >
            {loc.status}
          </span>
          {loc.activeZoneName && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#5B62F6] text-white text-[10px] font-extrabold">
              Zone: {loc.activeZoneName}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={handleDetectGps}
            disabled={locLoading}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/75 dark:bg-white/10 text-[11px] font-bold cursor-pointer"
          >
            <Navigation className={`w-3 h-3 ${locLoading ? "animate-spin" : ""}`} />
            {locLoading ? "Locating..." : "Detect GPS"}
          </button>
          {loc.lat !== undefined && (
            <button
              onClick={() => setShowZoneSave((v) => !v)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#00C4F0]/15 text-[#0284C7] dark:text-[#38BDF8] text-[11px] font-bold cursor-pointer"
            >
              <Compass className="w-3 h-3" /> Save Zone
            </button>
          )}
          <button
            onClick={handleAskAiAdvisor}
            disabled={aiLoading}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#5B62F6]/15 text-[#5B62F6] dark:text-[#989DFF] text-[11px] font-bold cursor-pointer"
          >
            <RefreshCw className={`w-3 h-3 ${aiLoading ? "animate-spin" : ""}`} />
            AI Advise
          </button>
        </div>
      </div>

      {showZoneSave && (
        <div className="flex flex-wrap items-center gap-2 p-3 rounded-2xl bg-white/60 dark:bg-white/5">
          <select
            value={zoneName}
            onChange={(e) => setZoneName(e.target.value)}
            className="text-xs font-bold rounded-xl px-2.5 py-1.5 bg-white/85 dark:bg-[#14192D]"
          >
            <option value="Home">Home</option>
            <option value="Gym">Gym</option>
            <option value="College/Study">College/Study</option>
            <option value="Outside">Outside</option>
          </select>
          <select
            value={zoneRadius}
            onChange={(e) => setZoneRadius(Number(e.target.value))}
            className="text-xs font-bold rounded-xl px-2.5 py-1.5 bg-white/85 dark:bg-[#14192D]"
          >
            <option value={150}>150m radius</option>
            <option value={250}>250m radius</option>
            <option value={300}>300m radius</option>
          </select>
          <button
            onClick={handleSaveZone}
            className="px-3.5 py-1.5 rounded-xl bg-[#5B62F6] text-white text-xs font-bold cursor-pointer"
          >
            Pin Current GPS
          </button>
        </div>
      )}

      {/* Next-Best-Action Advisor */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="rounded-2xl p-3 bg-emerald-500/10 border border-emerald-500/20 min-w-0">
          <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            <Sparkles className="w-3 h-3" /> Do Right Now
          </div>
          <p className="text-xs font-bold mt-1 break-words">{activeAdvice.doNow}</p>
        </div>

        <div className="rounded-2xl p-3 bg-[#FF7A45]/10 border border-[#FF7A45]/20 min-w-0">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#E55B24] dark:text-[#FF956B]">
            Skip / Reschedule
          </div>
          <p className="text-xs font-bold mt-1 break-words">
            {activeAdvice.skipOrMove}
          </p>
        </div>
      </div>

      {/* One-Tap Zone & Action Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        {nextPending && (
          <button
            onClick={() => onStartTask(nextPending)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#5B62F6] text-white text-xs font-bold glow-indigo cursor-pointer"
          >
            <Play className="w-3 h-3 fill-current" /> Start It
          </button>
        )}
        <button
          onClick={onSwitchTask}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/75 dark:bg-white/10 text-xs font-bold cursor-pointer"
        >
          <Shuffle className="w-3 h-3" /> Switch Task
        </button>
        {loc.activeZoneName === "Gym" && (
          <button
            onClick={() => onOpenTab("gym")}
            className="px-3.5 py-1.5 rounded-full bg-[#FF7A45]/15 text-[#E55B24] dark:text-[#FF956B] text-xs font-bold cursor-pointer"
          >
            Open Workout Logger →
          </button>
        )}
        {loc.activeZoneName === "College/Study" && (
          <button
            onClick={() => onOpenTab("academics")}
            className="px-3.5 py-1.5 rounded-full bg-[#5B62F6]/15 text-[#5B62F6] text-xs font-bold cursor-pointer"
          >
            Open Sem 4 Academics →
          </button>
        )}
      </div>
    </div>
  );
}
