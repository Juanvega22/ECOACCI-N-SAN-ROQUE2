/* ============================================================
CORE: utilidades, guardado en el navegador (localStorage) y menú.
   Aquí viven $, S (guardar/leer), P (progreso de microtalleres) y ST (estadísticas).
   ============================================================ */

const $ = (s) => document.querySelector(s),
  dlg = $("#dlg");
const S = {
  get(k, d) {
    try {
      return JSON.parse(localStorage.getItem(k)) || d;
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  },
};
let P = S.get("eco_p", {}),
  ST = S.get("eco_s", { visits: 0, evals: 0, pass: 0 });
const save = () => {
  // Con cuenta, las notas viven en la nube (no se mezclan con las de otra persona en el mismo celular)
  if (!(typeof Nube !== "undefined" && Nube.cuenta.actual())) S.set("eco_p", P);
  S.set("eco_s", ST);
};
if (!sessionStorage.getItem?.("v")) {
  try {
    sessionStorage.setItem("v", 1);
  } catch (e) {}
  ST.visits++;
  save();
}
const MENU = [
  ["inicio", "Inicio"],
  ["casa", "Cómo usar"],
  ["reciclar", "Reciclar"],
  ["talleres", "Microtalleres"],
  ["ranking", "Ranking"],
  ["galeria", "Galería"],
  ["resenas", "Reseñas"],
  ["impacto", "Impacto"],
  ["planeta", "Planeta"],
  ["acerca", "Acerca"],
];
$("#nav").innerHTML = MENU.map((x) => `<a href="#${x[0]}" data-r="${x[0]}">${x[1]}</a>`).join("");
