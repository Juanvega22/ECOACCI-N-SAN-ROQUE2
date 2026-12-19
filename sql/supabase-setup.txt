-- ============================================================
-- ECOACCIÓN SAN ROQUE · versión 7 · base de datos (Supabase)
-- Pega TODO este archivo en Supabase → SQL Editor → New query → Run.
-- Se puede ejecutar más de una vez sin problema.
--
-- Qué crea:
--   · perfiles (cuentas con usuario y rol: vecino / sub_admin / master_admin)
--   · calificaciones de los microtalleres (por cuenta)
--   · reseñas y fotos (solo con cuenta; se publican cuando master_admin o sub_admin aprueban)
--   · visitas, metas, almacén de fotos y la seguridad (RLS) de todo
-- ============================================================

-- 1) PERFILES (una fila por cuenta) -------------------------------------------
create table if not exists public.perfiles (
  id      uuid primary key references auth.users(id) on delete cascade,
  usuario text not null unique check (usuario ~ '^[a-z0-9_]{3,20}$'),
  nombre  text not null check (char_length(nombre) between 2 and 40),
  rol     text not null default 'vecino' check (rol in ('vecino','sub_admin','master_admin')),
  creada  timestamptz not null default now()
);

-- Funciones que dicen si quien consulta es del equipo (se usan en las políticas)
create or replace function public.es_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from perfiles where id = auth.uid() and rol in ('master_admin','sub_admin'));
$$;
create or replace function public.es_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from perfiles where id = auth.uid() and rol = 'master_admin');
$$;
revoke all on function public.es_staff(), public.es_admin() from public;
grant execute on function public.es_staff(), public.es_admin() to anon, authenticated;

-- Al crear una cuenta en Supabase Auth, se crea su perfil (SIEMPRE con rol 'vecino')
create or replace function public.nuevo_perfil()
returns trigger language plpgsql security definer set search_path = public as $$
declare u text; n text;
begin
  u := lower(coalesce(new.raw_user_meta_data->>'usuario', ''));
  n := coalesce(nullif(trim(new.raw_user_meta_data->>'nombre'), ''), u);
  insert into perfiles (id, usuario, nombre, rol) values (new.id, u, left(n, 40), 'vecino');
  return new;
end $$;
drop trigger if exists al_crear_cuenta on auth.users;
create trigger al_crear_cuenta after insert on auth.users
  for each row execute function public.nuevo_perfil();

-- 2) TABLAS DE CONTENIDO -------------------------------------------------------
create table if not exists public.resenas (
  id         uuid primary key default gen_random_uuid(),
  usuario_id uuid references public.perfiles(id) on delete set null default auth.uid(),
  nombre     text not null check (char_length(nombre) between 2 and 40),
  estrellas  int  not null check (estrellas between 1 and 5),
  comentario text not null check (char_length(comentario) between 3 and 500),
  aprobada   boolean not null default false,
  creada     timestamptz not null default now()
);
create table if not exists public.fotos (
  id          uuid primary key default gen_random_uuid(),
  usuario_id  uuid references public.perfiles(id) on delete set null default auth.uid(),
  nombre      text not null check (char_length(nombre) between 2 and 40),
  titulo      text not null check (char_length(titulo) between 3 and 80),
  descripcion text check (char_length(descripcion) <= 300),
  categoria   text not null default 'Nuestra comunidad',
  archivo     text not null check (archivo ~ '^[0-9a-f-]{36}\.(jpg|png|webp)$'),
  aprobada    boolean not null default false,
  creada      timestamptz not null default now()
);
-- Si ya tenías la versión 5, esto agrega la columna nueva sin borrar nada:
alter table public.resenas add column if not exists usuario_id uuid references public.perfiles(id) on delete set null default auth.uid();
alter table public.fotos   add column if not exists usuario_id uuid references public.perfiles(id) on delete set null default auth.uid();

create table if not exists public.calificaciones (
  id         bigint generated always as identity primary key,
  usuario_id uuid not null references public.perfiles(id) on delete cascade default auth.uid(),
  taller     int  not null check (taller between 0 and 30),
  correctas  int  not null check (correctas >= 0),
  total      int  not null check (total between 1 and 100),
  puntaje    int  not null check (puntaje between 0 and 100),
  creada     timestamptz not null default now()
);
create index if not exists calif_usuario_idx on public.calificaciones (usuario_id, taller);

