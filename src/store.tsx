import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as api from "./lib/api";
import type { ContentBlock } from "./lib/content";
import { toNew, toOld } from "./lib/alphabet";
import { configured } from "./lib/supabase";
import { haptic, tg } from "./lib/tg";
import { applyTheme, loadTheme, saveTheme, systemDark, type Theme } from "./lib/theme";

type Status = "loading" | "ready" | "guest" | "unconfigured";
type Alpha = "new" | "old";
/** id bo‘lsa tahrirlash, bo‘lmasa yangi joylash. */
export type PublishInput =
  | { kind: "thought"; id?: number; category: api.Category; title: string; body: string; format?: api.Thought["format"]; blocks?: ContentBlock[] | null; imageUrl?: string | null; oldImageUrl?: string | null; oldBlocks?: ContentBlock[] | null; bookId?: number | null; oldBookId?: number | null }
  | { kind: "short"; id?: number; category: api.Category; quote: string; tone: api.Short["tone"]; videoUrl: string | null; oldVideoUrl?: string | null; cards?: string[] | null; header?: string | null; source_title?: string | null; source_author?: string | null; source_url?: string | null };

export type ComposerState =
  | null
  | { mode: "new"; bookId?: number }
  | { mode: "edit"; kind: "thought"; id: number; category: api.Category; title: string; body: string; image_url?: string | null; format?: api.Thought["format"]; blocks?: ContentBlock[] | null; book_id?: number | null }
  | { mode: "edit"; kind: "short"; id: number; category: api.Category; quote: string; tone: api.Short["tone"]; video_url: string | null; cards?: string[] | null; header?: string | null; source_title?: string | null; source_author?: string | null; source_url?: string | null };

type Store = {
  status: Status;
  loginError: string;
  profile: api.Profile | null;
  alphabet: Alpha;
  theme: Theme;
  /** Hozir qorong‘i ko‘rinyaptimi ("auto" bo‘lsa tizim sozlamasiga qarab). */
  dark: boolean;
  setTheme: (t: Theme) => void;
  /** Interfeys matni: manba ESKI alifboda yoziladi, ko‘rsatishda tanlangan alifboga o‘giriladi. */
  u: (oldSource: string) => string;
  /** Baza matni: KANONIK (yangi) alifboda saqlanadi, kerak bo‘lsa eskiga o‘giriladi. */
  c: (canonical: string) => string;
  thoughts: api.Thought[];
  /** Eng ko‘p o‘qilgan fikrlar (oxirgi 30 kun). 0012 bo‘lmasa bo‘sh. */
  top: api.Thought[];
  shorts: api.Short[];
  /** Kitoblar ro‘yxati (0013_books.sql bo‘lmasa bo‘sh). */
  books: api.Book[];
  /** Fikrdan kitobga o‘tish so‘rovi: Kitoblar sahifasi o‘qib, tozalaydi. */
  pendingBook: number | null;
  requestBook: (id: number) => void;
  clearBook: () => void;
  saveBook: (id: number | undefined, b: api.BookInput, oldCover?: string | null) => Promise<boolean>;
  removeBook: (id: number) => Promise<boolean>;
  stats: api.Stats | null;
  statsError: string;
  reloadStats: () => void;
  history: api.HistoryItem[];
  /** Boshqa sahifadan ("Kitoblar") fikrni ochish so‘rovi: Bosh sahifa o‘qib, tozalaydi. */
  pendingOpen: number | null;
  requestOpen: (id: number) => void;
  clearOpen: () => void;
  /** Qidiruvdan tanlangan fikrni lentaga qo‘shadi (bosh sahifa uni ocha olishi uchun). */
  injectThought: (t: api.Thought) => void;
  /** Fikr ochilganda chaqiriladi: o‘qilganini yozadi va profil ko‘rsatkichlarini yangilaydi. */
  markRead: (id: number) => void;
  notice: string;
  hasMore: boolean;
  loadMore: () => void;
  react: (t: api.Thought) => void;
  reactShort: (s: api.Short) => void;
  changeAlphabet: (a: Alpha) => void;
  canWrite: boolean;
  publish: (p: PublishInput) => Promise<boolean>;
  remove: (kind: "thought" | "short", id: number) => Promise<void>;
  setFeatured: (id: number, featured: boolean) => Promise<void>;
  composer: ComposerState;
  setComposer: (c: ComposerState) => void;
};

