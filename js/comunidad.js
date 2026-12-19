/* ============================================================
COMUNIDAD: reseñas, fotos de la comunidad, impacto real y panel de administrador.
   Pantallas nuevas dentro de R (#resenas, #impacto, #admin).
   RH = "ganchos": funciones que app.js ejecuta DESPUÉS de pintar cada pantalla,
   para pedir los datos a la nube y rellenar los huecos.
   Todo texto escrito por personas pasa por esc() para evitar código malicioso.
   ============================================================ */

const RH = {};
const fecha = (iso) => {
  try {
    return new Date(iso).toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" });
  } catch (e) {
    return "";
  }
};
const estr = (n) =>
  `<span class="stars" role="img" aria-label="${n} de 5 estrellas">${"★".repeat(n)}${"☆".repeat(5 - n)}</span>`;
const avisoDemo = () =>
  Nube.modo == "demo"
    ? `<p class="demo">🧪 <b>Modo demostración:</b> lo que escribas aquí se guarda <b>solo en este navegador</b> para probar cómo funciona. Al conectar Supabase (archivo <code>js/config.js</code>) se guardará para todos.</p>`
    : "";
const ocupado = (id, v, txt) => {
  const b = document.getElementById(id);
  if (!b) return;
  b.disabled = v;
  if (txt) b.textContent = txt;
};
const msg = (id, t, ok) => {
  const m = document.getElementById(id);
  if (m) {
    m.className = "fb " + (ok ? "okm" : "errm");
    m.textContent = t;
  }
};
/* Espera mínima entre envíos desde el mismo navegador (freno contra spam) */
const frenado = (k, seg) => {
  const t = Nube.lsGet(k, 0);
  if (Date.now() - t < seg * 1000) return Math.ceil((seg * 1000 - (Date.now() - t)) / 1000);
  return 0;
};
const nombreGuardado = () => Nube.lsGet("eco_nombre", "");

/* ======================= RESEÑAS ======================= */
let RV = 0;
R.resenas = () =>
  `<h1>Reseñas de la comunidad</h1><p>Cuéntanos qué te pareció ECOACCIÓN SAN ROQUE. Para opinar necesitas tu cuenta (sin correo, solo usuario y contraseña).</p>${avisoDemo()}
<div class="card" id="rsum" aria-live="polite">Cargando…</div>
<h2>Deja tu reseña</h2>
${
  U()
    ? `<form class="card formc" id="fres" onsubmit="enviarResena(event)" novalidate>
<p class="note">Se publicará con tu nombre: <b>${esc(U().nombre)}</b></p>
<label id="lst">¿Cuántas estrellas le das?</label>
<div class="starsin" role="group" aria-labelledby="lst">${[1, 2, 3, 4, 5].map((i) => `<button type="button" class="st" data-n="${i}" aria-label="${i} estrella${i > 1 ? "s" : ""}" aria-pressed="false" onclick="setEst(${i})">★</button>`).join("")}</div>
<label for="rc">Tu comentario</label><textarea id="rc" rows="4" maxlength="500" placeholder="¿Qué aprendiste? ¿Qué te gustó? ¿Qué mejorarías?" oninput="$('#rcc').textContent=this.value.length+'/500'"></textarea><div class="note" id="rcc" style="text-align:right">0/500</div>
<input id="rweb" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;opacity:0">
<label class="chk"><input type="checkbox" id="rok"> Autorizo que mi nombre y mi comentario se muestren en esta página.</label>
<button class="btn" id="rbtn" type="submit">Enviar reseña</button>
<div id="rmsg" role="status"></div>
<p class="note">Las reseñas las revisa el equipo antes de publicarse.</p>
</form>`
    : pedirCuenta("Entra con tu cuenta para dejar una reseña.")
}
<h2>Lo que dicen los vecinos</h2><div id="rlist">Cargando…</div>`;

