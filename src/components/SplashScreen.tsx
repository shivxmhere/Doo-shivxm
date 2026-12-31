"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

function speakCuteGreeting(name: string) {
  if (typeof window === "undefined") return;
  try {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(`Hellooooo ${name}!`);
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) =>
          /female|samantha|zira|google.*english|aria|jenny/i.test(v.name)
        ) ?? voices[0];
      if (preferred) utter.voice = preferred;
      utter.pitch = 1.65;
      utter.rate = 1.02;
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
      const tVoice = setTimeout(() => speakCuteGreeting(userName), 480);
      return () => clearTimeout(tVoice);
    }
  }, [userName]);

  useEffect(() => {
    if (!ready) return;
    const t1 = setTimeout(() => setFading(true), 1750);
    const t2 = setTimeout(() => setVisible(false), 2100);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [ready]);

  if (!visible) return null;

  return (
    <div
      onClick={() => {
        speakCuteGreeting(userName);
        setFading(true);
        setTimeout(() => setVisible(false), 260);
      }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-[#2B246D] via-[#4338CA] to-[#312E81] text-white transition-opacity duration-300 cursor-pointer ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center gap-5 px-6 text-center">
        {/* Speech Bubble */}
        <div className="px-4 py-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-sm font-extrabold tracking-wide shadow-lg">
          &ldquo;Hellooooo {userName}! ⚡&rdquo;
        </div>

        {/* Jumping Mascot Logo */}
        <div className="w-28 h-28 rounded-3xl overflow-hidden shadow-2xl ring-4 ring-white/80 animate-mascot-jump">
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
            <span className="text-white">Doo </span>
            <span className="text-[#C7D2FE]">Shv</span>
            <span className="bg-gradient-to-br from-[#00E5FF] via-[#38BDF8] to-[#A5B4FC] bg-clip-text text-transparent font-black">
              X
            </span>
            <span className="text-[#C7D2FE]">m</span>
          </h1>
          <p className="text-xs font-extrabold tracking-[0.18em] uppercase text-indigo-200 mt-1.5">
            Fast-Switch Productivity • Gym • Trading
          </p>
        </div>
      </div>
    </div>
  );
}
