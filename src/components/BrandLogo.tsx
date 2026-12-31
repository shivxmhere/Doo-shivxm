"use client";

import Image from "next/image";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showMotto?: boolean;
  onClick?: () => void;
}

export function BrandLogo({
  size = "md",
  showMotto = false,
  onClick,
}: BrandLogoProps) {
  const iconSize = size === "sm" ? 32 : size === "lg" ? 64 : 42;
  const textSize =
    size === "sm" ? "text-base sm:text-lg" : size === "lg" ? "text-3xl" : "text-xl";

  return (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") onClick();
            }
          : undefined
      }
      className={`flex items-center gap-2 sm:gap-3 select-none min-w-0 ${
        onClick ? "cursor-pointer hover:opacity-90 transition" : ""
      }`}
    >
      <div
        className="relative shrink-0 rounded-xl sm:rounded-2xl overflow-hidden shadow-md ring-2 ring-[#4B43B8]/30 dark:ring-white/20"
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
      <div className="flex flex-col leading-tight min-w-0">
        <span className={`font-extrabold tracking-tight truncate ${textSize}`}>
          <span className="text-[#362F8F] dark:text-[#A5A1FF]">Doo </span>
          <span className="text-[#4E46E5] dark:text-[#8489FF]">Shv</span>
          <span className="bg-gradient-to-br from-[#00E1FF] via-[#00B4FF] to-[#5B46F6] bg-clip-text text-transparent font-black">
            X
          </span>
          <span className="text-[#4E46E5] dark:text-[#8489FF]">m</span>
        </span>
        {showMotto && (
          <span className="text-[10px] font-extrabold tracking-[0.12em] uppercase text-[#3F3A6E] dark:text-[#A5B4FC] mt-0.5 truncate">
            Fast-Switch Productivity • Gym • Trading
          </span>
        )}
      </div>
    </div>
  );
}
