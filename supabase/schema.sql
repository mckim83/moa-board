-- MOA BOARD Supabase Schema (boards, cards, RLS, Indexes, Realtime)

-- 1. Tables
create table if not exists public.boards (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards(id) on delete cascade,
  author_name text not null check (char_length(trim(author_name)) > 0),
  content text not null check (char_length(trim(content)) > 0),
  color text not null default 'butter' check (color in ('butter', 'peach', 'mint', 'sky', 'lilac', 'paper')),
  image_url text,
  created_at timestamptz not null default now()
);

-- 2. Indexes
create index if not exists boards_owner_idx on public.boards(owner);
create index if not exists cards_board_created_idx on public.cards(board_id, created_at desc);

-- 3. Row Level Security
alter table public.boards enable row level security;
alter table public.cards enable row level security;

-- boards policies
create policy "boards_select_all"
  on public.boards for select
  to anon, authenticated
  using (true);

create policy "boards_insert_own"
  on public.boards for insert
  to authenticated
  with check ((select auth.uid()) = owner);

create policy "boards_update_own"
  on public.boards for update
  to authenticated
  using ((select auth.uid()) = owner)
  with check ((select auth.uid()) = owner);

create policy "boards_delete_own"
  on public.boards for delete
  to authenticated
  using ((select auth.uid()) = owner);

-- cards policies
create policy "cards_select_all"
  on public.cards for select
  to anon, authenticated
  using (true);

create policy "cards_insert_public"
  on public.cards for insert
  to anon, authenticated
  with check (exists (select 1 from public.boards b where b.id = board_id));

create policy "cards_delete_board_owner"
  on public.cards for delete
  to authenticated
  using (
    exists (
      select 1 from public.boards b
      where b.id = cards.board_id
        and b.owner = (select auth.uid())
    )
  );

-- 4. Realtime for cards
alter table public.cards replica identity full;
alter publication supabase_realtime add table public.cards;

-- 5. Storage bucket: card-images (Public, 1MB max, image/jpeg only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('card-images', 'card-images', true, 1048576, array['image/jpeg'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "card_images_select_public"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'card-images');

create policy "card_images_insert_public"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'card-images');

-- 6. Restrict card image_url to this project's card-images bucket only
alter table public.cards
  drop constraint if exists cards_image_url_storage_only;

alter table public.cards
  add constraint cards_image_url_storage_only
  check (
    image_url is null
    or image_url like 'https://iwakkshesndzhnnrxwbk.supabase.co/storage/v1/object/public/card-images/%'
  );
