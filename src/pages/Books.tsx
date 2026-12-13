import { useMemo, useState } from "react";
import { CoverCard } from "../components/Covers";
import { TopicIcon } from "../components/TopicIcon";
import { catLabel } from "../components/ThoughtCard";
import { useApp } from "../store";

/**
 * Kitoblar bo‘limi: muqovali yozuvlar yo‘nalish bo‘yicha. Bosilsa Bosh sahifada ochiladi.
 * Hozircha mavjud yozuvlardan tuziladi; keyin "manba → qism → fikr" tuzilmasi shu yerga ulanadi.
 */
export function Books({ onOpen }: { onOpen: () => void }) {
  const { thoughts, hasMore, loadMore, requestOpen, u, c } = useApp();
  const [cat, setCat] = useState<string | null>(null);
  const covered = useMemo(() => thoughts.filter((t) => t.image_url), [thoughts]);
  const topics = useMemo(() => [...new Set(covered.map((t) => t.category))], [covered]);
  const shown = useMemo(() => (cat ? covered.filter((t) => t.category === cat) : covered), [covered, cat]);

  return (
    <div className="px-5 pb-10 pt-4">
      <h1 className="font-display text-[44px] leading-[1.02]">{u("Kitoblar")}</h1>
      <p className="mt-2 text-[14px] text-muted">{shown.length} {u("ta fikr")}</p>

      {topics.length > 1 && (
        <div className="no-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5" role="group" aria-label={u("Yo‘nalishlar")}>
          {topics.map((k) => (
            <button key={k} aria-pressed={cat === k} onClick={() => setCat(cat === k ? null : k)}
              className={`flex min-h-[44px] shrink-0 items-center gap-2 rounded-full px-5 text-[14px] font-semibold ${cat === k ? "bg-clay text-onclay" : "glass"}`}>
              <TopicIcon category={k} size={17} />
              {catLabel(k, u, c)}
            </button>
          ))}
        </div>
      )}

      {shown.length === 0
        ? <p className="glass mt-6 rounded-[22px] p-5 text-[14px] text-muted">{u("Hozircha fikr topilmadi.")}</p>
        : <div className="mt-6 grid grid-cols-3 gap-x-3 gap-y-6">
            {shown.map((t) => <CoverCard key={t.id} t={t} className="w-full" onOpen={() => { requestOpen(t.id); onOpen(); }} />)}
          </div>}
      {hasMore && !cat && (
        <button className="glass mx-auto mt-8 flex min-h-[48px] items-center rounded-full px-6 text-[14px] font-semibold" onClick={loadMore}>{u("Yana ko‘rsatish")}</button>
      )}
    </div>
  );
}
