-- Test role boundaries and protection of draft references. Run as owner.
begin;
insert into auth.users(id,raw_user_meta_data) values
 ('00000000-0000-4000-8000-000000000007','{}'),
 ('00000000-0000-4000-8000-000000000008','{}');
update public.profiles set role='STAFF' where id='00000000-0000-4000-8000-000000000007';
set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000008';
do $$ begin
  begin perform public.media_library(); raise exception 'Customer could access library';
  exception when insufficient_privilege then null; end;
  if has_function_privilege('anon','public.media_library()','execute') then raise exception 'Anonymous grant'; end if;
end $$;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000007';
do $$ declare result jsonb; begin
  insert into public.banners(section,sort_order,title_lines,title_variant,photo_url,published)
    values ('home',81242,array['Test'],'default','https://example.test/storage/v1/object/public/krung-media/qa/photo.webp?test=1',false);
  result:=public.media_library();
  if krung_private.media_unused('qa/photo.webp') or not krung_private.media_unused('qa/unused.webp')
    or not exists(select from jsonb_array_elements(result->'references') r where r->>'url' like '%qa/photo.webp%')
    then raise exception 'Missing draft protection'; end if;
end $$;
reset role;
select 'Media checks passed' as result;
rollback;