function setEst(n) {
  RV = n;
  document.querySelectorAll(".st").forEach((b) => {
    const on = +b.dataset.n <= n;
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", +b.dataset.n == n);
  });
}
async function enviarResena(ev) {
  ev.preventDefault();
  const nombre = U() ? U().nombre : "",
    comentario = $("#rc").value.trim();
  if (!U()) return msg("rmsg", "Entra con tu cuenta para opinar.", false);
  if (!RV) return msg("rmsg", "Toca las estrellas para calificar.", false);
  if (comentario.length < 3) return msg("rmsg", "Escribe un comentario corto.", false);
  if (!$("#rok").checked) return msg("rmsg", "Marca la casilla de autorización para poder publicar.", false);
  const esp = frenado("eco_t_res", 30);
  if (esp) return msg("rmsg", `Espera ${esp} segundos antes de enviar otra reseña.`, false);
  if ($("#rweb").value) return msg("rmsg", "¡Gracias! Tu reseña será revisada antes de publicarse.", true); // trampa para robots
  ocupado("rbtn", true, "Enviando…");
  try {
    await Nube.crearResena({ nombre, estrellas: RV, comentario });
    Nube.lsSet("eco_t_res", Date.now());
    $("#rc").value = "";
    $("#rcc").textContent = "0/500";
    $("#rok").checked = false;
    setEst(0);
    msg("rmsg", "¡Gracias, " + nombre + "! Tu reseña será revisada antes de publicarse.", true);
  } catch (e) {
    msg("rmsg", e.message, false);
  }
  ocupado("rbtn", false, "Enviar reseña");
}
RH.resenas = async () => {
  try {
    const L = await Nube.resenas();
    const el = $("#rlist");
    if (!el) return;
    const n = L.length,
      prom = n ? Math.round((L.reduce((s, r) => s + r.estrellas, 0) / n) * 10) / 10 : 0;
    $("#rsum").innerHTML = n
      ? `<span class="big">${String(prom).replace(".", ",")} ★</span> promedio · ${n} reseña${n > 1 ? "s" : ""} publicada${n > 1 ? "s" : ""}`
      : "Aún no hay reseñas publicadas. ¡Sé la primera persona en opinar!";
    el.innerHTML = n
      ? L.map(
          (r) =>
            `<div class="card rv">${estr(r.estrellas)}<p>${esc(r.comentario)}</p><p class="note"><b>${esc(r.nombre)}</b> · ${fecha(r.creada)}</p></div>`,
        ).join("")
      : "";
  } catch (e) {
    const el = $("#rlist");
    if (el) el.innerHTML = `<p class="note">No pude cargar las reseñas ahora. ${esc(e.message)}</p>`;
    const s = $("#rsum");
    if (s) s.textContent = "";
  }
};

