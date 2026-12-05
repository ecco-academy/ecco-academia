-- =============================================================================
-- Ecco Academia · esquema inicial
-- Diseño: artifact "Revisión de Ecco", sección «Base de datos».
-- Regla de oro: toda tabla con RLS. Pedidos y accesos solo los escriben los
-- webhooks con la clave secreta (que salta RLS) o el admin.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Tipos enumerados
-- -----------------------------------------------------------------------------
create type public.user_role          as enum ('student', 'admin');
create type public.product_kind       as enum ('course', 'masterclass', 'community', 'bundle');
create type public.content_status     as enum ('draft', 'published', 'archived');
create type public.price_type         as enum ('one_time', 'recurring');
create type public.order_status       as enum ('pending', 'paid', 'refunded', 'partially_refunded', 'failed');
create type public.entitlement_source as enum ('order', 'manual');
create type public.video_status       as enum ('waiting', 'ready', 'errored');
create type public.course_level       as enum ('beginner', 'intermediate', 'advanced');

-- -----------------------------------------------------------------------------
-- Utilidades
-- -----------------------------------------------------------------------------
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- =============================================================================
-- Tablas
-- =============================================================================

-- Identidad ------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null default '',
  avatar_url  text,
  role        public.user_role not null default 'student',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
comment on table public.profiles is 'Datos del alumno o admin; una fila por usuario de Supabase Auth.';
comment on column public.profiles.role is 'Solo se cambia con la clave secreta o por SQL: el usuario no tiene permiso UPDATE en esta columna.';

-- Catálogo -------------------------------------------------------------------
create table public.instructors (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  bio          text,
  description  text,
  avatar_url   text,
  created_at   timestamptz not null default now()
);

