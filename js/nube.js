/* ============================================================
NUBE: todo lo que habla con la base de datos.
   Dos modos con la MISMA interfaz (objeto Nube):
     · REMOTO  → Supabase (si js/config.js tiene url y key). Usa fetch a su API REST.
     · DEMO    → guarda en el navegador (localStorage), para probar sin conectar nada.
   Las pantallas (comunidad.js) solo llaman a Nube.xxx(), no saben cuál modo se usa.
   ============================================================ */

const Nube = (() => {
  const CFG = window.ECO_CFG || {};
  const URL_ = (CFG.url || "").replace(/\/+$/, "");
  const REMOTO = !!(URL_ && CFG.key);
  const lsGet = (k, d) => {
    try {
      const v = JSON.parse(localStorage.getItem(k));
      return v == null ? d : v;
    } catch (e) {
      return d;
    }
  };
  const lsSet = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
      return true;
    } catch (e) {
      return false;
    }
  };
  /* Modo con el que entró alguien del equipo: «admin» (ve el panel) o «usuario» (ve la página como cualquier persona).
     Solo cambia lo que se muestra; los permisos de verdad los pone la base de datos según el rol. */
  const MK = "eco_modo";
  const modoEquipo = () => {
    try {
      return localStorage.getItem(MK) !== "usuario";
    } catch (e) {
      return true;
    }
  };
  const ponerModo = (m) => {
    try {
      localStorage.setItem(MK, m == "usuario" ? "usuario" : "admin");
    } catch (e) {}
  };
  const uid = () => {
    if (crypto.randomUUID) return crypto.randomUUID();
    const b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 15) | 64;
    b[8] = (b[8] & 63) | 128;
    const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  };
  const visitante = () => {
    let v = lsGet("eco_vid", null);
    if (!v) {
      v = uid();
      lsSet("eco_vid", v);
    }
    return v;
  };

  /* ---------- Comprimir la foto antes de subirla (ahorra datos del celular) ---------- */
  async function comprimir(file, max = 1280, calidad = 0.82) {
    if (!file || !/^image\//.test(file.type)) throw new Error("Elige un archivo de imagen (JPG, PNG o WEBP).");
    let src, w, h;
    try {
      src = await createImageBitmap(file, { imageOrientation: "from-image" });
      w = src.width;
      h = src.height;
    } catch (e) {
      src = await new Promise((ok, mal) => {
        const im = new Image();
        im.onload = () => ok(im);
        im.onerror = () => mal(new Error("No pude leer esa imagen. Prueba con otra foto (JPG o PNG)."));
        im.src = URL.createObjectURL(file);
      });
      w = src.naturalWidth;
      h = src.naturalHeight;
    }
    const k = Math.min(1, max / Math.max(w, h));
    const c = document.createElement("canvas");
    c.width = Math.round(w * k);
    c.height = Math.round(h * k);
    const x = c.getContext("2d");
    x.fillStyle = "#fff";
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(src, 0, 0, c.width, c.height);
    const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", calidad));
    if (!blob) throw new Error("No pude preparar la foto. Prueba con otra.");
    return blob;
  }
  const blobADataUrl = (b) =>
    new Promise((ok, mal) => {
      const r = new FileReader();
      r.onload = () => ok(r.result);
      r.onerror = mal;
      r.readAsDataURL(b);
    });

  /* ====================== MODO REMOTO (Supabase) ====================== */
  const SK = "eco_ses"; // sesión: { at, rt, exp, perfil:{id,usuario,nombre,rol} }
  const DOM = CFG.dominio || "gmail.com"; // dominio interno para el "correo" de cada usuario (no se envía ningún correo)
  let ses = lsGet(SK, null);
  const avisarSesion = () => {
    try {
      window.dispatchEvent(new Event("ecosesion"));
    } catch (e) {}
  };
  const ponerSes = (d) => {
    ses = d;
    if (d) lsSet(SK, d);
    else localStorage.removeItem(SK);
  };
  const correoDe = (u) => `eco.${u}@${DOM}`;
  const erroresAuth = (m, def) => {
    m = String(m || "").toLowerCase();
    if (/already|registered|exists/.test(m)) return "Ese usuario ya existe. Elige otro o entra con tu contraseña.";
    if (/invalid login|invalid_credentials|credentials/.test(m)) return "Usuario o contraseña incorrectos.";
    if (/password/.test(m) && /(short|least|weak|characters)/.test(m)) return "La contraseña es muy corta o muy débil (mínimo 8 caracteres).";
    if (/rate|too many|seconds/.test(m)) return "Demasiados intentos seguidos. Espera un minuto e inténtalo otra vez.";
    if (/email.*(invalid|not allowed)|invalid.*email/.test(m)) return "Supabase rechazó el usuario. Avísale al administrador (ver guía: dominio de correo interno).";
    if (/signups? (not allowed|disabled)/.test(m)) return "El registro está desactivado en Supabase (Authentication → Sign In / Providers → Allow new users).";
    return def || "No pude completar la operación. " + (m ? "(" + m.slice(0, 120) + ")" : "");
  };
  async function authFetch(ruta, cuerpo) {
    let r;
    try {
      r = await fetch(URL_ + ruta, {
        method: "POST",
        headers: { apikey: CFG.key, "Content-Type": "application/json" },
        body: JSON.stringify(cuerpo),
      });
    } catch (e) {
      throw new Error("No hay conexión con el servidor. Revisa tu internet e inténtalo otra vez.");
    }
    let d = null;
    try {
      d = await r.json();
    } catch (e) {}
    if (!r.ok) throw new Error(erroresAuth((d && (d.msg || d.error_description || d.message || d.error_code || d.error)) || r.status));
    return d;
  }
  async function tokenAct() {
    if (!ses) return null;
    if (Date.now() > ses.exp - 60000) {
      try {
        const d = await authFetch("/auth/v1/token?grant_type=refresh_token", { refresh_token: ses.rt });
        ponerSes({ ...ses, at: d.access_token, rt: d.refresh_token || ses.rt, exp: Date.now() + (d.expires_in || 3600) * 1000 });
      } catch (e) {
        if (!/conexi/.test(e.message)) {
          ponerSes(null);
          avisarSesion();
        }
        return ses ? ses.at : null;
      }
    }
    return ses ? ses.at : null;
  }
  async function http(ruta, { metodo = "GET", cuerpo, admin = false, extra = {}, crudo = false } = {}) {
    const tk = await tokenAct();
    if (admin && !tk) {
      const e = new Error("Tu sesión venció. Entra de nuevo.");
      e.sesion = true;
      throw e;
    }
    const h = { apikey: CFG.key, ...extra };
    // Las claves nuevas "sb_publishable_…" NO se mandan en Authorization (solo en apikey).
    // Se manda Authorization con la sesión de la persona o con la clave anon antigua (JWT "eyJ…").
    if (tk) h.Authorization = "Bearer " + tk;
    else if (/^eyJ/.test(CFG.key)) h.Authorization = "Bearer " + CFG.key;
    let body = cuerpo;
    if (cuerpo !== undefined && !crudo) {
      h["Content-Type"] = "application/json";
      body = JSON.stringify(cuerpo);
    }
    let r;
    try {
      r = await fetch(URL_ + ruta, { method: metodo, headers: h, body });
    } catch (e) {
      throw new Error("No hay conexión con el servidor. Revisa tu internet e inténtalo otra vez.");
    }
    if (r.status === 401 && tk) {
      ponerSes(null);
      avisarSesion();
      const e = new Error("Tu sesión venció. Entra de nuevo.");
      e.sesion = true;
      throw e;
    }
    if (!r.ok) {
      let m = "";
      try {
        m = (await r.json()).message || "";
      } catch (e) {}
      if (r.status === 403 || /row-level security|permission denied/i.test(m)) throw new Error("Tu rango no permite hacer esto (ver permisos en la guía). Si deberías poder, cierra sesión y vuelve a entrar.");
      throw new Error(m || "El servidor respondió con error " + r.status + ".");
    }
    const t = await r.text();
    return t ? JSON.parse(t) : null;
  }
  const fotoUrl = (f) => `${URL_}/storage/v1/object/public/fotos/${f}`;

  const remoto = {
    modo: "remoto",
    async registrarVisita() {
      await http("/rest/v1/visitas", { metodo: "POST", cuerpo: { visitante: visitante() }, extra: { Prefer: "return=minimal" } });
    },
    resumen: () => http("/rest/v1/rpc/resumen", { metodo: "POST", cuerpo: {} }),
    resenas: () =>
      http("/rest/v1/resenas?select=id,nombre,estrellas,comentario,creada&aprobada=eq.true&order=creada.desc&limit=100"),
    crearResena: (r) =>
      http("/rest/v1/resenas", { metodo: "POST", cuerpo: r, extra: { Prefer: "return=minimal" } }),
    async fotos() {
      const L = await http(
        "/rest/v1/fotos?select=id,nombre,titulo,descripcion,categoria,archivo,creada&aprobada=eq.true&order=creada.desc&limit=60",
      );
      return L.map((f) => ({ ...f, url: fotoUrl(f.archivo) }));
    },
    async subirFoto(blob, meta) {
      const archivo = uid() + ".jpg";
      await http("/storage/v1/object/fotos/" + archivo, {
        metodo: "POST",
        cuerpo: blob,
        crudo: true,
        extra: { "Content-Type": "image/jpeg", "x-upsert": "false" },
      });
      await http("/rest/v1/fotos", {
        metodo: "POST",
        cuerpo: { ...meta, archivo },
        extra: { Prefer: "return=minimal" },
      });
    },
    cuenta: {
      actual: () => (ses && ses.perfil) || null,
      async registrar({ usuario, clave, nombre }) {
        const d = await authFetch("/auth/v1/signup", { email: correoDe(usuario), password: clave, data: { usuario, nombre } });
        if (!d.access_token)
          throw new Error("La cuenta se creó, pero Supabase pide confirmar por correo. Pide al administrador desactivar «Confirm email» (ver guía).");
        ponerSes({ at: d.access_token, rt: d.refresh_token, exp: Date.now() + (d.expires_in || 3600) * 1000, perfil: null });
        await remoto.cuenta.cargarPerfil((d.user && d.user.id) || null);
        avisarSesion();
      },
      async entrar(usuario, clave) {
        const d = await authFetch("/auth/v1/token?grant_type=password", { email: correoDe(usuario), password: clave });
        ponerSes({ at: d.access_token, rt: d.refresh_token, exp: Date.now() + (d.expires_in || 3600) * 1000, perfil: null });
        await remoto.cuenta.cargarPerfil((d.user && d.user.id) || null);
        http("/rest/v1/rpc/registrar_entrada", { metodo: "POST", cuerpo: {}, admin: true }).catch(() => {}); // deja constancia en la actividad
        avisarSesion();
      },
      async cargarPerfil(id) {
        const L = await http(`/rest/v1/perfiles?select=id,usuario,nombre,rol${id ? "&id=eq." + id : ""}&limit=1`, { admin: true });
        if (!L || !L[0]) {
          ponerSes(null);
          throw new Error("La cuenta existe pero no tiene perfil. Ejecuta el archivo sql/supabase-setup.sql en Supabase.");
        }
        ponerSes({ ...ses, perfil: L[0] });
        return L[0];
      },
      async cambiarClave(nueva) {
        await http("/auth/v1/user", { metodo: "PUT", cuerpo: { password: nueva }, admin: true });
      },
      async refrescar() {
        // Al abrir la página: vuelve a leer el perfil (por si el rol cambió o la cuenta se borró)
        if (!ses || !ses.perfil) return;
        try {
          await remoto.cuenta.cargarPerfil(ses.perfil.id);
        } catch (e) {
          if (e.sesion) ponerSes(null);
        }
      },
      salir() {
        ponerSes(null);
        avisarSesion();
      },
      async notas() {
        return http("/rest/v1/calificaciones?select=taller,correctas,total,puntaje,creada&order=creada.asc&limit=500", { admin: true });
      },
      async guardarNota(n) {
        await http("/rest/v1/calificaciones", { metodo: "POST", cuerpo: n, admin: true, extra: { Prefer: "return=minimal" } });
      },
      ranking: () => http("/rest/v1/rpc/ranking", { metodo: "POST", cuerpo: {}, admin: true }),
    },
    admin: {
      activa: () => !!(ses && ses.perfil && (ses.perfil.rol == "master_admin" || ses.perfil.rol == "sub_admin") && modoEquipo()),
      async lista(tabla) {
        const sel = tabla == "fotos" ? "*,perfiles(usuario)" : "*,perfiles(usuario)";
        const L = await http(`/rest/v1/${tabla}?select=${encodeURIComponent(sel)}&order=creada.desc&limit=200`, { admin: true });
        return tabla == "fotos" ? L.map((f) => ({ ...f, url: fotoUrl(f.archivo) })) : L;
      },
      aprobar: (tabla, id, v) =>
        http(`/rest/v1/${tabla}?id=eq.${encodeURIComponent(id)}`, {
          metodo: "PATCH",
          cuerpo: { aprobada: v },
          admin: true,
          extra: { Prefer: "return=minimal" },
        }),
      async borrar(tabla, item) {
        await http(`/rest/v1/${tabla}?id=eq.${encodeURIComponent(item.id)}`, { metodo: "DELETE", admin: true, extra: { Prefer: "return=minimal" } });
        if (tabla == "fotos")
          try {
            await http("/storage/v1/object/fotos/" + item.archivo, { metodo: "DELETE", admin: true });
          } catch (e) {}
      },
      porDia: (n) => http("/rest/v1/rpc/visitas_por_dia", { metodo: "POST", cuerpo: { dias: n }, admin: true }),
      guardarMetas: (m) =>
        http("/rest/v1/ajustes", {
          metodo: "POST",
          admin: true,
          cuerpo: Object.entries(m).map(([clave, valor]) => ({ clave, valor })),
          extra: { Prefer: "resolution=merge-duplicates,return=minimal" },
        }),
      usuarios: () => http("/rest/v1/perfiles?select=id,usuario,nombre,rol,creada&order=creada.desc&limit=500", { admin: true }),
      cambiarRol: (id, rol) =>
        http(`/rest/v1/perfiles?id=eq.${encodeURIComponent(id)}`, { metodo: "PATCH", cuerpo: { rol }, admin: true, extra: { Prefer: "return=minimal" } }),
      async borrarArchivos(filtro) {
        // Borra del almacenamiento las fotos que cumplan el filtro (la base de datos no puede hacerlo sola)
        try {
          const L = await http(`/rest/v1/fotos?select=archivo&${filtro}`, { admin: true });
          for (const f of L || []) {
            try {
              await http("/storage/v1/object/fotos/" + f.archivo, { metodo: "DELETE", admin: true });
            } catch (e) {}
          }
        } catch (e) {}
      },
      async borrarUsuario(id) {
        await remoto.admin.borrarArchivos("usuario_id=eq." + encodeURIComponent(id));
        return http("/rest/v1/rpc/borrar_usuario", { metodo: "POST", cuerpo: { p_id: id }, admin: true });
      },
      async limpiarVecinos(visitas, actividad) {
        const U = await remoto.admin.usuarios(),
          ids = U.filter((x) => x.rol == "vecino").map((x) => x.id);
        if (ids.length) await remoto.admin.borrarArchivos("usuario_id=in.(" + ids.join(",") + ")");
        await remoto.admin.borrarArchivos("usuario_id=is.null");
        return http("/rest/v1/rpc/limpiar_cuentas_vecinos", { metodo: "POST", cuerpo: { p_visitas: !!visitas, p_actividad: !!actividad }, admin: true });
      },
      notasTodas: () =>
        http("/rest/v1/calificaciones?select=taller,correctas,total,puntaje,creada,usuario_id,perfiles(usuario,nombre)&order=creada.desc&limit=1000", { admin: true }),
      actividad: () => http("/rest/v1/activity_logs?select=id,tipo,detalle,creada,usuario_id,perfiles(usuario,nombre)&order=creada.desc&limit=400", { admin: true }),
    },
  };

  /* ====================== MODO DEMO (localStorage) ====================== */
  // Todo se guarda en el navegador de quien prueba. Cuentas de ejemplo: jesus (admin) y duvan (subadmin), clave «demo».
  const DK = "eco_demo",
    UK = "eco_demo_us",
    SDK = "eco_demo_ses";
  const D = () => {
    const d = lsGet(DK, { resenas: [], fotos: [], visitas: [], metas: {}, notas: [] });
    d.notas = d.notas || [];
    return d;
  };
  const guardarD = (d) => {
    if (!lsSet(DK, d)) throw new Error("El navegador se quedó sin espacio para la demostración. Borra alguna foto en el panel.");
  };
  const METAS0 = { meta_ingresos: 100, meta_personas: 50, meta_resenas: 20, meta_fotos: 20 };
  const US = () => {
    const u = lsGet(UK, null);
    if (u) return u;
    const base = {
      jesus: { id: uid(), usuario: "jesus", nombre: "Jesús (admin demo)", clave: "demo", rol: "master_admin", creada: new Date().toISOString() },
      duvan: { id: uid(), usuario: "duvan", nombre: "Duván (administrador demo)", clave: "demo", rol: "sub_admin", creada: new Date().toISOString() },
    };
    lsSet(UK, base);
    return base;
  };
  const yo = () => {
    const k = lsGet(SDK, null);
    const u = k && US()[k];
    return u ? { id: u.id, usuario: u.usuario, nombre: u.nombre, rol: u.rol } : null;
  };
  const staffD = () => {
    const p = yo();
    return !!p && (p.rol == "master_admin" || p.rol == "sub_admin") && modoEquipo();
  };
  const actD = (tipo, detalle, uid_) => {
    const d = D();
    d.act = d.act || [];
    d.act.push({ id: uid(), tipo, detalle, usuario_id: uid_ || (yo() || {}).id || null, t: Date.now() });
    guardarD(d);
  };
  const necesitaStaff = () => {
    if (!staffD()) throw Object.assign(new Error("Tu sesión venció. Entra de nuevo."), { sesion: true });
  };
  const necesitaCuenta = () => {
    const p = yo();
    if (!p) throw new Error("Entra con tu cuenta para hacer esto.");
    return p;
  };
  const ROL_TXT = { vecino: "Vecino", sub_admin: "Administrador", master_admin: "Administrador máster" };
  const demo = {
    modo: "demo",
    async registrarVisita() {
      const d = D();
      d.visitas.push({ v: visitante(), t: Date.now() });
      guardarD(d);
    },
    async resumen() {
      const d = D(),
        ap = d.resenas.filter((r) => r.aprobada);
      return {
        ingresos: d.visitas.length,
        personas: new Set(d.visitas.map((x) => x.v)).size,
        cuentas: Object.keys(US()).length,
        resenas: ap.length,
        fotos: d.fotos.filter((f) => f.aprobada).length,
        promedio: ap.length ? Math.round((ap.reduce((s, r) => s + r.estrellas, 0) / ap.length) * 10) / 10 : 0,
        pendientes_resenas: d.resenas.length - ap.length,
        pendientes_fotos: d.fotos.filter((f) => !f.aprobada).length,
        metas: { ...METAS0, ...d.metas },
      };
    },
    async resenas() {
      return D().resenas.filter((r) => r.aprobada).sort((a, b) => b.t - a.t).map((r) => ({ ...r, creada: new Date(r.t).toISOString() }));
    },
    async crearResena(r) {
      const p = necesitaCuenta(),
        d = D();
      d.resenas.push({ ...r, nombre: p.nombre, usuario_id: p.id, id: uid(), aprobada: false, t: Date.now() });
      guardarD(d);
    },
    async fotos() {
      return D().fotos.filter((f) => f.aprobada).sort((a, b) => b.t - a.t).map((f) => ({ ...f, creada: new Date(f.t).toISOString() }));
    },
    async subirFoto(blob, meta) {
      const p = necesitaCuenta(),
        url = await blobADataUrl(blob),
        d = D();
      d.fotos.push({ ...meta, nombre: p.nombre, usuario_id: p.id, id: uid(), url, archivo: "demo", aprobada: false, t: Date.now() });
      guardarD(d);
    },
    cuenta: {
      actual: yo,
      async registrar({ usuario, clave, nombre }) {
        const u = US();
        if (u[usuario]) throw new Error("Ese usuario ya existe. Elige otro o entra con tu contraseña.");
        u[usuario] = { id: uid(), usuario, nombre, clave, rol: "vecino", creada: new Date().toISOString() };
        lsSet(UK, u);
        lsSet(SDK, usuario);
        avisarSesion();
      },
      async entrar(usuario, clave) {
        const u = US()[usuario];
        if (!u || u.clave !== clave) throw new Error("Usuario o contraseña incorrectos." + " (Demo: jesus / demo)");
        lsSet(SDK, usuario);
        try {
          actD("entrada", "Inició sesión", u.id);
        } catch (e) {}
        avisarSesion();
      },
      async cambiarClave(nueva) {
        const u = US(),
          k = lsGet(SDK, null);
        if (!k || !u[k]) throw new Error("Entra con tu cuenta para hacer esto.");
        u[k].clave = nueva;
        lsSet(UK, u);
      },
      async refrescar() {},
      salir() {
        localStorage.removeItem(SDK);
        avisarSesion();
      },
      async notas() {
        const p = necesitaCuenta();
        return D().notas.filter((n) => n.usuario_id == p.id).map((n) => ({ ...n, creada: new Date(n.t).toISOString() }));
      },
      async guardarNota(n) {
        const p = necesitaCuenta(),
          d = D();
        d.notas.push({ ...n, usuario_id: p.id, t: Date.now() });
        guardarD(d);
      },
      async ranking() {
        const p = necesitaCuenta(),
          U_ = US(),
          byId = {};
        Object.values(U_).forEach((x) => (byId[x.id] = x));
        const por = {};
        D().notas.forEach((n) => {
          const u = byId[n.usuario_id];
          if (!u || u.rol != "vecino") return;
          const q = (por[u.id] = por[u.id] || { nombre: u.nombre, id: u.id, notas: {} });
          q.notas[n.taller] = Math.max(q.notas[n.taller] || 0, n.puntaje);
        });
        const L = Object.values(por).map((q) => {
          const v = Object.values(q.notas);
          return { nombre: q.nombre, es_yo: q.id == p.id, talleres: v.length, puntos: v.reduce((a, b) => a + b, 0), promedio: Math.round(v.reduce((a, b) => a + b, 0) / v.length), notas: q.notas };
        });
        L.sort((a, b) => b.puntos - a.puntos || b.talleres - a.talleres || a.nombre.localeCompare(b.nombre));
        let pos = 0;
        return L.map((x, i) => ((i == 0 || x.puntos != L[i - 1].puntos || x.talleres != L[i - 1].talleres) && (pos = i + 1), { ...x, puesto: pos }));
      },
    },
    admin: {
      activa: staffD,
      async lista(tabla) {
        necesitaStaff();
        const U = US(),
          byId = {};
        Object.values(U).forEach((x) => (byId[x.id] = x));
        return D()[tabla].slice().sort((a, b) => b.t - a.t).map((x) => ({ ...x, creada: new Date(x.t).toISOString(), perfiles: byId[x.usuario_id] ? { usuario: byId[x.usuario_id].usuario } : null }));
      },
      async aprobar(tabla, id, v) {
        necesitaStaff();
        if (!v && yo().rol != "master_admin") throw new Error("Solo el administrador máster puede ocultar o rechazar.");
        const d = D();
        const x = d[tabla].find((y) => y.id == id);
        if (x) x.aprobada = v;
        guardarD(d);
        actD("moderacion", `${v ? "Aprobó" : "Ocultó"} ${tabla == "fotos" ? "la foto «" + ((x && x.titulo) || "") + "»" : "una reseña"} de ${(x && x.nombre) || "alguien"}`);
      },
      async borrar(tabla, item) {
        necesitaStaff();
        if (yo().rol != "master_admin") throw new Error("Solo el administrador máster puede borrar.");
        const d = D();
        d[tabla] = d[tabla].filter((y) => y.id != item.id);
        guardarD(d);
        actD("moderacion", `Eliminó ${tabla == "fotos" ? "la foto «" + (item.titulo || "") + "»" : "una reseña"} de ${item.nombre || "alguien"}`);
      },
      async porDia(n) {
        necesitaStaff();
        const d = D(),
          fmt = (t) => new Date(t - 5 * 3600e3).toISOString().slice(0, 10),
          hoy = Date.now(),
          out = [];
        for (let i = n - 1; i >= 0; i--) {
          const dia = fmt(hoy - i * 864e5),
            vs = d.visitas.filter((x) => fmt(x.t) == dia);
          out.push({ dia, ingresos: vs.length, personas: new Set(vs.map((x) => x.v)).size });
        }
        return out;
      },
      async guardarMetas(m) {
        const p = yo();
        if (!p || p.rol != "master_admin") throw new Error("Solo el administrador puede cambiar las metas.");
        const d = D();
        d.metas = { ...d.metas, ...m };
        guardarD(d);
      },
      async usuarios() {
        necesitaStaff();
        return Object.values(US()).map(({ clave, ...x }) => x);
      },
      async cambiarRol(id, rol) {
        const p = yo();
        if (!p || p.rol != "master_admin") throw new Error("Solo el administrador puede cambiar roles.");
        const u = US();
        let quien = "";
        Object.values(u).forEach((x) => {
          if (x.id == id) {
            quien = `@${x.usuario}: ${ROL_TXT[x.rol]} → ${ROL_TXT[rol]}`;
            x.rol = rol;
          }
        });
        lsSet(UK, u);
        actD("rol", "Cambió el rol de " + quien);
      },
      async borrarUsuario(id) {
        const p = yo();
        if (!p || p.rol != "master_admin" || !modoEquipo()) throw new Error("Solo el administrador máster puede eliminar cuentas.");
        const u = US(),
          x = Object.values(u).find((y) => y.id == id);
        if (!x) throw new Error("Esa cuenta no existe.");
        if (x.id == p.id) throw new Error("No puedes eliminar tu propia cuenta.");
        if (x.rol == "master_admin") throw new Error("No se puede eliminar a otro administrador máster.");
        actD("moderacion", "Eliminó la cuenta de @" + x.usuario);
        const d = D();
        d.resenas = d.resenas.filter((r) => r.usuario_id != id);
        d.fotos = d.fotos.filter((f) => f.usuario_id != id);
        d.notas = d.notas.filter((n) => n.usuario_id != id);
        guardarD(d);
        delete u[x.usuario];
        lsSet(UK, u);
        return x.usuario;
      },
      async limpiarVecinos(visitas, actividad) {
        const p = yo();
        if (!p || p.rol != "master_admin" || !modoEquipo()) throw new Error("Solo el administrador máster puede limpiar las cuentas.");
        const u = US(),
          ids = new Set(Object.values(u).filter((x) => x.rol == "vecino").map((x) => x.id));
        const d = D();
        d.resenas = d.resenas.filter((r) => r.usuario_id && !ids.has(r.usuario_id));
        d.fotos = d.fotos.filter((f) => f.usuario_id && !ids.has(f.usuario_id));
        d.notas = d.notas.filter((n) => !ids.has(n.usuario_id));
        if (visitas) d.visitas = [];
        if (actividad) d.act = [];
        Object.keys(u).forEach((k) => ids.has(u[k].id) && delete u[k]);
        lsSet(UK, u);
        guardarD(d);
        actD("moderacion", `Limpió ${ids.size} cuentas de vecinos (pruebas)`);
        return ids.size;
      },
      async actividad() {
        const p = yo();
        if (!p || p.rol != "master_admin" || !modoEquipo()) throw new Error("Solo el administrador máster puede ver la actividad.");
        const d = D(),
          U_ = Object.values(US()),
          byId = {};
        U_.forEach((x) => (byId[x.id] = x));
        const out = [];
        const quien = (id) => (byId[id] ? { usuario: byId[id].usuario, nombre: byId[id].nombre } : null);
        U_.forEach((x) => x.creada && out.push({ id: "r" + x.id, tipo: "registro", detalle: `Creó su cuenta (@${x.usuario})`, usuario_id: x.id, t: Date.parse(x.creada) }));
        d.notas.forEach((n, i) => out.push({ id: "n" + i, tipo: "taller", detalle: `Taller ${n.taller + 1}: ${n.puntaje}%`, usuario_id: n.usuario_id, t: n.t }));
        d.resenas.forEach((r) => out.push({ id: "e" + r.id, tipo: "resena", detalle: `Escribió una reseña de ${r.estrellas} estrellas`, usuario_id: r.usuario_id, t: r.t }));
        d.fotos.forEach((f) => out.push({ id: "f" + f.id, tipo: "foto", detalle: `Subió la foto «${f.titulo}»`, usuario_id: f.usuario_id, t: f.t }));
        (d.act || []).forEach((a) => out.push(a));
        return out.sort((a, b) => b.t - a.t).slice(0, 400).map((a) => ({ id: a.id, tipo: a.tipo, detalle: a.detalle, creada: new Date(a.t).toISOString(), usuario_id: a.usuario_id, perfiles: quien(a.usuario_id) }));
      },
      async notasTodas() {
        necesitaStaff();
        const byId = {};
        Object.values(US()).forEach((x) => (byId[x.id] = x));
        return D().notas.slice().sort((a, b) => b.t - a.t).map((n) => ({ ...n, creada: new Date(n.t).toISOString(), perfiles: byId[n.usuario_id] ? { usuario: byId[n.usuario_id].usuario, nombre: byId[n.usuario_id].nombre } : null }));
      },
    },
  };

  const api = REMOTO ? remoto : demo;
  /* Cuenta la visita una sola vez por sesión del navegador */
  api.contarVisita = () => {
    if (location.hash == "#admin") return;
    try {
      if (sessionStorage.getItem("eco_vis")) return;
      sessionStorage.setItem("eco_vis", "1");
    } catch (e) {}
    api.registrarVisita().catch(() => {});
  };
  api.modoEquipo = modoEquipo;
  api.ponerModo = ponerModo;
  api.comprimir = comprimir;
  api.uid = uid;
  api.lsGet = lsGet;
  api.lsSet = lsSet;
  return api;
})();
