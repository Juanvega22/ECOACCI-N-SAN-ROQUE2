/* ============================================================
PLANETA INTERACTIVO: calcula la "salud ambiental" y dibuja el planeta en SVG
   según los resultados de los microtalleres.
   ============================================================ */

const health = () => {
  let h = 50;
  for (const k in P) {
    h += (P[k].last - 50) / 5;
  }
  return Math.max(0, Math.min(100, Math.round(h)));
};

/* ------------------------------------------------------------
   PLANETA 3D: un globo que gira de verdad (canvas, sin librerías).
   - Continentes, océanos, nubes y casquetes polares se generan con ruido.
   - Con salud alta: verde, nubes blancas, atmósfera azul y aves.
   - Con salud baja: tierra seca, mares turbios, humo y atmósfera naranja.
   - Se puede arrastrar para girarlo. Un satélite ♻️ le da vueltas.
   ------------------------------------------------------------ */
const PLN = { hd: null, rot: 2.3, tex: null, tabs: {}, lut: null, lutH: -99, real: null, tilt: 0.38 };
const PL_LAT = 8.94, PL_LON = -75.45; // Sahagún, Córdoba

function plNoise() {
  const perm = new Uint8Array(512), g = new Float32Array(256);
  let s = 2026;
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 256; i++) { perm[i] = i; g[i] = rnd(); }
  for (let i = 255; i > 0; i--) { const j = (rnd() * (i + 1)) | 0, t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
  for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];
  const h = (x, y, z) => g[perm[perm[perm[x & 255] + (y & 255)] + (z & 255)]];
  const f = (t) => t * t * (3 - 2 * t);
  return (x, y, z) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const xf = f(x - xi), yf = f(y - yi), zf = f(z - zi);
    const a = h(xi, yi, zi), b = h(xi + 1, yi, zi), c = h(xi, yi + 1, zi), d = h(xi + 1, yi + 1, zi);
    const e = h(xi, yi, zi + 1), ff = h(xi + 1, yi, zi + 1), gg = h(xi, yi + 1, zi + 1), hh = h(xi + 1, yi + 1, zi + 1);
    const x1 = a + (b - a) * xf, x2 = c + (d - c) * xf, x3 = e + (ff - e) * xf, x4 = gg + (hh - gg) * xf;
    const y1 = x1 + (x2 - x1) * yf, y2 = x3 + (x4 - x3) * yf;
    return y1 + (y2 - y1) * zf;
  };
}

/* Textura esférica sin costuras: altura del terreno y nubes (valores normalizados) */
function plTex(full = true) {
  if (PLN.tex && (!full || PLN.tex.ht)) return PLN.tex;
  const W = full ? 768 : 512, H = full ? 384 : 256, n = plNoise(), ht = full ? new Float32Array(W * H) : null, cl = new Float32Array(W * H);
  for (let j = 0; j < H; j++) {
    const lat = Math.PI * ((j + 0.5) / H - 0.5), cy = Math.sin(lat), cr = Math.cos(lat);
    for (let i = 0; i < W; i++) {
      const lon = (2 * Math.PI * i) / W, x = cr * Math.cos(lon), z = cr * Math.sin(lon);
      let a = 0, amp = 0.5, fr = 1.35, tot = 0;
      if (full) {
        for (let o = 0; o < 6; o++) { a += amp * n(x * fr + o * 17.3, cy * fr + o * 3.1, z * fr + o * 9.7); tot += amp; amp *= 0.5; fr *= 2.05; }
        ht[j * W + i] = a / tot;
      }
      let c = 0; amp = 0.5; fr = 2.2; tot = 0;
      for (let o = 0; o < 5; o++) { c += amp * n(x * fr + 40 + o * 5.3, cy * fr + 11 + o * 7.1, z * fr + 23 + o * 2.9); tot += amp; amp *= 0.5; fr *= 2.1; }
      cl[j * W + i] = c / tot;
    }
  }
  const norm = (arr) => {
    let m = 0, v = 0;
    for (let i = 0; i < arr.length; i++) m += arr[i];
    m /= arr.length;
    for (let i = 0; i < arr.length; i++) v += (arr[i] - m) * (arr[i] - m);
    const sd = Math.sqrt(v / arr.length) || 1;
    for (let i = 0; i < arr.length; i++) arr[i] = (arr[i] - m) / sd;
  };
  if (full) norm(ht);
  norm(cl);
  return (PLN.tex = { W, H, ht, cl });
}

