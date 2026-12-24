-- Tests de permisos (RLS + GRANT) con pgTAP. Ejecutar: npm run db:test
-- Todo ocurre en una transacción que se deshace: no deja datos.
-- Ids propios (prefijo f...) para no chocar con el curso de ejemplo ni el seed;
-- por eso las consultas de lecciones filtran por el curso de test.
begin;
create extension if not exists pgtap with schema extensions;
select plan(38);

-- ---------------------------------------------------------------- datos ----
insert into auth.users (id, email, raw_user_meta_data) values
  ('f0000000-0000-4000-8000-00000000000a', 'admin@t.local',    '{"first_name":"Admin"}'),
  ('f0000000-0000-4000-8000-00000000000b', 'pago@t.local',     '{"first_name":"Paga"}'),
  ('f0000000-0000-4000-8000-00000000000c', 'nopago@t.local',   '{"first_name":"NoPaga"}'),
  ('f0000000-0000-4000-8000-00000000000e', 'caducado@t.local', '{"full_name":"Caducado"}');
update public.profiles set role = 'admin' where id = 'f0000000-0000-4000-8000-00000000000a';

insert into public.products (id, slug, title, status) values
  ('f0000000-0000-4000-8000-000000000101', 'test-publicado', 'Publicado', 'published'),
  ('f0000000-0000-4000-8000-000000000102', 'test-borrador',  'Borrador',  'draft');
insert into public.prices (id, product_id, amount_cents, currency) values
  ('f0000000-0000-4000-8000-000000000201', 'f0000000-0000-4000-8000-000000000101', 5000, 'EUR');
insert into public.courses (id, product_id) values
  ('f0000000-0000-4000-8000-000000000301', 'f0000000-0000-4000-8000-000000000101');
insert into public.modules (id, course_id, title, position) values
  ('f0000000-0000-4000-8000-000000000401', 'f0000000-0000-4000-8000-000000000301', 'M1', 0);
insert into public.lessons (id, module_id, title, position, status, is_preview, mux_playback_id) values
  ('f0000000-0000-4000-8000-000000000501', 'f0000000-0000-4000-8000-000000000401', 'Muestra',  0, 'published', true,  'pb1'),
  ('f0000000-0000-4000-8000-000000000502', 'f0000000-0000-4000-8000-000000000401', 'De pago',  1, 'published', false, 'pb2'),
  ('f0000000-0000-4000-8000-000000000503', 'f0000000-0000-4000-8000-000000000401', 'Borrador', 2, 'draft',     false, 'pb3');

insert into public.orders (id, user_id, customer_email, product_id, price_id, amount_cents, currency, status, provider_ref, paid_at) values
  ('f0000000-0000-4000-8000-000000000601', 'f0000000-0000-4000-8000-00000000000b', 'pago@t.local',
   'f0000000-0000-4000-8000-000000000101', 'f0000000-0000-4000-8000-000000000201', 5000, 'EUR', 'paid', 'cs_test_access', now());
insert into public.entitlements (user_id, product_id, source, order_id) values
  ('f0000000-0000-4000-8000-00000000000b', 'f0000000-0000-4000-8000-000000000101', 'order', 'f0000000-0000-4000-8000-000000000601');
insert into public.entitlements (user_id, product_id, source, starts_at, ends_at, note) values
  ('f0000000-0000-4000-8000-00000000000e', 'f0000000-0000-4000-8000-000000000101', 'manual',
   now() - interval '60 days', now() - interval '1 day', 'acceso caducado');

-- ------------------------------------------------------------- triggers ----
select is((select full_name from public.profiles where id = 'f0000000-0000-4000-8000-00000000000c'),
  'NoPaga', 'el registro crea el perfil con first_name');
select is((select full_name from public.profiles where id = 'f0000000-0000-4000-8000-00000000000e'),
  'Caducado', 'el perfil acepta también full_name');
select is((select role::text from public.profiles where id = 'f0000000-0000-4000-8000-00000000000c'),
  'student', 'el rol por defecto es student');
select is((select course_id from public.lessons where id = 'f0000000-0000-4000-8000-000000000502'),
  'f0000000-0000-4000-8000-000000000301'::uuid, 'la lección hereda course_id de su módulo');
select hasnt_column('public', 'course_outline', 'mux_playback_id', 'el temario público no expone ids de video');
select hasnt_column('public', 'course_outline', 'content', 'el temario público no expone el texto de las clases');

-- ------------------------------------------------------------ visitante ----
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

select results_eq(
  $$select title from public.lessons where course_id = 'f0000000-0000-4000-8000-000000000301' order by position$$,
  $$values ('Muestra')$$, 'visitante: solo ve la lección de muestra');
select results_eq(
  $$select lesson_title from public.course_outline where course_id = 'f0000000-0000-4000-8000-000000000301' order by lesson_position$$,
  $$values ('Muestra'), ('De pago')$$, 'visitante: el temario lista las publicadas, no el borrador');
select is((select count(*)::int from public.products where id in ('f0000000-0000-4000-8000-000000000101', 'f0000000-0000-4000-8000-000000000102')),
  1, 'visitante: no ve productos en borrador');
select throws_ok($$select * from public.orders$$, '42501', null, 'visitante: sin permiso sobre orders');
select throws_ok($$select * from public.profiles$$, '42501', null, 'visitante: sin permiso sobre profiles');
reset role;

-- ------------------------------------------------------ alumno sin pago ----
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"f0000000-0000-4000-8000-00000000000c","role":"authenticated"}', true);

