import { useState } from "react";
import { CalendarDays, Check, ChevronRight } from "lucide-react";
import { Bars, Wave } from "../components/Charts";
import { weekDates } from "../lib/today";
import { useApp } from "../store";

const LEVELS = ["Kuzatuvchi", "Mulohazachi", "Mutafakkir"];
const DAYS = ["D", "S", "Ch", "P", "J", "Sh", "Y"];

/** Belgilar: faqat o‘qish odatiga bog‘liq (XP va bosim yo‘q). Nomlari eski alifboda yoziladi, u() o‘giradi. */
const BADGES = [
  { id: "first", title: "Birinchi sahifa", goal: 1, value: (r: number) => r },
  { id: "five", title: "Besh fikr", goal: 5, value: (r: number) => r },
  { id: "ten", title: "O‘n fikr", goal: 10, value: (r: number) => r },
  { id: "three", title: "Uch yo‘nalish", goal: 3, value: (_: number, cats: number) => cats },
] as const;

const dm = (day: string) => `${day.slice(8, 10)}.${day.slice(5, 7)}`;

/** Telegram profil rasmi; ochilmasa ismning bosh harfi. */
function Avatar({ url, name }: { url: string | null; name: string }) {
  const [bad, setBad] = useState(false);
  const box = "flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-clay text-[22px] font-bold text-onclay";
  if (url && !bad) return <span className={box}><img src={url} alt="" referrerPolicy="no-referrer" onError={() => setBad(true)} className="h-full w-full object-cover" /></span>;
  return <span className={box} aria-hidden="true">{name.charAt(0).toUpperCase() || "·"}</span>;
}

export function Profile() {
  const { profile, stats, statsError, reloadStats, history, alphabet, changeAlphabet, theme, setTheme, u, c } = useApp();
  const [sel, setSel] = useState<number | null>(null);
  const reads = stats?.reads ?? 0;
  const activeDays = stats ? stats.week.filter(Boolean).length : 0;
  const dates = stats ? weekDates(stats.todayIndex) : [];
  const counts = stats ? stats.week.map((on, i) => history.filter((h) => h.day === dates[i]).length || (on ? 1 : 0)) : [];
  const rows = sel === null ? history.slice(0, 6) : history.filter((h) => h.day === dates[sel]);
  const h2 = "text-[17px] font-semibold";
  const seg = (on: boolean) => `min-h-[42px] flex-1 rounded-full px-2 text-[12px] font-semibold ${on ? "bg-clay text-onclay" : "text-muted"}`;
  const group = "glass mt-3 flex gap-1 rounded-full p-1";

  return (
    <div className="px-5 pb-10 pt-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-[30px] font-semibold leading-tight">{u("Profil")}</h1>
      </div>
      <div className="mt-5 flex items-center gap-3">
        <Avatar url={profile?.photo_url ?? null} name={profile?.first_name ?? ""} />
        <div className="min-w-0">
          <p className="truncate text-[17px] font-semibold text-ink">{profile?.first_name ?? u("Mehmon")}</p>
          {profile?.username && <p className="text-[13px] text-muted">@{profile.username}</p>}
        </div>
      </div>

      {!stats && statsError && (
        <section className="glass mt-6 rounded-[22px] p-4" role="alert">
          <p className="text-[14px] font-semibold">{u("Statistika yuklanmadi")}</p>
          <p className="mt-1 break-words text-[12px] text-muted">{statsError}</p>
          <button className="mt-3 min-h-[42px] rounded-full bg-clay px-5 text-[13px] font-semibold text-onclay" onClick={reloadStats}>{u("Qayta urinish")}</button>
        </section>
      )}

      {stats && (
        <>
          <section className="mt-8" aria-label={u("Haftalik faollik")}>
            <div className="flex items-center justify-between">
              <h2 className={h2}>{u("Faollik")}</h2>
              <span className="text-[12px] text-muted">{activeDays}/7 {u("kun")}</span>
            </div>
            <div className="mt-4 flex gap-2" role="group" aria-label={u("Haftalik faollik")}>
              {DAYS.map((d, i) => {
                const selected = sel === i;
                const today = i === stats.todayIndex;
                return (
                  <button key={d} onClick={() => setSel(selected ? null : i)} aria-pressed={selected}
                    className={`flex min-h-[54px] flex-1 flex-col items-center justify-center gap-2 rounded-2xl text-[12px] font-semibold ${selected ? "bg-clay text-onclay" : "glass text-ink"} ${today && !selected ? "ring-1 ring-clay" : ""}`}>
                    <span>{u(d)}</span>
                    <span className={`h-1.5 w-1.5 rounded-full ${stats.week[i] ? (selected ? "bg-onclay" : "bg-clay") : "bg-transparent"}`} />
                  </button>
                );
              })}
            </div>
            <Bars values={counts} className="mt-4 h-10 w-full text-clay" />
          </section>

          <section className="mt-8" aria-label={u("Statistika")}>
            <h2 className={h2}>{u("Statistika")}</h2>
            <div className="glass mt-3 grid grid-cols-3 divide-x divide-[var(--line)] rounded-[22px] py-4">
              {[[reads, "O‘qilgan fikrlar"], [stats.categories, "Yo‘nalishlar"], [stats.streak, "Ketma-ket kun"]].map(([n, label]) => (
                <div key={label as string} className="px-3">
                  <div className="text-[29px] font-semibold leading-none tabular-nums">{n}</div>
                  <div className="mt-2 text-[10px] leading-tight text-muted">{u(label as string)}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-8" aria-label={u("O‘qish tarixi")}>
            <div className="flex items-center justify-between">
              <h2 className={h2}>{u("O‘qish tarixi")}</h2>
              <button className="text-[12px] text-muted" onClick={() => setSel(null)}>{u("Hammasi")}</button>
            </div>
            <div className="mt-3 grid gap-2">
              {rows.length === 0 && <p className="glass rounded-[18px] p-4 text-[13px] text-muted">{u("Bu kunda fikr o‘qilmagan.")}</p>}
              {rows.map((h) => (
                <div key={`${h.day}-${h.thought_id}`} className="glass flex items-center gap-3 rounded-[18px] px-4 py-3">
                  <span className="min-w-0 flex-1 truncate text-[14px]">{c(h.title)}</span>
                  <span className="shrink-0 text-[11px] text-muted">{dm(h.day)}</span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <section className="mt-8">
        <h2 className={h2}>{u("Ko‘rinish")}</h2>
        <div className={group} role="group" aria-label={u("Ko‘rinish")}>
          {([[ "auto", "Avto" ], [ "light", "Kunduzgi" ], [ "dark", "Tungi" ]] as const).map(([k, label]) => (
            <button key={k} className={seg(theme === k)} aria-pressed={theme === k} onClick={() => setTheme(k)}>{u(label)}</button>
          ))}
        </div>
        <h2 className={`${h2} mt-6`}>{u("Alifbo")}</h2>
        <div className={group} role="group" aria-label={u("Alifbo")}>
          <button className={seg(alphabet === "new")} aria-pressed={alphabet === "new"} onClick={() => changeAlphabet("new")}>Yangi: Ö Ğ Ş Ç</button>
          <button className={seg(alphabet === "old")} aria-pressed={alphabet === "old"} onClick={() => changeAlphabet("old")}>Eski: O‘ G‘ Sh Ch</button>
        </div>
      </section>
      <p className="mt-8 text-[11px] text-muted">v {__BUILD__} · {u("rol")}: {profile?.role === "admin" ? "admin" : u("oddiy")}</p>
    </div>
  );
}
