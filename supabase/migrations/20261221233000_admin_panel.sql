-- Panel de administración: texto de las clases e imágenes editables desde la web.

-- Contenido escrito de la clase (Markdown). Las clases que aún no se han editado
-- desde el panel lo tienen nulo y siguen usando su archivo de content/clases.
alter table public.lessons add column content text;
comment on column public.lessons.content is
  'Contenido escrito en Markdown. Nulo: se usa el archivo de content/clases. Es de pago: no añadir a course_outline.';

-- Imágenes públicas (portadas y fotos). Cualquiera las ve; solo el admin las sube.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('images', 'images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "images: admin" on storage.objects
  for all to authenticated
  using (bucket_id = 'images' and (select public.is_admin()))
  with check (bucket_id = 'images' and (select public.is_admin()));
