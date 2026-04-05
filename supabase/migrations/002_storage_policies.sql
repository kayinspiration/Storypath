-- Storage RLS policies for 'media' bucket
-- MVP: public read/write (no auth)

create policy "Public read media"
  on storage.objects for select
  using (bucket_id = 'media');

create policy "Public insert media"
  on storage.objects for insert
  with check (bucket_id = 'media');

create policy "Public update media"
  on storage.objects for update
  using (bucket_id = 'media');

create policy "Public delete media"
  on storage.objects for delete
  using (bucket_id = 'media');
