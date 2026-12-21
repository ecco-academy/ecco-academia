-- Curso de ejemplo con la forma del curso estrella: 6 secciones y 25 clases
-- publicadas (más «Bonos y paquetes», que sigue en borrador para probar el admin).
-- Se conservan los ids existentes: el seed local guarda progreso sobre 102 y 201.

-- Secciones: renombrar la 4 y añadir la 5 y la 6.
update public.modules
set title = 'Conseguir clientes',
    description = 'Dónde están tus clientes y cómo llegar a ellos sin gastar en publicidad.'
where id = 'e0000000-0000-4000-8000-0000000000d4';

insert into public.modules (id, course_id, title, description, position) values
  ('e0000000-0000-4000-8000-0000000000d5', 'e0000000-0000-4000-8000-0000000000c1',
   'Fidelizar y que te recomienden', 'Convertir una primera sesión en un cliente que vuelve y te trae a otros.', 4),
  ('e0000000-0000-4000-8000-0000000000d6', 'e0000000-0000-4000-8000-0000000000c1',
   'Organizar tu semana', 'Agenda, reservas y descanso para que el negocio no te desgaste.', 5)
on conflict (id) do nothing;

-- Clases existentes que cambian de sitio.
update public.lessons set position = 0
where id = 'e0000000-0000-4000-8000-000000000102';
update public.lessons set module_id = 'e0000000-0000-4000-8000-0000000000d5', position = 0
where id = 'e0000000-0000-4000-8000-000000000403';
update public.lessons set module_id = 'e0000000-0000-4000-8000-0000000000d6', position = 0
where id = 'e0000000-0000-4000-8000-000000000402';

-- Clases nuevas (course_id lo rellena el trigger sync_lesson_course).
insert into public.lessons (id, module_id, title, description, position, status, is_preview, duration_s) values
  -- 1. Bienvenida
  ('e0000000-0000-4000-8000-000000000103', 'e0000000-0000-4000-8000-0000000000d1', 'Tu punto de partida',                         'Texto de ejemplo.', 1, 'published', false, 362),
  ('e0000000-0000-4000-8000-000000000104', 'e0000000-0000-4000-8000-0000000000d1', 'Cómo aprovechar el curso',                    'Texto de ejemplo.', 2, 'published', false, 298),
  -- 2. Tu oferta de servicios
  ('e0000000-0000-4000-8000-000000000204', 'e0000000-0000-4000-8000-0000000000d2', 'Tu propuesta de valor',                       'Texto de ejemplo.', 3, 'published', false, 474),
  ('e0000000-0000-4000-8000-000000000205', 'e0000000-0000-4000-8000-0000000000d2', 'En cabina, a domicilio o en empresas',        'Texto de ejemplo.', 4, 'published', false, 551),
  -- 3. Precios y números
  ('e0000000-0000-4000-8000-000000000304', 'e0000000-0000-4000-8000-0000000000d3', 'Tu punto de equilibrio',                      'Texto de ejemplo.', 3, 'published', false, 566),
  ('e0000000-0000-4000-8000-000000000305', 'e0000000-0000-4000-8000-0000000000d3', 'Cobros, facturas e impuestos básicos',        'Texto de ejemplo.', 4, 'published', false, 689),
  -- 4. Conseguir clientes
  ('e0000000-0000-4000-8000-000000000404', 'e0000000-0000-4000-8000-0000000000d4', 'Tu ficha de Google y tus redes',              'Texto de ejemplo.', 1, 'published', false, 625),
  ('e0000000-0000-4000-8000-000000000405', 'e0000000-0000-4000-8000-0000000000d4', 'Alianzas con gimnasios, fisios y spas',       'Texto de ejemplo.', 2, 'published', false, 497),
  ('e0000000-0000-4000-8000-000000000406', 'e0000000-0000-4000-8000-0000000000d4', 'Cómo pedir reseñas',                          'Texto de ejemplo.', 3, 'published', false, 334),
  -- 5. Fidelizar y que te recomienden
  ('e0000000-0000-4000-8000-000000000501', 'e0000000-0000-4000-8000-0000000000d5', 'La experiencia completa de una sesión',       'Texto de ejemplo.', 1, 'published', false, 583),
  ('e0000000-0000-4000-8000-000000000502', 'e0000000-0000-4000-8000-0000000000d5', 'Seguimiento después de cada cliente',         'Texto de ejemplo.', 2, 'published', false, 412),
  ('e0000000-0000-4000-8000-000000000503', 'e0000000-0000-4000-8000-0000000000d5', 'Un programa de recomendaciones',              'Texto de ejemplo.', 3, 'published', false, 468),
  -- 6. Organizar tu semana
  ('e0000000-0000-4000-8000-000000000601', 'e0000000-0000-4000-8000-0000000000d6', 'Reservas y recordatorios',                    'Texto de ejemplo.', 1, 'published', false, 437),
  ('e0000000-0000-4000-8000-000000000602', 'e0000000-0000-4000-8000-0000000000d6', 'Cuidar tu cuerpo y tu energía',               'Texto de ejemplo.', 2, 'published', false, 521),
  ('e0000000-0000-4000-8000-000000000603', 'e0000000-0000-4000-8000-0000000000d6', 'Tu plan para los próximos 90 días',           'Texto de ejemplo.', 3, 'published', false, 734),
  ('e0000000-0000-4000-8000-000000000604', 'e0000000-0000-4000-8000-0000000000d6', 'Cierre y próximos pasos',                     'Texto de ejemplo.', 4, 'published', false, 276)
on conflict (id) do nothing;
