-- ============================================================
-- NGOÀ FOOTWEAR — storage buckets (images, models, site assets)
-- ============================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('site-assets', 'site-assets', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('models', 'models', true, 31457280, array['model/gltf-binary', 'application/octet-stream'])
on conflict (id) do nothing;

create policy "storage_public_read"
  on storage.objects for select
  using (bucket_id in ('product-images', 'site-assets', 'models'));

create policy "storage_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('product-images', 'site-assets', 'models')
    and public.is_admin()
  );

create policy "storage_admin_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('product-images', 'site-assets', 'models')
    and public.is_admin()
  );

create policy "storage_admin_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('product-images', 'site-assets', 'models')
    and public.is_admin()
  );
