import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { LOGO_PARTS, LOGO_STAR, LOGO_VIEWBOX } from "./Wordmark";

const REVEAL_MS = 1050;
const EXIT_MS = 260;
const EASE = [0.22, 1, 0.36, 1] as const;

/** Qisqa intro: wordmark yengil paydo bo‘ladi, yulduz o harfiga joylashadi. */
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
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      data-intro=""
      role="img"
      aria-label="fikrgoh"
      style={{ background: "#f3efe7" }}
    >
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.svg
          viewBox={LOGO_VIEWBOX}
          className="block w-[min(58vw,270px)] overflow-visible"
          fill="currentColor"
          aria-hidden="true"
          style={{ color: "#252a2b" }}
          initial={reduce ? false : { opacity: 0, y: 7, scale: 0.97 }}
          animate={out
            ? { opacity: 0, y: -3, scale: 1.015 }
            : { opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: out ? 0.2 : 0.48, ease: EASE }}
        >
          {LOGO_PARTS.map((part) => (
            <motion.path
              key={part.id}
              d={part.d}
              fillRule="evenodd"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: out ? 0 : 1 }}
              transition={{ duration: 0.34, ease: EASE }}
            />
          ))}
          <motion.path
            d={LOGO_STAR}
            style={{ fill: "#b58b52", transformBox: "view-box", transformOrigin: "1459px 352px" }}
            initial={reduce ? false : { opacity: 0, y: -24, scale: 0.55, rotate: -35 }}
            animate={out
              ? { opacity: 0, scale: 0.9 }
              : { opacity: 1, y: 0, scale: 1, rotate: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: EASE }}
          />
        </motion.svg>
      </div>
    </motion.div>
  );
}
