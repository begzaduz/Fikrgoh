import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X, Sparkles, Clock3, ArrowRight } from "lucide-react";
import { CoverCard, Hero, Panel, RowList } from "../components/Covers";
import { Reader } from "../components/Reader";
import { Wordmark } from "../components/Wordmark";
import { getFeed, type Thought } from "../lib/api";
import { tg } from "../lib/tg";
import { useApp } from "../store";

/** Tavsiya qilingan fikr: ilova ochilganda bir marta tanlanadi. */
let heroId: number | null = null;

export function Home() {
  const { thoughts, top, hasMore, loadMore, markRead, injectThought, pendingOpen, clearOpen, history, u, c } = useApp();
  const [openId, setOpenId] = useState<number | null>(null);
  const [searchOn, setSearchOn] = useState(false);
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<Thought[]>([]);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const seq = useRef(0);
  const term = q.trim();
  const searching = term.length >= 2;
  const open = thoughts.find((t) => t.id === openId) ?? null;

  const covered = useMemo(() => thoughts.filter((t) => t.image_url), [thoughts]);
  const hero = useMemo(() => {
    const cur = covered.find((t) => t.id === heroId);
    if (cur) return cur;
    if (!covered.length) return null;
    const read = new Set(history.map((h) => h.thought_id));
    const fresh = covered.filter((t) => !read.has(t.id));
    const pool = fresh.length ? fresh : covered;
    const pick = pool[Math.floor(Math.random() * pool.length)]!;
    heroId = pick.id;
    return pick;
  }, [covered, history]);

  const popular = useMemo(() => (top.length ? top : [...covered].sort((a, b) => b.likes - a.likes)).slice(0, 10), [top, covered]);
  const newest = useMemo(() => [...covered].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 10), [covered]);
  const continueReading = useMemo(() => {
    const seen = new Set<number>();
    return history.flatMap((h) => {
      if (seen.has(h.thought_id)) return [];
      seen.add(h.thought_id);
      const found = thoughts.find((t) => t.id === h.thought_id && t.image_url);
      return found ? [found] : [];
    }).slice(0, 8);
  }, [history, thoughts]);
  const quick = useMemo(() => covered.filter((t) => t.read_minutes <= 3).slice(0, 8), [covered]);
  const categories = useMemo(() => {
    const groups = new Map<string, Thought[]>();
    for (const t of covered) {
      const key = t.category?.trim() || "Boshqa";
      groups.set(key, [...(groups.get(key) ?? []), t]);
    }
    return [...groups.entries()].filter(([, items]) => items.length >= 2).slice(0, 6);
  }, [covered]);

  useEffect(() => {
    const id = ++seq.current;
    if (term.length < 2) { setRows([]); setState("idle"); return; }
    setState("loading");
    const t = window.setTimeout(() => {
      getFeed(term)
        .then((r) => { if (id === seq.current) { setRows(r); setState("done"); } })
        .catch(() => { if (id === seq.current) setState("error"); });
    }, 300);
    return () => window.clearTimeout(t);
  }, [term]);

  const pick = (t: Thought) => { injectThought(t); setOpenId(t.id); };
  useEffect(() => {
    if (pendingOpen !== null) { setOpenId(pendingOpen); clearOpen(); }
  }, [pendingOpen, clearOpen]);
  useEffect(() => { if (openId !== null) markRead(openId); }, [openId, markRead]);
  useEffect(() => {
    const back = tg()?.BackButton;
    if (!back || !open) return;
    const close = () => setOpenId(null);
    back.show();
    back.onClick(close);
    return () => { back.offClick(close); back.hide(); };
  }, [open]);

  if (open) return <Reader t={open} onClose={() => setOpenId(null)} />;
  const closeSearch = () => { setQ(""); setSearchOn(false); };

  return (
    <div className="pb-10">
      <header className="sticky top-0 z-20 flex min-h-[58px] items-center gap-3 bg-[color-mix(in_srgb,var(--paper)_78%,transparent)] px-5 pb-2 pt-[calc(8px+var(--safe-top))] backdrop-blur-xl">
        {searchOn ? (
          <label className="glass flex h-[46px] min-w-0 flex-1 items-center gap-3 rounded-full pl-4 pr-1.5 focus-within:border-clay">
            <Search size={18} className="shrink-0 text-muted" aria-hidden="true" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={u("Fikrlardan qidirish")} aria-label={u("Qidirish")}
              enterKeyHint="search" autoComplete="off" className="min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-muted focus-visible:outline-none" />
            <button onClick={closeSearch} aria-label={u("Yopish")} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted"><X size={18} /></button>
          </label>
        ) : (
          <>
            <Wordmark spinStar className="h-[30px] w-auto" />
            <button onClick={() => setSearchOn(true)} aria-label={u("Qidirish")} className="glass ml-auto flex h-11 w-11 items-center justify-center rounded-full"><Search size={19} /></button>
          </>
        )}
      </header>

      {searching ? (
        <div className="mt-3 px-5">
          {state === "loading" && [0, 1].map((i) => <div key={i} className="glass mb-2.5 h-[78px] animate-pulse rounded-[22px]" />)}
          {state === "error" && <p className="mt-8 text-center text-[15px] text-muted">{u("Qidirib bo‘lmadi. Internetni tekshiring.")}</p>}
          {state === "done" && rows.length === 0 && <p className="mt-8 text-center text-[15px] text-muted">{u("Hech narsa topilmadi.")}</p>}
          {state === "done" && rows.length > 0 && <RowList items={rows} onOpen={pick} />}
        </div>
      ) : (
        <>
          <section className="mx-3 mt-3 rounded-[26px] border border-clay/25 bg-[color-mix(in_srgb,var(--clay)_9%,var(--paper))] px-4 py-4">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-clay">
              <Sparkles size={14} /> {u("Bugungi kashfiyot")}
            </div>
            <div className="mt-2 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-[19px] font-semibold leading-tight">{u("Bugun yangi bir fikr bilan tanishing")}</h2>
                <p className="mt-1 text-[13px] text-muted">{u("Siz uchun tanlangan materialni o‘qing")}</p>
              </div>
              <ArrowRight size={21} className="shrink-0 text-clay" />
            </div>
          </section>

          {hero && <Hero t={hero} onOpen={() => pick(hero)} />}

          {continueReading.length > 0 && (
            <Panel title={u("Davom ettiring")} hint={u("Oxirgi o‘qigan materiallaringiz")} no="01">
              {continueReading.map((t) => <CoverCard key={t.id} t={t} className="w-[118px]" onOpen={() => pick(t)} />)}
            </Panel>
          )}

          {popular.length > 0 && (
            <Panel tone="night" no="02" title={u("Siz uchun tanlandi")} hint={u("Ommabop va ko‘p o‘qilgan fikrlar")}>
              {popular.map((t) => <CoverCard key={t.id} t={t} className="w-[118px]" plank onOpen={() => pick(t)} />)}
            </Panel>
          )}

          {newest.length > 0 && (
            <Panel tone="deep" no="03" title={u("Yangi materiallar")} hint={u("Fikrgoh kutubxonasiga yaqinda qo‘shildi")}>
              {newest.map((t) => <CoverCard key={t.id} t={t} className="w-[118px]" plank onOpen={() => pick(t)} />)}
            </Panel>
          )}

          {categories.map(([category, items], i) => (
            <Panel key={category} no={String(i + 4).padStart(2, "0")} title={c(category)} hint={u("Yo‘nalish bo‘yicha tanlangan materiallar")}>
              {items.slice(0, 8).map((t) => <CoverCard key={t.id} t={t} className="w-[118px]" onOpen={() => pick(t)} />)}
            </Panel>
          ))}

          {quick.length > 0 && (
            <Panel row={false} no="10" title={u("Qisqa mutolaa")} hint={u("3 daqiqagacha o‘qiladigan fikrlar")}>
              <div className="mb-3 flex items-center gap-2 text-[12px] text-muted"><Clock3 size={14} /> {u("Vaqtingiz kam bo‘lsa")}</div>
              <RowList items={quick} onOpen={pick} />
            </Panel>
          )}

          {covered.length > 0 && (
            <Panel row={false} no="11" title={u("Kutubxonani kashf eting")} hint={u("Barcha materiallar")}>
              <div className="flex gap-3.5">
                <div className="min-w-0 flex-1 space-y-6">
                  {covered.filter((_, i) => i % 2 === 0).map((t) => <CoverCard key={t.id} t={t} className="w-full" admin onOpen={() => pick(t)} />)}
                </div>
                <div className="min-w-0 flex-1 space-y-6 pt-10">
                  {covered.filter((_, i) => i % 2 === 1).map((t) => <CoverCard key={t.id} t={t} className="w-full" admin onOpen={() => pick(t)} />)}
                </div>
              </div>
              {hasMore && <button className="glass mx-auto mt-8 flex min-h-[48px] items-center rounded-full px-6 text-[14px] font-semibold" onClick={loadMore}>{u("Yana ko‘rsatish")}</button>}
            </Panel>
          )}
        </>
      )}
    </div>
  );
}
