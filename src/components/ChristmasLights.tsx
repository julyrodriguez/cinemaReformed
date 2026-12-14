import React, { useId } from "react";

type BulbSpec = {
  color: string;
  core: string;
  halo: string;
  channel: "a" | "b" | "c";
  delay: string;
};

const BULB_PALETTE: BulbSpec[] = [
  { color: "#EF4444", core: "#FECACA", halo: "#EF4444", channel: "a", delay: "0s" },
  { color: "#F59E0B", core: "#FEF3C7", halo: "#FBBF24", channel: "b", delay: "-0.7s" },
  { color: "#22C55E", core: "#BBF7D0", halo: "#22C55E", channel: "c", delay: "-1.3s" },
  { color: "#38BDF8", core: "#E0F2FE", halo: "#38BDF8", channel: "a", delay: "-1.1s" },
  { color: "#F43F5E", core: "#FFE4E6", halo: "#FB7185", channel: "b", delay: "-1.9s" },
  { color: "#FACC15", core: "#FEF9C3", halo: "#FDE047", channel: "c", delay: "-0.4s" },
  { color: "#10B981", core: "#A7F3D0", halo: "#34D399", channel: "a", delay: "-1.7s" },
  { color: "#60A5FA", core: "#DBEAFE", halo: "#60A5FA", channel: "b", delay: "-0.3s" },
];

type HeaderLightsProps = {
  segments?: number;
  className?: string;
};

/**
 * Horizontal string of twinkling Christmas tree lights draped along the top edge.
 * Uses repeating fixed-width SVG segments so bulbs never stretch on wide screens.
 */
export function HeaderChristmasLights({
  segments = 16,
  className = "",
}: HeaderLightsProps) {
  const uid = useId().replace(/:/g, "");

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 top-0 z-10 flex h-6 overflow-hidden select-none ${className}`}
    >
      {Array.from({ length: segments }).map((_, segIdx) => {
        const b0 = BULB_PALETTE[(segIdx * 4 + 0) % BULB_PALETTE.length];
        const b1 = BULB_PALETTE[(segIdx * 4 + 1) % BULB_PALETTE.length];
        const b2 = BULB_PALETTE[(segIdx * 4 + 2) % BULB_PALETTE.length];
        const b3 = BULB_PALETTE[(segIdx * 4 + 3) % BULB_PALETTE.length];

        const bulbs = [
          { x: 20, y: 6.5, rot: -10, spec: b0 },
          { x: 60, y: 9.5, rot: 5, spec: b1 },
          { x: 100, y: 9.5, rot: -6, spec: b2 },
          { x: 140, y: 6.5, rot: 9, spec: b3 },
        ];

        return (
          <svg
            key={segIdx}
            width="160"
            height="24"
            viewBox="0 0 160 24"
            fill="none"
            className="h-6 w-[160px] shrink-0 overflow-visible"
          >
            <defs>
              {bulbs.map((b, i) => (
                <radialGradient
                  key={i}
                  id={`hg-${uid}-${segIdx}-${i}`}
                  cx="50%"
                  cy="50%"
                  r="50%"
                >
                  <stop offset="0%" stopColor={b.spec.halo} stopOpacity="0.85" />
                  <stop offset="55%" stopColor={b.spec.halo} stopOpacity="0.28" />
                  <stop offset="100%" stopColor={b.spec.halo} stopOpacity="0" />
                </radialGradient>
              ))}
            </defs>

            {/* Scalloped dark pine wire */}
            <path
              d="M 0 1.5 Q 80 14 160 1.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              className="text-emerald-800/75 dark:text-emerald-600/80"
            />

            {/* Subtle pine garland accent sprigs */}
            <path
              d="M 38 7 l -3 3 M 41 7.5 l 2.5 3 M 80 8.5 l -2.5 3 M 82 8.5 l 2.5 3 M 120 7.5 l -3 3 M 122 7 l 2.5 3"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
              className="text-emerald-700/55 dark:text-emerald-500/55"
            />

            {/* Hanging Christmas bulbs */}
            {bulbs.map((b, i) => (
              <g key={i} transform={`translate(${b.x}, ${b.y}) rotate(${b.rot})`}>
                {/* Glowing halo (compositor-only opacity + scale) */}
                <circle
                  cx="0"
                  cy="6.5"
                  r="8.5"
                  fill={`url(#hg-${uid}-${segIdx}-${i})`}
                  className={`xmas-halo xmas-halo-${b.spec.channel}`}
                  style={{ animationDelay: b.spec.delay }}
                />

                {/* Socket cap */}
                <rect
                  x="-1.8"
                  y="-0.8"
                  width="3.6"
                  height="2.8"
                  rx="0.8"
                  className="fill-emerald-900 dark:fill-zinc-600"
                />

                {/* Unlit glass base so bulbs stay visible when dimmed */}
                <path
                  d="M -2.2 2 C -3.4 4.4 -2.8 9.2 0 10.6 C 2.8 9.2 3.4 4.4 2.2 2 Z"
                  fill={b.spec.color}
                  opacity="0.26"
                />

                {/* Lit bulb body */}
                <g
                  className={`xmas-bulb xmas-bulb-${b.spec.channel}`}
                  style={{ animationDelay: b.spec.delay }}
                >
                  <path
                    d="M -2.2 2 C -3.4 4.4 -2.8 9.2 0 10.6 C 2.8 9.2 3.4 4.4 2.2 2 Z"
                    fill={b.spec.color}
                  />
                  {/* Inner warm filament highlight */}
                  <ellipse
                    cx="-0.5"
                    cy="5.4"
                    rx="0.85"
                    ry="2"
                    fill={b.spec.core}
                    opacity="0.85"
                  />
                </g>
              </g>
            ))}
          </svg>
        );
      })}
    </div>
  );
}

