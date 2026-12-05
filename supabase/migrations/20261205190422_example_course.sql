-- =============================================================================
-- Curso de EJEMPLO para desarrollar y probar (catálogo, temario, progreso).
-- Textos y precio de muestra: se reemplazan desde el panel de admin (fase 2).
-- Ids fijos para poder borrarlo con una migración posterior:
--   delete from public.products where id = 'e0000000-0000-4000-8000-000000000001';
--   (borra en cascada curso, módulos y lecciones; antes hay que borrar sus precios)
-- Las lecciones no tienen video todavía: video_status = 'waiting' hasta la fase 2 (Mux).
-- =============================================================================

insert into public.instructors (id, name, bio, description)
values (
  'e0000000-0000-4000-8000-0000000000a1',
  'Maga Abuin',
  'Instructora de Ecco Academia',
  'Texto de ejemplo: aquí va la presentación de la instructora.'
)
on conflict (id) do nothing;

insert into public.products (id, kind, slug, title, description, status, is_featured)
values (
  'e0000000-0000-4000-8000-000000000001',
  'course',
  'mapa-negocio-de-masajes',
  'El mapa de tu negocio de masajes',
  'Curso de ejemplo. De la camilla al negocio: cómo definir tus servicios, ponerles precio, conseguir clientes y organizar tu semana para vivir de los masajes.',
  'published',
  true
)
on conflict (id) do nothing;

insert into public.prices (id, product_id, amount_cents, currency, type, is_active)
values (
  'e0000000-0000-4000-8000-0000000000b1',
  'e0000000-0000-4000-8000-000000000001',
  9700, 'USD', 'one_time', true
)
on conflict (id) do nothing;

insert into public.courses (id, product_id, instructor_id, short_description, level)
values (
  'e0000000-0000-4000-8000-0000000000c1',
  'e0000000-0000-4000-8000-000000000001',
  'e0000000-0000-4000-8000-0000000000a1',
  'Curso de ejemplo: los pasos para convertir tu práctica de masajes en un negocio rentable.',
  'beginner'
)
on conflict (id) do nothing;

insert into public.modules (id, course_id, title, description, position) values
  ('e0000000-0000-4000-8000-0000000000d1', 'e0000000-0000-4000-8000-0000000000c1', 'Bienvenida',                 'Qué vas a conseguir y cómo aprovechar el curso.',          0),
  ('e0000000-0000-4000-8000-0000000000d2', 'e0000000-0000-4000-8000-0000000000c1', 'Tu oferta de servicios',     'Qué masajes ofrecer, a quién y cómo presentarlos.',        1),
  ('e0000000-0000-4000-8000-0000000000d3', 'e0000000-0000-4000-8000-0000000000c1', 'Precios y números',          'Calcular costes, fijar precios y saber si ganas dinero.',  2),
  ('e0000000-0000-4000-8000-0000000000d4', 'e0000000-0000-4000-8000-0000000000c1', 'Conseguir y cuidar clientes','Captación, agenda y fidelización.',                        3)
on conflict (id) do nothing;

-- course_id lo rellena el trigger sync_lesson_course a partir del módulo.
insert into public.lessons (id, module_id, title, description, position, status, is_preview) values
  ('e0000000-0000-4000-8000-000000000101', 'e0000000-0000-4000-8000-0000000000d1', 'Presentación del curso',              'Lección de muestra, visible sin comprar.',                0, 'published', true),
  ('e0000000-0000-4000-8000-000000000102', 'e0000000-0000-4000-8000-0000000000d1', 'Cómo usar la plataforma',             'Dónde están las clases y cómo se guarda tu progreso.',    1, 'published', false),
  ('e0000000-0000-4000-8000-000000000201', 'e0000000-0000-4000-8000-0000000000d2', 'Elegir tus servicios estrella',       'Texto de ejemplo.',                                       0, 'published', false),
  ('e0000000-0000-4000-8000-000000000202', 'e0000000-0000-4000-8000-0000000000d2', 'Tu cliente ideal',                    'Texto de ejemplo.',                                       1, 'published', false),
  ('e0000000-0000-4000-8000-000000000203', 'e0000000-0000-4000-8000-0000000000d2', 'Cómo presentar tu carta de masajes',  'Texto de ejemplo.',                                       2, 'published', false),
  ('e0000000-0000-4000-8000-000000000301', 'e0000000-0000-4000-8000-0000000000d3', 'Cuánto te cuesta cada sesión',        'Texto de ejemplo.',                                       0, 'published', false),
  ('e0000000-0000-4000-8000-000000000302', 'e0000000-0000-4000-8000-0000000000d3', 'Fijar precios con confianza',         'Texto de ejemplo.',                                       1, 'published', false),
  ('e0000000-0000-4000-8000-000000000303', 'e0000000-0000-4000-8000-0000000000d3', 'Bonos y paquetes',                    'Lección en borrador: no cuenta para el progreso.',        2, 'draft',     false),
  ('e0000000-0000-4000-8000-000000000401', 'e0000000-0000-4000-8000-0000000000d4', 'Tus primeros diez clientes',          'Texto de ejemplo.',                                       0, 'published', false),
  ('e0000000-0000-4000-8000-000000000402', 'e0000000-0000-4000-8000-0000000000d4', 'Organizar tu agenda',                 'Texto de ejemplo.',                                       1, 'published', false),
  ('e0000000-0000-4000-8000-000000000403', 'e0000000-0000-4000-8000-0000000000d4', 'Que vuelvan y te recomienden',        'Texto de ejemplo.',                                       2, 'published', false)
on conflict (id) do nothing;