/* Tablas por píxel del disco (normal, luz, brillo, borde suave) */
function plPix(S) {
  if (PLN.tabs[S]) return PLN.tabs[S];
  const c = S / 2, R = c - 2, H = plTex().H, idx = [];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (x + 0.5 - c) / R, dy = (y + 0.5 - c) / R;
    if (Math.sqrt(dx * dx + dy * dy) < 1 + 0.6 / R) idx.push(y * S + x);
  }
  const n = idx.length, o = { n, pos: new Uint32Array(n), phi: new Float32Array(n), vv: new Float32Array(n), lat: new Float32Array(n), sh: new Float32Array(n), spec: new Float32Array(n), rim: new Float32Array(n), lf: new Float32Array(n), al: new Uint8Array(n) };
  let L = [-0.62, 0.4, 0.67];
  const ll = Math.hypot(...L); L = L.map((v) => v / ll);
  let Hh = [L[0], L[1], L[2] + 1]; const hl = Math.hypot(...Hh); Hh = Hh.map((v) => v / hl);
  for (let k = 0; k < n; k++) {
    const p = idx[k], x = p % S, y = (p / S) | 0;
    let dx = (x + 0.5 - c) / R, dy = (y + 0.5 - c) / R;
    const r = Math.sqrt(dx * dx + dy * dy);
    let nz = Math.sqrt(Math.max(0, 1 - r * r));
    if (r > 1) { dx /= r; dy /= r; nz = 0; }
    const ny = -dy, lm = dx * L[0] + ny * L[1] + nz * L[2];
    o.pos[k] = p;
    const cT = Math.cos(PLN.tilt), sT = Math.sin(PLN.tilt), my = ny * cT + nz * sT, mz = -ny * sT + nz * cT;
    o.phi[k] = Math.atan2(dx, mz);
    o.vv[k] = Math.asin(Math.max(-1, Math.min(1, my))) / Math.PI + 0.5;
    o.lat[k] = Math.abs(my);
    o.sh[k] = 0.07 + 0.93 * Math.pow(Math.max(0, Math.min(1, (lm + 0.08) / 1.08)), 0.8);
    o.spec[k] = Math.pow(Math.max(0, dx * Hh[0] + ny * Hh[1] + nz * Hh[2]), 130);
    o.rim[k] = Math.pow(1 - nz, 2.4);
    o.lf[k] = 0.3 + 0.7 * Math.max(0, Math.min(1, lm * 1.2 + 0.4));
    o.al[k] = Math.max(0, Math.min(255, ((1 - r) * R + 0.5) * 255));
  }
  return (PLN.tabs[S] = o);
}

/* Colores según la salud (tablas de 256 colores para tierra y mar) */
function plLuts(hd) {
  if (PLN.lut && Math.abs(PLN.lutH - hd) < 0.25) return PLN.lut;
  const lush = Math.max(0, Math.min(1, (hd - 15) / 75)), mix = (a, b, t) => a + (b - a) * t;
  const grad = (stops, t) => {
    for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) {
      const a = stops[i - 1], b = stops[i], u = (t - a[0]) / (b[0] - a[0] || 1);
      return [mix(a[1], b[1], u), mix(a[2], b[2], u), mix(a[3], b[3], u)];
    }
    const l = stops[stops.length - 1]; return [l[1], l[2], l[3]];
  };
  const land = new Uint8ClampedArray(768), sea = new Uint8ClampedArray(768);
  const lowL = [mix(176, 46, lush), mix(150, 152, lush), mix(86, 66, lush)];
  const midL = [mix(140, 24, lush), mix(110, 104, lush), mix(72, 52, lush)];
  const stops = [[0, 214, 200, 140], [0.05, ...lowL], [0.6, ...midL], [1.2, 118, 108, 96], [1.7, 150, 146, 140], [2.1, 238, 240, 244]];
  const murk = 1 - lush, deep = [6, 36, 90], shallow = [44, 168, 196], dirty = [78, 92, 64];
  for (let i = 0; i < 256; i++) {
    const e = i / 70, a = grad(stops, e);
    land[i * 3] = a[0]; land[i * 3 + 1] = a[1]; land[i * 3 + 2] = a[2];
    const d = Math.min(1, e / 1.5), s = [mix(shallow[0], deep[0], d), mix(shallow[1], deep[1], d), mix(shallow[2], deep[2], d)];
    sea[i * 3] = mix(s[0], dirty[0], murk * 0.55); sea[i * 3 + 1] = mix(s[1], dirty[1], murk * 0.55); sea[i * 3 + 2] = mix(s[2], dirty[2], murk * 0.55);
  }
  PLN.lutH = hd;
  return (PLN.lut = { land, sea });
}

