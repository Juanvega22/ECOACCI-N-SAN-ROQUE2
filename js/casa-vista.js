/* ============================================================
¿QUÉ HAGO CON LO QUE TENGO EN CASA? (#casa)
   La persona elige un material y ve: cómo prepararlo, en qué bolsa va,
   datos curiosos, tips y los tutoriales paso a paso (con videos de YouTube).
   Datos en js/datos/casa.js. También hay un buscador que recorre todos los tutoriales.
   ============================================================ */

let CASA_SEL = null,
  CASA_Q = "";
const yt = (q) => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);
const sinTilde = (t) => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const DIF = { Fácil: "#2e9e5b", Medio: "#d9822b", Difícil: "#c0392b" };

function tutCard(k, i) {
  const t = MAT[k].tuts[i];
  return `<div class="tutr"><div class="tutr-i"><b>${esc(t[0])}</b><span class="note"><span class="tdif" style="background:${DIF[t[1]] || "#2e9e5b"}">${esc(t[1])}</span> ⏱ ${esc(t[2])} · ${esc(t[3].split(",").slice(0, 3).join(",").slice(0, 70))}</span></div><div class="tutr-b"><button class="btn" onclick="verTut('${k}',${i})">📋 Paso a paso</button><a class="btn y" href="${yt(t[6])}" target="_blank" rel="noopener" aria-label="Ver videos de ${esc(t[0])} en YouTube">▶ YouTube</a></div></div>`;
}
function verTut(k, i) {
  const t = MAT[k].tuts[i],
    done = Nube.lsGet("eco_tut_" + k + i, false);
  const vid = t[7]
    ? `<div class="vwrap"><iframe src="https://www.youtube-nocookie.com/embed/${esc(t[7])}" title="${esc(t[0])}" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`
    : "";
  $("#dc").innerHTML = `<h3 style="margin-top:0">${MAT[k].ico} ${esc(t[0])}</h3><p><span class="tdif" style="background:${DIF[t[1]] || "#2e9e5b"}">${esc(t[1])}</span> <b>⏱ ${esc(t[2])}</b></p><p><b>Materiales:</b> ${esc(t[3])}</p><p><b>Paso a paso:</b></p><ol class="pasos">${t[4].split("|").map((p) => `<li>${esc(p)}</li>`).join("")}</ol>${vid}<p class="fb">⚠️ <b>Ojo:</b> ${esc(t[5])}</p><p><a class="btn y" href="${yt(t[6])}" target="_blank" rel="noopener">▶ Ver videos en YouTube</a><button class="btn o" onclick="marcarTut('${k}',${i},this)">${done ? "✅ Lo hice" : "Marcar como hecho"}</button></p><p class="note">Los videos se buscan en YouTube con las palabras «${esc(t[6])}». Elige el que más te guste.</p>`;
  if (!dlg.open) dlg.showModal();
}
function marcarTut(k, i, b) {
  const v = !Nube.lsGet("eco_tut_" + k + i, false);
  Nube.lsSet("eco_tut_" + k + i, v);
  b.textContent = v ? "✅ Lo hice" : "Marcar como hecho";
}
function casaSel(k) {
  CASA_SEL = k;
  CASA_Q = "";
  render();
  setTimeout(() => (k ? $("#casaRes") : $("#s-casa") || $("#m")) && (k ? $("#casaRes") : $("#s-casa") || $("#m")).scrollIntoView({ behavior: "smooth", block: "start" }), 50);
}
function casaBuscar(q) {
  CASA_Q = q;
  const qq = sinTilde(q.trim()),
    box = $("#casaBus");
  if (!box) return;
  if (qq.length < 2) {
    box.innerHTML = "";
    return;
  }
  const out = [];
  MAT_ORDEN.forEach((k) =>
    MAT[k].tuts.forEach((t, i) => {
      if (sinTilde(t[0] + " " + t[3] + " " + MAT[k].n).includes(qq)) out.push([k, i]);
    }),
  );
  box.innerHTML = out.length
    ? `<p class="note">${out.length} tutorial${out.length > 1 ? "es" : ""} encontrado${out.length > 1 ? "s" : ""}:</p><div class="tutl">${out.map(([k, i]) => tutCard(k, i)).join("")}</div>`
    : `<p class="note">No encontré tutoriales con «${esc(q)}». Prueba con otra palabra: botella, caja, frasco, lata, hoja, tela…</p>`;
}
let DATO_I = 0;
function otroDato(k) {
  DATO_I = (DATO_I + 1) % MAT[k].datos.length;
  const el = $("#datoQ");
  if (el) el.textContent = MAT[k].datos[DATO_I];
}
function casaBloque(k) {
  const c = MAT[k],
    bin = BINS[c.b];
  DATO_I = 0;
  return `<div id="casaRes"><div class="cta-band dato-band" role="status"><h2>💡 ¿Sabías que…?</h2><p id="datoQ" style="font-size:18px">${esc(c.datos[0])}</p><p><button class="btn y" onclick="otroDato('${k}')">Otro dato curioso</button></p></div>
    <h2>🛠️ Con ${c.n.toLowerCase()} puedes hacer… <span class="note">(${c.tuts.length} ideas)</span></h2>
    <p class="note">Toca <b>Paso a paso</b> para ver cómo se hace, o <b>YouTube</b> para ver videos de ese tutorial.</p>
    <div class="tutl">${c.tuts.map((_, i) => tutCard(k, i)).join("")}</div>
    <div class="card" role="status" style="margin-top:14px"><h2 style="margin-top:0">${c.ico} Antes de usarlo, prepáralo</h2>
    <ol class="pasos">${c.prep.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
    <p><b>¿En qué bolsa va?</b> <span class="bin" style="background:${bin[1]};color:${bin[2]}">${bin[0]}</span></p><p class="note">${esc(c.nota)}</p>
    <p><button class="btn" onclick="irTaller(${c.taller})">📝 Microtaller: ${esc(TW[c.taller][0])}</button></p></div>
    <h2>✅ Tips rápidos</h2><div class="card"><ul class="pasos">${c.tips.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></div>
    <p><button class="btn o" onclick="casaSel(null)">← Ver todos los materiales</button></p></div>`;
}
function casaResumen() {
  return `<div class="matg">${MAT_ORDEN.map((k) => {
    const c = MAT[k];
    return `<div class="card matc"><h3 style="margin:0">${c.ico} ${c.n}</h3><p class="dato-mini">💡 ${esc(c.datos[0])}</p><p class="note"><b>Con esto puedes hacer ${c.tuts.length} cosas:</b> ${c.tuts.slice(0, 3).map((t) => esc(t[0])).join(", ")}…</p><button class="btn" onclick="casaSel('${k}')">Ver las ${c.tuts.length} ideas con tutoriales →</button></div>`;
  }).join("")}</div>`;
}
function irTaller(i) {
  dlg.open && dlg.close();
  location.hash = "#talleres";
  setTimeout(() => openT(i), 80);
}
R.casa = () => `<h1>Cómo usar lo que tienes en casa</h1><p>Elige un material. Te contamos un <b>dato curioso</b> y te mostramos <b>todo lo que puedes hacer con él</b> (${MAT_ORDEN.reduce((n, k) => n + MAT[k].tuts.length, 0)} ideas), con tutoriales paso a paso y videos de YouTube.</p>
  <div class="chips">${MAT_ORDEN.map((k) => `<button class="chip ${CASA_SEL == k ? "on" : ""}" onclick="casaSel('${k}')">${MAT[k].ico} ${MAT[k].n}</button>`).join("")}</div>
  <label for="casaQ" class="note">O escribe lo que tienes (botella, caja, frasco, lata, camiseta…):</label>
  <input id="casaQ" class="buscador" type="search" placeholder="Buscar un tutorial…" oninput="casaBuscar(this.value)" value="${esc(CASA_Q)}"><div id="casaBus"></div>
  ${CASA_SEL ? casaBloque(CASA_SEL) : casaResumen()}
  <p class="note">¿No sabes si algo se recicla? Prueba el buscador de <a href="#reciclar">Aprende a reciclar</a>.</p>`;
R.tutorial = R.casa; // enlaces viejos (#tutorial) llevan aquí
R.reutiliza = R.casa; // «Reutiliza» se unió a esta sección: los enlaces viejos (#reutiliza) llevan aquí
RH.casa = RH.reutiliza = () => CASA_Q && casaBuscar(CASA_Q);

RH.planeta = planetaVivo; // datos en vivo de Sahagún (js/planeta-hoy.js)
