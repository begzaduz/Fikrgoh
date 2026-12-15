-- Foydalanuvchi tanlagan Fikrgoh avatarini Telegram profil suratidan alohida saqlash.
alter table public.profiles
  add column if not exists avatar_id text
  check (avatar_id is null or avatar_id in ('kuzatuvchi', 'tahlilchi', 'mutafakkir'));
