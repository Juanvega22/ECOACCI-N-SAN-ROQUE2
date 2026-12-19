/* ============================================================
VISTAS: cada pantalla del sitio es una función dentro del objeto R
   (inicio, reciclar, reutiliza, talleres, galeria, planeta, impacto, acerca).
   El enrutador (app.js) llama a R[ruta]() y pinta el resultado.
   ============================================================ */

const R = {
  inicio: () =>
    `<div class="hero"><div><span class="tag">Sahagún, Córdoba</span><h1>ECOACCIÓN SAN ROQUE</h1><p><b>Pequeñas acciones, grandes cambios.</b></p><p>El futuro de nuestro planeta también depende de las pequeñas decisiones que tomamos cada día. Aprende a reciclar, reutilizar y transformar los residuos en nuevas oportunidades para nuestra comunidad.</p><a class="btn" href="#reciclar">COMENZAR A APRENDER</a><a class="btn y" href="#talleres">EXPLORAR MICRO TALLERES</a><p class="note" style="margin-top:12px">Diseñada y elaborada por <b>Cartonet</b></p></div><div class="card"><h3 style="margin:0">El planeta está en tus manos</h3>${planet()}<p id="pm">${pmsg()}</p><div class="bar"><i style="width:${health()}%"></i></div><p class="note">Salud ambiental: ${health()}% · cambia con tus resultados en los microtalleres.</p></div></div>`,
  reciclar: () =>
    `<h1>Aprende a reciclar</h1><p>Código de colores en Colombia: <span class="bin" style="background:#e8e8e8;color:#222">Blanca</span> aprovechables · <span class="bin" style="background:#2e9e5b;color:#fff">Verde</span> orgánicos · <span class="bin" style="background:#333;color:#fff">Negra</span> no aprovechables.</p><p class="note">Que un material sea aprovechable depende de su estado y de si hay rutas de recolección o gestores en tu zona. Verifica con la empresa de aseo local y el Ministerio de Ambiente.</p>${CATS.map((c) => `<details class="card"><summary>${c[0]}</summary><p>${c[1]}</p></details>`).join("")}<h2>¿ESTO SE PUEDE RECICLAR?</h2><select id="sel" class="opt" aria-label="Selecciona un residuo" style="max-width:420px"><option value="">Selecciona un residuo…</option>${CHK.map((c, i) => `<option value="${i}">${c[0]}</option>`).join("")}</select><div id="res"></div>`,
  talleres: () =>
    TI === null
      ? `<h1>Microtalleres</h1>${U() ? `<p class="note">Sesión: <b>${esc(U().nombre)}</b> · tus calificaciones se guardan en tu cuenta. <a href="#cuenta">Ver mis calificaciones</a></p>` : pedirCuenta("Entra o crea tu cuenta para hacer las evaluaciones y guardar tus calificaciones. Puedes leer los talleres sin cuenta.")}<div class="grid">${TW.map((t, i) => {
          const p = P["t" + i];
          return `<div class="card"><h3>${i + 1}. ${t[0]}</h3><div class="bar"><i style="width:${p ? p.best : 0}%"></i></div><p class="note">${p ? `Mejor: ${p.best}% · ${p.att} intento(s)` : "Sin intentos"}</p><button class="btn" onclick="openT(${i})">${p ? "Repetir" : "Comenzar"}</button></div>`;
        }).join("")}</div>`
      : tallerView(),
  galeria: () => galV(),
  planeta: () => plV(),
  galOld: () =>
    `<h1>Nuestra comunidad en acción</h1><p class="note"><b>Imágenes ilustrativas</b> (no son fotos reales del barrio). Para publicar fotos reales: guarda archivos en <code>/fotos</code> y añádelos a la lista GALERIA del código.</p><div class="grid">${["Barrio San Roque", "Reciclaje", "Papel reciclado", "Materiales reutilizados", "Folletos con QR", "Microtalleres"].map((t, i) => `<button class="tile" style="background:linear-gradient(135deg,hsl(${100 + i * 25},45%,28%),hsl(${130 + i * 25},55%,45%))" onclick="pic(${i})">${["🏘️", "♻️", "📄", "🧴", "📱", "🧑‍🏫"][i]} ${t}<br>(ilustrativa)</button>`).join("")}</div>`,
  // impacto, resenas y admin se definen en js/comunidad.js
  acerca: () =>
    `<h1>Acerca del proyecto</h1><div class="card"><p><b>ECOACCIÓN SAN ROQUE</b> — Pequeñas acciones, grandes cambios. San Roque, Sahagún, Córdoba, Colombia.</p><p><b>Problemática:</b> manejo inadecuado de residuos sólidos y poca información práctica para separarlos.</p><p><b>Objetivo general:</b> promover la educación ambiental comunitaria mediante microtalleres digitales.</p><p><b>Objetivos específicos:</b> enseñar a separar, reutilizar y transformar residuos; evaluar el aprendizaje; motivar acciones en el barrio.</p><p><b>Solución:</b> folletos de material reutilizado con código QR que llevan a esta plataforma.</p><p><b>Impacto esperado:</b> hábitos ambientales y participación comunitaria.</p><p><b>Diseñada y elaborada por:</b> <a href="https://juanvega22.github.io/cartonet/" target="_blank" rel="noopener">Cartonet</a>, emprendimiento de soluciones tecnológicas ambientales.</p></div>`,
};
