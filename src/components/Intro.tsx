import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { LOGO_PARTS, LOGO_STAR, LOGO_VIEWBOX } from "./Wordmark";

const EXIT_MS = 320;
const EASE = [0.22, 1, 0.36, 1] as const;
const LOGO_WIDTH = "min(58vw, 270px)";
const STAR_LANDING_X = 67;

// Har bir kitob alohida trayektoriya va chuqurlikda harakatlanadi.
const BOOKS = [
  { x: -174, y: -226, bendX: -116, bendY: -92, r: -28, delay: 0.82, w: 39, depth: 0.78 },
  { x: -65, y: -292, bendX: -28, bendY: -154, r: 14, delay: 0.91, w: 34, depth: 0.66 },
  { x: 104, y: -270, bendX: 82, bendY: -140, r: 31, delay: 1.00, w: 42, depth: 0.88 },
  { x: 220, y: -142, bendX: 142, bendY: -64, r: 58, delay: 1.08, w: 36, depth: 0.72 },
  { x: 246, y: 38, bendX: 150, bendY: 52, r: 92, delay: 1.16, w: 40, depth: 0.92 },
  { x: 172, y: 218, bendX: 102, bendY: 132, r: 126, delay: 1.24, w: 34, depth: 0.7 },
  { x: 24, y: 286, bendX: 18, bendY: 164, r: 166, delay: 1.32, w: 43, depth: 0.86 },
  { x: -154, y: 230, bendX: -104, bendY: 128, r: 204, delay: 1.40, w: 37, depth: 0.74 },
  { x: -248, y: 76, bendX: -158, bendY: 38, r: 246, delay: 1.48, w: 41, depth: 0.9 },
  { x: -226, y: -112, bendX: -148, bendY: -58, r: 292, delay: 1.56, w: 35, depth: 0.68 },
  { x: -110, y: -166, bendX: -72, bendY: -96, r: -18, delay: 1.64, w: 38, depth: 0.82 },
  { x: 112, y: -116, bendX: 78, bendY: -70, r: 42, delay: 1.72, w: 33, depth: 0.7 },
];

function FloatingBook({ width }: { width: number }) {
  return (
    <svg width={width} height={width * 1.34} viewBox="0 0 48 64" fill="none" aria-hidden="true">
      {/* Muqova, sahifalar va kitobning ko‘rinadigan qirrasi */}
      <path d="M8 5.5 39 2.5 44 7.5 44 57 12 61 6 56.5 6 9Z" fill="#241b16" opacity=".55" />
      <path d="M7 6 37 3 42 7.5 42 55 11 59 7 55Z" fill="#d8c6a8" />
      <path d="M11 10 42 7.5 42 55 11 59Z" fill="#f0e4ce" />
      <path d="M7 6 37 3 42 7.5 11 10Z" fill="#8b5635" />
      <path d="M7 6 11 10 11 59 7 55Z" fill="#573725" />
      <path d="M11 10 42 7.5 42 55 11 59Z" fill="#9a6541" stroke="#d7b58b" strokeWidth=".8" />
      <path d="M15 16 37 14M15 20 37 18M15 24 31 22" stroke="#e9d5b5" strokeOpacity=".58" strokeWidth=".8" strokeLinecap="round" />
      <path d="M11 56 42 52.5" stroke="#f5e8d1" strokeWidth="1.2" />
      <path d="M9 8 38 5" stroke="#e5bd8a" strokeOpacity=".7" strokeWidth=".8" />
      <path d="M12.5 12 12.5 56" stroke="#d5b18a" strokeOpacity=".5" strokeWidth=".8" />
    </svg>
  );
}

