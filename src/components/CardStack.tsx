import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Short } from "../lib/api";
import { safeUrl } from "../lib/cards";
import { useApp } from "../store";

const PAPER = ["#f3f0e9", "#eeece5", "#f2eee8", "#eaece8", "#f1ede7", "#eeedf0"];
const INK = "#202638";
const MUTED = "#777b83";

/** Minimal editorial cards with topic-neutral abstract artwork and dot pagination. */
export function CardStack({ s }: { s: Short }) {
  const { u, c } = useApp();
  const reduce = useReducedMotion();
  const texts = s.cards ?? [];
  const hasSrc = !!s.source_title;
  const total = texts.length + (hasSrc ? 1 : 0);
  const last = total - 1;
  const [cur, setCur] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const dragged = useRef(false);
  const url = safeUrl(s.source_url);
  const isSrc = (i: number) => hasSrc && i === texts.length;
  const bg = PAPER[cur % PAPER.length];

  const go = (i: number) => {
    if (i < 0 || i > last || i === cur) return;
    setDir(i > cur ? 1 : -1);
    setCur(i);
  };

  const onTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragged.current) { dragged.current = false; return; }
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX - r.left < r.width * 0.28) go(cur - 1);
    else go(cur + 1);
  };

  const source = isSrc(cur);
  const long = !source && (texts[cur]?.length ?? 0) > 125;

  return (
    <div className="absolute inset-0 flex flex-col px-4 pb-5 pt-14">
      <div className="relative min-h-0 flex-1">
        <AnimatePresence initial={false} custom={dir}>
          <motion.div
            key={cur}
            custom={dir}
            drag="x"
            dragDirectionLock
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.32}
            onDragStart={() => { dragged.current = true; }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60 || info.velocity.x < -500) go(cur + 1);
              else if (info.offset.x > 60 || info.velocity.x > 500) go(cur - 1);
              window.setTimeout(() => { dragged.current = false; }, 0);
            }}
            onClick={onTap}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") go(cur + 1);
              else if (e.key === "ArrowLeft") go(cur - 1);
              else if (e.key === "ArrowRight") go(cur + 1);
            }}
            role="button"
            tabIndex={0}
            aria-label={u("Kartani almashtirish")}
            initial={{ opacity: 0, x: dir * 44 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -44 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 280, damping: 30 }}
            className="absolute inset-0 flex flex-col overflow-hidden rounded-[24px] border border-[#d9d5cc] px-7 pb-6 pt-7 shadow-[0_18px_50px_rgba(12,18,40,0.18)]"
            style={{ background: bg, color: INK, touchAction: "pan-y" }}
          >
            <div aria-hidden="true" className="pointer-events-none absolute -right-8 top-20 h-52 w-52 rounded-full opacity-[0.17]"
              style={{ transform: `rotate(${cur * 23}deg)`, background: "radial-gradient(circle at 35% 35%, #8b806e 0 1px, transparent 2px), radial-gradient(circle at center, transparent 0 35%, #8b806e 35.5% 36%, transparent 36.5% 53%, #8b806e 53.5% 54%, transparent 54.5%), conic-gradient(from 25deg, transparent 0 18%, #b4a58d 18.2% 18.7%, transparent 19% 48%, #b4a58d 48.2% 48.7%, transparent 49%)", backgroundSize: "14px 14px, auto, auto" }} />
            <div className="relative z-[1] flex items-center justify-between border-b border-[#202638]/15 pb-4">
              <span className="text-[10px] font-bold uppercase tracking-[0.22em]" style={{ color: MUTED }}>FIKRGOH</span>
              <span className="text-[10px] font-medium uppercase tracking-[0.16em]" style={{ color: MUTED }}>
                {source ? u("Manba") : u("Qisqa fikr")}
              </span>
            </div>

            {source ? (
              <div className="relative z-[1] flex flex-1 flex-col justify-center">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: MUTED }}>{u("Foydalanilgan manba")}</span>
                <p className="mt-5 font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.035em] text-balance">{c(s.source_title!)}</p>
                {s.source_author && <p className="mt-3 text-[15px]" style={{ color: MUTED }}>{c(s.source_author)}</p>}
                {url && (
                  <a href={url} target="_blank" rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    onPointerDownCapture={(e) => e.stopPropagation()}
                    className="mt-7 inline-flex min-h-[46px] items-center gap-2 self-start rounded-full px-5 text-[13px] font-semibold text-white"
                    style={{ background: INK }}>
                    {u("Manbani ochish")} <ArrowUpRight size={16} />
                  </a>
                )}
              </div>
            ) : (
              <div className="relative z-[1] flex flex-1 flex-col justify-center py-8">
                <p className={`font-display font-semibold leading-[1.22] tracking-[-0.035em] text-balance ${long ? "text-[25px]" : "text-[30px]"}`}>
                  {c(texts[cur] ?? "")}
                </p>
              </div>
            )}

            <div className="relative z-[1] flex items-center justify-between border-t border-[#202638]/15 pt-4">
              <span className="text-[10px] font-medium uppercase tracking-[0.15em]" style={{ color: MUTED }}>
                {c(s.header || u("Bir fikr, bir qarash"))}
              </span>
              <span className="text-[10px] tracking-[0.12em]" style={{ color: MUTED }}>FIKRGOH / JOURNAL</span>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="absolute bottom-3 right-5 z-10 flex items-center justify-end gap-2" role="group" aria-label={u("Kartalar")}>
          {Array.from({ length: total }, (_, k) => (
            <button key={k} type="button" onClick={() => go(k)} aria-label={`${u("Karta")} ${k + 1}`} aria-current={k === cur ? "true" : undefined}
              className="flex h-8 items-center justify-center">
              <span className="block rounded-full transition-all duration-200"
                style={{ width: k === cur ? 17 : 6, height: 6, background: "#202638", opacity: k === cur ? 0.85 : 0.24 }} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
