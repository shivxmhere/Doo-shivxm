import { AlertTone, ReminderItem } from "@/types/tracker";

export function triggerVibrate(pattern: number[] = [220, 100, 220]): void {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore on unsupported devices
    }
  }
}

export function playTone(tone: AlertTone = "chime", volume = 0.75): void {
  triggerVibrate();
  if (tone === "silent" || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const gainLevel = Math.min(1, Math.max(0.05, volume)) * 0.25;

    let notes: { freq: number; delay: number; dur: number; type: OscillatorType }[] =
      [];

    switch (tone) {
      case "bell":
        notes = [
          { freq: 659.25, delay: 0, dur: 0.7, type: "sine" },
          { freq: 987.77, delay: 0.18, dur: 0.8, type: "sine" },
        ];
        break;
      case "pulse":
        notes = [
          { freq: 440, delay: 0, dur: 0.14, type: "triangle" },
          { freq: 554.37, delay: 0.16, dur: 0.14, type: "triangle" },
          { freq: 659.25, delay: 0.32, dur: 0.22, type: "triangle" },
          { freq: 880, delay: 0.56, dur: 0.35, type: "triangle" },
        ];
        break;
      case "classic":
        notes = [
          { freq: 880, delay: 0, dur: 0.18, type: "square" },
          { freq: 880, delay: 0.24, dur: 0.18, type: "square" },
          { freq: 880, delay: 0.48, dur: 0.18, type: "square" },
        ];
        break;
      case "chime":
      default:
        notes = [
          { freq: 523.25, delay: 0, dur: 0.4, type: "sine" },
          { freq: 659.25, delay: 0.14, dur: 0.4, type: "sine" },
          { freq: 783.99, delay: 0.28, dur: 0.5, type: "sine" },
        ];
        break;
    }

    notes.forEach(({ freq, delay, dur, type }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + delay);
      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.exponentialRampToValueAtTime(gainLevel, now + delay + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    });
  } catch {
    // Ignore audio context restrictions
  }
}

export function playChime(type: "sprint" | "reminder" = "sprint"): void {
  playTone(type === "sprint" ? "chime" : "pulse", 0.7);
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "denied";
  }
  if (Notification.permission === "granted") return "granted";
  return await Notification.requestPermission();
}

export function sendBrowserNotification(title: string, body: string): void {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;
  try {
    new Notification(title, {
      body,
      icon: "/icon-192x192.png",
      badge: "/icon-192x192.png",
    });
  } catch {
    // Fallback silently
  }
}

const ICS_DAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

export function exportAlarmsToIcs(reminders: ReminderItem[]): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const baseDate = `${y}${m}${d}`;

  const events = reminders
    .filter((r) => r.enabled)
    .map((r) => {
      const [hh = "05", mm = "00"] = r.time24.split(":");
      const dtStart = `${baseDate}T${hh}${mm}00`;
      const days =
        r.repeatDays && r.repeatDays.length > 0
          ? r.repeatDays.map((idx) => ICS_DAYS[idx]).join(",")
          : "MO,TU,WE,TH,FR,SA,SU";
      return [
        "BEGIN:VEVENT",
        `UID:${r.id}@dooshvxm.app`,
        `DTSTART:${dtStart}`,
        `RRULE:FREQ=WEEKLY;BYDAY=${days}`,
        `SUMMARY:Doo ShvXm — ${r.title}`,
        `DESCRIPTION:${r.message}`,
        "BEGIN:VALARM",
        "TRIGGER:-PT0M",
        "ACTION:AUDIO",
        `DESCRIPTION:${r.title}`,
        "END:VALARM",
        "END:VEVENT",
      ].join("\r\n");
    });

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Doo ShvXm//Alarms//EN",
    ...events,
    "END:VCALENDAR",
  ].join("\r\n");
}
