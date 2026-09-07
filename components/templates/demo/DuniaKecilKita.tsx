'use client';

/**
 * DuniaKecilKita.tsx
 * -----------------------------------------------------------------------
 * Halaman "dunia kecil" bertema luar angkasa dengan hati di tengah dan
 * kotak-kotak kenangan yang mengorbit di sekelilingnya. Klik salah satu
 * kenangan untuk membuka popup isinya (foto / video / surat / lagu / buket).
 * -----------------------------------------------------------------------
 */

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

type MemoryType = 'photo' | 'video' | 'letter' | 'song' | 'bouquet';

interface MemoryItem {
  id: string;
  label: string;
  type: MemoryType;
  thumbnail?: string;
  content: {
    title: string;
    src?: string;
    text?: string;
    caption?: string;
  };
  radiusScale: number;
}

const PAGE_TITLE = 'Khusus untuk Pitaa';
const PAGE_SUBTITLE = 'Dunia kecil kita';
const BOTTOM_QUOTE =
  'Pita sayang, pencet tiap kenangan yang mengelilingi hati itu yaa';
const HEART_IMAGE_SRC = '/assets/hati/heart.png';

const MEMORY_ITEMS: MemoryItem[] = [
  {
    id: 'foto-1',
    label: 'Foto 1',
    type: 'photo',
    thumbnail: '/assets/memori/foto-1.jpg',
    content: {
      title: 'Foto 1',
      src: '/assets/memori/foto-1.jpg',
      caption: 'Inii akuu sukaaa anettt',
    },
    radiusScale: 1,
  },
  {
    id: 'foto-2',
    label: 'Foto 2',
    type: 'photo',
    thumbnail: '/assets/memori/foto-2.jpg',
    content: {
      title: 'Foto 2',
      src: '/assets/memori/foto-2.jpg',
      caption: 'iniii akuu ugaa sukaaa',
    },
    radiusScale: 1.08,
  },
  {
    id: 'foto-3',
    label: 'Foto 3',
    type: 'photo',
    thumbnail: '/assets/memori/foto-3.jpg',
    content: {
      title: 'Foto 3',
      src: '/assets/memori/foto-3.jpg',
      caption: 'PUNYAAA AKU SMWWW ',
    },
    radiusScale: 0.92,
  },
  {
    id: 'video-1',
    label: 'Video',
    type: 'video',
    content: {
      title: 'Video Kenangan',
      src: '/assets/memori/video-1.mp4',
      caption: 'EHH AKUU PUNYAA KENANGANN INII SAYANGG HIHIHIII',
    },
    radiusScale: 1.05,
  },
  {
    id: 'surat-1',
    label: 'Surat 1',
    type: 'letter',
    content: {
      title: 'Surat Pertama',
      text: 'Pitaa, maacii ya udah selalu ada. Setiap kenangan kecil di sekitar hati ini nyimpen cerita kitaa yang aku sayanggg bangett. Semoga apa yang kita bangun terus tumbuh, sekecil apapun langkahnya.',
    },
    radiusScale: 0.95,
  },
  {
    id: 'surat-2',
    label: 'Surat 2',
    type: 'letter',
    content: {
      title: 'Surat Kedua',
      text: 'Kadang akuu suka mikirr, dari sekian banyak orang, kok bisa ya ketemuu kamuuu. maacii yyaa udaa mw jadii rumah kecil di tengah harinya aku. Aku sayangg bangett amaa kamu, sekarang dan untukk nanti.',
    },
    radiusScale: 1.12,
  },
  {
    id: 'buket-1',
    label: 'Bouquet',
    type: 'bouquet',
    thumbnail: '/assets/memori/buket.png',
    content: {
      title: 'Bouquet Untukmu',
      src: '/assets/memori/buket.png',
      caption: 'Ndapapaa yyaa buketnna onlinee hihii.',
    },
    radiusScale: 0.9,
  },
];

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

interface Star {
  top: number;
  left: number;
  size: number;
  delay: number;
  duration: number;
  opacity: number;
}

interface Meteor {
  top: number;
  left: number;
  delay: number;
  duration: number;
  length: number;
}

