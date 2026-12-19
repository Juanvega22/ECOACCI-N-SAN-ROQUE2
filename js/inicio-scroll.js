/* ============================================================
RECORRIDO EN UNA SOLA PÁGINA (pensado para celulares y personas mayores)
   La página se arma como un solo recorrido que se baja con el dedo, en este orden:
   Inicio → Cómo usar → Reciclar → Microtalleres → Ranking → Galería → Reseñas → Impacto → Planeta → Acerca.
   (el orden sale de MENU en js/core.js). Cada parte aparece completa y con una animación suave.
   El menú sigue funcionando: al tocar una opción la página baja hasta esa parte.
   Las demás rutas (#cuenta, #admin) siguen siendo pantallas aparte.
   La lógica de pintar está en js/app.js (renderFlow); aquí solo está el orden, el aviso «Desliza»,
   la animación de aparición y el botón ⬆.
   ============================================================ */

const FLUJO = () => MENU.map((m) => m[0]);

/* El inicio lleva un aviso para que se sepa que se puede seguir bajando */
(function () {
  const base = R.inicio; // portada (hero con el planeta)
  R.inicio = () =>
    base().replace(
      '<p class="note" style="margin-top:12px">Diseñada',
      '<p class="desliza" aria-hidden="true">👇 Desliza hacia abajo para ver todo</p><p class="note" style="margin-top:12px">Diseñada',
    );
})();

/* ---------- Aparición al bajar ---------- */
let HM_IO = null;
function revelar() {
  const els = document.querySelectorAll("#m .rev:not(.vis)");
  if (!els.length) return;
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    els.forEach((e) => e.classList.add("vis"));
    return;
  }
  document.documentElement.classList.add("rev-on");
  HM_IO && HM_IO.disconnect();
  HM_IO = new IntersectionObserver(
    (L) =>
      L.forEach((x) => {
        if (x.isIntersecting) {
          x.target.classList.add("vis");
          HM_IO.unobserve(x.target);
        }
      }),
    { rootMargin: "0px 0px -8% 0px", threshold: 0.02 },
  );
  els.forEach((e) => HM_IO.observe(e));
}

/* ---------- Botón ⬆ para volver arriba ---------- */
(function () {
  const b = document.createElement("button");
  b.id = "toTop";
  b.type = "button";
  b.setAttribute("aria-label", "Volver arriba");
  b.textContent = "⬆";
  b.onclick = () => scrollTo({ top: 0, behavior: "smooth" });
  document.body.appendChild(b);
  const f = () => b.classList.toggle("on", scrollY > 700);
  addEventListener("scroll", f, { passive: true });
  f();
})();
