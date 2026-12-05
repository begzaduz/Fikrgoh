import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { LOGO_PARTS, LOGO_STAR, LOGO_VIEWBOX } from "./Wordmark";

const REVEAL_MS = 1500;
const EXIT_MS = 280;
const EASE = [0.22, 1, 0.36, 1] as const;

/** Fikrgoh intro: chuqur siyoh rangli fon, iliq wordmark va yulduzning ixcham harakati. */
export function Intro({ ready, onOpen, onEnter }: { ready: boolean; onOpen: () => void; onEnter: () => void }) {
  const reduce = useReducedMotion();
  const [out, setOut] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => setOut(true), reduce ? 80 : REVEAL_MS);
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
      exit={{ opacity: 0, scale: 1.015 }}
      transition={{ duration: 0.24, ease: "easeOut" }}
      data-intro=""
      role="img"
      aria-label="fikrgoh"
      style={{ background: "radial-gradient(ellipse at 50% 46%, #26334b 0%, #172238 42%, #0d1424 100%)" }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(circle at 50% 48%, rgba(191,157,105,0.13), transparent 34%), linear-gradient(135deg, rgba(255,255,255,0.025), transparent 42%, rgba(0,0,0,0.12))" }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-1/2 h-px -translate-y-1/2"
        style={{ background: "linear-gradient(90deg, transparent, rgba(218,194,157,0.16), transparent)" }} />
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.svg
          viewBox={LOGO_VIEWBOX}
          className="block w-[min(58vw,270px)] overflow-visible"
          fill="currentColor"
          aria-hidden="true"
          style={{ color: "#f3eee5", filter: "drop-shadow(0 8px 28px rgba(0,0,0,0.18))" }}
          initial={reduce ? false : { opacity: 0, y: 9, scale: 0.965 }}
          animate={out
            ? { opacity: 0, y: -4, scale: 1.02 }
            : { opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: out ? 0.22 : 0.62, ease: EASE }}
        >
          {LOGO_PARTS.map((part, index) => (
            <motion.path
              key={part.id}
              d={part.d}
              fillRule="evenodd"
              initial={reduce ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: out ? 0 : 1, y: 0 }}
              transition={{ duration: 0.42, delay: reduce ? 0 : 0.12 + index * 0.055, ease: EASE }}
            />
          ))}
          <motion.path
            d={LOGO_STAR}
            style={{ fill: "#c5a16d", transformBox: "view-box", transformOrigin: "1459px 352px" }}
            initial={reduce ? false : { opacity: 0, y: -22, scale: 0.45, rotate: -55 }}
            animate={out
              ? { opacity: 0, scale: 0.92 }
              : { opacity: 1, y: 0, scale: 1, rotate: 0 }}
            transition={{ duration: 0.72, delay: 0.22, ease: EASE }}
          />
        </motion.svg>
      </div>
    </motion.div>
  );
}
