-- Karta formati ("Qatlam"): short bir nechta qisqa kartadan iborat, oxirida ixtiyoriy manba. Qayta ishga tushirish xavfsiz.
-- Eski slides ustunlari (0009, 0010) o'chirilmaydi: ma'lumot saqlanib turadi, ilova endi ularni ishlatmaydi.
alter table public.shorts
  add column if not exists cards jsonb,
  add column if not exists header text,
  add column if not exists source_title text,
  add column if not exists source_author text,
  add column if not exists source_url text;
