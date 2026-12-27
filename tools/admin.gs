// Escritorio de los madrijim (administración del sitio del cuaderno).
// Va en el MISMO proyecto de Apps Script que server.gs, como un segundo archivo (admin.gs),
// porque usa sus funciones: rows, forget, cfg, tickets, board, groupDays, answers, tab, now, norm, fail...
//
// Para conectarlo, en server.gs, primera línea de handle(p):
//   if (String(p.a || '').indexOf('adm_') === 0) return admin(p);
//
// Hojas nuevas:
//   Madrijim (usuario, clave, nombre, idioma, activo)  <- la llenamos a mano: idioma he/es, activo NO = sin acceso
//   Premios, Sorteo, Registro, Marcas                   <- se crean solas
// Los errores se devuelven como códigos (E_...) y la página los traduce al hebreo o al español.

var ADM_TTL = 21600; // 6 horas (el máximo de CacheService). Cada acción renueva la sesión.
var GRUPOS = ['jovenes', 'mayores'];

function admin(p) {
  if (p.a === 'adm_login') return admLogin(p);
  var m = admWho(p.t), f = ADM[p.a];
  if (!f) fail('E_ACTION');
  return f(p, m);
}

// ---------- Entrada y sesión ----------
function admCache() { return CacheService.getScriptCache(); }
function admLogin(p) {
  var u = norm(p.u), c = admCache(), k = 'admfail:' + u, n = +(c.get(k) || 0);
  if (n >= 8) fail('E_LOCKED'); // 8 intentos fallidos = 10 minutos bloqueado
  var m = rows('Madrijim').filter(function (r) { return norm(r.usuario) === u && norm(r.activo) !== 'no'; })[0];
  var clave = m ? String(m.clave).trim() : '';
  if (!m || !clave || clave !== String(p.c || '').trim()) { c.put(k, String(n + 1), 600); fail('E_LOGIN'); }
  c.remove(k);
  var t = Utilities.getUuid();
  c.put('adm:' + t, m.usuario, ADM_TTL);
  admLog(m, 'login', '');
  var l = norm(m.idioma);
  return { t: t, name: m.nombre || m.usuario, lang: l === 'es' || l === 'he' ? l : '' };
}
function admWho(t) {
  var c = admCache(), u = t ? c.get('adm:' + t) : null;
  if (!u) fail('E_SESSION');
  var m = rows('Madrijim').filter(function (r) { return norm(r.usuario) === norm(u) && norm(r.activo) !== 'no'; })[0];
  if (!m) fail('E_SESSION');
  c.put('adm:' + t, u, ADM_TTL);
  return m;
}
function admLogout(p) { admCache().remove('adm:' + p.t); return { ok: true }; }

// ---------- Utilidades ----------
function admLog(m, accion, detalle) {
  tab('Registro', ['fecha', 'madrij', 'accion', 'detalle']).appendRow([new Date(), m.nombre || m.usuario, accion, detalle]);
  forget('Registro');
}
// Hoja "en bruto", con el número de fila real (para cambiar o borrar una fila concreta).
function admSheet(name, hdr) {
  var sh = hdr ? tab(name, hdr) : ss().getSheetByName(name);
  if (!sh) return null;
  var v = sh.getDataRange().getValues(), h = (v[0] || []).map(function (x) { return String(x).trim().toLowerCase(); });
  return { sh: sh, v: v, h: h, col: function (k) { var i = h.indexOf(k); if (i < 0) fail('E_SHEET'); return i; } };
}
function admLock(fn) { var l = LockService.getScriptLock(); l.waitLock(20000); try { return fn(); } finally { l.releaseLock(); } }
function admTxt(v, fmt) { return v instanceof Date ? Utilities.formatDate(v, TZ, fmt || 'yyyy-MM-dd HH:mm') : String(v).trim(); }
function admSafe(s) { s = String(s || '').trim(); return /^[=+\-@]/.test(s) ? "'" + s : s; }
function admTestSet(users) { var t = {}; (users || rows('Usuarios')).forEach(function (r) { if (norm(r.prueba) === 'si') t[norm(r.usuario)] = 1; }); return t; }
function admBase() {
  var c = cfg(), users = rows('Usuarios'), list = answers(), open = rows('Abiertas');
  var T = tickets(list, users, c, open); T.ex = T.ex || {};
  return { c: c, users: users, list: list, open: open, T: T };
}
function admTot(T) {
  var tot = {};
  Object.keys(T.by).forEach(function (k) { var x = T.by[k]; tot[x.u] = (tot[x.u] || 0) + x.t; });
  Object.keys(T.ex).forEach(function (k) { T.ex[k].forEach(function (e) { tot[k] = (tot[k] || 0) + e.n; }); });
  return tot;
}
// El día del campamento que es hoy (1..7), por las fechas de la hoja Dias.
function admToday() {
  var t = now().day, ds = groupDays('jovenes'); if (!ds.length) return 1;
  var hit = ds.filter(function (d) { return d.fecha <= t && t <= hasta(d); })[0];
  if (hit) return +hit.dia;
  return t < ds[0].fecha ? +ds[0].dia : +ds[ds.length - 1].dia;
}
function admDays() {
  var t = now().day;
  return groupDays('jovenes').map(function (d) { return { d: +d.dia, fecha: d.fecha, hoy: d.fecha <= t && t <= hasta(d), pasado: hasta(d) < t }; });
}
function admActivity(u) {
  var k = norm(u);
  return ['Respuestas', 'Vistos', 'Abiertas', 'Extras', 'Marcas'].some(function (n) { return rows(n).some(function (r) { return norm(r.usuario) === k; }); });
}