type SidebarLightsProps = {
  segments?: number;
  className?: string;
};

/**
 * Vertical string of twinkling Christmas tree lights draped along the right edge
 * of the sidebar menu. Works seamlessly whether the sidebar is collapsed or expanded.
 */
export function SidebarChristmasLights({
  segments = 9,
  className = "",
}: SidebarLightsProps) {
  const uid = useId().replace(/:/g, "");

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 right-0 z-20 flex w-6 flex-col overflow-hidden select-none ${className}`}
    >
      {Array.from({ length: segments }).map((_, segIdx) => {
        const b0 = BULB_PALETTE[(segIdx * 4 + 1) % BULB_PALETTE.length];
        const b1 = BULB_PALETTE[(segIdx * 4 + 2) % BULB_PALETTE.length];
        const b2 = BULB_PALETTE[(segIdx * 4 + 3) % BULB_PALETTE.length];
        const b3 = BULB_PALETTE[(segIdx * 4 + 0) % BULB_PALETTE.length];

        const bulbs = [
          { x: 18, y: 20, rot: 72, spec: b0 },
          { x: 15, y: 58, rot: 108, spec: b1 },
          { x: 15, y: 96, rot: 76, spec: b2 },
          { x: 18, y: 134, rot: 102, spec: b3 },
        ];

        return (
          <svg
            key={segIdx}
            width="24"
            height="152"
            viewBox="0 0 24 152"
            fill="none"
            className="h-[152px] w-6 shrink-0 overflow-visible"
          >
            <defs>
              {bulbs.map((b, i) => (
                <radialGradient
                  key={i}
                  id={`sg-${uid}-${segIdx}-${i}`}
                  cx="50%"
                  cy="50%"
                  r="50%"
                >
                  <stop offset="0%" stopColor={b.spec.halo} stopOpacity="0.85" />
                  <stop offset="55%" stopColor={b.spec.halo} stopOpacity="0.28" />
                  <stop offset="100%" stopColor={b.spec.halo} stopOpacity="0" />
                </radialGradient>
              ))}
            </defs>

            {/* Vertical scalloped cord along the right edge */}
            <path
              d="M 22.5 0 Q 11 76 22.5 152"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              className="text-emerald-800/70 dark:text-emerald-600/75"
            />

            {/* Hanging vertical Christmas bulbs */}
            {bulbs.map((b, i) => (
              <g key={i} transform={`translate(${b.x}, ${b.y}) rotate(${b.rot})`}>
                <circle
                  cx="0"
                  cy="6"
                  r="7.8"
                  fill={`url(#sg-${uid}-${segIdx}-${i})`}
                  className={`xmas-halo xmas-halo-${b.spec.channel}`}
                  style={{ animationDelay: b.spec.delay }}
                />

                <rect
                  x="-1.6"
                  y="-0.8"
                  width="3.2"
                  height="2.5"
                  rx="0.7"
                  className="fill-emerald-900 dark:fill-zinc-600"
                />

                <path
                  d="M -2 1.8 C -3.1 4 -2.5 8.4 0 9.6 C 2.5 8.4 3.1 4 2 1.8 Z"
                  fill={b.spec.color}
                  opacity="0.26"
                />

                <g
                  className={`xmas-bulb xmas-bulb-${b.spec.channel}`}
                  style={{ animationDelay: b.spec.delay }}
                >
                  <path
                    d="M -2 1.8 C -3.1 4 -2.5 8.4 0 9.6 C 2.5 8.4 3.1 4 2 1.8 Z"
                    fill={b.spec.color}
                  />
                  <ellipse
                    cx="-0.4"
                    cy="4.9"
                    rx="0.75"
                    ry="1.8"
                    fill={b.spec.core}
                    opacity="0.85"
                  />
                </g>
              </g>
            ))}
          </svg>
        );
      })}
    </div>
  );
}

/**
 * Small festive Christmas tree + star icon for the header route breadcrumb.
 */
export function ChristmasTreeBadge({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 18 18"
      fill="none"
      className={`shrink-0 ${className}`}
    >
      {/* Tree trunk */}
      <rect x="7.8" y="13.8" width="2.4" height="2.6" rx="0.5" fill="#92400E" />
      {/* Tree foliage layers */}
      <path d="M9 2.8 L13.2 8.2 H4.8 L9 2.8 Z" fill="#16A34A" />
      <path d="M9 5.8 L14.4 11.4 H3.6 L9 5.8 Z" fill="#15803D" />
      <path d="M9 8.6 L15.2 14.2 H2.8 L9 8.6 Z" fill="#166534" />
      {/* Top star */}
      <circle cx="9" cy="2.3" r="1.4" fill="#FACC15" />
      {/* Mini twinkling ornaments */}
      <circle
        cx="7.5"
        cy="8.5"
        r="0.95"
        fill="#EF4444"
        className="xmas-bulb xmas-bulb-a"
      />
      <circle
        cx="10.8"
        cy="10.2"
        r="0.95"
        fill="#FACC15"
        className="xmas-bulb xmas-bulb-b"
        style={{ animationDelay: "-0.6s" }}
      />
      <circle
        cx="8.2"
        cy="12.4"
        r="0.95"
        fill="#38BDF8"
        className="xmas-bulb xmas-bulb-c"
        style={{ animationDelay: "-1.2s" }}
      />
    </svg>
  );
}
