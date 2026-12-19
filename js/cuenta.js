/* ============================================================
CUENTAS: entrar, crear cuenta, perfil y calificaciones (#cuenta).
   · Usuario + contraseña propios de la plataforma (sin Google, sin correo).
   · Roles: usuario · subadmin (Duván) · admin (Jesús). El rol lo da la base de datos, no esta pantalla.
   · Avisos: si eres del equipo, cada ~25 s se revisa si hay fotos o reseñas por aprobar.
   Todo se pide a la nube con Nube.cuenta.xxx(); funciona igual en modo demo.
   ============================================================ */

const U = () => Nube.cuenta.actual();
const esStaff = () => Nube.admin.activa();
const esAdmin = () => !!U() && U().rol == "master_admin" && esStaff(); // administrador máster (con el modo administrador activo)
const esDelEquipo = () => !!U() && (U().rol == "master_admin" || U().rol == "sub_admin"); // tiene rango, esté en el modo que esté
const ROLES = { vecino: "Vecino", sub_admin: "Administrador", master_admin: "Administrador máster" };
let CTAB = "entrar",
  CMODO = "usuario", // con qué rol quiere entrar: «usuario» o «admin»
  CERR = "";

/* ---- Ir a la pantalla de cuenta y volver a donde estabas ---- */
function irCuenta(tab) {
  try {
    sessionStorage.setItem("eco_vuelta", location.hash || "#inicio");
  } catch (e) {}
  if (tab) CTAB = tab;
  dlg.open && dlg.close();
  location.hash = "#cuenta";
  if (document.querySelector("#cform")) render();
}
const pedirCuenta = (txt) =>
  `<div class="card pedir" role="status"><p>🔐 ${txt}</p><button class="btn" onclick="irCuenta('entrar')">Entrar</button><button class="btn y" onclick="irCuenta('crear')">Crear cuenta gratis</button></div>`;

/* ---- Usuario y contraseña aleatorios (para quien no quiere inventarlos) ---- */
const PAL1 = ["verde", "azul", "sol", "luna", "rio", "monte", "brisa", "trebol", "cielo", "tierra"];
const PAL2 = ["colibri", "ceiba", "iguana", "mariposa", "jaguar", "garza", "palma", "ranita", "tucan", "lombriz"];
const alea = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
function generarCuenta() {
  const u = `${PAL1[alea(10)]}_${PAL2[alea(10)]}_${100 + alea(900)}`;
  const A = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let c = "";
  for (let i = 0; i < 10; i++) c += A[alea(A.length)];
  $("#cu").value = u;
  $("#cp").value = c;
  $("#cp").type = "text";
  if (!$("#cn").value.trim()) $("#cn").value = "Vecino " + u.split("_")[2];
  msg("cmsg", "Listo. Anota tu usuario y contraseña (o toma una captura de pantalla): no hay forma de recuperarlas por correo.", true);
}

const limpiarUsuario = (t) => String(t).trim().toLowerCase();
const usuarioValido = (u) => /^[a-z0-9_]{3,20}$/.test(u);