// ---------- 1. Hoy ----------
function admHoy(p) {
  var X = admBase(), dia = String(p.dia || admToday()), test = admTestSet(X.users), out = {};
  var vis = {}; rows('Vistos').forEach(function (r) { if (String(r.dia) === dia) vis[norm(r.usuario)] = 1; });
  var ans = {}; X.list.forEach(function (r) { if (String(r.dia) === dia) ans[norm(r.usuario)] = 1; });
  var ab = {}; X.open.forEach(function (r) { if (String(r.dia) === dia) ab[norm(r.usuario)] = norm(r.premio) === 'si' ? 2 : 1; });
  var dbl = (X.T.first[dia] || []).slice(0, X.T.N);
  GRUPOS.forEach(function (g) {
    var us = X.users.filter(function (r) { return norm(r.grupo) === g && !test[norm(r.usuario)]; });
    var o = { total: us.length, vieron: 0, empezaron: 0, terminaron: 0, abiertas: 0, premiadas: 0, boletos: 0, faltan: [], llegada: [] };
    us.forEach(function (r) {
      var k = norm(r.usuario), x = X.T.by[k + '|' + dia], q = X.T.mk[k + '|' + dia], fin = completo(X.T, k + '|' + dia);
      if (vis[k] || ans[k] || q) o.vieron++;
      if (ans[k] || fin) o.empezaron++;
      if (fin) o.terminaron++;
      if (ab[k]) o.abiertas++;
      if (ab[k] === 2) o.premiadas++;
      if (x) o.boletos += x.t;
      if (!fin) o.faltan.push({ u: r.usuario, name: r.nombre, st: ans[k] ? 'empezo' : vis[k] || q ? 'vio' : 'nada', n: x ? x.done : 0, of: x && x.m ? x.m.nm : 0 });
    });
    // Orden de llegada: quién terminó las preguntas obligatorias, en el orden de la hoja Respuestas.
    var cnt = {};
    X.list.forEach(function (r) {
      if (String(r.dia) !== dia || norm(r.grupo) !== g) return;
      var k = norm(r.usuario), x = X.T.by[k + '|' + dia];
      if (test[k] || !x || !x.m || !x.m.main[r.id]) return;
      cnt[k] = (cnt[k] || 0) + 1;
      if (cnt[k] === x.m.nm) o.llegada.push({ u: r.usuario, name: r.nombre, f: String(r.fecha), h: String(r.fecha).slice(11, 16),
        ok: x.ok, of: x.m.nm, x2: dbl.indexOf(k) >= 0, late: !!x.late, t: x.t });
    });
    // Y los que marcó un madrij, según la hora de la marca.
    us.forEach(function (r) {
      var k = norm(r.usuario), q = X.T.mk[k + '|' + dia], x = X.T.by[k + '|' + dia];
      if (!q || !q.p || cnt[k] >= x.m.nm && x.m.nm) return;
      o.llegada.push({ u: r.usuario, name: r.nombre, f: q.p.f, h: q.p.f.slice(11, 16), mk: q.p.by || '✓', t: x.t });
    });
    o.llegada = o.llegada.map(function (e, i) { return [e, i]; }).sort(function (a, b) { return a[0].f < b[0].f ? -1 : a[0].f > b[0].f ? 1 : a[1] - b[1]; })
      .map(function (e, i) { e[0].n = i + 1; delete e[0].f; return e[0]; });
    var ord = { empezo: 0, vio: 1, nada: 2 };
    o.faltan.sort(function (a, b) { return ord[a.st] - ord[b.st] || String(a.name).localeCompare(String(b.name)); });
    out[g] = o;
  });
  return { dia: +dia, hoy: admToday(), days: admDays(), g: out, max: +X.c.premiados_abierta || 10, N: X.T.N,
    quedan: Math.max(0, X.T.N - (X.T.first[dia] || []).length) };
}

