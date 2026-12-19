# Guía: poner a funcionar cuentas, calificaciones y fotos (Supabase)

Tiempo: unos 15 minutos. Todo es gratis. **Hazlo antes del lunes** para probar con calma.

## 1. Crear el proyecto
1. Entra a https://supabase.com e inicia sesión (puedes usar tu cuenta de GitHub).
2. **New project** → nombre `ecoaccion-san-roque` → inventa una contraseña de base de datos (guárdala) → región más cercana (por ejemplo *East US*) → **Create**.
3. Espera 1 o 2 minutos a que termine.

## 2. Crear las tablas y la seguridad
1. Menú izquierdo → **SQL Editor** → **New query**.
2. Abre el archivo `sql/supabase-setup.sql`, copia TODO, pégalo y pulsa **Run**.
3. Debe decir *Success*. Si lo ejecutas dos veces no pasa nada (es seguro repetirlo: así se actualizan funciones nuevas como el **ranking**).
4. Comprobación rápida: **Table Editor** → deben aparecer las tablas `perfiles`, `calificaciones`, `resenas`, `fotos`, `visitas` y `ajustes`. En **Database → Functions** deben aparecer `ranking`, `resumen` y `visitas_por_dia`.

## 3. Configurar las cuentas (muy importante)
Menú izquierdo → **Authentication**:
1. **Sign In / Providers → Email**: deja el proveedor *Email* activado y **apaga «Confirm email»** (así nadie necesita correo). Guarda.
2. En esa misma pantalla, que *Allow new users to sign up* esté activado.
3. **Rate Limits** (o *Authentication → Rate Limits*): sube el límite de **sign-ups y sign-ins** (por defecto es unos 30 por 5 minutos *por conexión de internet*). **En la ceremonia todos usarán el mismo WiFi**, así que ponlo en 300 o más. Si no lo subes, después de unas 30 cuentas nuevas el sistema dirá «Demasiados intentos».
4. Opcional: **Password strength** mínimo 8 caracteres.

## 4. Conectar la página
1. **Project Settings → API** (o *Connect*): copia la **Project URL** y la clave **publishable** (empieza por `sb_publishable_…`) o la **anon**.
2. Abre `js/config.js` y pégalas:
   ```js
   window.ECO_CFG = {
     url: "https://TUPROYECTO.supabase.co",
     key: "sb_publishable_XXXXXXXX",
   };
   ```
3. ⚠️ **Nunca** pegues la clave `secret` ni `service_role`.
4. Sube los cambios a GitHub y espera 1 o 2 minutos.

## 5. Crear tu usuario de administrador máster y el de Duván

### Los dos rangos
| | **Administrador máster** (`master_admin` · Jesús, líder) | **Administrador** (`sub_admin` · Duván) |
|---|---|---|
| Aprobar fotos y reseñas | ✅ | ✅ |
| Rechazar, ocultar o borrar fotos y reseñas | ✅ | ❌ (lo hace el máster) |
| Ver calificaciones de todas las cuentas | ✅ | ✅ |
| Ver visitas | ✅ | ✅ (solo lectura) |
| Cambiar metas | ✅ | ❌ |
| Ver y cambiar los roles de las personas (**Usuarios**) | ✅ | ❌ |
| **Eliminar cuentas** (una por una o todas las de prueba) | ✅ | ❌ |
| Ver **toda la actividad** de las personas (entradas, cuentas nuevas, talleres, fotos, reseñas, moderación) | ✅ | ❌ |

Estos límites los pone la base de datos (no solo la página): aunque alguien cambie el código en su navegador, Supabase no le deja hacerlo.

### Camino rápido (recomendado): un solo archivo
`supabase-setup2.txt` (te lo entrega Claude aparte; **tiene contraseñas, no lo subas a GitHub**) hace todo de una vez:
1. crea las tablas, la seguridad y el almacenamiento;
2. **crea las cuentas de Jesús (`master_admin`) y Duván (`sub_admin`)** con su usuario y contraseña, ya con su rango;
3. **elimina una sola vez las cuentas de prueba anteriores** (vecinos con sus reseñas y fotos). Si lo vuelves a pegar después, ya no borra nada.
Pégalo en **SQL Editor → Run**. Debe salir «✅ base de datos lista» y la lista `duvan = sub_admin · jesus = master_admin`.
Luego entra a la página → **Entrar → Administrador** con tu usuario y contraseña, y cámbiala en **Mi cuenta → Cambiar mi contraseña**.

