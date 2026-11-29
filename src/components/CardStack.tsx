import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Play } from "lucide-react";
import type { Short } from "../lib/api";
import { safeUrl } from "../lib/cards";
import { useApp } from "../store";

const SURFACE = ["#e4dcd3", "#d6e2f3", "#eadbea", "#d7ecdf", "#f3e0d2", "#dedcf3"];
const INK = "#14172b";

/**
 * "Qatlam": orqada qiyshaygan kartalar turadi, tepada joriy karta.
 * Karta o‘ng qismini bosing yoki chapga suring — keyingisi; chap chetini bosing yoki o‘ngga suring — orqaga.
 * Pastdagi nuqtani bossangiz ham o‘sha kartaga o‘tasiz. Oxirgi karta (bor bo‘lsa) — manba.
 */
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
  const bg = (i: number) => SURFACE[i % SURFACE.length];

  const go = (i: number) => {
    if (i < 0 || i > last || i === cur) return;
    setDir(i > cur ? 1 : -1);
    setCur(i);
  };
  const long = !isSrc(cur) && (texts[cur]?.length ?? 0) > 110;

  const onTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragged.current) { dragged.current = false; return; }
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX - r.left < r.width * 0.3) go(cur - 1);
    else go(cur + 1);
  };

  return (
    <div className="absolute inset-0 flex flex-col pb-6 pl-4 pr-[76px] pt-14">
      <p className="px-1 font-display text-[30px] leading-none text-white/90">{c(s.header || u("Bilasizmi?"))}</p>
      <span className="sr-only" aria-live="polite">{cur + 1} / {total}</span>

      <div className="relative mt-5 min-h-0 flex-1">
        {/* Orqadagi qiyshaygan kartalar */}
        {cur < last - 1 && <div aria-hidden="true" className="absolute inset-x-1 -top-2 bottom-1 -rotate-[2.5deg] rounded-[30px] shadow-lg" style={{ background: bg(cur + 2) }} />}
        {cur < last && <div aria-hidden="true" className="absolute inset-x-0 -top-1 bottom-0 rotate-[1.5deg] rounded-[30px] shadow-lg" style={{ background: bg(cur + 1) }} />}

        <AnimatePresence initial={false} custom={dir}>
          <motion.div
            key={cur}
            custom={dir}
            drag="x"
            dragDirectionLock
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.4}
            onDragStart={() => { dragged.current = true; }}
            onDragEnd={(_, i) => {
              if (i.offset.x < -60 || i.velocity.x < -500) go(cur + 1);
              else if (i.offset.x > 60 || i.velocity.x > 500) go(cur - 1);
              window.setTimeout(() => { dragged.current = false; }, 0);
            }}
            onClick={onTap}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") go(cur + 1); else if (e.key === "ArrowLeft") go(cur - 1); }}
            role={cur < last ? "button" : undefined}
            tabIndex={cur < last ? 0 : undefined}
            aria-label={cur < last ? u("Keyingi karta") : undefined}
            initial={{ opacity: 0, x: dir * 60, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: dir * -60, scale: 0.97 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 30 }}
            className="absolute inset-0 flex flex-col overflow-y-auto rounded-[30px] px-7 pb-16 pt-12 shadow-xl"
            style={{ background: bg(cur), color: INK, touchAction: "pan-y" }}
          >
            {isSrc(cur) ? (
              <>
                <span className="text-[12px] font-semibold uppercase tracking-[0.16em] opacity-60">{u("Manba")}</span>
                <p className="mt-3 font-display text-[32px] font-semibold leading-[1.1] text-balance">{c(s.source_title!)}</p>
                {s.source_author && <p className="mt-2 text-[16px] opacity-70">{c(s.source_author)}</p>}
                {url && (
                  <a href={url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} onPointerDownCapture={(e) => e.stopPropagation()}
                    className="mt-6 inline-flex min-h-[46px] items-center gap-1.5 self-start rounded-full px-5 text-[14px] font-semibold text-white" style={{ background: INK }}>
                    {u("Ochish")} <ArrowUpRight size={16} />
                  </a>
                )}
              </>
            ) : (
              <p className={`font-display font-semibold leading-[1.2] text-balance ${long ? "text-[26px]" : "text-[30px]"}`}>{c(texts[cur]!)}</p>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Nuqtalar (karta ichida emas, shuning uchun surish bilan to‘qnashmaydi) */}
        <div className="absolute inset-x-0 bottom-3 z-10 flex items-center justify-center" style={{ color: INK }} role="group" aria-label={u("Kartalar")}>
          {Array.from({ length: total }, (_, k) => (
            <button key={k} type="button" onClick={() => go(k)} aria-label={`${u("Karta")} ${k + 1}`} aria-current={k === cur ? "true" : undefined}
              className="flex h-9 w-7 items-center justify-center">
              <span className="block h-3 w-3 rounded-full transition-opacity" style={{ background: "currentColor", opacity: k === cur ? 1 : 0.22 }} />
            </button>
          ))}
          {cur < last && <Play size={15} fill="currentColor" className="ml-1 opacity-30" aria-hidden="true" />}
        </div>
      </div>
    </div>
  );
}