// ---------- Marcas: niños sin móvil ----------
// Tres pasos en orden: v (vio el vídeo), p (respondió las preguntas), b (respondió las bonus).
// mk = lo que marcó un madrij; st = lo que el niño ya hizo en el sitio (no se puede marcar encima).
var PASOS = [['v', 'video'], ['p', 'preguntas'], ['b', 'bonus']];
function admSitio(T, vis, ans, k) {
  var x = T.by[k], s = '';
  if (vis[k] || ans[k]) s += 'v';
  if (x && x.m && x.m.nm && x.done >= x.m.nm) s += 'p';
  if (x && x.m && x.m.nb && x.bdone >= x.m.nb) s += 'b';
  return s;
}
function admSitioSets(list) {
  var vis = {}, ans = {};
  rows('Vistos').forEach(function (r) { vis[norm(r.usuario) + '|' + r.dia] = 1; });
  list.forEach(function (r) { ans[norm(r.usuario) + '|' + r.dia] = 1; });
  return { vis: vis, ans: ans };
}
function admMk(q) { return PASOS.map(function (s) { return q && q[s[0]] ? s[0] : ''; }).join(''); }
// Deja solo las marcas que respetan el orden: preguntas necesita vídeo, bonus necesita preguntas.
function admOrden(mk, st) {
  var has = function (s) { return mk.indexOf(s) >= 0 || st.indexOf(s) >= 0; };
  if (!has('v')) mk = mk.replace('p', '');
  if (!has('p')) mk = mk.replace('b', '');
  return mk;
}
function admAbierto(g, dia) {
  var d = groupDays(g).filter(function (r) { return String(r.dia) === String(dia); })[0];
  return !!d && d.fecha <= now().day;
}
function admMarcas(p) {
  var X = admBase(), dia = String(p.dia || admToday()), S = admSitioSets(X.list), ab = {};
  GRUPOS.forEach(function (g) { ab[g] = admAbierto(g, dia); });
  return { dia: +dia, hoy: admToday(), days: admDays(), abierto: ab, tall: +X.c.boletos_todas || 0, tbon: +X.c.boletos_bonus || 0,
    list: X.users.map(function (r) {
      var k = norm(r.usuario) + '|' + dia, x = X.T.by[k];
      return { u: r.usuario, name: r.nombre, g: norm(r.grupo), test: isTest(r), mk: admMk(X.T.mk[k]), st: admSitio(X.T, S.vis, S.ans, k), t: x ? x.t : 0 };
    }) };
}
// p.ch = [{ u, on: 'vp', off: 'b' }]: varios niños en una sola petición.
function admMarcar(p, m) {
  var dia = String(p.dia), ch = (p.ch || []).slice(0, 200), log = [];
  // Lo lento (leer y calcular) va antes del candado, para no frenar a los niños que están respondiendo.
  var X = admBase(), S = admSitioSets(X.list), by = {}, add = [], del = {};
  admLock(function () {
    forget('Marcas'); var ya = marcas();
    X.users.forEach(function (r) { by[norm(r.usuario)] = r; });
    ch.forEach(function (c) {
      var u = by[norm(c.u)]; if (!u) fail('E_NOUSER');
      if (!admAbierto(u.grupo, dia)) fail('E_FUTURO');
      var k = norm(u.usuario) + '|' + dia, st = admSitio(X.T, S.vis, S.ans, k), was = admMk(ya[k]), on = String(c.on || ''), off = String(c.off || '');
      var mk = admOrden(PASOS.map(function (s) {
        var l = s[0]; if (was.indexOf(l) >= 0) return off.indexOf(l) >= 0 ? '' : l;
        return on.indexOf(l) >= 0 && st.indexOf(l) < 0 ? l : '';
      }).join(''), st), txt = '';
      PASOS.forEach(function (s) {
        var a = was.indexOf(s[0]) >= 0, b = mk.indexOf(s[0]) >= 0; if (a === b) return;
        if (b) add.push([new Date(), u.usuario, u.nombre, norm(u.grupo), +dia, s[1], m.nombre || m.usuario]); else del[k + '|' + s[1]] = 1;
        txt += (b ? ' +' : ' −') + s[1];
      });
      if (txt) log.push(u.nombre + txt);
    });
    if (!log.length) return;
    var s = admSheet('Marcas', ['fecha', 'usuario', 'nombre', 'grupo', 'dia', 'paso', 'madrij']);
    for (var i = s.v.length - 1; i >= 1; i--) {
      var r = s.v[i];
      if (del[norm(r[s.col('usuario')]) + '|' + String(r[s.col('dia')]).trim() + '|' + norm(r[s.col('paso')])]) s.sh.deleteRow(i + 1);
    }
    if (add.length) s.sh.getRange(s.sh.getLastRow() + 1, 1, add.length, add[0].length).setValues(add);
    SpreadsheetApp.flush();
  });
  if (log.length) admLog(m, 'marcar', ('D' + dia + ' · ' + log.join('; ')).slice(0, 500));
  forget('Marcas');
  return admMarcas({ dia: dia });
}

// ---------- 2. Respuestas abiertas ----------
function admAbiertas(p) {
  var dia = String(p.dia || admToday()), s = admSheet('Abiertas'), test = admTestSet(), out = [];
  if (s) {
    var iu = s.col('usuario'), id = s.col('dia'), ig = s.col('grupo'), inn = s.col('nombre'), ir = s.col('respuesta'), ip = s.col('premio'), ifc = s.col('fecha');
    for (var i = 1; i < s.v.length; i++) {
      var r = s.v[i]; if (String(r[id]).trim() !== dia || !String(r[iu]).trim()) continue;
      out.push({ row: i + 1, u: String(r[iu]).trim(), name: String(r[inn]).trim(), g: norm(r[ig]), h: admTxt(r[ifc]).slice(11, 16),
        text: String(r[ir]), premio: norm(r[ip]) === 'si', test: !!test[norm(r[iu])] });
    }
  }
  return { dia: +dia, hoy: admToday(), days: admDays(), list: out, max: +cfg().premiados_abierta || 10, q: cfg().pregunta_abierta || '' };
}
function admPremio(p, m) {
  return admLock(function () {
    var s = admSheet('Abiertas'), r = s && s.v[+p.row - 1];
    if (!r || norm(r[s.col('usuario')]) !== norm(p.u) || String(r[s.col('dia')]).trim() !== String(p.dia)) fail('E_CHANGED');
    var g = norm(r[s.col('grupo')]), ip = s.col('premio'), id = s.col('dia'), ig = s.col('grupo');
    if (p.on && norm(r[ip]) !== 'si') {
      var max = +cfg().premiados_abierta || 10, n = 0;
      s.v.forEach(function (x, i) { if (i && String(x[id]).trim() === String(p.dia) && norm(x[ig]) === g && norm(x[ip]) === 'si') n++; });
      if (n >= max) fail('E_MAX');
    }
    s.sh.getRange(+p.row, ip + 1).setValue(p.on ? 'SI' : '');
    forget('Abiertas');
    admLog(m, p.on ? 'premio_abierta' : 'quitar_premio', String(r[s.col('nombre')]) + ' · D' + p.dia);
    return admAbiertas({ dia: p.dia });
  });
}