create table if not exists public.visitas (
  id        bigint generated always as identity primary key,
  visitante uuid not null,
  creada    timestamptz not null default now()
);
create index if not exists visitas_creada_idx on public.visitas (creada);

create table if not exists public.ajustes (
  clave text primary key,
  valor int not null check (valor >= 0)
);
insert into public.ajustes (clave, valor) values
  ('meta_ingresos', 100), ('meta_personas', 50), ('meta_resenas', 20), ('meta_fotos', 20)
on conflict (clave) do nothing;

-- El nombre que se muestra siempre sale del perfil (nadie puede hacerse pasar por otra persona)
create or replace function public.poner_nombre()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.usuario_id := auth.uid();
  select nombre into new.nombre from perfiles where id = auth.uid();
  new.aprobada := false;
  return new;
end $$;
drop trigger if exists poner_nombre_resenas on public.resenas;
create trigger poner_nombre_resenas before insert on public.resenas
  for each row execute function public.poner_nombre();
drop trigger if exists poner_nombre_fotos on public.fotos;
create trigger poner_nombre_fotos before insert on public.fotos
  for each row execute function public.poner_nombre();

-- 3) SEGURIDAD (RLS) -----------------------------------------------------------
alter table public.perfiles       enable row level security;
alter table public.resenas        enable row level security;
alter table public.fotos          enable row level security;
alter table public.calificaciones enable row level security;
alter table public.visitas        enable row level security;
alter table public.ajustes        enable row level security;

revoke all on public.perfiles, public.resenas, public.fotos, public.calificaciones,
              public.visitas, public.ajustes from anon, authenticated;

grant select on public.resenas, public.fotos, public.ajustes to anon;
grant insert on public.visitas to anon;
grant select, insert, update, delete on public.resenas, public.fotos to authenticated;
grant select, insert on public.calificaciones to authenticated;
grant select on public.perfiles, public.visitas, public.ajustes to authenticated;
grant update (rol) on public.perfiles to authenticated;
grant insert on public.visitas to authenticated;
grant insert, update on public.ajustes to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- Limpia políticas viejas de la versión 5 (daban permisos a cualquiera con sesión)
drop policy if exists "publico ve resenas aprobadas" on public.resenas;
drop policy if exists "publico envia resena" on public.resenas;
drop policy if exists "admin gestiona resenas" on public.resenas;
drop policy if exists "publico ve fotos aprobadas" on public.fotos;
drop policy if exists "publico envia foto" on public.fotos;
drop policy if exists "admin gestiona fotos" on public.fotos;
drop policy if exists "publico registra visita" on public.visitas;
drop policy if exists "admin lee visitas" on public.visitas;
drop policy if exists "publico lee ajustes" on public.ajustes;
drop policy if exists "admin edita ajustes" on public.ajustes;

-- Perfiles: cada quien ve el suyo; el equipo ve todos; solo admin cambia roles
drop policy if exists "perfil propio o equipo" on public.perfiles;
create policy "perfil propio o equipo" on public.perfiles
  for select to authenticated using (id = auth.uid() or public.es_staff());
drop policy if exists "admin cambia roles" on public.perfiles;
create policy "admin cambia roles" on public.perfiles
  for update to authenticated using (public.es_admin()) with check (public.es_admin());

-- Reseñas
drop policy if exists "r anon ve aprobadas" on public.resenas;
create policy "r anon ve aprobadas" on public.resenas
  for select to anon using (aprobada = true);
drop policy if exists "r usuario ve" on public.resenas;
create policy "r usuario ve" on public.resenas
  for select to authenticated using (aprobada or usuario_id = auth.uid() or public.es_staff());
drop policy if exists "r usuario envia" on public.resenas;
create policy "r usuario envia" on public.resenas
  for insert to authenticated with check (aprobada = false);
drop policy if exists "r equipo edita" on public.resenas;
create policy "r equipo edita" on public.resenas
  for update to authenticated using (public.es_staff()) with check (public.es_admin() or aprobada);  -- el sub_admin solo puede APROBAR