create table public.products (
  id                 uuid primary key default gen_random_uuid(),
  kind               public.product_kind not null default 'course',
  slug               text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title              text not null,
  description        text,
  cover_url          text,
  status             public.content_status not null default 'draft',
  is_featured        boolean not null default false,
  stripe_product_id  text unique,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create table public.prices (
  id                uuid primary key default gen_random_uuid(),
  product_id        uuid not null references public.products (id) on delete restrict,
  amount_cents      integer not null check (amount_cents >= 0),
  currency          char(3) not null check (currency ~ '^[A-Z]{3}$'),
  type              public.price_type not null default 'one_time',
  billing_interval  text check (billing_interval in ('month', 'year')),
  stripe_price_id   text unique,
  is_active         boolean not null default true,
  created_at        timestamptz not null default now(),
  constraint prices_interval_only_recurring
    check ((type = 'recurring') = (billing_interval is not null))
);
create unique index prices_one_active_per_currency
  on public.prices (product_id, currency) where is_active;

-- Contenido ------------------------------------------------------------------
create table public.courses (
  id                   uuid primary key default gen_random_uuid(),
  product_id           uuid not null unique references public.products (id) on delete cascade,
  instructor_id        uuid references public.instructors (id) on delete set null,
  short_description    text,
  level                public.course_level,
  trailer_playback_id  text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create table public.modules (
  id           uuid primary key default gen_random_uuid(),
  course_id    uuid not null references public.courses (id) on delete cascade,
  title        text not null,
  description  text,
  position     integer not null check (position >= 0),
  created_at   timestamptz not null default now(),
  constraint modules_position_unique unique (course_id, position) deferrable initially deferred
);

create table public.lessons (
  id               uuid primary key default gen_random_uuid(),
  module_id        uuid not null references public.modules (id) on delete cascade,
  course_id        uuid not null references public.courses (id) on delete cascade,
  title            text not null,
  description      text,
  position         integer not null check (position >= 0),
  status           public.content_status not null default 'draft',
  is_preview       boolean not null default false,
  duration_s       integer check (duration_s >= 0),
  mux_upload_id    text,
  mux_asset_id     text unique,
  mux_playback_id  text,
  video_status     public.video_status not null default 'waiting',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint lessons_position_unique unique (module_id, position) deferrable initially deferred
);
comment on column public.lessons.course_id is 'Copia de modules.course_id (la mantiene un trigger) para que RLS no tenga que unir tablas.';
create index lessons_course_idx on public.lessons (course_id);

-- Ventas y acceso ------------------------------------------------------------
create table public.orders (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid references public.profiles (id) on delete set null,
  customer_email       text not null,
  product_id           uuid not null references public.products (id) on delete restrict,
  price_id             uuid not null references public.prices (id) on delete restrict,
  amount_cents         integer not null check (amount_cents >= 0),
  currency             char(3) not null check (currency ~ '^[A-Z]{3}$'),
  status               public.order_status not null default 'pending',
  refunded_cents       integer not null default 0,
  provider             text not null default 'stripe',
  provider_ref         text not null,
  provider_payment_id  text,
  receipt_url          text,
  paid_at              timestamptz,
  refunded_at          timestamptz,
  created_at           timestamptz not null default now(),
  constraint orders_provider_ref_unique unique (provider, provider_ref),
  constraint orders_refund_le_amount check (refunded_cents between 0 and amount_cents)
);
comment on column public.orders.user_id is 'Nulo si la cuenta se borra: el pedido se conserva por obligación contable.';
create index orders_user_idx on public.orders (user_id);
create index orders_paid_at_idx on public.orders (paid_at);
create index orders_email_idx on public.orders (lower(customer_email));

create table public.entitlements (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  product_id  uuid not null references public.products (id) on delete restrict,
  source      public.entitlement_source not null,
  order_id    uuid references public.orders (id) on delete restrict,
  granted_by  uuid references public.profiles (id) on delete set null,
  starts_at   timestamptz not null default now(),
  ends_at     timestamptz,
  revoked_at  timestamptz,
  note        text,
  created_at  timestamptz not null default now(),
  constraint entitlements_order_source check (source <> 'order' or order_id is not null),
  constraint entitlements_dates check (ends_at is null or ends_at > starts_at)
);
create unique index entitlements_one_active
  on public.entitlements (user_id, product_id) where revoked_at is null;

-- Uso ------------------------------------------------------------------------
create table public.lesson_progress (
  user_id        uuid not null references public.profiles (id) on delete cascade,
  lesson_id      uuid not null references public.lessons (id) on delete cascade,
  position_s     integer not null default 0 check (position_s >= 0),
  max_watched_s  integer not null default 0 check (max_watched_s >= 0),
  completed_at   timestamptz,
  updated_at     timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
create index lesson_progress_recent_idx on public.lesson_progress (user_id, updated_at desc);
create index lesson_progress_lesson_idx on public.lesson_progress (lesson_id);

-- Sistema --------------------------------------------------------------------
create table public.webhook_events (
  id            text primary key,
  provider      text not null,
  type          text not null,
  payload       jsonb not null,
  received_at   timestamptz not null default now(),
  processed_at  timestamptz,
  error         text
);
comment on table public.webhook_events is 'Avisos de Stripe y Mux. El id es el del evento del proveedor: un reintento choca con la PK y se ignora.';

-- Índices de claves foráneas restantes ---------------------------------------
create index prices_product_idx        on public.prices (product_id);
create index courses_instructor_idx    on public.courses (instructor_id);
create index orders_product_idx        on public.orders (product_id);
create index orders_price_idx          on public.orders (price_id);
create index entitlements_product_idx  on public.entitlements (product_id);
create index entitlements_order_idx    on public.entitlements (order_id);
create index entitlements_granted_idx  on public.entitlements (granted_by);

-- =============================================================================
-- Triggers
-- =============================================================================
create trigger profiles_updated_at        before update on public.profiles        for each row execute function public.set_updated_at();
create trigger products_updated_at        before update on public.products        for each row execute function public.set_updated_at();
create trigger courses_updated_at         before update on public.courses         for each row execute function public.set_updated_at();
create trigger lessons_updated_at         before update on public.lessons         for each row execute function public.set_updated_at();
create trigger lesson_progress_updated_at before update on public.lesson_progress for each row execute function public.set_updated_at();

-- Copia course_id desde el módulo.
create function public.sync_lesson_course()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  select m.course_id into new.course_id from public.modules m where m.id = new.module_id;
  if new.course_id is null then
    raise exception 'El módulo % no existe', new.module_id;
  end if;
  return new;
end;
$$;
create trigger lessons_sync_course
  before insert or update of module_id on public.lessons
  for each row execute function public.sync_lesson_course();

-- Crea el perfil al registrarse (el formulario manda first_name en metadata).
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'first_name', '')
  );
  return new;
end;
$$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================================================
-- Funciones de acceso
-- =============================================================================
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;

create function public.has_access(p_product uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin() or exists (
    select 1 from public.entitlements e
    where e.user_id = (select auth.uid())
      and e.product_id = p_product
      and e.revoked_at is null
      and e.starts_at <= now()
      and (e.ends_at is null or e.ends_at > now())
  );
$$;

-- Lección visible para el usuario actual: publicada y (muestra o con acceso).
create function public.can_view_lesson(p_lesson uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin() or exists (
    select 1
    from public.lessons l
    join public.courses c on c.id = l.course_id
    join public.products p on p.id = c.product_id
    where l.id = p_lesson
      and l.status = 'published'
      and p.status = 'published'
      and (l.is_preview or public.has_access(p.id))
  );
$$;

-- =============================================================================
-- RLS
-- =============================================================================
alter table public.profiles        enable row level security;
alter table public.instructors     enable row level security;
alter table public.products        enable row level security;
alter table public.prices          enable row level security;
alter table public.courses         enable row level security;
alter table public.modules         enable row level security;
alter table public.lessons         enable row level security;
alter table public.orders          enable row level security;
alter table public.entitlements    enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.webhook_events  enable row level security;

-- profiles: cada uno la suya; el admin todas. Solo nombre y avatar editables.
create policy "profiles: leer la propia o admin" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
create policy "profiles: editar la propia" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));
revoke update on public.profiles from anon, authenticated;
grant update (full_name, avatar_url) on public.profiles to authenticated;

-- instructors: lectura pública, escritura admin.
create policy "instructors: leer" on public.instructors
  for select to anon, authenticated using (true);
create policy "instructors: admin" on public.instructors
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- products: publicados para todos; todo para admin.
create policy "products: leer publicados" on public.products
  for select to anon, authenticated
  using (status = 'published' or (select public.is_admin()));
create policy "products: admin" on public.products
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- prices: activos para todos.
create policy "prices: leer activos" on public.prices
  for select to anon, authenticated
  using (is_active or (select public.is_admin()));
create policy "prices: admin" on public.prices
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- courses y modules: los de productos publicados.
create policy "courses: leer publicados" on public.courses
  for select to anon, authenticated
  using (
    (select public.is_admin())
    or exists (select 1 from public.products p where p.id = product_id and p.status = 'published')
  );
create policy "courses: admin" on public.courses
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "modules: leer publicados" on public.modules
  for select to anon, authenticated
  using (
    (select public.is_admin())
    or exists (
      select 1 from public.courses c join public.products p on p.id = c.product_id
      where c.id = course_id and p.status = 'published'
    )
  );
create policy "modules: admin" on public.modules
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- lessons: la regla central. El temario público sale de la vista course_outline.
create policy "lessons: visibles con acceso o de muestra" on public.lessons
  for select to anon, authenticated
  using (public.can_view_lesson(id));
create policy "lessons: admin" on public.lessons
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- orders: solo lectura; escriben los webhooks con la clave secreta.
create policy "orders: leer los propios o admin" on public.orders
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

-- entitlements: lectura propia; el admin da y revoca.
create policy "entitlements: leer los propios o admin" on public.entitlements
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "entitlements: admin crea" on public.entitlements
  for insert to authenticated
  with check ((select public.is_admin()));
create policy "entitlements: admin modifica" on public.entitlements
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- lesson_progress: cada alumno el suyo, y solo en lecciones que puede ver.
create policy "progress: leer el propio o admin" on public.lesson_progress
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "progress: crear el propio" on public.lesson_progress
  for insert to authenticated
  with check (user_id = (select auth.uid()) and public.can_view_lesson(lesson_id));
create policy "progress: actualizar el propio" on public.lesson_progress
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.can_view_lesson(lesson_id));

