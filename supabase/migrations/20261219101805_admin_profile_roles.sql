-- No direct grants on profiles.role. Authorization and update share one transaction.
create function krung_private.change_role(target uuid, requested public.app_role)
returns void language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid();
begin
  if actor is null or actor = target or requested is null then
    raise exception 'Invalid role change' using errcode = '42501';
  end if;
  -- Serialize changes, including two admins trying to demote each other.
  perform pg_advisory_xact_lock(347, 1);
  if not exists (select 1 from public.profiles where id=actor and role='ADMIN') then
    raise exception 'Admin only' using errcode = '42501';
  end if;
  update public.profiles set role=requested where id=target;
  if not found then raise exception 'Profile not found' using errcode = 'P0002'; end if;
end;
$$;

create function public.set_profile_role(target uuid, requested public.app_role)
returns void language sql security invoker set search_path = '' as $$
  select krung_private.change_role(target, requested)
$$;
revoke all on function krung_private.change_role(uuid,public.app_role) from public, anon;
revoke all on function public.set_profile_role(uuid,public.app_role) from public, anon;
grant execute on function krung_private.change_role(uuid,public.app_role) to authenticated;
grant execute on function public.set_profile_role(uuid,public.app_role) to authenticated;