drop policy if exists "r equipo borra" on public.resenas;
create policy "r equipo borra" on public.resenas
  for delete to authenticated using (public.es_admin());  -- solo el administrador máster borra

-- Fotos
drop policy if exists "f anon ve aprobadas" on public.fotos;
create policy "f anon ve aprobadas" on public.fotos
  for select to anon using (aprobada = true);
drop policy if exists "f usuario ve" on public.fotos;
create policy "f usuario ve" on public.fotos
  for select to authenticated using (aprobada or usuario_id = auth.uid() or public.es_staff());
drop policy if exists "f usuario envia" on public.fotos;
create policy "f usuario envia" on public.fotos
  for insert to authenticated with check (aprobada = false);
drop policy if exists "f equipo edita" on public.fotos;
create policy "f equipo edita" on public.fotos
  for update to authenticated using (public.es_staff()) with check (public.es_admin() or aprobada);  -- el sub_admin solo puede APROBAR
drop policy if exists "f equipo borra" on public.fotos;
create policy "f equipo borra" on public.fotos
  for delete to authenticated using (public.es_admin());  -- solo el administrador máster borra

-- Calificaciones: cada cuenta ve y guarda las suyas; el equipo ve todas
drop policy if exists "c propias o equipo" on public.calificaciones;
create policy "c propias o equipo" on public.calificaciones
  for select to authenticated using (usuario_id = auth.uid() or public.es_staff());
drop policy if exists "c guarda propias" on public.calificaciones;
create policy "c guarda propias" on public.calificaciones
  for insert to authenticated with check (usuario_id = auth.uid());

-- Visitas: cualquiera registra; solo el equipo lee
drop policy if exists "v registra" on public.visitas;
create policy "v registra" on public.visitas
  for insert to anon, authenticated with check (true);
drop policy if exists "v equipo lee" on public.visitas;
create policy "v equipo lee" on public.visitas
  for select to authenticated using (public.es_staff());

-- Metas: todos leen; solo admin cambia
drop policy if exists "a todos leen" on public.ajustes;
create policy "a todos leen" on public.ajustes
  for select to anon, authenticated using (true);
drop policy if exists "a admin escribe" on public.ajustes;
create policy "a admin escribe" on public.ajustes
  for insert to authenticated with check (public.es_admin());
drop policy if exists "a admin actualiza" on public.ajustes;
create policy "a admin actualiza" on public.ajustes
  for update to authenticated using (public.es_admin()) with check (public.es_admin());

-- 4) FUNCIONES ------------------------------------------------------------------
-- Resumen público (solo números, nunca datos de personas)
create or replace function public.resumen()
returns json language sql security definer set search_path = public as $$
  select json_build_object(
    'ingresos', (select count(*) from visitas),
    'personas', (select count(distinct visitante) from visitas),
    'cuentas',  (select count(*) from perfiles),
    'resenas',  (select count(*) from resenas where aprobada),
    'fotos',    (select count(*) from fotos where aprobada),
    'promedio', (select coalesce(round(avg(estrellas)::numeric, 1), 0) from resenas where aprobada),
    'pendientes_resenas', (select count(*) from resenas where not aprobada),
    'pendientes_fotos',   (select count(*) from fotos where not aprobada),
    'metas', (select coalesce(json_object_agg(clave, valor), '{}'::json) from ajustes)
  );
$$;
revoke all on function public.resumen() from public;
grant execute on function public.resumen() to anon, authenticated;

-- Ingresos y personas por día (solo equipo)
create or replace function public.visitas_por_dia(dias int default 14)
returns table (dia date, ingresos bigint, personas bigint)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
begin
  if not public.es_staff() then raise exception 'Sin permiso'; end if;
  return query
  select d::date,
         count(v.id),
         count(distinct v.visitante)
  from generate_series(
         (now() at time zone 'America/Bogota')::date - (greatest(dias, 1) - 1),
         (now() at time zone 'America/Bogota')::date, '1 day') d
  left join visitas v on (v.creada at time zone 'America/Bogota')::date = d::date
  group by d order by d;
end $$;
revoke all on function public.visitas_por_dia(int) from public, anon;
grant execute on function public.visitas_por_dia(int) to authenticated;


