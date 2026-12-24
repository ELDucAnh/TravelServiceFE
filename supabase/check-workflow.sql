-- Run after the seed and migrations. No synthetic data persists.
begin;
insert into auth.users(id,raw_user_meta_data) values
 ('00000000-0000-4000-8000-000000000005','{}'),
 ('00000000-0000-4000-8000-000000000006','{}');
update public.profiles set role='STAFF' where id='00000000-0000-4000-8000-000000000005';
insert into public.flight_schedules(id,flight_id,depart_date,capacity,seats_left,economy,published)
 values ('workflow-flight','fl-vn-sgn-bkk',current_date+3210,1,1,500000,true);
set local role anon;
do $$
declare
  token text:=gen_random_uuid()::text;
  item jsonb;
  req jsonb;
begin
  begin
    perform public.travel('reserve',jsonb_build_object('flightId','fl-vn-sgn-bkk','departDate',current_date+3210,
      'returnDate',current_date+3212,'extraBaggage','Tiêu chuẩn hãng (0₫)','cabinClass','ECONOMY',
      'requestId',gen_random_uuid(),'adults',1,'children',0,'infants',0,'agreed',true,'quotedTotal',1,
      'email','qa@example.test','phone','0900000000','fullName','QA'),token);
    raise exception 'Stale quote accepted';
  exception when others then if sqlerrm<>'Price changed' then raise; end if; end;
  item:=public.travel('reserve',jsonb_build_object('flightId','fl-vn-sgn-bkk','departDate',current_date+3210,
    'returnDate',current_date+3212,'extraBaggage','Tiêu chuẩn hãng (0₫)','cabinClass','ECONOMY',
    'requestId',gen_random_uuid(),'adults',1,'children',0,'infants',0,'agreed',true,
    'email','qa@example.test','phone','0900000000','fullName','QA'),token);
  req:=jsonb_build_object('id',item->>'id','version',item->>'updated_at');
  perform set_config('test.token',token,true);
  perform set_config('test.req',req::text,true);
  begin
    perform public.travel('requestCancel',req,gen_random_uuid()::text);
    raise exception 'Guest isolation failed';
  exception when others then if sqlerrm<>'Booking unavailable' then raise; end if; end;
end $$;
reset role;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000006';
set local role authenticated;
do $$ begin
  if jsonb_array_length(public.travel('workspace','{"admin":true}',current_setting('test.token'))->'bookings')<>0 then
    raise exception 'Unauthorized access'; end if;
  begin
    perform public.travel('requestCancel',current_setting('test.req')::jsonb,current_setting('test.token'));
    raise exception 'Customer isolation failed';
  exception when others then if sqlerrm<>'Booking unavailable' then raise; end if; end;
end $$;
reset role;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000005';
set local role authenticated;
do $$ begin
  begin
    update public.bookings set status='CONFIRMED',ticket_issued=true where flight_schedule_id='workflow-flight';
    raise exception 'Missing PNR allowed';
  exception when check_violation then null; end;
  update public.bookings set status='CONFIRMED',ticket_issued=true,pnr='TEST12' where flight_schedule_id='workflow-flight';
end $$;
reset role;
set local request.jwt.claim.sub='';
set local role anon;
do $$ declare b jsonb; begin
  b:=public.travel('workspace','{}',current_setting('test.token'))->'bookings'->0;
  if b->'history'->2->>'event' is distinct from 'ISSUED' then raise exception 'History missing'; end if;
  perform public.travel('requestCancel',jsonb_build_object('id',b->>'id','version',b->>'updated_at'),current_setting('test.token'));
end $$;
reset role;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000005';
set local role authenticated;
do $$ begin
  if (select seats_left from public.flight_schedules where id='workflow-flight')<>0 then raise exception 'Early release'; end if;
  update public.bookings set cancel_requested_at=null,customer_message='Declined' where flight_schedule_id='workflow-flight';
  if not exists(select from public.booking_history h join public.bookings b on b.id=h.booking_id
      where b.flight_schedule_id='workflow-flight' and h.event='CANCEL_DECLINED') then raise exception 'Missing decline'; end if;
  if (select seats_left from public.flight_schedules where id='workflow-flight')<>0 then raise exception 'Decline released seat'; end if;
end $$;
reset role;
set local request.jwt.claim.sub='';
set local role anon;
do $$ declare b jsonb; begin
  b:=public.travel('workspace','{}',current_setting('test.token'))->'bookings'->0;
  perform public.travel('requestCancel',jsonb_build_object('id',b->>'id','version',b->>'updated_at'),current_setting('test.token'));
end $$;
reset role;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000005';
set local role authenticated;
do $$ begin
  update public.bookings set status='CANCELLED',cancel_requested_at=null where flight_schedule_id='workflow-flight';
  if (select seats_left from public.flight_schedules where id='workflow-flight')<>1 then raise exception 'Release failed'; end if;
  if (select count(*) from public.booking_history h join public.bookings b on b.id=h.booking_id
      where b.flight_schedule_id='workflow-flight')<>7 then raise exception 'Timeline incomplete'; end if;
end $$;
reset role;
select 'Booking workflow passed' as result;
rollback;
