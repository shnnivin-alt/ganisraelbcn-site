// Servidor del sitio del cuaderno (Google Apps Script, aplicación web, acceso: cualquier usuario).
// Hojas: Usuarios, Dias, Preguntas, Config, Respuestas, Abiertas, Vistos (se crea sola). Ver tools/README-servidor.md
var SS_ID = '1ixVihzgHHkM4TD4r1XNF4CiP2i425zZoHiI0TEPvzuI';
var TZ = 'Europe/Madrid';

function doPost(e) {
  var out;
  try { out = handle(JSON.parse(e.postData.contents)); }
  catch (err) { out = { error: String(err.message || err) }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() { return ContentService.createTextOutput('ok'); }

function ss() { return SpreadsheetApp.openById(SS_ID); }
function rows(name, fmt) {
  var sh = ss().getSheetByName(name); if (!sh) return [];
  var v = sh.getDataRange().getValues();
  var h = v.shift().map(function (x) { return String(x).trim().toLowerCase(); });
  return v.filter(function (r) { return r.join('') !== ''; }).map(function (r) {
    var o = {}; h.forEach(function (k, i) { o[k] = r[i] instanceof Date ? Utilities.formatDate(r[i], TZ, fmt || 'yyyy-MM-dd') : String(r[i]).trim(); }); return o;
  });
}
function cfg() { var c = {}; rows('Config').forEach(function (r) { c[r.clave] = r.valor; }); return c; }
function norm(s) { return String(s || '').trim().toLowerCase(); }
function fail(m) { throw new Error(m); }

function auth(p) {
  var u = rows('Usuarios').filter(function (r) { return norm(r.usuario) === norm(p.u); })[0];
  if (!u || String(u.codigo).trim() !== String(p.c || '').trim()) fail('Usuario o código incorrecto.');
  return u;
}
function dayFor(p, u) {
  var d = rows('Dias').filter(function (r) { return norm(r.clave) === norm(p.k); })[0];
  if (!d) fail('Este código QR no existe.');
  if (norm(d.grupo) !== norm(u.grupo)) fail('Este código QR es del otro grupo.');
  if (norm(u.prueba) !== 'si') {
    var now = new Date(), today = Utilities.formatDate(now, TZ, 'yyyy-MM-dd'), h = +Utilities.formatDate(now, TZ, 'H');
    if (today < d.fecha || (today === d.fecha && h < 6)) return { d: d, closed: 'pronto' };
    if (today > d.fecha) return { d: d, closed: 'cerrado' };
  }
  return { d: d };
}
// Cada niño recibe del banco del día su propia selección (Config preguntas_dia / bonus_dia), en su propio orden
// y con las opciones mezcladas. La mezcla depende de usuario + día, así que no cambia al recargar.
// ¡No cambiar el banco de un día mientras está abierto!
function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
function rng(seed) { return function () { seed = (seed + 0x6D2B79F5) >>> 0; var t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function shuffle(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function counts(c, nm, nb) {
  var m = +c.preguntas_dia || nm, b = c.bonus_dia === '' || c.bonus_dia === undefined ? nb : +c.bonus_dia;
  return { m: Math.min(m, nm), b: Math.min(b, nb) };
}
function questions(u, d, c) {
  var q = rows('Preguntas').filter(function (r) { return norm(r.grupo) === norm(d.grupo) && String(r.dia) === String(d.dia); });
  var isB = function (r) { return norm(r.tipo) === 'bonus'; };
  var main = q.filter(function (r) { return !isB(r); }), bon = q.filter(isB), n = counts(c, main.length, bon.length);
  var r = rng(hash(norm(u.usuario) + '|' + d.grupo + '|' + d.dia));
  return shuffle(main, r).slice(0, n.m).concat(shuffle(bon, r).slice(0, n.b)).map(function (x) {
    var opts = [x.a, x.b, x.c, x.d], idx = [0, 1, 2, 3].filter(function (i) { return opts[i] !== ''; });
    x.perm = shuffle(idx, r); x.right = 'ABCD'.indexOf(String(x.correcta).toUpperCase()); x.opts = opts; return x;
  });
}
function pub(r, i) {
  return { n: i + 1, id: r.id, bonus: norm(r.tipo) === 'bonus', q: r.pregunta, o: r.perm.map(function (k) { return r.opts[k]; }) };
}
function answers() { return rows('Respuestas', 'yyyy-MM-dd HH:mm'); }
function tab(name, hdr) { var s = ss().getSheetByName(name); if (!s) { s = ss().insertSheet(name); s.appendRow(hdr); } return s; }

// Boletos (Config): minimo_correctas bien -> boletos_minimo; todas bien -> boletos_todas;
// todas las bonus bien -> + boletos_bonus; los primeros_doble del campamento (ambos grupos, por día)
// con todas las de obligatorias bien -> x multiplicador_primeros. Orden = orden de filas en Respuestas.
function tickets(list, users, c, open) {
  var meta = {};
  rows('Preguntas').forEach(function (r) {
    var k = norm(r.grupo) + '|' + r.dia; meta[k] = meta[k] || { main: {}, bonus: {}, nm: 0, nb: 0 };
    if (norm(r.tipo) === 'bonus') { meta[k].bonus[r.id] = 1; meta[k].nb++; } else { meta[k].main[r.id] = 1; meta[k].nm++; }
  });
  Object.keys(meta).forEach(function (k) { var n = counts(c, meta[k].nm, meta[k].nb); meta[k].nm = n.m; meta[k].nb = n.b; });
  var test = {}; users.forEach(function (r) { if (norm(r.prueba) === 'si') test[norm(r.usuario)] = 1; });
  var ud = {}, first = {}, fin = {};
  list.forEach(function (r) {
    var m = meta[norm(r.grupo) + '|' + r.dia]; if (!m) return;
    var k = norm(r.usuario) + '|' + r.dia, x = ud[k] = ud[k] || { u: norm(r.usuario), dia: String(r.dia), m: m, ok: 0, done: 0, bok: 0, bdone: 0 };
    var ok = r.correcta === 'SI';
    if (m.main[r.id]) { x.done++; if (ok) x.ok++; if (x.done === m.nm) (fin[x.dia] = fin[x.dia] || []).push({ u: x.u, name: r.nombre, g: norm(r.grupo), h: String(r.fecha || '').slice(11, 16) }); if (x.done === m.nm && x.ok === m.nm && !test[x.u]) (first[x.dia] = first[x.dia] || []).push(x.u); }
    else if (m.bonus[r.id]) { x.bdone++; if (ok) x.bok++; }
  });
  var N = +c.primeros_doble || 0, mult = +c.multiplicador_primeros || 1, need0 = +c.minimo_correctas || 0;
  var by = {};
  Object.keys(ud).forEach(function (k) {
    var x = ud[k], need = Math.min(need0, x.m.nm), t = 0;
    if (x.m.nm && x.ok === x.m.nm) t = +c.boletos_todas || 0; else if (x.m.nm && x.ok >= need) t = +c.boletos_minimo || 0;
    var bon = x.m.nb > 0 && x.bok === x.m.nb; if (bon) t += +c.boletos_bonus || 0;
    var pos = (first[x.dia] || []).indexOf(x.u), dbl = pos >= 0 && pos < N; if (dbl) t *= mult;
    x.t = t; x.bon = bon; x.dbl = dbl; by[k] = x;
  });
  // Pregunta abierta: premio = SI en la hoja Abiertas -> + boletos_abierta (no se multiplica)
  var ab = +c.boletos_abierta || 0;
  (open || []).forEach(function (r) {
    if (norm(r.premio) !== 'si') return;
    var k = norm(r.usuario) + '|' + r.dia, x = by[k] = by[k] || { u: norm(r.usuario), dia: String(r.dia), t: 0 };
    if (!x.ab) { x.ab = true; x.t += ab; }
  });
  return { by: by, first: first, fin: fin, N: N };
}
function board(u, users, T) {
  var us = users.filter(function (r) { return norm(r.grupo) === norm(u.grupo) && norm(r.prueba) !== 'si'; });
  var tot = {}; Object.keys(T.by).forEach(function (k) { var x = T.by[k]; tot[x.u] = (tot[x.u] || 0) + x.t; });
  var b = us.map(function (r) { return { name: r.nombre, pts: tot[norm(r.usuario)] || 0, me: norm(r.usuario) === norm(u.usuario) }; });
  b.sort(function (x, y) { return y.pts - x.pts || String(x.name).localeCompare(String(y.name)); });
  var rank = 0, last = null;
  b.forEach(function (r, i) { if (r.pts !== last) { rank = i + 1; last = r.pts; } r.rank = rank; });
  return { b: b, tot: tot };
}
function hoy(u, d, list, users, T) {
  // Competición de hoy dentro del grupo del niño (jóvenes / mayores por separado).
  var me = norm(u.usuario), dia = String(d.dia), g = norm(u.grupo), test = {}, grp = {};
  users.forEach(function (r) { var k = norm(r.usuario); grp[k] = norm(r.grupo); if (norm(r.prueba) === 'si') test[k] = 1; });
  var show = function (x) { return grp[x] === g && (!test[x] || x === me); }, seen = {}, order = [];
  rows('Vistos').forEach(function (r) { var x = norm(r.usuario); if (String(r.dia) === dia && show(x) && !seen[x]) { seen[x] = 1; order.push(x); } });
  list.forEach(function (r) { var x = norm(r.usuario); if (String(r.dia) === dia && show(x)) seen[x] = 1; });
  var dbl = (T.first[dia] || []).slice(0, T.N), fin = (T.fin[dia] || []).filter(function (x) { return show(x.u); });
  var lista = fin.map(function (x, i) { return { n: i + 1, name: x.name, g: x.g, h: x.h, me: x.u === me, x2: dbl.indexOf(x.u) >= 0 }; });
  var mine = lista.filter(function (x) { return x.me; })[0], vi = order.indexOf(me);
  return { vistos: Object.keys(seen).length, terminaron: lista.length, puesto: mine ? mine.n : null, visto: vi >= 0 ? vi + 1 : null, lista: lista };
}
function state(u, d, list) {
  var c = cfg(), qs = questions(u, d, c), me = norm(u.usuario), dia = String(d.dia);
  var mine = list.filter(function (r) { return norm(r.usuario) === me && String(r.dia) === dia; });
  var done = {};
  mine.forEach(function (r) { done[r.id] = { ok: r.correcta === 'SI' }; });
  var open = rows('Abiertas'), users = rows('Usuarios'), T = tickets(list, users, c, open), B = board(u, users, T);
  var myOpen = open.filter(function (r) { return norm(r.usuario) === me && String(r.dia) === dia; })[0];
  var x = T.by[me + '|' + dia] || {}, mr = B.b.filter(function (r) { return r.me; })[0];
  var perDay = {}; Object.keys(T.by).forEach(function (k) { var y = T.by[k]; if (y.u === me) perDay[y.dia] = (perDay[y.dia] || 0) + y.t; });
  return { day: +d.dia, group: d.grupo, name: u.nombre, questions: qs.map(pub), done: done,
    today: x.t || 0, bonusOk: !!x.bon, doble: !!x.dbl, quedan: Math.max(0, T.N - (T.first[dia] || []).length),
    rules: { min: +c.minimo_correctas || 0, tmin: +c.boletos_minimo || 0, tall: +c.boletos_todas || 0, tbon: +c.boletos_bonus || 0, n: T.N, mult: +c.multiplicador_primeros || 1 },
    abierta: c.pregunta_abierta ? { q: c.pregunta_abierta, text: myOpen ? myOpen.respuesta : '', premio: !!(myOpen && norm(myOpen.premio) === 'si'), t: +c.boletos_abierta || 0, n: +c.premiados_abierta || 10 } : null,
    total: B.tot[me] || 0, mine: perDay, hoy: hoy(u, d, list, users, T), rank: mr ? mr.rank : null, of: B.b.length, board: B.b };
}

function handle(p) {
  var u = auth(p);
  if (p.a === 'login') return { name: u.nombre, group: u.grupo };
  var t = dayFor(p, u), d = t.d;
  if (t.closed) return { closed: t.closed, day: +d.dia, group: d.grupo, fecha: d.fecha, name: u.nombre };
  if (p.a === 'open') return state(u, d, answers());
  if (p.a === 'visto') {
    var lv = LockService.getScriptLock(); lv.waitLock(20000);
    try {
      var sh = tab('Vistos', ['fecha', 'usuario', 'nombre', 'grupo', 'dia']);
      var was = rows('Vistos').some(function (r) { return norm(r.usuario) === norm(u.usuario) && String(r.dia) === String(d.dia); });
      if (!was) sh.appendRow([new Date(), u.usuario, u.nombre, d.grupo, d.dia]);
    } finally { lv.releaseLock(); }
    return state(u, d, answers());
  }
  if (p.a === 'text') {
    var txt = String(p.text || '').trim().slice(0, 2000);
    if (txt.length < 10) fail('Escribe un poco más, por favor.');
    if (/^[=+\-@]/.test(txt)) txt = "'" + txt;
    var lk = LockService.getScriptLock(); lk.waitLock(20000);
    try {
      var had = rows('Abiertas').some(function (r) { return norm(r.usuario) === norm(u.usuario) && String(r.dia) === String(d.dia); });
      if (!had) ss().getSheetByName('Abiertas').appendRow([new Date(), u.usuario, u.nombre, d.grupo, d.dia, txt, '']);
    } finally { lk.releaseLock(); }
    return state(u, d, answers());
  }
  if (p.a === 'answer') {
    var lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      var list = answers(), qs = questions(u, d, cfg()), q = qs.filter(function (r) { return r.id === String(p.id); })[0];
      if (!q) fail('Pregunta no encontrada.');
      var prev = list.filter(function (r) { return norm(r.usuario) === norm(u.usuario) && r.id === q.id; })[0];
      var ok, orig = q.perm[+p.choice];
      if (orig === undefined) fail('Respuesta no válida.');
      if (prev) { ok = prev.correcta === 'SI'; orig = 'ABCD'.indexOf(String(prev.eleccion)); }
      else {
        ok = orig === q.right;
        ss().getSheetByName('Respuestas').appendRow([new Date(), u.usuario, u.nombre, d.grupo, d.dia, q.id, 'ABCD'[orig], ok ? 'SI' : 'NO']);
        list.push({ fecha: Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'), usuario: u.usuario, nombre: u.nombre, grupo: d.grupo, dia: String(d.dia), id: q.id, eleccion: 'ABCD'[orig], correcta: ok ? 'SI' : 'NO' });
      }
      var st = state(u, d, list);
      st.result = { id: q.id, ok: ok, choice: q.perm.indexOf(orig), correct: q.perm.indexOf(q.right), e: q.explicacion, p: q.pagina, again: !!prev };
      return st;
    } finally { lock.releaseLock(); }
  }
  fail('Acción desconocida.');
}