async function cuentaEnviar(ev) {
  ev.preventDefault();
  const crear = CTAB == "crear",
    usuario = limpiarUsuario($("#cu").value),
    clave = $("#cp").value,
    nombre = crear ? $("#cn").value.trim() : "";
  if (!usuarioValido(usuario)) return msg("cmsg", "El usuario debe tener de 3 a 20 letras minúsculas, números o guion bajo (sin espacios ni tildes).", false);
  if (!clave) return msg("cmsg", "Escribe tu contraseña.", false);
  if (crear) {
    if (clave.length < 8) return msg("cmsg", "La contraseña debe tener mínimo 8 caracteres.", false);
    if (nombre.length < 2) return msg("cmsg", "Escribe un nombre o apodo (mínimo 2 letras). Es el que verán en tus reseñas y fotos.", false);
    if (!$("#cok").checked) return msg("cmsg", "Marca la casilla para poder crear la cuenta.", false);
  }
  ocupado("cbtn", true, crear ? "Creando…" : "Entrando…");
  CERR = "";
  try {
    if (crear) {
      await Nube.cuenta.registrar({ usuario, clave, nombre });
      Nube.ponerModo("usuario");
    } else {
      await Nube.cuenta.entrar(usuario, clave);
      const rol = (U() || {}).rol;
      if (CMODO == "admin" && rol != "master_admin" && rol != "sub_admin") {
        // quiso entrar como administrador, pero la cuenta es de usuario: se cierra la sesión
        Nube.cuenta.salir();
        throw Object.assign(new Error("Esta cuenta no es de administrador. Elige «Usuario» para entrar con ella."), { fijo: true });
      }
      Nube.ponerModo(CMODO == "admin" ? "admin" : "usuario");
      window.dispatchEvent(new Event("ecosesion"));
    }
    CTAB = "entrar";
    let v = "#cuenta";
    try {
      v = sessionStorage.getItem("eco_vuelta") || "#cuenta";
      sessionStorage.removeItem("eco_vuelta");
    } catch (e) {}
    location.hash = v == "#cuenta" || v == "#admin" ? "#cuenta" : v;
    if (location.hash == "#cuenta") render();
  } catch (e) {
    CERR = e.message;
    msg("cmsg", e.message, false);
    ocupado("cbtn", false, crear ? "Crear mi cuenta" : CMODO == "admin" ? "Entrar como administrador" : "Entrar como usuario");
  }
}
/* Elegir con qué rol se entra (no vuelve a pintar la pantalla para no borrar lo escrito) */
function cuentaModo(m) {
  CMODO = m;
  CERR = "";
  document.querySelectorAll(".modos .modo").forEach((b) => {
    const on = b.dataset.m == m;
    b.classList.toggle("on", on);
    b.setAttribute("aria-checked", on);
  });
  const b = $("#cbtn");
  if (b) b.textContent = m == "admin" ? "Entrar como administrador" : "Entrar como usuario";
  const h = $("#cmodoh");
  if (h) h.textContent = m == "admin" ? "Acceso del equipo de Cartonet. Tu cuenta debe tener rol de administrador." : "Para hacer microtalleres, subir fotos y escribir reseñas.";
  const c = $("#cmsg");
  if (c) c.innerHTML = "";
}
function cambiarModo() {
  Nube.ponerModo(Nube.modoEquipo() ? "usuario" : "admin");
  window.dispatchEvent(new Event("ecosesion"));
}
function cuentaTab(t) {
  CTAB = t;
  render();
}
function verClave(b) {
  const i = $("#cp");
  i.type = i.type == "password" ? "text" : "password";
  b.textContent = i.type == "password" ? "👁 Ver" : "🙈 Ocultar";
}
async function cuentaClave(ev) {
  ev.preventDefault();
  const a = $("#nc1").value,
    b = $("#nc2").value,
    m = $("#ncm");
  if (a.length < 8) return void (m.innerHTML = `<p class="fb errm" role="alert">La contraseña debe tener al menos 8 caracteres.</p>`);
  if (a != b) return void (m.innerHTML = `<p class="fb errm" role="alert">Las dos contraseñas no coinciden.</p>`);
  $("#ncb").disabled = true;
  try {
    await Nube.cuenta.cambiarClave(a);
    $("#nc1").value = $("#nc2").value = "";
    m.innerHTML = `<p class="fb okm" role="status">Contraseña cambiada. Úsala la próxima vez que entres.</p>`;
  } catch (e) {
    m.innerHTML = `<p class="fb errm" role="alert">${esc(/same|igual/i.test(e.message) ? "La contraseña nueva debe ser distinta a la actual." : e.message)}</p>`;
  }
  $("#ncb").disabled = false;
}
function cuentaSalir() {
  CTAB = "entrar";
  Nube.cuenta.salir();
  location.hash = "#inicio";
}

