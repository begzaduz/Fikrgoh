import { useMemo, useState } from "react";
import { ArrowLeft, Bookmark, Headphones, Play, Share2, Star } from "lucide-react";
import { CoverCard, Cover } from "../components/Covers";
import { TopicIcon } from "../components/TopicIcon";
import { catLabel } from "../components/ThoughtCard";
import { type Thought } from "../lib/api";
import { useApp } from "../store";

/**
 * Kitoblar: muqovalar ro‘yxati va kitob tafsilotlari.
 * Hozirgi Thought modeli muallif, audio va alohida reyting maydonlarini bermaydi;
 * shu sababli bu qiymatlar taxmin qilinmaydi.
 */
export function Books({ onOpen }: { onOpen: () => void }) {
  const { thoughts, hasMore, loadMore, requestOpen, u, c } = useApp();
  const [cat, setCat] = useState<string | null>(null);
  const [selected, setSelected] = useState<Thought | null>(null);
  const covered = useMemo(() => thoughts.filter((t) => t.image_url), [thoughts]);
  const topics = useMemo(() => [...new Set(covered.map((t) => t.category))], [covered]);
  const shown = useMemo(() => (cat ? covered.filter((t) => t.category === cat) : covered), [covered, cat]);

  if (selected) {
    const summary = c(selected.body).replace(/\s+/g, " ").trim();
    const openReader = () => { requestOpen(selected.id); onOpen(); };
    return (
      <article className="px-5 pb-10 pt-4">
        <button onClick={() => setSelected(null)} aria-label={u("Orqaga")}
          className="glass mb-5 flex h-11 w-11 items-center justify-center rounded-full">
          <ArrowLeft size={20} />
        </button>

        <div className="flex items-start gap-5">
          <Cover t={selected} className="w-[132px] shrink-0 shadow-xl" />
          <div className="min-w-0 flex-1 pt-1">
            <span className="text-[11px] font-semibold uppercase tracking-[.16em] text-clay">{catLabel(selected.category, u, c)}</span>
            <h1 className="mt-2 font-display text-[27px] leading-[1.08]">{c(selected.title)}</h1>
            <p className="mt-3 text-[13px] text-muted">{u("Muallif ma’lumoti kiritilmagan")}</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="glass rounded-2xl p-3.5">
            <div className="flex items-center gap-2 text-muted"><Star size={16} /><span className="text-[12px]">{u("Reyting")}</span></div>
            <p className="mt-1 text-[16px] font-semibold">—</p>
            <p className="text-[11px] text-muted">{u("Hali baholanmagan")}</p>
          </div>
          <div className="glass rounded-2xl p-3.5">
            <div className="flex items-center gap-2 text-muted"><Bookmark size={16} /><span className="text-[12px]">{u("O‘qish vaqti")}</span></div>
            <p className="mt-1 text-[16px] font-semibold">{selected.read_minutes} {u("daqiqa")}</p>
            <p className="text-[11px] text-muted">{u("Taxminiy davomiylik")}</p>
          </div>
        </div>

        <div className="mt-5 flex gap-3">
          <button onClick={openReader} className="flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-full bg-clay px-4 text-[15px] font-semibold text-onclay">
            <Play size={19} fill="currentColor" /> {u("O‘qish")}
          </button>
          <button disabled title={u("Audio versiya hali mavjud emas")}
            className="flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-full border border-line px-4 text-[14px] font-semibold text-muted opacity-50">
            <Headphones size={19} /> {u("Tinglash")}
          </button>
        </div>

        <section className="mt-8">
          <h2 className="font-display text-[22px]">{u("Kitob haqida")}</h2>
          <p className="mt-3 whitespace-pre-line font-serif text-[17px] leading-[1.75] text-muted">{summary}</p>
        </section>

        <div className="mt-8 flex items-center gap-3 border-t border-line pt-5">
          <button onClick={openReader} className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full glass text-[13px] font-semibold">
            <Bookmark size={17} /> {u("Saqlash va o‘qish")}
          </button>
          <button onClick={() => { if (navigator.share) void navigator.share({ title: c(selected.title), text: summary }); }}
            className="glass flex h-11 w-11 items-center justify-center rounded-full" aria-label={u("Ulashish")}>
            <Share2 size={18} />
          </button>
        </div>
      </article>
    );
