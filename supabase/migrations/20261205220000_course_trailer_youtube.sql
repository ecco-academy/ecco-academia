-- Vídeo de presentación alojado en YouTube (mientras no se use Mux para el tráiler).
-- Se guarda solo el id del vídeo (11 caracteres), no la URL completa.
alter table public.courses
  add column trailer_youtube_id text
    constraint courses_trailer_youtube_id_format check (trailer_youtube_id ~ '^[A-Za-z0-9_-]{11}$');

comment on column public.courses.trailer_youtube_id is
  'Id del vídeo de presentación en YouTube (p. ej. _qrISJjWiH0). Si hay trailer_playback_id (Mux), tiene prioridad.';

-- Curso de ejemplo: https://www.youtube.com/watch?v=_qrISJjWiH0
update public.courses
set trailer_youtube_id = '_qrISJjWiH0'
where id = 'e0000000-0000-4000-8000-0000000000c1';
