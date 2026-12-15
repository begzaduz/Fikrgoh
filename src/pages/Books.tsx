import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronRight, Clock, Headphones, Layers, Play, Plus, Share2, Star } from "lucide-react";
import { AdminMenu } from "../components/AdminMenu";
import { BookEditor, KIND_LABEL } from "../components/BookEditor";
import { CoverArt } from "../components/Covers";
import * as api from "../lib/api";
import { useApp } from "../store";

/** Kitoblar: har kitob bir necha fikrdan iborat. Ro‘yxat → kitob sahifasi → fikrni o‘qish (Bosh sahifadagi o‘quvchida ochiladi). */
export function Books({ onOpen }: { onOpen: () => void }) {
  const { books, pendingBook, clearBook, requestOpen, injectThought, canWrite, removeBook, setComposer, setFeatured, u, c } = useApp();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [kind, setKind] = useState<api.Book["kind"] | null>(null);
  const [editing, setEditing] = useState<api.Book | "new" | null>(null);
  const [ideas, setIdeas] = useState<api.Thought[] | null>(null);
  const selected = books.find((b) => b.id === selectedId) ?? null;

  // Fikrdagi "Kitobga o‘tish" tugmasidan kelgan so‘rov.
  useEffect(() => {
    if (pendingBook !== null) { select(pendingBook); clearBook(); }
  }, [pendingBook, clearBook]);

  // Tanlangan kitobning fikrlari (o‘qish tartibida).
  useEffect(() => {
    if (selectedId === null) { setIdeas(null); return; }
    let live = true;
    api.getFeed("", 0, "", selectedId).then((r) => live && setIdeas(r)).catch(() => live && setIdeas([]));
    return () => { live = false; };
  }, [selectedId, books]); // fikr joylanganda books yangilanadi: ro‘yxat ham yangilansin

  const kinds = useMemo(() => [...new Set(books.map((b) => b.kind))], [books]);
  const shown = useMemo(() => (kind ? books.filter((b) => b.kind === kind) : books), [books, kind]);
  const select = (id: number | null) => { setIdeas(null); setSelectedId(id); };
  const open = (t: api.Thought) => { injectThought(t); requestOpen(t.id); onOpen(); };

  const editor = editing && <BookEditor book={editing === "new" ? null : editing} onClose={() => setEditing(null)} />;

  if (selected) {
    const minutes = ideas ? ideas.reduce((s, t) => s + t.read_minutes, 0) : null;
    const count = ideas?.length ?? selected.ideas;
    return (
      <article className="px-5 pb-10 pt-4">
        <div className="mb-6 flex items-center justify-between">
          <button onClick={() => select(null)} aria-label={u("Orqaga")} className="glass flex h-11 w-11 items-center justify-center rounded-full">
            <ArrowLeft size={20} />
          </button>
          {canWrite && <AdminMenu onEdit={() => setEditing(selected)} onDelete={() => { void removeBook(selected.id).then((ok) => ok && select(null)); }} />}
        </div>

        <div className="mx-auto flex w-full max-w-[340px] flex-col items-center text-center">
          <CoverArt url={selected.cover_url} className="w-[78%] max-w-[300px] shadow-2xl" />
          <span className="mt-6 text-[11px] font-semibold uppercase tracking-[.18em] text-clay">{u(KIND_LABEL[selected.kind])}</span>
          <h1 className="mt-3 w-full font-display text-[30px] leading-[1.12]">{c(selected.title)}</h1>
          {selected.author && <p className="mt-3 text-[14px] text-muted">{c(selected.author)}</p>}
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3">
          <div className="glass rounded-2xl p-3.5">
            <div className="flex items-center gap-2 text-muted"><Layers size={16} /><span className="text-[12px]">{u("Fikrlar")}</span></div>
            <p className="mt-1 text-[16px] font-semibold">{count} {u("ta")}</p>
            <p className="text-[11px] text-muted">{u("Shu kitobdan")}</p>
          </div>
          <div className="glass rounded-2xl p-3.5">
            <div className="flex items-center gap-2 text-muted"><Clock size={16} /><span className="text-[12px]">{u("O‘qish vaqti")}</span></div>
            <p className="mt-1 text-[16px] font-semibold">{minutes === null ? "—" : `${minutes} ${u("daqiqa")}`}</p>
            <p className="text-[11px] text-muted">{u("Taxminiy davomiylik")}</p>
          </div>
        </div>

        <div className="mt-5 flex gap-3">
          <button onClick={() => ideas?.[0] && open(ideas[0])} disabled={!ideas?.length}
            className="flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-full bg-clay px-4 text-[15px] font-semibold text-onclay disabled:opacity-50">
            <Play size={19} fill="currentColor" /> {u("O‘qishni boshlash")}
          </button>
          <button disabled title={u("Audio versiya hali mavjud emas")}
            className="flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-full border border-line px-4 text-[14px] font-semibold text-muted opacity-50">
            <Headphones size={19} /> {u("Tinglash")}
          </button>
        </div>

        <section className="mt-8">
          <h2 className="font-display text-[22px]">{u("Kitobdagi fikrlar")}</h2>
          {canWrite && (
            <button onClick={() => setComposer({ mode: "new", bookId: selected.id })}
              className="mt-3 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border border-clay text-[15px] font-semibold text-clay">
              <Plus size={18} /> {u("Fikr yozish")}
            </button>
          )}
          {ideas === null && <div className="glass mt-3 h-[72px] animate-pulse rounded-[22px]" />}
          {ideas?.length === 0 && <p className="glass mt-3 rounded-[22px] p-4 text-[14px] text-muted">{u("Bu kitobga hali fikr qo‘shilmagan.")}</p>}
          {!!ideas?.length && (
            <div className="glass mt-3 overflow-hidden rounded-[26px]">
              {ideas.map((t, i) => (
                <div key={t.id} className={`flex items-center gap-2 p-4 ${i > 0 ? "border-t border-line" : ""}`}><button onClick={() => open(t)} className="flex min-w-0 flex-1 items-center gap-3.5 text-left">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand text-[13px] font-semibold text-clay">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-[16px] font-semibold leading-snug">{c(t.title)}</span>
                    <span className="mt-0.5 block text-[12px] text-muted">{t.read_minutes} {u("daqiqa o‘qish")}</span>
                  </span>
                  <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden="true" />
                </button>{canWrite && <button aria-label={u(t.featured ? "Saralashdan olish" : "Saralashga qo‘shish")} title={u(t.featured ? "Saralashdan olish" : "Saralashga qo‘shish")} onClick={() => void setFeatured(t.id, !t.featured)} className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${t.featured ? "text-clay" : "text-muted"}`}><Star size={18} fill={t.featured ? "currentColor" : "none"} /></button>}</div>
              ))}
            </div>
          )}
        </section>

        <div className="mt-8 flex justify-end border-t border-line pt-5">
          <button onClick={() => { if (navigator.share) void navigator.share({ title: c(selected.title), text: [c(selected.title), selected.author && c(selected.author)].filter(Boolean).join(" · ") }); }}
            className="glass flex h-11 w-11 items-center justify-center rounded-full" aria-label={u("Ulashish")}>
            <Share2 size={18} />
          </button>
        </div>
        {editor}
      </article>
    );
  }

  return (
    <section className="px-5 pb-10 pt-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-[28px]">{u("Kutubxona")}</h1>
        {canWrite && (
          <button onClick={() => setEditing("new")} aria-label={u("Yangi kitob")} className="glass flex h-11 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold">
            <Plus size={17} /> {u("Yangi kitob")}
          </button>
        )}
      </div>
      {kinds.length > 1 && (
        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-2" role="group" aria-label={u("Turi")}>
          <button onClick={() => setKind(null)} aria-pressed={kind === null} className={`shrink-0 rounded-full px-4 py-2 text-[12px] ${kind === null ? "bg-clay text-onclay" : "glass text-muted"}`}>{u("Barchasi")}</button>
          {kinds.map((k) => (
            <button key={k} onClick={() => setKind(k)} aria-pressed={kind === k} className={`shrink-0 rounded-full px-4 py-2 text-[12px] ${kind === k ? "bg-clay text-onclay" : "glass text-muted"}`}>{u(KIND_LABEL[k])}</button>
          ))}
        </div>
      )}
      {shown.length > 0 ? (
        <div className="mt-5 grid grid-cols-3 gap-x-3 gap-y-6">
          {shown.map((b) => (
            <button key={b.id} onClick={() => select(b.id)} className="block w-full text-left">
              <CoverArt url={b.cover_url} />
              <span className="mt-2.5 line-clamp-2 text-[13px] font-semibold leading-snug">{c(b.title)}</span>
              <span className="mt-0.5 block truncate text-[11px] text-muted">{b.author ? c(b.author) : `${b.ideas} ${u("ta fikr")}`}</span>
            </button>
          ))}
        </div>
      ) : (
        <p className="mt-10 text-center text-sm text-muted">{u(canWrite ? "Hozircha kitob yo‘q. “Yangi kitob” tugmasi bilan qo‘shing." : "Hozircha kitoblar yo‘q")}</p>
      )}
      {editor}
    </section>
  );
}
