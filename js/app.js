/* ============================================================
APP: enrutador por hash (#inicio, #talleres…). Cada vez que cambia la URL
   se vuelve a pintar la pantalla con render(). Es lo último que se carga.
   ============================================================ */

/* ---- Recorrido en una sola página ----
   Las partes del menú (FLUJO) se pintan una debajo de otra, cada una en su <section id="s-…">.
   render() solo vuelve a pintar las partes cuyo contenido cambió (así no se pierde lo que la
   persona está haciendo en otra parte). Las rutas que no están en el menú (#cuenta, #admin)
   se muestran como pantalla aparte. */
let REC = false,
  SEC_T = {}, // cuándo se cargaron por última vez los datos de cada parte
  SEC_HTML = {},
  SPY_CUR = null,
  SPY_T = 0;
function irSec(k, suave) {
  const e = k == "inicio" ? null : $("#s-" + k);
  if (!e) scrollTo({ top: 0, behavior: suave ? "smooth" : "auto" });
  else e.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
}
function navOn(k) {
  document.querySelectorAll("nav a").forEach((a) => a.classList.toggle("on", a.dataset.r == k));
}
/* Cuando la persona llega a una parte que trae datos de la nube (ranking, reseñas, fotos…),
   se vuelven a pedir si pasaron más de 15 s, para que vea lo más reciente (por ejemplo su nota recién guardada). */
function refrescarSec(k) {
  if (!RH[k] || k == "casa" || k == "inicio" || !REC) return;
  if (Date.now() - (SEC_T[k] || 0) < 15000) return;
  SEC_T[k] = Date.now();
  RH[k]();
}
function renderFlow() {
  const F = FLUJO(),
    m = $("#m");
  if (!REC) {
    m.innerHTML = F.map((k, i) => `<section class="on rec rev${i ? "" : " rec0"}" id="s-${k}"></section>`).join("");
    SEC_HTML = {};
    REC = true;
  }
  F.forEach((k, i) => {
    const h = R[k]();
    if (h === SEC_HTML[k]) return;
    SEC_HTML[k] = h;
    $("#s-" + k).innerHTML = (i ? `<p class="rec-lab">Parte ${i + 1} de ${F.length}</p>` : "") + h;
    if (RH[k]) RH[k](); // pide a la nube los datos de esta parte
    SEC_T[k] = Date.now();
    if (k == "talleres" && SEC_HTML.__t !== undefined && SEC_HTML.__t !== TI) irSec("talleres", false);
    if (k == "talleres") SEC_HTML.__t = TI;
  });
  revelar();
}
function render() {
  const r = (location.hash || "#inicio").slice(1),
    k = R[r] ? r : null;
  if (!k) {
    REC = false;
    SEC_HTML = {};
    $("#m").innerHTML =
      `<section class="on"><h1>Página no encontrada</h1><p>La ruta no existe.</p><a class="btn" href="#inicio">Ir al inicio</a></section>`;
    return;
  }
  if (FLUJO().includes(k)) {
    renderFlow();
    if (SPY_CUR === null) SPY_CUR = k;
    navOn(SPY_CUR);
  } else {
    REC = false;
    SEC_HTML = {};
    SPY_CUR = null;
    $("#m").innerHTML = `<section class="on">${R[k]()}</section>`;
    if (RH[k]) RH[k](); // pide a la nube los datos de esta pantalla
    navOn(k);
  }
  const s = $("#sel");
  if (s)
    s.onchange = () => {
      const c = CHK[s.value];
      $("#res").innerHTML = c
        ? `<div class="card" role="status"><span class="bin" style="background:${BINS[c[1]][1]};color:${BINS[c[1]][2]}">${BINS[c[1]][0]}</span><p><b>¿Se recicla?</b> ${c[2]}</p><p><b>¿Se reutiliza?</b> ${c[3]}</p><p><b>Error a evitar:</b> ${c[4]}</p></div>`
        : "";
    };
}
function cerrarMenu() {
  document.querySelector("header").classList.remove("open");
  $("#mb").setAttribute("aria-expanded", "false");
}
window.addEventListener("hashchange", () => {
  const r = (location.hash || "#inicio").slice(1),
    enFlujo = !!R[r] && FLUJO().includes(r);
  if (enFlujo) {
    const venia = REC;
    if (r == "talleres") TI = null;
    SPY_CUR = r;
    render();
    refrescarSec(r);
    setTimeout(() => irSec(r, venia), venia ? 0 : 60);
    setTimeout(() => !venia && irSec(r, false), 700); // por si algo cargó y movió la página
  } else {
    TI = null;
    render();
    scrollTo(0, 0);
  }
  cerrarMenu();
});
/* Tocar un enlace del menú o un botón que apunta a una parte: baja suavemente hasta ella */
document.addEventListener("click", (ev) => {
  const a = ev.target.closest && ev.target.closest('a[href^="#"]');
  if (!a || !REC) return;
  const k = a.getAttribute("href").slice(1);
  if (!R[k] || !FLUJO().includes(k) || ev.defaultPrevented || ev.metaKey || ev.ctrlKey) return;
  ev.preventDefault();
  if (dlg.open) dlg.close();
  if (k == "talleres") {
    TI = null;
    render();
  }
  SPY_CUR = k;
  navOn(k);
  history.replaceState(null, "", "#" + k);
  cerrarMenu(); // primero se cierra el menú (cambia la altura del encabezado) y luego se baja
  refrescarSec(k);
  requestAnimationFrame(() => setTimeout(() => irSec(k, true), 30));
});
/* Mientras se baja, el menú marca en qué parte va la persona y la dirección se actualiza */
addEventListener(
  "scroll",
  () => {
    if (!REC || SPY_T) return;
    SPY_T = requestAnimationFrame(() => {
      SPY_T = 0;
      let cur = FLUJO()[0];
      FLUJO().forEach((k) => {
        const e = $("#s-" + k);
        if (e && e.getBoundingClientRect().top <= 150) cur = k;
      });
      if (cur !== SPY_CUR) {
        SPY_CUR = cur;
        navOn(cur);
        history.replaceState(null, "", "#" + cur);
        refrescarSec(cur);
      }
    });
  },
  { passive: true },
);
$("#mb").onclick = () => {
  const h = document.querySelector("header");
  const o = h.classList.toggle("open");
  $("#mb").setAttribute("aria-expanded", o);
};
dlg.addEventListener("close", () => {
  $("#dc").innerHTML = "";
});
Nube.contarVisita(); // suma 1 ingreso por sesión (no cuenta el panel #admin)
render();
(function () {
  const r = (location.hash || "#inicio").slice(1);
  if (REC && r != "inicio" && FLUJO().includes(r)) {
    setTimeout(() => irSec(r, false), 80);
    setTimeout(() => irSec(r, false), 900);
  }
})();

// Botón "← Volver a Cartonet": si el sitio está dentro de Cartonet vuelve a su inicio
(function () {
  var a = document.getElementById("volverC");
  if (a && /\/ecoaccion\/(index\.html)?$/.test(location.pathname)) a.href = "../index.html";
})();
