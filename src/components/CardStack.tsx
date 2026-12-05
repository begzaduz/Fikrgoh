import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Short } from "../lib/api";
import { safeUrl } from "../lib/cards";
import { useApp } from "../store";

const INK = "#202638";
const MUTED = "#777b83";

/** Compact sticker-like editorial cards with swipe pagination. */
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
    <div className="absolute inset-0 flex items-center justify-center px-5 pb-2 pt-12">
      <div className="relative flex h-[70%] min-h-[350px] max-h-[570px] w-full max-w-[520px] items-center justify-center">
        {/* Yuzaga yopishtirilgan stickerning oq kesim konturi va ko‘tarilgan cheti. */}
        <div aria-hidden="true" className="absolute inset-x-1.5 bottom-[-5px] top-[5px] rounded-[25px_30px_24px_29px] bg-white shadow-[0_16px_32px_rgba(20,27,45,0.16),0_3px_7px_rgba(20,27,45,0.10)] rotate-[0.8deg]" />
        <div aria-hidden="true" className="absolute inset-x-2 bottom-[-2px] top-[2px] rounded-[24px_29px_23px_28px] border border-[#e9e5dc] bg-[#fffefa] -rotate-[0.35deg]" />

        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={cur}
            custom={dir}
            drag="x"
            dragDirectionLock
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.24}
            onDragStart={() => { dragged.current = true; }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -55 || info.velocity.x < -450) go(cur + 1);
              else if (info.offset.x > 55 || info.velocity.x > 450) go(cur - 1);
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
            initial={reduce
              ? { opacity: 0 }
              : { opacity: 0, y: 30, x: dir * 12, rotateY: dir * 7, rotateZ: dir * 3.2, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, x: 0, rotateY: 0, rotateZ: -0.45, scale: 1 }}
            whileDrag={{ scale: 0.975, rotateZ: 1.8, boxShadow: "0 26px 48px rgba(9,15,48,0.24)" }}
            exit={reduce
              ? { opacity: 0 }
              : { opacity: 0, y: -26, x: dir * -18, rotateY: dir * -8, rotateZ: dir * -4.5, scale: 0.94 }}
            transition={reduce
              ? { duration: 0 }
              : { type: "spring", stiffness: 260, damping: 25, mass: 0.85 }}
            className="absolute inset-0 flex flex-col overflow-hidden rounded-[22px_28px_23px_29px] border-[5px] border-white px-6 pb-7 pt-6 shadow-[0_13px_27px_rgba(9,15,48,0.13),inset_0_0_0_1px_rgba(80,72,55,0.07)] sm:px-8 sm:pt-7"
            style={{
              color: INK,
              touchAction: "pan-y",
              transformPerspective: 1100,
              transformStyle: "preserve-3d",
              backgroundColor: "#fffdf7",
              backgroundImage: "radial-gradient(rgba(105,91,68,0.055) 0.55px, transparent 0.7px), linear-gradient(145deg, rgba(255,255,255,0.96), rgba(247,243,233,0.96))",
              backgroundSize: "5px 5px, 100% 100%",
            }}
          >
            <div className="relative z-[1] flex items-center justify-between border-b border-[#202638]/15 pb-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.22em]" style={{ color: MUTED }}>FIKRGOH</span>
              <span className="text-[10px] font-medium uppercase tracking-[0.16em]" style={{ color: MUTED }}>
                {source ? u("Manba") : u("Kitobdan")}
              </span>
            </div>

            {source ? (
              <div className="relative z-[1] flex flex-1 flex-col justify-center">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ color: MUTED }}>{u("Foydalanilgan manba")}</span>
                <p className="mt-4 font-display text-[27px] font-semibold leading-[1.1] tracking-[-0.035em] text-balance sm:text-[30px]">{c(s.source_title!)}</p>
                {s.source_author && <p className="mt-3 text-[14px]" style={{ color: MUTED }}>{c(s.source_author)}</p>}
                {url && (
                  <a href={url} target="_blank" rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    onPointerDownCapture={(e) => e.stopPropagation()}
                    className="mt-5 inline-flex min-h-[42px] items-center gap-2 self-start rounded-full px-4 text-[12px] font-semibold text-white"
                    style={{ background: INK }}>
                    {u("Manbani ochish")} <ArrowUpRight size={15} />
                  </a>
                )}
              </div>
            ) : (
              <div className="relative z-[1] flex flex-1 flex-col justify-center py-5">
                <p className={`font-display font-medium leading-[1.2] tracking-[-0.04em] text-balance ${long ? "text-[22px] sm:text-[24px]" : "text-[26px] sm:text-[29px]"}`}>
                  {c(texts[cur] ?? "")}
                </p>
              </div>
            )}

            <div className="pointer-events-none absolute bottom-4 right-5 flex items-center gap-1.5" aria-hidden="true">
              {Array.from({ length: total }, (_, k) => (
                <span key={k} className="block rounded-full transition-all duration-200"
                  style={{ width: k === cur ? 15 : 5, height: 5, background: INK, opacity: k === cur ? 0.82 : 0.22 }} />
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
