import React from "react";

type Flake = {
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  kind: "dot" | "star";
};

const SNOWFLAKES: Flake[] = [
  { left: "4%", size: 3, duration: "6.5s", delay: "-1.2s", opacity: 0.55, kind: "dot" },
  { left: "11%", size: 8, duration: "8.2s", delay: "-4.5s", opacity: 0.4, kind: "star" },
  { left: "18%", size: 2.5, duration: "5.8s", delay: "-2.8s", opacity: 0.5, kind: "dot" },
  { left: "26%", size: 3.5, duration: "7.4s", delay: "-0.6s", opacity: 0.45, kind: "dot" },
  { left: "33%", size: 9, duration: "9.0s", delay: "-5.1s", opacity: 0.35, kind: "star" },
  { left: "41%", size: 2.5, duration: "6.2s", delay: "-3.4s", opacity: 0.5, kind: "dot" },
  { left: "49%", size: 3, duration: "7.8s", delay: "-1.9s", opacity: 0.45, kind: "dot" },
  { left: "57%", size: 8, duration: "8.6s", delay: "-6.0s", opacity: 0.38, kind: "star" },
  { left: "64%", size: 2.5, duration: "6.0s", delay: "-0.9s", opacity: 0.52, kind: "dot" },
  { left: "72%", size: 3.5, duration: "7.2s", delay: "-4.1s", opacity: 0.45, kind: "dot" },
  { left: "79%", size: 9, duration: "8.8s", delay: "-2.3s", opacity: 0.36, kind: "star" },
  { left: "86%", size: 2.5, duration: "6.4s", delay: "-5.5s", opacity: 0.5, kind: "dot" },
  { left: "93%", size: 3, duration: "7.5s", delay: "-1.5s", opacity: 0.48, kind: "dot" },
];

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

/**
 * Minimalist seasonal header decoration:
 * - Subtle crimson / gold / pine top hairline accent
 * - Soft ambient festive gradient wash & gentle snowfall
 * - Bottom row of color-changing Christmas-shaped lights (tree, star, bauble, gift)
 */
export function HeaderChristmasDecor() {
  const lightCount = 24;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Top 2px festive ribbon hairline */}
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-rose-600/85 via-amber-400/85 to-emerald-600/85 dark:from-rose-500/80 dark:via-amber-300/75 dark:to-emerald-500/80" />

      {/* Subtle seasonal ambient tint */}
      <div className="absolute inset-0 bg-gradient-to-r from-rose-500/[0.045] via-amber-400/[0.025] to-emerald-500/[0.045] dark:from-rose-500/[0.07] dark:via-amber-400/[0.03] dark:to-emerald-500/[0.07]" />

      {/* Gentle drifting snowflakes */}
      {SNOWFLAKES.map((flake, idx) =>
        flake.kind === "dot" ? (
          <span
            key={idx}
            className="xmas-snow-particle absolute -top-2 rounded-full bg-sky-400/70 dark:bg-white/80"
            style={
              {
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                "--flake-opacity": flake.opacity,
                animationDuration: flake.duration,
                animationDelay: flake.delay,
              } as React.CSSProperties
            }
          />
        ) : (
          <svg
            key={idx}
            viewBox="0 0 12 12"
            fill="none"
            className="xmas-snow-particle absolute -top-3 text-sky-400/75 dark:text-sky-200/75"
            style={
              {
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                "--flake-opacity": flake.opacity,
                animationDuration: flake.duration,
                animationDelay: flake.delay,
              } as React.CSSProperties
            }
          >
            <path
              d="M6 1v10M1 6h10M2.5 2.5l7 7M9.5 2.5l-7 7"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        )
      )}

      {/* Bottom edge row of non-hanging, color-changing Christmas-shaped lights */}
      <div className="absolute inset-x-0 bottom-[2px] flex items-center justify-between px-3 sm:px-5">
        {Array.from({ length: lightCount }).map((_, idx) => {
          const shape = SHAPE_SEQUENCE[idx % SHAPE_SEQUENCE.length];
          const delay = `${-((idx * 0.75) % 6.4).toFixed(2)}s`;
          const fallbackColor = FALLBACK_COLORS[idx % FALLBACK_COLORS.length];

          return (
            <span
              key={idx}
              className={`xmas-shape-light relative inline-flex items-center justify-center ${
                idx >= 12 ? "hidden md:inline-flex" : ""
              }`}
              style={{
                color: fallbackColor,
                animationDelay: delay,
              }}
            >
              {/* Soft glow behind the shaped light */}
              <span className="absolute h-2.5 w-2.5 rounded-full bg-current opacity-35 blur-[3px] dark:opacity-55" />
              <span className="relative">
                <ShapedLightSvg shape={shape} />
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
