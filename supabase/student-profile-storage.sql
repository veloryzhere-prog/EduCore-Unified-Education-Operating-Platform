insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('student-avatars','student-avatars',true,3145728,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=true,file_size_limit=3145728,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "Students upload their own avatar" on storage.objects;
create policy "Students upload their own avatar" on storage.objects for insert to authenticated
with check(bucket_id='student-avatars' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Students update their own avatar" on storage.objects;
create policy "Students update their own avatar" on storage.objects for update to authenticated
using(bucket_id='student-avatars' and (storage.foldername(name))[1]=(select auth.uid())::text)
with check(bucket_id='student-avatars' and (storage.foldername(name))[1]=(select auth.uid())::text);
