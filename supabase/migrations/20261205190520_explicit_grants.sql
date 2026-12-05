-- =============================================================================
-- Permisos explícitos sobre tablas, vistas y funciones.
--
-- Los proyectos nuevos de Supabase no conceden privilegios automáticos a anon
-- y authenticated sobre tablas nuevas (el Supabase local sí). Para que ambos
-- entornos se comporten igual, se retira todo y se concede lo justo.
-- RLS sigue decidiendo QUÉ FILAS; estos GRANT deciden QUÉ OPERACIONES.
--
-- Convención: cada migración que cree una tabla debe añadir sus GRANT.
-- =============================================================================

revoke all on all tables    in schema public from anon, authenticated;
revoke all on all functions in schema public from anon, authenticated, public;

-- Lectura pública del catálogo y el contenido (RLS filtra publicados / acceso).
grant select on
  public.instructors, public.products, public.prices,
  public.courses, public.modules, public.lessons,
  public.course_outline
to anon, authenticated;

-- Lectura de lo propio (RLS: la fila del usuario, o todo si es admin).
grant select on
  public.profiles, public.orders, public.entitlements,
  public.lesson_progress, public.webhook_events,
  public.course_progress, public.revenue_monthly
to authenticated;

-- Perfil: solo nombre y avatar. El rol no es editable desde la API.
grant update (full_name, avatar_url) on public.profiles to authenticated;

-- Progreso: el alumno lo crea y actualiza (RLS exige acceso a la lección).
grant insert, update on public.lesson_progress to authenticated;

-- Contenido y accesos: escritura del admin (RLS exige is_admin()).
grant insert, update, delete on
  public.instructors, public.products, public.prices,
  public.courses, public.modules, public.lessons
to authenticated;
grant insert, update on public.entitlements to authenticated;

-- Funciones usadas por las políticas: las ejecuta quien consulta.
grant execute on function
  public.is_admin(), public.has_access(uuid), public.can_view_lesson(uuid)
to anon, authenticated;
grant execute on function public.admin_list_users(text) to authenticated;

-- La clave secreta (service_role) lo puede todo: webhooks de Stripe y Mux.
grant all on all tables    in schema public to service_role;
grant all on all functions in schema public to service_role;
