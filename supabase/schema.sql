create table if not exists public.client_needs (
  id uuid primary key default gen_random_uuid(),
  company text not null check (char_length(company) between 1 and 120),
  contact_email text not null check (char_length(contact_email) <= 254),
  project_name text not null check (char_length(project_name) between 1 and 120),
  budget_min numeric(14, 2),
  budget_max numeric(14, 2),
  delay text not null check (char_length(delay) between 1 and 120),
  description text not null check (char_length(description) between 20 and 5000),
  constraints text not null default '' check (char_length(constraints) <= 2000),
  created_at timestamptz not null default now(),
  check (budget_min is null or budget_min between 0 and 999999999999.99),
  check (budget_max is null or budget_max between 0 and 999999999999.99),
  check (budget_min is null or budget_max is null or budget_min <= budget_max)
);

create table if not exists public.formation_requests (
  id uuid primary key default gen_random_uuid(),
  format text not null check (format in ('Présentiel', 'En ligne', 'Hybride')),
  niveau text not null check (niveau in ('Débutant', 'Intermédiaire', 'Avancé')),
  objectifs text[] not null check (cardinality(objectifs) between 1 and 6),
  perspectives text not null default '' check (char_length(perspectives) <= 1000),
  email text not null check (char_length(email) between 3 and 254),
  entreprise text not null default '' check (char_length(entreprise) <= 120),
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  article_slug text not null check (article_slug ~ '^[a-z0-9-]{1,64}$'),
  author_name text not null check (char_length(author_name) between 1 and 80),
  email text not null check (char_length(email) between 3 and 254),
  body text not null check (char_length(body) between 3 and 2000),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.submission_rate_limits (
  key_hash text primary key check (char_length(key_hash) = 64),
  window_started_at timestamptz not null,
  attempts integer not null check (attempts > 0)
);

create index if not exists comments_public_article_idx
  on public.comments (article_slug, created_at desc)
  where approved = true;

alter table public.client_needs enable row level security;
alter table public.formation_requests enable row level security;
alter table public.comments enable row level security;
alter table public.submission_rate_limits enable row level security;

revoke all on public.client_needs, public.formation_requests, public.comments
  from anon, authenticated;
grant all on public.client_needs, public.formation_requests, public.comments
  to service_role;
revoke all on public.submission_rate_limits from anon, authenticated;
grant all on public.submission_rate_limits to service_role;

create or replace function public.check_submission_rate_limit(
  p_key_hash text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  current_attempts integer;
begin
  if p_key_hash !~ '^[a-f0-9]{64}$'
    or p_limit not between 1 and 20
    or p_window_seconds not between 60 and 86400 then
    raise exception 'Invalid rate-limit arguments';
  end if;

  -- The upsert keeps each IP window atomic under concurrent requests.
  insert into public.submission_rate_limits (key_hash, window_started_at, attempts)
  values (p_key_hash, now(), 1)
  on conflict (key_hash) do update
    set attempts = case
      when public.submission_rate_limits.window_started_at
        <= now() - make_interval(secs => p_window_seconds) then 1
      else public.submission_rate_limits.attempts + 1
    end,
    window_started_at = case
      when public.submission_rate_limits.window_started_at
        <= now() - make_interval(secs => p_window_seconds) then now()
      else public.submission_rate_limits.window_started_at
    end
  returning attempts into current_attempts;

  return current_attempts <= p_limit;
end;
$$;

revoke all on function public.check_submission_rate_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.check_submission_rate_limit(text, integer, integer)
  to service_role;