-- Tabla de posiciones: solo cuentas con rol 'vecino' (no master_admin ni sub_admin) y solo con sesión iniciada.
-- Muestra el NOMBRE o apodo (nunca el usuario de entrada). Puntos = suma de la mejor nota de cada taller.
create or replace function public.ranking()
returns table (puesto bigint, nombre text, es_yo boolean, talleres int, promedio int, puntos int, notas jsonb)
language sql stable security definer set search_path = public as $$
  with mejor as (
    select usuario_id, taller, max(puntaje) as p from calificaciones group by usuario_id, taller
  ), agg as (
    select usuario_id, count(*)::int as talleres, sum(p)::int as puntos, round(avg(p))::int as promedio,
           jsonb_object_agg(taller::text, p) as notas
    from mejor group by usuario_id
  )
  select rank() over (order by a.puntos desc, a.talleres desc) as puesto,
         pf.nombre, (a.usuario_id = auth.uid()) as es_yo, a.talleres, a.promedio, a.puntos, a.notas
  from agg a join perfiles pf on pf.id = a.usuario_id
  where pf.rol = 'vecino'
  order by 1, pf.nombre
  limit 300;
$$;
revoke all on function public.ranking() from public, anon;
grant execute on function public.ranking() to authenticated;

-- 5) ALMACÉN DE FOTOS (Storage) ----------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 3145728, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set public = true, file_size_limit = 3145728,
      allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "publico sube foto" on storage.objects;
drop policy if exists "admin gestiona archivos" on storage.objects;
drop policy if exists "usuario sube foto" on storage.objects;
create policy "usuario sube foto" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'fotos' and name ~ '^[0-9a-f-]{36}\.(jpg|png|webp)$');
drop policy if exists "equipo gestiona archivos" on storage.objects;
drop policy if exists "equipo lee archivos" on storage.objects;
drop policy if exists "equipo edita archivos" on storage.objects;
drop policy if exists "master borra archivos" on storage.objects;
create policy "equipo lee archivos" on storage.objects
  for select to authenticated using (bucket_id = 'fotos' and public.es_staff());
create policy "equipo edita archivos" on storage.objects
  for update to authenticated using (bucket_id = 'fotos' and public.es_staff()) with check (bucket_id = 'fotos' and public.es_staff());
create policy "master borra archivos" on storage.objects
  for delete to authenticated using (bucket_id = 'fotos' and public.es_admin());

-- ============================================================
-- 5b) ACTIVIDAD: registro de lo que hace cada persona (solo lo ve el administrador máster)
--     Se llena sola con disparadores: nadie puede escribirla ni borrarla desde la página.
-- ============================================================
do $$ begin  -- si venías de una versión anterior, la tabla se renombra sin perder datos
  if to_regclass('public.actividad') is not null and to_regclass('public.activity_logs') is null then
    alter table public.actividad rename to activity_logs;
  end if;
end $$;
create table if not exists public.activity_logs (
  id         bigint generated always as identity primary key,
  usuario_id uuid references public.perfiles(id) on delete set null,
  tipo       text not null,   -- entrada · registro · taller · foto · resena · moderacion · rol
  detalle    text not null default '',
  creada     timestamptz not null default now()
);
create index if not exists activity_logs_creada_idx on public.activity_logs (creada desc);
alter table public.activity_logs enable row level security;
drop policy if exists "act solo master lee" on public.activity_logs;
create policy "act solo master lee" on public.activity_logs for select to authenticated using (public.es_admin());
revoke all on public.activity_logs from anon, authenticated;
grant select on public.activity_logs to authenticated;   -- solo lectura (y la política deja leer solo al master_admin)

create or replace function public.log_act(p_usuario uuid, p_tipo text, p_detalle text)
returns void language sql security definer set search_path = public as $$
  insert into activity_logs (usuario_id, tipo, detalle) values (p_usuario, p_tipo, left(coalesce(p_detalle, ''), 300));
$$;
revoke all on function public.log_act(uuid, text, text) from public, anon, authenticated;

