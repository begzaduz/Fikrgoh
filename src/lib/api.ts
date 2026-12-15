import { API_URL, supabase } from "./supabase";
import { tg, tgUserId } from "./tg";
import { cleanCards } from "./cards";
import { cleanBlocks, type ContentBlock } from "./content";

/** Asosiy yo‘nalishlar: fikr, mindset, madaniyat. Admin boshqa mavzuni ham o‘zi yozishi mumkin. */
export type Category = string;
export type Thought = { featured?: boolean; book_id?: number | null; book_title?: string | null; book_author?: string | null; id: number; category: Category; title: string; body: string; read_minutes: number; created_at: string; likes: number; liked: boolean; saved: boolean; image_url?: string | null; format?: "quick" | "article"; blocks?: ContentBlock[] | null; reads?: number };
export type Short = { id: number; category: Category; quote: string; tone: "sand" | "sage" | "ink" | "clay"; video_url: string | null; cards: string[] | null; header: string | null; source_title: string | null; source_author: string | null; source_url: string | null; likes: number; liked: boolean };
export const BOOK_KINDS = ["kitob", "maqola", "podkast", "film", "boshqa"] as const;
export type Book = { id: number; title: string; author: string; kind: (typeof BOOK_KINDS)[number]; cover_url: string | null; ideas: number };
export type BookInput = { title: string; author: string; kind: Book["kind"]; cover_url: string | null };
export type Stats = { reads: number; categories: number; streak: number; today: boolean; week: boolean[]; todayIndex: number; level: 0 | 1 | 2; levelTo: number | null };
export type Profile = { id: string; first_name: string; username: string | null; photo_url?: string | null; avatar_id?: "kuzatuvchi" | "tahlilchi" | "mutafakkir" | null; role: "reader" | "admin"; alphabet: "new" | "old" };

const must = <T>(r: { data: T | null; error: { message: string } | null }): T => {
  if (r.error || r.data === null) throw new Error(r.error?.message ?? "no data");
  return r.data;
};

