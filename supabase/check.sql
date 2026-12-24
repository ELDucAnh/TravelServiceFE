-- Run after the demo seed, as project owner in the SQL editor. No fixtures persist.
begin;
do $$
begin
  if not has_column_privilege('supabase_auth_admin','public.profiles','id','insert') then
    raise exception 'Missing Auth profile grant';
  end if;
end;
$$;
insert into auth.users(id,raw_user_meta_data) values
 ('00000000-0000-4000-8000-000000000001','{"role":"ADMIN"}'),
 ('00000000-0000-4000-8000-000000000002','{}'),
 ('00000000-0000-4000-8000-000000000003','{}');
update public.profiles set role='STAFF' where id='00000000-0000-4000-8000-000000000003';
insert into public.flight_schedules(id,flight_id,depart_date,capacity,seats_left,economy,published)
 values ('test-flight','fl-vn-sgn-bkk',current_date+3650,2,2,500000,true);
insert into public.bookings(flight_schedule_id,cabin_class,return_date,full_name,phone,email,adults,children,infants,estimated_total,product_snapshot,code)
 values ('test-flight','ECONOMY',current_date+3651,'Demo','00000000','c@example.invalid',1,1,1,925000,'{}','TEST-F');
insert into public.combo_departures(id,combo_id,start_date,capacity,seats_left,price_adult,price_child,published)
 values ('test-one-seat','combo-bkk-heritage',current_date+3650,1,1,500000,300000,true);
insert into public.bookings(user_id,combo_departure_id,full_name,phone,email,adults,estimated_total,product_snapshot,code)
 values ('00000000-0000-4000-8000-000000000001','test-one-seat','Demo','00000000','a@example.invalid',1,500000,'{}','TEST-A'),
        (null,'test-one-seat','Demo','00000000','b@example.invalid',1,500000,'{}','TEST-B');

update public.destinations set published=false where id='dest-tokyo';
set local role anon;
do $$
begin
  if exists(select 1 from public.flights where destination_id='dest-tokyo')
     or exists(select 1 from public.combo_departures where combo_id='combo-tokyo-fuji-family')
     or not exists(select 1 from public.destinations where id='dest-bangkok') then
    raise exception 'Catalog visibility failed';
  end if;
  if has_function_privilege('public.set_profile_role(uuid,public.app_role)','execute')
    or has_table_privilege('public.bookings','select') or has_table_privilege('public.profiles','select')
    or has_table_privilege('public.inquiries','select') or has_table_privilege('public.combos','insert')
    then raise exception 'Unexpected anonymous privileges'; end if;
end;
$$;
reset role;
set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000001';
do $$
begin
  if krung_private.my_role() is distinct from 'CUSTOMER'
    or has_column_privilege('public.profiles','role','update')
    or (select count(*) from public.bookings where code in ('TEST-A','TEST-B')) <> 1 then
    raise exception 'Customer isolation failed';
  end if;
  begin
    perform public.set_profile_role('00000000-0000-4000-8000-000000000002','ADMIN');
    raise exception 'Customer could change roles';
  exception when insufficient_privilege then null;
  end;
  update public.bookings set status='CONFIRMED' where code='TEST-A';
  if found then raise exception 'Customer confirmed own booking'; end if;
  insert into public.favorites(combo_id) values ('combo-bkk-heritage');
  insert into public.itineraries(name,plan) values ('Demo','{"days":[]}');
  insert into public.inquiries(topic,full_name,phone,message) values ('Demo','Demo','00000000','Demo');
end;
$$;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000002';
do $$
begin
  if exists(select 1 from public.bookings where code='TEST-A') or exists(select 1 from public.booking_history)
    or exists(select 1 from public.favorites) or exists(select 1 from public.itineraries)
    or exists(select 1 from public.inquiries) then raise exception 'Cross-account access'; end if;
end;
$$;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000003';
do $$
begin
  update public.bookings set status='CONFIRMED' where code='TEST-A';
  if not found then raise exception 'Staff cannot confirm request'; end if;
  begin
    update public.bookings set status='CONFIRMED' where code='TEST-B';
    raise exception 'Confirmed too many seats';
  exception when raise_exception then
    if sqlerrm <> 'Schedule unavailable or insufficient seats' then raise; end if;
  end;
  update public.bookings set status='CANCELLED' where code='TEST-A';
  if (select seats_left from public.combo_departures where id='test-one-seat') <> 1
    or (select count(*) from public.booking_history h join public.bookings b on h.booking_id=b.id
        where b.code='TEST-A') <> 3 then raise exception 'Cancellation or audit failed'; end if;
  update public.bookings set status='CONFIRMED' where code='TEST-F';
  update public.bookings set status='COMPLETED' where code='TEST-F';
  if (select seats_left from public.flight_schedules where id='test-flight') <> 0 then
    raise exception 'Flight inventory failed';
  end if;
  update public.site_settings set published=false where key='brand';
  if found then raise exception 'Staff changed admin-only settings'; end if;
  begin
    perform public.set_profile_role('00000000-0000-4000-8000-000000000002','ADMIN');
    raise exception 'Staff could change roles';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;
update public.profiles set role='ADMIN' where id='00000000-0000-4000-8000-000000000003';
set local role authenticated;
do $$
begin
  update public.site_settings set published=false where key='brand';
  if not found then raise exception 'Admin could not edit settings'; end if;
  begin
    perform public.set_profile_role(auth.uid(),'CUSTOMER');
    raise exception 'Admin changed own role';
  exception when insufficient_privilege then null;
  end;
  perform public.set_profile_role('00000000-0000-4000-8000-000000000002','STAFF');
  if (select role from public.profiles where id='00000000-0000-4000-8000-000000000002') is distinct from 'STAFF'
    then raise exception 'Admin could not change role'; end if;
end;
$$;
reset role;
select 'RLS, roles and booking checks passed' as result;
rollback;
