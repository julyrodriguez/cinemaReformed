import React from "react";

type LightShape = "tree" | "star" | "bauble" | "gift";

const SHAPE_SEQUENCE: LightShape[] = ["tree", "star", "bauble", "gift"];
const FALLBACK_COLORS = ["#ef4444", "#f59e0b", "#22c55e", "#38bdf8"];

function ShapedLightSvg({ shape }: { shape: LightShape }) {
  if (shape === "tree") {
    return (
      <svg viewBox="0 0 14 14" fill="none" className="h-[10px] w-[10px]">
        <path
          d="M7 1.2L10.3 5.5H8.5L11.2 9H8.9L11.8 12.2H2.2L5.1 9H2.8L5.5 5.5H3.7L7 1.2Z"
          fill="currentColor"
        />
        <rect x="6.1" y="12" width="1.8" height="1.5" rx="0.4" fill="currentColor" opacity="0.8" />
      </svg>
    );
  }

  if (shape === "star") {
    return (
      <svg viewBox="0 0 14 14" fill="none" className="h-[10px] w-[10px]">
        <path
          d="M7 1.2L8.65 4.85L12.6 5.25L9.65 7.9L10.45 11.8L7 9.8L3.55 11.8L4.35 7.9L1.4 5.25L5.35 4.85L7 1.2Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (shape === "bauble") {
    return (
      <svg viewBox="0 0 14 14" fill="none" className="h-[10px] w-[10px]">
        <rect x="5.5" y="1.4" width="3" height="1.6" rx="0.5" fill="currentColor" opacity="0.75" />
        <circle cx="7" cy="8" r="4.5" fill="currentColor" />
        <circle cx="5.6" cy="6.6" r="1.1" fill="#ffffff" opacity="0.55" />
      </svg>
    );
  }

  // gift
  return (
    <svg viewBox="0 0 14 14" fill="none" className="h-[10px] w-[10px]">
      <rect x="2.2" y="5.2" width="9.6" height="7.4" rx="1.2" fill="currentColor" />
      <rect x="1.6" y="3.8" width="10.8" height="2" rx="0.6" fill="currentColor" />
      <path d="M7 3.8V12.6M2.2 8.2H11.8" stroke="#ffffff" strokeWidth="1" opacity="0.55" />
      <path
        d="M7 3.8C6 2.1 4.2 1.8 4.4 3.2C4.6 3.8 6 3.8 7 3.8ZM7 3.8C8 2.1 9.8 1.8 9.6 3.2C9.4 3.8 8 3.8 7 3.8Z"
        fill="currentColor"
      />
    </svg>
  );
}

function CenterChristmasTree() {
  return (
    <svg
      viewBox="0 0 32 36"
      fill="none"
      className="h-9 w-8 drop-shadow-[0_1px_3px_rgba(0,0,0,0.18)] dark:drop-shadow-[0_1px_6px_rgba(34,197,94,0.22)]"
    >
      {/* Subtle golden glow behind star */}
      <circle cx="16" cy="5.2" r="4.5" fill="#FBBF24" opacity="0.22" />

      {/* Trunk */}
      <rect x="13.8" y="29" width="4.4" height="5" rx="1" fill="#92400E" />

      {/* Layered evergreen boughs */}
      <path d="M16 7.2L22.8 16H9.2L16 7.2Z" fill="#22C55E" />
      <path d="M16 12.6L25.2 22.8H6.8L16 12.6Z" fill="#16A34A" />
      <path d="M16 18.6L27.4 29.6H4.6L16 18.6Z" fill="#15803D" />

      {/* Subtle highlight garland curves */}
      <path
        d="M11.6 15.2Q16 17.4 20.4 15.2M9.2 21.8Q16 24.4 22.8 21.8M7.4 28Q16 30.8 24.6 28"
        stroke="#FDE68A"
        strokeWidth="0.9"
        strokeLinecap="round"
        opacity="0.55"
      />

      {/* Star on top */}
      <path
        d="M16 1.2L17.2 3.9L20.1 4.2L17.9 6.1L18.5 8.9L16 7.5L13.5 8.9L14.1 6.1L11.9 4.2L14.8 3.9L16 1.2Z"
        fill="#FBBF24"
      />

      {/* Tiny festive ornaments */}
      <circle cx="13.8" cy="14.4" r="1.25" fill="#EF4444" />
      <circle cx="18.6" cy="18.2" r="1.25" fill="#FACC15" />
      <circle cx="12.2" cy="20.6" r="1.25" fill="#38BDF8" />
      <circle cx="16.4" cy="24.2" r="1.3" fill="#EF4444" />
      <circle cx="20.8" cy="26.4" r="1.25" fill="#FACC15" />
      <circle cx="10.8" cy="26.8" r="1.25" fill="#F43F5E" />
    </svg>
  );
}

function LightRow({ count, offset }: { count: number; offset: number }) {
  return (
    <div className="flex flex-1 items-center justify-around">
      {Array.from({ length: count }).map((_, i) => {
        const idx = offset + i;
        const shape = SHAPE_SEQUENCE[idx % SHAPE_SEQUENCE.length];
        const delay = `${-((idx * 0.75) % 6.4).toFixed(2)}s`;
        const fallbackColor = FALLBACK_COLORS[idx % FALLBACK_COLORS.length];

        return (
          <span
            key={idx}
            className={`xmas-shape-light relative inline-flex items-center justify-center ${
              i >= 5 ? "hidden md:inline-flex" : ""
            }`}
            style={{
              color: fallbackColor,
              animationDelay: delay,
            }}
          >
            <span className="absolute h-2.5 w-2.5 rounded-full bg-current opacity-35 blur-[3px] dark:opacity-55" />
            <span className="relative">
              <ShapedLightSvg shape={shape} />
            </span>
          </span>
        );
      })}
    </div>
  );
}

/**
 * Seasonal header decoration:
 * - Subtle crimson / gold / pine top hairline accent & ambient tint
 * - Centered Christmas tree in the middle of the header
 * - Bottom row of color-changing Christmas-shaped lights on both sides, leaving a clean gap under the tree
 */
export function HeaderChristmasDecor() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Top 2px festive ribbon hairline */}
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-rose-600/85 via-amber-400/85 to-emerald-600/85 dark:from-rose-500/80 dark:via-amber-300/75 dark:to-emerald-500/80" />

      {/* Subtle seasonal ambient tint */}
      <div className="absolute inset-0 bg-gradient-to-r from-rose-500/[0.045] via-amber-400/[0.025] to-emerald-500/[0.045] dark:from-rose-500/[0.07] dark:via-amber-400/[0.03] dark:to-emerald-500/[0.07]" />

      {/* Centered Christmas tree */}
      <div className="absolute inset-y-0 left-1/2 flex -translate-x-1/2 items-center justify-center">
        <CenterChristmasTree />
      </div>

      {/* Bottom edge row of non-hanging, color-changing Christmas-shaped lights with gap in the middle */}
      <div className="absolute inset-x-0 bottom-[2px] flex items-center px-2 sm:px-4">
        <LightRow count={10} offset={0} />
        <div className="w-16 shrink-0 sm:w-24" />
        <LightRow count={10} offset={10} />
      </div>
    </div>
  );
}