### Eliminar cuentas (solo el máster)
- **Una cuenta:** Panel → **Usuarios** → botón **🗑 Eliminar** en su fila. Se borran su contraseña, perfil, calificaciones, reseñas y fotos.
- **Todas las de prueba:** Panel → Usuarios → **«Limpiar cuentas de vecinos…»**. Pide escribir BORRAR. Puedes marcar que también reinicie las visitas y la actividad. **No toca** a los administradores.
- No puedes eliminarte a ti mismo ni a otro máster. El administrador (Duván) no ve estos botones, y la base de datos también lo rechaza.
- Si borraste una cuenta, esa persona puede volver a crear otra con el mismo usuario.

### Paso a paso (se hace una sola vez)
Las cuentas del equipo **no se pueden crear desde la página** (así nadie puede darse permisos solo). Se crean normales y luego se les sube el rango:
0. **Antes:** Authentication → Sign In / Providers → Email → apaga **«Confirm email»** y guarda (así nadie necesita correo).
1. **Crea tu cuenta normal desde la página** (no con «Add user» del panel de Supabase: esa vía no guarda el nombre de usuario y la cuenta no se crea bien): **Entrar → Crear cuenta** → usuario `jesus` (o el que quieras), tu nombre y una contraseña de 8 o más caracteres. Duván hace lo mismo con `duvan`.
2. En Supabase → **SQL Editor → New query**, pega y pulsa **Run** (cambia los usuarios si usaron otros):
   ```sql
   update public.perfiles set rol = 'master_admin' where usuario = 'jesus';  -- administrador máster
   update public.perfiles set rol = 'sub_admin'    where usuario = 'duvan';  -- administrador
   ```
   (Alternativa sin código: **Table Editor → perfiles** → doble clic en la columna `rol` de cada persona y escribe `master_admin` o `sub_admin`.)
3. **Cierra sesión y vuelve a entrar** (el rango se lee al iniciar sesión). Comprueba con `select usuario, rol from public.perfiles;`.
4. Para entrar al panel: **Entrar → elige «🛡️ Administrador»** → tu usuario y contraseña → **Entrar como administrador**.
   - Si eliges «👤 Usuario», entras como una persona normal (sirve para probar cómo lo ven los demás). En **Mi cuenta** hay un botón para cambiar de modo sin volver a escribir la contraseña.
   - Si una cuenta normal intenta entrar como administrador, la página la rechaza.
5. Más adelante puedes subir o bajar rangos desde la página: **Panel → Usuarios** (solo el máster).

> Las cuentas del equipo hacen talleres pero **no salen en el ranking** (el ranking es solo para usuarios).

### Los tres roles en la base de datos
| Rol (`perfiles.rol`) | Quién | Qué puede |
|---|---|---|
| `vecino` | cualquiera que cree cuenta (nace así, siempre) | su perfil, sus reseñas, fotos y solicitudes (editar o borrar solo las suyas) |
| `sub_admin` | Duván | aprobar reseñas y fotos, ver todo y cambiar el estado de las solicitudes; **no** borra, no cambia roles ni metas, no ve la actividad y no toca solicitudes marcadas `reservada` |
| `master_admin` | Jesús | todo, incluida la tabla `activity_logs` y los roles |

Tablas: `perfiles`, `resenas`, `fotos`, `solicitudes`, `calificaciones`, `visitas`, `ajustes`, `activity_logs` + el bucket `fotos` de Storage. Las **solicitudes** ya existen en la base de datos con sus permisos, pero la página todavía no tiene una pantalla para enviarlas.

### La pestaña Actividad (solo el máster)
Muestra lo más reciente primero: quién entró, quién creó cuenta, qué talleres hicieron y con qué nota, qué fotos y reseñas subieron y qué aprobó o eliminó el equipo. Se llena sola con disparadores de la base de datos (nadie puede editarla ni borrarla desde la página). Tiene filtros por tipo y contadores del día.
Para que funcione, **vuelve a ejecutar `sql/supabase-setup.sql`** (es seguro repetirlo; si venías de la versión anterior, cambia solo los roles viejos a los nuevos sin perder datos).

