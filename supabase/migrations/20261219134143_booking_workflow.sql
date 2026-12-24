-- Keep booking status and inventory in track_booking. Cancellation is a request
-- until staff either cancel the order or decline with an explanation.
alter table public.bookings
  add column cancel_requested_at timestamptz,
  add column ticket_issued boolean not null default false,
  add constraint issued_flight check (not ticket_issued or
    (flight_schedule_id is not null and pnr is not null and pnr ~ '^[A-Z0-9]{5,10}$'
     and status in ('CONFIRMED','COMPLETED','CANCELLED'))),
  add constraint valid_pnr check (pnr is null or pnr ~ '^[A-Z0-9]{5,10}$');
alter table public.booking_history add column event text not null default 'STATUS'
  check (event in ('STATUS','CANCEL_REQUEST','CANCEL_DECLINED','ISSUED'));
-- Existing staff-only UPDATE policy applies to these columns too.
grant update(ticket_issued,cancel_requested_at) on public.bookings to authenticated;

create function krung_private.booking_events() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if new.flight_schedule_id is not null and
     (tg_op='INSERT' or (new.status='CONFIRMED' and (old.status<>'CONFIRMED' or new.ticket_issued and not old.ticket_issued))) then
    if not exists (
        select from public.flight_schedules s join public.flights f on f.id=s.flight_id
        where s.id=new.flight_schedule_id and s.depart_date+(f.outbound->>'departTime')::time
          > clock_timestamp() at time zone 'Asia/Ho_Chi_Minh'
      ) then raise exception 'Schedule unavailable or expired'; end if;
  end if;
  if tg_op='INSERT' then return new; end if;
  if old.status in ('COMPLETED','CANCELLED') then raise exception 'Final booking'; end if;
  if old.ticket_issued and not new.ticket_issued then raise exception 'Ticket already issued'; end if;
  if new.cancel_requested_at is distinct from old.cancel_requested_at then
    if new.cancel_requested_at is not null then
      if old.cancel_requested_at is not null or new.status<>old.status then raise exception 'Booking unavailable'; end if;
      insert into public.booking_history(booking_id,status,event) values(new.id,new.status,'CANCEL_REQUEST');
      insert into public.notifications(user_id,title,message,href,kind)
        select id,'Khách yêu cầu hủy đơn',new.code,
          case when new.flight_schedule_id is not null then '/admin/don-chuyen-bay' else '/admin/dang-ky/'||new.code end,
          'registration' from public.profiles where role in ('ADMIN','STAFF');
    elsif new.status<>'CANCELLED' then
      if new.status<>old.status or coalesce(trim(new.customer_message),'')='' then
        raise exception 'Cancellation decision required'; end if;
      insert into public.booking_history(booking_id,status,event) values(new.id,new.status,'CANCEL_DECLINED');
    end if;
  elsif old.cancel_requested_at is not null then
    raise exception 'Cancellation decision required';
  end if;
  if not old.ticket_issued and new.ticket_issued then
    if new.status<>'CONFIRMED' or old.cancel_requested_at is not null then raise exception 'Invalid ticket transition'; end if;
    insert into public.booking_history(booking_id,status,event) values(new.id,new.status,'ISSUED');
  end if;
  return new;
end $$;
revoke all on function krung_private.booking_events() from public, anon, authenticated;
-- Run after booking_tracked so the CONFIRMED event precedes ISSUED.
create trigger booking_workflow after insert or update of status, customer_message, pnr, ticket_issued, cancel_requested_at
  on public.bookings for each row execute function krung_private.booking_events();

