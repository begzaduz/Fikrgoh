import type { CSSProperties, ReactNode } from "react";
import { motion } from "framer-motion";
import { Bookmark, BookOpen, ChevronRight, Sparkles } from "lucide-react";
import { proxied, type Thought } from "../lib/api";
import { useApp } from "../store";
import { AdminMenu } from "./AdminMenu";

/** Kitob muqovasi (2:3): chap qirrasida "spine", ingichka kontur va yumshoq soya. */
export function Cover({ t, className = "", shadow = "shadow-[0_12px_26px_-10px_rgba(10,14,40,.5)]" }: { t: Thought; className?: string; shadow?: string }) {
  return (
    <div className={`relative aspect-[2/3] overflow-hidden rounded-l-[4px] rounded-r-[12px] bg-sand ${shadow} ${className}`}>
      {t.image_url && <img src={proxied(t.image_url)} alt="" loading="lazy" className="h-full w-full object-cover" />}
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-[9%] bg-gradient-to-r from-black/30 via-white/15 to-transparent" />
      <span aria-hidden="true" className="pages pointer-events-none absolute inset-y-0 right-0 w-[5%] opacity-70" />
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-black/10" />
    </div>
  );
}

/** Admin menyusi (tahrirlash / o‘chirish). Gorizontal qatorlarda ishlatilmaydi: aylantirish uni kesib qo‘yadi. */
function Admin({ t }: { t: Thought }) {
  const { canWrite, setComposer, remove } = useApp();
  if (!canWrite) return null;
  return (
    <div className="absolute right-1.5 top-1.5 z-10">
      <AdminMenu light onDelete={() => remove("thought", t.id)}
        onEdit={() => setComposer({ mode: "edit", kind: "thought", id: t.id, category: t.category, title: t.title, body: t.body, image_url: t.image_url ?? null, format: t.format ?? "article", blocks: t.blocks ?? null })} />
    </div>
  );
}

/** Muqova + tagida sarlavha va daqiqa. */
export function CoverCard({ t, onOpen, className = "w-[124px]", admin = false, plank = false }: { t: Thought; onOpen: () => void; className?: string; admin?: boolean; plank?: boolean }) {
  const { u, c } = useApp();
  return (
    <div className={`relative shrink-0 snap-start ${className}`}>
      <button className="block w-full text-left" onClick={onOpen}>
        <div className="relative">
          <Cover t={t} />
          {plank && <span aria-hidden="true" className="plank absolute -left-[7px] -right-[7px] top-full" />}
        </div>
        <span className="mt-4 line-clamp-2 block text-[14px] font-semibold leading-snug">{c(t.title)}</span>
        <span className="mt-0.5 block text-[12px] text-muted">{t.read_minutes} {u("daqiqa o‘qish")}</span>
      </button>
      {admin && <Admin t={t} />}
    </div>
  );
}

/** Reyting kartasi: muqova orqasida katta konturli raqam. */
export function RankCard({ t, rank, onOpen, plank = false }: { t: Thought; rank: number; onOpen: () => void; plank?: boolean }) {
  const { u, c } = useApp();
  return (
    <div className="relative w-[158px] shrink-0 snap-start">
      <button className="block w-full text-left" onClick={onOpen}>
        <div className="flex items-end">
          <span aria-hidden="true" className="-mr-3.5 w-[60px] shrink-0 select-none text-right font-display leading-[0.78]"
            style={{ fontSize: 76, fontWeight: 700, letterSpacing: "-0.08em", color: "transparent", WebkitTextStroke: "2px var(--clay)" }}>{rank}</span>
          <div className="relative z-10 w-[112px] shrink-0">
            <Cover t={t} className="w-full" />
            {plank && <span aria-hidden="true" className="plank absolute -left-[7px] -right-[7px] top-full" />}
          </div>
        </div>
        <span className="ml-[46px] mt-4 line-clamp-2 block w-[112px] text-[14px] font-semibold leading-snug">{c(t.title)}</span>
        <span className="ml-[46px] mt-0.5 block text-[12px] text-muted">{t.read_minutes} {u("daqiqa o‘qish")}</span>
      </button>
    </div>
  );
}

/** Bo‘lim sarlavhasi: yengil shrift va kichik izoh. */
export function SectionHead({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="px-5">
      <h2 className="font-display text-[26px] leading-none">{title}</h2>
      {hint && <p className="mt-1.5 text-[13px] text-muted">{hint}</p>}
    </div>
  );
}

/** Gorizontal aylantiriladigan javon. */
export function Shelf({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="mt-11" aria-label={title}>
      <SectionHead title={title} hint={hint} />
      <div className="no-scrollbar mt-4 flex snap-x gap-3.5 overflow-x-auto px-5 pb-2">{children}</div>
    </section>
  );
}

