-- Version every cached decision when comparator semantics change. Application
-- code must use the same version; old snapshots cannot authorize new introductions.
create function public.matching_model_version()
returns text language sql immutable set search_path='' as $$ select 'mutual-v3'::text $$;
revoke all on function public.matching_model_version() from public,anon;
grant execute on function public.matching_model_version() to authenticated,service_role;

alter table public.matching_scores alter column model_version set default 'mutual-v3';
alter table public.recommendations alter column model_version set default 'mutual-v3';

-- Preserve the latest reviewed bodies (including the interest-withdrawal migration)
-- while replacing only the exact historical model literal. This is migration-only
-- catalog code over fixed signatures, never application/user dynamic SQL.
do $$
declare signature text; oid regprocedure; definition text;
begin
  foreach signature in array array[
    'public.internal_supply(uuid)', 'public.get_discovery()',
    'public.refresh_discovery()', 'public.respond_recommendation(uuid,text)',
    'public.list_outgoing_interests()'
  ] loop
    oid := to_regprocedure(signature);
    if oid is null then raise exception 'Required matching function missing: %',signature; end if;
    definition := pg_get_functiondef(oid);
    if position('''mutual-v2''' in definition)=0 then
      raise exception 'Review matching model transition for %',signature;
    end if;
    execute replace(definition,'''mutual-v2''','public.matching_model_version()');
  end loop;
end $$;
