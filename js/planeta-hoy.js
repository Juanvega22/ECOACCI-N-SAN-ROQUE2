/* ============================================================
EL PLANETA HOY: indicadores ambientales (IND) con fecha y fuente,
   más una tarjeta en vivo de Sahagún (Open-Meteo). Los indicadores son instantáneas con fuente.
   ============================================================ */

const L = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const IND = [
  [
    "CO₂ atmosférico",
    "Medición",
    "429,12 ppm (promedio mensual, Mauna Loa, julio 2026). Pico anual: 432,3 ppm en mayo de 2026.",
    "Actualizado por NOAA el 5 ago 2026 (instantánea, no en vivo)",
    L("https://gml.noaa.gov/ccgg/trends/", "NOAA GML"),
    "Mide cuánto CO₂ hay en el aire, en partes por millón.",
    "Retiene calor y calienta el planeta; antes de la era industrial era de unos 280 ppm.",
    "Más calor extremo, sequías y lluvias intensas.",
    "Ahorra energía y evita quemar residuos.",
  ],
  [
    "Pérdida de bosques",
    "Estimación satelital anual",
    "2025: 25,5 millones de ha de cobertura arbórea perdidas (30 en 2024); 4,3 millones de ha de bosque primario tropical (6,7 en 2024). Colombia: −17 % en bosque primario frente a 2024. Los incendios causaron 42 % de la pérdida global.",
    "Publicado el 29 abr 2026 (datos 2025)",
    L("https://www.globalforestwatch.org", "Global Forest Watch / WRI / UMD"),
    "Pérdida de cobertura arbórea no es lo mismo que deforestación: puede ser temporal.",
    "Los bosques guardan carbono, regulan el agua y albergan especies.",
    "Más CO₂, menos agua y pérdida de biodiversidad.",
    "Reduce papel y cartón nuevos: reutilízalos y recicla.",
  ],
  [
    "Calidad del aire (PM2.5 / PM10)",
    "En vivo para Sahagún (arriba)",
    "Mira la tarjeta en vivo de Sahagún. Para estaciones físicas consulta las fuentes.",
    "—",
    L("https://openaq.org", "OpenAQ") + " · " + L("https://ideam.gov.co", "IDEAM"),
    "Partículas muy finas que se respiran.",
    "Dañan pulmones y corazón.",
    "Enfermedades respiratorias.",
    "No quemes basura ni plásticos.",
  ],
  [
    "Incendios y focos de calor",
    "Alertas satelitales (no son confirmaciones)",
    "Sin conexión en vivo. El mapa oficial muestra detecciones recientes.",
    "—",
    L("https://firms.modaps.eosdis.nasa.gov", "NASA FIRMS"),
    "Un foco de calor es una detección satelital, no siempre un incendio.",
    "Los incendios liberan CO₂ y destruyen hábitats.",
    "Pérdida de bosque y humo.",
    "Nunca quemes residuos al aire libre.",
  ],
  [
    "Agua",
    "Sin dato conectado",
    "Sin dato verificado aquí. Consulta acceso a agua potable en la fuente.",
    "—",
    L("https://washdata.org", "OMS/UNICEF JMP"),
    "Acceso y calidad del agua para beber.",
    "El agua contaminada enferma y escasea.",
    "Enfermedades y conflictos por el recurso.",
    "No arrojes residuos a caños; ahorra agua.",
  ],
  [
    "Biodiversidad",
    "Sin dato conectado",
    "Sin dato verificado aquí. La Lista Roja informa especies amenazadas.",
    "—",
    L("https://www.iucnredlist.org", "UICN Lista Roja"),
    "Cuántas especies están en riesgo.",
    "Perder hábitats reduce especies.",
    "Ecosistemas menos resistentes.",
    "Evita residuos en ríos y suelos.",
  ],
];
function plV() {
  return `<h1>El planeta hoy: ¿qué está pasando con nuestro medio ambiente?</h1><h2 style="margin-bottom:4px">📍 Sahagún, ahora mismo</h2><p class="note">Datos en vivo de <a href="https://open-meteo.com" target="_blank" rel="noopener">Open-Meteo</a> (modelos meteorológicos y de calidad del aire, no una estación física en San Roque).</p><div id="vivo" class="live"><div class="card">Cargando datos en vivo…</div></div><h2>El planeta (instantáneas con fuente)</h2><p class="note">Estos datos son instantáneas con fecha y fuente, no están en vivo. Donde no hay dato verificado, te llevamos a la fuente original. Ojo: el oxígeno del aire es estable (~21 %) y no sirve como contador de contaminación.</p><div class="grid">${IND.map((i) => `<details class="card"><summary>${i[0]}</summary><span class="tag">${i[1]}</span><p><b>${i[2]}</b></p><p class="note">${i[3]} · Fuente: ${i[4]}</p><p><b>¿Qué significa?</b> ${i[5]}</p><p><b>¿Por qué es un problema?</b> ${i[6]}</p><p><b>Consecuencias:</b> ${i[7]}</p><p><b>¿Cómo podemos ayudar?</b> ${i[8]}</p><a class="btn o" href="#talleres">Ir a los microtalleres</a></details>`).join("")}</div>
<h2>El mundo y San Roque</h2><div class="card"><p><b>El planeta es nuestra casa, y nuestro barrio es el lugar donde podemos comenzar a transformarlo.</b></p><a class="btn" href="#talleres">Aprender a actuar</a><a class="btn y" href="#galeria">Ver San Roque</a></div>`;
}
/* ---------- Datos en vivo de Sahagún (Open-Meteo, gratis y sin clave) ---------- */
const SAH = { lat: 8.94, lon: -75.45 };
const catAQI = (v) => (v == null ? ["Sin dato", "#777"] : v <= 50 ? ["Buena", "#2e9e5b"] : v <= 100 ? ["Moderada", "#d4a017"] : v <= 150 ? ["Dañina para sensibles", "#e07b1a"] : v <= 200 ? ["Dañina", "#d9362b"] : ["Muy dañina", "#8e1b6b"]);
const catUV = (v) => (v == null ? ["Sin dato", "#777"] : v < 3 ? ["Bajo", "#2e9e5b"] : v < 6 ? ["Moderado", "#d4a017"] : v < 8 ? ["Alto", "#e07b1a"] : v < 11 ? ["Muy alto", "#d9362b"] : ["Extremo", "#8e1b6b"]);
const num = (v, d = 0) => (v == null ? "–" : String(Math.round(v * 10 ** d) / 10 ** d).replace(".", ","));
async function planetaVivo() {
  const el = $("#vivo");
  if (!el) return;
  try {
    const q = `latitude=${SAH.lat}&longitude=${SAH.lon}&timezone=America%2FBogota`;
    const [w, a] = await Promise.all([
      fetch(`https://api.open-meteo.com/v1/forecast?${q}&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,wind_speed_10m,uv_index`).then((r) => (r.ok ? r.json() : Promise.reject())),
      fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${q}&current=us_aqi,pm2_5,pm10`).then((r) => (r.ok ? r.json() : Promise.reject())),
    ]);
    if (!$("#vivo")) return;
    const c = w.current || {},
      k = a.current || {},
      aq = catAQI(k.us_aqi),
      uv = catUV(c.uv_index);
    const hora = (c.time || "").replace("T", " ");
    $("#vivo").innerHTML = `<div class="card"><div class="big">${num(c.temperature_2m)}°C</div>Temperatura<br><span class="note">Sensación ${num(c.apparent_temperature)}°C</span></div>
<div class="card"><div class="big">${num(c.relative_humidity_2m)}%</div>Humedad<br><span class="note">Lluvia ahora: ${num(c.precipitation, 1)} mm</span></div>
<div class="card"><div class="big">${num(c.uv_index, 1)}</div>Índice UV<br><span class="badge" style="background:${uv[1]}">${uv[0]}</span></div>
<div class="card"><div class="big">${num(c.wind_speed_10m)}</div>Viento (km/h)</div>
<div class="card"><div class="big">${num(k.us_aqi)}</div>Calidad del aire (AQI)<br><span class="badge" style="background:${aq[1]}">${aq[0]}</span></div>
<div class="card"><div class="big">${num(k.pm2_5, 1)}</div>PM2.5 (µg/m³)<br><span class="note">PM10: ${num(k.pm10, 1)}</span></div>
<p class="note" style="grid-column:1/-1">Actualizado: ${esc(hora)} (hora de Colombia). Si el AQI sube, evita quemar basura: el humo empeora el aire que respiramos.</p>`;
  } catch (e) {
    if ($("#vivo")) $("#vivo").innerHTML = `<div class="card" style="grid-column:1/-1">No pude traer los datos en vivo ahora (sin internet o el servicio no responde). <button class="btn o" onclick="planetaVivo()">Reintentar</button></div>`;
  }
}