/* ======================= FOTOS DE LA COMUNIDAD (dentro de la galería) ======================= */
let COM = [];
function comunidadFotosHTML() {
  return `<h2>Fotos de la comunidad</h2><p>Aquí aparecen las fotos que comparten los vecinos: acciones de reciclaje, objetos reutilizados, limpieza del barrio.</p>${avisoDemo()}<button class="btn y" onclick="abrirSubir()">📷 Subir una foto</button><div id="galcom" class="grid gal" style="margin-top:10px"><p class="note">Cargando fotos…</p></div>`;
}
RH.galeria = async () => {
  const el = $("#galcom");
  if (!el) return;
  try {
    COM = await Nube.fotos();
    el.innerHTML = COM.length
      ? COM.map(
          (p, i) =>
            `<button class="tile" style="background:linear-gradient(transparent 45%,#000b),url('${esc(p.url)}') center/cover" onclick="zoomC(${i})" aria-label="${esc(p.titulo)}">${esc(p.titulo)}<br>${esc(p.categoria)}</button>`,
        ).join("")
      : `<p class="note" style="grid-column:1/-1">Todavía no hay fotos de la comunidad. ¡Sube la primera!</p>`;
  } catch (e) {
    el.innerHTML = `<p class="note" style="grid-column:1/-1">No pude cargar las fotos ahora. ${esc(e.message)}</p>`;
  }
};
function zoomC(i) {
  const p = COM[i],
    n = COM.length;
  if (!p) return;
  $("#dc").innerHTML =
    `<img src="${esc(p.url)}" alt="${esc(p.titulo)}" style="width:100%;max-height:60vh;object-fit:contain;background:#0001;border-radius:12px"><h3>${esc(p.titulo)}</h3>${p.descripcion ? `<p>${esc(p.descripcion)}</p>` : ""}<p class="note">${esc(p.categoria)} · Compartida por <b>${esc(p.nombre)}</b> · ${fecha(p.creada)}</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn o" onclick="zoomC(${(i + n - 1) % n})">← Anterior</button><button class="btn o" onclick="zoomC(${(i + 1) % n})">Siguiente →</button></div>`;
  if (!dlg.open) dlg.showModal();
}
let FOTO = null;
function abrirSubir() {
  FOTO = null;
  if (!U()) {
    $("#dc").innerHTML = `<h3 style="margin-top:0">Sube tu foto</h3>${pedirCuenta("Para subir una foto necesitas tu cuenta (solo usuario y contraseña). Así evitamos el spam.")}`;
    if (!dlg.open) dlg.showModal();
    return;
  }
  $("#dc").innerHTML = `<h3 style="margin-top:0">Sube tu foto</h3>${avisoDemo()}
<form class="formc" id="ffoto" onsubmit="enviarFoto(event)" novalidate>
<p class="note">Se publicará con tu nombre: <b>${esc(U().nombre)}</b></p>
<label for="ff">Foto</label><input id="ff" type="file" accept="image/*" onchange="previaFoto(this)">
<img id="fprev" alt="Vista previa de la foto" style="display:none;width:100%;max-height:200px;object-fit:contain;border-radius:10px;margin:6px 0">
<label for="ft">Título (qué muestra la foto)</label><input id="ft" maxlength="80" placeholder="Ej.: Jornada de limpieza en la cuadra">
<label for="fd">Descripción (opcional)</label><textarea id="fd" rows="2" maxlength="300"></textarea>
<label for="fc">Categoría</label><select id="fc">${GC.map((c) => `<option${c == "Nuestra comunidad" ? " selected" : ""}>${c}</option>`).join("")}</select>
<input id="fweb" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;opacity:0">
<label class="chk"><input type="checkbox" id="fok"> Autorizo que mi nombre y esta foto se muestren en esta página. No aparecen niños ni personas sin su permiso.</label>
<button class="btn" id="fbtn" type="submit">Enviar foto</button>
<div id="fmsg" role="status"></div>
<p class="note">El equipo revisa la foto antes de publicarla. Se reduce de tamaño automáticamente.</p></form>`;
  if (!dlg.open) dlg.showModal();
}
function previaFoto(inp) {
  const f = inp.files && inp.files[0],
    im = $("#fprev");
  if (!f) {
    im.style.display = "none";
    return;
  }
  im.src = URL.createObjectURL(f);
  im.style.display = "block";
}
async function enviarFoto(ev) {
  ev.preventDefault();
  const nombre = U() ? U().nombre : "",
    titulo = $("#ft").value.trim(),
    f = $("#ff").files[0];
  if (!U()) return msg("fmsg", "Entra con tu cuenta para subir fotos.", false);
  if (!f) return msg("fmsg", "Elige o toma una foto.", false);
  if (titulo.length < 3) return msg("fmsg", "Escribe un título corto para la foto.", false);
  if (!$("#fok").checked) return msg("fmsg", "Marca la casilla de autorización para poder publicar.", false);
  const esp = frenado("eco_t_foto", 30);
  if (esp) return msg("fmsg", `Espera ${esp} segundos antes de enviar otra foto.`, false);
  if ($("#fweb").value) return msg("fmsg", "¡Gracias! Tu foto será revisada antes de publicarse.", true);
  ocupado("fbtn", true, "Enviando…");
  try {
    msg("fmsg", "Preparando la foto…", true);
    const blob = await Nube.comprimir(f, Nube.modo == "demo" ? 800 : 1280, Nube.modo == "demo" ? 0.7 : 0.82);
    msg("fmsg", "Subiendo… no cierres esta ventana.", true);
    await Nube.subirFoto(blob, { nombre, titulo, descripcion: $("#fd").value.trim() || null, categoria: $("#fc").value });
    Nube.lsSet("eco_t_foto", Date.now());
    $("#ffoto").innerHTML = `<div class="fb okm" role="status">¡Gracias, ${esc(nombre)}! Tu foto fue enviada y será revisada antes de publicarse.</div>`;
    return;
  } catch (e) {
    msg("fmsg", e.message, false);
  }
  ocupado("fbtn", false, "Enviar foto");
}

/* ======================= IMPACTO REAL ======================= */
function impactoV() {
  return `<h1>Nuestro impacto</h1><p class="note">Números reales de toda la comunidad que usa la plataforma. Las metas son objetivos, no resultados.</p>${avisoDemo()}<div class="grid" id="impcom"><div class="card">Cargando…</div></div><h2>Metas del proyecto</h2><div class="card" id="impmetas">Cargando…</div><h2>En tu dispositivo</h2><p class="note">Estos datos son solo de tu teléfono o computador.</p><div class="grid"><div class="card"><div class="big">${Object.keys(P).length}/5</div>Microtalleres que has visitado</div><div class="card"><div class="big">${ST.evals}</div>Evaluaciones que has hecho</div><div class="card"><div class="big">${ST.evals ? Math.round((ST.pass * 100) / ST.evals) : 0}%</div>Aprobadas (≥60%)</div></div>`;
}
R.impacto = impactoV;
const metaBar = (txt, v, m) =>
  `<p style="margin:10px 0 4px">${txt}: <b>${v}</b> de ${m}</p><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${m}" aria-valuenow="${v}"><i style="width:${m ? Math.min(100, Math.round((v * 100) / m)) : 0}%"></i></div>`;