## 6. Cómo funciona para la gente
- **Entrar:** la pantalla pregunta si entras como **Usuario** o como **Administrador**.
- **Crear cuenta:** usuario + contraseña propios (hay un botón que los genera al azar). No se pide correo, teléfono ni Google.
- **Hacer microtalleres (son 20):** requiere cuenta. Cada resultado queda guardado y se ve en **Mi cuenta → Mis calificaciones**.
- **Ranking (`#ranking`):** tabla con el puesto de todos los participantes. **Puntos = suma de la mejor nota de cada taller.** Se muestra el puesto de la persona (resaltado), el promedio, cuántos talleres hizo y la nota de cada taller (T1…T20). Solo cuentan las cuentas de usuario (master_admin y sub_admin no entran al ranking). Se actualiza cada vez que se abre la página.
- **Subir fotos y reseñas:** requiere cuenta. Quedan *pendientes* hasta que master_admin o sub_admin las aprueben.
- **Si alguien olvida su contraseña:** no hay recuperación por correo (para no pedir datos). Crea otra cuenta, o borra la anterior en Supabase → Authentication → Users.

## 7. Avisos cuando suben una foto
**A) Dentro de la página (ya funciona):** si estás logueado como master_admin o sub_admin y la página está abierta, cada 25 segundos se revisa. Sale una campanita 🔔 con el número en la cabecera, un aviso en pantalla y el número en la pestaña del navegador. En **Panel → Pendientes** puedes pulsar *Activar avisos en este dispositivo*.

**B) Aviso al celular aunque la página esté cerrada (Telegram, opcional):**
1. En Telegram busca **@BotFather** → escribe `/newbot` → ponle nombre → te da un **token** (cópialo).
2. Busca tu bot nuevo y escríbele `/start`.
3. En el navegador abre `https://api.telegram.org/botTU_TOKEN/getUpdates` → busca `"chat":{"id":123456789` → ese número es tu **chat_id**. (Duván hace lo mismo con su celular.)
4. SQL Editor → ejecuta `sql/avisos-telegram.sql`, y luego (con tus datos):
   ```sql
   insert into public.secretos (clave, valor) values
     ('telegram_token', 'TU_TOKEN'),
     ('telegram_chats', 'TU_CHAT_ID,CHAT_ID_DE_DUVAN')
   on conflict (clave) do update set valor = excluded.valor;
   ```
5. Prueba subiendo una foto con otra cuenta: debe llegarte un mensaje.

## 8. Cómo conectar y consumir cada API (para explicarlo y para ampliarlo)

La página es estática: no tiene servidor propio. Todo lo «dinámico» sale de **APIs** a las que el navegador llama con `fetch()`. Hay tres familias:

| API | Para qué se usa | Archivo | ¿Necesita clave? |
|---|---|---|---|
| **Supabase Auth** | crear cuenta / iniciar sesión | `js/nube.js` | clave pública (publishable) |
| **Supabase REST (PostgREST)** | leer y guardar notas, fotos, reseñas, usuarios | `js/nube.js` | clave pública + sesión del usuario |
| **Supabase RPC** | ranking, resumen de impacto, visitas por día | `js/nube.js` | clave pública + sesión |
| **Supabase Storage** | guardar las fotos que suben | `js/nube.js` | clave pública + sesión |
| **Open-Meteo** | clima y calidad del aire de Sahagún | `js/planeta-hoy.js` | **no** (gratis, sin registro) |
| **YouTube** | tutoriales (enlaces de búsqueda o video incrustado) | `js/casa-vista.js` | **no** |

### 8.1 Regla de oro de seguridad
En el navegador cualquiera puede ver el código. Por eso:
- ✅ Se puede poner: **Project URL** y clave **publishable/anon**. Están hechas para ser públicas: la protección real está en las reglas RLS del SQL.
- ❌ Nunca pongas `secret`, `service_role`, tokens de Telegram ni contraseñas en archivos `.js`. Esos van solo dentro de Supabase (tabla `secretos`).

### 8.2 Supabase: las dos cabeceras
Todas las llamadas a Supabase llevan:
```
apikey: <tu clave publishable>          ← siempre
Authorization: Bearer <JWT del usuario> ← solo si la persona inició sesión
Content-Type: application/json
```
El **JWT** es el «carnet» que Supabase entrega al iniciar sesión (dura 1 hora; la página lo renueva sola con el `refresh_token`). Las reglas RLS miran ese carnet para decidir qué puede ver cada quien. Con la clave nueva `sb_publishable_…`, **no** se manda en `Authorization`, solo en `apikey`.

