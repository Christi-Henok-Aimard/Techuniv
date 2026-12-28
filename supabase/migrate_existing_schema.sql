-- Migration for the existing TECHUNIV tables shown in Supabase.
-- Keeps legacy columns and data; legacy comments need an article_slug
-- before they can appear on the site.

begin;

alter table public.client_needs
  add column if not exists contact_email text;

alter table public.client_needs
  alter column budget_min type numeric(14, 2)
    using budget_min::numeric(14, 2),
  alter column budget_max type numeric(14, 2)
    using budget_max::numeric(14, 2);

alter table public.comments
  add column if not exists article_slug text,
  add column if not exists email text,
  add column if not exists body text,
  add column if not exists approved boolean not null default false;

update public.comments
set email = author_email
where email is null and author_email is not null;

update public.comments
set body = content
where body is null and content is not null;

alter table public.comments
  alter column post_id drop not null,
  alter column content drop not null;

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

commit;
