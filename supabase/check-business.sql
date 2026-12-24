-- Run after seed. All fixtures roll back.
begin;
set local role anon;
do $$
declare
  one text:=gen_random_uuid()::text; two text:=gen_random_uuid()::text;
  r jsonb; product jsonb; booking jsonb; place int;
begin
  select id into strict place from public.places limit 1;
  perform public.travel('favorite',jsonb_build_object('place',place,'saved',true),one);
  perform public.travel('favorite',jsonb_build_object('place',place,'saved',true),two);
  perform public.travel('rate',jsonb_build_object('place',place,'score',4),one);
  perform public.travel('review',jsonb_build_object('place',place,'comment','Test'),one);
  perform public.travel('savePlans','{"index":0,"revision":0,"trips":[{"name":"Test","days":[[]]}]}',one);
  perform public.travel('inquiry','{"topic":"Test","fullName":"Test","message":"Test","phone":"0900000000"}',one);
  if jsonb_array_length(public.travel('plans','{}',two)->'trips')<>0
    or jsonb_array_length(public.travel('workspace','{"admin":true}',two)->'inquiries')<>0
    or public.travel('reviews',jsonb_build_object('place',place),two)->>'score' is not null then
    raise exception 'Guest isolation failed'; end if;
  select jsonb_build_object('comboId',c.id,'departureDate',d.start_date,'pickupCity',c.departure_cities[1],'adults',c.min_pax,'price',c.min_pax*d.price_adult)
    into product from public.combos c join public.combo_departures d on c.id=d.combo_id where d.start_date>=current_date and d.seats_left>=c.min_pax limit 1;
  if product is not null then
    booking:=product||jsonb_build_object('requestId',gen_random_uuid())||'{"fullName":"Demo","agreed":true,"email":"test@example.test","phone":"0900000000","children":0,"infants":0,"estimatedTotal":1}'::jsonb;
    r:=public.travel('reserve',booking,one);
    if r->>'estimated_total' is distinct from product->>'price' or public.travel('reserve',booking,one)->>'id' <> r->>'id'
      or jsonb_array_length(public.travel('workspace','{"admin":true}',two)->'bookings')<>0 then raise exception 'Booking failed'; end if;
  end if;
end $$;
reset role;
set local role anon;
select public.subscribe(' QA@example.test ');
select public.subscribe('qa@example.test');
reset role;
do $$ begin
  if (select count(*) from public.newsletter_subscriptions where email='qa@example.test') <> 1
    or has_table_privilege('anon','public.newsletter_subscriptions','select') then raise exception 'Newsletter check failed'; end if;
end $$;
insert into auth.users(id,raw_user_meta_data)
 values ('00000000-0000-4000-8000-000000000004','{}');
update public.profiles set role='ADMIN' where id='00000000-0000-4000-8000-000000000004';
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000004';
set local role authenticated;
do $$
declare
  product_id text; b jsonb; data jsonb; dates jsonb;
begin
  if not exists(select from public.newsletter_subscriptions where email='qa@example.test') then
    raise exception 'Missing admin access'; end if;
  select to_jsonb(c)||jsonb_build_object('slug','qa-combo-'||gen_random_uuid())
    into strict data from public.combos c where c.published limit 1;
  perform public.save_product('combo','',data,jsonb_build_array(jsonb_build_object(
    'date',current_date+30,'capacity',30,'price_adult',1200000,'price_child',800000)));
  select to_jsonb(f) into strict data from public.flights f where f.published and f.trip_type='ROUND_TRIP' limit 1;
  dates:=jsonb_build_array(jsonb_build_object('date',current_date+40,'capacity',10,
    'economy',1000000,'premium_economy',1500000,'business',2000000));
  product_id:=public.save_product('flight','',data,dates);
  b:=public.travel('reserve',jsonb_build_object('flightId',product_id,'departDate',current_date+40,
    'returnDate',current_date+45,'extraBaggage','Tiêu chuẩn hãng (0₫)','cabinClass','PREMIUM_ECONOMY',
    'requestId',gen_random_uuid(),'adults',1,'children',1,'infants',0,'agreed',true,
    'email','qa@example.test','phone','0900000000','fullName','QA'),null);
  if (b->>'estimated_total')::bigint is distinct from 2625000 then raise exception 'Flight fare failed'; end if;
  update public.bookings set status='CONFIRMED' where id=(b->>'id')::uuid;
  perform public.save_product('flight',product_id,data,dates);
  if (select seats_left from public.flight_schedules where flight_id=product_id) is distinct from 8 then
    raise exception 'Seats lost on update'; end if;
end $$;
reset role;
select 'Guest and booking checks passed' as result;
rollback;