-- webhook_events: solo el admin lee.
create policy "webhook_events: admin lee" on public.webhook_events
  for select to authenticated
  using ((select public.is_admin()));

-- =============================================================================
-- Vistas
-- =============================================================================

-- Temario público: sin ids de video. Corre con los permisos del dueño
-- (security definer, a propósito) y filtra por publicado.
create view public.course_outline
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
  l.is_preview
from public.lessons l
join public.modules m on m.id = l.module_id
join public.courses c on c.id = l.course_id
join public.products p on p.id = c.product_id
where l.status = 'published' and p.status = 'published';
comment on view public.course_outline is 'Temario público. Security definer a propósito: expone solo títulos, orden y duración, nunca ids de video.';
grant select on public.course_outline to anon, authenticated;

-- Progreso por usuario y curso (respeta RLS de quien consulta).
create view public.course_progress
with (security_invoker = true) as
select
  e.user_id,
  c.id as course_id,
  count(l.id)::int               as total_lessons,
  count(lp.completed_at)::int    as completed_lessons,
  case when count(l.id) = 0 then 0
       else round(100.0 * count(lp.completed_at) / count(l.id))::int
  end                            as percent
from public.entitlements e
join public.courses c on c.product_id = e.product_id
left join public.lessons l on l.course_id = c.id and l.status = 'published'
left join public.lesson_progress lp on lp.lesson_id = l.id and lp.user_id = e.user_id
where e.revoked_at is null
group by e.user_id, c.id;