function plDraw(st, t) {
  if (PLN.real) return plDrawReal(st, t);
  const T = plTex(), W = T.W, ht = T.ht, cl = T.cl, X = st.pix, n = X.n, u32 = st.u32, hd = PLN.hd;
  const { land: LL, sea: SL } = plLuts(hd);
  const lush = Math.max(0, Math.min(1, (hd - 15) / 75)), sm = Math.max(0, Math.min(1, (60 - hd) / 60));
  const sea = 0.38 + (50 - hd) * 0.004, cap = 0.84 + (1 - hd / 100) * 0.1;
  const cthr = 0.5 - sm * 0.85, cmax = 0.9;
  const rot = PLN.rot, rotC = rot * 1.12 + t * 0.00004, kx = W / (2 * Math.PI);
  const gl = [mixc(255, 110, hd / 100), mixc(140, 190, hd / 100), mixc(70, 255, hd / 100)];
  const cw = [mixc(176, 255, 1 - sm), mixc(144, 255, 1 - sm), mixc(112, 255, 1 - sm)];
  const phi = X.phi, vv = X.vv, lat = X.lat, sh = X.sh, spec = X.spec, rim = X.rim, lf = X.lf, al = X.al, pos = X.pos;
  for (let k = 0; k < n; k++) {
    const ph = phi[k], fy = Math.min(T.H - 1.0001, Math.max(0, vv[k] * T.H - 0.5)), y0 = fy | 0, ty = fy - y0, r0 = y0 * W, r1 = r0 + W;
    let fx = (ph + rot) * kx; fx -= Math.floor(fx / W) * W;
    let x0 = fx | 0; const tx = fx - x0, x1 = x0 + 1 === W ? 0 : x0 + 1;
    const a00 = ht[r0 + x0], a10 = ht[r0 + x1], a01 = ht[r1 + x0], a11 = ht[r1 + x1];
    const z = (a00 + (a10 - a00) * tx) * (1 - ty) + (a01 + (a11 - a01) * tx) * ty;
    let r, g, b, oc = 0;
    if (lat[k] > cap + z * 0.03) { const v = 236 + z * 5; r = v; g = v + 7; b = 250; }
    else if (z > sea) { const i = Math.min(255, ((z - sea) * 70) | 0) * 3; r = LL[i]; g = LL[i + 1]; b = LL[i + 2]; }
    else { const i = Math.min(255, ((sea - z) * 70) | 0) * 3; r = SL[i]; g = SL[i + 1]; b = SL[i + 2]; oc = 1; }
    const s = sh[k];
    r = r * s + 3 * (1 - s); g = g * s + 6 * (1 - s); b = b * s + 16 * (1 - s);
    if (oc) { const sp = spec[k] * (60 + 90 * lush); r += sp; g += sp; b += sp * 0.9; }
    // nubes
    let fc = (ph + rotC) * kx; fc -= Math.floor(fc / W) * W;
    const c0 = fc | 0, tc = fc - c0, c1 = c0 + 1 === W ? 0 : c0 + 1;
    const b00 = cl[r0 + c0], b10 = cl[r0 + c1], b01 = cl[r1 + c0], b11 = cl[r1 + c1];
    const cz = (b00 + (b10 - b00) * tc) * (1 - ty) + (b01 + (b11 - b01) * tc) * ty;
    let a = (cz - cthr) / 1.0; a = a <= 0 ? 0 : a >= 1 ? cmax : a * a * (3 - 2 * a) * cmax;
    if (a > 0) { const cs = 0.14 + 0.86 * s; r = r * (1 - a) + cw[0] * cs * a; g = g * (1 - a) + cw[1] * cs * a; b = b * (1 - a) + cw[2] * cs * a; }
    // atmósfera
    const rm = rim[k] * lf[k] * 1.15; r += gl[0] * rm; g += gl[1] * rm; b += gl[2] * rm;
    u32[pos[k]] = (al[k] << 24) | ((b > 255 ? 255 : b) << 16) | ((g > 255 ? 255 : g) << 8) | (r > 255 ? 255 : r);
  }
  st.ctx.putImageData(st.img, 0, 0);
}
const mixc = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));

