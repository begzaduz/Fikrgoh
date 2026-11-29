import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { MAX_CARDS, MAX_CARD_CHARS } from "../lib/cards";

export type CardsValue = { header: string; cards: string[]; st: string; sa: string; su: string };
export const emptyCards = (): CardsValue => ({ header: "Bilasizmi?", cards: ["", ""], st: "", sa: "", su: "" });
export const cardsOk = (v: CardsValue) => v.cards.some((t) => t.trim().length >= 5);

const HEADERS = ["Bilasizmi?", "Fikr", "Maslahat", "Savol"];

/** Karta muharriri: sarlavha, kartalar (har biri bitta fikr), ixtiyoriy manba. Rasm va murakkab sozlamalar yo‘q. */
export function CardEditor({ v, set, u }: { v: CardsValue; set: (n: CardsValue) => void; u: (s: string) => string }) {
  const field = "w-full rounded-2xl border border-line bg-sand p-3 text-base text-ink placeholder:text-muted";
  const chip = (on: boolean) => `min-h-[40px] shrink-0 rounded-full border px-4 text-[13px] font-semibold ${on ? "border-clay bg-clay text-onclay" : "border-line text-muted"}`;
  const ctl = "flex h-9 w-9 items-center justify-center rounded-lg text-muted disabled:opacity-30";
  const setCards = (cards: string[]) => set({ ...v, cards });
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= v.cards.length) return;
    const n = [...v.cards];
    [n[i], n[j]] = [n[j]!, n[i]!];
    setCards(n);
  };

  return (
    <section className="space-y-3" aria-label={u("Kartalar")}>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label={u("Sarlavha belgisi")}>
        {HEADERS.map((h) => <button key={h} type="button" className={chip(v.header === h)} aria-pressed={v.header === h} onClick={() => set({ ...v, header: h })}>{u(h)}</button>)}
      </div>
      <input className={field} value={v.header} maxLength={24} onChange={(e) => set({ ...v, header: e.target.value })} placeholder={u("Sarlavha belgisi")} aria-label={u("Sarlavha belgisi")} />

      {v.cards.map((t, i) => (
        <div key={i} className="rounded-2xl border border-line p-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-[12px] font-semibold text-muted">{u("Karta")} {i + 1}</span>
            <span className="flex items-center">
              <button type="button" className={ctl} disabled={i === 0} onClick={() => move(i, -1)} aria-label={u("Yuqoriga")}><ArrowUp size={15} /></button>
              <button type="button" className={ctl} disabled={i === v.cards.length - 1} onClick={() => move(i, 1)} aria-label={u("Pastga")}><ArrowDown size={15} /></button>
              <button type="button" className={ctl} disabled={v.cards.length === 1} onClick={() => setCards(v.cards.filter((_, k) => k !== i))} aria-label={u("Kartani o‘chirish")}><Trash2 size={15} /></button>
            </span>
          </div>
          <textarea value={t} maxLength={MAX_CARD_CHARS} onChange={(e) => setCards(v.cards.map((x, k) => (k === i ? e.target.value : x)))}
            aria-label={`${u("Karta")} ${i + 1}`} placeholder={u("Bitta qisqa fikr")} className={`${field} mt-1 min-h-[88px] resize-none`} />
          <p className="mt-1 text-right text-[11px] text-muted tabular-nums">{t.length} / {MAX_CARD_CHARS}</p>
        </div>
      ))}
      <button type="button" disabled={v.cards.length >= MAX_CARDS} onClick={() => setCards([...v.cards, ""])}
        className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-sand px-4 text-[13px] font-semibold disabled:opacity-40"><Plus size={16} /> {u("Karta qo‘shish")}</button>

      <p className="pt-1 text-[12px] font-semibold text-muted">{u("Manba (ixtiyoriy)")}</p>
      <input className={field} value={v.st} maxLength={120} onChange={(e) => set({ ...v, st: e.target.value })} placeholder={u("Kitob yoki maqola nomi")} aria-label={u("Manba")} />
      <input className={field} value={v.sa} maxLength={80} onChange={(e) => set({ ...v, sa: e.target.value })} placeholder={u("Muallif")} aria-label={u("Muallif")} />
      <input className={field} value={v.su} inputMode="url" onChange={(e) => set({ ...v, su: e.target.value })} placeholder="https://…" aria-label={u("Havola")} />
    </section>
  );
}
