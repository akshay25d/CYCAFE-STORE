-- ============================================================================
-- Cycafe Store — Initial Production Schema Migration (Supabase / PostgreSQL)
-- Migration: 001_initial_schema.sql
-- Matches TypeScript domain contracts in src/lib/types.ts
-- ============================================================================

-- Required extensions
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
do $$ begin
  create type public.app_platform as enum ('windows', 'android', 'web');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.price_type as enum ('free', 'paid', 'freemium');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.app_status as enum ('draft', 'published', 'unpublished');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.scan_status as enum ('pending', 'clean', 'flagged', 'sample');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.moderation_status as enum ('pending', 'approved', 'rejected');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.release_status as enum ('active', 'archived', 'draft');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.download_source as enum ('download_page', 'manual_link', 'web_launch');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.contact_topic as enum ('support', 'report', 'submission', 'feedback');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.contact_status as enum ('open', 'reviewed');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.audit_target_type as enum (
    'application',
    'release',
    'category',
    'review',
    'auth',
    'upload'
  );
exception when duplicate_object then null;
end $$;

-- ----------------------------------------------------------------------------
-- Shared Trigger & Auth Helper Functions
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- Returns true when the caller is the Supabase service_role or an authenticated
-- user with app_metadata.role = 'admin'.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    coalesce(auth.role(), '') = 'service_role'
    or coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin';
$$;

-- ----------------------------------------------------------------------------
-- 1. Categories
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id           text primary key default gen_random_uuid()::text,
  name         text not null check (char_length(trim(name)) between 1 and 80),
  slug         text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description  text not null default '',
  icon         text not null default 'folder',
  accent_from  text not null check (accent_from ~ '^#[0-9A-Fa-f]{6}$'),
  accent_to    text not null check (accent_to ~ '^#[0-9A-Fa-f]{6}$'),
  created_at   timestamptz not null default timezone('utc', now()),
  updated_at   timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. Applications
-- ----------------------------------------------------------------------------
create table if not exists public.applications (
  id                  text primary key default gen_random_uuid()::text,
  name                text not null check (char_length(trim(name)) between 1 and 120),
  slug                text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  short_description   text not null check (char_length(trim(short_description)) between 1 and 280),
  full_description    text not null default '',
  developer           text not null default 'Cycafe Labs',
  category_id         text not null references public.categories(id) on delete restrict,
  platforms           public.app_platform[] not null default array['windows']::public.app_platform[]
                      check (cardinality(platforms) >= 1),
  price_type          public.price_type not null default 'free',
  price_label         text,
  icon_url            text not null,
  screenshots         text[] not null default array[]::text[],
  features            text[] not null default array[]::text[],
  tags                text[] not null default array[]::text[],
  web_url             text,
  is_third_party      boolean not null default false,
  official_source_url text,
  license             text,
  status              public.app_status not null default 'draft',
  featured            boolean not null default false,
  is_sample           boolean not null default false,
  created_at          timestamptz not null default timezone('utc', now()),
  updated_at          timestamptz not null default timezone('utc', now())
);

create index if not exists idx_applications_category_id on public.applications(category_id);
create index if not exists idx_applications_status_updated on public.applications(status, updated_at desc);
create index if not exists idx_applications_published_featured
  on public.applications(featured, updated_at desc)
  where status = 'published';
create index if not exists idx_applications_platforms_gin on public.applications using gin(platforms);
create index if not exists idx_applications_tags_gin on public.applications using gin(tags);
create index if not exists idx_applications_price_type on public.applications(price_type);

drop trigger if exists trg_applications_updated_at on public.applications;
create trigger trg_applications_updated_at
  before update on public.applications
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. Releases
-- ----------------------------------------------------------------------------
create table if not exists public.releases (
  id              text primary key default gen_random_uuid()::text,
  application_id  text not null references public.applications(id) on delete cascade,
  version         text not null check (char_length(trim(version)) between 1 and 40),
  platform        public.app_platform not null,
  file_key        text not null,
  file_url        text not null,
  file_name       text not null,
  file_size_bytes bigint not null default 0 check (file_size_bytes >= 0),
  checksum_sha256 text not null check (checksum_sha256 ~ '^[0-9a-fA-F]{64}$'),
  minimum_os      text not null default '',
  release_notes   text not null default '',
  scan_status     public.scan_status not null default 'pending',
  published_at    timestamptz not null default timezone('utc', now()),
  status          public.release_status not null default 'draft',
  created_at      timestamptz not null default timezone('utc', now()),
  updated_at      timestamptz not null default timezone('utc', now()),
  constraint uq_releases_app_platform_version unique (application_id, platform, version)
);

create index if not exists idx_releases_app_id on public.releases(application_id);
create index if not exists idx_releases_app_platform_status
  on public.releases(application_id, platform, status, published_at desc);
create index if not exists idx_releases_active
  on public.releases(application_id, published_at desc)
  where status = 'active';