const formCuenta = () => {
  const crear = CTAB == "crear";
  return `<div class="tabs" role="tablist"><button role="tab" aria-selected="${!crear}" class="${crear ? "" : "on"}" onclick="cuentaTab('entrar')">Entrar</button><button role="tab" aria-selected="${crear}" class="${crear ? "on" : ""}" onclick="cuentaTab('crear')">Crear cuenta</button></div>
<form class="card formc" id="cform" onsubmit="cuentaEnviar(event)" novalidate style="max-width:460px">
${crear ? "" : `<div class="modos" role="radiogroup" aria-label="Entrar como"><button type="button" role="radio" aria-checked="${CMODO == "usuario"}" class="modo ${CMODO == "usuario" ? "on" : ""}" data-m="usuario" onclick="cuentaModo('usuario')">👤<b>Usuario</b><small>Talleres, fotos y reseñas</small></button><button type="button" role="radio" aria-checked="${CMODO == "admin"}" class="modo ${CMODO == "admin" ? "on" : ""}" data-m="admin" onclick="cuentaModo('admin')">🛡️<b>Administrador</b><small>Equipo de Cartonet</small></button></div><p class="note" id="cmodoh">${CMODO == "admin" ? "Acceso del equipo de Cartonet. Tu cuenta debe tener rol de administrador." : "Para hacer microtalleres, subir fotos y escribir reseñas."}</p>`}
${crear ? `<p>Crea tu cuenta con un <b>usuario y contraseña de esta plataforma</b>. <b>No pedimos correo, teléfono ni Google.</b></p><button type="button" class="btn y" onclick="generarCuenta()">🎲 Generar usuario y contraseña por mí</button><label for="cn">Tu nombre o apodo</label><input id="cn" maxlength="40" autocomplete="nickname" placeholder="Ej.: María P.">` : ""}
<label for="cu">Usuario</label><input id="cu" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="ej.: maria_p">
<label for="cp">Contraseña</label><div style="display:flex;gap:8px"><input id="cp" type="password" autocomplete="${crear ? "new-password" : "current-password"}" placeholder="mínimo 8 caracteres" style="flex:1"><button type="button" class="btn o" onclick="verClave(this)">👁 Ver</button></div>
${crear ? `<label class="chk"><input type="checkbox" id="cok"> Acepto que se guarden mi usuario, mi nombre o apodo, mis calificaciones y lo que yo suba (reseñas y fotos). No se guardan datos personales.</label>` : ""}
<button class="btn" id="cbtn" type="submit">${crear ? "Crear mi cuenta" : CMODO == "admin" ? "Entrar como administrador" : "Entrar como usuario"}</button>
<div id="cmsg" role="status">${CERR ? `<div class="fb errm" role="alert">${esc(CERR)}</div>` : ""}</div>
${Nube.modo == "demo" ? `<p class="note">Cuentas de la demostración (contraseña <b>demo</b>): <b>jesus</b> = administrador máster y <b>duvan</b> = administrador. Para usarlas elige «Administrador» arriba. También puedes crear la tuya.</p>` : ""}</form>`;
};

R.cuenta = () => {
  const p = U();
  if (!p) return `<h1>Tu cuenta</h1><p>Con tu cuenta puedes <b>hacer los microtalleres, guardar y ver tus calificaciones, y compartir fotos y reseñas</b>.</p>${avisoDemo()}${formCuenta()}`;
  return `<h1>Hola, ${esc(p.nombre)} 👋</h1><p><span class="rol rol-${p.rol}">${ROLES[p.rol] || p.rol}</span> · usuario <b>${esc(p.usuario)}</b></p>${avisoDemo()}
  ${esDelEquipo() ? `<div class="card modo-card"><p style="margin:0"><b>Modo actual:</b> ${esStaff() ? "🛡️ Administrador" : "👤 Usuario"} · ${p.rol == "master_admin" ? "Tienes todos los permisos." : "Puedes aprobar fotos y reseñas y ver calificaciones; lo demás lo hace el administrador máster."}</p><button class="btn o" onclick="cambiarModo()">Cambiar a modo ${esStaff() ? "usuario" : "administrador"}</button></div>` : ""}
  ${esStaff() ? `<div class="card cta-band" style="margin:12px 0"><h2>Panel del equipo</h2><p id="cpend">Revisando pendientes…</p><p><a class="btn y" href="#admin">Abrir el panel</a></p></div>` : ""}
  <h2>Mis calificaciones</h2><div id="cnotas" class="card">Cargando…</div>
  <details class="card"><summary><b>🔑 Cambiar mi contraseña</b></summary><form class="formc" onsubmit="cuentaClave(event)" novalidate><label for="nc1">Contraseña nueva (mínimo 8 caracteres)</label><input id="nc1" type="password" autocomplete="new-password" minlength="8"><label for="nc2">Repítela</label><input id="nc2" type="password" autocomplete="new-password"><button class="btn" id="ncb" type="submit">Guardar contraseña</button><div id="ncm" role="status"></div></form></details>
  <p><a class="btn" href="#talleres">📝 Hacer un microtaller</a><a class="btn y" href="#ranking">🏆 Ver el ranking</a><button class="btn o" onclick="cuentaSalir()">Cerrar sesión</button></p>`;
};
RH.cuenta = async () => {
  if (!U()) return;
  try {
    const N = await Nube.cuenta.notas(),
      el = $("#cnotas");
    if (!el) return;
    const por = {};
    N.forEach((n) => {
      const q = (por[n.taller] = por[n.taller] || { best: 0, att: 0, last: 0, f: "" });
      q.best = Math.max(q.best, n.puntaje);
      q.att++;
      q.last = n.puntaje;
      q.f = n.creada;
    });
    const ks = Object.keys(por);
    if (!ks.length) {
      el.innerHTML = `<p>Todavía no has hecho ningún microtaller con esta cuenta. ¡Empieza uno y aquí aparecerá tu calificación!</p>`;
    } else {
      const prom = Math.round(ks.reduce((s, k) => s + por[k].best, 0) / ks.length);
      el.innerHTML = `<div class="stat3"><div class="card"><div class="big">${ks.length}/${TW.length}</div>Talleres hechos</div><div class="card"><div class="big">${prom}%</div>Promedio de tus mejores notas</div><div class="card"><div class="big">${ks.filter((k) => por[k].best >= 60).length}</div>Aprobados (≥60%)</div></div>
<div class="tablaw"><table class="tabla"><thead><tr><th>Microtaller</th><th>Mejor nota</th><th>Última</th><th>Intentos</th><th>Fecha</th></tr></thead><tbody>${ks
        .map((k) => `<tr><td>${esc((TW[k] || ["Taller " + k])[0])}</td><td><b>${por[k].best}%</b> ${por[k].best >= 60 ? "✅" : "🔁"}</td><td>${por[k].last}%</td><td>${por[k].att}</td><td>${fecha(por[k].f)}</td></tr>`)
        .join("")}</tbody></table></div>`;
    }
  } catch (e) {
    if ($("#cnotas")) $("#cnotas").innerHTML = `<p class="note">No pude cargar tus calificaciones ahora. ${esc(e.message)}</p>`;
  }
  if (esStaff()) revisarPendientes(true);
};