function plHalo(box, hd) {
  const hue = 20 + hd * 1.7;
  box.style.setProperty("--g1", `hsla(${hue},95%,62%,.55)`);
  box.style.setProperty("--g2", `hsla(${hue},95%,55%,.22)`);
}

/* ---------- Tierra real (texturas NASA) ---------- */
function plLoadReal(done) {
  if (PLN.real) return done(true);
  if (PLN.realTry === false) return done(false);
  const go = () => {
    const T = window.TIERRA;
    if (!T) { PLN.realTry = false; return done(false); }
    const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
    Promise.all([load(T.dia), load(T.agua), load(T.noche)]).then(([d, a, n]) => {
      const grab = (im) => {
        const c = document.createElement("canvas"); c.width = im.width; c.height = im.height;
        const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
        return { w: im.width, h: im.height, d: x.getImageData(0, 0, im.width, im.height).data };
      };
      PLN.real = { dia: grab(d), agua: grab(a), noche: grab(n) };
      done(true);
    }).catch(() => { PLN.realTry = false; done(false); });
  };
  if (window.TIERRA) return go();
  const sc = document.createElement("script");
  sc.src = "js/tierra-tex.js"; sc.onload = go; sc.onerror = () => { PLN.realTry = false; done(false); };
  document.head.appendChild(sc);
}

