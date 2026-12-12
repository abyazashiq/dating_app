-- Calendar declarations are evaluated against an explicit current UTC date.
-- Version the authority and invalidate old cached decisions without rewriting them.
create or replace function public.matching_model_version()
returns text language sql immutable set search_path='' as $$ select 'mutual-v6'::text $$;
alter table public.matching_scores alter column model_version set default 'mutual-v6';
alter table public.recommendations alter column model_version set default 'mutual-v6';

-- A matching decision must not remain authoritative beyond its evaluation day.
-- Existing connections keep their participant-based permissions.
alter table public.matching_scores alter column expires_at set default
 least(now()+interval '2 minutes',
   (date_trunc('day',now() at time zone 'UTC')+interval '1 day') at time zone 'UTC');
alter table public.recommendations alter column expires_at set default
 ((date_trunc('day',now() at time zone 'UTC')+interval '1 day') at time zone 'UTC');
