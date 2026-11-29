/** Karta formati: har karta bitta qisqa fikr. Matnlar bazada KANONIK (yangi) alifboda saqlanadi. */
export const MAX_CARDS = 6;
export const MAX_CARD_CHARS = 220;

/** Bazadan kelgan jsonb'ni tekshirib, xavfsiz string[] ga o‘giradi (yaroqsiz bo‘lsa null). */
export function cleanCards(raw: unknown): string[] | null {
  if (!Array.isArray(raw)) return null;
  const out = raw.filter((x): x is string => typeof x === "string").map((x) => x.trim().slice(0, 400)).filter(Boolean).slice(0, MAX_CARDS + 2);
  return out.length ? out : null;
}

/** Faqat http(s) havolalar ochiladi. */
export const safeUrl = (u?: string | null) => (u && /^https?:\/\//i.test(u.trim()) ? u.trim() : null);
