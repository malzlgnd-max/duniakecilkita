"use client";

import { useEffect, useMemo, useState } from "react";

/**
 * FlowerLoadingScreen
 * -----------------------------------------------------------------------
 * Full-screen "bunga sedang mekar" loading screen.
 *
 * SETUP:
 * 1. Put your 12 tulip images in /public/tulips/ named tulip-1.png ... tulip-12.png
 *    (or change TULIP_SRCS below to whatever paths/filenames you actually use).
 * 2. Drop this component anywhere, e.g. app/loading.tsx or as an overlay
 *    while you fetch data:
 *
 *      <FlowerLoadingScreen />
 *
 *    or control the progress yourself:
 *
 *      <FlowerLoadingScreen progress={progress} text="Sebentar, bunganya sedang mekar..." />
 *
 *    If you don't pass `progress`, it will auto-animate 0 -> 100 on its own
 *    (nice for a splash screen with no real async task to track).
 *
 * ANIMATION LAYERS:
 * - Each tulip flies in from a random direction on mount ("welcome" entrance).
 * - Each tulip spins on its own axis, forever.
 * - The whole cluster slowly orbits together.
 * - The glow orb behind the flowers breathes: big -> fade -> big -> fade.
 * -----------------------------------------------------------------------
 */

const TULIP_SRCS = Array.from(
  { length: 20 },
  (_, i) => `/assets/flowers/dauntulip-${(i % 12) + 1}.png`
);

// Small scattered "bokeh" dots in the background, like the screenshot.
const BOKEH_DOTS = [
  { top: "22%", left: "17%", size: 4, delay: "0s" },
  { top: "42%", left: "22%", size: 5, delay: "0.6s" },
  { top: "60%", left: "30%", size: 3, delay: "1.1s" },
  { top: "70%", left: "35%", size: 4, delay: "0.3s" },
  { top: "33%", left: "42%", size: 3, delay: "1.4s" },
  { top: "32%", left: "72%", size: 4, delay: "0.8s" },
  { top: "54%", left: "80%", size: 5, delay: "0.2s" },
  { top: "70%", left: "85%", size: 3, delay: "1.6s" },
  { top: "78%", left: "60%", size: 3, delay: "1s" },
  { top: "80%", left: "90%", size: 4, delay: "0.5s" },
];

// deterministic "random" (stable across renders, still looks random per petal)
const seeded = (i: number, amp: number, offset = 0) =>
  ((Math.sin((i + offset) * 12.9898) * 43758.5453) % 1) * amp;

interface FlowerLoadingScreenProps {
  /** 0-100. If omitted, the component auto-animates its own progress. */
  progress?: number;
  /** Loading caption shown under the flower. */
  text?: string;
  /** Optional: called once auto progress hits 100 (ignored if `progress` is controlled). */
  onComplete?: () => void;
  /** When true, the petals scatter away and the overlay fades out. */
  leaving?: boolean;
}