select results_eq(
  $$select title from public.lessons where course_id = 'f0000000-0000-4000-8000-000000000301' order by position$$,
  $$values ('Muestra')$$, 'sin pago: solo ve la lección de muestra');
select is((select count(*)::int from public.orders), 0, 'sin pago: no ve pedidos ajenos');
select is((select count(*)::int from public.profiles), 1, 'sin pago: solo ve su perfil');
select ok(not public.has_access('f0000000-0000-4000-8000-000000000101'), 'sin pago: has_access es falso');
select lives_ok(
  $$insert into public.lesson_progress (user_id, lesson_id) values ('f0000000-0000-4000-8000-00000000000c', 'f0000000-0000-4000-8000-000000000501')$$,
  'sin pago: puede guardar progreso en la muestra');
select throws_ok(
  $$insert into public.lesson_progress (user_id, lesson_id) values ('f0000000-0000-4000-8000-00000000000c', 'f0000000-0000-4000-8000-000000000502')$$,
  '42501', null, 'sin pago: no puede guardar progreso en una clase de pago');
select throws_ok(
  $$insert into public.lesson_progress (user_id, lesson_id) values ('f0000000-0000-4000-8000-00000000000b', 'f0000000-0000-4000-8000-000000000501')$$,
  '42501', null, 'sin pago: no puede escribir progreso de otro usuario');
select throws_ok(
  $$insert into public.entitlements (user_id, product_id, source) values ('f0000000-0000-4000-8000-00000000000c', 'f0000000-0000-4000-8000-000000000101', 'manual')$$,
  '42501', null, 'sin pago: no puede darse acceso');
select throws_ok(
  $$update public.profiles set role = 'admin' where id = 'f0000000-0000-4000-8000-00000000000c'$$,
  '42501', null, 'sin pago: no puede hacerse admin');
select lives_ok(
  $$update public.profiles set full_name = 'Nuevo nombre' where id = 'f0000000-0000-4000-8000-00000000000c'$$,
  'sin pago: puede cambiar su nombre');
select throws_ok($$select * from public.admin_list_users()$$, '42501', null, 'sin pago: no puede listar usuarios');
select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('images', 'portadas/intruso.png')$$,
  '42501', null, 'sin pago: no puede subir imágenes');
select is((select count(*)::int from public.revenue_monthly), 0, 'sin pago: no ve ingresos');
reset role;

-- --------------------------------------------------- acceso caducado -------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"f0000000-0000-4000-8000-00000000000e","role":"authenticated"}', true);
select results_eq(
  $$select title from public.lessons where course_id = 'f0000000-0000-4000-8000-000000000301' order by position$$,
  $$values ('Muestra')$$, 'acceso caducado: vuelve a ver solo la muestra');
reset role;

-- ---------------------------------------------------- alumno que pagó ------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"f0000000-0000-4000-8000-00000000000b","role":"authenticated"}', true);

select results_eq(
  $$select title from public.lessons where course_id = 'f0000000-0000-4000-8000-000000000301' order by position$$,
  $$values ('Muestra'), ('De pago')$$, 'con pago: ve las publicadas, no el borrador');
select is((select count(*)::int from public.orders), 1, 'con pago: ve su pedido');
select lives_ok(
  $$insert into public.lesson_progress (user_id, lesson_id, completed_at) values ('f0000000-0000-4000-8000-00000000000b', 'f0000000-0000-4000-8000-000000000502', now())$$,
  'con pago: guarda progreso en la clase de pago');
select is(
  (select percent from public.course_progress where course_id = 'f0000000-0000-4000-8000-000000000301'),
  50, 'con pago: 1 de 2 lecciones publicadas = 50%');
reset role;

-- ---------------------------------------------------------------- admin ----
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"f0000000-0000-4000-8000-00000000000a","role":"authenticated"}', true);

select is((select count(*)::int from public.lessons where course_id = 'f0000000-0000-4000-8000-000000000301'),
  3, 'admin: ve también los borradores');
select is((select count(*)::int from public.orders where id = 'f0000000-0000-4000-8000-000000000601'),
  1, 'admin: ve pedidos de otros');
select is((select count(*)::int from public.admin_list_users() where email like '%@t.local'),
  4, 'admin: lista los usuarios');
select isnt_empty($$select * from public.revenue_monthly$$, 'admin: ve ingresos');
select lives_ok(
  $$update public.lessons set title = 'Borrador editado' where id = 'f0000000-0000-4000-8000-000000000503'$$,
  'admin: edita lecciones');
select lives_ok(
  $$insert into public.entitlements (user_id, product_id, source, granted_by, note) values
    ('f0000000-0000-4000-8000-00000000000c', 'f0000000-0000-4000-8000-000000000101', 'manual', 'f0000000-0000-4000-8000-00000000000a', 'cortesía')$$,
  'admin: da acceso a mano');
select lives_ok(
  $$insert into storage.objects (bucket_id, name) values ('images', 'portadas/test.png')$$,
  'admin: sube imágenes');
select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('otro', 'test.png')$$,
  '42501', null, 'admin: solo en el almacén de imágenes');
select throws_ok(
  $$update public.profiles set role = 'student' where id = 'f0000000-0000-4000-8000-00000000000b'$$,
  '42501', null, 'admin: tampoco cambia roles desde la API (solo SQL o clave secreta)');
reset role;

select * from finish();
rollback;