/* ---- Sincronizar el progreso de los microtalleres con la cuenta ---- */
async function cargarProgreso() {
  if (!U()) {
    P = S.get("eco_p", {});
    return;
  }
  P = {};
  try {
    const N = await Nube.cuenta.notas();
    N.forEach((n) => {
      const k = "t" + n.taller,
        q = P[k] || { best: 0, att: 0, last: 0 };
      P[k] = { best: Math.max(q.best, n.puntaje), att: q.att + 1, last: n.puntaje };
    });
  } catch (e) {}
}

/* ---- Cabecera: chip de usuario y campanita de pendientes ---- */
let PEND = -1,
  avisoTimer = null,
  TITULO0 = document.title;
function pintarChip() {
  const c = $("#chip"),
    p = U();
  if (!c) return;
  const n = Math.max(PEND, 0);
  c.innerHTML = p
    ? `${esStaff() ? `<span class="camp" title="Pendientes por aprobar">🔔${n ? `<i>${n}</i>` : ""}</span>` : ""}<span class="chn">👤 ${esc(p.usuario)}</span>`
    : `<span class="chn">🔐 Entrar</span>`;
  c.setAttribute("aria-label", p ? `Cuenta de ${p.usuario}` : "Entrar o crear cuenta");
  c.href = esStaff() && n ? "#admin" : "#cuenta";
  document.title = n && esStaff() ? `(${n}) ${TITULO0}` : TITULO0;
}
function toast(t) {
  let b = $("#toast");
  if (!b) {
    b = document.createElement("div");
    b.id = "toast";
    b.setAttribute("role", "status");
    document.body.appendChild(b);
  }
  b.textContent = t;
  b.classList.add("on");
  clearTimeout(b._t);
  b._t = setTimeout(() => b.classList.remove("on"), 7000);
}
async function revisarPendientes(silencio) {
  if (!esStaff()) return;
  try {
    const r = await Nube.resumen(),
      f = +r.pendientes_fotos || 0,
      rs = +r.pendientes_resenas || 0,
      n = f + rs;
    if (PEND >= 0 && n > PEND && !silencio) {
      const txt = `🔔 Nuevo por aprobar: ${f ? f + " foto" + (f > 1 ? "s" : "") : ""}${f && rs ? " y " : ""}${rs ? rs + " reseña" + (rs > 1 ? "s" : "") : ""}`;
      toast(txt);
      try {
        if ("Notification" in window && Notification.permission == "granted") new Notification("ECOACCIÓN SAN ROQUE", { body: txt });
      } catch (e) {}
      if (location.hash == "#admin" && typeof admRender == "function") admRender();
    }
    PEND = n;
    pintarChip();
    const c = $("#cpend");
    if (c) c.innerHTML = n ? `Tienes <b>${n}</b> cosa${n > 1 ? "s" : ""} por aprobar (${f} foto${f == 1 ? "" : "s"}, ${rs} reseña${rs == 1 ? "" : "s"}).` : "No hay nada pendiente por aprobar. ✅";
  } catch (e) {}
}
function iniciarAvisos() {
  clearInterval(avisoTimer);
  PEND = -1;
  if (esStaff()) {
    revisarPendientes(true);
    avisoTimer = setInterval(() => {
      if (!document.hidden) revisarPendientes();
    }, 25000);
  }
  pintarChip();
}
function activarNotificaciones() {
  if (!("Notification" in window)) return toast("Este navegador no permite notificaciones.");
  Notification.requestPermission().then((r) => toast(r == "granted" ? "✅ Avisos activados en este dispositivo (con la página abierta)." : "No se activaron los avisos."));
}