const Ctx = createContext<Store>(null!);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [profile, setProfile] = useState<api.Profile | null>(null);
  const [thoughts, setThoughts] = useState<api.Thought[]>([]);
  const [top, setTop] = useState<api.Thought[]>([]);
  const [shorts, setShorts] = useState<api.Short[]>([]);
  const [books, setBooks] = useState<api.Book[]>([]);
  const [pendingBook, setPendingBook] = useState<number | null>(null);
  const requestBook = useCallback((id: number) => setPendingBook(id), []);
  const clearBook = useCallback(() => setPendingBook(null), []);
  const [stats, setStats] = useState<api.Stats | null>(null);
  const [statsError, setStatsError] = useState("");
  const [history, setHistory] = useState<api.HistoryItem[]>([]);
  const [pendingOpen, setPendingOpen] = useState<number | null>(null);
  const requestOpen = useCallback((id: number) => setPendingOpen(id), []);
  const clearOpen = useCallback(() => setPendingOpen(null), []);
  const injectThought = useCallback((t: api.Thought) => setThoughts((v) => (v.some((x) => x.id === t.id) ? v : [t, ...v])), []);
  const [notice, setNotice] = useState("");
  const [loginError, setLoginError] = useState("");
  const [composer, setComposer] = useState<ComposerState>(null);
  const timer = useRef<number>();
  const thoughtsRef = useRef<api.Thought[]>([]);
  thoughtsRef.current = thoughts;
  const [hasMore, setHasMore] = useState(false);
  const feedSeq = useRef(0);     // eskirgan javoblarni tashlab yuborish uchun
  const loadingMore = useRef(false);
  const [theme, setThemeState] = useState<Theme>(loadTheme);
  const [sysDark, setSysDark] = useState(systemDark);
  const dark = theme === "dark" || (theme === "auto" && sysDark);
  const setTheme = useCallback((t: Theme) => { saveTheme(t); setThemeState(t); }, []);
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return;
    const on = () => setSysDark(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useEffect(() => applyTheme(theme), [theme, sysDark]);

  const alphabet: Alpha = profile?.alphabet ?? "new";
  const u = useCallback((s: string) => (alphabet === "old" ? s : toNew(s)), [alphabet]);
  const c = useCallback((s: string) => (alphabet === "old" ? toOld(s) : s), [alphabet]);

  const flash = useCallback((m: string) => {
    setNotice(m);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(""), 2200);
  }, []);

  useEffect(() => {
    tg()?.ready();
    tg()?.expand();
    if (!configured) return setStatus("unconfigured");
    (async () => {
      const l = await api.login();
      if (!l.ok) {
        setLoginError(l.error ?? "");
        return setStatus("guest");
      }
      const [p, f, s, st, h, tp, bk] = await Promise.allSettled([api.getProfile(), api.getFeed(), api.getShorts(), api.getStats(), api.getHistory(), api.getTop(), api.getBooks()]);
      if (p.status === "fulfilled") setProfile(p.value);
      if (f.status === "fulfilled") { setThoughts(f.value); setHasMore(f.value.length >= api.PAGE); }
      if (s.status === "fulfilled") setShorts(s.value);
      if (st.status === "fulfilled") setStats(st.value);
      else setStatsError(st.reason instanceof Error ? st.reason.message : "noma’lum xato");
      if (h.status === "fulfilled") setHistory(h.value);
      if (tp.status === "fulfilled") setTop(tp.value);
      if (bk.status === "fulfilled") setBooks(bk.value);
      setStatus("ready");
    })();
  }, []);

  const reloadStats = useCallback(() => {
    setStatsError("");
    Promise.all([api.getStats(), api.getHistory()])
      .then(([st, h]) => { setStats(st); setHistory(h); })
      .catch((e) => setStatsError(e instanceof Error ? e.message : "noma’lum xato"));
  }, []);

  const loadMore = useCallback(() => {
    if (loadingMore.current) return;
    loadingMore.current = true;
    const seq = feedSeq.current;
    api.getFeed("", thoughtsRef.current.length)
      .then((rows) => {
        if (seq !== feedSeq.current) return;
        setThoughts((v) => [...v, ...rows.filter((r) => !v.some((x) => x.id === r.id))]);
        setHasMore(rows.length >= api.PAGE);
      })
      .catch(() => flash("Yana yuklab bo‘lmadi"))
      .finally(() => { loadingMore.current = false; });
  }, [flash]);

  const react: Store["react"] = (t) => {
    const on = !t.liked;
    const patch = (x: api.Thought) => ({ ...x, liked: on, likes: x.likes + (on ? 1 : -1) });
    haptic.tap();
    setThoughts((v) => v.map((x) => (x.id === t.id ? patch(x) : x)));
    setTop((v) => v.map((x) => (x.id === t.id ? patch(x) : x)));
    api.setReaction(t.id, on)
      .catch(() => {
        setThoughts((v) => v.map((x) => (x.id === t.id ? t : x)));
        setTop((v) => v.map((x) => (x.id === t.id ? t : x)));
        haptic.err();
        flash("Amal bajarilmadi");
      });
  };

  const reactShort: Store["reactShort"] = (sh) => {
    const on = !sh.liked;
    haptic.tap();
    setShorts((v) => v.map((x) => (x.id === sh.id ? { ...x, liked: on, likes: x.likes + (on ? 1 : -1) } : x)));
    api.setShortLike(sh.id, on).catch(() => {
      setShorts((v) => v.map((x) => (x.id === sh.id ? sh : x)));
      haptic.err();
      flash("Amal bajarilmadi");
    });
  };

  const markRead = useCallback((id: number) => {
    api.recordRead(id).then(() => Promise.all([api.getStats().then(setStats), api.getHistory().then(setHistory)])).catch(() => {});
  }, []);

  const changeAlphabet: Store["changeAlphabet"] = (a) => {
    setProfile((p) => (p ? { ...p, alphabet: a } : p));
    api.setAlphabet(a).catch(() => flash("Sozlama saqlanmadi"));
  };

  const canWrite = profile?.role === "admin";
  const publish: Store["publish"] = async (p) => {
    if (!profile || !canWrite) return false;
    try {
      if (p.kind === "thought") {
        // image_url faqat rasm bor (yoki olib tashlanayotgan) bo‘lsa yuboriladi: 0008 migratsiyasisiz ham eski yozish ishlayveradi.
        const withImg = p.imageUrl || p.oldImageUrl ? { image_url: p.imageUrl ?? null } : {};
        // book_id faqat tanlangan (yoki olib tashlanayotgan) bo‘lsa yuboriladi: 0013 migratsiyasisiz ham eski yozish ishlayveradi.
        const withBook = p.bookId || (p.oldBookId ?? null) !== (p.bookId ?? null) ? { book_id: p.bookId ?? null } : {};
        const body = { category: p.category, title: p.title, body: p.body, format: p.format ?? "article" as const, blocks: p.blocks ?? null, ...withImg, ...withBook };
        if (p.id) await api.updateThought(p.id, body);
        else await api.createThought(profile.id, body);
        if (p.oldImageUrl && p.oldImageUrl !== p.imageUrl && !books.some((b) => b.cover_url === p.oldImageUrl)) void api.removeVideo(p.oldImageUrl);
        const keepBlocks = new Set((p.blocks ?? []).filter((b) => b.type === "image" && b.url).map((b) => b.url!));
        (p.oldBlocks ?? []).filter((b) => b.type === "image" && b.url && !keepBlocks.has(b.url)).forEach((b) => void api.removeVideo(b.url!));
        const rows = await api.getFeed();
        feedSeq.current++;
        setThoughts(rows);
        setHasMore(rows.length >= api.PAGE);
        void api.getTop().then(setTop);
        void api.getBooks().then(setBooks);
      } else {
        const body = { category: p.category, quote: p.quote, tone: p.tone, video_url: p.videoUrl, cards: p.cards?.length ? p.cards : null, header: p.header ?? null, source_title: p.source_title ?? null, source_author: p.source_author ?? null, source_url: p.source_url ?? null };
        if (p.id) await api.updateShort(p.id, body);
        else await api.createShort(body);
        if (p.oldVideoUrl && p.oldVideoUrl !== p.videoUrl) void api.removeVideo(p.oldVideoUrl);
        setShorts(await api.getShorts());
      }
      haptic.ok();
      flash(p.id ? "Saqlandi" : "Joylandi");
      return true;
    } catch (e) {
      haptic.err();
      const m = e instanceof Error ? e.message : "";
      flash(/category_check/.test(m) ? "Bazada 0006_categories.sql ishga tushirilmagan" : /book_id|books/.test(m) ? "Bazada 0013_books.sql ishga tushirilmagan" : /image_url/.test(m) ? "Bazada 0008_thought_image.sql ishga tushirilmagan" : /format|blocks/i.test(m) ? "Bazada 0010_editorial_thoughts.sql migratsiyasini ishga tushiring" : /cards|header|source_/.test(m) ? "Bazada 0011_cards.sql ishga tushirilmagan" : `Saqlab bo‘lmadi${m ? ": " + m : ""}`.slice(0, 140));
      return false;
    }
  };

  const saveBook: Store["saveBook"] = async (id, b, oldCover) => {
    if (!canWrite) return false;
    try {
      if (id) await api.updateBook(id, b);
      else await api.createBook(b);
      if (oldCover && oldCover !== b.cover_url && !thoughts.some((x) => x.image_url === oldCover)) void api.removeVideo(oldCover);
      setBooks(await api.getBooks());
      haptic.ok();
      flash(id ? "Saqlandi" : "Joylandi");
      return true;
    } catch (e) {
      haptic.err();
      const m = e instanceof Error ? e.message : "";
      flash(/books|relation/.test(m) ? "Bazada 0013_books.sql ishga tushirilmagan" : `Saqlab bo‘lmadi${m ? ": " + m : ""}`.slice(0, 140));
      return false;
    }
  };

  const removeBook: Store["removeBook"] = async (id) => {
    if (!canWrite) return false;
    try {
      const old = books.find((x) => x.id === id);
      await api.deleteBook(id);
      if (!thoughts.some((x) => x.image_url && x.image_url === old?.cover_url)) void api.removeVideo(old?.cover_url ?? null);
      setBooks((v) => v.filter((x) => x.id !== id));
      // Kitobdagi fikrlar o‘chmaydi: ular "mustaqil" bo‘lib qoladi.
      const rows = await api.getFeed();
      feedSeq.current++;
      setThoughts(rows);
      setHasMore(rows.length >= api.PAGE);
      haptic.ok();
      flash("O‘chirildi");
      return true;
    } catch (e) {
      haptic.err();
      flash(`O‘chirib bo‘lmadi${e instanceof Error ? ": " + e.message : ""}`.slice(0, 140));
      return false;
    }
  };

  const setFeatured: Store["setFeatured"] = async (id, featured) => {
    if (!canWrite) return;
    try {
      await api.setThoughtFeatured(id, featured);
      const rows = await api.getFeed();
      feedSeq.current++;
      setThoughts(rows);
      setHasMore(rows.length >= api.PAGE);
      haptic.ok();
      flash(featured ? "Saralangan fikrlarga qo‘shildi" : "Saralangan fikrlardan olindi");
    } catch (e) {
      haptic.err();
      flash(`Saralash saqlanmadi${e instanceof Error ? ": " + e.message : ""}`.slice(0, 140));
    }
  };

  const remove: Store["remove"] = async (kind, id) => {
    if (!canWrite) return;
    try {
      if (kind === "thought") {
        const oldThought = thoughts.find((x) => x.id === id);
        await api.deleteThought(id);
        if (!books.some((b) => b.cover_url && b.cover_url === oldThought?.image_url)) void api.removeVideo(oldThought?.image_url ?? null);
        (oldThought?.blocks ?? []).filter((b) => b.type === "image" && b.url).forEach((b) => void api.removeVideo(b.url!));
        setThoughts((v) => v.filter((x) => x.id !== id));
        setTop((v) => v.filter((x) => x.id !== id));
      } else {
        const old = shorts.find((x) => x.id === id);
        await api.deleteShort(id);
        void api.removeVideo(old?.video_url ?? null);
        setShorts((v) => v.filter((x) => x.id !== id));
      }
      haptic.ok();
      flash("O‘chirildi");
    } catch (e) {
      haptic.err();
      flash(`O‘chirib bo‘lmadi${e instanceof Error ? ": " + e.message : ""}`.slice(0, 140));
    }
  };

  const value = useMemo<Store>(
    () => ({ status, loginError, profile, alphabet, theme, dark, setTheme, u, c, thoughts, top, shorts, books, pendingBook, requestBook, clearBook, saveBook, removeBook, stats, statsError, reloadStats, history, pendingOpen, requestOpen, clearOpen, injectThought, markRead, notice, hasMore, loadMore, react, reactShort, changeAlphabet, canWrite, publish, remove, setFeatured, composer, setComposer }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [status, loginError, profile, alphabet, theme, dark, setTheme, u, c, thoughts, top, shorts, books, pendingBook, requestBook, clearBook, stats, statsError, reloadStats, history, pendingOpen, requestOpen, clearOpen, injectThought, markRead, notice, hasMore, canWrite, composer],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
