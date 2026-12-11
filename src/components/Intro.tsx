import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { LOGO_MAIN, LOGO_STAR, LOGO_VIEWBOX } from "./Wordmark";

const EXIT_MS = 420;

export function Intro({ ready, onOpen, onEnter }: { ready: boolean; onOpen: () => void; onEnter: () => void }) {
  const reduce = useReducedMotion();
  const [out, setOut] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => setOut(true), reduce ? 80 : 2350);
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
      transition={{ duration: 0.32, ease: "easeOut" }}
      data-intro=""
      role="img"
      aria-label="Fikrgoh"
      style={{
        background: "radial-gradient(ellipse at 50% 48%, #273044 0%, #1b2434 38%, #111925 100%)",
      }}
    >
      {!reduce && (
        <>
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[min(72vw,360px)] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ border: "1px solid rgba(214,183,127,.2)", boxShadow: "0 0 70px rgba(214,183,127,.08), inset 0 0 50px rgba(214,183,127,.035)" }}
            initial={{ opacity: 0, scale: 0.72 }}
            animate={out ? { opacity: 0, scale: 1.16 } : { opacity: [0, 0.7, 0.35], scale: [0.72, 1, 1.04] }}
            transition={{ duration: out ? 0.38 : 2.35, times: [0, 0.58, 1], ease: "easeOut" }}
          />
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[min(54vw,260px)] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ border: "1px solid rgba(238,233,223,.08)" }}
            initial={{ opacity: 0, scale: 1.18 }}
            animate={out ? { opacity: 0 } : { opacity: [0, 0.42, 0.18], scale: [1.18, 1, 0.98] }}
            transition={{ duration: 2.1, ease: "easeOut" }}
          />
        </>
      )}

      <motion.svg
        viewBox={LOGO_VIEWBOX}
        className="relative z-10 block overflow-visible"
        style={{
          width: "min(62vw, 286px)",
          color: "#eee9df",
          filter: "drop-shadow(0 5px 24px rgba(0,0,0,.3))",
        }}
        initial={{ opacity: 0, scale: 0.88, filter: "blur(7px)" }}
        animate={out
          ? { opacity: 0, scale: 1.035, filter: "blur(2px)" }
          : reduce
            ? { opacity: 1, scale: 1, filter: "blur(0px)" }
            : { opacity: [0, 1, 1], scale: [0.88, 1, 1], filter: ["blur(7px)", "blur(0px)", "blur(0px)"] }}
        transition={{ duration: reduce ? 0.1 : 1.65, times: [0, 0.72, 1], ease: [0.22, 1, 0.36, 1] }}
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