RH.impacto = async () => {
  try {
    const r = await Nube.resumen(),
      m = r.metas || {};
    if (!$("#impcom")) return;
    $("#impcom").innerHTML = `<div class="card"><div class="big">${r.personas}</div>Personas distintas que han ingresado</div><div class="card"><div class="big">${r.ingresos}</div>Ingresos en total</div><div class="card"><div class="big">${r.cuentas ?? 0}</div>Cuentas creadas</div><div class="card"><div class="big">${r.resenas}</div>Reseñas publicadas${r.resenas ? ` · ${String(r.promedio).replace(".", ",")} ★` : ""}</div><div class="card"><div class="big">${r.fotos}</div>Fotos de la comunidad</div>`;
    $("#impmetas").innerHTML =
      metaBar("Personas que ingresan", r.personas, m.meta_personas || 0) +
      metaBar("Ingresos", r.ingresos, m.meta_ingresos || 0) +
      metaBar("Reseñas", r.resenas, m.meta_resenas || 0) +
      metaBar("Fotos compartidas", r.fotos, m.meta_fotos || 0);
  } catch (e) {
    if ($("#impcom")) $("#impcom").innerHTML = `<div class="card note">No pude cargar los números de la comunidad ahora. ${esc(e.message)}</div>`;
    if ($("#impmetas")) $("#impmetas").textContent = "";
  }
};

/* ======================= PANEL DEL EQUIPO (#admin) =======================
   Solo entra quien tenga rol admin o subadmin (lo decide la base de datos).
   Pestañas: Pendientes · Calificaciones · Usuarios (solo admin) · Visitas y metas.
   ============================================================ */
let ADM = { resenas: [], fotos: [] },
  ADM_TAB = "pend";
R.admin = () => `<h1>Panel del equipo</h1><div id="adm">Cargando…</div>`;
RH.admin = () => admRender();
function admTab(t) {
  ADM_TAB = t;
  admRender();
}
function graficaDias(d) {
  const mx = Math.max(1, ...d.map((x) => +x.ingresos));
  return `<div class="chart" role="img" aria-label="Ingresos y personas por día, últimos ${d.length} días">${d
    .map(
      (x) =>
        `<div class="col"><span class="n">${x.ingresos}</span><div class="bars"><i class="b1" style="height:${(x.ingresos * 100) / mx}%"></i><i class="b2" style="height:${(x.personas * 100) / mx}%"></i></div><span class="d">${String(x.dia).slice(8, 10)}</span></div>`,
    )
    .join("")}</div><p class="note"><span class="lg b1"></span> Ingresos · <span class="lg b2"></span> Personas distintas</p>`;
}
const deQuien = (x) => (x.perfiles && x.perfiles.usuario ? ` (@${esc(x.perfiles.usuario)})` : "");
const itemRes = (r, pub) =>
  `<div class="card rv">${estr(r.estrellas)}<p>${esc(r.comentario)}</p><p class="note"><b>${esc(r.nombre)}</b>${deQuien(r)} · ${fecha(r.creada)}</p>${acciones("resenas", r.id, pub)}</div>`;
const itemFoto = (f, pub) =>
  `<div class="card rv"><img src="${esc(f.url)}" alt="${esc(f.titulo)}" style="width:100%;max-width:260px;border-radius:10px;display:block"><p><b>${esc(f.titulo)}</b>${f.descripcion ? "<br>" + esc(f.descripcion) : ""}</p><p class="note">${esc(f.categoria)} · <b>${esc(f.nombre)}</b>${deQuien(f)} · ${fecha(f.creada)}</p>${acciones("fotos", f.id, pub)}</div>`;
