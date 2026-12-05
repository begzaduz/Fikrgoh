import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronRight, Flame, Search, Target, X } from "lucide-react";
import { CoverCard, Hero, RankCard, RowList, SectionHead, Shelf } from "../components/Covers";
import { Reader } from "../components/Reader";
import { catLabel } from "../components/ThoughtCard";
import { Wordmark } from "../components/Wordmark";
import { getFeed, type Thought } from "../lib/api";
import { tg } from "../lib/tg";
import { useApp } from "../store";

/** Tavsiya qilingan fikr: ilova ochilganda bir marta tanlanadi, tablar almashganda o‘zgarmaydi (qayta ochilganda yangisi). */
let heroId: number | null = null;

export function Home({ onProfile }: { onProfile: () => void }) {
  const { thoughts, top, stats, hasMore, loadMore, markRead, injectThought, pendingOpen, clearOpen, history, u, c } = useApp();
  const [openId, setOpenId] = useState<number | null>(null);
  const [searchOn, setSearchOn] = useState(false);
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<Thought[]>([]);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [cat, setCat] = useState<string | null>(null);
  const [catRows, setCatRows] = useState<Thought[] | null>(null);
  const seq = useRef(0);
  const term = q.trim();
  const searching = term.length >= 2;
  const open = thoughts.find((t) => t.id === openId) ?? null;

  // Faqat muqovasi bor fikrlar bosh sahifada chiqadi.
  const covered = useMemo(() => thoughts.filter((t) => t.image_url), [thoughts]);
  const topics = useMemo(() => [...new Set(covered.map((t) => t.category))], [covered]);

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

  const byReads = top.length > 0;
  const popular = useMemo(() => (byReads ? top : [...covered].sort((a, b) => b.likes - a.likes).slice(0, 10)).slice(0, 8), [top, covered, byReads]);
  const newest = useMemo(() => covered.slice(0, 10), [covered]);
  const quick = useMemo(() => covered.filter((t) => t.read_minutes <= 3).slice(0, 5), [covered]);
  const saved = useMemo(() => covered.filter((t) => t.saved), [covered]);
  const left = useMemo(() => covered.filter((_, i) => i % 2 === 0), [covered]);
  const right = useMemo(() => covered.filter((_, i) => i % 2 === 1), [covered]);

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

  // Yo‘nalish tanlanganda shu mavzudagi fikrlar bazadan olinadi (lentadagi 30 tadan ko‘p bo‘lishi mumkin).
  useEffect(() => {
    if (!cat) { setCatRows(null); return; }
    let live = true;
    setCatRows(null);
    getFeed("", 0, cat)
      .then((r) => { if (live) setCatRows(r.filter((t) => t.image_url)); })
      .catch(() => { if (live) setCatRows([]); });
    return () => { live = false; };
  }, [cat]);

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
    <div className="pb-10">
      {/* Sarlavha: logo chapda; o‘ngda ketma-ket kun va qidiruv. Aylantirganda tepada qoladi. */}
      <header className="sticky top-0 z-20 flex min-h-[56px] items-center gap-3 bg-[color-mix(in_srgb,var(--paper)_70%,transparent)] px-5 pb-2 pt-[calc(8px+var(--safe-top))] backdrop-blur-xl">
        {searchOn ? (
          <label className="glass flex h-[46px] min-w-0 flex-1 items-center gap-3 rounded-full pl-4 pr-1.5 focus-within:border-clay">
            <Search size={18} className="shrink-0 text-muted" aria-hidden="true" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={u("Fikrlardan qidirish")} aria-label={u("Qidirish")}
              enterKeyHint="search" autoComplete="off" className="min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-muted focus-visible:outline-none" />
            <button onClick={closeSearch} aria-label={u("Yopish")} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted"><X size={18} /></button>
          </label>
        ) : (
          <>
            <span className="relative inline-flex items-center">
              <Wordmark className="relative z-[1] h-[30px] w-auto" />
              <span className="fg-logo-snow" aria-hidden="true">
                {Array.from({ length: 12 }, (_, i) => <i key={i} />)}
                <span className="fg-logo-snowcap" />
              </span>
            </span>
            <div className="ml-auto flex items-center gap-2">
              <button onClick={onProfile} aria-label={u("Ketma-ket kun")}
                className="glass flex h-11 items-center gap-1.5 rounded-full px-3.5 text-[14px] font-semibold">
                <Flame size={18} className={stats?.today ? "text-spark" : "text-muted"} fill={stats?.today ? "currentColor" : "none"} aria-hidden="true" />
                {stats?.streak ?? 0}
              </button>
              <button onClick={() => setSearchOn(true)} aria-label={u("Qidirish")} className="glass flex h-11 w-11 items-center justify-center rounded-full"><Search size={19} /></button>
            </div>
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
          {/* Bugungi birinchi qadam: bosim yo‘q, yumshoq yo‘l-yo‘riq. */}
          {stats && hero && (
            <button onClick={() => pick(hero)} className="glass mx-5 mt-2 flex w-[calc(100%-40px)] items-center gap-3 rounded-[20px] px-4 py-3 text-left">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${stats.today ? "bg-clay text-onclay" : "bg-sand text-spark"}`}>
                {stats.today ? <Check size={18} strokeWidth={3} /> : <Target size={18} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{u("Bugungi birinchi qadam")}</span>
                <span className="block text-[15px] font-semibold">{stats.today ? u("Bugun o‘qildi") : u("Bugun 1 ta fikr o‘qing")}</span>
              </span>
              <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden="true" />
            </button>
          )}

          {hero
            ? <Hero t={hero} onOpen={() => pick(hero)} />
            : <p className="mt-16 px-5 text-center text-sm text-muted">{u("Hozircha fikr topilmadi.")}</p>}

          {topics.length > 1 && (
            <section className="mt-8" aria-label={u("Yo‘nalishlar")}>
              <SectionHead title={u("Yo‘nalishlar")} />
              <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto px-5" role="group" aria-label={u("Yo‘nalishlar")}>
                {topics.map((k) => (
                  <button key={k} aria-pressed={cat === k} onClick={() => setCat(cat === k ? null : k)}
                    className={`min-h-[40px] shrink-0 rounded-full px-4 text-[13px] font-semibold ${cat === k ? "bg-clay text-onclay" : "glass"}`}>
                    {catLabel(k, u, c)}
                  </button>
                ))}
              </div>
            </section>
          )}

          {cat ? (
            <div className="mt-5 px-5">
              {catRows === null
                ? <div className="glass h-[78px] animate-pulse rounded-[22px]" />
                : catRows.length > 0
                  ? <RowList items={catRows} onOpen={pick} />
                  : <p className="text-center text-[15px] text-muted">{u("Hozircha fikr yo‘q.")}</p>}
            </div>
          ) : (
            <>
              {popular.length > 0 && (
                <Shelf title={u("Eng ko‘p o‘qilgan")} hint={u(byReads ? "Oxirgi 30 kun" : "Eng sevimlilar")}>
                  {popular.map((t, i) => <RankCard key={t.id} t={t} rank={i + 1} onOpen={() => pick(t)} />)}
                </Shelf>
              )}

              {newest.length > 0 && (
                <Shelf title={u("Yangi qo‘shilgan")} hint={u("Yaqinda qo‘shildi")}>
                  {newest.map((t) => <CoverCard key={t.id} t={t} className="w-[118px]" onOpen={() => pick(t)} />)}
                </Shelf>
              )}

              {quick.length > 0 && (
                <section className="mt-11" aria-label={u("3 daqiqada o‘qing")}>
                  <SectionHead title={u("3 daqiqada o‘qing")} hint={u("Bir nafasda")} />
                  <div className="mt-4 px-5"><RowList items={quick} onOpen={pick} /></div>
                </section>
              )}

              {saved.length > 0 && (
                <Shelf title={u("Siz saqlaganlar")}>
                  {saved.map((t) => <CoverCard key={t.id} t={t} className="w-[118px]" onOpen={() => pick(t)} />)}
                </Shelf>
              )}

              {covered.length > 0 && (
                <section className="mt-11" aria-label={u("Hammasi")}>
                  <SectionHead title={u("Hammasi")} hint={`${covered.length} ${u("ta fikr")}`} />
                  <div className="mt-5 flex gap-3.5 px-5">
                    <div className="min-w-0 flex-1 space-y-6">
                      {left.map((t) => <CoverCard key={t.id} t={t} className="w-full" admin onOpen={() => pick(t)} />)}
                    </div>
                    <div className="min-w-0 flex-1 space-y-6 pt-10">
                      {right.map((t) => <CoverCard key={t.id} t={t} className="w-full" admin onOpen={() => pick(t)} />)}
                    </div>
                  </div>
                  {hasMore && (
                    <button className="glass mx-auto mt-8 flex min-h-[48px] items-center rounded-full px-6 text-[14px] font-semibold" onClick={loadMore}>{u("Yana ko‘rsatish")}</button>
                  )}
                </section>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