create or replace function public.t_act_perfil() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    perform log_act(new.id, 'registro', 'Creó su cuenta (@' || new.usuario || ')');
  elsif new.rol is distinct from old.rol then
    perform log_act(auth.uid(), 'rol', 'Cambió el rol de @' || new.usuario || ': ' || old.rol || ' → ' || new.rol);
  end if;
  return new;
end $$;
drop trigger if exists act_perfil on public.perfiles;
create trigger act_perfil after insert or update on public.perfiles
  for each row execute function public.t_act_perfil();

create or replace function public.t_act_nota() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform log_act(new.usuario_id, 'taller', 'Taller ' || (new.taller + 1) || ': ' || new.puntaje || '%');
  return new;
end $$;
drop trigger if exists act_nota on public.calificaciones;
create trigger act_nota after insert on public.calificaciones
  for each row execute function public.t_act_nota();

create or replace function public.t_act_resena() returns trigger
language plpgsql security definer set search_path = public as $$
declare quien text;
begin
  if tg_op = 'INSERT' then
    perform log_act(new.usuario_id, 'resena', 'Escribió una reseña de ' || new.estrellas || ' estrellas');
  elsif tg_op = 'UPDATE' and new.aprobada is distinct from old.aprobada then
    select usuario into quien from perfiles where id = new.usuario_id;
    perform log_act(auth.uid(), 'moderacion', case when new.aprobada then 'Aprobó' else 'Ocultó' end || ' una reseña de @' || coalesce(quien, '?'));
  elsif tg_op = 'DELETE' then
    select usuario into quien from perfiles where id = old.usuario_id;
    perform log_act(auth.uid(), 'moderacion', 'Eliminó una reseña de @' || coalesce(quien, '?'));
    return old;
  end if;
  return new;
end $$;
drop trigger if exists act_resena on public.resenas;
create trigger act_resena after insert or update or delete on public.resenas
  for each row execute function public.t_act_resena();

create or replace function public.t_act_foto() returns trigger
language plpgsql security definer set search_path = public as $$
declare quien text;
begin
  if tg_op = 'INSERT' then
    perform log_act(new.usuario_id, 'foto', 'Subió la foto «' || new.titulo || '»');
  elsif tg_op = 'UPDATE' and new.aprobada is distinct from old.aprobada then
    select usuario into quien from perfiles where id = new.usuario_id;
    perform log_act(auth.uid(), 'moderacion', case when new.aprobada then 'Aprobó' else 'Ocultó' end || ' la foto «' || new.titulo || '» de @' || coalesce(quien, '?'));
  elsif tg_op = 'DELETE' then
    select usuario into quien from perfiles where id = old.usuario_id;
    perform log_act(auth.uid(), 'moderacion', 'Eliminó la foto «' || old.titulo || '» de @' || coalesce(quien, '?'));
    return old;
  end if;
  return new;
end $$;
drop trigger if exists act_foto on public.fotos;
create trigger act_foto after insert or update or delete on public.fotos
  for each row execute function public.t_act_foto();

-- La página la llama al iniciar sesión (como máximo una vez cada 10 minutos por persona)
create or replace function public.registrar_entrada() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return; end if;
  if not exists (select 1 from activity_logs where usuario_id = auth.uid() and tipo = 'entrada' and creada > now() - interval '10 minutes') then
    perform log_act(auth.uid(), 'entrada', 'Inició sesión');
  end if;
end $$;
revoke all on function public.registrar_entrada() from public, anon;
grant execute on function public.registrar_entrada() to authenticated;

-- ============================================================
-- 5c) SOLICITUDES: peticiones o reportes de los vecinos (basura, caños, jornadas…)
--     · El vecino crea las suyas y mientras estén «pendiente» puede editarlas o borrarlas.
--     · Master admin y sub admin las ven todas y cambian su estado.
--     · Las marcadas «reservada» solo las toca el master admin.
-- ============================================================
create table if not exists public.solicitudes (
  id         bigint generated always as identity primary key,
  usuario_id uuid not null default auth.uid() references public.perfiles(id) on delete cascade,
  titulo     text not null check (char_length(titulo) between 3 and 120),
  detalle    text not null default '' check (char_length(detalle) <= 1500),
  estado     text not null default 'pendiente' check (estado in ('pendiente','en_revision','resuelta','rechazada')),
  reservada  boolean not null default false,
  creada     timestamptz not null default now()
);
alter table public.solicitudes enable row level security;
drop policy if exists "sol vecino lee las suyas" on public.solicitudes;
create policy "sol vecino lee las suyas" on public.solicitudes for select to authenticated
  using (usuario_id = auth.uid() or public.es_staff());
