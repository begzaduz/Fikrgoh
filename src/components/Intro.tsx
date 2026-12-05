import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { LOGO_MAIN, LOGO_STAR, LOGO_VIEWBOX } from "./Wordmark";

const EXIT_MS = 380;

export function Intro({ ready, onOpen, onEnter }: { ready: boolean; onOpen: () => void; onEnter: () => void }) {
  const reduce = useReducedMotion();
  const [out, setOut] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => setOut(true), reduce ? 80 : 2450);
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
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-hidden"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      data-intro=""
      role="img"
      aria-label="Fikrgoh"
      style={{ background: "linear-gradient(145deg, #171d2a 0%, #202838 52%, #121925 100%)" }}
    >
      <motion.svg
        viewBox={LOGO_VIEWBOX}
        className="block overflow-visible"
        style={{
          width: "min(58vw, 270px)",
          color: "#eee9df",
          filter: "drop-shadow(0 3px 16px rgba(0,0,0,.24))",
        }}
        initial={{ opacity: 0, scale: 0.94, y: 5 }}
        animate={out
          ? { opacity: 0, scale: 1.015, y: -3 }
          : reduce
            ? { opacity: 1, scale: 1, y: 0 }
            : { opacity: [0, 1, 1], scale: [0.94, 1, 1], y: [5, 0, 0] }}
        transition={{ duration: reduce ? 0.1 : 2.45, times: [0, 0.58, 1], ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
      >
        <path d={LOGO_MAIN} fill="currentColor" fillRule="evenodd" />
        <motion.path
          d={LOGO_STAR}
          fill="#d6b77f"
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          animate={reduce ? { rotate: 0 } : { rotate: [0, 0, 360, 360] }}
          transition={reduce
            ? { duration: 0 }
            : { duration: 7.5, times: [0, 0.72, 0.88, 1], repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.svg>
    </motion.div>
  );
}