window.addEventListener("ecosesion", async () => {
  await cargarProgreso();
  iniciarAvisos();
  render();
});
document.addEventListener("visibilitychange", () => !document.hidden && esStaff() && revisarPendientes());
window.addEventListener("load", async () => {
  await Nube.cuenta.refrescar();
  await cargarProgreso();
  iniciarAvisos();
  if (U()) render();
});

/* ============================================================
RANKING (#ranking): tabla de posiciones de los microtalleres.
   Puntos = suma de la mejor nota de cada taller. Muestra el nombre o apodo, no el usuario de entrada.
   Solo con sesión iniciada; los admin y subadmin no aparecen.
   ============================================================ */
R.ranking = () =>
  U()
    ? `<h1>Ranking de los microtalleres 🏆</h1><p>Mira en qué puesto vas y cómo te va frente a la comunidad. <b>Puntos = suma de tu mejor nota en cada taller</b>: mientras más talleres hagas y mejor te vaya, más subes.</p><div id="rkSum"></div><div id="rkTab" class="card">Cargando ranking…</div><p><a class="btn" href="#talleres">📝 Hacer un microtaller</a> <a class="btn o" href="#cuenta">Mis calificaciones</a></p>`
    : `<h1>Ranking de los microtalleres 🏆</h1>${pedirCuenta("Entra o crea tu cuenta para ver el ranking y tu puesto.")}`;
RH.ranking = async () => {
  if (!U()) return;
  const medalla = (n) => (n == 1 ? "🥇" : n == 2 ? "🥈" : n == 3 ? "🥉" : n);
  try {
    const L = await Nube.cuenta.ranking(),
      yo = L.find((x) => x.es_yo);
    if (!$("#rkTab")) return;
    $("#rkSum").innerHTML = yo
      ? `<div class="stat3"><div class="card"><div class="big">${medalla(yo.puesto)}${yo.puesto > 3 ? "º" : ""}</div>Tu puesto (de ${L.length})</div><div class="card"><div class="big">${yo.puntos}</div>Tus puntos</div><div class="card"><div class="big">${yo.promedio}%</div>Promedio · ${yo.talleres}/${TW.length} talleres</div></div>`
      : U().rol == "vecino"
        ? `<div class="card cta-band"><h2>Todavía no estás en el ranking</h2><p>Haz tu primer microtaller y aparecerás aquí.</p><p><a class="btn y" href="#talleres">Hacer un microtaller</a></p></div>`
        : `<p class="note">Las cuentas del equipo (admin y subadmin) no aparecen en el ranking.</p>`;
    $("#rkTab").innerHTML = L.length
      ? `<div class="tablaw"><table class="tabla rk"><thead><tr><th>Puesto</th><th>Nombre</th><th>Puntos</th><th>Promedio</th><th>Talleres</th>${TW.map((_, i) => `<th title="${esc(TW[i][0])}">T${i + 1}</th>`).join("")}</tr></thead><tbody>${L.map(
          (x) =>
            `<tr class="${x.es_yo ? "yo" : ""}"><td><b>${medalla(x.puesto)}</b></td><td>${esc(x.nombre)}${x.es_yo ? " <span class='rol rol-usuario'>tú</span>" : ""}</td><td><b>${x.puntos}</b></td><td>${x.promedio}%</td><td>${x.talleres}/${TW.length}</td>${TW.map((_, i) => `<td>${x.notas && x.notas[i] != null ? x.notas[i] + "%" : "–"}</td>`).join("")}</tr>`,
        ).join("")}</tbody></table></div><p class="note">${TW.map((t, i) => `T${i + 1} = ${esc(t[0])}`).join(" · ")}</p>`
      : `<p>Todavía nadie ha hecho un microtaller. ¡Sé la primera persona del ranking!</p>`;
  } catch (e) {
    if ($("#rkTab")) $("#rkTab").innerHTML = `<p class="note">No pude cargar el ranking ahora. ${esc(e.message)}</p>`;
  }
};
