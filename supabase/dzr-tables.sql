-- DZ RESEARCH v2.0.0: منشورات الطلبة + حفظ سحابي (شغّله مرة واحدة في Supabase SQL Editor)
create table if not exists public.dzr_posts(
  id uuid primary key default gen_random_uuid(),
  author text not null, title text not null, body text not null,
  category text default 'بحث', created_at timestamptz default now());
create table if not exists public.dzr_researches(
  id uuid primary key default gen_random_uuid(),
  device_id text not null, title text, data jsonb not null,
  created_at timestamptz default now());
alter table public.dzr_posts enable row level security;
alter table public.dzr_researches enable row level security;
drop policy if exists dzr_posts_read on public.dzr_posts;
drop policy if exists dzr_posts_insert on public.dzr_posts;
drop policy if exists dzr_researches_all on public.dzr_researches;
create policy dzr_posts_read on public.dzr_posts for select to authenticated using (true);
create policy dzr_posts_insert on public.dzr_posts for insert to authenticated with check (true);
create policy dzr_researches_all on public.dzr_researches for all to authenticated using (true) with check (true);
grant select, insert on public.dzr_posts to authenticated;
grant select, insert, update, delete on public.dzr_researches to authenticated;
