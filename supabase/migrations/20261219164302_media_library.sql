-- The public bucket stores only CMS images. URLs in drafts count as references too.
create function krung_private.media_sources()
returns table(url text, source text)
language sql stable security invoker set search_path='' as $$
  select hero_image, 'Điểm đến · '||name from public.destinations
  union all select photo_url, 'Banner · '||coalesce(caption_title,title_lines[1],section) from public.banners
  union all select thumb_url, 'Ảnh nhỏ · '||coalesce(caption_title,title_lines[1],section) from public.banners
  union all select cover_image, 'Bài viết · '||title from public.articles
  union all select details->>'authorAvatar', 'Tác giả · '||title from public.articles
  union all select cover_image, 'Bìa combo · '||title from public.combos
  union all select unnest(gallery), 'Album · '||title from public.combos
  union all select h->>'image', 'Khách sạn · '||c.title from public.combos c, jsonb_array_elements(c.hotels) h
  union all select image_url, 'Trải nghiệm · '||title from public.experiences
  union all select photo700, 'Địa điểm · '||name from public.places
  union all select photo1400, 'Địa điểm · '||name from public.places
  union all select p->>'url', 'Địa điểm · '||a.name from public.places a, jsonb_array_elements(a.gallery) p
  union all select t->>'avatar', 'Cảm nhận · '||coalesce(t->>'name','Khách hàng')
    from public.site_settings s, jsonb_array_elements(case when s.key='testimonials' then s.value else '[]' end) t
  union all select avatar_url, 'Ảnh đại diện' from public.profiles
    where avatar_url like '%/storage/v1/object/public/krung-media/%';
$$;

-- This predicate runs at deletion time, including direct Storage API requests.
create function krung_private.media_unused(object_name text) returns boolean
language sql stable security invoker set search_path='' as $$
  select not exists (
    select 1 from krung_private.media_sources()
    where strpos(url, '/krung-media/'||object_name)>0
  );
$$;

drop policy krung_manage_media on storage.objects;
create policy krung_media_read on storage.objects for select to authenticated
  using (bucket_id='krung-media' and (select krung_private.my_role()) in ('ADMIN','STAFF'));
create policy krung_media_add on storage.objects for insert to authenticated
  with check (bucket_id='krung-media' and (select krung_private.my_role()) in ('ADMIN','STAFF')
    and split_part(name,'/',1)=(select auth.uid())::text and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}[.]webp$');
create policy krung_media_delete on storage.objects for delete to authenticated
  using (bucket_id='krung-media' and (select krung_private.my_role())='ADMIN'
    and krung_private.media_unused(name));

-- Small course catalog. Read all folders and references in one snapshot, without
-- exposing user records, private buckets or unrelated object metadata.
create function public.media_library() returns jsonb
language plpgsql stable security invoker set search_path='' as $$
begin
  if not coalesce(krung_private.my_role() in ('ADMIN','STAFF'),false) then
    raise exception 'Staff only' using errcode='42501';
  end if;
  return jsonb_build_object(
    'files',coalesce((select jsonb_agg(jsonb_build_object(
      'path',o.name,'createdAt',o.created_at,'bytes',o.metadata->'size',
      'name',o.user_metadata->>'filename','width',o.user_metadata->'width','height',o.user_metadata->'height'
    ) order by o.created_at desc,o.name) from storage.objects o
      where o.bucket_id='krung-media' and o.metadata->>'mimetype' like 'image/%'),'[]'::jsonb),
    'references',coalesce((select jsonb_agg(jsonb_build_object('url',s.url,'sources',s.sources) order by s.url)
      from (select btrim(url) as url, array_agg(distinct source order by source) as sources
        from krung_private.media_sources()
        where nullif(btrim(url),'') is not null group by btrim(url)) s),'[]'::jsonb)
  );
end $$;
revoke all on function krung_private.media_sources(),krung_private.media_unused(text),public.media_library()
  from public,anon;
grant execute on function krung_private.media_sources(),krung_private.media_unused(text),public.media_library()
  to authenticated;
