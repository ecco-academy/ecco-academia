-- Prueba rápida de RLS. Todo dentro de una transacción que se deshace al final.
-- Uso local: docker exec -i supabase_db_ecco-academia psql -U postgres -v ON_ERROR_STOP=1 < supabase/tests/rls_smoke.sql
begin;

-- Usuarios: admin, alumno que pagó, alumno sin pago. El trigger crea los perfiles.
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@test.local',  '{"first_name":"Admin"}'),
  ('00000000-0000-0000-0000-00000000000b', 'pago@test.local',   '{"first_name":"Paga"}'),
  ('00000000-0000-0000-0000-00000000000c', 'nopago@test.local', '{"first_name":"NoPaga"}');
update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-00000000000a';

-- Catálogo y contenido.
insert into public.products (id, slug, title, status) values
  ('10000000-0000-0000-0000-000000000001', 'curso-estrella', 'Curso estrella', 'published');
insert into public.prices (id, product_id, amount_cents, currency) values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 9900, 'EUR');
insert into public.courses (id, product_id) values
  ('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001');
insert into public.modules (id, course_id, title, position) values
  ('40000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 'Módulo 1', 0);
insert into public.lessons (module_id, title, position, status, is_preview, mux_playback_id) values
  ('40000000-0000-0000-0000-000000000001', 'Muestra gratis', 0, 'published', true,  'pb-muestra'),
  ('40000000-0000-0000-0000-000000000001', 'Clase de pago',  1, 'published', false, 'pb-pago'),
  ('40000000-0000-0000-0000-000000000001', 'Borrador',       2, 'draft',     false, 'pb-borrador');

-- Pedido y acceso del alumno que pagó.
insert into public.orders (id, user_id, customer_email, product_id, price_id, amount_cents, currency, status, provider_ref, paid_at) values
  ('50000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000b', 'pago@test.local',
   '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 9900, 'EUR', 'paid', 'cs_test_1', now());
insert into public.entitlements (user_id, product_id, source, order_id) values
  ('00000000-0000-0000-0000-00000000000b', '10000000-0000-0000-0000-000000000001', 'order', '50000000-0000-0000-0000-000000000001');

create temp table results (who text, check_name text, value text) on commit drop;
grant all on results to anon, authenticated;

-- Ejecuta las comprobaciones como un usuario concreto.
create or replace function pg_temp.probe(p_who text) returns void language plpgsql as $$
declare
  q record;
  v text;
begin
  for q in select * from (values
    ('lessons visibles',        $q$select coalesce(string_agg(title, ', ' order by position), '(ninguna)') from public.lessons$q$),
    ('temario (course_outline)',$q$select count(*)::text from public.course_outline$q$),
    ('orders visibles',         $q$select count(*)::text from public.orders$q$),
    ('profiles visibles',       $q$select count(*)::text from public.profiles$q$),
    ('progreso %',              $q$select coalesce(string_agg(percent::text, ','), '-') from public.course_progress$q$),
    ('ingresos (filas)',        $q$select count(*)::text from public.revenue_monthly$q$)
  ) as t(name, sql) loop
    begin
      execute q.sql into v;
    exception when insufficient_privilege then
      v := 'sin permiso';
    end;
    insert into results values (p_who, q.name, v);
  end loop;
end $$;

-- Visitante sin sesión.
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select pg_temp.probe('visitante');
reset role;

-- Alumno sin pago.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated"}', true);
select pg_temp.probe('alumno sin pago');
-- Progreso: en la muestra sí, en la clase de pago no (el id sale del temario público).
do $$ begin
  insert into public.lesson_progress (user_id, lesson_id, completed_at)
  select '00000000-0000-0000-0000-00000000000c', lesson_id, now() from public.course_outline where lesson_title = 'Muestra gratis';
  insert into results values ('alumno sin pago', 'progreso en la muestra', 'permitido');
  begin
    insert into public.lesson_progress (user_id, lesson_id, completed_at)
    select '00000000-0000-0000-0000-00000000000c', lesson_id, now() from public.course_outline where lesson_title = 'Clase de pago';
    insert into results values ('alumno sin pago', 'progreso en clase de pago', 'PERMITIDO (MAL)');
  exception when others then
    insert into results values ('alumno sin pago', 'progreso en clase de pago', 'bloqueado');
  end;
end $$;
-- Intentar darse acceso o hacerse admin: debe fallar.
do $$ begin
  begin
    insert into public.entitlements (user_id, product_id, source) values
      ('00000000-0000-0000-0000-00000000000c', '10000000-0000-0000-0000-000000000001', 'manual');
    insert into results values ('alumno sin pago', 'darse acceso', 'PERMITIDO (MAL)');
  exception when others then
    insert into results values ('alumno sin pago', 'darse acceso', 'bloqueado');
  end;
  begin
    update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-00000000000c';
    insert into results values ('alumno sin pago', 'hacerse admin', 'PERMITIDO (MAL)');
  exception when others then
    insert into results values ('alumno sin pago', 'hacerse admin', 'bloqueado');
  end;
end $$;
reset role;

-- Alumno que pagó: completa la clase de pago.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);
insert into public.lesson_progress (user_id, lesson_id, completed_at)
select '00000000-0000-0000-0000-00000000000b', id, now() from public.lessons where title = 'Clase de pago';
select pg_temp.probe('alumno que pagó');
reset role;

-- Admin.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);
select pg_temp.probe('admin');
insert into results select 'admin', 'admin_list_users (filas)', count(*)::text from public.admin_list_users();
update public.lessons set title = 'Borrador editado' where title = 'Borrador';
insert into public.lessons (module_id, title, position) values ('40000000-0000-0000-0000-000000000001', 'Nueva', 3);
insert into results select 'admin', 'editar y crear lecciones', count(*)::text || ' en el curso' from public.lessons where course_id = '30000000-0000-0000-0000-000000000001';
reset role;

select who as "quién", check_name as "comprobación", value as "resultado" from results;
rollback;
