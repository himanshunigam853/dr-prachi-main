create extension if not exists pgcrypto;

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null unique check (email = lower(email)),
  password_hash text not null,
  role text not null default 'author' check (role in ('author', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  meta_title text not null default '',
  meta_description text not null default '',
  keywords text not null default '',
  category text not null,
  excerpt text not null,
  content text not null default '',
  image text not null default '',
  image_alt text not null default '',
  status text not null default 'published' check (status in ('draft', 'published')),
  deleted_at timestamptz,
  author_id uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  phone text not null check (char_length(phone) between 1 and 30),
  email text not null default '' check (char_length(email) <= 254),
  reason text not null default '' check (char_length(reason) <= 120),
  message text not null default '' check (char_length(message) <= 3000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists users_set_updated_at on public.users;
create trigger users_set_updated_at before update on public.users
for each row execute function public.set_updated_at();
drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at before update on public.posts
for each row execute function public.set_updated_at();
drop trigger if exists inquiries_set_updated_at on public.inquiries;
create trigger inquiries_set_updated_at before update on public.inquiries
for each row execute function public.set_updated_at();

create index if not exists posts_status_created_at_idx
  on public.posts (status, created_at desc) where deleted_at is null;
create index if not exists inquiries_created_at_idx
  on public.inquiries (created_at desc);

alter table public.users enable row level security;
alter table public.posts enable row level security;
alter table public.inquiries enable row level security;
revoke all on public.users from anon, authenticated;
revoke all on public.posts from anon, authenticated;
revoke all on public.inquiries from anon, authenticated;
grant all on public.users to service_role;
grant all on public.posts to service_role;
grant all on public.inquiries to service_role;
