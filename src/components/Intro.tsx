import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { LOGO_PARTS, LOGO_STAR, LOGO_VIEWBOX } from "./Wordmark";

const REVEAL_MS = 2300;
const EXIT_MS = 480;
const EASE = [0.16, 1, 0.3, 1] as const;

/** Fikrgoh intro: yulduz o harfiga yo'l topadi, uning ichida sokin to'lqin uyg'otadi. */
export function Intro({ ready, onOpen, onEnter }: { ready: boolean; onOpen: () => void; onEnter: () => void }) {
  const reduce = useReducedMotion();
  const [out, setOut] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => setOut(true), reduce ? 100 : REVEAL_MS);
    return () => window.clearTimeout(t);
  }, [ready, reduce]);

  useEffect(() => {
    if (!out) return;
    onOpen();
    const t = window.setTimeout(onEnter, reduce ? 0 : EXIT_MS);
    return () => window.clearTimeout(t);
  }, [out, reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  const letters = {
    hidden: { opacity: 0, y: 12, filter: "blur(7px)" },
    show: (i: number) => ({
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: { duration: 0.72, delay: 0.78 + i * 0.105, ease: EASE },
    }),
  };

  return (
    <motion.div
      className="fixed inset-0 z-[80] overflow-hidden"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      data-intro=""
      role="img"
      aria-label="fikrgoh"
    >
      <motion.div
        data-theme="dark"
        className="absolute inset-0 overflow-hidden"
        style={{ background: "radial-gradient(ellipse at 50% 48%, #292d40 0%, #191e2e 43%, #101522 100%)" }}
        animate={{ opacity: out ? 0 : 1 }}
        transition={{ duration: 0.48, delay: 0.06, ease: "easeInOut" }}
      >
        <motion.div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 h-[min(76vw,390px)] w-[min(76vw,390px)] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(224,197,151,.12) 0%, rgba(224,197,151,.035) 38%, transparent 70%)" }}
          initial={{ opacity: 0, scale: 0.72 }}
          animate={{ opacity: out ? 0 : 0.9, scale: out ? 1.55 : 1 }}
          transition={{ duration: out ? 0.46 : 1.25, ease: EASE }}
        />
        <div aria-hidden="true" className="absolute inset-0 opacity-[.028]"
          style={{ backgroundImage: "radial-gradient(#fff 0.55px, transparent 0.55px)", backgroundSize: "5px 5px" }} />
      </motion.div>

      <div className="absolute inset-0 flex items-center justify-center">
        <motion.svg
          viewBox={LOGO_VIEWBOX}
          className="block w-[min(52vw,238px)] overflow-visible"
          fill="currentColor"
          aria-hidden="true"
          style={{ color: "#f4f0e8" }}
          initial={reduce ? false : { opacity: 1, scale: 0.965 }}
          animate={{ opacity: out ? 0 : 1, scale: out ? 0.94 : 1 }}
          transition={{ duration: out ? 0.38 : 0.8, ease: EASE }}
        >
          {/* O harfi ichida kengayadigan ikki sokin to'lqin. */}
          <motion.circle
            cx="1459" cy="352" fill="none" stroke="#e5c58f" strokeWidth="2.2"
            initial={reduce ? false : { opacity: 0, scale: 0.18 }}
            animate={out ? { opacity: 0, scale: 1.5 } : { opacity: [0, 0.38, 0], scale: [0.18, 0.82, 1.22] }}
            style={{ transformBox: "view-box", transformOrigin: "1459px 352px" }}
            transition={{ duration: 1.15, delay: 0.42, ease: "easeOut" }}
          />
          <motion.circle
            cx="1459" cy="352" fill="none" stroke="#e5c58f" strokeWidth="1.2"
            initial={reduce ? false : { opacity: 0, scale: 0.12 }}
            animate={out ? { opacity: 0, scale: 1.35 } : { opacity: [0, 0.22, 0], scale: [0.12, 0.68, 1.05] }}
            style={{ transformBox: "view-box", transformOrigin: "1459px 352px" }}
            transition={{ duration: 1.2, delay: 0.68, ease: "easeOut" }}
          />

          {/* Yulduz yuqoridan tushib, o harfining markazida joylashadi. */}
          <motion.path
            d={LOGO_STAR}
            style={{ fill: "#e5c58f", transformBox: "view-box", transformOrigin: "1459px 352px" }}
            initial={reduce ? false : { opacity: 0, y: -72, scale: 0.28, rotate: -55 }}
            animate={out
              ? { opacity: 0, y: -18, scale: 1.35, rotate: 18 }
              : { opacity: 1, y: 0, scale: [0.28, 1.12, 1], rotate: [-55, 8, 0] }}
            transition={{ duration: out ? 0.32 : 0.92, delay: out ? 0 : 0.12, ease: EASE }}
          />

          {LOGO_PARTS.map((part, index) => (
            <motion.path
              key={part.id}
              d={part.d}
              fillRule="evenodd"
              variants={letters}
              custom={index}
              initial={reduce ? false : "hidden"}
              animate={out ? { opacity: 0, y: -3, filter: "blur(3px)" } : "show"}
              transition={out ? { duration: 0.22, ease: "easeIn" } : undefined}
            />
          ))}
        </motion.svg>
      </div>
    </motion.div>
  );
}
