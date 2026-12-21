-- El temario público muestra también la descripción de cada capítulo (módulo).
-- create or replace solo permite añadir columnas al final; los GRANT se conservan.
create or replace view public.course_outline
with (security_invoker = false) as
select
  l.course_id,
  m.id          as module_id,
  m.title       as module_title,
  m.position    as module_position,
  l.id          as lesson_id,
  l.title       as lesson_title,
  l.position    as lesson_position,
  l.duration_s,
  l.is_preview,
  m.description as module_description
from public.lessons l
join public.modules m on m.id = l.module_id
join public.courses c on c.id = l.course_id
join public.products p on p.id = c.product_id
where l.status = 'published' and p.status = 'published';
comment on view public.course_outline is 'Temario público. Security definer a propósito: expone solo títulos, descripciones de capítulo, orden y duración, nunca ids de video.';
