import { useEffect, useMemo, useRef, useState } from "react";
import { Flame, Search, X } from "lucide-react";
import { AdminMenu } from "../components/AdminMenu";
import { catLabel } from "../components/ThoughtCard";
import { Reader } from "../components/Reader";
import { Wordmark } from "../components/Wordmark";
import { getFeed, type Thought } from "../lib/api";
import { tg } from "../lib/tg";
import { tashkentDate } from "../lib/today";
import { useApp } from "../store";

/** Oylar eski alifboda yoziladi, u() o‘giradi. */
const MONTHS = ["yan", "fev", "mart", "apr", "may", "iyun", "iyul", "avg", "sen", "okt", "noy", "dek"];

/** Bitta yozuv: chapda sana (daftar hoshiyasi), o‘ngda fikrning o‘zi. Muqova yo‘q: bu yerda matn bosh qahramon. */
function Entry({ t, lead = false, showDate = true, read, onOpen }: { t: Thought; lead?: boolean; showDate?: boolean; read: boolean; onOpen: () => void }) {
  const { u, c, canWrite, setComposer, remove } = useApp();
  const day = t.created_at ? tashkentDate(new Date(t.created_at)) : "";
  return (
    <article className="relative grid grid-cols-[52px_1fr]">
      <div className="pt-6 text-center" aria-hidden="true">
        {showDate && day && (
          <>
            <span className="block text-[24px] font-light leading-none tabular-nums">{Number(day.slice(8, 10))}</span>
            <span className="mt-1 block text-[12px] text-muted">{u(MONTHS[Number(day.slice(5, 7)) - 1] ?? "")}</span>
          </>
        )}
      </div>
      <div className="relative min-w-0 border-l border-line pl-5 pr-5">
        {/* Ipdagi tugun: o‘qilmagan fikrda to‘la, o‘qilganida bo‘sh. */}
        <span aria-hidden="true" className={`absolute -left-[5px] top-8 h-[9px] w-[9px] rounded-full border border-clay ${read ? "bg-paper" : "bg-clay"}`} />
        <button className="block w-full py-6 text-left" onClick={onOpen}>
          <span className={`block text-balance font-serif font-medium ${canWrite ? "pr-9" : ""} ${lead ? "text-[31px] leading-[1.18]" : "text-[20px] leading-[1.3]"}`}>{c(t.title)}</span>
          <span className={`mt-3 block font-serif text-muted ${lead ? "line-clamp-6 text-[17px] leading-[1.7]" : "line-clamp-2 text-[15px] leading-[1.6]"}`}>{c(t.body).split("\n\n")[0]}</span>
          <span className="mt-3 flex justify-between gap-3 text-[12px] text-muted">
            <span className="font-semibold text-clay">{catLabel(t.category, u, c)}</span>
            <span>{t.read_minutes} {u("daqiqa o‘qish")}</span>
          </span>
        </button>
        {canWrite && (
          <div className="absolute right-2 top-4">
            <AdminMenu onDelete={() => remove("thought", t.id)}
              onEdit={() => setComposer({ mode: "edit", kind: "thought", id: t.id, category: t.category, title: t.title, body: t.body, image_url: t.image_url ?? null, format: t.format ?? "article", blocks: t.blocks ?? null })} />
          </div>
        )}
      </div>
    </article>
  );
}

export function Home({ onProfile }: { onProfile: () => void }) {
  const { thoughts, stats, hasMore, loadMore, markRead, injectThought, pendingOpen, clearOpen, history, u, c } = useApp();
  const [openId, setOpenId] = useState<number | null>(null);
  const [topic, setTopic] = useState<string | null>(null);
  const [searchOn, setSearchOn] = useState(false);
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<Thought[]>([]);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [topicRows, setTopicRows] = useState<Thought[] | null>(null);
  const seq = useRef(0);
  const term = q.trim();
  const searching = term.length >= 2;
  const open = thoughts.find((t) => t.id === openId) ?? null;

  const read = useMemo(() => new Set(history.map((h) => h.thought_id)), [history]);
  // Qidiruvdan qo‘shilgan eski fikr tepaga chiqib qolmasligi uchun sana bo‘yicha tartiblanadi.
  const sorted = useMemo(() => [...thoughts].sort((a, b) => b.created_at.localeCompare(a.created_at)), [thoughts]);
  const topics = useMemo(() => [...new Set(thoughts.map((t) => t.category))], [thoughts]);
  const active = topic && topics.includes(topic) ? topic : null;
  // Lentadagi nusxa ustun: yoqtirish/saqlash va tahrir darhol ko‘rinadi.
  const fresh = (t: Thought) => thoughts.find((x) => x.id === t.id) ?? t;
  const list = searching ? (state === "done" ? rows.map(fresh) : []) : active ? (topicRows ?? []).map(fresh) : sorted;

  // Mavzu tanlanganda bazadan olinadi (lentadagi 30 tadan ko‘p bo‘lishi mumkin).
  useEffect(() => {
    setTopicRows(null);
    if (!active) return;
    let live = true;
    getFeed("", 0, active)
      .then((r) => { if (live) setTopicRows(r); })
      .catch(() => { if (live) setTopicRows([]); });
    return () => { live = false; };
  }, [active]);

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

  const chip = (on: boolean) => `min-h-[40px] shrink-0 rounded-full px-4 text-[13px] font-semibold ${on ? "bg-ink text-paper" : "text-muted"}`;
  const note = "mt-16 px-8 text-center text-[15px] text-muted";

  return (
    <div className="pb-24">
      <header className="sticky top-0 z-20 bg-[color-mix(in_srgb,var(--paper)_82%,transparent)] pt-[calc(8px+var(--safe-top))] backdrop-blur-xl">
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
          <div className="no-scrollbar flex gap-1 overflow-x-auto px-3 py-2" role="group" aria-label={u("Yo‘nalish")}>
            <button className={chip(!active)} aria-pressed={!active} onClick={() => setTopic(null)}>{u("Hammasi")}</button>
            {topics.map((k) => <button key={k} className={chip(active === k)} aria-pressed={active === k} onClick={() => setTopic(k)}>{catLabel(k, u, c)}</button>)}
          </div>
        )}
      </header>

      {searching && state === "loading" && <p className={note}>{u("Qidirilmoqda...")}</p>}
      {searching && state === "error" && <p className={note}>{u("Qidirib bo‘lmadi. Internetni tekshiring.")}</p>}
      {searching && state === "done" && !rows.length && <p className={note}>{u("Hech narsa topilmadi.")}</p>}
      {!searching && !list.length && !(active && topicRows === null) && <p className={note}>{u("Hozircha fikr topilmadi.")}</p>}

      <div className="mt-2">
        {list.map((t, i) => (
          <Entry key={t.id} t={t} lead={i === 0 && !searching} read={read.has(t.id)} onOpen={() => pick(t)}
            showDate={i === 0 || t.created_at.slice(0, 10) !== list[i - 1]!.created_at.slice(0, 10)} />
        ))}
      </div>

      {!searching && !active && hasMore && (
        <button className="glass mx-auto mt-6 flex min-h-[48px] items-center rounded-full px-6 text-[14px] font-semibold" onClick={loadMore}>{u("Yana ko‘rsatish")}</button>
      )}
    </div>
  );
}
