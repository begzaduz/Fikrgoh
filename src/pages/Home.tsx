import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Flame, Heart, Search, X } from "lucide-react";
import { AdminMenu } from "../components/AdminMenu";
import { Reader } from "../components/Reader";
import { catLabel } from "../components/ThoughtCard";
import { Wordmark } from "../components/Wordmark";
import { foldForSearch } from "../lib/alphabet";
import { getFeed, proxied, type Short, type Thought } from "../lib/api";
import { tg } from "../lib/tg";
import { tashkentDate } from "../lib/today";
import { useApp } from "../store";
import { ShortCard } from "./Shorts";

/** Oylar eski alifboda yoziladi, u() o‘giradi. */
const MONTHS = ["yan", "fev", "mart", "apr", "may", "iyun", "iyul", "avg", "sen", "okt", "noy", "dek"];
const GAP = 14;        // kartalar orasidagi masofa (px)
const CARD = 0.72;     // karta balandligi: lenta balandligining ulushi
const SHRINK = 0.16;   // qo‘shni karta shuncha kichrayadi
const FADE = 0.72;     // qo‘shni karta shuncha xiralashadi

type Item = { k: "t"; t: Thought } | { k: "s"; s: Short };

/** Har ikki fikrdan keyin bitta short. Fikrlar hali yuklanayotgan bo‘lsa, ortiqcha shortlar kutadi. */
function mix(ts: Thought[], ss: Short[], flush: boolean): Item[] {
  const out: Item[] = [];
  let si = 0;
  ts.forEach((t, i) => {
    out.push({ k: "t", t });
    if ((i + 1) % 2 === 0 && si < ss.length) out.push({ k: "s", s: ss[si++]! });
  });
  while (flush && si < ss.length) out.push({ k: "s", s: ss[si++]! });
  return out;
}

/** Fikr kartochkasi: ekranni to‘ldirmaydi; bosilsa o‘qish ekrani ochiladi. */
function ThoughtItem({ t, onOpen }: { t: Thought; onOpen: () => void }) {
  const { u, c, react, canWrite, setComposer, remove, setFeatured } = useApp();
  const day = t.created_at ? tashkentDate(new Date(t.created_at)) : "";
  const date = day ? `${Number(day.slice(8, 10))} ${u(MONTHS[Number(day.slice(5, 7)) - 1] ?? "")}` : "";
  const act = "flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 text-[13px]";
  return (
    <article className="glass relative flex h-full flex-col overflow-hidden rounded-[28px]">
      {t.image_url && <img src={proxied(t.image_url)} alt="" loading="lazy" className="h-[34%] w-full shrink-0 object-cover" />}
      <button className="flex min-h-0 flex-1 flex-col overflow-hidden px-6 pt-5 text-left" onClick={onOpen}>
        <span className="text-[12px] font-semibold text-clay">{catLabel(t.category, u, c)}{date && <span className="font-normal text-muted"> · {date}</span>}</span>
        <span className="mt-3 line-clamp-4 text-balance font-serif text-[26px] font-medium leading-[1.2]">{c(t.title)}</span>
        <span className="mt-3 line-clamp-[9] font-serif text-[16px] leading-[1.65] text-muted">{c(t.body).split("\n\n")[0]}</span>
      </button>
      <div className="flex items-center px-3 pb-3 text-muted">
        <button className={`${act} ${t.liked ? "text-clay" : ""}`} aria-label={u("Yoqtirish")} aria-pressed={t.liked} onClick={() => react(t)}>
          <Heart size={18} fill={t.liked ? "currentColor" : "none"} />{t.likes > 0 ? t.likes : ""}
        </button>
        <span className="ml-auto pr-3 text-[12px]">{t.read_minutes} {u("daqiqa o‘qish")}</span>
      </div>
      {canWrite && (
        <div className="absolute right-2 top-2 z-10">
          <AdminMenu light={!!t.image_url} featured={!!t.featured} onToggleFeatured={() => void setFeatured(t.id, !t.featured)} onDelete={() => remove("thought", t.id)}
            onEdit={() => setComposer({ mode: "edit", kind: "thought", id: t.id, category: t.category, title: t.title, body: t.body, image_url: t.image_url ?? null, format: t.format ?? "article", blocks: t.blocks ?? null, book_id: t.book_id ?? null })} />
        </div>
      )}
    </article>
  );
}

