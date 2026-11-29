import type { ReactNode } from "react";
import { proxied, type Thought } from "../lib/api";
import { useApp } from "../store";
import { AdminMenu } from "./AdminMenu";

/** Kitob muqovasi (2:3). */
export function Cover({ t, className = "" }: { t: Thought; className?: string }) {
  return (
    <div className={`relative aspect-[2/3] overflow-hidden rounded-[16px] bg-sand shadow-md ${className}`}>
      {t.image_url && <img src={proxied(t.image_url)} alt="" loading="lazy" className="h-full w-full object-cover" />}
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

/** Muqova + tagida sarlavha va daqiqa. `rank` bo‘lsa muqova burchagida katta raqam chiqadi. */
export function CoverCard({ t, onOpen, className = "w-[132px]", rank, admin = false }: { t: Thought; onOpen: () => void; className?: string; rank?: number; admin?: boolean }) {
  const { u, c } = useApp();
  return (
    <div className={`relative shrink-0 snap-start ${className}`}>
      <button className="block w-full text-left" onClick={onOpen}>
        <div className="relative">
          <Cover t={t} />
          {rank !== undefined && (
            <span className="absolute bottom-2 left-2 flex h-9 min-w-9 items-center justify-center rounded-full bg-black/60 px-2 text-[18px] font-semibold text-white" aria-label={`${rank}`}>{rank}</span>
          )}
        </div>
        <span className="mt-2 line-clamp-2 block text-[14px] font-semibold leading-snug">{c(t.title)}</span>
        <span className="mt-0.5 block text-[12px] text-muted">{t.read_minutes} {u("daqiqa o‘qish")}</span>
      </button>
      {admin && <Admin t={t} />}
    </div>
  );
}

/** Gorizontal aylantiriladigan javon. */
export function Shelf({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-9" aria-label={title}>
      <h2 className="px-5 text-[18px] font-semibold">{title}</h2>
      <div className="no-scrollbar mt-3 flex snap-x gap-3 overflow-x-auto px-5 pb-1">{children}</div>
    </section>
  );
}

/** Ixcham qator: chapda kichik muqova, o‘ngda sarlavha. */
export function CompactRow({ t, onOpen }: { t: Thought; onOpen: () => void }) {
  const { u, c } = useApp();
  return (
    <button onClick={onOpen} className="glass flex w-full items-center gap-3 rounded-[20px] p-2.5 text-left">
      <Cover t={t} className="w-[52px] shrink-0 !rounded-[10px]" />
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 block text-[16px] font-semibold leading-snug">{c(t.title)}</span>
        <span className="mt-1 block text-[12px] text-muted">{t.read_minutes} {u("daqiqa o‘qish")}</span>
      </span>
    </button>
  );
}

/** Sizga tavsiya: bitta katta muqova. */
export function Hero({ t, onOpen }: { t: Thought; onOpen: () => void }) {
  const { u, c } = useApp();
  return (
    <section className="px-5 pt-3" aria-label={u("Sizga tavsiya")}>
      <p className="text-center text-[12px] font-semibold uppercase tracking-[0.16em] text-clay">{u("Sizga tavsiya")}</p>
      <div className="relative mx-auto mt-4 w-[64%] max-w-[260px]">
        <button className="block w-full" onClick={onOpen} aria-label={c(t.title)}><Cover t={t} className="!rounded-[22px] shadow-xl" /></button>
        <Admin t={t} />
      </div>
      <h2 className="mt-5 text-balance text-center font-display text-[28px] font-semibold leading-[1.15]">{c(t.title)}</h2>
      <p className="mt-1.5 text-center text-[13px] text-muted">{t.read_minutes} {u("daqiqa o‘qish")}</p>
      <button onClick={onOpen} className="mx-auto mt-4 flex min-h-[48px] items-center rounded-full bg-clay px-8 text-[15px] font-bold text-onclay">{u("O‘qish")}</button>
    </section>
  );
}
