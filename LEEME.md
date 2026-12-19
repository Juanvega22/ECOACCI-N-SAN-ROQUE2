# ECOACCIÓN SAN ROQUE · proyecto para Visual Studio Code

Sitio web estático (HTML + CSS + JavaScript), sin instalar nada más. Es la **versión 7 (18 dic 2026)**: la versión 4 separada en archivos ordenados y con reseñas, fotos de la comunidad, visitas reales y panel de administrador (ver `GUIA-SUPABASE.md`) para poder leerla, explicarla y programarla en video.

> **Programa que se usa:** *Visual Studio Code* (VS Code), gratis, en https://code.visualstudio.com
> No es lo mismo que "Visual Studio" (el morado, grande, para C# y .NET).

## Novedades de la versión 7
- **Cuentas propias** (`#cuenta`): usuario y contraseña de la plataforma, sin correo ni Google. Botón que genera usuario y contraseña al azar.
- **Microtalleres con cuenta:** la calificación se guarda y se ve en *Mi cuenta → Mis calificaciones*.
- **Fotos y reseñas solo con cuenta**, y se publican cuando alguien del equipo las aprueba.
- **Roles:** `master_admin` = administrador máster (Jesús, todos los permisos) y `sub_admin` = administrador (Duván, aprueba y consulta). Al entrar se elige **Usuario** o **Administrador**. Panel (`#admin`) con Pendientes, Calificaciones, Usuarios (con **eliminar cuentas** y limpieza de pruebas, solo máster), **Actividad** (todo lo que hacen las personas) y Visitas/metas. Campanita y aviso cuando hay algo por aprobar; aviso opcional por Telegram (`sql/avisos-telegram.sql`).
- **Cómo usar** (`#casa`): eliges un material (plástico, cartón, papel, vidrio, latas, ropa, restos de comida), ves un dato curioso y la lista de todo lo que puedes hacer con él: 53 tutoriales con paso a paso y botón de YouTube (`js/datos/casa.js`).
- **20 microtalleres** (`js/datos/talleres.js` y `talleres2.js`), con botones *Anterior / Siguiente* (el siguiente se habilita al terminar el taller), y **Ranking** (`#ranking`): tabla con el puesto, puntos y nota de cada taller de toda la comunidad.
- **El planeta hoy:** tarjeta en vivo de Sahagún (clima y calidad del aire) con Open-Meteo. Se quitó el mapa de regiones.
- **Una sola página con recorrido continuo** (`js/app.js` + `js/inicio-scroll.js`): pensado para celulares y personas mayores. Todas las partes van una tras otra, en el orden del menú: Inicio, Cómo usar, Reciclar, Microtalleres, Ranking, Galería, Reseñas, Impacto, Planeta y Acerca. Cada parte lleva su etiqueta «Parte N de 10», aparece con una animación suave al bajar y hay un botón ⬆ para volver arriba. El menú sigue disponible: al tocar una opción baja directo a esa parte. «Mi cuenta» y el Panel de administración son páginas aparte. Los datos de la nube (ranking, reseñas, fotos) se actualizan al llegar a cada parte.
- **Cómo usar** reúne **59 ideas** por material (plástico, cartón, papel, vidrio, metal, tela y restos de comida), cada una con dato curioso, paso a paso y videos. La antigua sección «Reutiliza» se unió aquí para no repetir ejemplos (`js/datos/casa.js`).
- **Planeta Tierra** en el inicio (`js/planeta-interactivo.js`, texturas NASA en `js/tierra-tex.js`): globo que gira de verdad con Sahagún marcado, se arrastra con el dedo o el mouse y cambia con la salud ambiental (verde y azul si vas bien; seco, turbio y con humo si no).
- **Cómo conectar y consumir las APIs:** sección 8 de `GUIA-SUPABASE.md`.
- Archivos nuevos: `js/cuenta.js`, `js/casa-vista.js`, `js/datos/casa.js`, `css/eco7.css`, `sql/avisos-telegram.sql`. Pasos de instalación: `GUIA-SUPABASE.md`.

## Cómo abrirlo
1. Instala VS Code.
2. Menú **Archivo → Abrir carpeta…** y elige esta carpeta (`ecoaccion-san-roque`).
3. Acepta instalar las extensiones recomendadas (**Live Server** y **Prettier**).
4. Clic derecho sobre `index.html` → **Open with Live Server**. Se abre en el navegador y se actualiza solo cada vez que guardas (Ctrl+S).
   (También sirve hacer doble clic sobre `index.html`.)

## Estructura
```
GUIA-SUPABASE.md        Paso a paso para conectar la base de datos
sql/supabase-setup.sql  Script que se pega en Supabase (tablas, seguridad, almacén de fotos)
index.html              Esqueleto: encabezado, menú, contenedor <main>, pie y carga de scripts
css/styles.css          Estilos (colores y variables en :root)
img/galeria/            Las 9 fotos reales del barrio y de las acciones
js/
  config.js             URL y clave pública de Supabase (vacío = modo demostración)
  nube.js               Conexión con Supabase (o con el navegador en modo demo)
  comunidad.js          Reseñas, fotos de la comunidad, Impacto real y panel #admin
  datos/                CONTENIDO (se edita sin tocar la lógica)
    reciclaje.js          colores de bolsas, categorías y "¿esto se recicla?"
    talleres.js / talleres2.js   20 microtalleres con sus preguntas
    galeria.js            lista de fotos (título, descripción, categoría, ruta)
  core.js               Utilidades, guardado en localStorage y menú
  planeta-interactivo.js  Salud ambiental y dibujo del planeta (SVG)
  vistas.js             Cada pantalla es una función dentro de R
  galeria.js            Galería, filtros, comparador antes/después, zoom
  planeta-hoy.js        Indicadores ambientales con fuente y fecha
  quiz.js               Lógica de los microtalleres y la calificación
  app.js                Enrutador por hash (#inicio, #talleres…) · se carga al final
```

## Cómo funciona (para explicarlo)
1. La URL termina en un *hash* (`#galeria`). `app.js` escucha el evento `hashchange`.
2. `render()` busca esa ruta en el objeto `R` (`vistas.js`) y pinta el HTML en `<main id="m">`.
3. El contenido sale de los arreglos de `js/datos/`; las vistas solo lo recorren con `.map()`.
4. El avance de cada persona (`P`) y sus ingresos (`ST`) se guardan en `localStorage`, es decir, **solo en su propio dispositivo**.
5. La salud del planeta se calcula con los resultados de los microtalleres.

## Ejercicios sugeridos para grabar el proceso
1. **Cambiar el color principal:** en `css/styles.css`, variable `--g1` dentro de `:root`.
2. **Agregar una foto a la galería:** copiar la imagen a `img/galeria/` y añadir un bloque al arreglo `GAL` en `js/datos/galeria.js`.
3. **Agregar un residuo a "¿Esto se puede reciclar?":** una fila nueva en `CHK` (`js/datos/reciclaje.js`).
4. **Agregar una pregunta a un microtaller:** en `js/datos/talleres.js`.
5. **Crear una pantalla nueva:** añadir `["contacto","Contacto"]` a `MENU` (`core.js`) y una función `contacto: () => ...` dentro de `R` (`vistas.js`).
6. **Poner un video fijo en un tutorial:** agrega como 8.º valor el ID de YouTube en esa línea de `js/datos/casa.js`.

## Publicar en GitHub Pages
Sube **todo el contenido de esta carpeta** (no el zip) a un repositorio público, por ejemplo `ecoaccion-san-roque`, y activa *Settings → Pages → Deploy from a branch → main / (root)*.
Dirección: `https://juanvega22.github.io/ecoaccion-san-roque/`

## Notas
- Las fotos de la galería «antes y después» siguen agregándose por código (ejercicio 2). Las **fotos de la comunidad** las suben los vecinos desde el sitio y tú las apruebas en `#admin`.
- «Nuestro impacto» muestra números reales de toda la comunidad cuando Supabase está conectado; en modo demostración solo cuenta lo de ese navegador.
- Hecho por **Cartonet**.
