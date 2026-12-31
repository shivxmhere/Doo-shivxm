"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export function SplashScreen({ ready }: { ready: boolean }) {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const t1 = setTimeout(() => setFading(true), 420);
    const t2 = setTimeout(() => setVisible(false), 720);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [ready]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#E7ECF6] dark:bg-[#0F1324] transition-opacity duration-300 ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center gap-4 animate-pulse">
        <div className="w-24 h-24 rounded-3xl overflow-hidden shadow-2xl ring-4 ring-white/90 dark:ring-white/15">
          <Image
            src="/logo-mark.png"
            alt="Doo ShvXm"
            width={96}
            height={96}
            priority
          />
        </div>
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight">
            <span className="text-[#4B46A8] dark:text-[#9D99FF]">Doo </span>
            <span className="text-[#5B62F6] dark:text-[#7C82FF]">Shv</span>
            <span className="text-[#00C4F0]">X</span>
            <span className="text-[#5B62F6] dark:text-[#7C82FF]">m</span>
          </h1>
          <p className="text-xs font-bold tracking-[0.16em] uppercase text-[#5C637A] dark:text-[#9AA3BF] mt-1">
            Fast-Switch Productivity • Gym • Trading
          </p>
        </div>
      </div>
    </div>
  );
}