export default function FlowerLoadingScreen({
  progress,
  text = "Sebentar, bunganya sedang mekar...",
  onComplete,
  leaving = false,
}: FlowerLoadingScreenProps) {
  const isControlled = typeof progress === "number";
  const [autoProgress, setAutoProgress] = useState(0);

  useEffect(() => {
    if (isControlled) return;
    if (autoProgress >= 100) {
      onComplete?.();
      return;
    }
    const step = Math.random() * 4 + 2; // 2-6% per tick, feels organic
    const t = setTimeout(() => {
      setAutoProgress((p) => Math.min(100, p + step));
    }, 180);
    return () => clearTimeout(t);
  }, [autoProgress, isControlled, onComplete]);

  const displayProgress = Math.round(isControlled ? progress! : autoProgress);

  // Precompute each petal's resting position + its random entrance direction.
  const petals = useMemo(() => {
    return TULIP_SRCS.map((src, i) => {
      const angle = (i / TULIP_SRCS.length) * 2 * Math.PI;
      const radius = 26 + seeded(i, 8); // % of container, resting position
      const x = 50 + radius * Math.cos(angle);
      const y = 50 + radius * Math.sin(angle);
      const restRotate = seeded(i, 360, 1);
      const scale = 0.8 + Math.abs(seeded(i, 0.35, 2));

      // random entrance direction: comes flying in from anywhere around the circle
      const entryAngle = seeded(i, 360, 3) * (Math.PI / 180);
      const entryDist = 160 + Math.abs(seeded(i, 140, 4)); // px flown in from
      const ex = Math.cos(entryAngle) * entryDist;
      const ey = Math.sin(entryAngle) * entryDist;
      const entryRotate = seeded(i, 720, 5) - 360;
      const entryDelay = i * 70; // ms, staggered welcome
      const spinDuration = 5 + Math.abs(seeded(i, 5, 6)); // s, own-axis spin

      // scatter exit direction: fly outward from the center when leaving
      const scatterAngle = angle + seeded(i, 0.6, 7);
      const scatterDist = 220 + Math.abs(seeded(i, 180, 8)); // px flown away
      const sx = Math.cos(scatterAngle) * scatterDist;
      const sy = Math.sin(scatterAngle) * scatterDist;
      const scatterRotate = seeded(i, 540, 9);

      return {
        src,
        x,
        y,
        restRotate,
        scale,
        ex,
        ey,
        entryRotate,
        entryDelay,
        spinDuration,
        sx,
        sy,
        scatterRotate,
      };
    });
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at 50% 42%, #f6c6c8 0%, #fbdcdd 22%, #fce7e6 42%, #fdf1ee 65%, #fdf5f1 100%)",
        opacity: leaving ? 0 : 1,
        transition: "opacity 0.7s ease 0.15s",
        pointerEvents: leaving ? "none" : "auto",
      }}
    >
      <style>{`
        @keyframes petal-welcome {
          0% {
            opacity: 0;
            transform: translate(-50%, -50%) translate(var(--ex), var(--ey)) rotate(var(--er)) scale(0.15);
          }
          60% {
            opacity: 1;
          }
          100% {
            opacity: 1;
            transform: translate(-50%, -50%) translate(0, 0) rotate(var(--rr)) scale(var(--sc));
          }
        }
        @keyframes cluster-orbit {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes petal-scatter {
          0% {
            opacity: 1;
            transform: translate(-50%, -50%) translate(0, 0) rotate(var(--rr)) scale(var(--sc));
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%) translate(var(--sx), var(--sy)) rotate(var(--sr)) scale(0.4);
          }
        }
        @keyframes overlay-fade-out {
          to { opacity: 0; visibility: hidden; }
        }
        @keyframes petal-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes glow-breathe {
          0% { transform: scale(0.75); opacity: 0.55; }
          50% { transform: scale(1.35); opacity: 0.1; }
          100% { transform: scale(0.75); opacity: 0.55; }
        }
        @keyframes ring-pulse {
          0% { transform: scale(1); opacity: 0.6; }
          50% { transform: scale(1.4); opacity: 0; }
          100% { transform: scale(1); opacity: 0.6; }
        }
      `}</style>

      {/* scattered bokeh dots */}
      {BOKEH_DOTS.map((dot, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-rose-400/60 animate-pulse"
          style={{
            top: dot.top,
            left: dot.left,
            width: dot.size,
            height: dot.size,
            animationDelay: dot.delay,
            animationDuration: "2.4s",
          }}
        />
      ))}

      {/* center content */}
      <div className="relative flex flex-col items-center">
        {/* rotating tulip cluster */}
        <div className="relative h-52 w-52 sm:h-60 sm:w-60">
          {/* breathing glow: besar - fade - besar - fade */}
          <div
            className="absolute inset-0 rounded-full bg-rose-300/50 blur-2xl"
            style={{ animation: "glow-breathe 3.2s ease-in-out infinite" }}
          />
          <div className="absolute inset-2 rounded-full border border-rose-300/40" style={{ animation: "ring-pulse 2.8s ease-in-out infinite" }} />
          <div className="absolute inset-4 rounded-full border border-rose-300/30" style={{ animation: "ring-pulse 2.8s ease-in-out 0.6s infinite" }} />

          {/* whole cluster slow orbit */}
          <div
            className="absolute inset-0"
            style={{
              animation: leaving
                ? "none"
                : "cluster-orbit 14s linear infinite",
              opacity: leaving ? 0 : 1,
              transition: "opacity 0.4s ease",
            }}
          >
            {petals.map((p, i) => (
              <div
                key={i}
                className="absolute"
                style={
                  {
                    top: `${p.y}%`,
                    left: `${p.x}%`,
                    "--ex": `${p.ex}px`,
                    "--ey": `${p.ey}px`,
                    "--er": `${p.entryRotate}deg`,
                    "--rr": `${p.restRotate}deg`,
                    "--sc": p.scale,
                    "--sx": `${p.sx}px`,
                    "--sy": `${p.sy}px`,
                    "--sr": `${p.scatterRotate}deg`,
                    animation: leaving
                      ? `petal-scatter 0.8s cubic-bezier(0.55, 0, 0.7, 0.2) ${p.entryDelay * 0.1}ms both`
                      : `petal-welcome 0.9s cubic-bezier(0.22, 1, 0.36, 1) ${p.entryDelay}ms both`,
                  } as React.CSSProperties
                }
              >
                {/* bawa bunga (tanpa rotate sendiri, biar kayak kereta) */}
                <div>
                  <img
                    src={p.src}
                    alt=""
                    draggable={false}
                    className="h-7 w-7 sm:h-8 sm:w-8 select-none object-contain drop-shadow-sm"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* caption */}
        <p className="mt-6 text-sm text-rose-900/60 tracking-wide">{text}</p>

        {/* progress bar */}
        <div className="mt-3 h-1.5 w-40 overflow-hidden rounded-full bg-rose-200/70">
          <div
            className="h-full rounded-full bg-gradient-to-r from-rose-600 to-rose-400 transition-[width] duration-200 ease-out"
            style={{ width: `${displayProgress}%` }}
          />
        </div>
        <span className="mt-2 text-xs text-rose-900/50">{displayProgress}%</span>
      </div>
    </div>
  );
}
