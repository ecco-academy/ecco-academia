-- La presentación del curso no es una clase: será el tráiler del curso
-- (courses.trailer_playback_id), el video de la cabecera de la página pública.
-- Se quita la lección de ejemplo «Presentación del curso».
delete from public.lessons where id = 'e0000000-0000-4000-8000-000000000101';
