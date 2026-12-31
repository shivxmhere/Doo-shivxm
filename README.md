<div align="center">

<img src="public/logo-full.jpg" alt="Doo ShvXm Logo" width="220" style="border-radius: 28px;" />

# ⚡ Doo Shv**X**m

**FAST-SWITCH PRODUCTIVITY • GYM • TRADING**

*A futuristic, offline-first personal operating system built for high-energy 45–60 minute sprints, lean-bulk nutrition, multi-market trading discipline, IIT Patna BS CS & DA academics, and 24/7 life tracking.*

[![Live on Vercel](https://img.shields.io/badge/Live_App-doo--shvxm.vercel.app-4F46E5?style=for-the-badge&logo=vercel&logoColor=white)](https://doo-shvxm.vercel.app)
[![Next.js 16](https://img.shields.io/badge/Next.js_16-App_Router-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-00C4F0?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PWA Ready](https://img.shields.io/badge/PWA-Installable_Desktop_%26_Mobile-FF6B35?style=for-the-badge&logo=googlechrome&logoColor=white)](https://doo-shvxm.vercel.app)

</div>

---

## ✨ Visual Identity & Aesthetic

**Doo ShvXm** is crafted around a soft **frosted lavender-periwinkle glassmorphic UI** (`#D4DCF2 → #E4E9F7`), crisp deep-indigo typography (`#171433`), vibrant royal-purple (`#4F46E5`), electric cyan (`#00E1FF`), and energetic orange (`#FF6B35`) accents—with a full **Light / Dark Mode** switcher.

- **4-Panel Jumping Mascot Splash:** Every launch opens with the Doo ShvXm mascot crouching, springing up toward the selfie camera with a `"HELLOOOO SHIVAM!"` greeting, sparkling chime + voice synthesis, and landing back in place.
- **Zero Login Friction:** Strictly personal—everything auto-saves locally in **IndexedDB + LocalStorage** with a `schemaVersion` migration engine so your edits, logs, and schedules never reset.
- **Tap Logo for Instant Report:** Clicking the **Doo ShvXm** logo anywhere opens your **Day / Week / Month Shareable Report** (with PNG export & Privacy Mask).

---

## 🚀 Core Modules & Features

| Module | What It Does | Key Highlights |
| :--- | :--- | :--- |
| ⚡ **Today & Fast-Switch Engine** | Built for energetic 45–60m sprint switching (5:00 AM wake → 10:00 PM sleep) | • **45m / 60m / 20m / 15m** Sprint Timer with Web Audio tones<br>• **Energy Mode** (`Low / Medium / High`), **Switch Now**, & **Distraction +1**<br>• `Skipped` blocks auto-expand **Smart Alternate Actions**<br>• **Steps Today**, **What To Do Next**, & **Fresh Rotating Motto** on launch |
| 🤖 **Multi-Provider AI & Context** | Unified **Groq + Gemini** router with automatic failover & offline queue | • **Groq** (`llama-3.3-70b-versatile`) for instant `Ctrl+K` commands & alternates<br>• **Gemini** (`gemini-2.5-flash`) for multimodal food-photo macros & deep coaching<br>• **Live Context:** IST time, GPS Smart Zones (`Home / Gym / Study / Outside`), & OpenWeatherMap |
| 🏋️ **Gym, Fuel, Hydration & Wallet** | Lean-bulk training, macro tracking, water/creatine & personal finance | • **Gym Lift Logger** with automatic **"Beat Last Session"** targets & bodyweight chart<br>• **AI Food Estimator** (text + photo) with **IndexedDB Food Cache** & 1-tap presets<br>• **+250ml / +500ml Water** + **3g Creatine** toggle<br>• **Personal Wallet** (UPI/Cash/Card + **72-Hr Impulse Cooldown**) separate from **Trading Capital** |
| 🎧 **Music & Repeat Tracker** | Tracks songs played Today, Weekly, Monthly & reveals your listening identity | • **Futuristic Live Audio Deck** with local MP3 playback, lock-screen MediaSession & auto-loop counter<br>• **#1 On Repeat Leaderboard** with 1-tap `+1 Replay`<br>• **24/7 Sync:** Last.fm / Pano Scrobbler + `/api/ingest/music` MacroDroid webhook |
| 🎓 **IIT Patna Sem 4 Academics** | Clean Semester 4 tracker for BS CS & DA | • Add/Edit/Delete subjects, credits & exam countdowns<br>• **Syllabus Tracker** (`Not Started / In Progress / Revised / Mastered`)<br>• **Exam Prep Mode** filters weak topics across all courses |
| 📈 **Multi-Market Trading Hub** | Forex, Metals, Indices, Crypto & custom watchlist | • Editable watchlist (`XAUUSD`, `EURUSD`, `NAS100`, `NIFTY50`, `BTCUSD`, custom)<br>• **Dynamic Journal Filters** by Market, Session (`Asian / London / NY`), & Setup<br>• Auto-calculated **Win Rate %**, **Rule-Following %**, & **Avg R-Multiple** |
| 📊 **Weekly Insights & 2027 Cal** | Real-data consistency matrix, health sync & 2027 planner | • **Keep Doing (≥75%) / Fix-Alternate (40–74%) / Remove (<40%)** live-synced to Today<br>• **Live Screen Time** ticker, **Accelerometer Step Sensor**, & `/api/ingest/health`<br>• **2027 Calendar** (Month/Week/Day) with 1-click `+1d` carry-over |
| ⏰ **Alarms & Shareable IG Report** | Custom tone engine, `.ics` export & high-res PNG reports | • 5 Web Audio tones + full-screen **Snooze 5m/10m / Dismiss** modal<br>• **Export Phone Alarm (`.ics`)** for native OS wake-up reliability<br>• **Day / Week / Month** PNG Report with **Accomplishment Badges** |

---

## ⌨️ Command Palette (`Ctrl / Cmd + K`)

Press `Ctrl+K` (or tap the `⌘` button on mobile) from anywhere to execute instant actions or ask the AI coach:

- `ate 3 eggs 220` → Logs meal & calories to Lean-Bulk Fuel
- `spent 120 paneer` → Logs INR expense & updates Personal Wallet balance
- `+500ml` → Adds 500ml to today's hydration tracker
- `song <title>` → Logs a song play to Music Tracker
- `switch sprint` → Switches to your next pending block & starts the timer
- `open 2027 calendar` / `open gym` / `open trading` / `open academics` → Instant navigation

---

## 🛠️ Tech Stack & Architecture

- **Framework:** Next.js 16 (App Router, TypeScript, Turbopack)
- **Styling:** Tailwind CSS v4 + Custom Frosted Glassmorphism
- **Charts & Icons:** Recharts + Lucide React
- **Persistence:** IndexedDB (`doo-shvxm-db`) + Synchronous LocalStorage Mirror (`doo_shvxm_state_v1`) + Schema Migration (`schemaVersion: 3`) + Full JSON Export/Import
- **API Routes:**
  - `POST /api/ai` — Groq & Gemini smart router with fallback
  - `GET /api/weather` — OpenWeatherMap live weather proxy
  - `GET / POST /api/ingest/health` — Steps & Screen Time bridge (MacroDroid / Tasker / Health Connect)
  - `GET / POST /api/ingest/music` — 24/7 Background music play bridge
  - `GET /api/music/lastfm` — Last.fm / YouTube Music scrobble sync

---

## 🚀 Local Setup & Deployment

### 1. Clone & Install
```bash
git clone https://github.com/shivxmhere/Doo-shivxm.git
cd Doo-shivxm
npm install
```

### 2. Configure Environment Variables (`.env.local`)
```env
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
OPENWEATHER_API_KEY=optional_openweather_api_key
```

### 3. Run Locally & Build
```bash
npm run dev     # http://localhost:3000
npm run lint    # ESLint verification
npm run build   # Production Next.js build
```

### 4. Install as a Chrome Desktop / Android PWA
1. Open **[https://doo-shvxm.vercel.app](https://doo-shvxm.vercel.app)** in Chrome.
2. Click **Install Doo ShvXm** in the address bar (or `⋮ → Add to Home Screen` on Android).
3. Runs standalone with offline caching via `public/sw.js` and `src/app/manifest.ts`.

---

<div align="center">
  <strong>Built exclusively for personal high-velocity execution • Doo ShvXm ⚡</strong>
</div>
