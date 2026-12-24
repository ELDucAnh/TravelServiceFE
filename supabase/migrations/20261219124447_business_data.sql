-- Preserve legacy links and keep guest data separate from identified accounts.
alter table public.articles add column legacy_id integer generated always as identity unique;
alter table public.banners add column legacy_id integer generated always as identity unique;
alter table public.experiences add column legacy_id integer generated always as identity unique;
alter table public.bookings add column guest_id text;
alter table public.inquiries add column guest_id text, add column subtitle text, add column dismissed boolean not null default false;
alter table public.favorites alter column user_id drop not null, add column guest_id text;
alter table public.reviews alter column user_id drop not null, add column guest_id text;
alter table public.itineraries alter column user_id drop not null, add column guest_id text, add column position integer default 0;
alter table public.favorites add check (num_nonnulls(guest_id,user_id)=1);
alter table public.reviews add check (num_nonnulls(guest_id,user_id)=1);
alter table public.itineraries add check (num_nonnulls(guest_id,user_id)=1);
alter table public.favorites drop constraint favorites_user_id_combo_id_flight_id_place_id_key;
alter table public.favorites add unique nulls not distinct(user_id,guest_id,combo_id,flight_id,place_id);
create unique index guest_review on public.reviews(guest_id,place_id) where guest_id is not null;
create index guest_bookings on public.bookings(guest_id) where guest_id is not null;
create index guest_inquiries on public.inquiries(guest_id) where guest_id is not null;
create index guest_plans on public.itineraries(guest_id) where guest_id is not null;
create table krung_private.preferences (
  owner_key text primary key, recent jsonb not null default '[]', active integer not null default 0,
  revision integer not null default 0
);
create table krung_private.review_images (
  review_id uuid primary key references public.reviews(id) on delete cascade,
  webp text not null check(length(webp)<=6000000)
);
revoke all on krung_private.preferences,krung_private.review_images from public,anon,authenticated;
alter table krung_private.preferences enable row level security;
alter table krung_private.review_images enable row level security;

create function krung_private.notify_travel() returns trigger language plpgsql security definer set search_path='' as $$
declare
  obj jsonb := to_jsonb(new);
  flight boolean := obj->>'flight_schedule_id' is not null;
  contact boolean := tg_table_name='inquiries';
  ref text := coalesce(obj->>'code',left(new.id::text,8));
  target text := case when contact then '/admin/lien-he' when flight then '/admin/don-chuyen-bay' else '/admin/dang-ky/'||ref end;
  msg text := coalesce(nullif(coalesce(obj->>'admin_reply',obj->>'customer_message'),''),case new.status::text
    when 'PENDING' then 'Đã tiếp nhận yêu cầu.' when 'CONTACTED' then 'Đã liên hệ.'
    when 'IN_PROGRESS' then 'Đang xử lý.' when 'REPLIED' then 'Đã trả lời.'
    when 'CONFIRMED' then 'Đã xác nhận.' when 'COMPLETED' then 'Đã hoàn thành.'
    when 'CANCELLED' then 'Đã hủy.' else 'Đã cập nhật yêu cầu.' end);
begin
  if tg_op='INSERT' then
    insert into public.notifications(user_id,title,message,href,kind)
    select id,case when contact then 'Liên hệ mới' when flight then 'Giữ chỗ chuyến bay' else 'Đăng ký combo' end,
      ref,target,'registration' from public.profiles where role in ('STAFF','ADMIN');
  end if;
  if new.user_id is not null then
    insert into public.notifications(user_id,title,message,href,kind)
    values(new.user_id,'Yêu cầu '||ref,msg,case when contact then '/lien-he' when flight then '/tai-khoan/chuyen-bay' else '/tai-khoan/dang-ky/'||ref end,'status');
  end if;
  return new;
end $$;
revoke all on function krung_private.notify_travel() from public,anon,authenticated;
create trigger booking_notifications after insert or update of status,customer_message on public.bookings
for each row execute function krung_private.notify_travel();
create trigger inquiry_notifications after insert or update of status,admin_reply on public.inquiries
for each row execute function krung_private.notify_travel();

-- Only the DB chooses owner, fare, snapshot, reference and initial status.
create function krung_private.reserve(p jsonb, guest text) returns jsonb
language plpgsql set search_path='' as $$
declare
  u uuid := auth.uid(); n int := (p->>'adults')::int; kids int := (p->>'children')::int;
  babies int := (p->>'infants')::int; result public.bookings; cost bigint; snapshot jsonb;
  dep text; sched text; cabin text; return_on date; price bigint; fee bigint;
  today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
