import { BookOpen, Brain, Compass, Cpu, Dumbbell, Feather, FlaskConical, GraduationCap, Heart, HeartPulse, Hourglass, Landmark, Layers, Leaf, Lightbulb, Music, Palette, Sparkles, Target, TrendingUp, Users, type LucideIcon } from "lucide-react";
import { foldForSearch } from "../lib/alphabet";

/** Mavzu so‘ziga qarab ikonka (eski va yangi alifbo bir xil ishlaydi). Birinchi mos kalit g‘olib. */
const RULES: Array<[string[], LucideIcon]> = [
  [["falsafa", "mantiq", "etika"], Landmark],
  [["psixolog", "mindset", "onglilik", "his-tuyg", "emotsi"], Brain],
  [["adabiyot", "kitob", "she'r", "sher", "roman", "hikoya"], BookOpen],
  [["marketing", "brend", "biznes", "iqtisod", "moliya", "pul", "savdo", "startap"], TrendingUp],
  [["sport", "futbol", "fitnes", "mashq"], Dumbbell],
  [["tarix", "qadim", "ajdod"], Hourglass],
  [["texnolog", "dastur", "kod", "sunyi", "internet"], Cpu],
  [["san'at", "sanat", "dizayn", "rassom", "kino", "film"], Palette],
  [["musiqa", "qo'shiq", "qoshiq"], Music],
  [["salomat", "sog'liq", "sogliq", "tibbiyot", "uyqu"], HeartPulse],
  [["fan", "ilm", "kimyo", "fizika", "biolog"], FlaskConical],
  [["talim", "ta'lim", "o'qish", "oqish", "o'rgan", "organ"], GraduationCap],
  [["jamiyat", "siyosat", "madaniyat", "mulohaza", "huquq"], Users],
  [["sayohat", "safar", "geograf"], Compass],
  [["oila", "munosabat", "sevgi", "do'st", "dost"], Heart],
  [["tabiat", "ekolog", "hayvon"], Leaf],
  [["odat", "unumdor", "maqsad", "diqqat", "intizom"], Target],
  [["fikr", "g'oya", "goya"], Lightbulb],
];
/** Hech biriga mos kelmasa: mavzu nomidan barqaror tanlanadi (har yangi mavzu o‘z belgisini oladi). */
const FALLBACK: LucideIcon[] = [Sparkles, Feather, Compass, Layers, Lightbulb];

export function topicIcon(category: string): LucideIcon {
  const k = foldForSearch(category);
  for (const [keys, icon] of RULES) if (keys.some((w) => k.includes(foldForSearch(w)))) return icon;
  let h = 0;
  for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return FALLBACK[h % FALLBACK.length]!;
}

export function TopicIcon({ category, size = 18, className }: { category: string; size?: number; className?: string }) {
  const I = topicIcon(category);
  return <I size={size} className={className} aria-hidden="true" />;
}