### 8.3 Auth: crear cuenta y entrar
Como no se pide correo real, la página convierte el usuario en un correo interno (`eco.<usuario>@gmail.com`; el dominio se cambia con `dominio` en `config.js` si Supabase lo rechazara).
```js
// Crear cuenta
const r = await fetch(URL + "/auth/v1/signup", {
  method: "POST",
  headers: { apikey: KEY, "Content-Type": "application/json" },
  body: JSON.stringify({
    email: "eco.ana_v@gmail.com", password: "clave12345",
    data: { usuario: "ana_v", nombre: "Ana V" }      // se guarda en el perfil
  })
});
const sesion = await r.json();   // trae access_token (JWT), refresh_token y user.id

// Entrar
await fetch(URL + "/auth/v1/token?grant_type=password", { /* mismo formato */ });

// Renovar el JWT cuando vence
await fetch(URL + "/auth/v1/token?grant_type=refresh_token", { /* body: { refresh_token } */ });
```
Un disparador en la base de datos (`nuevo_perfil`) crea la fila en `perfiles` con rol `usuario`. **Nadie puede ascenderse a sí mismo**: el rol solo lo cambia un admin.

### 8.4 REST: leer y guardar datos de una tabla
La dirección es siempre `URL/rest/v1/<tabla>` y los filtros van en la dirección:
```js
// Leer: las 100 reseñas aprobadas, de la más nueva a la más vieja
GET  /rest/v1/resenas?select=id,nombre,estrellas,comentario&aprobada=eq.true&order=creada.desc&limit=100

// Guardar la nota de un taller (el usuario sale del JWT, no se manda)
POST /rest/v1/calificaciones      body: {"taller":6,"correctas":4,"total":5,"puntaje":80}
                                  header extra: Prefer: return=minimal

// Cambiar el rol (solo admin)
PATCH /rest/v1/perfiles?id=eq.<uuid>   body: {"rol":"sub_admin"}

// Borrar (solo staff)
DELETE /rest/v1/fotos?id=eq.<uuid>
```
Filtros útiles: `eq.` (igual), `gt.`/`lt.` (mayor/menor), `order=campo.desc`, `limit=`, y se pueden **unir tablas**: `calificaciones?select=puntaje,perfiles(usuario,nombre)`.

### 8.5 RPC: funciones del SQL (ranking, resumen, visitas)
Son funciones que escribimos en `supabase-setup.sql`. Se llaman con POST:
```js
POST /rest/v1/rpc/ranking            body: {}          // tabla del ranking (solo con sesión)
POST /rest/v1/rpc/resumen            body: {}          // totales para «Nuestro impacto»
POST /rest/v1/rpc/visitas_por_dia    body: {"dias":14} // solo master_admin/sub_admin
POST /rest/v1/rpc/registrar_entrada  body: {}          // deja constancia de un inicio de sesión (Actividad)
GET  /rest/v1/activity_logs?select=*&order=creada.desc&limit=400   // solo el administrador máster
```
`ranking()` devuelve una fila por persona: `puesto, nombre, es_yo, talleres, promedio, puntos, notas` (las notas por taller). El front solo la pinta en la tabla (`R.ranking` en `js/cuenta.js`).

### 8.6 Storage: subir y mostrar fotos
```js
// Subir (la página redimensiona la foto antes)
POST /storage/v1/object/fotos/<codigo-unico>.jpg
     headers: apikey, Authorization: Bearer <JWT>, Content-Type: image/jpeg   body: <la imagen>

// Mostrar (el bucket es público para lectura)
<img src="URL/storage/v1/object/public/fotos/<codigo-unico>.jpg">
```
Después se guarda una fila en la tabla `fotos` (`aprobada = false`). Solo cuando master_admin o sub_admin la aprueban aparece en la galería.

### 8.7 Open-Meteo: clima y calidad del aire (sin clave)
Dos llamadas GET, con latitud y longitud de Sahagún (8.94, -75.45). Permiten CORS, así que funcionan directo desde GitHub Pages:
```js
const q = "latitude=8.94&longitude=-75.45&timezone=America%2FBogota";

// Clima
fetch("https://api.open-meteo.com/v1/forecast?" + q +
  "&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,wind_speed_10m,uv_index")

// Calidad del aire
fetch("https://air-quality-api.open-meteo.com/v1/air-quality?" + q +
  "&current=us_aqi,pm2_5,pm10")
```
Respuesta (ejemplo): `{"current":{"temperature_2m":31.2,"us_aqi":42,"pm2_5":9.1,…}}`. La tarjeta traduce `us_aqi` en categorías (Buena, Moderada…) y el UV en nivel de riesgo.
- Si no hay internet o la API falla, la tarjeta muestra un mensaje y un botón **Reintentar** (no se rompe la página).
- Open-Meteo es gratis para uso no comercial; **hay que citarla** (ya aparece el enlace en la tarjeta).
- Son **datos de modelos** para la zona, no una estación física en San Roque; la página lo dice.
- Para probarla: abre en el navegador la dirección del clima y debes ver un JSON.

