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

/**
 * Minimalist seasonal header decoration:
 * - Subtle crimson / gold / pine top hairline accent
 * - Soft ambient festive gradient wash
 * - Gentle GPU-accelerated drifting snow particles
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
    </div>
  );
}