// ---------- 3. Boletos, boletos del equipo y sorteo ----------
function admBoletos() {
  var X = admBase(), per = {}, rk = {};
  Object.keys(X.T.by).forEach(function (k) { var x = X.T.by[k]; (per[x.u] = per[x.u] || {})[x.dia] = ((per[x.u] || {})[x.dia] || 0) + x.t; });
  var list = X.users.map(function (r) {
    var k = norm(r.usuario), d = per[k] || {}, ex = (X.T.ex[k] || []).reduce(function (a, e) { return a + e.n; }, 0);
    var t = Object.keys(d).reduce(function (a, i) { return a + d[i]; }, 0) + ex;
    return { u: r.usuario, name: r.nombre, g: norm(r.grupo), test: norm(r.prueba) === 'si', d: d, ex: ex, t: t };
  });
  GRUPOS.forEach(function (g) {
    var b = list.filter(function (x) { return x.g === g && !x.test; }).sort(function (a, b) { return b.t - a.t; }), last = null, n = 0;
    b.forEach(function (x, i) { if (x.t !== last) { n = i + 1; last = x.t; } x.rank = n; });
  });
  return { list: list, days: admDays(), hoy: admToday() };
}
function admExtra(p, m) {
  var n = +String(p.n || '').replace(',', '.'), motivo = admSafe(String(p.motivo || '').slice(0, 120));
  if (!n || Math.abs(n) > 50) fail('E_NUM');
  if (!motivo) fail('E_MOTIVO');
  // Quién lo ve en el sitio: nino (solo él), grupo (todo su grupo) o todos (todo el campamento). Quitar boletos nunca se muestra.
  var vis = ['nino', 'grupo', 'todos'].indexOf(p.vis) >= 0 && n > 0 ? p.vis : 'nino';
  var us = (p.us || []).map(norm), users = rows('Usuarios'), ok = {};
  users.forEach(function (r) { ok[norm(r.usuario)] = r; });
  if (!us.length || us.some(function (u) { return !ok[u]; })) fail('E_NOUSER');
  admLock(function () {
    var s = admSheet('Extras', ['fecha', 'usuario', 'boletos', 'motivo', 'visible']), iv = s.h.indexOf('visible');
    if (iv < 0) { iv = s.h.length; s.sh.getRange(1, iv + 1).setValue('visible'); } // hoja vieja sin la columna
    us.forEach(function (u) { var row = [new Date(), ok[u].usuario, n, motivo]; while (row.length < iv) row.push(''); row[iv] = vis; s.sh.appendRow(row); });
  });
  forget('Extras');
  admLog(m, 'boletos_equipo', (n > 0 ? '+' : '') + n + ' × ' + us.length + ' · ' + motivo + ' · ' + vis);
  return { ok: true, n: us.length };
}
function admExtraBorrar(p, m) {
  admLock(function () {
    var s = admSheet('Extras'), r = s && s.v[+p.row - 1];
    if (!r || norm(r[s.col('usuario')]) !== norm(p.u)) fail('E_CHANGED');
    s.sh.deleteRow(+p.row);
    admLog(m, 'borrar_boletos', p.u + ' · ' + r[s.col('boletos')] + ' · ' + r[s.col('motivo')]);
  });
  forget('Extras');
  return admNino({ u: p.u });
}
// Hoja Premios (id, grupo, premio, cantidad): la lista de premios, en el orden en que se sortean. grupo = jovenes, mayores o todos.
// Hoja Sorteo: una fila por ganador. estado: vacío = premio entregado, ausente = no estaba (ya no participa), anulado = no cuenta (vuelve a participar).
var SORTEO_HDR = ['fecha', 'grupo', 'usuario', 'nombre', 'boletos', 'premio', 'madrij', 'estado', 'premio_id', 'tirada'];
var PREMIOS_HDR = ['id', 'grupo', 'premio', 'cantidad'];
function admGanadores() {
  var s = admSheet('Sorteo'), out = [];
  if (!s) return out;
  for (var i = 1; i < s.v.length; i++) {
    var r = s.v[i]; if (!String(r[s.col('usuario')]).trim()) continue;
    out.push({ row: i + 1, f: admTxt(r[s.col('fecha')]), g: norm(r[s.col('grupo')]), u: String(r[s.col('usuario')]).trim(), name: String(r[s.col('nombre')]),
      t: +r[s.col('boletos')] || 0, premio: String(r[s.col('premio')]), by: String(r[s.col('madrij')]), st: norm(r[s.col('estado')]),
      pid: String(r[s.col('premio_id')]).trim(), rid: String(r[s.col('tirada')]).trim() });
  }
  return out;
}
function admPremiosLista() {
  return rows('Premios').filter(function (r) { return r.id && r.premio; }).map(function (r) {
    var g = norm(r.grupo); return { id: r.id, g: GRUPOS.indexOf(g) >= 0 ? g : 'todos', p: r.premio, n: Math.max(1, Math.floor(+r.cantidad) || 1) };
  });
}
function admPremiosRev(l) { return hash(JSON.stringify(l.map(function (x) { return [x.id, x.g, x.p, x.n]; }))); }
function admQuedan(pr, gan) { return Math.max(0, pr.n - gan.filter(function (w) { return w.pid === pr.id && !w.st; }).length); }
// Lo que cambia con cada tirada: ganadores y premios que quedan.
function admSorteoEstado() {
  forget('Premios');
  var gan = admGanadores(), prem = admPremiosLista(), rev = admPremiosRev(prem);
  prem.forEach(function (x) { x.left = admQuedan(x, gan); });
  return { gan: gan.reverse(), prem: prem, rev: rev };
}
function admParticipantes(X) {
  var tot = admTot(X.T);
  return X.users.filter(function (r) { return norm(r.prueba) !== 'si'; }).map(function (r) { return { u: r.usuario, name: r.nombre, g: norm(r.grupo), t: tot[norm(r.usuario)] || 0 }; });
}
// Los boletos se cuentan en cada petición (también en cada tirada): nunca se guarda una lista fija.
function admReparto(out, all) {
  out.part = all.filter(function (x) { return x.t > 0; });
  out.cero = all.filter(function (x) { return !(x.t > 0); });
}
function admSorteoInfo() {
  var X = admBase(), all = admParticipantes(X), out = admSorteoEstado(), ab = {}, test = admTestSet(X.users);
  admReparto(out, all);
  // Días con respuestas abiertas en los que todavía no se eligió ninguna: esos boletos faltan en el sorteo.
  X.open.forEach(function (r) { if (test[norm(r.usuario)]) return; var k = norm(r.grupo) + '|' + r.dia; ab[k] = ab[k] || 0; if (norm(r.premio) === 'si') ab[k]++; });
  out.ab = Object.keys(ab).filter(function (k) { return !ab[k]; }).map(function (k) { return { g: k.split('|')[0], d: +k.split('|')[1] }; });
  return out;
}
// Elige n niños distintos; cada boleto es una oportunidad.
function admElegir(pool, n) {
  var p = pool.slice(), out = [];
  while (p.length && out.length < n) {
    var r = Math.random() * p.reduce(function (a, x) { return a + x.t; }, 0), k = p.length - 1;
    for (var i = 0; i < p.length; i++) { r -= p[i].t; if (r < 0) { k = i; break; } }
    out.push(p.splice(k, 1)[0]);
  }
  return out;
}
// p: { pid, n, excl, rid, test }. rid identifica la tirada: si la respuesta se perdió por la red y la página
// repite la petición, se devuelven los mismos ganadores en lugar de sortear otra vez. test = ensayo, no escribe nada.
function admSorteo(p, m) {
  // Lo lento (leer y calcular) va antes del candado.
  var all = admParticipantes(admBase()), rid = String(p.rid || '').slice(0, 40), wins = null, pr = null, nuevo = false;
  var tirar = function () {
    forget('Premios');
    var gan = admGanadores(), ya = rid && !p.test ? gan.filter(function (w) { return w.rid === rid; }) : [];
    if (ya.length) { wins = ya.map(function (w) { return { u: w.u, name: w.name, g: w.g, t: w.t }; }); return; }
    pr = admPremiosLista().filter(function (x) { return x.id === String(p.pid); })[0];
    if (!pr) fail('E_PREMIO');
    var left = p.test ? pr.n : admQuedan(pr, gan), out = {};
    if (!left) fail('E_AGOTADO');
    gan.forEach(function (w) { if (w.st === 'ausente' || (!w.st && (p.excl !== false || w.pid === pr.id))) out[norm(w.u)] = 1; });
    var pool = all.filter(function (x) { return x.t > 0 && (pr.g === 'todos' || x.g === pr.g) && !out[norm(x.u)]; });
    if (!pool.length) fail('E_NOPART');
    wins = admElegir(pool, Math.min(Math.max(1, Math.floor(+p.n) || 1), left));
    if (p.test) return;
    var sh = tab('Sorteo', SORTEO_HDR), at = new Date(), row = sh.getLastRow() + 1;
    sh.getRange(row, 6, wins.length, 1).setNumberFormat('@');
    sh.getRange(row, 1, wins.length, SORTEO_HDR.length).setValues(wins.map(function (w) {
      return [at, w.g, w.u, w.name, w.t, admSafe(pr.p), m.nombre || m.usuario, '', pr.id, rid];
    }));
    SpreadsheetApp.flush(); nuevo = true;
  };
  if (p.test) tirar(); else admLock(tirar);
  if (nuevo) admLog(m, 'sorteo', (pr.p + ' · ' + wins.map(function (w) { return w.name; }).join(', ')).slice(0, 500));
  var res = admSorteoEstado(); res.wins = wins; admReparto(res, all);
  return res;
}
// st: 'ausente' (no está: se sortea otra vez sin él), 'anulado' (no cuenta) o '' (se restaura).
function admSorteoMarcar(p, m) {
  var st = ['ausente', 'anulado'].indexOf(p.st) >= 0 ? p.st : '';
  admLock(function () {
    var s = admSheet('Sorteo'), r = s && s.v[+p.row - 1];
    if (!r || norm(r[s.col('usuario')]) !== norm(p.u)) fail('E_CHANGED');
    if (!st && norm(r[s.col('estado')])) {
      forget('Premios');
      var pr = admPremiosLista().filter(function (x) { return x.id === String(r[s.col('premio_id')]).trim(); })[0];
      if (pr && !admQuedan(pr, admGanadores())) fail('E_AGOTADO');
    }
    s.sh.getRange(+p.row, s.col('estado') + 1).setValue(st);
    SpreadsheetApp.flush();
    admLog(m, st === 'ausente' ? 'ausente' : st ? 'anular_sorteo' : 'restaurar_sorteo', r[s.col('nombre')] + ' · ' + r[s.col('premio')]);
  });
  return admSorteoEstado();
}
// Guarda la lista de premios entera (añadir, cambiar, borrar y ordenar se hacen en la página). rev = la versión que vio el madrij.
function admPremiosGuardar(p, m) {
  var ids = {}, list = (p.list || []).slice(0, 100).map(function (x) {
    var g = norm(x.g), t = String(x.p || '').trim().slice(0, 80), n = Math.floor(+x.n), id = String(x.id || '');
    if (!t) fail('E_PNOMBRE');
    if (g !== 'todos' && GRUPOS.indexOf(g) < 0) fail('E_GRUPO');
    if (!(n >= 1 && n <= 200)) fail('E_CANT');
    if (!/^p[a-z0-9]{4,20}$/.test(id) || ids[id]) id = 'p' + Utilities.getUuid().replace(/-/g, '').slice(0, 9);
    ids[id] = 1;
    return [id, g, admSafe(t), String(n)];
  });
  admLock(function () {
    forget('Premios');
    if (String(admPremiosRev(admPremiosLista())) !== String(p.rev)) fail('E_CHANGED');
    var sh = tab('Premios', PREMIOS_HDR), last = sh.getLastRow();
    if (last > 1) sh.getRange(2, 1, last - 1, PREMIOS_HDR.length).clearContent();
    if (list.length) { var rg = sh.getRange(2, 1, list.length, PREMIOS_HDR.length); rg.setNumberFormat('@'); rg.setValues(list); }
    SpreadsheetApp.flush();
  });
  admLog(m, 'premios', list.map(function (x) { return x[3] + ' × ' + x[2]; }).join(', ').slice(0, 500));
  return admSorteoEstado();
}