const acciones = (t, id, pub) =>
  esAdmin()
    ? `<div>${pub ? `<button class="btn o" onclick="admAcc('${t}','${id}','ocultar')">Ocultar</button>` : `<button class="btn" onclick="admAcc('${t}','${id}','publicar')">✔ Aprobar y publicar</button>`}<button class="btn o bad" onclick="admAcc('${t}','${id}','borrar',this)">${pub ? "🗑 Borrar" : "✖ Rechazar"}</button></div>`
    : pub
      ? `<p class="note">Publicada · ocultar o borrar lo hace el administrador máster.</p>`
      : `<div><button class="btn" onclick="admAcc('${t}','${id}','publicar')">✔ Aprobar y publicar</button></div><p class="note">Rechazar o borrar lo hace el administrador máster.</p>`;

async function admRender(nota) {
  const box = $("#adm");
  if (!box) return;
  const p = U();
  if (!p) {
    box.innerHTML = pedirCuenta("Entra con tu cuenta de administrador o subadministrador para ver el panel.");
    return;
  }
  if (!esStaff()) {
    box.innerHTML = `<div class="fb errm" role="alert">Tu cuenta (<b>${esc(p.usuario)}</b>) no tiene permiso para ver este panel.</div><p><a class="btn" href="#cuenta">Volver a mi cuenta</a></p>`;
    return;
  }
  const admin = esAdmin();
  box.innerHTML = "Cargando panel…";
  try {
    const r = await Nube.resumen(),
      npend = (+r.pendientes_fotos || 0) + (+r.pendientes_resenas || 0);
    PEND = npend;
    pintarChip();
    const tabs = [["pend", `Pendientes${npend ? " (" + npend + ")" : ""}`], ["notas", "Calificaciones"], ...(admin ? [["usuarios", "Usuarios"], ["act", "Actividad"]] : []), ["visitas", admin ? "Visitas y metas" : "Visitas"]];
    if (!tabs.some((t) => t[0] == ADM_TAB)) ADM_TAB = "pend";
    let cuerpo = "";
    if (ADM_TAB == "pend") {
      const [rs, fs] = await Promise.all([Nube.admin.lista("resenas"), Nube.admin.lista("fotos")]);
      ADM = { resenas: rs, fotos: fs };
      const pr = rs.filter((x) => !x.aprobada),
        pf = fs.filter((x) => !x.aprobada);
      cuerpo = `<h2>Por aprobar (${pr.length + pf.length})</h2>
<p><button class="btn o" onclick="activarNotificaciones()">🔔 Activar avisos en este dispositivo</button></p><p class="note">Con la página abierta se revisa cada 25 segundos y te sale un aviso cuando alguien sube algo. Para avisos aunque la página esté cerrada, usa el aviso por Telegram (ver guía).</p>
<h3>📷 Fotos (${pf.length})</h3>${pf.length ? `<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">${pf.map((x) => itemFoto(x, false)).join("")}</div>` : `<p class="note">No hay fotos pendientes.</p>`}
<h3>⭐ Reseñas (${pr.length})</h3>${pr.length ? pr.map((x) => itemRes(x, false)).join("") : `<p class="note">No hay reseñas pendientes.</p>`}
<details class="card"><summary>Reseñas publicadas (${rs.length - pr.length})</summary>${rs.filter((x) => x.aprobada).map((x) => itemRes(x, true)).join("") || `<p class="note">Ninguna.</p>`}</details>
<details class="card"><summary>Fotos publicadas (${fs.length - pf.length})</summary><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">${fs.filter((x) => x.aprobada).map((x) => itemFoto(x, true)).join("") || `<p class="note">Ninguna.</p>`}</div></details>`;
    } else if (ADM_TAB == "notas") {
      const N = await Nube.admin.notasTodas(),
        por = {};
      N.forEach((n) => {
        const u = (n.perfiles && n.perfiles.usuario) || "(borrado)",
          q = (por[u] = por[u] || { nombre: (n.perfiles && n.perfiles.nombre) || "", t: {}, att: 0, f: n.creada });
        q.t[n.taller] = Math.max(q.t[n.taller] || 0, n.puntaje);
        q.att++;
        if (n.creada > q.f) q.f = n.creada;
      });
      const filas = Object.entries(por)
        .map(([u, q]) => {
          const v = Object.values(q.t);
          return { u, nombre: q.nombre, hechos: v.length, prom: Math.round(v.reduce((a, b) => a + b, 0) / v.length), att: q.att, f: q.f, t: q.t };
        })
        .sort((a, b) => b.prom - a.prom || b.hechos - a.hechos);
      cuerpo = `<h2>Calificaciones de las cuentas</h2><p class="note">${filas.length} cuenta${filas.length == 1 ? "" : "s"} con talleres hechos · ${N.length} evaluación${N.length == 1 ? "" : "es"}. Se usa la mejor nota de cada taller.</p>${
        filas.length
          ? `<div class="tablaw"><table class="tabla"><thead><tr><th>Usuario</th><th>Nombre</th><th>Talleres</th><th>Promedio</th>${TW.map((_, i) => `<th>T${i + 1}</th>`).join("")}<th>Intentos</th><th>Último</th></tr></thead><tbody>${filas
              .map((f) => `<tr><td>@${esc(f.u)}</td><td>${esc(f.nombre)}</td><td>${f.hechos}/${TW.length}</td><td><b>${f.prom}%</b></td>${TW.map((_, i) => `<td>${f.t[i] != null ? f.t[i] + "%" : "–"}</td>`).join("")}<td>${f.att}</td><td>${fecha(f.f)}</td></tr>`)
              .join("")}</tbody></table></div><p class="note">T1…T${TW.length}: ${TW.map((t, i) => `T${i + 1} = ${esc(t[0])}`).join(" · ")}</p>`
          : `<p>Todavía nadie ha hecho un microtaller con cuenta.</p>`
      }`;
    } else if (ADM_TAB == "act") {
      const A = await Nube.admin.actividad();
      ACT = A;
      cuerpo = actividadVista();
    } else if (ADM_TAB == "usuarios") {
      const L = await Nube.admin.usuarios();
      cuerpo = `<h2>Usuarios (${L.length})</h2><p class="note">Aquí nombras a los administradores. <b>Administrador máster</b>: todos los permisos (eres tú). <b>Administrador</b> (Duván): aprueba fotos y reseñas y ve calificaciones y visitas; no rechaza, no borra, no cambia roles ni metas y no ve la actividad. Cuando cambies un rol, esa persona debe cerrar sesión y volver a entrar. Solo tú puedes eliminar cuentas.</p><div class="tablaw"><table class="tabla"><thead><tr><th>Usuario</th><th>Nombre</th><th>Rol</th><th>Creada</th><th>Acción</th></tr></thead><tbody>${L.map(
        (x) =>
          `<tr><td>@${esc(x.usuario)}</td><td>${esc(x.nombre)}</td><td>${
            x.id == p.id
              ? `<span class="rol rol-admin">Administrador máster (tú)</span>`
              : `<select onchange="admRol('${x.id}',this.value,this)" aria-label="Rol de ${esc(x.usuario)}">${["vecino", "sub_admin", "master_admin"].map((r) => `<option value="${r}"${x.rol == r ? " selected" : ""}>${ROLES[r]}</option>`).join("")}</select>`
          }</td><td>${fecha(x.creada)}</td><td>${x.id == p.id || x.rol == "master_admin" ? `<span class="note">—</span>` : `<button class="btn o chico peligro" onclick="admBorrarUsuario('${x.id}','${esc(x.usuario)}')" aria-label="Eliminar la cuenta de ${esc(x.usuario)}">🗑 Eliminar</button>`}</td></tr>`,
      ).join("")}</tbody></table></div>
<div class="card peligro-card"><h3 style="margin-top:0">🧹 Limpiar las cuentas de prueba</h3><p class="note">Elimina <b>todas las cuentas de vecinos</b> con sus calificaciones, reseñas y fotos. <b>Tu cuenta y las de administradores no se tocan.</b> Úsalo después de las pruebas para dejar la página limpia. No se puede deshacer.</p><button class="btn peligro-btn" onclick="admLimpiar()">Limpiar cuentas de vecinos…</button></div>`;
    } else {
      const dias = await Nube.admin.porDia(14),
        m = r.metas || {};
      cuerpo = `<h2>Visitas</h2><div class="grid"><div class="card"><div class="big">${r.personas}</div>Personas distintas</div><div class="card"><div class="big">${r.ingresos}</div>Ingresos totales</div><div class="card"><div class="big">${r.cuentas ?? "–"}</div>Cuentas creadas</div><div class="card"><div class="big">${r.resenas}</div>Reseñas publicadas${r.resenas ? ` · ${String(r.promedio).replace(".", ",")} ★` : ""}</div><div class="card"><div class="big">${r.fotos}</div>Fotos publicadas</div></div>
<h3>Últimos 14 días <span class="note">(número = día del mes)</span></h3><div class="card">${graficaDias(dias)}<p class="note">«Personas distintas» cuenta cada navegador una vez; si alguien entra desde dos celulares, cuenta como dos.</p></div>
<h2>Metas</h2>${admin ? "" : `<p class="note">Solo el administrador máster puede cambiar las metas.</p>`}<form class="card formc" onsubmit="admMetas(event)"><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${[["meta_personas", "Personas"], ["meta_ingresos", "Ingresos"], ["meta_resenas", "Reseñas"], ["meta_fotos", "Fotos"]].map(([k, t]) => `<div><label for="${k}">${t}</label><input id="${k}" type="number" min="0" max="1000000" value="${m[k] ?? 0}" ${admin ? "" : "disabled"}></div>`).join("")}</div>${admin ? `<button class="btn" type="submit">Guardar metas</button>` : ""}</form>`;
    }
    box.innerHTML = `${avisoDemo()}${nota ? `<div class="fb okm" role="status">${esc(nota)}</div>` : ""}<p><span class="rol rol-${p.rol}">${ROLES[p.rol]}</span> <button class="btn o" onclick="admRender()">↻ Actualizar</button></p>
<div class="tabs" role="tablist">${tabs.map(([k, t]) => `<button role="tab" aria-selected="${ADM_TAB == k}" class="${ADM_TAB == k ? "on" : ""}" onclick="admTab('${k}')">${t}</button>`).join("")}</div>${cuerpo}`;
  } catch (e) {
    if (e.sesion) box.innerHTML = pedirCuenta(e.message);
    else box.innerHTML = `<div class="fb errm" role="alert">${esc(e.message)}</div><button class="btn" onclick="admRender()">Reintentar</button>`;
  }
}
const admError = (m) => {
  const b = $("#adm");
  if (b) b.insertAdjacentHTML("afterbegin", `<div class="fb errm" role="alert">${esc(m)}</div>`);
};
let admTimer;
/* ---- Actividad: todo lo que hacen las personas (solo administrador máster) ---- */
let ACT = [],
  ACT_F = "todo";