begin
  if (p->>'agreed') is distinct from 'true' or length(p::text)>30000 then raise exception 'Invalid booking'; end if;
  if p ? 'comboId' then
    select d.id,d.price_adult*n+d.price_child*kids,
      jsonb_build_object('comboId',c.id,'comboSlug',c.slug,'comboTitle',c.title,'comboType',c.type,'departureDate',d.start_date)
    into dep,cost,snapshot from public.combo_departures d join public.combos c on c.id=d.combo_id
      join public.destinations city on city.id=c.destination_id
    where c.id=p->>'comboId' and d.start_date=(p->>'departureDate')::date and d.start_date>=today
      and d.published and c.published and city.published and n+kids between c.min_pax and c.max_pax
      and d.seats_left>=n+kids and (p->>'pickupCity')=any(c.departure_cities);
  else
    cabin:=p->>'cabinClass'; return_on:=nullif(p->>'returnDate','')::date;
    select d.id,case cabin when 'ECONOMY' then d.economy when 'PREMIUM_ECONOMY' then d.premium_economy
      when 'BUSINESS' then d.business end,
      jsonb_build_object('flightId',f.id,'flightCode',f.code,'airline',f.airline,'tripType',f.trip_type,'departDate',d.depart_date,
        'routeLabel',concat(f.outbound->>'departCity',' (',f.outbound->>'departAirport',case when f.trip_type='ROUND_TRIP' then ') ⇄ ' else ') → ' end,f.outbound->>'arriveCity',' (',f.outbound->>'arriveAirport',')'))
    into sched,price,snapshot from public.flight_schedules d join public.flights f on f.id=d.flight_id
      join public.destinations city on city.id=f.destination_id
    where f.id=p->>'flightId' and d.depart_date=(p->>'departDate')::date and d.depart_date>=today
      and d.published and f.published and city.published and d.seats_left>=n+kids;
    fee:=case p->>'extraBaggage' when 'Tiêu chuẩn hãng (0₫)' then 0
      when 'Mua thêm +15kg / khách (+450.000₫)' then 450000
      when 'Mua thêm +20kg / khách (+650.000₫)' then 650000
      when 'Mua thêm +30kg / khách (+950.000₫)' then 950000 end;
    cost:=price*n+round(price*0.75)*kids+round(price*0.1)*babies+fee*(n+kids);
  end if;
  if cost is null then raise exception 'Schedule unavailable or insufficient seats'; end if;
  insert into public.bookings(user_id,guest_id,request_id,combo_departure_id,flight_schedule_id,cabin_class,return_date,
    full_name,email,phone,adults,children,infants,estimated_total,product_snapshot,options,note)
  values(u,guest,(p->>'requestId')::uuid,dep,sched,cabin,return_on,
    p->>'fullName',p->>'email',p->>'phone',n,kids,babies,cost,snapshot,
    jsonb_strip_nulls(jsonb_build_object('pickupCity',p->>'pickupCity','roomPref',p->>'roomPref','dietaryNote',p->>'dietaryNote',
      'organizationName',p->>'organizationName','budgetPerPax',p->>'budgetPerPax','miceNeeds',p->>'miceNeeds',
      'extraBaggage',p->>'extraBaggage','seatPreference',p->>'seatPreference','mealPreference',p->>'mealPreference')),
    p->>'note') on conflict(request_id) do nothing returning * into result;
  if not found then
    select * into strict result from public.bookings where request_id=(p->>'requestId')::uuid
      and (user_id=u or guest_id=guest);
  end if;
  return to_jsonb(result)-'guest_id';
end $$;
revoke all on function krung_private.reserve(jsonb,text) from public,anon,authenticated;

