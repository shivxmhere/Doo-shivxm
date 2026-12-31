export interface DailySparkInfo {
  festivalBanner?: string;
  tomorrowBanner?: string;
  uniqueFactTitle: string;
  uniqueFactBody: string;
}

const FESTIVALS_BY_DATE: Record<string, string> = {
  "2026-12-31": "✨ New Year's Eve — Finish 2026 Strong!",
  "2027-01-01": "🎉 Happy New Year 2027! Fresh Year, Relentless Sprints!",
  "2027-01-13": "🔥 Happy Lohri! Warmth, Energy & New Harvest!",
  "2027-01-14": "🪁 Happy Makar Sankranti & Pongal!",
  "2027-01-26": "🇮🇳 Happy Republic Day!",
  "2027-02-12": "📚 Happy Vasant Panchami — Goddess Saraswati Blessings for Study!",
  "2027-03-06": "🔱 Happy Maha Shivaratri!",
  "2027-03-22": "🎨 Happy Holi! Celebrate Colors, Joy & High Energy!",
  "2027-04-14": "🌾 Happy Baisakhi & Ambedkar Jayanti!",
  "2027-08-15": "🇮🇳 Happy Independence Day!",
  "2027-08-28": "🧵 Happy Raksha Bandhan!",
  "2027-09-04": "🦚 Happy Janmashtami!",
  "2027-10-10": "🏹 Happy Dussehra (Vijayadashami)!",
  "2027-10-29": "🪔 Happy Diwali! Festival of Lights & Prosperity!",
  "2027-11-15": "✨ Happy Guru Nanak Jayanti!",
  "2027-12-25": "🎄 Merry Christmas!",
};

const FESTIVALS_BY_MMDD: Record<string, string> = {
  "01-01": "🎉 Happy New Year!",
  "01-14": "🪁 Happy Makar Sankranti!",
  "01-26": "🇮🇳 Happy Republic Day!",
  "08-15": "🇮🇳 Happy Independence Day!",
  "10-02": "🕊️ Gandhi Jayanti",
  "12-25": "🎄 Merry Christmas!",
  "12-31": "✨ New Year's Eve!",
};

const DAILY_FACTS: { title: string; body: string }[] = [
  {
    title: "The Leap-Second & Midnight Math",
    body: "Earth's rotation subtly slows by ~1.7 milliseconds per century, which is why atomic clocks occasionally add a 'leap second' on Dec 31 or June 30 to stay synced with solar time.",
  },
  {
    title: "Why 45-Minute Sprints Beat 3-Hour Marathons",
    body: "Ultradian rhythm research shows the human brain peaks in focus cycles of 45–60 minutes before needing a brief reset—switching tasks cleanly preserves dopamine and prevents mental fatigue.",
  },
  {
    title: "Creatine Fuels Both Muscle & Brain",
    body: "Taking 3–5g of creatine daily doesn't just boost ATP for gym lifts—clinical studies show it also improves working memory and reduces mental fatigue during sleep-restricted study blocks.",
  },
  {
    title: "Why Gold (XAUUSD) Spikes at London–NY Overlap",
    body: "Between 1:30 PM and 5:30 PM GMT (7:00 PM–11:00 PM IST), both London and New York liquidity desks are open simultaneously—creating the highest daily volume and cleanest liquidity sweeps.",
  },
  {
    title: "Compound Learning: 1% Daily = 37x Yearly",
    body: "Mathematically, 1.01^365 = 37.78. Even one focused 45-minute coding or CS/DA sprint a day compounds into massive skill separation over a single semester.",
  },
  {
    title: "Hydration & Reaction Speed",
    body: "Even 1.5% mild dehydration can drop cognitive reaction speed and mood by up to 15%. Drinking 500ml of water right at 5:00 AM immediately restores morning alertness.",
  },
  {
    title: "The Spacing Effect in IIT-Level Exams",
    body: "Reviewing a tough ML or DSA concept 24 hours and 7 days after first learning it strengthens synaptic recall 3x better than cramming the night before.",
  },
];

export function getDailySpark(dateStr: string): DailySparkInfo {
  const safeDate = dateStr || "2026-12-31";
  const mmdd = safeDate.slice(5);
  const festivalBanner =
    FESTIVALS_BY_DATE[safeDate] ?? FESTIVALS_BY_MMDD[mmdd];

  // Check tomorrow for a warm heads-up gesture
  const d = new Date(`${safeDate}T12:00:00`);
  d.setDate(d.getDate() + 1);
  const tomStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(d.getDate()).padStart(2, "0")}`;
  const tomFestival =
    FESTIVALS_BY_DATE[tomStr] ?? FESTIVALS_BY_MMDD[tomStr.slice(5)];
  const tomorrowBanner = tomFestival
    ? `Tomorrow: ${tomFestival.replace(/^[^\w]+/, "")}`
    : undefined;

  const dayIndex =
    Math.abs(
      Math.floor(new Date(`${safeDate}T12:00:00`).getTime() / 86400000)
    ) % DAILY_FACTS.length;
  const fact = DAILY_FACTS[dayIndex];

  return {
    festivalBanner,
    tomorrowBanner,
    uniqueFactTitle: fact.title,
    uniqueFactBody: fact.body,
  };
}