const ACT_TIPOS = { entrada: ["🔑", "Entradas"], registro: ["🆕", "Cuentas nuevas"], taller: ["📝", "Talleres"], foto: ["📷", "Fotos"], resena: ["⭐", "Reseñas"], moderacion: ["🛡️", "Moderación"], rol: ["👥", "Cambios de rol"], solicitud: ["📨", "Solicitudes"] };
function actividadVista() {
  const hoy = new Date().toDateString(),
    h = ACT.filter((a) => new Date(a.creada).toDateString() == hoy),
    pers = new Set(h.map((a) => a.usuario_id).filter(Boolean)).size;
  const L = ACT.filter((a) => ACT_F == "todo" || a.tipo == ACT_F);
  const cnt = (k) => ACT.filter((a) => a.tipo == k).length;
  return `<h2>Actividad de las personas</h2><p class="note">Lo más reciente primero (máximo 400 movimientos). Solo lo ves tú como administrador máster.</p>
<div class="grid"><div class="card"><div class="big">${h.length}</div>Movimientos hoy</div><div class="card"><div class="big">${pers}</div>Personas activas hoy</div><div class="card"><div class="big">${h.filter((a) => a.tipo == "taller").length}</div>Talleres hechos hoy</div></div>
<div class="chips"><button type="button" class="chip ${ACT_F == "todo" ? "on" : ""}" onclick="actFiltro('todo')">Todo <b>${ACT.length}</b></button>${Object.entries(ACT_TIPOS).map(([k, v]) => `<button type="button" class="chip ${ACT_F == k ? "on" : ""}" onclick="actFiltro('${k}')">${v[0]} ${v[1]} <b>${cnt(k)}</b></button>`).join("")}</div>
${L.length ? `<div class="tablaw"><table class="tabla"><thead><tr><th>Cuándo</th><th>Quién</th><th>Qué hizo</th></tr></thead><tbody>${L.map((a) => `<tr><td>${fecha(a.creada)} <span class="note">${new Date(a.creada).toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" })}</span></td><td>${a.perfiles ? `<b>@${esc(a.perfiles.usuario)}</b><br><span class="note">${esc(a.perfiles.nombre)}</span>` : "<span class='note'>(cuenta borrada)</span>"}</td><td>${(ACT_TIPOS[a.tipo] || ["•"])[0]} ${esc(a.detalle)}</td></tr>`).join("")}</tbody></table></div>` : `<p>Todavía no hay movimientos de este tipo.</p>`}`;
}
function actFiltro(k) {
  ACT_F = k;
  admRender();
}
async function admAcc(tabla, id, acc, btn) {
  const item = ADM[tabla].find((x) => x.id == id);
  if (!item) return;
  if (acc == "borrar" && btn && !btn.dataset.seguro) {
    btn.dataset.seguro = 1;
    const ant = btn.textContent;
    btn.textContent = "Toca otra vez para confirmar";
    clearTimeout(admTimer);
    admTimer = setTimeout(() => {
      btn.textContent = ant;
      delete btn.dataset.seguro;
    }, 4000);
    return;
  }
  try {
    if (acc == "borrar") await Nube.admin.borrar(tabla, item);
    else await Nube.admin.aprobar(tabla, id, acc == "publicar");
    admRender(acc == "publicar" ? "Publicado." : acc == "ocultar" ? "Ocultado (ya no se ve en el sitio)." : "Eliminado.");
  } catch (e) {
    if (e.sesion) $("#adm").innerHTML = pedirCuenta(e.message);
    else admError(e.message);
  }
}
function admBorrarUsuario(id, usuario) {
  $("#dc").innerHTML = `<h3 style="margin-top:0">¿Eliminar la cuenta de @${esc(usuario)}?</h3><p>Se borran su contraseña, su perfil, sus calificaciones, reseñas y fotos. <b>No se puede deshacer.</b></p><p><button class="btn peligro-btn" id="bsi" onclick="admBorrarUsuarioOk('${id}')">Sí, eliminar</button> <button class="btn o" onclick="dlg.close()">Cancelar</button></p><div id="bmsg" role="status"></div>`;
  if (!dlg.open) dlg.showModal();
}
async function admBorrarUsuarioOk(id) {
  const b = $("#bsi");
  b.disabled = true;
  try {
    const u = await Nube.admin.borrarUsuario(id);
    dlg.close();
    admRender("Cuenta eliminada" + (typeof u == "string" ? ": @" + u : "") + ".");
  } catch (e) {
    b.disabled = false;
    $("#bmsg").innerHTML = `<p class="fb errm" role="alert">${esc(e.message)}</p>`;
  }
}
function admLimpiar() {
  $("#dc").innerHTML = `<h3 style="margin-top:0">🧹 Limpiar cuentas de prueba</h3><p>Se eliminarán <b>todas las cuentas de vecinos</b> y lo que subieron (calificaciones, reseñas y fotos). Tu cuenta y las de administradores se conservan. <b>No se puede deshacer.</b></p>
<label class="chk"><input type="checkbox" id="lvis"> También reiniciar el conteo de visitas</label>
<label class="chk"><input type="checkbox" id="lact"> También borrar el historial de actividad</label>
<label for="lpal">Para confirmar, escribe <b>BORRAR</b>:</label><input id="lpal" autocomplete="off" placeholder="BORRAR">
<p><button class="btn peligro-btn" id="lsi" onclick="admLimpiarOk()">Eliminar cuentas de vecinos</button> <button class="btn o" onclick="dlg.close()">Cancelar</button></p><div id="lmsg" role="status"></div>`;
  if (!dlg.open) dlg.showModal();
}
async function admLimpiarOk() {
  if ($("#lpal").value.trim().toUpperCase() != "BORRAR") {
    $("#lmsg").innerHTML = `<p class="fb errm" role="alert">Escribe la palabra BORRAR para confirmar.</p>`;
    return;
  }
  const b = $("#lsi");
  b.disabled = true;
  try {
    const n = await Nube.admin.limpiarVecinos($("#lvis").checked, $("#lact").checked);
    dlg.close();
    admRender(`Listo: se eliminaron ${n} cuentas de vecinos y lo que subieron.`);
  } catch (e) {
    b.disabled = false;
    $("#lmsg").innerHTML = `<p class="fb errm" role="alert">${esc(e.message)}</p>`;
  }
}
async function admRol(id, rol, sel) {
  try {
    await Nube.admin.cambiarRol(id, rol);
    admRender("Rol actualizado: " + ROLES[rol] + ".");
  } catch (e) {
    admError(e.message);
    admRender();
  }
}
async function admMetas(ev) {
  ev.preventDefault();
  const m = {};
  ["meta_personas", "meta_ingresos", "meta_resenas", "meta_fotos"].forEach((k) => (m[k] = Math.max(0, parseInt($("#" + k).value, 10) || 0)));
  try {
    await Nube.admin.guardarMetas(m);
    admRender("Metas guardadas.");
  } catch (e) {
    if (e.sesion) $("#adm").innerHTML = pedirCuenta(e.message);
    else admError(e.message);
  }
}
