import type { CSSProperties, ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { proxied, type Thought } from "../lib/api";
import { useApp } from "../store";
import { AdminMenu } from "./AdminMenu";
import { catLabel } from "./ThoughtCard";
import { TopicIcon } from "./TopicIcon";

/** Kitob muqovasi (2:3): chap qirrasida "spine", ingichka kontur va yumshoq soya. */
export function CoverArt({ url, className = "", shadow = "shadow-[0_12px_26px_-10px_rgba(10,14,40,.5)]" }: { url?: string | null; className?: string; shadow?: string }) {
  return (
    <div className={`relative aspect-[2/3] overflow-hidden rounded-[5px] bg-sand ${shadow} ${className}`}>
      {url && <img src={proxied(url)} alt="" loading="lazy" className="h-full w-full object-cover" />}
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-px bg-white/30" />
      
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-black/10" />
    </div>
  );
}

export function Cover({ t, className = "", shadow }: { t: Thought; className?: string; shadow?: string }) {
  return <CoverArt url={t.image_url} className={className} {...(shadow ? { shadow } : {})} />;
}

/** Admin menyusi (tahrirlash / o‘chirish). Gorizontal qatorlarda ishlatilmaydi: aylantirish uni kesib qo‘yadi. */
function Admin({ t }: { t: Thought }) {
  const { canWrite, setComposer, remove } = useApp();
  if (!canWrite) return null;
  return (
    <div className="absolute right-1.5 top-1.5 z-10">
      <AdminMenu light onDelete={() => remove("thought", t.id)}
        onEdit={() => setComposer({ mode: "edit", kind: "thought", id: t.id, category: t.category, title: t.title, body: t.body, image_url: t.image_url ?? null, format: t.format ?? "article", blocks: t.blocks ?? null, book_id: t.book_id ?? null })} />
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
          
        </div>
        <span className="mt-2.5 line-clamp-2 text-[12px] font-semibold leading-snug">{c(t.title)}</span>
        <span className="mt-0.5 block text-[11px] text-muted">{t.read_minutes} {u("daqiqa o‘qish")}</span>
      </button>
      {admin && <Admin t={t} />}
    </div>
  );
}

/** Reyting kartasi: muqova orqasida katta konturli raqam. */
export function RankCard({ t, rank, onOpen, plank = false }: { t: Thought; rank: number; onOpen: () => void; plank?: boolean }) {
  const { u, c } = useApp();
  return (
    <div className="relative w-[142px] shrink-0 snap-start">
      <button className="block w-full text-left" onClick={onOpen}>
        <div className="flex items-end">
          <span aria-hidden="true" className="-mr-3.5 w-[52px] shrink-0 select-none text-right font-display leading-[0.78]"
            style={{ fontSize: 66, fontWeight: 700, letterSpacing: "-0.08em", color: "transparent", WebkitTextStroke: "2px var(--clay)" }}>{rank}</span>
          <div className="relative z-10 w-[100px] shrink-0">
            <Cover t={t} className="w-full" />
            {plank && <span aria-hidden="true" className="plank absolute -left-[7px] -right-[7px] top-full" />}
          </div>
        </div>
        <span className="ml-[46px] mt-4 line-clamp-2 w-[100px] text-[13px] font-semibold leading-snug">{c(t.title)}</span>
        <span className="ml-[46px] mt-0.5 block text-[12px] text-muted">{t.read_minutes} {u("daqiqa o‘qish")}</span>
      </button>
    </div>
  );
}

/** Bo‘lim sarlavhasi: yengil shrift va kichik izoh. */
export function SectionHead({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="px-5">
      <h2 className="font-display text-[23px] leading-tight">{title}</h2>
      {hint && <p className="mt-1 text-[12px] text-muted">{hint}</p>}
    </div>
  );
}

/** Gorizontal aylantiriladigan javon. */
export function Shelf({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="mt-9" aria-label={title}>
      <SectionHead title={title} hint={hint} />
      <div className="no-scrollbar mt-4 flex snap-x gap-3.5 overflow-x-auto px-5 pb-2">{children}</div>
    </section>
  );
}

/** Ixcham uch ustunli muqova tarmog‘i; jadval ko‘rinishidagi qatorlarsiz. */
export function RowList({ items, onOpen }: { items: Thought[]; onOpen: (t: Thought) => void }) {
  return (
    <div className="grid grid-cols-3 gap-x-3 gap-y-5">
      {items.map((t) => (
        <CoverCard key={t.id} t={t} onOpen={() => onOpen(t)} className="w-full" />
      ))}
    </div>
  );
}

/** Kartadagi qisqa tavsif: bo‘shliqlar tozalanadi va ~90 belgida so‘z chegarasida kesiladi (uzun matn kartani buzmasligi uchun). */
function excerpt(text: string, max = 90): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), 40)).replace(/[\s,.;:—-]+$/, "") + "…";
}

/** Tavsiya: sarlavha chizig‘i bilan, shisha karta ichida muqova, matn va firuza tugma. */
export function Hero({ t, onOpen }: { t: Thought; onOpen: () => void }) {
  const { u, c } = useApp();
  const lead = excerpt(c(t.body));
  return (
    <section className="mt-5 px-5" aria-label={u("Tavsiya etamiz")}>
      <div className="flex items-center gap-4">
        <h2 className="font-display text-[20px]">{u("Tavsiya etamiz")}</h2>
        <span className="h-px flex-1 bg-[var(--line)]" aria-hidden="true" />
      </div>
      <motion.div className="relative mt-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
        <button onClick={onOpen} aria-label={c(t.title)} className="glass flex w-full items-center gap-4 rounded-[28px] p-4 text-left">
          <Cover t={t} className="w-[100px] shrink-0" />
          <span className="min-w-0 flex-1 pb-10">
            <span className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-clay"><TopicIcon category={t.category} size={15} />{catLabel(t.category, u, c)}</span>
            {t.book_title && <span className="mb-1 block truncate text-[12px] text-muted">{c(t.book_title)}{t.book_author ? ` · ${c(t.book_author)}` : ""}</span>}
            <span className="line-clamp-2 font-display text-[28px] leading-[1.08]">{c(t.title)}</span>
            <span className="mt-2 line-clamp-2 text-[14px] leading-snug text-muted">{lead}</span>
          </span>
        </button>
        <span aria-hidden="true" className="pointer-events-none absolute bottom-4 right-4 flex h-12 w-12 items-center justify-center rounded-full bg-clay text-onclay"><ArrowRight size={20} /></span>
        <Admin t={t} />
      </motion.div>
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