-- The same owner checks protect the order and its timeline, including for guests.
create or replace function krung_private.travel(op text, p jsonb, token text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  u uuid := auth.uid();
  staff boolean := coalesce(krung_private.my_role() in ('ADMIN','STAFF'),false);
  g text; owner_key_value text; pid integer; rid uuid; result jsonb; rev int;
begin
  if u is null then
    if token is null or token !~ '^[0-9a-f-]{36}$' then raise exception 'Visitor session required'; end if;
    g:=encode(sha256(convert_to(token,'utf8')),'hex');
  end if;
  owner_key_value:=coalesce(u::text,g);
  if op='reserve' then
    result:=krung_private.reserve(p,g);
    if p ? 'quotedTotal' and (p->>'quotedTotal')::bigint is distinct from (result->>'estimated_total')::bigint then
      raise exception 'Price changed'; end if;
    return result;
  elsif op='requestCancel' then
    -- Never accept an owner or a status from this operation. The row lock serializes
    -- staff decisions and duplicate requests without releasing the reserved seats.
    update public.bookings b set cancel_requested_at=clock_timestamp()
      where b.id=(p->>'id')::uuid and (b.user_id=u or b.guest_id=g)
        and b.cancel_requested_at is null and b.status not in ('COMPLETED','CANCELLED')
        and b.updated_at=(p->>'version')::timestamptz
      returning b.id into rid;
    if rid is null then raise exception 'Booking unavailable'; end if;
    return jsonb_build_object('ok',true);
  elsif op='workspace' then
    return jsonb_build_object(
      'bookings',coalesce((select jsonb_agg((to_jsonb(b)-'guest_id') ||
          jsonb_build_object('history',coalesce((
            select jsonb_agg(jsonb_build_object('status',h.status,'event',h.event,'at',h.created_at) order by h.id)
            from public.booking_history h where h.booking_id=b.id
          ),'[]'::jsonb)) order by b.created_at desc) from public.bookings b
        where b.user_id=u or b.guest_id=g or (staff and p->>'admin'='true')),'[]'),
      'inquiries',coalesce((select jsonb_agg(to_jsonb(i)-'guest_id' order by i.created_at desc) from public.inquiries i
        where ((i.user_id=u or i.guest_id=g) and not i.dismissed) or (staff and p->>'admin'='true')),'[]'),
      'notifications',coalesce((select jsonb_agg(n order by n.created_at desc) from public.notifications n
        where n.user_id=u and (n.kind<>'registration' or staff)),'[]'));
  elsif op='personal' then
    return jsonb_build_object(
      'favorites',coalesce((select jsonb_agg(jsonb_build_object('place',place_id,'combo',combo_id,'flight',flight_id))
        from public.favorites where user_id=u or guest_id=g),'[]'),
      'recent',coalesce((select recent from krung_private.preferences where owner_key=owner_key_value),'[]'),
      'scores',coalesce((select jsonb_object_agg(place_id,score) from public.reviews where user_id=u or guest_id=g),'{}'),
      'receipts',coalesce((select jsonb_agg(jsonb_build_object('id',id,'type',type,'topic',topic,'status',status,'created_at',created_at) order by created_at desc)
        from public.inquiries where (user_id=u or guest_id=g) and not dismissed),'[]'));
  elsif op='plans' then
    return jsonb_build_object('trips',coalesce((select jsonb_agg(plan order by position,created_at)
      from public.itineraries where user_id=u or guest_id=g),'[]'),
      'index',coalesce((select active from krung_private.preferences where owner_key=owner_key_value),0),
      'revision',coalesce((select revision from krung_private.preferences where owner_key=owner_key_value),0));
  elsif op='savePlans' then
    if length(p::text)>1000000 or jsonb_array_length(p->'trips') not between 1 and 100
      or (p->>'index')::int not between 0 and jsonb_array_length(p->'trips')-1 then raise exception 'Invalid plans'; end if;
    insert into krung_private.preferences(owner_key) values(owner_key_value) on conflict do nothing;
    update krung_private.preferences set active=(p->>'index')::int,revision=revision+1
      where owner_key=owner_key_value and revision=(p->>'revision')::int returning revision into rev;
    if not found then raise exception 'Stale itinerary'; end if;
    delete from public.itineraries where user_id=u or guest_id=g;
    insert into public.itineraries(user_id,guest_id,name,plan,position)
      select u,g,coalesce(nullif(trim(item->>'name'),''),'Hành trình'),item,ord
      from jsonb_array_elements(p->'trips') with ordinality a(item,ord);
    return jsonb_build_object('revision',rev);
  elsif op='recent' then
    if jsonb_array_length(p)>5 or length(p::text)>4000 then raise exception 'Invalid history'; end if;
    insert into krung_private.preferences(owner_key,recent) values(owner_key_value,p)
      on conflict(owner_key) do update set recent=excluded.recent;
  elsif op='inquiry' then
    insert into public.inquiries(user_id,guest_id,type,topic,subtitle,full_name,phone,email,message,travel_period,group_size)
    values(u,g,coalesce(p->>'type','contact'),p->>'topic',p->>'subtitle',p->>'fullName',p->>'phone',p->>'email',
      p->>'message',p->>'travelPeriod',(p->>'groupSize')::smallint)
    returning to_jsonb(inquiries)-'guest_id' into result;
    return result;
  elsif op='dismiss' then
    update public.inquiries set dismissed=true where id=(p->>'id')::uuid and (user_id=u or guest_id=g);
  elsif op='favorite' then
    pid:=(p->>'place')::int;
    if (p->>'saved')::boolean then
      if not (exists (select 1 from public.places a join public.destinations d on d.id=a.destination_id where a.id=pid and a.published and d.published)
        or exists (select 1 from public.combos c join public.destinations d on d.id=c.destination_id where c.id=p->>'combo' and c.published and d.published)
        or exists (select 1 from public.flights f join public.destinations d on d.id=f.destination_id where f.id=p->>'flight' and f.published and d.published))
        then raise exception 'Unavailable'; end if;
      insert into public.favorites(user_id,guest_id,combo_id,flight_id,place_id)
        values(u,g,p->>'combo',p->>'flight',pid) on conflict do nothing;
    else
      delete from public.favorites where (user_id=u or guest_id=g) and
        (place_id=pid or combo_id=p->>'combo' or flight_id=p->>'flight');
    end if;
  elsif op='stats' then
    return coalesce((select jsonb_object_agg(a.id,jsonb_build_object(
      'likesCount',(select count(*) from public.favorites where place_id=a.id),
      'reviewsCount',(select count(*) from public.reviews where place_id=a.id and published),
      'rating',(select round(avg(score),1) from public.reviews where place_id=a.id and published)))
      from public.places a join public.destinations d on d.id=a.destination_id where a.published and d.published),'{}');
  elsif op in ('rate','review','reviews','photo') then
    pid:=(p->>'place')::int;
    if not exists(select 1 from public.places a join public.destinations d on d.id=a.destination_id
      where a.id=pid and a.published and d.published) then raise exception 'Unavailable'; end if;
    if op='photo' then
      return (select to_jsonb(i.webp) from krung_private.review_images i join public.reviews r on r.id=i.review_id
        where r.place_id=pid and r.id=(p->>'id')::uuid and (r.published or r.user_id=u or r.guest_id=g));
    end if;
    if op='reviews' then
      return jsonb_build_object('score',(select score from public.reviews where place_id=pid and (user_id=u or guest_id=g)),
        'items',coalesce((select jsonb_agg(row_data) from (
        select r.id,r.comment,r.updated_at as updated,r.score,
         (exists(select 1 from krung_private.review_images where review_id=r.id))::int as "hasPhoto",
         coalesce(r.user_id=u or r.guest_id=g,false)::int as mine
        from public.reviews r where r.place_id=pid and r.comment is not null and (r.published or r.user_id=u or r.guest_id=g)
        order by mine desc,r.updated_at desc limit 30) row_data),'[]'));
    end if;
    perform pg_advisory_xact_lock(hashtext(owner_key_value),pid);
    select id into rid from public.reviews where place_id=pid and (user_id=u or guest_id=g);
    if op='rate' then
      if rid is null then
        insert into public.reviews(user_id,guest_id,place_id,score,published) values(u,g,pid,(p->>'score')::int,true);
      else update public.reviews set score=(p->>'score')::int where id=rid; end if;
    else
      if rid is null then raise exception 'Vote required'; end if;
      update public.reviews set comment=p->>'comment' where id=rid;
      if p->>'photo' is not null then
        insert into krung_private.review_images values(rid,p->>'photo')
          on conflict(review_id) do update set webp=excluded.webp;
      elsif p->>'remove'='true' then delete from krung_private.review_images where review_id=rid; end if;
    end if;
  else raise exception 'Unknown action'; end if;
  return '{"ok":true}'::jsonb;
end $$;

-- Update the original seeded answer only, preserving editor changes.
update public.site_settings
set value=replace(value::text,'Không. Bạn chỉ cần điền thông tin hành khách và chọn chuyến bay trên trang /chuyen-bay để hệ thống tạo mã giữ chỗ (PNR). Trong vòng 15 phút, chuyên viên vé máy bay sẽ kiểm tra hạng ghế chính xác, gửi xác nhận giá cuối cùng và hướng dẫn thanh toán xuất vé.','Bạn nhận mã đơn Krung Travel sau khi gửi yêu cầu. Chỗ chỉ được xác nhận khi nhân viên kiểm tra lịch và số ghế. Nếu hãng cấp mã đặt chỗ (PNR), nhân viên sẽ cập nhật mã này trong chi tiết đơn chuyến bay.')::jsonb
where key='faqs' and strpos(value::text,'Không. Bạn chỉ cần điền thông tin hành khách và chọn chuyến bay trên trang /chuyen-bay để hệ thống tạo mã giữ chỗ (PNR). Trong vòng 15 phút, chuyên viên vé máy bay sẽ kiểm tra hạng ghế chính xác, gửi xác nhận giá cuối cùng và hướng dẫn thanh toán xuất vé.')>0;