/** Qisqa, fizikaga yaqin kitoblar girdobi va aniq wordmark reveal. */
export function Intro({ ready, onOpen, onEnter }: { ready: boolean; onOpen: () => void; onEnter: () => void }) {
  const reduce = useReducedMotion();
  const [out, setOut] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => setOut(true), reduce ? 80 : 3650);
    return () => window.clearTimeout(t);
  }, [ready, reduce]);

  useEffect(() => {
    if (!out) return;
    onOpen();
    const t = window.setTimeout(onEnter, reduce ? 0 : EXIT_MS);
    return () => window.clearTimeout(t);
  }, [out, reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <motion.div
      className="fixed inset-0 z-[80] overflow-hidden"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24, ease: "easeOut" }}
      data-intro=""
      role="img"
      aria-label="Fikrgoh — bilimlar girdobi"
      style={{ background: "radial-gradient(ellipse at 50% 46%, #293342 0%, #1b2533 48%, #111923 100%)" }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(circle at 50% 47%, rgba(190,164,119,.13), transparent 24%), radial-gradient(ellipse at 50% 100%, rgba(0,0,0,.2), transparent 58%)" }} />

      {/* Kitoblar turli masofa va tezlikda markazga tortiladi. */}
      <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
        {BOOKS.map((book, i) => (
          <motion.div
            key={i}
            className="absolute"
            initial={reduce
              ? { x: 0, y: 0, opacity: 0 }
              : { x: book.x, y: book.y, opacity: 0, rotate: book.r, scale: book.depth }}
            animate={out
              ? { opacity: 0, scale: 0.01 }
              : reduce
                ? { opacity: 0 }
                : {
                    x: [book.x, book.bendX, book.bendX * 0.42, 0],
                    y: [book.y, book.bendY, book.bendY * 0.38, 0],
                    opacity: [0, 0.96, 0.9, 0],
                    rotate: [book.r, book.r + 42, book.r + 170, book.r + 360],
                    scale: [book.depth, book.depth * 1.08, book.depth * 0.72, 0.015],
                  }}
            transition={{
              duration: reduce ? 0.1 : 1.72,
              delay: reduce ? 0 : book.delay,
              ease: EASE,
              times: [0, 0.34, 0.78, 1],
            }}
            style={{
              filter: "drop-shadow(0 9px 12px rgba(0,0,0,.34))",
              transformStyle: "preserve-3d",
              willChange: "transform, opacity",
            }}
          >
            <FloatingBook width={book.w} />
          </motion.div>
        ))}
      </div>

      {/* Yulduz avval sokin paydo bo‘ladi; ortiqcha neon va chaqnashsiz. */}
      <motion.svg
        viewBox={LOGO_VIEWBOX}
        className="pointer-events-none absolute left-1/2 top-1/2 block overflow-visible"
        style={{ width: LOGO_WIDTH, marginLeft: -135, marginTop: -35, color: "#d8c39d", filter: "drop-shadow(0 2px 5px rgba(0,0,0,.28))" }}
        initial={{ opacity: 0, scale: 0.72, x: -STAR_LANDING_X, rotate: -18 }}
        animate={out
          ? { opacity: 0, scale: 0.96 }
          : reduce
            ? { opacity: 1, scale: 1, x: -STAR_LANDING_X, rotate: 0 }
            : {
                opacity: [0, 1, 1, 1],
                scale: [0.72, 1.08, 1, 1],
                x: [-STAR_LANDING_X, -STAR_LANDING_X, -STAR_LANDING_X, 0],
                rotate: [-18, 5, 0, 0],
              }}
        transition={{ duration: 3.3, times: [0, 0.16, 0.78, 1], ease: EASE }}
        aria-hidden="true"
      >
        <motion.path d={LOGO_STAR} fill="currentColor" />
      </motion.svg>

      {/* So‘ng wordmark tabiiy ravishda ochiladi; yulduz o ichida qoladi. */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.svg
          viewBox={LOGO_VIEWBOX}
          className="block overflow-visible"
          style={{ width: LOGO_WIDTH, color: "#eee9df", filter: "drop-shadow(0 4px 12px rgba(0,0,0,.2))" }}
          initial={{ opacity: 0, scale: 0.985 }}
          animate={out
            ? { opacity: 0, scale: 1 }
            : { opacity: [0, 0, 0, 1], scale: [0.985, 0.985, 0.985, 1] }}
          transition={{ duration: 3.45, times: [0, 0.69, 0.79, 1], ease: EASE }}
          aria-hidden="true"
        >
          {LOGO_PARTS.map((part) => <path key={part.id} d={part.d} fillRule="evenodd" />)}
        </motion.svg>
      </div>
    </motion.div>
  );
}