-- Ingresos por mes y moneda. Solo el admin ve filas.
create view public.revenue_monthly
with (security_invoker = true) as
select
  date_trunc('month', o.paid_at)                  as month,
  o.currency,
  count(*)::int                                   as orders,
  sum(o.amount_cents)::bigint                     as gross_cents,
  sum(o.refunded_cents)::bigint                   as refunded_cents,
  sum(o.amount_cents - o.refunded_cents)::bigint  as net_cents
from public.orders o
where o.paid_at is not null
  and o.status in ('paid', 'refunded', 'partially_refunded')
  and (select public.is_admin())
group by 1, 2;

-- =============================================================================
-- Funciones para el panel de admin
-- =============================================================================
create function public.admin_list_users(p_search text default null)
returns table (
  id               uuid,
  email            text,
  full_name        text,
  role             public.user_role,
  created_at       timestamptz,
  last_sign_in_at  timestamptz,
  has_purchase     boolean,
  progress_percent integer
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Solo para administradores' using errcode = '42501';
  end if;

  return query
  select
    p.id,
    u.email::text,
    p.full_name,
    p.role,
    p.created_at,
    u.last_sign_in_at,
    exists (select 1 from public.orders o where o.user_id = p.id and o.status = 'paid'),
    coalesce((select max(cp.percent) from public.course_progress cp where cp.user_id = p.id), 0)
  from public.profiles p
  join auth.users u on u.id = p.id
  where p_search is null
     or p.full_name ilike '%' || p_search || '%'
     or u.email ilike '%' || p_search || '%'
  order by p.created_at desc;
end;
$$;

-- Las funciones auxiliares no se exponen a visitantes sin sesión.
revoke execute on function public.admin_list_users(text) from public, anon;
grant execute on function public.admin_list_users(text) to authenticated;
