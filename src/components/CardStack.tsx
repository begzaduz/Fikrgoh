import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Short } from "../lib/api";
import { safeUrl } from "../lib/cards";
import { useApp } from "../store";

const SURFACE = ["#f6f0e6", "#e2ecf8", "#f0e3f0", "#e2f3ea", "#f8e7da", "#e9e7f8"];
const INK = "#14172b";

/**
 * "Qatlam": karta bosilganda keyingisi pastdan chiqadi, oldingilari esa yupqa chiziqqa aylanib tepada qatlam bo‘lib to‘planadi.
 * Chiziqni bosing — o‘sha kartaga qaytasiz. Oxirgi karta (bor bo‘lsa) — manba.
 */
export function CardStack({ s }: { s: Short }) {
  const { u, c } = useApp();
  const texts = s.cards ?? [];
  const hasSrc = !!s.source_title;
  const total = texts.length + (hasSrc ? 1 : 0);
  const [cur, setCur] = useState(0);
  const last = total - 1;
  const url = safeUrl(s.source_url);
  const isSrc = (i: number) => hasSrc && i === texts.length;
  const label = (i: number) => (isSrc(i) ? `${u("Manba")}: ${c(s.source_title!)}` : c(texts[i]!));
  const bg = (i: number) => SURFACE[i % SURFACE.length];
  const next = () => setCur((i) => Math.min(i + 1, last));
  const long = !isSrc(cur) && (texts[cur]?.length ?? 0) > 110;

  return (
    <div className="absolute inset-0 flex flex-col pb-6 pl-4 pr-[76px] pt-14">
      <p className="px-1 font-display text-[30px] leading-none text-white/90">{c(s.header || u("Bilasizmi?"))}</p>
      <div className="mt-4 flex min-h-0 flex-1 flex-col gap-2">
        {Array.from({ length: cur }, (_, k) => (
          <motion.button layout key={k} type="button" onClick={() => setCur(k)} aria-label={`${u("Karta")} ${k + 1}`}
            initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
            className="flex min-h-[46px] shrink-0 items-center gap-3 rounded-2xl px-4 text-left text-[14px] font-semibold"
            style={{ background: bg(k), color: INK }}>
            <span className="w-4 text-[12px] tabular-nums opacity-55">{k + 1}</span>
            <span className="truncate">{label(k)}</span>
          </motion.button>
        ))}
        <motion.div layout key={cur} initial={{ opacity: 0, y: 56 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}
          role={cur < last ? "button" : undefined} tabIndex={cur < last ? 0 : undefined} aria-label={cur < last ? u("Keyingi karta") : undefined}
          onClick={next} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") next(); }}
          className="relative flex min-h-0 flex-1 flex-col justify-center overflow-y-auto rounded-[28px] p-7"
          style={{ background: bg(cur), color: INK }}>
          {isSrc(cur) ? (
            <>
              <span className="text-[12px] font-semibold uppercase tracking-[0.16em] opacity-60">{u("Manba")}</span>
              <p className="mt-3 font-display text-[32px] font-semibold leading-[1.1] text-balance">{c(s.source_title!)}</p>
              {s.source_author && <p className="mt-2 text-[16px] opacity-70">{c(s.source_author)}</p>}
              {url && (
                <a href={url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}
                  className="mt-6 inline-flex min-h-[46px] items-center gap-1.5 self-start rounded-full px-5 text-[14px] font-semibold text-white" style={{ background: INK }}>
                  {u("Ochish")} <ArrowUpRight size={16} />
                </a>
              )}
            </>
          ) : (
            <p className={`font-display font-semibold leading-[1.15] text-balance ${long ? "text-[24px]" : "text-[32px]"}`}>{c(texts[cur]!)}</p>
          )}
          <span className="absolute bottom-4 left-7 right-7 flex items-center justify-between text-[12px] font-semibold opacity-55" aria-hidden="true">
            <span className="tabular-nums">{cur + 1} / {total}</span>
            {cur < last && <span>{u("Davom")} →</span>}
          </span>
        </motion.div>
      </div>
    </div>
  );
}
