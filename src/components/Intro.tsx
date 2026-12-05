import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { LOGO_PARTS, LOGO_STAR, LOGO_VIEWBOX } from "./Wordmark";

const EXIT_MS = 420;
const TOTAL_MS = 3600;
const EASE = [0.22, 1, 0.36, 1] as const;
const LOGO_WIDTH = "min(58vw, 270px)";

export function Intro({ ready, onOpen, onEnter }: { ready: boolean; onOpen: () => void; onEnter: () => void }) {
  const reduce = useReducedMotion();
  const [out, setOut] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => setOut(true), reduce ? 80 : TOTAL_MS);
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
      transition={{ duration: 0.32, ease: "easeOut" }}
      data-intro=""
      role="img"
      aria-label="Fikrgoh"
      style={{
        background: "radial-gradient(ellipse at 50% 42%, #38291f 0%, #211a16 42%, #100f0e 100%)",
      }}
    >
      {/* Atmospheric library: abstract shelving, not a literal photo. */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0"
        initial={{ scale: 1.045, opacity: 0.72 }}
        animate={out ? { opacity: 0 } : { scale: 1, opacity: 1 }}
        transition={{ duration: 3.5, ease: "linear" }}
        style={{
          backgroundImage: [
            "linear-gradient(90deg, rgba(5,5,5,.76) 0%, transparent 17%, transparent 83%, rgba(5,5,5,.76) 100%)",
            "linear-gradient(180deg, rgba(0,0,0,.64) 0%, transparent 28%, rgba(0,0,0,.12) 54%, rgba(0,0,0,.8) 100%)",
            "repeating-linear-gradient(180deg, transparent 0px, transparent 112px, rgba(126,76,43,.38) 114px, rgba(18,12,9,.92) 121px, transparent 128px)",
            "repeating-linear-gradient(90deg, rgba(5,5,5,.74) 0px, rgba(5,5,5,.74) 7px, transparent 9px, transparent 66px)",
          ].join(","),
          backgroundSize: "100% 100%, 100% 100%, 100% 100%, 100% 100%",
          boxShadow: "inset 0 0 150px 55px rgba(0,0,0,.78)",
        }}
      />
      {/* Warm light falling into the quiet centre of the room. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(ellipse at 50% 46%, rgba(190,130,75,.18) 0%, rgba(130,78,43,.07) 24%, transparent 53%), linear-gradient(180deg, transparent 50%, rgba(0,0,0,.34) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: "linear-gradient(90deg, rgba(0,0,0,.38), transparent 28%, transparent 72%, rgba(0,0,0,.38))",
          backdropFilter: "blur(1.2px)",
        }}
      />

      {/* The star arrives first, then settles into the wordmark's 'o'. */}
      <motion.svg
        viewBox={LOGO_VIEWBOX}
        className="pointer-events-none absolute left-1/2 top-1/2 block overflow-visible"
        style={{
          width: LOGO_WIDTH,
          marginLeft: -135,
          marginTop: -35,
          color: "#d6b77f",
          filter: "drop-shadow(0 0 9px rgba(198,151,91,.22))",
        }}
        initial={{ opacity: 0, scale: 0.78, x: -67, y: 5 }}
        animate={out
          ? { opacity: 0, scale: 0.98 }
          : reduce
            ? { opacity: 1, scale: 1, x: -67, y: 0 }
            : {
                opacity: [0, 0, 1, 1, 1],
                scale: [0.78, 0.78, 1.08, 1, 1],
                x: [-67, -67, -67, -67, 0],
                y: [5, 5, 0, 0, 0],
              }}
        transition={{ duration: 3.05, times: [0, 0.35, 0.53, 0.72, 1], ease: EASE }}
        aria-hidden="true"
      >
        <motion.path d={LOGO_STAR} fill="currentColor" />
      </motion.svg>

      {/* Wordmark fades in cleanly; no extra particles or flying objects. */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.svg
          viewBox={LOGO_VIEWBOX}
          className="block overflow-visible"
          style={{
            width: LOGO_WIDTH,
            color: "#eee7dc",
            filter: "drop-shadow(0 3px 15px rgba(0,0,0,.5))",
          }}
          initial={{ opacity: 0, y: 7, scale: 0.985 }}
          animate={out
            ? { opacity: 0, scale: 1 }
            : reduce
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: [0, 0, 0, 1], y: [7, 7, 7, 0], scale: [0.985, 0.985, 0.985, 1] }}
          transition={{ duration: 3.15, times: [0, 0.67, 0.78, 1], ease: EASE }}
          aria-hidden="true"
        >
          {LOGO_PARTS.map((part) => <path key={part.id} d={part.d} fillRule="evenodd" />)}
        </motion.svg>
      </div>

      {/* A restrained warm glint under the mark gives it depth without looking glossy. */}
      <motion.div
        aria-hidden="true"
        className="absolute left-1/2 top-[calc(50%+48px)] h-px w-20 -translate-x-1/2"
        initial={{ opacity: 0, scaleX: 0.35 }}
        animate={out ? { opacity: 0 } : { opacity: [0, 0.42, 0.18], scaleX: [0.35, 1, 1] }}
        transition={{ duration: 2.1, delay: 1.15, ease: EASE }}
        style={{ background: "linear-gradient(90deg, transparent, rgba(204,164,111,.7), transparent)" }}
      />
    </motion.div>
  );
}