function plDrawReal(st, t) {
  const Rl = PLN.real, D = Rl.dia, A = Rl.agua, N = Rl.noche, X = st.pix, n = X.n, u32 = st.u32, hd = PLN.hd;
  const C = plTex(false), CW = C.W, CH = C.H, cl = C.cl;
  const up = Math.max(0, Math.min(1, (hd - 50) / 50)), dry = Math.max(0, Math.min(1, (50 - hd) / 50)), sm = Math.max(0, Math.min(1, (60 - hd) / 60));
  const rot = PLN.rot, rotC = rot * 1.1 + t * 0.00004, TP = 1 / (2 * Math.PI);
  const cthr = 0.45 - sm * 0.9, cmax = 0.88;
  const gl = [mixc(255, 110, hd / 100), mixc(140, 190, hd / 100), mixc(70, 255, hd / 100)];
  const cw = [mixc(176, 255, 1 - sm), mixc(144, 255, 1 - sm), mixc(112, 255, 1 - sm)];
  const Wd = D.w, Hd = D.h, dd = D.d, Wa = A.w, Ha = A.h, ad = A.d, Wn = N.w, Hn = N.h, nd = N.d;
  const phi = X.phi, vv = X.vv, sh = X.sh, spec = X.spec, rim = X.rim, lf = X.lf, al = X.al, pos = X.pos;
  for (let k = 0; k < n; k++) {
    let u = (phi[k] + rot) * TP; u -= Math.floor(u);
    const v = vv[k];
    // color del día (bilineal)
    let fx = u * Wd; const x0 = fx | 0, tx = fx - x0, x1 = x0 + 1 >= Wd ? 0 : x0 + 1;
    const fy = Math.min(Hd - 1.001, Math.max(0, v * Hd - 0.5)), y0 = fy | 0, ty = fy - y0;
    const i00 = (y0 * Wd + x0) << 2, i10 = (y0 * Wd + x1) << 2, i01 = ((y0 + 1) * Wd + x0) << 2, i11 = ((y0 + 1) * Wd + x1) << 2;
    const w00 = (1 - tx) * (1 - ty), w10 = tx * (1 - ty), w01 = (1 - tx) * ty, w11 = tx * ty;
    let r = dd[i00] * w00 + dd[i10] * w10 + dd[i01] * w01 + dd[i11] * w11;
    let g = dd[i00 + 1] * w00 + dd[i10 + 1] * w10 + dd[i01 + 1] * w01 + dd[i11 + 1] * w11;
    let b = dd[i00 + 2] * w00 + dd[i10 + 2] * w10 + dd[i01 + 2] * w01 + dd[i11 + 2] * w11;
    // máscara de agua (1 = mar)
    const ax = u * Wa, ax0 = ax | 0, atx = ax - ax0, ax1 = ax0 + 1 >= Wa ? 0 : ax0 + 1;
    const ay = Math.min(Ha - 1.001, Math.max(0, v * Ha - 0.5)), ay0 = ay | 0, aty = ay - ay0;
    const wa = ((ad[(ay0 * Wa + ax0) << 2] * (1 - atx) + ad[(ay0 * Wa + ax1) << 2] * atx) * (1 - aty) + (ad[((ay0 + 1) * Wa + ax0) << 2] * (1 - atx) + ad[((ay0 + 1) * Wa + ax1) << 2] * atx) * aty) / 255;
    const snow = r > 190 && g > 190 && b > 190;
    if (wa > 0.5) {
      // mar: más vivo si hay salud, turbio si no
      r = r * 1.15 + 6; g = g * 1.25 + 14; b = b * 1.2 + 18;
      r = r + (74 - r) * dry * 0.5; g = g + (92 - g) * dry * 0.5; b = b + (60 - b) * dry * 0.5;
    } else if (!snow) {
      // tierra: más verde si hay salud, seca y parda si no
      if (up > 0) { r = r * (1 - 0.1 * up); g = g * (1 + 0.2 * up) + 8 * up; b = b * (1 - 0.1 * up); }
      if (dry > 0) { const gr = r * 0.3 + g * 0.59 + b * 0.11, tr = gr * 1.2 + 34, tg = gr * 0.95 + 12, tb = gr * 0.62; const k2 = dry * 0.85; r += (tr - r) * k2; g += (tg - g) * k2; b += (tb - b) * k2; }
    }
    if (sm > 0) { r += (150 - r) * sm * 0.22; g += (112 - g) * sm * 0.22; b += (78 - b) * sm * 0.22; }
    const s = sh[k];
    // luces de ciudades en la parte oscura
    if (s < 0.45) {
      const nx = u * Wn, nx0 = nx | 0, ntx = nx - nx0, nx1 = nx0 + 1 >= Wn ? 0 : nx0 + 1;
      const ny = Math.min(Hn - 1.001, Math.max(0, v * Hn - 0.5)), ny0 = ny | 0, nty = ny - ny0;
      const nl = ((nd[(ny0 * Wn + nx0) << 2] * (1 - ntx) + nd[(ny0 * Wn + nx1) << 2] * ntx) * (1 - nty) + (nd[((ny0 + 1) * Wn + nx0) << 2] * (1 - ntx) + nd[((ny0 + 1) * Wn + nx1) << 2] * ntx) * nty) / 255;
      var lights = nl * (0.45 - s) / 0.45 * 1.6;
    } else lights = 0;
    r = r * s + 3 * (1 - s); g = g * s + 6 * (1 - s); b = b * s + 16 * (1 - s);
    if (wa > 0.5) { const sp = spec[k] * (45 + 60 * (1 - dry)) * wa; r += sp; g += sp; b += sp * 0.9; }
    // nubes
    let fc = (phi[k] + rotC) * TP; fc -= Math.floor(fc); fc *= CW;
    const c0 = fc | 0, tc = fc - c0, c1 = c0 + 1 === CW ? 0 : c0 + 1;
    const cyy = Math.min(CH - 1.001, Math.max(0, v * CH - 0.5)), cy0 = cyy | 0, tcy = cyy - cy0;
    const q0 = cy0 * CW, q1 = q0 + CW;
    const cz = (cl[q0 + c0] * (1 - tc) + cl[q0 + c1] * tc) * (1 - tcy) + (cl[q1 + c0] * (1 - tc) + cl[q1 + c1] * tc) * tcy;
    let a = cz - cthr; a = a <= 0 ? 0 : a >= 1 ? cmax : a * a * (3 - 2 * a) * cmax;
    if (lights > 0) { const lv = lights * (1 - a * 0.85); r += 255 * lv; g += 196 * lv; b += 120 * lv; }
    if (a > 0) { const cs = 0.14 + 0.86 * s; r = r * (1 - a) + cw[0] * cs * a; g = g * (1 - a) + cw[1] * cs * a; b = b * (1 - a) + cw[2] * cs * a; }
    const rm = rim[k] * lf[k] * 1.15; r += gl[0] * rm; g += gl[1] * rm; b += gl[2] * rm;
    u32[pos[k]] = (al[k] << 24) | ((b > 255 ? 255 : b < 0 ? 0 : b) << 16) | ((g > 255 ? 255 : g < 0 ? 0 : g) << 8) | (r > 255 ? 255 : r < 0 ? 0 : r);
  }
  st.ctx.putImageData(st.img, 0, 0);
  plPin(st, t);
}