// ---------- 4. Estadística de las preguntas ----------
function admPreguntas(p) {
  var dia = String(p.dia || admToday()), test = admTestSet(), st = {};
  answers().forEach(function (r) {
    if (String(r.dia) !== dia || test[norm(r.usuario)]) return;
    var k = norm(r.grupo) + '|' + r.id, s = st[k] = st[k] || { n: 0, ok: 0, c: [0, 0, 0, 0] }, L = 'ABCD'.indexOf(String(r.eleccion).toUpperCase());
    s.n++; if (r.correcta === 'SI') s.ok++; if (L >= 0) s.c[L]++;
  });
  var qs = rows('Preguntas').filter(function (r) { return String(r.dia) === dia; }).map(function (r) {
    return { g: norm(r.grupo), id: r.id, bonus: norm(r.tipo) === 'bonus', q: r.pregunta, o: [r.a, r.b, r.c, r.d], right: 'ABCD'.indexOf(String(r.correcta).toUpperCase()),
      p: r.pagina, s: st[norm(r.grupo) + '|' + r.id] || { n: 0, ok: 0, c: [0, 0, 0, 0] } };
  });
  return { dia: +dia, hoy: admToday(), days: admDays(), qs: qs };
}

// ---------- 5 y 6. Niños: lista, ficha, añadir, cambiar, borrar ----------
function admNinos() {
  var s = admSheet('Usuarios'), X = admBase(), tot = admTot(X.T), done = {}, out = [];
  Object.keys(X.T.by).forEach(function (k) { var x = X.T.by[k]; if (completo(X.T, k)) done[x.u] = (done[x.u] || 0) + 1; });
  for (var i = 1; i < s.v.length; i++) {
    var r = s.v[i], u = String(r[s.col('usuario')]).trim(); if (!u) continue;
    out.push({ row: i + 1, u: u, c: String(r[s.col('codigo')]).trim(), name: String(r[s.col('nombre')]).trim(), g: norm(r[s.col('grupo')]),
      test: norm(r[s.col('prueba')]) === 'si', t: tot[norm(u)] || 0, dias: done[norm(u)] || 0 });
  }
  return { list: out };
}
function admNino(p) {
  var X = admBase(), k = norm(p.u), s = admSheet('Usuarios'), row = 0, u = null;
  for (var i = 1; i < s.v.length; i++) if (norm(s.v[i][s.col('usuario')]) === k) { row = i + 1; break; }
  u = X.users.filter(function (r) { return norm(r.usuario) === k; })[0];
  if (!u || !row) fail('E_NOUSER');
  var g = norm(u.grupo), qs = {};
  rows('Preguntas').forEach(function (r) { if (norm(r.grupo) === g) qs[r.id] = r; });
  var vis = {};
  var vs = admSheet('Vistos');
  if (vs) vs.v.slice(1).forEach(function (r) { if (norm(r[vs.col('usuario')]) === k && !vis[String(r[vs.col('dia')])]) vis[String(r[vs.col('dia')])] = admTxt(r[vs.col('fecha')]); });
  var S = admSitioSets(X.list);
  var days = groupDays(g).map(function (d) {
    var dia = String(d.dia), kd = k + '|' + dia, x = X.T.by[kd], q = X.T.mk[kd] || {}, who = q.b || q.p || q.v;
    var ans = X.list.filter(function (r) { return norm(r.usuario) === k && String(r.dia) === dia; }).map(function (r) {
      var q = qs[r.id] || {}, L = String(r.eleccion).toLowerCase(), R = String(q.correcta || '').toLowerCase();
      return { id: r.id, bonus: norm(q.tipo) === 'bonus', q: q.pregunta || r.id, a: q[L] || r.eleccion, ok: r.correcta === 'SI', right: q[R] || '', h: String(r.fecha).slice(11, 16) };
    });
    var ab = X.open.filter(function (r) { return norm(r.usuario) === k && String(r.dia) === dia; })[0];
    return { d: +d.dia, fecha: d.fecha, visto: vis[dia] ? (vis[dia].slice(11, 16) || '✓') : '', ans: ans, t: x ? x.t : 0, ok: x ? x.ok || 0 : 0,
      of: x && x.m ? x.m.nm : 0, done: x ? x.done || 0 : 0, bonus: !!(x && x.bon) || !!q.b, fin: completo(X.T, kd), mk: admMk(q), st: admSitio(X.T, S.vis, S.ans, kd), by: who ? who.by : '', abierto: d.fecha <= now().day, dbl: !!(x && x.dbl), late: !!(x && x.late),
      abierta: ab ? { text: ab.respuesta, premio: norm(ab.premio) === 'si' } : null };
  });
  var extras = [], es = admSheet('Extras');
  if (es) es.v.forEach(function (r, i) {
    if (i && norm(r[es.col('usuario')]) === k) extras.push({ row: i + 1, f: admTxt(r[es.col('fecha')]), n: +String(r[es.col('boletos')]).replace(',', '.') || 0,
      m: String(r[es.col('motivo')]), v: es.h.indexOf('visible') >= 0 ? norm(r[es.h.indexOf('visible')]) || 'nino' : 'nino' });
  });
  var B = board(u, X.users, X.T), me = B.b.filter(function (r) { return r.me; })[0];
  return { row: row, u: u.usuario, c: String(u.codigo), name: u.nombre, g: g, test: norm(u.prueba) === 'si', days: days, extras: extras,
    total: B.tot[k] || 0, rank: me ? me.rank : null, of: B.b.length };
}
function admGuardar(p, m) {
  var usuario = String(p.usuario || '').trim().toLowerCase(), codigo = String(p.codigo || '').trim(), nombre = admSafe(p.nombre), grupo = norm(p.grupo);
  if (!/^[a-z0-9._-]{2,30}$/.test(usuario)) fail('E_USUARIO');
  if (!codigo || codigo.length > 20 || /^[=+\-@]/.test(codigo)) fail('E_CODIGO');
  if (!nombre) fail('E_NOMBRE');
  if (GRUPOS.indexOf(grupo) < 0) fail('E_GRUPO');
  var rec = { usuario: usuario, codigo: codigo, nombre: nombre, grupo: grupo, prueba: p.prueba ? 'SI' : '' };
  admLock(function () {
    var s = admSheet('Usuarios'), iu = s.col('usuario'), row = +p.row || 0;
    if (s.v.some(function (r, i) { return i && i + 1 !== row && norm(r[iu]) === usuario; })) fail('E_DUP');
    if (row) {
      var cur = s.v[row - 1];
      if (!cur || norm(cur[iu]) !== norm(p.orig)) fail('E_CHANGED');
      var busy = admActivity(p.orig);
      if (busy && usuario !== norm(p.orig)) fail('E_RENAME');
      if (busy && grupo !== norm(cur[s.col('grupo')])) fail('E_REGROUP');
      s.h.forEach(function (h, i) { if (h in rec) { var rg = s.sh.getRange(row, i + 1); rg.setNumberFormat('@'); rg.setValue(rec[h]); } });
    } else {
      var rg = s.sh.getRange(s.sh.getLastRow() + 1, 1, 1, s.h.length);
      rg.setNumberFormat('@');
      rg.setValues([s.h.map(function (h) { return h in rec ? rec[h] : ''; })]);
    }
  });
  forget('Usuarios');
  admLog(m, p.row ? 'cambiar_nino' : 'nuevo_nino', usuario + ' · ' + nombre + ' · ' + grupo);
  return { ok: true, u: usuario };
}
function admBorrar(p, m) {
  admLock(function () {
    var s = admSheet('Usuarios'), r = s.v[+p.row - 1];
    if (!r || norm(r[s.col('usuario')]) !== norm(p.u)) fail('E_CHANGED');
    s.sh.deleteRow(+p.row);
    admLog(m, 'borrar_nino', p.u + ' · ' + r[s.col('nombre')]);
  });
  forget('Usuarios');
  return { ok: true };
}