/** Bitta shisha karta ichida chiziq bilan ajratilgan qatorlar (kichik muqova, sarlavha, daqiqa). */
export function RowList({ items, onOpen }: { items: Thought[]; onOpen: (t: Thought) => void }) {
  const { u, c } = useApp();
  return (
    <div className="overflow-hidden rounded-[26px]">
      {items.map((t, i) => (
        <button key={t.id} onClick={() => onOpen(t)} className={`flex w-full items-center gap-3.5 p-3.5 text-left ${i > 0 ? "border-t border-line" : ""}`}>
          <Cover t={t} className="w-[46px] shrink-0 !rounded-r-[8px]" shadow="shadow-[0_6px_14px_-6px_rgba(10,14,40,.5)]" />
          <span className="min-w-0 flex-1">
            <span className="line-clamp-2 block text-[16px] font-semibold leading-snug">{c(t.title)}</span>
            <span className="mt-1 block text-[12px] text-muted">{t.read_minutes} {u("daqiqa o‘qish")}</span>
          </span>
          <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

/** Sizga tavsiya: xira nurli fon, katta muqova, ingichka sarlavha. */
export function Hero({ t, onOpen }: { t: Thought; onOpen: () => void }) {
  const { u, c, react } = useApp();
  const mask = "linear-gradient(to bottom, transparent 0%, #000 35%, #000 60%, transparent 100%)";
  return (
    <section className="relative mx-3 mt-1 overflow-hidden rounded-[32px] border border-line px-5 pb-7 pt-4" aria-label={u("Sizga tavsiya")}>
      {t.image_url && (
        <img src={proxied(t.image_url)} alt="" aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[440px] w-full scale-125 object-cover opacity-40 blur-2xl"
          style={{ WebkitMaskImage: mask, maskImage: mask }} />
      )}
      <div className="relative">
        <p className="flex items-center justify-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-clay">
          <Sparkles size={13} aria-hidden="true" /> {u("Sizga tavsiya")}
        </p>
        <motion.div className="relative mx-auto mt-5 w-[58%] max-w-[236px]"
          initial={{ opacity: 0, y: 18, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
          <button className="block w-full" onClick={onOpen} aria-label={c(t.title)}>
            <Cover t={t} className="!rounded-r-[18px] !rounded-l-[6px]" shadow="shadow-[0_32px_60px_-18px_rgba(10,14,40,.65)]" />
          </button>
          <span aria-hidden="true" className="plank absolute -left-[18%] -right-[18%] top-full" />
          <Admin t={t} />
        </motion.div>
        <h2 className="mx-auto mt-10 max-w-[400px] text-balance text-center font-display text-[32px] leading-[1.1]">{c(t.title)}</h2>
        <p className="mt-2.5 text-center text-[13px] text-muted">{t.read_minutes} {u("daqiqa o‘qish")}</p>
        <div className="mt-5 flex items-center justify-center gap-2.5">
          <button onClick={onOpen} className="flex min-h-[50px] items-center gap-2 rounded-full bg-clay px-8 text-[15px] font-bold text-onclay shadow-lg">
            <BookOpen size={18} aria-hidden="true" /> {u("O‘qish")}
          </button>
          <button onClick={() => react(t, "save")} aria-label={u("Saqlash")} aria-pressed={t.saved}
            className="glass flex h-[50px] w-[50px] items-center justify-center rounded-full">
            <Bookmark size={19} fill={t.saved ? "currentColor" : "none"} />
          </button>
        </div>
      </div>
    </section>
  );
}

/** Bosh sahifa bo‘limi: kitob javoni paneli. */
export function Panel({ title, hint, no, tone = "glass", row = true, children }: {
  title: string; hint?: string; no?: string; tone?: "glass" | "deep" | "night"; row?: boolean; children: ReactNode;
}) {
  const night = tone === "night";
  const style = night ? ({ color: "#fff", "--ink": "#fff", "--muted": "rgba(255,255,255,.72)", "--clay": "#8ef0e0",
    "--line": "rgba(255,255,255,.18)", "--sand": "rgba(255,255,255,.12)" } as CSSProperties) : undefined;
  return (
    <section aria-label={title} style={style}
      className={`mx-3 mt-4 rounded-[32px] px-4 pb-5 pt-5 ${night ? "featured" : tone === "deep" ? "panel-deep" : "glass"}`}>
      <div className="flex items-baseline justify-between px-1">
        <h2 className="font-display text-[26px] leading-none">{title}</h2>
        {no && <span className="text-[12px] font-semibold tabular-nums text-muted">{no}</span>}
      </div>
      {hint && <p className="mt-1.5 px-1 text-[13px] text-muted">{hint}</p>}
      {row
        ? <div className="no-scrollbar -mx-4 mt-5 flex snap-x gap-3.5 overflow-x-auto px-5 pb-5 pt-1">{children}</div>
        : <div className="mt-5">{children}</div>}
    </section>
  );
}

