/* ============================================================
MICROTALLERES (lógica): abre un taller, muestra preguntas, califica
   (ans) y guarda el resultado (finish). Un puntaje >= 60% aprueba.
   ============================================================ */

let TI = null,
  QI = 0,
  AN = [];
function openT(i) {
  TI = i;
  QI = -1;
  AN = [];
  render();
}
/* Barra para pasar de un taller a otro sin salir a la lista.
   El siguiente se habilita cuando terminas el taller actual. */
function tallerNav() {
  const hecho = !!P["t" + TI], ult = TI >= TW.length - 1;
  const ant = TI > 0 ? `<button class="btn o" onclick="openT(${TI - 1})">← Anterior</button>` : `<button class="btn o" disabled>← Anterior</button>`;
  const sig = ult
    ? `<a class="btn ${hecho ? "" : "o dis"}" href="${hecho ? "#ranking" : "javascript:void(0)"}" ${hecho ? "" : 'aria-disabled="true"'}>🏆 Ver ranking</a>`
    : hecho
      ? `<button class="btn" onclick="openT(${TI + 1})">Siguiente taller →</button>`
      : `<button class="btn o" disabled title="Termina este taller para habilitar el siguiente">Siguiente 🔒</button>`;
  return `<div class="tnav">${ant}<span class="note">Taller ${TI + 1} de ${TW.length}${hecho ? " · ✅ completado" : ""}</span>${sig}</div>`;
}
function tallerView() {
  const t = TW[TI],
    q = t[2];
  if (QI < 0)
    return `<button class="btn o" onclick="TI=null;render()">← Todos los talleres</button>${tallerNav()}<h1>${t[0]}</h1><div class="card"><p>${t[1]}</p>${U() ? `<p class="note">Tu calificación se guardará en tu cuenta (<b>${esc(U().usuario)}</b>).</p><button class="btn" onclick="QI=0;render()">Iniciar evaluación</button>` : pedirCuenta("Para hacer la evaluación y guardar tu calificación necesitas tu cuenta (gratis, sin correo).")}</div>`;
  if (QI < q.length) {
    const c = q[QI],
      a = AN[QI];
    return `<h2>Pregunta ${QI + 1} de ${q.length}</h2><div class="bar"><i style="width:${(QI * 100) / q.length}%"></i></div><p><b>${c[0]}</b></p>${c[1].map((o, k) => `<button class="opt ${a != null ? (k == c[2] ? "ok" : k == a ? "no" : "") : ""}" ${a != null ? "disabled" : ""} onclick="ans(${k})">${o}</button>`).join("")}${a != null ? `<div class="fb" role="status">${a == c[2] ? "✅ ¡Correcto! " : "💡 Casi. "}${c[3]}</div><button class="btn" onclick="QI++;render()">${QI == q.length - 1 ? "Ver resultados" : "Siguiente"}</button>` : ""}`;
  }
  const ok = q.filter((c, i) => AN[i] == c[2]).length,
    pc = Math.round((ok * 100) / q.length);
  return `<h1>Resultados</h1><div class="grid"><div class="card"><div class="big">${ok}</div>Correctas</div><div class="card"><div class="big">${q.length - ok}</div>Incorrectas</div><div class="card"><div class="big">${pc}%</div>Calificación</div></div><p>${pc >= 80 ? "¡Excelente! Eres guardián del barrio." : pc >= 60 ? "¡Aprobado! Revisa los errores para mejorar." : "Buen intento. Lee de nuevo el contenido y vuelve a intentarlo: ¡puedes recuperar el planeta!"}</p>${q.map((c, i) => `<div class="fb">${AN[i] == c[2] ? "✅" : "❌"} ${c[0]} — ${c[3]}</div>`).join("")}<div class="card" style="margin-top:12px">${planet()}<p>${pmsg()}</p></div><div class="tnav" style="margin-top:14px"><button class="btn o" onclick="openT(${TI})">↻ Intentarlo otra vez</button>${TI < TW.length - 1 ? `<button class="btn" onclick="openT(${TI + 1})">Siguiente taller →</button>` : `<a class="btn" href="#ranking">🏆 Ver ranking</a>`}</div><button class="btn o" onclick="TI=null;render()">Ver todos los talleres</button>`;
}
function ans(k) {
  AN[QI] = k;
  if (QI == TW[TI][2].length - 1 || false) {
  }
  render();
  const q = TW[TI][2];
  if (QI == q.length - 1) window._last = 1;
}
function finish() {
  const q = TW[TI][2],
    ok = q.filter((c, i) => AN[i] == c[2]).length,
    pc = Math.round((ok * 100) / q.length),
    k = "t" + TI,
    p = P[k] || { best: 0, att: 0 };
  P[k] = { best: Math.max(p.best, pc), last: pc, att: p.att + 1 };
  ST.evals++;
  if (pc >= 60) ST.pass++;
  save();
  if (U())
    Nube.cuenta
      .guardarNota({ taller: TI, correctas: ok, total: q.length, puntaje: pc })
      .then(() => {
        toast("✅ Calificación guardada en tu cuenta");
        if (typeof SEC_T != "undefined") SEC_T.ranking = SEC_T.impacto = 0; // el ranking se vuelve a pedir al llegar a él
      })
      .catch((e) => toast("No se guardó tu calificación: " + e.message));
  render();
}
const _n = () => {};
document.addEventListener(
  "click",
  (e) => {
    if (e.target.textContent == "Ver resultados" && TI !== null) setTimeout(finish, 0);
  },
  true,
);
