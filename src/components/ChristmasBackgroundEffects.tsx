import React, { useEffect, useRef } from "react";

interface Sparkle {
  x: number;
  y: number;
  r: number;
  life: number;
  vx: number;
  vy: number;
}

/**
 * Efectos navideños de fondo para Cinemark Workspace:
 * 1. Papá Noel con trineo y 3 renos volando de fondo (detrás del contenido) cada 20s con estela dorada.
 * 2. Reno curioso en el costado inferior derecho que entra trotando, mira a la pantalla y se va cada 20s.
 * Respeta `prefers-reduced-motion: reduce` y nunca bloquea clics (`pointer-events: none`).
 */
export function ChristmasBackgroundEffects() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sleighRef = useRef<SVGSVGElement | null>(null);
  const reindeerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    const sleigh = sleighRef.current;
    const reindeer = reindeerRef.current;
    if (!canvas || !sleigh || !reindeer) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cancelled = false;
    let rafId: number | null = null;
    let sleighTimer: ReturnType<typeof setTimeout> | null = null;
    const reindeerTimers: ReturnType<typeof setTimeout>[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // ─── 1. Papá Noel con trineo y estela dorada (cada 20s) ───
    const sparkles: Sparkle[] = [];
    let sleighActive = false;
    let sleighX = -340;
    let sleighBaseY = 64;
    let sleighT = 0;

    const startLoop = () => {
      if (rafId !== null || cancelled) return;
      rafId = requestAnimationFrame(tick);
    };

    const launchSleigh = () => {
      if (cancelled) return;
      if (document.hidden) {
        scheduleNextSleigh(6000);
        return;
      }
      sleighActive = true;
      sleighX = -340;
      sleighBaseY = 56 + Math.random() * Math.min(140, window.innerHeight * 0.22);
      sleighT = 0;
      const isDark = document.documentElement.classList.contains("dark");
      sleigh.style.opacity = isDark ? "0.36" : "0.26";
      startLoop();
    };

    const scheduleNextSleigh = (delayMs: number) => {
      if (sleighTimer) clearTimeout(sleighTimer);
      sleighTimer = setTimeout(launchSleigh, delayMs);
    };

    scheduleNextSleigh(2200);

    const tick = () => {
      rafId = null;
      if (cancelled) return;
      if (document.hidden) {
        if (sleighActive || sparkles.length > 0) {
          rafId = requestAnimationFrame(tick);
        }
        return;
      }

      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      if (sleighActive) {
        sleighX += 2.35;
        sleighT += 0.045;
        const bobY = Math.sin(sleighT) * 10;
        const tilt = Math.cos(sleighT) * 2.2;
        sleigh.style.transform = `translate3d(${sleighX + 340}px, ${sleighBaseY - 46 + bobY}px, 0) rotate(${tilt}deg)`;

        // Estela de polvo de estrellas dorado
        if (Math.random() < 0.55) {
          sparkles.push({
            x: sleighX + 26 + Math.random() * 18,
            y: sleighBaseY + 56 + bobY + (Math.random() - 0.5) * 16,
            r: 1.2 + Math.random() * 2.2,
            life: 1,
            vx: -0.6 - Math.random() * 0.8,
            vy: (Math.random() - 0.5) * 0.5,
          });
        }

        if (sleighX > W + 60) {
          sleighActive = false;
          sleigh.style.opacity = "0";
          scheduleNextSleigh(20000);
        }
      }

      for (let i = sparkles.length - 1; i >= 0; i--) {
        const sp = sparkles[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= 0.022;
        if (sp.life <= 0) {
          sparkles.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r * sp.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(251, 191, 36, ${sp.life * 0.45})`;
        ctx.fill();
      }

      // Solo mantener el loop activo mientras Papá Noel o sus chispas estén en pantalla
      if (sleighActive || sparkles.length > 0) {
        rafId = requestAnimationFrame(tick);
      }
    };

    // ─── 2. Reno curioso en el costado inferior derecho (cada 20s) ───
    const runReindeerCycle = () => {
      if (cancelled) return;
      if (document.hidden) {
        reindeerTimers.push(setTimeout(runReindeerCycle, 6000));
        return;
      }

      // 1. Entra trotando desde el costado derecho
      reindeer.className = "xmas-reindeer-stage";
      void reindeer.offsetWidth;
      reindeer.className = "xmas-reindeer-stage is-in trotting";

      // 2. Se frena y gira la cabeza mirando a la pantalla
      reindeerTimers.push(
        setTimeout(() => {
          if (cancelled) return;
          reindeer.className = "xmas-reindeer-stage is-in looking";
        }, 1250)
      );

      // 3. Después de mirar curioso 4.2s, se da vuelta y sale corriendo
      reindeerTimers.push(
        setTimeout(() => {
          if (cancelled) return;
          reindeer.className = "xmas-reindeer-stage is-leaving leaving-flip";
        }, 5450)
      );

      // 4. Reset y próxima aparición en 20s
      reindeerTimers.push(
        setTimeout(() => {
          if (cancelled) return;
          reindeer.className = "xmas-reindeer-stage";
          reindeerTimers.push(setTimeout(runReindeerCycle, 20000));
        }, 6600)
      );
    };

    reindeerTimers.push(setTimeout(runReindeerCycle, 5500));

    return () => {
      cancelled = true;
      window.removeEventListener("resize", resize);
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (sleighTimer) clearTimeout(sleighTimer);
      for (const t of reindeerTimers) clearTimeout(t);
    };
  }, []);

  return (
    <>
      {/* Capa de fondo: Papá Noel con trineo y renos + chispas doradas */}
      <div className="xmas-bg-layer" aria-hidden="true">
        <canvas ref={canvasRef} className="xmas-sparkle-canvas" />
        <svg
          ref={sleighRef}
          className="xmas-sleigh"
          viewBox="0 0 360 110"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Riendas doradas */}
          <path
            d="M118 54 Q165 64 205 58 M118 54 Q205 56 262 56 M118 54 Q230 50 318 54"
            stroke="#f59e0b"
            strokeWidth="1.6"
            strokeDasharray="3 2"
            opacity="0.85"
          />
          {/* Trineo */}
          <path
            d="M22 86 C16 86 12 80 18 74 M18 86 L124 86 C134 86 140 78 134 72"
            stroke="#f59e0b"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M36 86 L42 74 M102 86 L98 74"
            stroke="#f59e0b"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M26 48 C28 66 36 76 52 76 L106 76 C120 76 128 64 130 50 C120 54 110 56 96 56 L58 56 C44 56 36 44 26 48 Z"
            fill="#dc2626"
            stroke="#991b1b"
            strokeWidth="1.5"
          />
          <path
            d="M28 52 C40 50 48 58 60 58 L98 58 C112 58 122 55 129 52"
            stroke="#fbbf24"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Bolsa de regalos */}
          <ellipse cx="48" cy="48" rx="14" ry="12" fill="#92400e" />
          <rect
            x="42"
            y="34"
            width="9"
            height="9"
            rx="1.5"
            fill="#16a34a"
            transform="rotate(-12 42 34)"
          />
          <rect
            x="52"
            y="36"
            width="8"
            height="8"
            rx="1.5"
            fill="#38bdf8"
            transform="rotate(14 52 36)"
          />
          {/* Papá Noel */}
          <ellipse cx="82" cy="47" rx="12" ry="11" fill="#dc2626" />
          <circle cx="84" cy="32" r="7.5" fill="#fed7aa" />
          {/* Barba */}
          <path
            d="M78 34 C79 42 89 43 92 35 C89 37 82 37 78 34 Z"
            fill="#ffffff"
          />
          {/* Gorro */}
          <path d="M76 28 C78 18 90 18 92 27 Z" fill="#dc2626" />
          <path
            d="M76 26 Q68 23 66 29"
            stroke="#dc2626"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="65" cy="30" r="3" fill="#ffffff" />
          <rect x="75" y="26" width="18" height="3.8" rx="2" fill="#ffffff" />
          {/* Brazo saludando */}
          <path
            d="M92 44 L106 36"
            stroke="#dc2626"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="107" cy="35" r="3" fill="#ffffff" />

          {/* Reno 1 (trasero) */}
          <g transform="translate(175, 42)">
            <ellipse cx="22" cy="20" rx="14" ry="7.5" fill="#92400e" />
            <path d="M32 16 L38 6 L44 8 L40 16 Z" fill="#92400e" />
            <ellipse cx="43" cy="8" rx="5.5" ry="3.8" fill="#92400e" />
            <path
              d="M40 4 L38 -4 M40 -1 L44 -5 M42 4 L44 -3"
              stroke="#78350f"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M12 26 L6 38 M17 26 L16 39 M28 25 L33 38 M32 24 L40 35"
              stroke="#78350f"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M8 18 L4 14"
              stroke="#92400e"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>

          {/* Reno 2 (medio) */}
          <g transform="translate(232, 37)">
            <ellipse cx="22" cy="20" rx="14" ry="7.5" fill="#a16207" />
            <path d="M32 16 L38 6 L44 8 L40 16 Z" fill="#a16207" />
            <ellipse cx="43" cy="8" rx="5.5" ry="3.8" fill="#a16207" />
            <path
              d="M40 4 L38 -4 M40 -1 L44 -5 M42 4 L44 -3"
              stroke="#78350f"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M12 26 L8 39 M17 26 L21 38 M28 25 L29 39 M32 24 L41 34"
              stroke="#78350f"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M8 18 L4 14"
              stroke="#a16207"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>

          {/* Reno 3 (Rodolfo al frente con nariz roja brillante) */}
          <g transform="translate(290, 32)">
            <ellipse cx="22" cy="20" rx="14.5" ry="7.8" fill="#92400e" />
            <path d="M32 16 L39 5 L45 8 L40 16 Z" fill="#92400e" />
            <ellipse cx="44" cy="8" rx="5.8" ry="4" fill="#92400e" />
            <path
              d="M41 4 L39 -5 M41 -2 L45 -6 M43 4 L46 -3"
              stroke="#78350f"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <path
              d="M12 26 L5 37 M17 26 L18 39 M28 25 L34 38 M32 24 L42 33"
              stroke="#78350f"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M8 18 L4 14"
              stroke="#92400e"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Nariz roja de Rodolfo */}
            <circle cx="50" cy="8.5" r="3.4" fill="#ef4444" />
            <circle cx="50" cy="8.5" r="6.5" fill="#ef4444" opacity="0.32" />
          </g>
        </svg>
      </div>

      {/* Reno curioso en el costado inferior derecho */}
      <div
        ref={reindeerRef}
        className="xmas-reindeer-stage"
        aria-hidden="true"
      >
        <svg
          className="xmas-reindeer-svg"
          viewBox="0 0 110 110"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Sombra en el piso */}
          <ellipse cx="56" cy="98" rx="26" ry="5" fill="rgba(15,23,42,0.16)" />
          {/* Patitas */}
          <path
            d="M44 74 L40 94 M52 75 L50 95 M68 75 L70 95 M75 73 L79 93"
            stroke="#78350f"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="40" cy="95" r="2.6" fill="#451a03" />
          <circle cx="50" cy="96" r="2.6" fill="#451a03" />
          <circle cx="70" cy="96" r="2.6" fill="#451a03" />
          <circle cx="79" cy="94" r="2.6" fill="#451a03" />
          {/* Colita */}
          <ellipse cx="83" cy="60" rx="5.5" ry="4" fill="#fef3c7" />
          {/* Cuerpo */}
          <ellipse cx="60" cy="64" rx="23" ry="15" fill="#a16207" />
          <ellipse cx="58" cy="68" rx="14" ry="8" fill="#ca8a04" opacity="0.55" />
          {/* Cuello + Bufanda navideña */}
          <path d="M40 58 L37 40 L51 42 L53 60 Z" fill="#a16207" />
          <rect x="35" y="51" width="20" height="7" rx="3.5" fill="#dc2626" />
          <path d="M46 56 L52 67 L45 68 L41 58 Z" fill="#dc2626" />
          <path
            d="M38 54.5 L52 54.5"
            stroke="#fbbf24"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />

          {/* Cabeza de perfil (corriendo hacia la izquierda) */}
          <g className="xmas-reindeer-head-side">
            <path
              d="M43 26 L46 10 M46 16 L53 12 M44 20 L39 14"
              stroke="#78350f"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d="M38 27 L34 12 M36 18 L29 15"
              stroke="#78350f"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <ellipse
              cx="49"
              cy="31"
              rx="5.5"
              ry="3"
              fill="#92400e"
              transform="rotate(-18 49 31)"
            />
            <ellipse cx="38" cy="35" rx="13" ry="10.5" fill="#b45309" />
            <ellipse cx="26" cy="38" rx="8" ry="6" fill="#d97706" />
            <circle cx="34" cy="32" r="2.2" fill="#0f172a" />
            <circle cx="33.3" cy="31.3" r="0.7" fill="#ffffff" />
            <circle cx="19" cy="37" r="4" fill="#ef4444" />
            <circle cx="19" cy="37" r="7" fill="#ef4444" opacity="0.28" />
          </g>

          {/* Cabeza de frente (mirando a la pantalla curioso) */}
          <g className="xmas-reindeer-head-front">
            <path
              d="M36 24 L29 8 M31 15 L23 13 M34 18 L37 11"
              stroke="#78350f"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d="M50 24 L57 8 M55 15 L63 13 M52 18 L49 11"
              stroke="#78350f"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <ellipse
              cx="28"
              cy="30"
              rx="6.5"
              ry="3.4"
              fill="#92400e"
              transform="rotate(-22 28 30)"
            />
            <ellipse
              cx="58"
              cy="30"
              rx="6.5"
              ry="3.4"
              fill="#92400e"
              transform="rotate(22 58 30)"
            />
            <ellipse cx="43" cy="35" rx="15" ry="13.5" fill="#b45309" />
            <ellipse cx="43" cy="41" rx="10.5" ry="7.5" fill="#fde68a" />
            {/* Ojitos mirando al frente con parpadeo */}
            <g className="xmas-eye-lid">
              <circle cx="37" cy="32.5" r="2.8" fill="#0f172a" />
              <circle cx="36.2" cy="31.5" r="0.95" fill="#ffffff" />
              <circle cx="49" cy="32.5" r="2.8" fill="#0f172a" />
              <circle cx="48.2" cy="31.5" r="0.95" fill="#ffffff" />
            </g>
            <path
              d="M40 43.5 Q43 46 46 43.5"
              stroke="#78350f"
              strokeWidth="1.5"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="43" cy="38.5" r="4.3" fill="#ef4444" />
            <circle cx="43" cy="38.5" r="8" fill="#ef4444" opacity="0.28" />
            <circle cx="41.6" cy="37.2" r="1.2" fill="#fca5a5" />
          </g>
        </svg>
      </div>
    </>
  );
}
