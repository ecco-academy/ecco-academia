-- =============================================================================
-- Datos SOLO para desarrollo local. Se cargan con `npm run db:reset`.
-- No se ejecuta en producción (db push no aplica el seed).
--
-- Usuarios (contraseña de todos: ecco-local-1234):
--   admin@ecco.local    rol admin
--   alumno@ecco.local   compró el curso de ejemplo (pedido pagado + acceso)
--   nuevo@ecco.local    registrado, sin compra
-- El curso de ejemplo lo crea la migración 20261205190422_example_course.sql.
-- =============================================================================

-- Crea un usuario de email+contraseña listo para iniciar sesión.
create function pg_temp.seed_user(p_id uuid, p_email text, p_name text)
returns void
language plpgsql
as $$
begin
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values (
    '00000000-0000-0000-0000-000000000000', p_id, 'authenticated', 'authenticated', p_email,
    extensions.crypt('ecco-local-1234', extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', jsonb_build_object('first_name', p_name), now(), now(),
    '', '', '', ''
  );
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), p_id, p_id::text,
          jsonb_build_object('sub', p_id::text, 'email', p_email, 'email_verified', true),
          'email', now(), now(), now());
end;
$$;

select pg_temp.seed_user('5eed0000-0000-4000-8000-00000000000a', 'admin@ecco.local',  'Admin');
select pg_temp.seed_user('5eed0000-0000-4000-8000-00000000000b', 'alumno@ecco.local', 'Alumna');
select pg_temp.seed_user('5eed0000-0000-4000-8000-00000000000c', 'nuevo@ecco.local',  'Nuevo');

-- El trigger handle_new_user ya creó los perfiles; solo falta el rol de admin.
update public.profiles set role = 'admin' where id = '5eed0000-0000-4000-8000-00000000000a';

-- Compra de ejemplo de la alumna (como la registraría el webhook de Stripe).
insert into public.orders (id, user_id, customer_email, product_id, price_id, amount_cents, currency,
                           status, provider_ref, paid_at)
values ('5eed0000-0000-4000-8000-000000000601', '5eed0000-0000-4000-8000-00000000000b', 'alumno@ecco.local',
        'e0000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-0000000000b1', 9700, 'USD',
        'paid', 'cs_seed_alumna', now() - interval '3 days');

insert into public.entitlements (user_id, product_id, source, order_id, starts_at)
values ('5eed0000-0000-4000-8000-00000000000b', 'e0000000-0000-4000-8000-000000000001', 'order',
        '5eed0000-0000-4000-8000-000000000601', now() - interval '3 days');

-- Algo de progreso: la alumna terminó la bienvenida y va por la mitad de la tercera clase.
insert into public.lesson_progress (user_id, lesson_id, position_s, max_watched_s, completed_at) values
  ('5eed0000-0000-4000-8000-00000000000b', 'e0000000-0000-4000-8000-000000000101', 0,   300, now() - interval '2 days'),
  ('5eed0000-0000-4000-8000-00000000000b', 'e0000000-0000-4000-8000-000000000102', 0,   240, now() - interval '2 days'),
  ('5eed0000-0000-4000-8000-00000000000b', 'e0000000-0000-4000-8000-000000000201', 180, 180, null);