/* Marcador de Sahagún sobre el globo */
function plPin(st, t) {
  const S = st.cv.width, R = S / 2 - 2, c = S / 2, la = (PL_LAT * Math.PI) / 180, lo = (PL_LON * Math.PI) / 180;
  const d = lo + Math.PI - PLN.rot, mx = Math.cos(la) * Math.sin(d), my = Math.sin(la), mz = Math.cos(la) * Math.cos(d);
  const cT = Math.cos(PLN.tilt), sT = Math.sin(PLN.tilt), sy = my * cT - mz * sT, sz = my * sT + mz * cT;
  PLN.pin = { z: sz };
  if (sz < 0.04) return;
  const x = c + mx * R, y = c - sy * R, vis = Math.min(1, (sz - 0.04) / 0.3), ctx = st.ctx;
  const ph = (t / 1100) % 1;
  ctx.save(); ctx.globalAlpha = vis;
  ctx.beginPath(); ctx.arc(x, y, 6 + ph * 16, 0, 6.2832); ctx.strokeStyle = `rgba(255,214,74,${0.9 * (1 - ph)})`; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 5.5, 0, 6.2832); ctx.fillStyle = "#ffd23f"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "#fff"; ctx.stroke();
  if (sz > 0.25) {
    ctx.globalAlpha = vis * Math.min(1, (sz - 0.25) / 0.2);
    ctx.font = "700 15px Inter, system-ui, sans-serif"; const w = ctx.measureText("Sahagún").width + 16;
    const lx = x + 11, ly = y - 12; ctx.fillStyle = "rgba(6,18,44,.78)";
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(lx, ly - 13, w, 24, 12) : ctx.rect(lx, ly - 13, w, 24); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillText("Sahagún", lx + 8, ly + 4);
  }
  ctx.restore();
}

