-- ============================================================
-- AVISOS POR TELEGRAM (opcional) · te llega un mensaje al celular cuando
-- alguien sube una foto o una reseña por aprobar, aunque la página esté cerrada.
-- Ejecútalo DESPUÉS de sql/supabase-setup.sql. Pasos en GUIA-SUPABASE.md (sección 7).
-- ============================================================

create extension if not exists pg_net with schema extensions;

-- Aquí se guardan el token del bot y los chats a avisar. NADIE (ni la página) puede leerla.
create table if not exists public.secretos (clave text primary key, valor text not null);
alter table public.secretos enable row level security;
revoke all on public.secretos from anon, authenticated;

create or replace function public.avisar_telegram()
returns trigger language plpgsql security definer set search_path = public, extensions as $$
declare tok text; ids text; cid text; txt text;
begin
  select valor into tok from secretos where clave = 'telegram_token';
  select valor into ids from secretos where clave = 'telegram_chats';
  if tok is null or ids is null then return new; end if;
  if tg_table_name = 'fotos' then
    txt := '📷 Nueva foto por aprobar en ECOACCIÓN SAN ROQUE: «' || new.titulo || '» de ' || new.nombre;
  else
    txt := '⭐ Nueva reseña por aprobar en ECOACCIÓN SAN ROQUE, de ' || new.nombre;
  end if;
  begin
    foreach cid in array string_to_array(ids, ',') loop
      perform net.http_post(
        url := 'https://api.telegram.org/bot' || tok || '/sendMessage',
        body := jsonb_build_object('chat_id', trim(cid), 'text', txt),
        headers := '{"Content-Type": "application/json"}'::jsonb);
    end loop;
  exception when others then
    null;  -- si Telegram falla, la foto o reseña igual se guarda
  end;
  return new;
end $$;

drop trigger if exists avisar_foto on public.fotos;
create trigger avisar_foto after insert on public.fotos
  for each row execute function public.avisar_telegram();
drop trigger if exists avisar_resena on public.resenas;
create trigger avisar_resena after insert on public.resenas
  for each row execute function public.avisar_telegram();

-- Guarda tus datos (cambia los dos valores). Para Duván, agrega su chat_id separado por coma: '123456,789012'
-- insert into public.secretos (clave, valor) values
--   ('telegram_token', 'PEGA_AQUI_EL_TOKEN_DE_TU_BOT'),
--   ('telegram_chats', 'PEGA_AQUI_TU_CHAT_ID')
-- on conflict (clave) do update set valor = excluded.valor;