function useStarfield(count: number, seed: number) {
  return useMemo(() => {
    const rand = mulberry32(seed);
    const stars: Star[] = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        top: rand() * 100,
        left: rand() * 100,
        size: rand() * 1.6 + 0.6,
        delay: rand() * 6,
        duration: rand() * 3 + 2.5,
        opacity: rand() * 0.5 + 0.4,
      });
    }
    return stars;
  }, [count, seed]);
}

function useMeteors(count: number, seed: number) {
  return useMemo(() => {
    const rand = mulberry32(seed);
    const meteors: Meteor[] = [];
    for (let i = 0; i < count; i++) {
      meteors.push({
        top: rand() * 45,
        left: 55 + rand() * 45,
        delay: rand() * 16,
        duration: rand() * 3 + 4,
        length: rand() * 60 + 90,
      });
    }
    return meteors;
  }, [count, seed]);
}

function IconEnvelope() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-[#f3e6d8]">
      <path
        d="M3.5 6.5h17v11h-17z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M4 7l8 6.2L20 7"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconMusic() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-[#f3e6d8]">
      <path
        d="M9 18V5l11-2v13"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="6.5" cy="18" r="2.5" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="17.5" cy="16" r="2.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function IconFilm() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-[#f3e6d8]">
      <rect x="3.5" y="5" width="17" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8 5v14M16 5v14M3.5 9.5H8M16 9.5h4.5M3.5 14.5H8M16 14.5h4.5" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

function IconFlower() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-[#f3e6d8]">
      <circle cx="12" cy="12" r="2.3" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="12" cy="6" r="2.6" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="12" cy="18" r="2.6" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="6" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="18" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

function IconSpeaker({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-[#f3e6d8]">
      <path
        d="M4 9.5v5h3.2L12 18V6L7.2 9.5H4z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {!muted && (
        <path
          d="M16 9.2c1 .9 1 4.7 0 5.6M18.3 7c2 2 2 8 0 10"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      )}
      {muted && (
        <path d="M16 9l4 6M20 9l-4 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      )}
    </svg>
  );
}

function ItemIcon({ item }: { item: MemoryItem }) {
  if ((item.type === 'photo' || item.type === 'bouquet') && item.thumbnail) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={item.thumbnail}
        alt={item.label}
        draggable={false}
        className="h-full w-full rounded-2xl object-cover select-none"
      />
    );
  }
  if (item.type === 'video') return <IconFilm />;
  if (item.type === 'letter') return <IconEnvelope />;
  if (item.type === 'song') return <IconMusic />;
  return <IconFlower />;
}

export default function DuniaKecilKita() {
  const stars = useStarfield(140, 42);
  const meteors = useMeteors(6, 7);

  const orbitRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const lastAngleRef = useRef(0);
  const [rotation, setRotation] = useState(0);
  const [activeItem, setActiveItem] = useState<MemoryItem | null>(null);
  const [muted, setMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // lagu latar: loop terus, tombol speaker untuk mute/unmute
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    if (muted) {
      el.pause();
    } else {
      el.play().catch(() => {});
    }
  }, [muted]);

  // rotasi otomatis pelan (berhenti sementara saat sedang di-drag)
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (t: number) => {
      const dt = t - last;
      last = t;
      if (!draggingRef.current) {
        setRotation((r) => r + dt * 0.0035);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const angleFromPointer = useCallback((clientX: number, clientY: number) => {
    const el = orbitRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.atan2(clientY - cy, clientX - cx) * (180 / Math.PI);
  }, []);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      draggingRef.current = true;
      lastAngleRef.current = angleFromPointer(e.clientX, e.clientY);
      (e.target as Element).setPointerCapture?.(e.pointerId);
    },
    [angleFromPointer]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!draggingRef.current) return;
      const angle = angleFromPointer(e.clientX, e.clientY);
      const delta = angle - lastAngleRef.current;
      lastAngleRef.current = angle;
      setRotation((r) => r + delta);
    },
    [angleFromPointer]
  );

  const onPointerUp = useCallback(() => {
    draggingRef.current = false;
  }, []);

  // tutup popup dengan Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const n = MEMORY_ITEMS.length;

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#241226] select-none">
      {/* ================= BACKGROUND: nebula, planet, bintang, meteor ================= */}
      <div className="pointer-events-none absolute inset-0">
        {/* dasar gradasi ungu-plum ke merah muda hangat */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,#5a2f45_0%,#3a1c34_35%,#22101f_65%,#170a17_100%)]" />

        {/* bloom cahaya besar di tengah — denyut jantung */}
        <div className="absolute left-1/2 top-[42%] h-[85vh] w-[85vh] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,236,214,0.4)_0%,rgba(255,200,190,0.2)_35%,rgba(255,200,190,0)_70%)] blur-2xl animate-heartbeatGlow" />

        {/* planet-planet dekoratif */}
        <div className="absolute left-[4%] top-[14%] h-6 w-6 rounded-full bg-[radial-gradient(circle_at_35%_30%,#dcd6d8,#8b8790_70%)] opacity-80 shadow-[0_0_14px_2px_rgba(255,255,255,0.25)] animate-floatSlow" />
        <div className="absolute left-[7%] top-[52%] h-2 w-2 rounded-full bg-[#e9d9d0] animate-twinkle" />
        <div className="absolute right-[-6%] top-[6%] h-64 w-64 rounded-full bg-[radial-gradient(circle_at_40%_35%,#4a2b3c,#1c0f1c_70%)] opacity-70 blur-[1px]" />
        <div className="absolute bottom-[-12%] left-[-8%] h-72 w-72 rounded-full bg-[radial-gradient(circle_at_50%_40%,rgba(255,210,190,0.22),rgba(255,210,190,0)_70%)] blur-2xl animate-heartbeatGlow" />
        <div className="absolute bottom-[6%] right-[6%] h-1.5 w-1.5 rounded-full bg-[#f5e6da] animate-twinkle" />

        {/* garis orbit besar melintang — lebih tebal, bloom, bintang bergeser pelan ke kiri */}
        <div className="absolute left-1/2 top-[44%] h-[3px] w-[62vw] -translate-x-1/2 -translate-y-1/2 rotate-[-6deg] shadow-[0_0_18px_1px_rgba(255,214,190,0.35)]">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#f3d9c7]/40 to-transparent" />
          <div className="absolute inset-0 animate-orbitScroll">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <span
                key={i}
                className="absolute top-1/2 h-1 w-1 -translate-y-1/2 rounded-full bg-[#fdf3e7] animate-twinkle"
                style={{
                  left: `${i * 13}%`,
                  opacity: 0.4,
                  animationDelay: `${i * 0.5}s`,
                  animationDuration: '2s',
                }}
              />
            ))}
          </div>
        </div>

        {/* bintang kelap-kelip */}
        {stars.map((s, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-[#fdf3e7] animate-twinkle"
            style={{
              top: `${s.top}%`,
              left: `${s.left}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              opacity: s.opacity,
              animationDelay: `${s.delay}s`,
              animationDuration: `${s.duration}s`,
            }}
          />
        ))}

        {/* bintang jatuh pelan */}
        {meteors.map((m, i) => (
          <span
            key={i}
            className="absolute animate-meteor"
            style={{
              top: `${m.top}%`,
              left: `${m.left}%`,
              width: `${m.length}px`,
              height: '2px',
              background:
                'linear-gradient(90deg, rgba(255,244,230,0.95), rgba(255,244,230,0))',
              animationDelay: `${m.delay}s`,
              animationDuration: `${m.duration}s`,
              borderRadius: '2px',
            }}
          />
        ))}
      </div>

      {/* ================= KONTEN UTAMA ================= */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 py-8">
        {/* area orbit */}
        <div
          ref={orbitRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          className="relative aspect-square w-full max-w-[720px] cursor-grab touch-none active:cursor-grabbing select-none"
          style={{ width: 'min(100%, 72vh)', maxWidth: 720 }}
        >
          {/* garis orbit elips — tebal + bloom */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[54%] w-[99%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border-2 border-[#f3d9c7]/30 shadow-[0_0_20px_rgba(255,214,190,0.25),inset_0_0_20px_rgba(255,214,190,0.15)]" />

          {/* judul persis di atas hati */}
          <div className="pointer-events-none absolute left-1/2 top-[7%] z-0 -translate-x-1/2 text-center">
            <p className="text-[11px] tracking-[0.35em] text-[#e9d3c2]/70">
              {PAGE_TITLE.toUpperCase()}
            </p>
            <h2 className="mt-1 font-serif text-3xl italic text-[#f7ead9] sm:text-4xl">
              {PAGE_SUBTITLE}
            </h2>
          </div>

          {/* hati di tengah */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-[62%] w-[62%] -translate-x-1/2 -translate-y-1/2">
            <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(255,236,214,0.75)_0%,rgba(255,200,190,0.35)_45%,rgba(255,200,190,0)_72%)] blur-xl animate-heartbeatGlow" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={HEART_IMAGE_SRC}
              alt="Hati"
              draggable={false}
              className="relative h-full w-full object-contain select-none animate-heartBeat drop-shadow-[0_0_35px_rgba(255,214,190,0.6)]"
            />
          </div>

          {/* kotak-kotak kenangan yang mengorbit */}
          {MEMORY_ITEMS.map((item, i) => {
            const baseAngle = (360 / n) * i;
            const angleDeg = baseAngle + rotation;
            const angleRad = (angleDeg * Math.PI) / 180;
            const rx = 50 * item.radiusScale; // % dari container
            const ry = 27 * item.radiusScale;
            const x = 50 + rx * Math.cos(angleRad);
            const y = 50 + ry * Math.sin(angleRad);

            // depth semu: item di "depan" (bawah) lebih besar, terang, dan di depan hati
            const depth = (Math.sin(angleRad) + 1) / 2; // 0..1
            const scale = 0.6 + 0.7 * depth;
            const opacity = 0.45 + 0.55 * depth;
            const zIndex = Math.round(depth * 20) + 1;
            // blur saat planet di belakang (jauh), tajam saat di depan
            const blurPx = (1 - depth) * 3.5;

            const isPhotoLike =
              (item.type === 'photo' || item.type === 'bouquet') && item.thumbnail;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveItem(item)}
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  transform: `translate(-50%, -50%) scale(${scale})`,
                  opacity,
                  zIndex,
                  filter: `blur(${blurPx}px)`,
                }}
                className="group absolute flex flex-col items-center gap-1.5 outline-none"
              >
                <span
                  className={
                    'flex h-18 w-18 items-center justify-center overflow-hidden rounded-2xl border border-[#f3d9c7]/30 bg-[#3a2036]/70 shadow-[0_0_18px_rgba(255,214,190,0.25)] backdrop-blur-sm transition-transform duration-200 group-hover:scale-110' +
                    (isPhotoLike ? '' : ' p-0.5')
                  }
                >
                  <ItemIcon item={item} />
                </span>
                <span className="rounded-full bg-[#1c0f1c]/70 px-2.5 py-1 text-[11px] text-[#f3e6d8] backdrop-blur-sm">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* kutipan bawah */}
        <div className="mt-10 flex max-w-md items-center gap-3 rounded-full border border-[#f3d9c7]/25 bg-[#1c0f1c]/60 px-6 py-3 text-center backdrop-blur-sm">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#f3d9c7]" />
          <p className="text-sm italic text-[#f3e6d8]/90">{BOTTOM_QUOTE}</p>
        </div>
      </div>

      {/* tombol suara pojok kanan bawah */}
      <button
        type="button"
        onClick={() => setMuted((m) => !m)}
        className="absolute bottom-5 right-5 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#f3d9c7]/25 bg-[#1c0f1c]/60 backdrop-blur-sm transition hover:bg-[#1c0f1c]/80"
        aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
      >
        <IconSpeaker muted={muted} />
      </button>

      {/* lagu latar: loop terus */}
      <audio ref={audioRef} src="/assets/memori/music.mp3" loop className="hidden" />

      {/* ================= POPUP KENANGAN ================= */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fadeIn"
          onClick={() => setActiveItem(null)}
        >
          {activeItem.type === 'photo' ||
          activeItem.type === 'bouquet' ||
          activeItem.type === 'video' ? (
            /* ===== MEDIA POPUP KECIL (X melayang) ===== */
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md animate-popIn"
            >
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-xl text-[#f3e6d8]/90 backdrop-blur-sm transition hover:bg-black/70 hover:text-white"
                aria-label="Tutup"
              >
                ✕
              </button>

              {activeItem.type === 'video' ? (
                <video
                  src={activeItem.content.src}
                  controls
                  autoPlay
                  className="max-h-[60vh] w-full rounded-2xl bg-black object-contain"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeItem.content.src}
                  alt={activeItem.content.title}
                  draggable={false}
                  className="max-h-[60vh] w-full select-none rounded-2xl object-contain"
                />
              )}

              {activeItem.content.caption && (
                <div className="mt-3 rounded-full border border-[#f3d9c7]/25 bg-[#2a1528]/80 px-5 py-2 text-center text-sm text-[#f3e6d8]/90 backdrop-blur-sm">
                  {activeItem.content.caption}
                </div>
              )}
            </div>
          ) : (
            /* ===== BOX POPUP untuk surat / lagu ===== */
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl border border-[#f3d9c7]/25 bg-[#2a1528] p-6 text-[#f7ead9] shadow-[0_0_60px_rgba(255,200,190,0.15)] animate-popIn"
            >
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                className="absolute right-4 top-4 text-[#f3e6d8]/70 transition hover:text-[#f3e6d8]"
                aria-label="Tutup"
              >
                ✕
              </button>

              <h2 className="mb-4 pr-6 font-serif text-xl italic">
                {activeItem.content.title}
              </h2>

              {activeItem.type === 'letter' ? (
                <p className="whitespace-pre-line font-serif text-[15px] italic leading-relaxed text-[#f7ead9]/95">
                  {activeItem.content.text}
                </p>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 rounded-xl border border-[#f3d9c7]/20 bg-[#1c0f1c]/50 p-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3a2036]">
                      <IconMusic />
                    </span>
                    <p className="text-sm text-[#f3e6d8]/90">{activeItem.content.caption}</p>
                  </div>
                  <audio src={activeItem.content.src} controls className="w-full" />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ================= ANIMASI KUSTOM ================= */}
      <style jsx global>{`
        @keyframes twinkle {
          0%,
          100% {
            opacity: 0.25;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.4);
          }
        }
        @keyframes meteor {
          0% {
            transform: translate(0, 0) rotate(200deg);
            opacity: 0;
          }
          12% {
            opacity: 1;
          }
          70% {
            opacity: 1;
          }
          100% {
            transform: translate(-260px, 190px) rotate(200deg);
            opacity: 0;
          }
        }
        @keyframes orbitScroll {
          from {
            transform: translateX(8%);
          }
          to {
            transform: translateX(-92%);
          }
        }
        @keyframes floatSlow {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        @keyframes heartbeatGlow {
          0% {
            opacity: 0.6;
            transform: scale(1);
          }
          14% {
            opacity: 0.85;
            transform: scale(1.07);
          }
          28% {
            opacity: 0.6;
            transform: scale(1);
          }
          42% {
            opacity: 0.8;
            transform: scale(1.05);
          }
          56% {
            opacity: 0.6;
            transform: scale(1);
          }
          100% {
            opacity: 0.6;
            transform: scale(1);
          }
        }
        @keyframes heartBeat {
          0%,
          100% {
            transform: translateY(0) scale(1);
          }
          12% {
            transform: translateY(-3px) scale(1.025);
          }
          24% {
            transform: translateY(0) scale(1);
          }
          36% {
            transform: translateY(-2px) scale(1.015);
          }
          48% {
            transform: translateY(0) scale(1);
          }
          70% {
            transform: translateY(-6px) scale(1);
          }
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes popIn {
          from {
            opacity: 0;
            transform: scale(0.92) translateY(8px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .animate-twinkle {
          animation-name: twinkle;
          animation-iteration-count: infinite;
          animation-timing-function: ease-in-out;
        }
        .animate-meteor {
          animation-name: meteor;
          animation-iteration-count: infinite;
          animation-timing-function: linear;
        }
        .animate-floatSlow {
          animation: floatSlow 6s ease-in-out infinite;
        }
        .animate-heartbeatGlow {
          animation: heartbeatGlow 1.6s ease-in-out infinite;
        }
        .animate-heartBeat {
          animation: heartBeat 2.4s ease-in-out infinite;
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-popIn {
          animation: popIn 0.25s ease-out;
        }
        .animate-orbitScroll {
          animation: orbitScroll 12s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-twinkle,
          .animate-meteor,
          .animate-floatSlow,
          .animate-heartBeat,
          .animate-heartbeatGlow,
          .animate-orbitScroll {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
