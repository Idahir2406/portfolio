-- storage.remove() requires SELECT + DELETE on storage.objects. Public reads go through
-- the public bucket URL (no policy needed); this only lets admins see/delete objects via the API.
create policy "admin select media" on storage.objects for select to authenticated
  using (bucket_id = 'media' and (select private.is_admin()));
