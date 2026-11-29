import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { CompactRow, CoverCard, Hero, Shelf } from "../components/Covers";
import { Reader } from "../components/Reader";
import { getFeed, type Thought } from "../lib/api";
import { tg } from "../lib/tg";
import { useApp } from "../store";

/** Tavsiya qilingan fikr: ilova ochilganda bir marta tanlanadi, tablar almashganda o‘zgarmaydi (qayta ochilganda yangisi). */
let heroId: number | null = null;

export function Home() {
  const { thoughts, top, hasMore, loadMore, markRead, injectThought, pendingOpen, clearOpen, history, u } = useApp();
  const [openId, setOpenId] = useState<number | null>(null);
  const [searchOn, setSearchOn] = useState(false);
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<Thought[]>([]);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const seq = useRef(0);
  const term = q.trim();
  const searching = term.length >= 2;
  const open = thoughts.find((t) => t.id === openId) ?? null;

  // Faqat muqovasi bor fikrlar bosh sahifada chiqadi.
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

  const popular = useMemo(() => (top.length ? top : [...covered].sort((a, b) => b.likes - a.likes).slice(0, 10)), [top, covered]);
  const newest = useMemo(() => covered.slice(0, 10), [covered]);
  const quick = useMemo(() => covered.filter((t) => t.read_minutes <= 3).slice(0, 5), [covered]);
  const saved = useMemo(() => covered.filter((t) => t.saved), [covered]);

  // Qidiruv: yozganingiz sari natijalar chiqadi.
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

  // Boshqa sahifadan so‘ralgan fikrni ochish (Saqlanganlar).
  useEffect(() => {
    if (pendingOpen !== null) { setOpenId(pendingOpen); clearOpen(); }
  }, [pendingOpen, clearOpen]);

  // Fikr ochilganda o‘qilgan deb yoziladi (profil: ketma-ket kunlar, belgilar).
  useEffect(() => { if (openId !== null) markRead(openId); }, [openId, markRead]);

  // Telegram "Orqaga" tugmasi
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
    <div className="pb-8 pt-1">
      <div className="px-5">
        {searchOn ? (
          <label className="glass flex h-[52px] items-center gap-3 rounded-full pl-5 pr-2 focus-within:border-clay">
            <Search size={19} className="shrink-0 text-muted" aria-hidden="true" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={u("Fikrlardan qidirish")} aria-label={u("Qidirish")}
              enterKeyHint="search" autoComplete="off" className="min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-muted focus-visible:outline-none" />
            <button onClick={closeSearch} aria-label={u("Yopish")} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted"><X size={18} /></button>
          </label>
        ) : (
          <div className="flex justify-end">
            <button onClick={() => setSearchOn(true)} aria-label={u("Qidirish")} className="glass flex h-11 w-11 items-center justify-center rounded-full"><Search size={19} /></button>
          </div>
        )}
      </div>

      {searching ? (
        <div className="mt-4 grid gap-2.5 px-5">
          {state === "loading" && [0, 1].map((i) => <div key={i} className="glass h-[88px] animate-pulse rounded-[20px]" />)}
          {state === "error" && <p className="mt-6 text-center text-[15px] text-muted">{u("Qidirib bo‘lmadi. Internetni tekshiring.")}</p>}
          {state === "done" && rows.length === 0 && <p className="mt-6 text-center text-[15px] text-muted">{u("Hech narsa topilmadi.")}</p>}
          {state === "done" && rows.map((t) => <CompactRow key={t.id} t={t} onOpen={() => pick(t)} />)}
        </div>
      ) : (
        <>
          {hero
            ? <Hero t={hero} onOpen={() => pick(hero)} />
            : <p className="mt-10 px-5 text-center text-sm text-muted">{u("Hozircha fikr topilmadi.")}</p>}

          {popular.length > 0 && (
            <Shelf title={u("Eng ko‘p o‘qilgan")}>
              {popular.map((t, i) => <CoverCard key={t.id} t={t} rank={i + 1} className="w-[148px]" onOpen={() => pick(t)} />)}
            </Shelf>
          )}

          {newest.length > 0 && (
            <Shelf title={u("Yangi qo‘shilgan")}>
              {newest.map((t) => <CoverCard key={t.id} t={t} className="w-[118px]" onOpen={() => pick(t)} />)}
            </Shelf>
          )}

          {quick.length > 0 && (
            <section className="mt-9 px-5" aria-label={u("3 daqiqada o‘qing")}>
              <h2 className="text-[18px] font-semibold">{u("3 daqiqada o‘qing")}</h2>
              <div className="mt-3 grid gap-2.5">{quick.map((t) => <CompactRow key={t.id} t={t} onOpen={() => pick(t)} />)}</div>
            </section>
          )}

          {saved.length > 0 && (
            <Shelf title={u("Siz saqlaganlar")}>
              {saved.map((t) => <CoverCard key={t.id} t={t} className="w-[118px]" onOpen={() => pick(t)} />)}
            </Shelf>
          )}

          {covered.length > 0 && (
            <section className="mt-9 px-5" aria-label={u("Hammasi")}>
              <h2 className="text-[18px] font-semibold">{u("Hammasi")}</h2>
              <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-5">
                {covered.map((t) => <CoverCard key={t.id} t={t} className="w-full" admin onOpen={() => pick(t)} />)}
              </div>
              {hasMore && (
                <button className="glass mx-auto mt-6 flex min-h-[48px] items-center rounded-full px-6 text-[14px] font-semibold" onClick={loadMore}>{u("Yana ko‘rsatish")}</button>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
