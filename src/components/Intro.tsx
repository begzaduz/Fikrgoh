import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { LOGO_PARTS, LOGO_STAR, LOGO_VIEWBOX } from "./Wordmark";

const EXIT_MS = 320;
const EASE = [0.22, 1, 0.36, 1] as const;
const LOGO_WIDTH = "min(58vw, 270px)";
// Logotipning o harfidagi yulduzning markazdan o‘ngga siljishi.
const STAR_LANDING_X = 67;

const BOOKS = [
  { x: -150, y: -280, r: -24, delay: 0.72, w: 34 },
  { x: 72, y: -300, r: 18, delay: 0.78, w: 28 },
  { x: 190, y: -210, r: 38, delay: 0.84, w: 38 },
  { x: 245, y: -55, r: 72, delay: 0.90, w: 30 },
  { x: 190, y: 145, r: 112, delay: 0.96, w: 36 },
  { x: 60, y: 270, r: 155, delay: 1.02, w: 31 },
  { x: -125, y: 250, r: 205, delay: 1.08, w: 39 },
  { x: -245, y: 115, r: 248, delay: 1.14, w: 29 },
  { x: -255, y: -75, r: 292, delay: 1.20, w: 36 },
  { x: -170, y: -205, r: 330, delay: 1.26, w: 31 },
  { x: -70, y: -120, r: -35, delay: 1.32, w: 26 },
  { x: 105, y: -120, r: 44, delay: 1.38, w: 32 },
  { x: 125, y: 55, r: 105, delay: 1.44, w: 27 },
  { x: -35, y: 145, r: 168, delay: 1.50, w: 34 },
  { x: -145, y: 15, r: 230, delay: 1.56, w: 28 },
  { x: -45, y: -15, r: 300, delay: 1.62, w: 25 },
];

function FloatingBook({ width }: { width: number }) {
  return (
    <svg width={width} height={width * 0.76} viewBox="0 0 48 36" fill="none" aria-hidden="true">
      <path d="M4 7.5C11 5 17 6 24 10V32C17 28 11 27 4 29V7.5Z" fill="#9B6939" stroke="#D6AD73" strokeWidth="1.2" />
      <path d="M44 7.5C37 5 31 6 24 10V32C31 28 37 27 44 29V7.5Z" fill="#704626" stroke="#C99A5E" strokeWidth="1.2" />
      <path d="M8 11C13 10 17 11 21 13M8 15C13 14 17 15 21 17M27 13C32 11 36 10 40 11M27 17C32 15 36 14 40 15" stroke="#E8C99A" strokeOpacity=".62" strokeWidth=".8" strokeLinecap="round" />
      <path d="M24 10V32" stroke="#E5BD82" strokeWidth="1" />
    </svg>
  );
}

/** Intro: avval yulduz, so‘ng kitoblar uning ichiga kiradi; yulduz o harfiga joylashib, wordmark ochiladi. */
export function Intro({ ready, onOpen, onEnter }: { ready: boolean; onOpen: () => void; onEnter: () => void }) {
  const reduce = useReducedMotion();
  const [out, setOut] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => setOut(true), reduce ? 80 : 3300);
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
      exit={{ opacity: 0, scale: 1.025 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      data-intro=""
      role="img"
      aria-label="Fikrgoh — bilimlar girdobi"
      style={{ background: "radial-gradient(ellipse at 50% 48%, #382719 0%, #21170f 46%, #100d0a 100%)" }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(circle at 50% 48%, rgba(214,157,82,.22), transparent 27%), radial-gradient(ellipse at 50% 100%, rgba(138,77,31,.2), transparent 55%)" }} />

      {/* Kitoblar markazdagi yulduzga tomon aylanib kiradi. */}
      <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
        {BOOKS.map((book, i) => (
          <motion.div
            key={i}
            className="absolute"
            initial={reduce ? { x: 0, y: 0, opacity: 0 } : { x: book.x, y: book.y, opacity: 0, rotate: book.r, scale: 1 }}
            animate={out
              ? { opacity: 0, scale: 0.02 }
              : reduce
                ? { opacity: 0 }
                : { x: 0, y: 0, opacity: [0, 1, 1, 0], rotate: book.r + 360, scale: [0.82, 1, 0.78, 0.025] }}
            transition={{ duration: reduce ? 0.1 : 1.48, delay: reduce ? 0 : book.delay, ease: EASE }}
            style={{ filter: "drop-shadow(0 5px 9px rgba(0,0,0,.55))" }}
          >
            <FloatingBook width={book.w} />
          </motion.div>
        ))}
      </div>

      {/* Birinchi bo‘lib yulduz paydo bo‘ladi. */}
      <motion.svg
        viewBox={LOGO_VIEWBOX}
        className="pointer-events-none absolute left-1/2 top-1/2 block overflow-visible"
        style={{ width: LOGO_WIDTH, marginLeft: -135, marginTop: -35, color: "#e2b36f", filter: "drop-shadow(0 0 18px rgba(224,166,91,.7))" }}
        initial={{ opacity: 0, scale: 0.18, x: -STAR_LANDING_X * 2.8, rotate: -35 }}
        animate={out
          ? { opacity: 0, scale: 0.7 }
          : reduce
            ? { opacity: 1, scale: 1, x: -STAR_LANDING_X, rotate: 0 }
            : { opacity: [0, 1, 1, 1], scale: [0.18, 2.8, 1, 1], x: [-STAR_LANDING_X * 2.8, -STAR_LANDING_X * 2.8, -STAR_LANDING_X, 0], rotate: [-35, 0, 0, 0] }}
        transition={{ duration: 3.0, times: [0, 0.18, 0.72, 1], ease: EASE }}
        aria-hidden="true"
      >
        <motion.path d={LOGO_STAR} fill="currentColor" />
      </motion.svg>

      {/* Kitoblar kirib bo‘lgach, yulduz o harfiga siljiydi va wordmark ochiladi. */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.svg
          viewBox={LOGO_VIEWBOX}
          className="block overflow-visible"
          style={{ width: LOGO_WIDTH, color: "#f1e5d2", filter: "drop-shadow(0 8px 30px rgba(0,0,0,.5))" }}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={out ? { opacity: 0, scale: 1.02 } : { opacity: [0, 0, 0, 1], scale: [0.94, 0.94, 0.94, 1] }}
          transition={{ duration: 3.0, times: [0, 0.68, 0.76, 1], ease: EASE }}
          aria-hidden="true"
        >
          {LOGO_PARTS.map((part) => <path key={part.id} d={part.d} fillRule="evenodd" />)}
        </motion.svg>
      </div>

      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0"
        initial={{ opacity: 0 }} animate={{ opacity: out ? 0 : 0.18 }} transition={{ duration: 0.5 }}
        style={{ backgroundImage: "radial-gradient(rgba(240,194,128,.65) .7px, transparent .7px)", backgroundSize: "31px 31px" }} />
    </motion.div>
  );
}