/** Fikrlar va shortlar bitta vertikal lentada: markazdagi karta yorqin, qo‘shnilari xira va kichikroq. */
export function Home({ onProfile }: { onProfile: () => void }) {
  const { thoughts, shorts, stats, hasMore, loadMore, markRead, injectThought, pendingOpen, clearOpen, u, c } = useApp();
  const [openId, setOpenId] = useState<number | null>(null);
  const [topic, setTopic] = useState<string | null>(null);
  const [searchOn, setSearchOn] = useState(false);
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<Thought[]>([]);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [topicRows, setTopicRows] = useState<Thought[] | null>(null);
  const [h, setH] = useState(560);
  const [active, setActive] = useState(0);
  const seq = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const els = useRef<Array<HTMLDivElement | null>>([]);
  const term = q.trim();
  const searching = term.length >= 2;
  const open = thoughts.find((t) => t.id === openId) ?? null;

  const sorted = useMemo(() => [...thoughts].sort((a, b) => b.created_at.localeCompare(a.created_at)), [thoughts]);
  const topics = useMemo(() => [...new Set([...thoughts.map((t) => t.category), ...shorts.map((s) => s.category)])], [thoughts, shorts]);
  const cat = topic && topics.includes(topic) ? topic : null;
  const fresh = (t: Thought) => thoughts.find((x) => x.id === t.id) ?? t;

  const items = useMemo<Item[]>(() => {
    if (searching) {
      const f = foldForSearch(term);
      const ss = shorts.filter((s) => foldForSearch(`${s.quote} ${(s.cards ?? []).join(" ")}`).includes(f));
      return state === "done" ? mix(rows.map(fresh), ss, true) : [];
    }
    if (cat) return topicRows ? mix(topicRows.map(fresh), shorts.filter((s) => s.category === cat), true) : [];
    return mix(sorted, shorts, !hasMore);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searching, term, state, rows, cat, topicRows, shorts, sorted, hasMore, thoughts]);

  // Mavzu tanlanganda fikrlar bazadan olinadi (lentadagi 30 tadan ko‘p bo‘lishi mumkin).
  useEffect(() => {
    setTopicRows(null);
    if (!cat) return;
    let live = true;
    getFeed("", 0, cat).then((r) => { if (live) setTopicRows(r); }).catch(() => { if (live) setTopicRows([]); });
    return () => { live = false; };
  }, [cat]);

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

  // Lenta balandligi o‘lchanadi: karta shundan hisoblanadi.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => setH(el.clientHeight || 560);
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  });
  const cardH = Math.round(h * CARD);
  const pad = Math.max(0, Math.round((h - cardH) / 2));

  // Markazga yaqinlikka qarab har kartaning kattaligi va yorqinligi (React'siz, to‘g‘ridan-to‘g‘ri).
  const paint = useCallback(() => {
    const sc = box.current;
    if (!sc) return;
    const r0 = sc.getBoundingClientRect();
    const mid = r0.top + sc.clientHeight / 2;
    let best = 0, bd = Infinity;
    els.current.forEach((el, i) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const d = Math.min(1, Math.abs(r.top + r.height / 2 - mid) / (cardH + GAP)) || 0;
      el.style.transform = `scale(${1 - SHRINK * d})`;
      el.style.opacity = String(1 - FADE * d);
      if (d < bd) { bd = d; best = i; }
    });
    setActive(best);
  }, [cardH]);
  const raf = useRef(0);
  const onScroll = () => { cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(paint); };
  useEffect(() => { paint(); }, [paint, items.length]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // Oxirga yaqinlashganda keyingi fikrlar o‘zi yuklanadi.
  useEffect(() => {
    if (!searching && !cat && hasMore && active >= items.length - 3) loadMore();
  }, [active, items.length, hasMore, searching, cat, loadMore]);

  const pick = (t: Thought) => { injectThought(t); setOpenId(t.id); };
  const go = (i: number) => els.current[i]?.scrollIntoView?.({ block: "center", behavior: "smooth" });

  useEffect(() => { if (pendingOpen !== null) { setOpenId(pendingOpen); clearOpen(); } }, [pendingOpen, clearOpen]);
  useEffect(() => { if (openId !== null) markRead(openId); }, [openId, markRead]);
  useEffect(() => {
    const back = tg()?.BackButton;
    if (!back || !open) return;
    const close = () => setOpenId(null);
    back.show();
    back.onClick(close);
    return () => { back.offClick(close); back.hide(); };
  }, [open]);

  const chip = (on: boolean) => `min-h-[40px] shrink-0 rounded-full px-4 text-[13px] font-semibold ${on ? "bg-ink text-paper" : "text-muted"}`;
  const note = "px-8 pt-16 text-center text-[15px] text-muted";
  const empty = !items.length && !(cat && topicRows === null) && !(searching && state !== "done" && state !== "error");

  return (
    <div className="flex h-full flex-col">
      <header className="z-20 shrink-0 pt-[calc(8px+var(--safe-top))]">
        <div className="flex min-h-[48px] items-center gap-3 px-5">
          {searchOn ? (
            <label className="glass flex h-[46px] min-w-0 flex-1 items-center gap-3 rounded-full pl-4 pr-1.5">
              <Search size={18} className="shrink-0 text-muted" aria-hidden="true" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={u("Fikrlardan qidirish")} aria-label={u("Qidirish")}
                enterKeyHint="search" autoComplete="off" className="min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-muted focus-visible:outline-none" />
              <button onClick={() => { setQ(""); setSearchOn(false); }} aria-label={u("Yopish")} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted"><X size={18} /></button>
            </label>
          ) : (
            <>
              <Wordmark spinStar className="h-[28px] w-auto" />
              <button onClick={onProfile} aria-label={u("Ketma-ket kun")} className="ml-auto flex h-11 items-center gap-1.5 px-2 text-[15px] font-semibold">
                <Flame size={18} className={stats?.today ? "text-spark" : "text-muted"} fill={stats?.today ? "currentColor" : "none"} aria-hidden="true" />
                {stats?.streak ?? 0}
              </button>
              <button onClick={() => setSearchOn(true)} aria-label={u("Qidirish")} className="flex h-11 w-11 items-center justify-center rounded-full"><Search size={20} /></button>
            </>
          )}
        </div>
        {!searching && topics.length > 1 && (
          <div className="no-scrollbar flex gap-1 overflow-x-auto px-3 py-1" role="group" aria-label={u("Yo‘nalish")}>
            <button className={chip(!cat)} aria-pressed={!cat} onClick={() => setTopic(null)}>{u("Hammasi")}</button>
            {topics.map((k) => <button key={k} className={chip(cat === k)} aria-pressed={cat === k} onClick={() => setTopic(k)}>{catLabel(k, u, c)}</button>)}
          </div>
        )}
      </header>

      {searching && state === "loading" && <p className={note}>{u("Qidirilmoqda...")}</p>}
      {searching && state === "error" && <p className={note}>{u("Qidirib bo‘lmadi. Internetni tekshiring.")}</p>}
      {empty && !(searching && state === "error") && <p className={note}>{u(searching ? "Hech narsa topilmadi." : "Hozircha fikr topilmadi.")}</p>}

      <div ref={box} onScroll={onScroll} className="no-scrollbar min-h-0 flex-1 snap-y snap-mandatory overflow-y-auto" style={{ paddingTop: pad, paddingBottom: pad }}>
        {items.map((it, i) => (
          <div key={it.k === "t" ? `t${it.t.id}` : `s${it.s.id}`} ref={(el) => { els.current[i] = el; }}
            className="mx-4 snap-center snap-always overflow-hidden rounded-[28px] will-change-transform"
            style={{ height: cardH, marginBottom: GAP }}
            // Qo‘shni karta bosilsa, u markazga keladi; markazdagi bosilsa, o‘z amali bajariladi.
            onClickCapture={(e) => { if (i !== active) { e.stopPropagation(); e.preventDefault(); go(i); } }}>
            {it.k === "t" ? <ThoughtItem t={it.t} onOpen={() => pick(it.t)} /> : <ShortCard s={it.s} active={i === active} />}
          </div>
        ))}
        {!searching && !cat && hasMore && (
          <div className="flex justify-center pb-2">
            <button className="glass flex min-h-[48px] items-center rounded-full px-6 text-[14px] font-semibold" onClick={loadMore}>{u("Yana ko‘rsatish")}</button>
          </div>
        )}
      </div>

      {open && <Reader t={open} onClose={() => setOpenId(null)} />}
    </div>
  );
}