drop policy if exists "sol vecino crea" on public.solicitudes;
create policy "sol vecino crea" on public.solicitudes for insert to authenticated
  with check (usuario_id = auth.uid() and estado = 'pendiente' and reservada = false);
drop policy if exists "sol vecino edita las suyas" on public.solicitudes;
create policy "sol vecino edita las suyas" on public.solicitudes for update to authenticated
  using (usuario_id = auth.uid() and estado = 'pendiente' and not reservada)
  with check (usuario_id = auth.uid() and estado = 'pendiente' and not reservada);
drop policy if exists "sol vecino borra las suyas" on public.solicitudes;
create policy "sol vecino borra las suyas" on public.solicitudes for delete to authenticated
  using (usuario_id = auth.uid() and estado = 'pendiente' and not reservada);
drop policy if exists "sol staff gestiona" on public.solicitudes;
create policy "sol staff gestiona" on public.solicitudes for update to authenticated
  using (public.es_admin() or (public.es_staff() and not reservada))
  with check (public.es_admin() or (public.es_staff() and not reservada));
drop policy if exists "sol master borra" on public.solicitudes;
create policy "sol master borra" on public.solicitudes for delete to authenticated using (public.es_admin());
-- el vecino no puede cambiar el estado ni la marca «reservada» de lo que ya envió (solo título y detalle)
revoke all on public.solicitudes from anon, authenticated;
grant select, insert, delete on public.solicitudes to authenticated;
grant update (titulo, detalle, estado) on public.solicitudes to authenticated;
-- (el sub admin cambia el estado; la marca «reservada» solo se cambia desde el SQL Editor o por el master)
create or replace function public.t_sol_log() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then perform log_act(new.usuario_id, 'solicitud', 'Envió una solicitud: ' || left(new.titulo, 80));
  elsif new.estado is distinct from old.estado then
    perform log_act(auth.uid(), 'moderacion', 'Cambió una solicitud a «' || new.estado || '»: ' || left(new.titulo, 60));
  end if;
  return new;
end $$;
drop trigger if exists act_solicitud on public.solicitudes;
create trigger act_solicitud after insert or update on public.solicitudes
  for each row execute function public.t_sol_log();

-- ============================================================
-- 5d) MIGRACIÓN de roles de versiones anteriores (usuario→vecino, subadmin→sub_admin, admin→master_admin)
--     Es seguro repetirla: si ya están actualizados no cambia nada.
-- ============================================================
alter table public.perfiles drop constraint if exists perfiles_rol_check;
update public.perfiles set rol = 'vecino'       where rol = 'usuario';
update public.perfiles set rol = 'sub_admin'    where rol = 'subadmin';
update public.perfiles set rol = 'master_admin' where rol = 'admin';
alter table public.perfiles add constraint perfiles_rol_check check (rol in ('vecino','sub_admin','master_admin'));
alter table public.perfiles alter column rol set default 'vecino';

-- ============================================================
-- 5e) ELIMINAR CUENTAS (solo master_admin)
--     · borrar_usuario(id)          → borra UNA cuenta (contraseña, perfil, calificaciones, reseñas y fotos).
--     · limpiar_cuentas_vecinos()   → borra TODAS las cuentas de vecinos (para limpiar las pruebas).
--     Las cuentas master_admin y sub_admin nunca se borran con la limpieza.
--     El sub_admin y los vecinos reciben un error si lo intentan.
-- ============================================================
-- Función interna (sin chequeo de rol): nadie puede llamarla desde la página, solo el SQL Editor.
create or replace function public._borrar_vecinos(p_visitas boolean, p_actividad boolean)
returns integer language plpgsql security definer set search_path = public, auth as $$
declare ids uuid[];
begin
  select coalesce(array_agg(id), '{}') into ids from perfiles where rol = 'vecino';
  delete from resenas where usuario_id is null or usuario_id = any(ids);
  delete from fotos   where usuario_id is null or usuario_id = any(ids);
  delete from auth.users where id = any(ids);   -- borra también el perfil y las calificaciones
  if p_visitas   then delete from visitas       where true; end if;
  if p_actividad then delete from activity_logs where true; end if;
  return coalesce(array_length(ids, 1), 0);
