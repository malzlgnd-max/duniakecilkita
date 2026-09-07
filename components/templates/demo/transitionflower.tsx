"use client";

import { useMemo } from "react";

/**
 * TransitionFlower
 * -----------------------------------------------------------------------
 * Transisi bunga: bunga muncul dari BOTTOM lalu naik ke atas, per tahap
 * (1/3 -> 2/3 -> 3/3). Yang muncul kemudian numpuk di BELAKANG (z-index
 * lebih kecil). Untuk "out", bunga turun kembali ke bawah.
 *
 * SUMBER: semua file di /assets/flowers KECUALI dauntulip, azure, buket
 * (hanya mawarputih, mawarmerah, matahariputih). Pilihan bunga diacak.
 * -----------------------------------------------------------------------
 */

const FLOWER_SRCS = ["mawarputih", "mawarmerah", "matahariputih"].flatMap(
  (prefix) =>
    Array.from(
      { length: 6 },
      (_, i) => `/assets/flowers/${prefix}-${i + 1}.png`
    )
);

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface TransitionFlowerProps {
  /** Saat true, bunga turun ke bawah (out). */
  leaving?: boolean;
  /** Judul yang tampil di tengah depan (opsional). */
  text?: string;
  /** Sub-judul kecil di bawah judul (opsional). */
  subtext?: string;
}

interface Flower {
  src: string;
  left: number;
  top: number;
  size: number;
  rot: number;
  opacity: number;
  stage: number;
  delay: number;
  z: number;
}

export default function TransitionFlower({
  leaving = false,
  text = "",
  subtext = "",
}: TransitionFlowerProps) {
  const flowers = useMemo<Flower[]>(() => {
    const rand = mulberry32(7);
    const pool = [...FLOWER_SRCS];

    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    // 4 fase grid yang saling interleave (setengah sel) supaya rapat merata,
// TANPA lapisan miring yang bikin numpuk di satu sisi.
    const flowers: Flower[] = [];
    const cols = 9;
    const rows = 8;
    const totalAll = 4 * rows * cols;
    let idx = 0;
    for (let phase = 0; phase < 4; phase++) {
      const offX = phase % 2 ? 0.5 : 0; // half cell horizontal
      const offY = phase >= 2 ? 0.5 : 0; // half cell vertikal
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const left = (c + offX) * (100 / cols) - 14 + rand() * 18;
          const top = (r + offY) * (100 / rows) - 30 + rand() * 18;
          flowers.push({
            src: pool[idx % pool.length],
            left,
            top,
            size: 240 + rand() * 170, // px gede biar nutupin area transparan PNG
            rot: -40 + rand() * 80, // deg
            opacity: 0.88 + rand() * 0.12,
            stage: Math.floor((idx / totalAll) * 3), // 0,1,2
            delay: rand() * 250,
            z: 250 - idx * 1.4, // makin muncul makin di belakang
          });
          idx++;
        }
      }
    }
    return flowers;
  }, []);

  const inDelay = (f: Flower) => f.stage * 500 + f.delay;
  const outDelay = (i: number) => i * 8;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
      style={{
        background: leaving
          ? "transparent"
          : "radial-gradient(circle at 50% 100%, #fbdcdd 0%, #fce7e6 40%, #fdf1ee 75%, #fdf5f1 100%)",
        transition: "background 0.3s ease",
        pointerEvents: leaving ? "none" : "auto",
      }}
    >
      <style>{`
        @keyframes flower-rise {
          from {
            opacity: 0;
            transform: translateY(120vh) rotate(var(--rot)) scale(0.7);
          }
          to {
            opacity: var(--op);
            transform: translateY(0) rotate(var(--rot)) scale(1);
          }
        }
        @keyframes flower-fall {
          from {
            opacity: var(--op);
            transform: translateY(0) rotate(var(--rot)) scale(1);
          }
          to {
            opacity: var(--op);
            transform: translateY(135vh) rotate(var(--rot)) scale(0.85);
          }
        }
        @keyframes title-in {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes title-out {
          to { opacity: 0; transform: translateY(-14px); }
        }
      `}</style>

      {flowers.map((f, i) => (
        <div
          key={i}
          className="absolute select-none"
          style={
            {
              left: `${f.left}%`,
              top: `${f.top}%`,
              zIndex: f.z,
              "--rot": `${f.rot}deg`,
              "--op": f.opacity,
              animation: leaving
                ? `flower-fall 0.7s cubic-bezier(0.5, 0, 0.8, 0.3) ${outDelay(
                    i
                  )}ms both`
                : `flower-rise 1s cubic-bezier(0.22, 1, 0.36, 1) ${inDelay(
                    f
                  )}ms both`,
            } as React.CSSProperties
          }
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={f.src}
            alt=""
            draggable={false}
            style={{ height: f.size, width: "auto" }}
            className="object-contain drop-shadow-md"
          />
        </div>
      ))}

      {(text || subtext) && (
        <div
          className="relative z-[200] px-6 text-center"
          style={{
            animation: leaving ? "title-out 0.4s ease both" : "title-in 0.8s ease 1.4s both",
          }}
        >
          {text && (
            <p className="font-serif text-4xl italic text-rose-900/80 sm:text-5xl">
              {text}
            </p>
          )}
          {subtext && (
            <p className="mt-3 text-sm tracking-[0.3em] text-rose-900/50">
              {subtext}
            </p>
          )}
        </div>
      )}
    </div>
  );
}