/** Telegram initData bilan kiradi (sinov rejimida: DEV_AUTH yoqilgan bo‘lsa, dev foydalanuvchi bilan). */
export async function login(): Promise<{ ok: boolean; error?: string }> {
  const { data } = await supabase.auth.getSession();
  const initData = tg()?.initData;
  let hasSession = false;
  if (data.session) {
    // Telegram bir qurilmada bir necha akkaunt uchun bir xil saqlash joyini beradi: sessiya hozir ochayotgan akkauntniki bo‘lishi shart.
    const want = initData ? tgUserId(initData) : null;
    const have = Number(data.session.user?.user_metadata?.telegram_id) || null;
    if (want === null || want === have) {
      if (!initData) return { ok: true };
      hasSession = true; // Ism/rasm Telegram'da o‘zgargan bo‘lishi mumkin: kirish funksiyasi profilni yangilaydi.
    } else await supabase.auth.signOut({ scope: "local" });
  }
  const body = initData ? { initData } : import.meta.env.DEV ? { dev: { telegramId: 100001, firstName: "Bekzod" } } : null;
  if (!body) return { ok: false, error: "Telegram ma’lumoti (initData) kelmadi" };
  // Oddiy fetch: faqat funksiya ruxsat bergan sarlavhalar (content-type, apikey, authorization) yuboriladi.
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
  let res: Response;
  try {
    res = await fetch(`${API_URL}/functions/v1/swift-processor`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${key}` },
      body: JSON.stringify(body),
    });
  } catch (e) {
    if (hasSession) return { ok: true }; // tarmoq yo‘q: eski sessiya bilan davom etamiz
    return { ok: false, error: `Tarmoq xatosi (${e instanceof Error ? e.message : "noma’lum"})` };
  }
  const out = (await res.json().catch(() => null)) as { access_token?: string; refresh_token?: string; error?: string; message?: string } | null;
  if (!res.ok || !out?.access_token) {
    if (hasSession) return { ok: true };
    return { ok: false, error: `${res.status}: ${out?.error ?? out?.message ?? "javob noto‘g‘ri"}` };
  }
  const set = await supabase.auth.setSession({ access_token: out.access_token, refresh_token: out.refresh_token ?? "" });
  return set.error ? { ok: false, error: set.error.message } : { ok: true };
}

export const getProfile = async () => {
  const full = await supabase.from("profiles").select("id, first_name, username, photo_url, avatar_id, role, alphabet").single();
  if (!full.error && full.data) return full.data as Profile;
  const photo = await supabase.from("profiles").select("id, first_name, username, photo_url, role, alphabet").single();
  if (!photo.error && photo.data) return photo.data as Profile;
  // Eski bazalarda photo_url yoki avatar_id migratsiyasi hali qo‘llanmagan bo‘lishi mumkin.
  return must(await supabase.from("profiles").select("id, first_name, username, role, alphabet").single()) as Profile;
};
export const setAvatarId = async (avatarId: NonNullable<Profile["avatar_id"]>) => {
  const r = await supabase.from("profiles").update({ avatar_id: avatarId }).not("id", "is", null);
  if (r.error) throw new Error(r.error.message);
};
export const setAlphabet = async (alphabet: "new" | "old") => {
  const r = await supabase.from("profiles").update({ alphabet }).not("id", "is", null);
  if (r.error) throw new Error(r.error.message);
};
export const PAGE = 30;

const norm = (rows: Thought[]): Thought[] =>
  rows.map((t) => ({ ...t, format: t.format === "quick" ? "quick" : "article", blocks: cleanBlocks(t.blocks), reads: t.reads === undefined ? undefined : Number(t.reads) }));

/** offset > 0 bo‘lsa 0005_feed_offset.sql kerak; birinchi sahifa eski bazada ham ishlaydi. */
export const getFeed = async (q = "", offset = 0, category = "", book = 0): Promise<Thought[]> =>
  norm(must(await supabase.rpc("feed", {
    p_q: q || null, p_limit: PAGE,
    ...(offset > 0 ? { p_offset: offset } : {}),
    ...(category ? { p_category: category } : {}),
    ...(book ? { p_book: book } : {}),
  })) as Thought[]);

/** Eng ko‘p o‘qilganlar (0012_top_thoughts.sql). Funksiya hali yo‘q bo‘lsa bo‘sh qaytadi: bosh sahifa o‘zi zaxira tuzadi. */
export const getTop = async (): Promise<Thought[]> => {
  const r = await supabase.rpc("top_thoughts", { p_limit: 10 });
  return r.error ? [] : norm((r.data ?? []) as Thought[]);
};

/** video_url ustuni (0002_media.sql) hali yaratilmagan bo‘lsa ham ro‘yxat ishlashi uchun zaxira so‘rov. Yoqtirishlar (0004) bo‘lmasa 0 deb olinadi. */
export const getShorts = async (): Promise<Short[]> => {
  type Row = Omit<Short, "likes" | "liked" | "cards"> & { cards?: unknown };
  let rows: Row[];
  const full = await supabase.from("shorts").select("id, category, quote, tone, video_url, cards, header, source_title, source_author, source_url").eq("published", true).order("position");
  if (!full.error) rows = (full.data ?? []) as Row[];
  else {
    // cards ustunlari (0011) yoki video_url (0002) yo‘q bo‘lsa, zaxira so‘rovlar.
    const mid = await supabase.from("shorts").select("id, category, quote, tone, video_url").eq("published", true).order("position");
    if (!mid.error) rows = (mid.data ?? []) as Row[];
    else {
      const basic = await supabase.from("shorts").select("id, category, quote, tone").eq("published", true).order("position");
      if (basic.error) throw new Error(basic.error.message);
      rows = (basic.data ?? []).map((x) => ({ ...x, video_url: null })) as Row[];
    }
  }
  const sum = await supabase.rpc("short_likes_summary");
  const list = !sum.error && Array.isArray(sum.data) ? (sum.data as Array<{ short_id: number; likes: number | string; liked: boolean }>) : [];
  const by = new Map(list.map((r) => [r.short_id, r]));
  return rows.map((x) => ({ ...x, cards: cleanCards(x.cards), header: x.header ?? null, source_title: x.source_title ?? null, source_author: x.source_author ?? null, source_url: x.source_url ?? null, likes: Number(by.get(x.id)?.likes ?? 0), liked: !!by.get(x.id)?.liked }));
};

export async function setShortLike(shortId: number, on: boolean) {
  const uid = (await supabase.auth.getSession()).data.session?.user.id;
  if (!uid) throw new Error("no user");
  const r = on
    ? await supabase.from("short_likes").upsert({ user_id: uid, short_id: shortId })
    : await supabase.from("short_likes").delete().eq("user_id", uid).eq("short_id", shortId);
  if (r.error) throw new Error(r.error.message);
}
export const getStats = async () => must(await supabase.rpc("get_stats")) as Stats;
export type HistoryItem = { day: string; thought_id: number; title: string };
/** Oxirgi o‘qilgan fikrlar (profil "Tarix" bo‘limi). */
export async function getHistory(): Promise<HistoryItem[]> {
  const r = await supabase.from("thought_reads").select("day, thought_id, thoughts(title)").order("day", { ascending: false }).order("thought_id", { ascending: false }).limit(60);
  if (r.error) throw new Error(r.error.message);
  type Row = { day: string; thought_id: number; thoughts: { title: string } | { title: string }[] | null };
  return ((r.data ?? []) as unknown as Row[]).map((x) => ({ day: x.day, thought_id: x.thought_id, title: (Array.isArray(x.thoughts) ? x.thoughts[0]?.title : x.thoughts?.title) ?? "" }));
}
export async function recordRead(thoughtId: number) {
  const r = await supabase.rpc("record_read", { p_thought_id: thoughtId });
  if (r.error) throw new Error(r.error.message);
}

export async function setReaction(thoughtId: number, on: boolean) {
  const table = "thought_likes";
  const uid = (await supabase.auth.getSession()).data.session?.user.id;
  if (!uid) throw new Error("no user");
  const r = on
    ? await supabase.from(table).upsert({ user_id: uid, thought_id: thoughtId })
    : await supabase.from(table).delete().eq("user_id", uid).eq("thought_id", thoughtId);
  if (r.error) throw new Error(r.error.message);
}

/* ---------- Admin: joylash, tahrirlash, o‘chirish, video yuklash (RLS faqat adminga ruxsat beradi) ---------- */
const minutes = (body: string) => Math.max(1, Math.ceil(body.trim().split(/\s+/).length / 180));
const fail = (e: { message: string } | null) => {
  if (e) throw new Error(e.message);
};

export async function createThought(authorId: string, p: { category: Category; title: string; body: string; image_url?: string | null; format?: Thought["format"]; blocks?: ContentBlock[] | null; book_id?: number | null }) {
  fail((await supabase.from("thoughts").insert({ author_id: authorId, category: p.category, title: p.title, body: p.body, read_minutes: minutes(p.body), format: p.format ?? "article", blocks: p.blocks ?? null, ...("image_url" in p ? { image_url: p.image_url } : {}), ...("book_id" in p ? { book_id: p.book_id } : {}) })).error);
}
export async function setThoughtFeatured(id: number, featured: boolean) {
  const r = await supabase.from("thoughts").update({ featured }).eq("id", id).select("id");
  fail(r.error);
  if (!r.data?.length) throw new Error("topilmadi yoki ruxsat yo‘q");
}

export async function updateThought(id: number, p: { category: Category; title: string; body: string; image_url?: string | null; format?: Thought["format"]; blocks?: ContentBlock[] | null; book_id?: number | null }) {
  const r = await supabase.from("thoughts").update({ category: p.category, title: p.title, body: p.body, read_minutes: minutes(p.body), format: p.format ?? "article", blocks: p.blocks ?? null, ...("image_url" in p ? { image_url: p.image_url } : {}), ...("book_id" in p ? { book_id: p.book_id } : {}) }).eq("id", id).select("id");
  fail(r.error);
  if (!r.data?.length) throw new Error("topilmadi yoki ruxsat yo‘q");
}
export async function deleteThought(id: number) {
  const r = await supabase.from("thoughts").delete().eq("id", id).select("id");
  fail(r.error);
  if (!r.data?.length) throw new Error("topilmadi yoki ruxsat yo‘q");
}

/** Kitoblar (0013_books.sql). Jadval hali yo‘q bo‘lsa bo‘sh qaytadi: ilova eskicha ishlayveradi. */
export const getBooks = async (): Promise<Book[]> => {
  const r = await supabase.from("books").select("id, title, author, kind, cover_url, thoughts(count)").eq("published", true).order("created_at", { ascending: false });
  if (r.error) return [];
  type Row = Omit<Book, "ideas"> & { thoughts: Array<{ count: number }> | null };
  return ((r.data ?? []) as unknown as Row[]).map(({ thoughts, ...b }) => ({ ...b, ideas: Number(thoughts?.[0]?.count ?? 0) }));
};
export async function createBook(p: BookInput) {
  fail((await supabase.from("books").insert(p)).error);
}
export async function updateBook(id: number, p: BookInput) {
  const r = await supabase.from("books").update(p).eq("id", id).select("id");
  fail(r.error);
  if (!r.data?.length) throw new Error("topilmadi yoki ruxsat yo‘q");
}
export async function deleteBook(id: number) {
  const r = await supabase.from("books").delete().eq("id", id).select("id");
  fail(r.error);
  if (!r.data?.length) throw new Error("topilmadi yoki ruxsat yo‘q");
}

type ShortInput = { category: Category; quote: string; tone: Short["tone"]; video_url: string | null; cards: string[] | null; header: string | null; source_title: string | null; source_author: string | null; source_url: string | null };
export async function createShort(p: ShortInput) {
  // Yangisi birinchi chiqishi uchun salbiy tartib raqami (ro‘yxat position bo‘yicha o‘sish tartibida).
  fail((await supabase.from("shorts").insert({ ...p, position: -Math.floor(Date.now() / 1000) })).error);
}
export async function updateShort(id: number, p: ShortInput) {
  const r = await supabase.from("shorts").update(p).eq("id", id).select("id");
  fail(r.error);
  if (!r.data?.length) throw new Error("topilmadi yoki ruxsat yo‘q");
}
export async function deleteShort(id: number) {
  const r = await supabase.from("shorts").delete().eq("id", id).select("id");
  fail(r.error);
  if (!r.data?.length) throw new Error("topilmadi yoki ruxsat yo‘q");
}

export const BUCKET = "shorts-media";
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // Supabase bepul tarifidagi bitta fayl chegarasi
const DIRECT = import.meta.env.VITE_SUPABASE_URL as string;

/** Bazada saqlangan to‘g‘ridan-to‘g‘ri video havolasini o‘z proksimiz (/sb) orqali ochiladigan havolaga o‘giradi (supabase.co yopiq tarmoqlar uchun zaxira). */
export const proxied = (url: string) => (DIRECT && url.startsWith(DIRECT) ? API_URL + url.slice(DIRECT.length) : url);

const EXT: Record<string, string> = { "video/webm": "webm", "video/quicktime": "mov", "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Videoni (yoki rasmni) Storage'ga yuklaydi (foiz bilan). Avval to‘g‘ridan-to‘g‘ri, tarmoq xatosi bo‘lsa Vercel proksi orqali. Ochiq havolani qaytaradi. */
export async function uploadVideo(file: File, onProgress: (pct: number) => void): Promise<string> {
  const ext = EXT[file.type] ?? "mp4";
  const path = `${crypto.randomUUID()}.${ext}`;
  const token = (await supabase.auth.getSession()).data.session?.access_token;
  if (!token) throw new Error("kirish kerak");
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

  const send = (base: string) =>
    new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${base}/storage/v1/object/${BUCKET}/${path}`);
      xhr.setRequestHeader("apikey", key);
      xhr.setRequestHeader("Authorization", `Bearer ${token}`);
      xhr.setRequestHeader("Content-Type", file.type);
      xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
      xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error(`${xhr.status}: ${xhr.responseText.slice(0, 120)}`)));
      xhr.onerror = () => reject(Object.assign(new Error("tarmoq xatosi"), { network: true }));
      xhr.send(file);
    });

  try {
    await send(DIRECT);
  } catch (e) {
    if (!(e as { network?: boolean }).network) throw e;
    await send(API_URL);
  }
  return `${DIRECT}/storage/v1/object/public/${BUCKET}/${path}`;
}

/** Eski/o‘chirilgan video faylini Storage'dan olib tashlaydi (xato bo‘lsa e’tibor bermaydi). */
export async function removeVideo(url: string | null) {
  const path = url?.split(`/${BUCKET}/`)[1];
  if (path) await supabase.storage.from(BUCKET).remove([path]).catch(() => {});
}

/** Fikr rasmi uchun: yuklash bitta (video bilan bir xil bucket). */
export const uploadImage = uploadVideo;
