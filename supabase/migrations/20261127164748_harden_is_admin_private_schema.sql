create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()));
$$;
revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

alter policy "admin write site_settings" on public.site_settings using ((select private.is_admin())) with check ((select private.is_admin()));
alter policy "admin write home_content" on public.home_content using ((select private.is_admin())) with check ((select private.is_admin()));
alter policy "read projects" on public.projects using (published or (select private.is_admin()));
alter policy "admin insert projects" on public.projects with check ((select private.is_admin()));
alter policy "admin update projects" on public.projects using ((select private.is_admin())) with check ((select private.is_admin()));
alter policy "admin delete projects" on public.projects using ((select private.is_admin()));
alter policy "read experiences" on public.experiences using (published or (select private.is_admin()));
alter policy "admin insert experiences" on public.experiences with check ((select private.is_admin()));
alter policy "admin update experiences" on public.experiences using ((select private.is_admin())) with check ((select private.is_admin()));
alter policy "admin delete experiences" on public.experiences using ((select private.is_admin()));
alter policy "admin insert media" on storage.objects with check (bucket_id = 'media' and (select private.is_admin()));
alter policy "admin update media" on storage.objects using (bucket_id = 'media' and (select private.is_admin())) with check (bucket_id = 'media' and (select private.is_admin()));
alter policy "admin delete media" on storage.objects using (bucket_id = 'media' and (select private.is_admin()));

-- "read" policies apply to anon too: anon cannot execute private.is_admin, so restrict them to authenticated
-- and give anon its own published-only policy.
alter policy "read projects" on public.projects to authenticated;
alter policy "read experiences" on public.experiences to authenticated;
create policy "anon read projects" on public.projects for select to anon using (published);
create policy "anon read experiences" on public.experiences for select to anon using (published);

-- old public function: no longer referenced, remove API exposure
revoke execute on function public.is_admin() from public, anon, authenticated;
