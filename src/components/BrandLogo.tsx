"use client";

import Image from "next/image";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showMotto?: boolean;
}

export function BrandLogo({ size = "md", showMotto = false }: BrandLogoProps) {
  const iconSize = size === "sm" ? 34 : size === "lg" ? 64 : 42;
  const textSize =
    size === "sm" ? "text-lg" : size === "lg" ? "text-3xl" : "text-xl";

  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className="relative shrink-0 rounded-2xl overflow-hidden shadow-md ring-2 ring-white/80 dark:ring-white/15"
        style={{ width: iconSize, height: iconSize }}
      >
        <Image
          src="/logo-mark.png"
          alt="Doo ShvXm Logo"
          width={iconSize}
          height={iconSize}
          className="object-cover"
          priority
        />
      </div>
      <div className="flex flex-col leading-tight">
        <span className={`font-extrabold tracking-tight ${textSize}`}>
          <span className="text-[#4B46A8] dark:text-[#9D99FF]">Doo </span>
          <span className="text-[#5B62F6] dark:text-[#7C82FF]">Shv</span>
          <span className="text-[#00C4F0]">X</span>
          <span className="text-[#5B62F6] dark:text-[#7C82FF]">m</span>
        </span>
        {showMotto && (
          <span className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#5C637A] dark:text-[#9AA3BF] mt-0.5">
            Fast-Switch Productivity • Gym • Trading
          </span>
        )}
      </div>
    </div>
  );
}
