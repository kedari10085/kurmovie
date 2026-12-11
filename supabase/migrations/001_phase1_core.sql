-- KurMovie Phase 1 Core Schema (PostgreSQL / Supabase)
-- Covers: Profiles, Movies, Image Provenance, Parental Guides, Audience Pulse,
-- Member Reviews, Member Lists, Editorial Best-Of Lists, Language Tabs,
-- Sponsored Promotions, Copyright Takedowns, Terms Acceptances, and Site Settings.

create extension if not exists pgcrypto;

-- 1. User Profiles & Taste Preferences (Sections 3, 18)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text not null default 'Movie Lover',
  avatar_url text,
  role text not null default 'member'
    check (role in ('visitor', 'member', 'writer', 'director', 'crew', 'admin')),
  is_public_profile boolean not null default false,
  taste_tags text[] not null default '{}',
  taste_languages text[] not null default '{}',
  taste_movie_ids bigint[] not null default '{}',
  weekly_picks_opt_in boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Movies Catalog & KurScore Reviews (Sections 4, 13, 16, 22)
create table if not exists public.movies (
  id bigserial primary key,
  tmdb_id bigint unique,
  slug text not null unique,
  title text not null,
  original_title text,
  tagline text,
  synopsis text,
  release_date date,
  release_year int,
  runtime_minutes int,
  original_language text not null default 'en',
  region text not null default 'Hollywood',
  genres text[] not null default '{}',
  age_group text not null default '18+'
    check (age_group in ('1-3', '4-6', '7-12', '13-17', '18+', 'whole-family')),
  age_suitability_note text,
  is_adult boolean not null default false,
  is_published boolean not null default true,
  is_featured_hero boolean not null default false,
  is_rajas_pick boolean not null default false,
  is_oscar_winner boolean not null default false,
  is_hidden_gem boolean not null default false,
  is_classic boolean not null default false,
  kur_score numeric(3,1) check (kur_score >= 0 and kur_score <= 10),
  kur_review_verdict text,
  kur_review_body text,
  kur_review_story text,
  kur_review_performances text,
  kur_review_direction_music text,
  kur_review_who_should_watch text,
  kur_review_status text not null default 'draft' check (kur_review_status in ('draft', 'published')),
  tmdb_rating numeric(3,1),
  tmdb_vote_count int not null default 0,
  popularity_score numeric(10,2) not null default 0,
  trailer_youtube_key text,
  watch_providers jsonb not null default '[]'::jsonb,
  cast_members jsonb not null default '[]'::jsonb,
  crew_members jsonb not null default '[]'::jsonb,
  imdb_id text,
  rottentomatoes_slug text,
  ott_released_at date,
  tmdb_cached_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_movies_lang on public.movies (original_language);
create index if not exists idx_movies_age on public.movies (age_group, is_adult);
create index if not exists idx_movies_kurscore on public.movies (kur_score desc nulls last);

-- 3. Image Provenance & Legal Safety (Section 9)
create table if not exists public.movie_images (
  id bigserial primary key,
  movie_id bigint not null references public.movies(id) on delete cascade,
  role text not null default 'poster' check (role in ('poster', 'backdrop', 'promo')),
  image_url text not null check (length(trim(image_url)) > 0),
  image_source text not null check (image_source in ('tmdb', 'sponsor', 'owned')),
  credit_text text not null check (length(trim(credit_text)) > 0),
  licence_note text not null check (length(trim(licence_note)) > 0),
  added_by text not null check (length(trim(added_by)) > 0),
  added_at timestamptz not null default now(),
  is_hidden boolean not null default false,
  hidden_reason text
);

create index if not exists idx_movie_images_movie on public.movie_images (movie_id, role, is_hidden);

-- 4. Original Parental Guides (Section 24.2 - never copied from third-party sites)
create table if not exists public.parental_guides (
  id bigserial primary key,
  movie_id bigint not null unique references public.movies(id) on delete cascade,
  violence text not null default 'None' check (violence in ('None', 'Mild', 'Moderate', 'Strong')),
  scary_scenes text not null default 'None' check (scary_scenes in ('None', 'Mild', 'Moderate', 'Strong')),
  language text not null default 'None' check (language in ('None', 'Mild', 'Moderate', 'Strong')),
  romance_adult text not null default 'None' check (romance_adult in ('None', 'Mild', 'Moderate', 'Strong')),
  drugs_alcohol text not null default 'None' check (drugs_alcohol in ('None', 'Mild', 'Moderate', 'Strong')),
  suggested_min_age int,
  original_note text,
  status text not null default 'unreviewed' check (status in ('unreviewed', 'draft', 'approved')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- 5. Audience Pulse (Section 17 - 1 to 10 whole numbers, smoothed average)
create table if not exists public.audience_pulses (
  id bigserial primary key,
  movie_id bigint not null references public.movies(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  device_id text not null,
  score int not null check (score >= 1 and score <= 10),
  tags text[] not null default '{}',
  would_rewatch boolean,
  viewer_type text,
  comment text check (comment is null or char_length(comment) <= 500),
  moderation_status text not null default 'pending' check (moderation_status in ('pending', 'approved', 'hidden')),
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists uq_pulse_user on public.audience_pulses (movie_id, user_id) where user_id is not null;
create unique index if not exists uq_pulse_device on public.audience_pulses (movie_id, device_id) where user_id is null;

-- 6. Member 1-5 Star Reviews (Section 4)
create table if not exists public.member_reviews (
  id bigserial primary key,
  movie_id bigint not null references public.movies(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  stars int not null check (stars >= 1 and stars <= 5),
  title text,
  body text not null check (char_length(body) between 10 and 2000),
  contains_spoilers boolean not null default false,
  moderation_status text not null default 'approved' check (moderation_status in ('pending', 'approved', 'hidden')),
  report_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Member Watchlist / Watched / Favourites (Section 4)
create table if not exists public.member_lists (
  id bigserial primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  movie_id bigint not null references public.movies(id) on delete cascade,
  list_type text not null check (list_type in ('watchlist', 'watched', 'favourites')),
  created_at timestamptz not null default now(),
  unique (user_id, movie_id, list_type)
);

-- 8. Curated Editorial Best-Of Lists & Collections (Section 14)
create table if not exists public.editorial_lists (
  id bigserial primary key,
  slug text not null unique,
  title text not null,
  description text,
  category text not null default 'collection',
  language_code text,
  age_group text,
  list_year int,
  status text not null default 'draft' check (status in ('draft', 'published')),
  version int not null default 1,
  published_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.editorial_list_items (
  id bigserial primary key,
  list_id bigint not null references public.editorial_lists(id) on delete cascade,
  movie_id bigint not null references public.movies(id) on delete cascade,
  rank int not null,
  reason text not null default '',
  unique (list_id, movie_id)
);

-- 9. Home Language Tabs & Quality Thresholds (Section 13)
create table if not exists public.language_tabs (
  code text primary key,
  label text not null,
  tmdb_lang text,
  display_order int not null,
  min_vote_count int not null default 300,
  is_active boolean not null default true
);

-- 10. Sponsored Promotions with Mandatory Sponsor Warranty (Sections 4, 9)
create table if not exists public.promotions (
  id bigserial primary key,
  title text not null,
  movie_id bigint references public.movies(id) on delete set null,
  collection_slug text,
  target_url text not null,
  placement text not null default 'home_spotlight',
  is_affiliate boolean not null default false,
  start_date date not null,
  end_date date not null,
  sponsor_image_url text not null,
  sponsor_name text not null,
  sponsor_contact text not null,
  sponsor_warranty_accepted boolean not null default false,
  sponsor_warranty_accepted_by text,
  sponsor_warranty_accepted_at timestamptz,
  impressions bigint not null default 0,
  clicks bigint not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  constraint chk_promo_publish_warranty check (
    status <> 'published'
    or (
      sponsor_warranty_accepted = true
      and length(trim(sponsor_image_url)) > 0
      and length(trim(sponsor_contact)) > 0
      and sponsor_warranty_accepted_at is not null
    )
  )
);

-- 11. Copyright Takedown Reports (Section 9)
create table if not exists public.copyright_reports (
  id bigserial primary key,
  reporter_name text not null,
  reporter_email text not null,
  work_concerned text not null,
  page_url text not null,
  movie_id bigint references public.movies(id) on delete set null,
  image_id bigint references public.movie_images(id) on delete set null,
  statement_of_ownership text not null,
  status text not null default 'open' check (status in ('open', 'auto_hidden', 'resolved', 'rejected')),
  admin_notes text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

-- 12. Legal Terms & Privacy Acceptance Log (Section 10)
create table if not exists public.terms_acceptances (
  id bigserial primary key,
  user_id uuid references public.profiles(id) on delete set null,
  anonymous_id text,
  document_version text not null,
  accepted_terms boolean not null default true,
  accepted_privacy boolean not null default true,
  accepted_cookies boolean not null default true,
  context text not null default 'first_visit',
  ip_hash text,
  accepted_at timestamptz not null default now()
);

-- 13. Site Feature Flags & Governance Settings (Section 16)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (key, value)
values
  ('licensed_ratings', '{"enabled": false}'::jsonb),
  ('legal_documents_status', '{"status": "DRAFT", "requires_lawyer_review": true}'::jsonb)
on conflict (key) do nothing;

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.movies enable row level security;
alter table public.movie_images enable row level security;
alter table public.parental_guides enable row level security;
alter table public.audience_pulses enable row level security;
alter table public.member_reviews enable row level security;
alter table public.member_lists enable row level security;
alter table public.editorial_lists enable row level security;
alter table public.editorial_list_items enable row level security;
alter table public.language_tabs enable row level security;
alter table public.promotions enable row level security;
alter table public.copyright_reports enable row level security;
alter table public.terms_acceptances enable row level security;
alter table public.site_settings enable row level security;

-- Helper check for admin role
create or replace function public.is_admin()
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Public reads for catalog content
create policy "Public read published movies" on public.movies
  for select using (is_published = true or public.is_admin());

create policy "Admin write movies" on public.movies
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read visible movie images" on public.movie_images
  for select using (is_hidden = false or public.is_admin());

create policy "Admin write movie images" on public.movie_images
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read parental guides" on public.parental_guides
  for select using (true);

create policy "Admin write parental guides" on public.parental_guides
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read published editorial lists" on public.editorial_lists
  for select using (status = 'published' or public.is_admin());

create policy "Admin write editorial lists" on public.editorial_lists
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read published editorial list items" on public.editorial_list_items
  for select using (
    exists (
      select 1 from public.editorial_lists l
      where l.id = list_id and (l.status = 'published' or public.is_admin())
    )
  );

create policy "Admin write editorial list items" on public.editorial_list_items
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read language tabs" on public.language_tabs
  for select using (true);

create policy "Admin write language tabs" on public.language_tabs
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read active promotions" on public.promotions
  for select using ((status = 'published' and current_date between start_date and end_date) or public.is_admin());

create policy "Admin write promotions" on public.promotions
  for all using (public.is_admin()) with check (public.is_admin());

-- User-owned profile & lists
create policy "Read own or public profiles" on public.profiles
  for select using (id = auth.uid() or is_public_profile = true or public.is_admin());

create policy "Update own profile" on public.profiles
  for update using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

create policy "Manage own member lists" on public.member_lists
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- Reviews & Audience Pulse
create policy "Read approved reviews" on public.member_reviews
  for select using (moderation_status = 'approved' or user_id = auth.uid() or public.is_admin());

create policy "Insert own review" on public.member_reviews
  for insert with check (auth.uid() = user_id);

create policy "Update own review or admin" on public.member_reviews
  for update using (auth.uid() = user_id or public.is_admin());

create policy "Read audience pulses" on public.audience_pulses
  for select using (true);

create policy "Insert own audience pulse" on public.audience_pulses
  for insert with check (auth.uid() = user_id or user_id is null);

create policy "Admin moderate audience pulses" on public.audience_pulses
  for update using (public.is_admin() or auth.uid() = user_id);

-- Takedown reports & terms acceptances
create policy "Anyone can file copyright report" on public.copyright_reports
  for insert with check (true);

create policy "Admin manage copyright reports" on public.copyright_reports
  for select using (public.is_admin());

create policy "Admin update copyright reports" on public.copyright_reports
  for update using (public.is_admin());

create policy "Record terms acceptance" on public.terms_acceptances
  for insert with check (true);

create policy "Read own terms acceptance" on public.terms_acceptances
  for select using (user_id = auth.uid() or public.is_admin());

create policy "Public read site settings" on public.site_settings
  for select using (true);

create policy "Admin write site settings" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());
