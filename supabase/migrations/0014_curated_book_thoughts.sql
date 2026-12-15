-- Saralangan kitob fikrlari: faqat admin tanlaganlari asosiy lentaga chiqadi.
-- Kitob sahifasida esa tanlangan/tanlanmagan barcha fikrlar ko‘rinishda davom etadi.
alter table public.thoughts
  add column if not exists featured boolean not null default false;

drop function if exists public.feed(text, text, int, int, bigint);
create function public.feed(
  p_category text default null,
  p_q text default null,
  p_limit int default 30,
  p_offset int default 0,
  p_book bigint default null
)
returns table (
  id bigint, category text, title text, body text, read_minutes int,
  created_at timestamptz, likes bigint, liked boolean, saved boolean,
  image_url text, format text, blocks jsonb, slides jsonb,
  book_id bigint, book_title text, book_author text, featured boolean
)
language sql stable security definer set search_path = public as $$
  select t.id, t.category, t.title, t.body, t.read_minutes, t.created_at,
    (select count(*) from thought_likes l where l.thought_id = t.id),
    exists (select 1 from thought_likes l where l.thought_id = t.id and l.user_id = auth.uid()),
    exists (select 1 from thought_saves s where s.thought_id = t.id and s.user_id = auth.uid()),
    t.image_url, t.format, t.blocks, t.slides,
    t.book_id, b.title, b.author, t.featured
  from thoughts t
  left join books b on b.id = t.book_id and (b.published or public.is_admin())
  where t.published
    and auth.uid() is not null
    and (t.book_id is null or b.id is not null)
    and (p_category is null or t.category = p_category)
    and (p_book is null or t.book_id = p_book)
    -- Asosiy lenta: mustaqil fikrlar + saralangan kitob fikrlari.
    -- Kitob ichida: shu kitobning barcha fikrlari.
    and (p_book is not null or t.book_id is null or t.featured)
    and (p_q is null or p_q = '' or fold(t.title || ' ' || t.body) like '%' || fold(p_q) || '%')
  order by
    case when p_book is null then extract(epoch from t.created_at) else -extract(epoch from t.created_at) end desc,
    case when p_book is null then t.id else -t.id end desc
  limit least(greatest(p_limit, 1), 50)
  offset greatest(p_offset, 0)
$$;
grant execute on function public.feed to authenticated;
