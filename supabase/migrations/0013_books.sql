-- Kitoblar: har kitob bir necha fikrdan iborat. Fikr Bosh sahifada alohida chiqadi, o‘quvchi xohlasa kitobga o‘tib, qolgan fikrlarni ham o‘qiydi.
-- Mavjud fikrlar o‘zgarmaydi: book_id bo‘sh bo‘lsa, fikr "mustaqil" hisoblanadi. Qayta ishga tushirish xavfsiz.

create table if not exists public.books (
  id bigint generated always as identity primary key,
  title text not null check (char_length(btrim(title)) between 1 and 160),
  author text not null default '' check (char_length(author) <= 120),
  kind text not null default 'kitob' check (kind in ('kitob', 'maqola', 'podkast', 'film', 'boshqa')),
  cover_url text,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.books enable row level security;
drop policy if exists books_read on public.books;
create policy books_read on public.books for select to authenticated using (published or public.is_admin());
drop policy if exists books_admin_write on public.books;
create policy books_admin_write on public.books for all to authenticated using (public.is_admin()) with check (public.is_admin());

alter table public.thoughts add column if not exists book_id bigint references public.books(id) on delete set null;
create index if not exists thoughts_book_idx on public.thoughts (book_id, created_at);

-- Lenta: kitob nomi va muallifi bilan; p_book berilsa, shu kitobdagi fikrlar (eskisi birinchi, o‘qish tartibida).
drop function if exists public.feed(text, text, int, int);
create function public.feed(p_category text default null, p_q text default null, p_limit int default 30, p_offset int default 0, p_book bigint default null)
returns table (
  id bigint, category text, title text, body text, read_minutes int,
  created_at timestamptz, likes bigint, liked boolean, saved boolean,
  image_url text, format text, blocks jsonb, slides jsonb,
  book_id bigint, book_title text, book_author text
)
language sql stable security definer set search_path = public as $$
  select t.id, t.category, t.title, t.body, t.read_minutes, t.created_at,
    (select count(*) from thought_likes l where l.thought_id = t.id),
    exists (select 1 from thought_likes l where l.thought_id = t.id and l.user_id = auth.uid()),
    exists (select 1 from thought_saves s where s.thought_id = t.id and s.user_id = auth.uid()),
    t.image_url, t.format, t.blocks, t.slides,
    t.book_id, b.title, b.author
  from thoughts t
  left join books b on b.id = t.book_id and (b.published or public.is_admin())
  where t.published
    and auth.uid() is not null
    and (t.book_id is null or b.id is not null)
    and (p_category is null or t.category = p_category)
    and (p_book is null or t.book_id = p_book)
    and (p_q is null or p_q = '' or fold(t.title || ' ' || t.body) like '%' || fold(p_q) || '%')
  order by
    case when p_book is null then extract(epoch from t.created_at) else -extract(epoch from t.created_at) end desc,
    case when p_book is null then t.id else -t.id end desc
  limit least(greatest(p_limit, 1), 50)
  offset greatest(p_offset, 0)
$$;
grant execute on function public.feed to authenticated;