// ---------- 7. Revisión antes del campamento ----------
function admRevision() {
  var out = [], add = function (lv, k, a) { out.push({ lv: lv, k: k, a: a || {} }); };
  var c = cfg(), users = rows('Usuarios'), P = rows('Preguntas');
  GRUPOS.forEach(function (g) {
    var n = users.filter(function (r) { return norm(r.grupo) === g && norm(r.prueba) !== 'si'; }).length;
    add(n ? 'ok' : 'err', 'users_count', { g: g, n: n });
  });
  var seen = {}, dups = [], bad = [];
  users.forEach(function (r) {
    var k = norm(r.usuario); if (seen[k]) dups.push(r.usuario); seen[k] = 1;
    if (!String(r.codigo).trim() || !String(r.nombre).trim() || GRUPOS.indexOf(norm(r.grupo)) < 0) bad.push(r.usuario || '?');
  });
  add(dups.length ? 'err' : 'ok', 'users_dup', { list: dups.join(', ') });
  add(bad.length ? 'err' : 'ok', 'users_bad', { list: bad.join(', ') });
  var tests = users.filter(function (r) { return norm(r.prueba) === 'si'; }).map(function (r) { return r.usuario; });
  add(tests.length ? 'ok' : 'warn', 'users_test', { list: tests.join(', ') });
  GRUPOS.forEach(function (g) {
    var ds = groupDays(g), ok = ds.length === 7 && ds.every(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(d.fecha) && d.clave; });
    add(ok ? 'ok' : 'err', 'days', { g: g, n: ds.length });
  });
  groupDays('jovenes').forEach(function (d) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(d.fecha) && new Date(d.fecha + 'T12:00:00Z').getUTCDay() === 6) add('warn', 'shabat', { d: d.dia, fecha: d.fecha });
  });
  var need = { m: +c.preguntas_dia || 5, b: c.bonus_dia === '' || c.bonus_dia === undefined ? 2 : +c.bonus_dia };
  GRUPOS.forEach(function (g) {
    var low = [], ids = {}, dup = [], wrong = [];
    for (var d = 1; d <= 7; d++) {
      var q = P.filter(function (r) { return norm(r.grupo) === g && String(r.dia) === String(d); });
      var nm = q.filter(function (r) { return norm(r.tipo) !== 'bonus'; }).length, nb = q.length - nm;
      if (nm < need.m || nb < need.b) low.push(d + ' (' + nm + '+' + nb + ')');
    }
    P.filter(function (r) { return norm(r.grupo) === g; }).forEach(function (r) {
      if (ids[r.id]) dup.push(r.id); ids[r.id] = 1;
      var L = String(r.correcta).trim().toUpperCase();
      if (L.length !== 1 || 'ABCD'.indexOf(L) < 0 || !String(r[L.toLowerCase()] || '').trim()) wrong.push(r.id);
    });
    add(low.length ? 'warn' : 'ok', 'q_count', { g: g, list: low.join(', '), m: need.m, b: need.b });
    add(dup.length ? 'err' : 'ok', 'q_dup', { g: g, list: dup.join(', ') });
    add(wrong.length ? 'err' : 'ok', 'q_right', { g: g, list: wrong.join(', ') });
  });
  var keys = ['preguntas_dia', 'bonus_dia', 'minimo_correctas', 'boletos_minimo', 'boletos_todas', 'boletos_bonus', 'primeros_doble',
    'multiplicador_primeros', 'boletos_abierta', 'pregunta_abierta', 'premiados_abierta'];
  var miss = keys.filter(function (k) { return c[k] === undefined || c[k] === ''; });
  add(miss.length ? 'warn' : 'ok', 'config', { list: miss.join(', ') });
  var mm = rows('Madrijim').filter(function (r) { return norm(r.activo) !== 'no'; });
  add(mm.length > 1 ? 'ok' : 'warn', 'madrijim', { n: mm.length });
  return { checks: out, dias: rows('Dias').map(function (d) { return { g: norm(d.grupo), d: +d.dia, video: d.video || '' }; }) };
}
function admRegistro() {
  var s = admSheet('Registro'), out = [];
  if (s) for (var i = s.v.length - 1; i >= 1 && out.length < 80; i--) {
    var r = s.v[i];
    out.push({ f: admTxt(r[s.col('fecha')]), by: String(r[s.col('madrij')]), a: String(r[s.col('accion')]), d: String(r[s.col('detalle')]) });
  }
  return { list: out };
}

var ADM = {
  adm_logout: admLogout, adm_hoy: admHoy, adm_marcas: admMarcas, adm_marcar: admMarcar, adm_abiertas: admAbiertas, adm_premio: admPremio,
  adm_boletos: admBoletos, adm_extra: admExtra, adm_extra_borrar: admExtraBorrar,
  adm_sorteo_info: admSorteoInfo, adm_sorteo: admSorteo, adm_sorteo_marcar: admSorteoMarcar, adm_premios: admPremiosGuardar,
  adm_preguntas: admPreguntas, adm_ninos: admNinos, adm_nino: admNino, adm_guardar: admGuardar, adm_borrar: admBorrar,
  adm_revision: admRevision, adm_registro: admRegistro
};
