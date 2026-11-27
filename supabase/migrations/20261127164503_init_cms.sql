-- ============ Admin authorization ============
create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create policy "admins read self" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- ============ updated_at helper ============
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end; $$;

-- ============ Site settings (singleton) ============
create table public.site_settings (
  id smallint primary key default 1 check (id = 1),
  first_name text not null,
  last_name text not null,
  monogram text not null default '',
  role text not null default '',
  tagline text not null default '',
  availability text not null default '',
  location text not null default '',
  timezone text not null default '',
  email text not null default '',
  focus text[] not null default '{}',
  spoken_languages jsonb not null default '[]',   -- [{code, level, label}]
  portrait jsonb,                                  -- {path, alt, width, height} | null
  resume jsonb,                                    -- {label, href, external} | null (href may be storage path)
  social jsonb not null default '[]',              -- Link[]
  nav jsonb not null default '[]',                 -- Link[]
  seo jsonb not null default '{}',                 -- {title, description, ogImage?: {path,...}}
  updated_at timestamptz not null default now()
);

-- ============ Home content (singleton, section copy + lists) ============
create table public.home_content (
  id smallint primary key default 1 check (id = 1),
  stats jsonb not null default '[]',               -- Stat[]
  about jsonb not null default '{}',               -- AboutContent
  code_stack jsonb not null default '[]',          -- CodeStack[]
  work jsonb not null default '{}',                -- SectionCopy
  experience_section jsonb not null default '{}',  -- SectionCopy
  stack_section jsonb not null default '{}',       -- SectionCopy
  stack_rows jsonb not null default '[]',          -- StackRow[]
  capabilities jsonb not null default '[]',        -- Capability[]
  contact jsonb not null default '{}',             -- SectionCopy
  contact_ctas jsonb not null default '[]',        -- Link[]
  updated_at timestamptz not null default now()
);

-- ============ Projects ============
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  category text not null default '',
  period text not null default '',
  summary text not null default '',
  description text,
  highlights text[] not null default '{}',
  tags text[] not null default '{}',
  metrics jsonb not null default '[]',             -- Stat[]
  featured boolean not null default false,
  visual text not null default 'marketplace'
    check (visual in ('marketplace','map-list','translations','access','calendar')),
  image jsonb,                                     -- {path, alt, width, height} | null
  link jsonb,                                      -- Link | null
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index projects_published_order_idx on public.projects (published, sort_order);

-- ============ Experiences ============
create table public.experiences (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  role text not null default '',
  period text not null default '',
  location text not null default '',
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index experiences_published_order_idx on public.experiences (published, sort_order);

-- triggers
create trigger site_settings_updated before update on public.site_settings for each row execute function public.set_updated_at();
create trigger home_content_updated before update on public.home_content for each row execute function public.set_updated_at();
create trigger projects_updated before update on public.projects for each row execute function public.set_updated_at();
create trigger experiences_updated before update on public.experiences for each row execute function public.set_updated_at();

-- ============ RLS ============
alter table public.site_settings enable row level security;
alter table public.home_content enable row level security;
alter table public.projects enable row level security;
alter table public.experiences enable row level security;

create policy "public read site_settings" on public.site_settings for select to anon, authenticated using (true);
create policy "admin write site_settings" on public.site_settings for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "public read home_content" on public.home_content for select to anon, authenticated using (true);
create policy "admin write home_content" on public.home_content for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "read projects" on public.projects for select to anon, authenticated
  using (published or (select public.is_admin()));
create policy "admin insert projects" on public.projects for insert to authenticated with check ((select public.is_admin()));
create policy "admin update projects" on public.projects for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin delete projects" on public.projects for delete to authenticated using ((select public.is_admin()));

create policy "read experiences" on public.experiences for select to anon, authenticated
  using (published or (select public.is_admin()));
create policy "admin insert experiences" on public.experiences for insert to authenticated with check ((select public.is_admin()));
create policy "admin update experiences" on public.experiences for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin delete experiences" on public.experiences for delete to authenticated using ((select public.is_admin()));

-- ============ Storage: public "media" bucket ============
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760,
  array['image/jpeg','image/png','image/webp','image/avif','image/gif','image/svg+xml','application/pdf'])
on conflict (id) do nothing;

create policy "admin insert media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "admin update media" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()))
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "admin delete media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
