-- Registration/verification authorization changed. Expire earlier decision
-- generations across discovery, interest and recommendation-based media.
create or replace function public.matching_model_version()
returns text language sql immutable set search_path='' as $$ select 'mutual-v7'::text $$;
alter table public.matching_scores alter column model_version set default 'mutual-v7';
alter table public.recommendations alter column model_version set default 'mutual-v7';
