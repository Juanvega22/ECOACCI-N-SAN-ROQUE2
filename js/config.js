/* ============================================================
CONFIGURACIÓN DE LA NUBE (Supabase) · ver GUIA-SUPABASE.md
   Pega aquí los dos datos de tu proyecto de Supabase
   (Project Settings → API): la "Project URL" y la clave PÚBLICA
   ("anon" o "publishable"). Esa clave es pública por diseño: la seguridad
   la da el archivo sql/supabase-setup.sql (RLS y roles).
   ¡NUNCA pegues aquí la clave "service_role" ni "secret"!
   Si lo dejas vacío, el sitio funciona en MODO DEMOSTRACIÓN
   (cuentas de ejemplo jesus/duvan con clave «demo»; los datos se guardan solo en el navegador).
   ============================================================ */

window.ECO_CFG = {
  url: "", // ejemplo: "https://abcdefghijk.supabase.co"
  key: "", // ejemplo: "sb_publishable_xxxxxxxx" o la clave anon que empieza por "eyJ..."
  // dominio: "gmail.com", // (avanzado) dominio interno para el "correo" de cada usuario; no se envía ningún correo
};
