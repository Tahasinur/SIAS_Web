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

  // Everything SIAS publishes itself. seed_key marks the posts imported from server/siasPosts.js.
  `create table if not exists posts (
    id uuid primary key default gen_random_uuid(),
    seed_key text unique,
    category text not null check (category in
      ('event', 'announcement', 'achievement', 'video', 'guide', 'recruitment', 'special_day', 'birthday')),
    title text not null,
    summary text not null,
    url text,
    registration_url text,
    starts_at timestamptz,
    ends_at timestamptz,
    all_day boolean not null default false,
    venue text,
    speaker text,
    published_at timestamptz,
    published boolean not null default false,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    check (category <> 'event' or starts_at is not null),
    check (ends_at is null or ends_at >= starts_at)
  )`,

  `create table if not exists recruitment_rounds (
    id uuid primary key default gen_random_uuid(),
    name text not null unique,
    opens_at timestamptz not null,
    closes_at timestamptz not null,
    fee integer not null check (fee >= 0),
    contact text,
    created_at timestamptz not null default now(),
    check (closes_at > opens_at)
  )`,
  `create table if not exists applications (
    id uuid primary key default gen_random_uuid(),
    round_id uuid not null references recruitment_rounds (id) on delete restrict,
    name text not null,
    email text not null,
    student_id text not null,
    academic_email text not null,
    phone text not null,
    date_of_birth date not null,
    department text not null,
    skills text[] not null,
    trimester text not null,
    facebook_url text,
    reference text,
    status text not null default 'applied'
      check (status in ('applied', 'invited', 'member', 'declined')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  )`,
  // The database guarantees one application per student in each round.
  `create unique index if not exists applications_one_per_student on applications (round_id, student_id)`,
  `create unique index if not exists applications_one_per_email on applications (round_id, academic_email)`,
];
