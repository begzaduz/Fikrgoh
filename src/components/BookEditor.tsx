import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { BOOK_KINDS, MAX_IMAGE_BYTES, proxied, uploadImage, type Book } from "../lib/api";
import { toNew } from "../lib/alphabet";
import { useApp } from "../store";

export const KIND_LABEL: Record<Book["kind"], string> = { kitob: "Kitob", maqola: "Maqola", podkast: "Podkast", film: "Film", boshqa: "Boshqa" };

/** Admin uchun: kitob (yoki maqola, podkast, film) yaratish va tahrirlash. Matn eski alifboda yozilsa, yangisiga o‘giriladi. */
export function BookEditor({ book, onClose }: { book: Book | null; onClose: () => void }) {
  const { u, saveBook } = useApp();
  const [title, setTitle] = useState(book?.title ?? "");
  const [author, setAuthor] = useState(book?.author ?? "");
  const [kind, setKind] = useState<Book["kind"]>(book?.kind ?? "kitob");
  const [cover, setCover] = useState<string | null>(book?.cover_url ?? null);
  const [file, setFile] = useState<File | null>(null);
  const [objUrl, setObjUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const picker = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!file) return setObjUrl(null);
    const x = URL.createObjectURL(file);
    setObjUrl(x);
    return () => URL.revokeObjectURL(x);
  }, [file]);

  const shown = objUrl ?? (cover ? proxied(cover) : null);
  const pick = (f?: File) => {
    setError("");
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) return setError("Faqat JPG, PNG yoki WebP rasm tanlang.");
    if (f.size > MAX_IMAGE_BYTES) return setError("Rasm hajmi 5 MB dan oshmasligi kerak.");
    setFile(f);
  };
  const valid = title.trim().length >= 1;

  const submit = async () => {
    if (!valid || busy) return;
    setBusy(true);
    setError("");
    let url = cover;
    if (file) {
      try { url = await uploadImage(file, () => {}); }
      catch (e) { setBusy(false); return setError(`Rasm yuklanmadi: ${e instanceof Error ? e.message : "noma’lum xato"}`); }
    }
    const ok = await saveBook(book?.id, { title: toNew(title.trim()), author: toNew(author.trim()), kind, cover_url: url }, book?.cover_url ?? null);
    setBusy(false);
    if (ok) onClose();
  };

  const field = "w-full rounded-2xl border border-line bg-sand p-3 text-base text-ink placeholder:text-muted";
  const chip = (on: boolean) => `min-h-[40px] shrink-0 rounded-full border px-4 text-[13px] font-semibold ${on ? "border-clay bg-clay text-onclay" : "border-line text-muted"}`;

  return (
    <div className="fixed inset-0 z-[65] flex justify-center bg-paper" role="dialog" aria-modal="true" aria-label={book ? u("Kitobni tahrirlash") : u("Yangi kitob")}>
      <div className="flex h-full w-full max-w-[560px] flex-col">
        <header className="flex items-center justify-between border-b border-line px-4 pb-2 pt-[calc(8px+var(--safe-top))]">
          <h2 className="text-[24px] font-semibold leading-none">{book ? u("Kitobni tahrirlash") : u("Yangi kitob")}</h2>
          <button className="flex min-h-[44px] min-w-[44px] items-center justify-center" onClick={onClose} aria-label={u("Yopish")}><X size={22} /></button>
        </header>
        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label={u("Turi")}>
            {BOOK_KINDS.map((k) => <button key={k} className={chip(kind === k)} aria-pressed={kind === k} onClick={() => setKind(k)}>{u(KIND_LABEL[k])}</button>)}
          </div>
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} aria-label={u("Nomi")} placeholder={u("Nomi (masalan: Atomic Habits)")} className={field} />
          <input value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={120} aria-label={u("Muallif")} placeholder={u("Muallif")} className={field} />
          <div>
            <input ref={picker} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label={u("Rasm tanlash")}
              onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
            {shown ? (
              <div className="relative mx-auto w-40 overflow-hidden rounded-2xl">
                <img src={shown} alt="" className="aspect-[2/3] w-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1.5 bg-gradient-to-t from-black/70 to-transparent p-2">
                  <button className="min-h-[36px] rounded-full bg-black/45 px-3 text-[12px] font-semibold text-white" onClick={() => picker.current?.click()}>{u("Rasmni almashtirish")}</button>
                  <button className="min-h-[36px] rounded-full bg-black/45 px-3 text-[12px] font-semibold text-white" onClick={() => { setFile(null); setCover(null); }}>{u("Olib tashlash")}</button>
                </div>
              </div>
            ) : (
              <button className="flex min-h-[72px] w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-line text-[13px] font-semibold text-muted" onClick={() => picker.current?.click()}>
                <ImagePlus size={18} /> {u("Muqova tanlash")} · <span className="font-normal">2:3</span>
              </button>
            )}
          </div>
          {error && <p role="alert" className="text-[13px] text-clay">{u(error)}</p>}
        </div>
        <div className="border-t border-line p-4 pb-[calc(16px+env(safe-area-inset-bottom,0px))]">
          <button className="min-h-[52px] w-full rounded-full bg-clay text-[16px] font-bold text-onclay disabled:opacity-50" disabled={!valid || busy} onClick={submit}>
            {busy ? u("Yuklanmoqda") : book ? u("Saqlash") : u("Joylash")}
          </button>
        </div>
      </div>
    </div>
  );
}