create function krung_private.travel(op text, p jsonb, token text) returns jsonb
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
  if op='reserve' then return krung_private.reserve(p,g);
  elsif op='workspace' then
    return jsonb_build_object(
      'bookings',coalesce((select jsonb_agg(to_jsonb(b)-'guest_id' order by b.created_at desc) from public.bookings b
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

create function public.travel(op text,p jsonb,token text) returns jsonb
language sql security invoker set search_path='' as $$
  select krung_private.travel(op,p,token)
$$;
grant usage on schema krung_private to anon;
revoke all on function krung_private.travel(text,jsonb,text),public.travel(text,jsonb,text) from public;
grant execute on function krung_private.travel(text,jsonb,text),public.travel(text,jsonb,text) to anon,authenticated;
grant delete on public.inquiries to authenticated;
create policy staff_delete on public.inquiries for delete to authenticated
  using ((select krung_private.my_role()) in ('ADMIN','STAFF'));

-- Schedule and product changes commit together. Preserve seats already sold.
create function public.save_product(product text,target text,payload jsonb,dates jsonb)
returns text language plpgsql security invoker set search_path='' as $$
declare
  key_id text:=coalesce(nullif(target,''),gen_random_uuid()::text);
  item jsonb;
begin
  if coalesce(krung_private.my_role() in ('ADMIN','STAFF'),false) is false then raise exception 'Staff only'; end if;
  if jsonb_typeof(dates) is distinct from 'array' or jsonb_array_length(dates) not between 1 and 366
    or (select count(distinct v->>'date') from jsonb_array_elements(dates) v)<>jsonb_array_length(dates)
    then raise exception 'Invalid schedule'; end if;
  if product='combo' then
    if nullif(target,'') is not null then
      perform 1 from public.combos where id=target for update;
      if not found then raise exception 'Unknown product'; end if;
    end if;
    insert into public.combos(id,destination_id,slug,title,type,days,nights,price_from,original_price,cover_image,gallery,summary,includes,excludes,itinerary,hotels,flight_info,departure_cities,min_pax,max_pax,rating,reviews_count,featured,published)
      select key_id,destination_id,slug,title,type,days,nights,price_from,original_price,cover_image,gallery,summary,includes,excludes,itinerary,hotels,flight_info,departure_cities,min_pax,max_pax,rating,reviews_count,featured,published from jsonb_populate_record(null::public.combos,payload)
      on conflict(id) do update set
        destination_id=excluded.destination_id,
        slug=excluded.slug,
        title=excluded.title,
        type=excluded.type,
        days=excluded.days,
        nights=excluded.nights,
        price_from=excluded.price_from,
        original_price=excluded.original_price,
        cover_image=excluded.cover_image,
        gallery=excluded.gallery,
        summary=excluded.summary,
        includes=excluded.includes,
        excludes=excluded.excludes,
        itinerary=excluded.itinerary,
        hotels=excluded.hotels,
        flight_info=excluded.flight_info,
        departure_cities=excluded.departure_cities,
        min_pax=excluded.min_pax,
        max_pax=excluded.max_pax,
        rating=excluded.rating,
        reviews_count=excluded.reviews_count,
        featured=excluded.featured,
        published=excluded.published;
    delete from public.combo_departures where combo_id=key_id and start_date not in
      (select (v->>'date')::date from jsonb_array_elements(dates) v);
    for item in select value from jsonb_array_elements(dates) loop
      insert into public.combo_departures as existing(combo_id,start_date,capacity,seats_left,published,price_adult,price_child)
      values(key_id,(item->>'date')::date,(item->>'capacity')::int,(item->>'capacity')::int,true,(item->>'price_adult')::bigint,(item->>'price_child')::bigint)
      on conflict(combo_id,start_date) do update set
        seats_left=excluded.capacity-(existing.capacity-existing.seats_left),
        capacity=excluded.capacity,price_adult=excluded.price_adult,price_child=excluded.price_child;
    end loop;
  elsif product='flight' then
    if nullif(target,'') is not null then
      perform 1 from public.flights where id=target for update;
      if not found then raise exception 'Unknown product'; end if;
    end if;
    insert into public.flights(id,destination_id,code,airline,airline_code,airline_color,trip_type,outbound,inbound,stops,original_price,baggage_carry_on,baggage_checked,meal_included,refundable,changeable,fare_rules,rating,featured,published)
      select key_id,destination_id,code,airline,airline_code,airline_color,trip_type,outbound,inbound,stops,original_price,baggage_carry_on,baggage_checked,meal_included,refundable,changeable,fare_rules,rating,featured,published from jsonb_populate_record(null::public.flights,payload)
      on conflict(id) do update set
        destination_id=excluded.destination_id,
        code=excluded.code,
        airline=excluded.airline,
        airline_code=excluded.airline_code,
        airline_color=excluded.airline_color,
        trip_type=excluded.trip_type,
        outbound=excluded.outbound,
        inbound=excluded.inbound,
        stops=excluded.stops,
        original_price=excluded.original_price,
        baggage_carry_on=excluded.baggage_carry_on,
        baggage_checked=excluded.baggage_checked,
        meal_included=excluded.meal_included,
        refundable=excluded.refundable,
        changeable=excluded.changeable,
        fare_rules=excluded.fare_rules,
        rating=excluded.rating,
        featured=excluded.featured,
        published=excluded.published;
    delete from public.flight_schedules where flight_id=key_id and depart_date not in
      (select (v->>'date')::date from jsonb_array_elements(dates) v);
    for item in select value from jsonb_array_elements(dates) loop
      insert into public.flight_schedules as existing(flight_id,depart_date,capacity,seats_left,published,economy,premium_economy,business)
      values(key_id,(item->>'date')::date,(item->>'capacity')::int,(item->>'capacity')::int,true,(item->>'economy')::bigint,(item->>'premium_economy')::bigint,(item->>'business')::bigint)
      on conflict(flight_id,depart_date) do update set
        seats_left=excluded.capacity-(existing.capacity-existing.seats_left),
        capacity=excluded.capacity,economy=excluded.economy,premium_economy=excluded.premium_economy,business=excluded.business;
    end loop;
  else raise exception 'Invalid product'; end if;
  return key_id;
end $$;
revoke all on function public.save_product(text,text,jsonb,jsonb) from public,anon;
grant execute on function public.save_product(text,text,jsonb,jsonb) to authenticated;