end $$;
revoke all on function public._borrar_vecinos(boolean, boolean) from public, anon, authenticated;

create or replace function public.limpiar_cuentas_vecinos(p_visitas boolean default false, p_actividad boolean default false)
returns integer language plpgsql security definer set search_path = public, auth as $$
declare n integer;
begin
  if not public.es_admin() then
    raise exception 'Solo el administrador máster puede limpiar las cuentas.' using errcode = '42501';
  end if;
  n := public._borrar_vecinos(p_visitas, p_actividad);
  perform log_act(auth.uid(), 'moderacion', 'Limpió ' || n || ' cuentas de vecinos (pruebas)');
  return n;
end $$;
revoke all on function public.limpiar_cuentas_vecinos(boolean, boolean) from public, anon;
grant execute on function public.limpiar_cuentas_vecinos(boolean, boolean) to authenticated;

create or replace function public.borrar_usuario(p_id uuid)
returns text language plpgsql security definer set search_path = public, auth as $$
declare v perfiles%rowtype;
begin
  if not public.es_admin() then
    raise exception 'Solo el administrador máster puede eliminar cuentas.' using errcode = '42501';
  end if;
  select * into v from perfiles where id = p_id;
  if not found then raise exception 'Esa cuenta no existe.'; end if;
  if p_id = auth.uid() then raise exception 'No puedes eliminar tu propia cuenta.'; end if;
  if v.rol = 'master_admin' then raise exception 'No se puede eliminar a otro administrador máster.'; end if;
  perform log_act(auth.uid(), 'moderacion', 'Eliminó la cuenta de @' || v.usuario);
  delete from resenas where usuario_id = p_id;
  delete from fotos   where usuario_id = p_id;
  delete from auth.users where id = p_id;
  return v.usuario;
end $$;
revoke all on function public.borrar_usuario(uuid) from public, anon;
grant execute on function public.borrar_usuario(uuid) to authenticated;

-- ============================================================
-- 6) CUENTAS DEL EQUIPO (se hace UNA vez, después de que cada quien cree su cuenta en la página)
--    Las cuentas del equipo NO se pueden crear desde la página (por seguridad): primero se crea
--    una cuenta normal con «Crear cuenta» y luego se le sube el rango con estas líneas.
--
--    ADMINISTRADOR MÁSTER (Jesús: todos los permisos):
--      update public.perfiles set rol = 'master_admin' where usuario = 'jesus';
--
--    ADMINISTRADOR (Duván: aprueba y consulta; no borra, no cambia roles ni metas, no ve la actividad):
--      update public.perfiles set rol = 'sub_admin' where usuario = 'duvan';
--
--    (Cambia 'jesus' y 'duvan' si usaron otros nombres de usuario.)
--    Después, el máster puede cambiar roles desde la página: Panel → Usuarios.
--    Quien cambie de rol debe cerrar sesión y volver a entrar.
-- ============================================================

-- ============================================================
-- LISTO · mensaje de confirmación (aparece en la pestaña Results)
-- ============================================================
select '✅ Ecoacción San Roque: base de datos lista' as estado,
       (select count(*) from information_schema.tables where table_schema = 'public'
          and table_name in ('perfiles','resenas','fotos','calificaciones','visitas','ajustes','activity_logs','solicitudes')) || ' de 8 tablas creadas' as tablas,
       (select count(*) from pg_policies where schemaname in ('public','storage')) || ' políticas de seguridad (RLS) activas' as seguridad,
       (select count(*) from storage.buckets where id = 'fotos') || ' bucket «fotos» listo' as almacenamiento,
       (select count(*) from public.perfiles where rol = 'master_admin') || ' master_admin / ' ||
       (select count(*) from public.perfiles where rol = 'sub_admin') || ' sub_admin registrados' as equipo;
