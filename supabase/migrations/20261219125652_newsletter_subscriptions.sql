create table public.newsletter_subscriptions (
  email text primary key check (
    email = lower(btrim(email)) and length(email) <= 254
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
  ),
  created_at timestamptz not null default now()
);
alter table public.newsletter_subscriptions enable row level security;
revoke all on public.newsletter_subscriptions from public, anon, authenticated;
grant select on public.newsletter_subscriptions to authenticated;
create policy admin_read on public.newsletter_subscriptions for select to authenticated
  using ((select krung_private.my_role()) = 'ADMIN');

-- Clients cannot read addresses or tell whether a signup already exists.
create function krung_private.subscribe(address text) returns void
language sql security definer set search_path = '' as $$
  insert into public.newsletter_subscriptions(email)
  values (lower(btrim(address))) on conflict do nothing;
$$;
create function public.subscribe(address text) returns void
language sql security invoker set search_path = '' as $$
  select krung_private.subscribe(address);
$$;
revoke all on function krung_private.subscribe(text), public.subscribe(text) from public;
grant execute on function krung_private.subscribe(text), public.subscribe(text) to anon, authenticated;