### 8.8 YouTube
- **Botón ▶ YouTube** de cada tutorial: abre `https://www.youtube.com/results?search_query=<texto>`. Siempre funciona y no depende de que un video siga existiendo.
- **Video incrustado (opcional):** si encuentras un video que te guste, copia su identificador (lo que va después de `v=`) y ponlo como **octavo valor** del tutorial en `js/datos/casa.js`; la página lo muestra con `youtube-nocookie.com/embed/<ID>`.

### 8.9 Cómo agregar una API nueva (plantilla)
1. Busca la documentación y **prueba la dirección en el navegador** (o con `curl`) hasta ver el JSON.
2. Verifica que no pida clave secreta. Si la pide, **no se puede llamar desde la página**: habría que usar una función de servidor (Supabase Edge Function).
3. Copia este patrón (es el mismo de `planetaVivo()` en `js/planeta-hoy.js`):
   ```js
   async function miApi() {
     const caja = document.getElementById("mi-caja");
     try {
       const r = await fetch("https://…");
       if (!r.ok) throw new Error(r.status);
       const d = await r.json();
       caja.innerHTML = `<div class="card">${esc(String(d.campo))}</div>`;
     } catch (e) {
       caja.innerHTML = `<div class="card">No pudimos cargar los datos. <button class="btn o" onclick="miApi()">Reintentar</button></div>`;
     }
   }
   RH.planeta = miApi;   // se ejecuta al abrir esa pantalla
   ```
4. Muestra siempre **fuente y fecha**, y deja un mensaje de respaldo si falla.
5. Si algo no responde, abre el navegador → **F12 → Network** (Red): ahí ves cada llamada, su código (200 = bien, 401 = falta sesión, 403 = bloqueado por RLS, 404 = ruta mal escrita) y la respuesta.

### 8.10 Probar las APIs sin escribir código
Con `curl` en la terminal (cambia URL y KEY):
```bash
curl "$URL/rest/v1/resenas?select=*&limit=3" -H "apikey: $KEY"
curl -X POST "$URL/rest/v1/rpc/resumen" -H "apikey: $KEY" -H "Content-Type: application/json" -d '{}'
```
O en Supabase → **API Docs** (menú izquierdo): genera la documentación y los ejemplos de tus propias tablas.

## 9. Lista de verificación para el lunes
- [ ] Abrí el proyecto de Supabase hoy (los gratis se **pausan si pasa 1 semana sin uso**).
- [ ] Creé una cuenta de prueba, hice un microtaller y vi la nota en *Mi cuenta*.
- [ ] Con dos cuentas de prueba abrí **Ranking** y aparecieron las dos, con mi fila resaltada.
- [ ] Abrí **El planeta hoy** y la tarjeta mostró temperatura y calidad del aire (si dice «No pudimos cargar», revisé mi internet).
- [ ] Subí una foto con la cuenta de prueba y la aprobé desde el panel.
- [ ] Me llegó el aviso (campanita o Telegram).
- [ ] Entré como Duván (modo Administrador): veo Pendientes, Calificaciones y Visitas, y **no** veo Usuarios ni Actividad ni los botones de rechazar.
- [ ] Entré como Jesús (modo Administrador): veo las 5 pestañas, incluida **Actividad**.
- [ ] Probé que una cuenta normal no puede entrar como administrador.
- [ ] Borré las cuentas, fotos y reseñas de prueba (Supabase → Table Editor) o las dejé como ejemplo.
- [ ] Subí el rate limit de registros.
- [ ] Probé la página con los datos del celular, no solo con el WiFi de casa.

## Plan B para la ceremonia
- Entra con tu cuenta **antes** y deja la pestaña abierta: la sesión se mantiene.
- Ten abierto también el video de la presentación por si el internet falla.
- Sin conexión, la parte de tutoriales por material sigue funcionando; las cuentas, notas, ranking, fotos y el clima en vivo necesitan internet.
- Si el WiFi de la ceremonia se cae, usa los datos del celular como punto de acceso.
