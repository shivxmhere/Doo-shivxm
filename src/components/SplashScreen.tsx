"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

function playSparkleChime() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.3);
    });
  } catch {
    // ignore
  }
}

function speakCleanGreeting(name: string) {
  if (typeof window === "undefined") return;
  playSparkleChime();
  try {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(`Hello ${name}!`);
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) =>
          /aria|jenny|samantha|google uk english female|google us english|natural/i.test(
            v.name
          )
        ) ?? voices[0];
      if (preferred) utter.voice = preferred;
      utter.pitch = 1.22;
      utter.rate = 0.96;
      utter.volume = 0.95;
      window.speechSynthesis.speak(utter);
    }
  } catch {
    // Ignore speech synthesis restrictions
  }
}

export function SplashScreen({
  ready,
  userName = "Shivam",
}: {
  ready: boolean;
  userName?: string;
}) {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const spokeRef = useRef(false);

  useEffect(() => {
    if (!spokeRef.current) {
      spokeRef.current = true;
      const tVoice = setTimeout(() => speakCleanGreeting(userName), 750);
      return () => clearTimeout(tVoice);
    }
  }, [userName]);

  useEffect(() => {
    if (!ready) return;
    const t1 = setTimeout(() => setFading(true), 2450);
    const t2 = setTimeout(() => setVisible(false), 2800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [ready]);

  if (!visible) return null;

  return (
    <div
      onClick={() => {
        speakCleanGreeting(userName);
        setFading(true);
        setTimeout(() => setVisible(false), 260);
      }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#F4F6FD] via-[#ECEFFC] to-[#DFE6FA] text-[#171433] transition-opacity duration-300 cursor-pointer overflow-hidden ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Top Selfie-Camera Speech Bubble (Panel 3) */}
      <div className="absolute top-12 sm:top-16 right-4 sm:right-auto sm:translate-x-28 z-20 animate-bubble-pop pointer-events-none">
        <div className="px-4 py-2 rounded-full bg-white shadow-xl border-2 border-[#7C3AED]/40 text-xs sm:text-sm font-extrabold text-[#4338CA]">
          HELLOOOO {userName.toUpperCase()}! 😍👋✨
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 px-6 text-center">
        {/* Jumping Mascot Logo (Panels 1 -> 2 -> 3 -> 4) */}
        <div className="w-28 h-28 rounded-3xl overflow-hidden shadow-2xl ring-4 ring-[#6366F1]/40 bg-white animate-mascot-jump">
          <Image
            src="/logo-mark.png"
            alt="Doo ShvXm"
            width={112}
            height={112}
            priority
          />
        </div>

        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">
            <span className="text-[#362F8F]">Doo </span>
            <span className="text-[#4E46E5]">Shv</span>
            <span className="bg-gradient-to-br from-[#00E1FF] via-[#00B4FF] to-[#5B46F6] bg-clip-text text-transparent font-black">
              X
            </span>
            <span className="text-[#4E46E5]">m</span>
          </h1>
          <p className="text-[11px] font-extrabold tracking-[0.16em] uppercase text-[#433E68] mt-1">
            Fast-Switch Productivity • Gym • Trading
          </p>
        </div>
      </div>
    </div>
  );
}
