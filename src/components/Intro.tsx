import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { tg } from "../lib/tg";
import { LOGO_MAIN, LOGO_STAR } from "./Wordmark";

const EXIT_MS = 460;
const EASE = [0.16, 1, 0.3, 1] as const;
const ACCENT = "#A9C2E8";
/** Yulduzning "o" ichidagi markazi (logo koordinatalarida). */
const SX = 1459, SY = 352;
/**
 * Optik markaz: viewBox harflar tanasiga (177…462) qarab markazlanadi, "g" ning pastga chiqqan dumi hisobga olinmaydi.
 * Shu sababli logo ekranning aniq o‘rtasida ko‘rinadi.
 */
const VIEWBOX = "336 166 1505 390";

/** Fikrgoh intro: harflar chapdan o‘ngga yumshoq ochiladi, so‘ng yulduz "o" ichiga tushib, firuza to‘lqin tarqatadi. */
export function Intro({ ready, onOpen, onEnter }: { ready: boolean; onOpen: () => void; onEnter: () => void }) {
  const reduce = useReducedMotion();
  const [out, setOut] = useState(false);

  // Intro paytida barmoq bilan surish ilovani qimirlatmaydi (Telegram 7.7+).
  useEffect(() => {
    const w = tg();
    w?.disableVerticalSwipes?.();
    return () => w?.enableVerticalSwipes?.();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => setOut(true), reduce ? 80 : 2400);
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
      className="fg-intro touch-none fixed inset-0 z-[80] grid place-items-center overflow-hidden"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.32, ease: "easeOut" }}
      data-intro=""
      role="img"
      aria-label="fikrgoh"
      style={{ background: "radial-gradient(80% 55% at 50% -8%, rgba(64,105,165,.30), transparent 68%), radial-gradient(55% 45% at 50% 110%, rgba(35,68,118,.22), transparent 72%), linear-gradient(180deg, #142744 0%, #0B1426 54%, #070D18 100%)" }}
    >
      {!reduce && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[min(110vw,520px)] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(169,194,232,.19) 0%, rgba(169,194,232,.06) 40%, transparent 70%)" }}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={out ? { opacity: 0, scale: 1.4 } : { opacity: [0, 1, 0.75], scale: [0.6, 1, 1.06] }}
          transition={{ duration: out ? 0.4 : 2.2, times: out ? undefined : [0, 0.55, 1], ease: "easeOut" }}
        />
      )}

      <motion.svg
        viewBox={VIEWBOX}
        className="relative z-10 block overflow-visible"
        style={{ width: "min(72vw, 320px)", maxHeight: "42dvh", color: "#E9E6EF", justifySelf: "center", alignSelf: "center" }}
        animate={out ? { opacity: 0, filter: "blur(3px)" } : { opacity: 1, filter: "blur(0px)" }}
        transition={{ duration: out ? 0.38 : 0.4, ease: "easeOut" }}
        aria-hidden="true"
      >
        <defs>
          {/* Chap tomondan o‘ng tomonga yumshoq chegarali "ochilish" niqobi */}
          <linearGradient id="fg-feather" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.88" stopColor="#fff" />
            <stop offset="1" stopColor="#000" />
          </linearGradient>
          <mask id="fg-reveal" maskUnits="userSpaceOnUse" x="200" y="0" width="1900" height="700">
            <motion.rect
              y="0" width="2200" height="700" fill="url(#fg-feather)"
              initial={{ x: reduce ? 0 : -1864 }}
              animate={{ x: 0 }}
              transition={{ duration: reduce ? 0 : 1.25, delay: 0.15, ease: [0.45, 0, 0.2, 1] }}
            />
          </mask>
        </defs>

        <g mask="url(#fg-reveal)">
          <path d={LOGO_MAIN} fill="currentColor" fillRule="evenodd" />
        </g>

        {!reduce && [0, 1].map((i) => (
          <motion.circle
            key={i} cx={SX} cy={SY} r="120" fill="none" stroke={ACCENT} strokeWidth={i ? 1.2 : 2.2}
            style={{ transformBox: "view-box", transformOrigin: `${SX}px ${SY}px` }}
            initial={{ opacity: 0, scale: 0.15 }}
            animate={out ? { opacity: 0 } : { opacity: [0, 0.5 - i * 0.2, 0], scale: [0.15, 0.9, 1.9] }}
            transition={{ duration: 1.3, delay: 1.35 + i * 0.22, ease: "easeOut" }}
          />
        ))}

        <motion.path
          d={LOGO_STAR}
          fill={ACCENT}
          style={{ transformBox: "view-box", transformOrigin: `${SX}px ${SY}px`, filter: "drop-shadow(0 0 14px rgba(169,194,232,.76))" }}
          initial={reduce ? false : { opacity: 0, y: -110, scale: 0.2, rotate: -90 }}
          animate={{ opacity: 1, y: 0, scale: reduce ? 1 : [0.2, 1.25, 1], rotate: 0 }}
          transition={{ duration: reduce ? 0 : 0.95, delay: reduce ? 0 : 1.2, ease: EASE }}
        />
      </motion.svg>
    </motion.div>
  );
}