drop trigger if exists trg_releases_updated_at on public.releases;
create trigger trg_releases_updated_at
  before update on public.releases
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Reviews
-- ----------------------------------------------------------------------------
create table if not exists public.reviews (
  id                text primary key default gen_random_uuid()::text,
  application_id    text not null references public.applications(id) on delete cascade,
  author_name       text not null check (char_length(trim(author_name)) between 1 and 80),
  rating            smallint not null check (rating between 1 and 5),
  title             text,
  comment           text not null check (char_length(trim(comment)) between 1 and 2000),
  created_at        timestamptz not null default timezone('utc', now()),
  moderation_status public.moderation_status not null default 'pending',
  is_sample         boolean not null default false
);

create index if not exists idx_reviews_app_status_created
  on public.reviews(application_id, moderation_status, created_at desc);
create index if not exists idx_reviews_pending
  on public.reviews(created_at desc)
  where moderation_status = 'pending';

-- ----------------------------------------------------------------------------
-- 5. Download Events
-- ----------------------------------------------------------------------------
create table if not exists public.download_events (
  id              text primary key default gen_random_uuid()::text,
  application_id  text not null references public.applications(id) on delete cascade,
  release_id      text not null references public.releases(id) on delete cascade,
  platform        public.app_platform not null,
  created_at      timestamptz not null default timezone('utc', now()),
  source          public.download_source not null default 'download_page'
);

create index if not exists idx_download_events_app_created
  on public.download_events(application_id, created_at desc);
create index if not exists idx_download_events_release_id
  on public.download_events(release_id);
create index if not exists idx_download_events_created_at
  on public.download_events(created_at desc);

-- ----------------------------------------------------------------------------
-- 6. Contact Submissions
-- ----------------------------------------------------------------------------
create table if not exists public.contact_submissions (
  id          text primary key default gen_random_uuid()::text,
  name        text not null check (char_length(trim(name)) between 1 and 120),
  email       text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  topic       public.contact_topic not null default 'support',
  app_slug    text,
  message     text not null check (char_length(trim(message)) between 5 and 4000),
  created_at  timestamptz not null default timezone('utc', now()),
  status      public.contact_status not null default 'open'
);

create index if not exists idx_contact_submissions_status_created
  on public.contact_submissions(status, created_at desc);

-- ----------------------------------------------------------------------------
-- 7. Audit Logs
-- ----------------------------------------------------------------------------
create table if not exists public.audit_logs (
  id          text primary key default gen_random_uuid()::text,
  actor       text not null,
  action      text not null,
  target_type public.audit_target_type not null,
  target_id   text not null,
  summary     text not null,
  created_at  timestamptz not null default timezone('utc', now())
);

create index if not exists idx_audit_logs_created_at on public.audit_logs(created_at desc);
create index if not exists idx_audit_logs_target on public.audit_logs(target_type, target_id);

-- ----------------------------------------------------------------------------
-- Row Level Security (RLS)
-- Public: read-only access to categories, published applications, active
--         releases of published apps, and approved reviews of published apps.
-- Writes: restricted to service_role / authenticated admin via public.is_admin().
-- ----------------------------------------------------------------------------
alter table public.categories enable row level security;
alter table public.applications enable row level security;
alter table public.releases enable row level security;
alter table public.reviews enable row level security;
alter table public.download_events enable row level security;
alter table public.contact_submissions enable row level security;
alter table public.audit_logs enable row level security;

-- Categories
drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read"
  on public.categories for select
  using (true);

drop policy if exists "categories_admin_all" on public.categories;
create policy "categories_admin_all"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- Applications
drop policy if exists "applications_public_read_published" on public.applications;
create policy "applications_public_read_published"
  on public.applications for select
  using (status = 'published');

drop policy if exists "applications_admin_all" on public.applications;
create policy "applications_admin_all"
  on public.applications for all
  using (public.is_admin())
  with check (public.is_admin());

-- Releases
drop policy if exists "releases_public_read_active" on public.releases;
create policy "releases_public_read_active"
  on public.releases for select
  using (
    status = 'active'
    and exists (
      select 1
      from public.applications a
      where a.id = releases.application_id
        and a.status = 'published'
    )
  );

drop policy if exists "releases_admin_all" on public.releases;
create policy "releases_admin_all"
  on public.releases for all
  using (public.is_admin())
  with check (public.is_admin());

-- Reviews
drop policy if exists "reviews_public_read_approved" on public.reviews;
create policy "reviews_public_read_approved"
  on public.reviews for select
  using (
    moderation_status = 'approved'
    and exists (
      select 1
      from public.applications a
      where a.id = reviews.application_id
        and a.status = 'published'
    )
  );

drop policy if exists "reviews_admin_all" on public.reviews;
create policy "reviews_admin_all"
  on public.reviews for all
  using (public.is_admin())
  with check (public.is_admin());

-- Download Events (admin / service role only)
drop policy if exists "download_events_admin_all" on public.download_events;
create policy "download_events_admin_all"
  on public.download_events for all
  using (public.is_admin())
  with check (public.is_admin());

-- Contact Submissions (admin / service role only)
drop policy if exists "contact_submissions_admin_all" on public.contact_submissions;
create policy "contact_submissions_admin_all"
  on public.contact_submissions for all
  using (public.is_admin())
  with check (public.is_admin());

-- Audit Logs (admin / service role only)
drop policy if exists "audit_logs_admin_all" on public.audit_logs;
create policy "audit_logs_admin_all"
  on public.audit_logs for all
  using (public.is_admin())
  with check (public.is_admin());
