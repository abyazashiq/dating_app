-- Hosted Supabase may explicitly grant API roles EXECUTE by default. Revoking
-- PUBLIC alone does not remove those independent grants. Anonymous callers have
-- no database RPC surface; public stories are read by the authorized server.
revoke execute on all functions in schema public from public, anon;

-- Application functions already grant authenticated access explicitly. Make
-- future postgres-owned functions private unless a migration opts them in.
alter default privileges for role postgres in schema public
  revoke execute on functions from public, anon, authenticated;

-- Supabase's optional RLS auto-enable event trigger is infrastructure, not an
-- authenticated RPC. Keep the trigger/function intact on projects that have it.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from authenticated;
  end if;
end $$;
