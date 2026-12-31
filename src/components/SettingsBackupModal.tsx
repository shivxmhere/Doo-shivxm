"use client";

import { AppSettings, ResetSection } from "@/types/tracker";
import { Download, Moon, RotateCcw, Sun, Upload, Volume2, X } from "lucide-react";
import { useRef, useState } from "react";

interface SettingsBackupModalProps {
  settings: AppSettings;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onExport: () => void;
  onImport: (file: File) => Promise<void>;
  onResetSection: (section: ResetSection) => Promise<void>;
}

export function SettingsBackupModal({
  settings,
  onClose,
  onUpdateSettings,
  onExport,
  onImport,
  onResetSection,
}: SettingsBackupModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState<ResetSection | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await onImport(file);
      setStatusMsg("Backup restored successfully!");
    } catch {
      setStatusMsg("Invalid backup JSON file.");
    }
    e.target.value = "";
  };

  const triggerReset = async (section: ResetSection) => {
    if (confirmReset !== section) {
      setConfirmReset(section);
      return;
    }
    await onResetSection(section);
    setConfirmReset(null);
    setStatusMsg("Section reset completed.");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/45 backdrop-blur-sm">
      <div className="glass-card w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 pb-safe shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-lg font-extrabold">Settings & Data Backup</h3>
            <p className="text-xs text-[#5C637A] dark:text-[#9AA3BF]">
              Auto-saved locally in IndexedDB + LocalStorage.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {statusMsg && (
          <div className="mb-4 px-4 py-2.5 rounded-2xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
            {statusMsg}
          </div>
        )}

        <div className="space-y-5">
          {/* Preferences */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#5C637A] dark:text-[#9AA3BF]">
              Personal Preferences
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Display Name</label>
                <input
                  type="text"
                  value={settings.userName}
                  onChange={(e) => onUpdateSettings({ userName: e.target.value })}
                  className="w-full rounded-2xl px-3.5 py-2 text-sm bg-white/75 dark:bg-white/10 border border-white/80 dark:border-white/10"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">
                  Default Sprint (mins)
                </label>
                <input
                  type="number"
                  min={10}
                  max={120}
                  value={settings.defaultSprintMinutes}
                  onChange={(e) =>
                    onUpdateSettings({
                      defaultSprintMinutes: Number(e.target.value) || 45,
                    })
                  }
                  className="w-full rounded-2xl px-3.5 py-2 text-sm bg-white/75 dark:bg-white/10 border border-white/80 dark:border-white/10"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() =>
                  onUpdateSettings({
                    theme: settings.theme === "light" ? "dark" : "light",
                  })
                }
                className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold bg-white/75 dark:bg-white/10 cursor-pointer"
              >
                {settings.theme === "light" ? (
                  <>
                    <Moon className="w-3.5 h-3.5" /> Switch to Dark Mode
                  </>
                ) : (
                  <>
                    <Sun className="w-3.5 h-3.5" /> Switch to Light Mode
                  </>
                )}
              </button>

              <button
                onClick={() =>
                  onUpdateSettings({ soundEnabled: !settings.soundEnabled })
                }
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold cursor-pointer ${
                  settings.soundEnabled
                    ? "bg-[#5B62F6] text-white"
                    : "bg-white/75 dark:bg-white/10"
                }`}
              >
                <Volume2 className="w-3.5 h-3.5" />
                Chime Sound: {settings.soundEnabled ? "On" : "Off"}
              </button>
            </div>
          </div>

          {/* API Keys & Live Context */}
          <div className="space-y-3 pt-2 border-t border-black/5 dark:border-white/10">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#5C637A] dark:text-[#9AA3BF]">
              AI &amp; Weather Keys (Optional Override)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="password"
                placeholder="Groq API Key (gsk_...)"
                value={settings.apiKeys?.groqKey ?? ""}
                onChange={(e) =>
                  onUpdateSettings({
                    apiKeys: { ...settings.apiKeys, groqKey: e.target.value },
                  })
                }
                className="rounded-xl px-3 py-2 text-xs bg-white/75 dark:bg-white/10"
              />
              <input
                type="password"
                placeholder="Gemini API Key"
                value={settings.apiKeys?.geminiKey ?? ""}
                onChange={(e) =>
                  onUpdateSettings({
                    apiKeys: { ...settings.apiKeys, geminiKey: e.target.value },
                  })
                }
                className="rounded-xl px-3 py-2 text-xs bg-white/75 dark:bg-white/10"
              />
              <input
                type="password"
                placeholder="OpenWeatherMap Key"
                value={settings.apiKeys?.weatherKey ?? ""}
                onChange={(e) =>
                  onUpdateSettings({
                    apiKeys: { ...settings.apiKeys, weatherKey: e.target.value },
                  })
                }
                className="rounded-xl px-3 py-2 text-xs bg-white/75 dark:bg-white/10"
              />
              <input
                type="text"
                placeholder="City (e.g. Patna)"
                value={settings.apiKeys?.city ?? "Patna"}
                onChange={(e) =>
                  onUpdateSettings({
                    apiKeys: { ...settings.apiKeys, city: e.target.value },
                  })
                }
                className="rounded-xl px-3 py-2 text-xs bg-white/75 dark:bg-white/10"
              />
            </div>
          </div>

          {/* JSON Backup & Restore */}
          <div className="space-y-3 pt-2 border-t border-black/5 dark:border-white/10">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#5C637A] dark:text-[#9AA3BF]">
              JSON Backup & Restore
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={onExport}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#5B62F6] text-white text-xs font-bold glow-indigo cursor-pointer"
              >
                <Download className="w-4 h-4" /> Export Full Backup (.json)
              </button>
              <button
                onClick={() => fileRef.current?.click()}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white/80 dark:bg-white/10 text-xs font-bold hover:bg-white dark:hover:bg-white/20 cursor-pointer"
              >
                <Upload className="w-4 h-4" /> Import Backup (.json)
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Safe Granular Resets */}
          <div className="space-y-2.5 pt-2 border-t border-black/5 dark:border-white/10">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-rose-500">
              Safe Section Reset (Click twice to confirm)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(
                [
                  { id: "today_status", label: "Reset Today's Statuses" },
                  { id: "default_schedule", label: "Restore Default 17 Blocks" },
                  { id: "reminders", label: "Restore Default Reminders" },
                  { id: "history", label: "Clear Analytics History" },
                  { id: "all", label: "Factory Reset All Data" },
                ] as { id: ResetSection; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => triggerReset(item.id)}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl text-xs font-bold transition cursor-pointer ${
                    confirmReset === item.id
                      ? "bg-rose-500 text-white"
                      : "bg-rose-500/10 text-rose-600 dark:text-rose-300 hover:bg-rose-500/20"
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {confirmReset === item.id ? "Click again to confirm" : item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
