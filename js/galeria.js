/* ============================================================
GALERÍA: pinta las fotos, los filtros por categoría, el comparador
   antes/después y la ventana ampliada (zoomP).
   ============================================================ */

let GF = "Todas";
const esc = (s) =>
  String(s == null ? "" : s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
function galV() {
  const L = GAL.filter((p) => GF == "Todas" || p.cat == GF),
    pr = [...new Set(GAL.filter((p) => p.par).map((p) => p.par))].filter(
      (n) =>
        GAL.some((p) => p.par == n && p.cat == "Antes") &&
        GAL.some((p) => p.par == n && p.cat == "Después"),
    );
  return `<h1>San Roque: antes y después</h1><p><b>El planeta es nuestra casa, y nuestro barrio es el lugar donde podemos comenzar a transformarlo.</b></p><div>${["Todas", ...GC].map((c) => `<button class="btn ${GF == c ? "" : "o"}" onclick="GF='${c}';render()">${c}</button>`).join("")}</div>
${GAL.length ? "" : `<p class="note"><b>Aún no hay fotografías reales publicadas.</b> Las tarjetas siguientes son <b>ilustrativas</b>, no son evidencia del barrio.</p>`}
<div class="grid gal">${GAL.length ? L.map((p) => `<button class="tile" style="background:linear-gradient(transparent 45%,#000b),url('${esc(p.url)}') center/cover" onclick="zoomP(${GAL.indexOf(p)})" aria-label="${esc(p.t)}">${esc(p.t)}<br>${esc(p.cat)}</button>`).join("") : GC.map((c, i) => `<div class="tile" style="cursor:default;background:linear-gradient(135deg,hsl(${100 + i * 25},45%,28%),hsl(${130 + i * 25},55%,45%))">${c}<br>(ilustrativa)</div>`).join("")}</div>
${
  pr.length
    ? `<h2>Comparación antes / después</h2>${pr
        .map((n) => {
          const a = GAL.find((p) => p.par == n && p.cat == "Antes"),
            d = GAL.find((p) => p.par == n && p.cat == "Después");
          return `<div class="card"><b>${esc(n)}</b><div style="position:relative;aspect-ratio:4/3;overflow:hidden;border-radius:12px;margin:8px 0"><img alt="Después: ${esc(n)}" src="${esc(d.url)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"><img alt="Antes: ${esc(n)}" src="${esc(a.url)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;clip-path:inset(0 50% 0 0)"><input type="range" min="0" max="100" value="50" aria-label="Deslizar antes y después" style="position:absolute;left:0;right:0;bottom:6px;width:100%" oninput="this.previousElementSibling.style.clipPath='inset(0 '+(100-this.value)+'% 0 0)'"></div><span class="note">Izquierda: antes (${esc(a.date)}) · Derecha: después (${esc(d.date)})</span></div>`;
        })
        .join("")}`
    : ""
}
${comunidadFotosHTML()}`;
}

function zoomP(i) {
  const p = GAL[i],
    n = GAL.length;
  $("#dc").innerHTML =
    `<img src="${esc(p.url)}" alt="${esc(p.t)}" style="width:100%;max-height:60vh;object-fit:contain;background:#0001;border-radius:12px"><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p><p class="note">${[p.cat, p.date, p.loc].filter(Boolean).map(esc).join(" · ")}</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn o" onclick="zoomP(${(i + n - 1) % n})">← Anterior</button><button class="btn o" onclick="zoomP(${(i + 1) % n})">Siguiente →</button></div>`;
  if (!dlg.open) dlg.showModal();
}