function plMount(cv) {
  if (cv.dataset.on) return;
  cv.dataset.on = "1";
  const box = cv.parentElement, S = cv.width, target = +cv.dataset.h;
  if (PLN.hd == null) PLN.hd = 50;
  // estrellas y seres vivos
  let ss = "";
  for (let i = 0; i < 46; i++) ss += `<i class="pl-star" style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${1 + Math.random() * 2}px;height:${1 + Math.random() * 2}px;animation-delay:${(Math.random() * 4).toFixed(2)}s"></i>`;
  box.insertAdjacentHTML("afterbegin", ss);
  if (target >= 70) box.insertAdjacentHTML("beforeend", '<span class="pl-fx f1">🦋</span><span class="pl-fx f2">🕊️</span><span class="pl-fx f3">✨</span><span class="pl-fx f4">🦋</span>');
  const st = { cv, ctx: cv.getContext("2d"), pix: null, drag: false, last: 0, vel: -0.16, px: 0, sat: box.querySelector(".pl-sat"), go: null };
  st.img = st.ctx.createImageData(S, S);
  st.u32 = new Uint32Array(st.img.data.buffer);
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) PLN.hd = target;
  const placeSat = (a) => {
    if (!st.sat) return;
    const th = (-20 * Math.PI) / 180, lx = 48 * Math.cos(a), ly = 13 * Math.sin(a);
    const x = 50 + lx * Math.cos(th) - ly * Math.sin(th), y = 50 + lx * Math.sin(th) + ly * Math.cos(th);
    st.sat.style.left = x + "%"; st.sat.style.top = y + "%";
    st.sat.style.zIndex = Math.sin(a) > 0 ? 5 : 0;
    st.sat.style.transform = `translate(-50%,-50%) scale(${0.85 + 0.2 * Math.sin(a)})`;
  };
  let ang = 0.6;
  const frame = (now) => {
    if (!cv.isConnected) return;
    if (st.last && now - st.last < 32) { requestAnimationFrame(frame); return; }
    const dt = st.last ? Math.min(0.1, (now - st.last) / 1000) : 0.016; st.last = now;
    if (st.go) {
      const k = Math.min(1, (now - st.go.t0) / 1300), e = 1 - Math.pow(1 - k, 3);
      PLN.rot = st.go.from + (st.go.to - st.go.from) * e; if (k >= 1) { st.go = null; st.vel = 0; }
    } else if (!st.drag) { st.vel += (-0.16 - st.vel) * Math.min(1, dt * 1.6); PLN.rot += st.vel * dt; }
    PLN.hd += (target - PLN.hd) * Math.min(1, dt * 1.4);
    if (Math.abs(target - PLN.hd) < 0.05) PLN.hd = target;
    plHalo(box, PLN.hd);
    ang += dt * 0.55; placeSat(ang);
    plDraw(st, now);
    requestAnimationFrame(frame);
  };
  const arrancar = () => {
    if (!cv.isConnected) return;
    st.pix = plPix(S);
    if (!PLN.real) plTex(true); else plTex(false);
    plHalo(box, PLN.hd); placeSat(ang); plDraw(st, 0);
    cv.classList.add("lista");
    if (!reduce) requestAnimationFrame(frame);
  };
  plLoadReal((ok) => { try { arrancar(); } catch (e) { PLN.real = null; PLN.realTry = false; arrancar(); } });
  const hint = box.querySelector(".pl-hint");
  cv.addEventListener("pointerdown", (e) => { st.drag = true; st.go = null; st.px = e.clientX; cv.setPointerCapture(e.pointerId); if (hint) hint.style.opacity = 0; });
  cv.addEventListener("pointermove", (e) => {
    if (!st.drag) return;
    const dx = e.clientX - st.px; st.px = e.clientX;
    PLN.rot -= dx * 0.012; st.vel = Math.max(-4, Math.min(4, -dx * 0.6));
    if (reduce) plDraw(st, 0);
  });
  const up = () => { st.drag = false; };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  const ver = box.querySelector(".pl-ver");
  if (ver) ver.addEventListener("click", () => {
    const base = PL_LON * Math.PI / 180 + Math.PI, TWO = 2 * Math.PI;
    let to = base + Math.round((PLN.rot - base) / TWO) * TWO;
    st.go = { from: PLN.rot, to, t0: performance.now() }; st.drag = false;
    if (hint) hint.style.opacity = 0;
    if (reduce) { PLN.rot = to; plDraw(st, 0); }
  });
}

function planet() {
  const h = health();
  const etq = h >= 80 ? "🌿 Floreciendo" : h >= 60 ? "🌱 Recuperándose" : h >= 40 ? "🌍 En equilibrio" : "🔥 Pide ayuda";
  const ring = (d) => `<svg class="pl-ring ${d}" viewBox="0 0 100 100" aria-hidden="true"><path transform="rotate(-20 50 50)" d="M2 50 A48 13 0 0 ${d === "f" ? 0 : 1} 98 50" fill="none" stroke="rgba(255,255,255,.32)" stroke-width=".5" stroke-dasharray="1.2 1.6"/></svg>`;
  return `<div class="pl" role="img" aria-label="Planeta Tierra con salud ambiental ${h}%">${ring("b")}<div class="pl-halo"></div><canvas class="plc" width="380" height="380" data-h="${h}"></canvas>${ring("f")}<span class="pl-sat" aria-hidden="true">♻️</span><span class="pl-badge">${etq}</span><button class="pl-ver" type="button">📍 Ver Sahagún</button><span class="pl-hint">Arrástralo para girarlo ↔</span></div>`;
}

/* Monta cada planeta que aparezca en pantalla (inicio y resultados de talleres) */
(function () {
  const run = () => document.querySelectorAll("canvas.plc:not([data-on])").forEach(plMount);
  const m = document.getElementById("m") || document.body;
  new MutationObserver(run).observe(m, { childList: true, subtree: true });
  run();
})();

function pmsg() {
  const h = health();
  return h >= 80
    ? "¡Tu planeta florece! Gracias por cuidar el barrio."
    : h >= 60
      ? "Tu planeta se está recuperando. ¡Sigue aprendiendo!"
      : h >= 40
        ? "Tu planeta está en equilibrio. Cada taller lo mejora."
        : "Tu planeta necesita ayuda. Repite los talleres: ¡siempre puedes recuperarlo!";
}
