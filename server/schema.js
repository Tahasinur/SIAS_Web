// Idempotent, one statement per entry: Neon's HTTP driver runs a single statement per request.
export const SCHEMA = [
  `create table if not exists alumni (
    id uuid primary key default gen_random_uuid(),
    source text not null check (source in ('portal', 'self')),
    source_key text not null,
    name text not null,
    photo_url text,
    headline text,
    education text,
    location text,
    topics text[] not null default '{}',
    story text,
    linkedin_url text,
    email text,
    status text not null default 'pending'
      check (status in ('pending', 'verified', 'rejected', 'hidden')),
    accepts_sessions boolean not null default false,
    consent_at timestamptz,
    synced_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (source, source_key)
  )`,
  `create unique index if not exists alumni_email_key on alumni (email) where email is not null`,

  `create table if not exists slots (
    id uuid primary key default gen_random_uuid(),
    alumni_id uuid not null references alumni (id) on delete cascade,
    starts_at timestamptz not null,
    duration_minutes integer not null check (duration_minutes between 15 and 120),
    created_at timestamptz not null default now(),
    unique (alumni_id, starts_at)
  )`,

  `create table if not exists bookings (
    id uuid primary key default gen_random_uuid(),
    slot_id uuid not null references slots (id) on delete restrict,
    member_email text not null,
    member_name text not null,
    topic text not null,
    message text,
    status text not null default 'requested'
      check (status in ('requested', 'confirmed', 'declined', 'cancelled')),
    meeting_url text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  )`,
  // The database, not application code, guarantees that a slot is never booked twice.
  `create unique index if not exists bookings_one_active_per_slot
    on bookings (slot_id) where status in ('requested', 'confirmed')`,
  `create index if not exists bookings_member on bookings (member_email)`,

  `create table if not exists login_tokens (
    token_hash text primary key,
    email text not null,
    expires_at timestamptz not null,
    used_at timestamptz
  )`,
  `create table if not exists sessions (
    token_hash text primary key,
    email text not null,
    expires_at timestamptz not null
  )`,
  `create table if not exists rate_hits (
    key text not null,
    hit_at timestamptz not null default now()
  )`,
  `create index if not exists rate_hits_key on rate_hits (key, hit_at)`,

  `create table if not exists feed_cache (
    key text primary key,
    payload jsonb not null,
    fetched_at timestamptz not null
  )`,
];
