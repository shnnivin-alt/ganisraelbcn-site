// Servidor del sitio del cuaderno (Google Apps Script, aplicación web, acceso: cualquier usuario).
// Hojas: Usuarios, Dias, Preguntas, Config, Respuestas, Abiertas, Vistos (se crea sola), Extras (boletos del equipo), Marcas (lo que marcan los madrijim).
var SS_ID = '1ixVihzgHHkM4TD4r1XNF4CiP2i425zZoHiI0TEPvzuI';
var TZ = 'Europe/Madrid';

function doPost(e) {
  var out; _memo = {};
  try { out = handle(JSON.parse(e.postData.contents)); }
  catch (err) { out = { error: String(err.message || err) }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() { return ContentService.createTextOutput('ok'); }

var _ss = null, _memo = {};
function ss() { return _ss || (_ss = SpreadsheetApp.openById(SS_ID)); }
// Cada hoja se lee una sola vez por petición. forget() después de escribir en ella.
function rows(name, fmt) {
  var key = name + '|' + (fmt || ''); if (_memo[key]) return _memo[key];
  var sh = ss().getSheetByName(name); if (!sh) return (_memo[key] = []);
  var v = sh.getDataRange().getValues();
  var h = v.shift().map(function (x) { return String(x).trim().toLowerCase(); });
  return (_memo[key] = v.filter(function (r) { return r.join('') !== ''; }).map(function (r) {
    var o = {}; h.forEach(function (k, i) { o[k] = r[i] instanceof Date ? Utilities.formatDate(r[i], TZ, fmt || 'yyyy-MM-dd') : String(r[i]).trim(); }); return o;
  }));
}
function forget(name) { Object.keys(_memo).forEach(function (k) { if (k.split('|')[0] === name) delete _memo[k]; }); }
function cfg() { var c = {}; rows('Config', 'yyyy-MM-dd HH:mm').forEach(function (r) { c[r.clave] = r.valor; }); return c; }
function norm(s) { return String(s || '').trim().toLowerCase(); }
function fail(m) { throw new Error(m); }
function isTest(u) { return norm(u.prueba) === 'si'; }

function auth(p) {
  var u = rows('Usuarios').filter(function (r) { return norm(r.usuario) === norm(p.u); })[0];
  if (!u || String(u.codigo).trim() !== String(p.c || '').trim()) fail('Usuario o código incorrecto.');
  return u;
}
function now() { var n = new Date(); return { day: Utilities.formatDate(n, TZ, 'yyyy-MM-dd'), h: +Utilities.formatDate(n, TZ, 'H') }; }
function groupDays(g) {
  return rows('Dias').filter(function (r) { return norm(r.grupo) === norm(g); }).sort(function (a, b) { return +a.dia - +b.dia; });
}
// Shabat: entre Config shabat_desde y shabat_hasta ("2026-12-25 17:00") todo está cerrado, salvo para los usuarios de prueba.
function stamp(v) { return v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd HH:mm') : String(v || '').trim(); }
function shabat() {
  var c = cfg(), a = stamp(c.shabat_desde), b = stamp(c.shabat_hasta);
  if (!a || !b) return null;
  var t = stamp(new Date());
  return { on: t >= a && t < b, desde: a, hasta: b };
}
// Un día puede durar varios días: columna opcional hasta en Dias (vacía = solo la fecha).
function hasta(d) { return d.hasta || d.fecha; }
// Estado de un día: pronto (todavía no), hoy, atrasado (ya pasó, se puede completar con la mitad de boletos), fin (terminó el campamento).
function status(d, test) {
  var sb = shabat(); if (sb && sb.on && !test) return { st: 'shabat', open: false };
  var t = now(), last = groupDays(d.grupo).map(hasta).sort().pop();
  var st = (t.day < d.fecha || (t.day === d.fecha && t.h < 6)) ? 'pronto' : t.day <= hasta(d) ? 'hoy' : t.day <= last ? 'atrasado' : 'fin';
  return { st: st, open: test || st === 'hoy' || st === 'atrasado' };
}
function dayFor(p, u) {
  var d = rows('Dias').filter(function (r) { return norm(r.clave) === norm(p.k); })[0];
  if (!d) fail('Este código QR no existe.');
  if (norm(d.grupo) !== norm(u.grupo)) fail('Este código QR es del otro grupo.');
  var s = status(d, isTest(u));
  return { d: d, st: s.st, closed: s.open ? null : s.st };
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
    return { id: x.id, tipo: x.tipo, pregunta: x.pregunta, explicacion: x.explicacion, pagina: x.pagina,
      perm: shuffle(idx, r), right: 'ABCD'.indexOf(String(x.correcta).toUpperCase()), opts: opts };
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
// Día atrasado (la primera respuesta llega después de la fecha del día): boletos x factor_atrasado (0,5),
// redondeado hacia arriba, y sin doble premio.
function tickets(list, users, c, open) {
  var meta = {}, fechas = {};
  rows('Dias').forEach(function (r) { fechas[norm(r.grupo) + '|' + r.dia] = hasta(r); });
  rows('Preguntas').forEach(function (r) {
    var k = norm(r.grupo) + '|' + r.dia; meta[k] = meta[k] || { main: {}, bonus: {}, nm: 0, nb: 0 };
    if (norm(r.tipo) === 'bonus') { meta[k].bonus[r.id] = 1; meta[k].nb++; } else { meta[k].main[r.id] = 1; meta[k].nm++; }
  });
  Object.keys(meta).forEach(function (k) { var n = counts(c, meta[k].nm, meta[k].nb); meta[k].nm = n.m; meta[k].nb = n.b; });
  var test = {}; users.forEach(function (r) { if (norm(r.prueba) === 'si') test[norm(r.usuario)] = 1; });
  var ud = {}, first = {}, fin = {};
  list.forEach(function (r) {
    var gk = norm(r.grupo) + '|' + r.dia, m = meta[gk]; if (!m) return;
    var k = norm(r.usuario) + '|' + r.dia, x = ud[k];
    if (!x) x = ud[k] = { u: norm(r.usuario), dia: String(r.dia), m: m, ok: 0, done: 0, bok: 0, bdone: 0,
      late: !!fechas[gk] && String(r.fecha || '').slice(0, 10) > fechas[gk] };
    var ok = r.correcta === 'SI';
    if (m.main[r.id]) {
      x.done++; if (ok) x.ok++;
      if (x.done === m.nm && !x.late) (fin[x.dia] = fin[x.dia] || []).push({ u: x.u, name: r.nombre, g: norm(r.grupo), f: String(r.fecha || ''), h: String(r.fecha || '').slice(11, 16) });
      if (x.done === m.nm && x.ok === m.nm && !test[x.u] && !x.late) (first[x.dia] = first[x.dia] || []).push(x.u);
    }
    else if (m.bonus[r.id]) { x.bdone++; if (ok) x.bok++; }
  });
  var N = +c.primeros_doble || 0, mult = +c.multiplicador_primeros || 1, need0 = +c.minimo_correctas || 0;
  var f = c.factor_atrasado === undefined || c.factor_atrasado === '' ? 0.5 : +String(c.factor_atrasado).replace(',', '.');
  var by = {};
  Object.keys(ud).forEach(function (k) {
    var x = ud[k], need = Math.min(need0, x.m.nm), t = 0;
    if (x.m.nm && x.ok === x.m.nm) t = +c.boletos_todas || 0; else if (x.m.nm && x.ok >= need) t = +c.boletos_minimo || 0;
    var bon = x.m.nb > 0 && x.bok === x.m.nb; if (bon) t += +c.boletos_bonus || 0;
    var pos = (first[x.dia] || []).indexOf(x.u), dbl = pos >= 0 && pos < N; if (dbl) t *= mult;
    if (x.late) t = Math.ceil(t * f);
    x.t = t; x.bon = bon; x.dbl = dbl; by[k] = x;
  });
  // Marcas de los madrijim (niños sin móvil): preguntas = boletos_todas, bonus = + boletos_bonus. Sin doble premio y sin
  // descuento por atraso. Si el niño también responde en el sitio, se queda con lo mejor de los dos, nunca con la suma.
  var mk = marcas(), tall = +c.boletos_todas || 0, tbon = +c.boletos_bonus || 0;
  Object.keys(mk).forEach(function (k) {
    var q = mk[k]; if (!q.p && !q.b) return;
    var gk = q.g + '|' + q.dia, x = by[k];
    if (!x) x = by[k] = { u: q.u, dia: q.dia, m: meta[gk] || { main: {}, bonus: {}, nm: 0, nb: 0 }, ok: 0, done: 0, bok: 0, bdone: 0, t: 0 };
    var solo = x.m.nm > 0 && x.done >= x.m.nm, extra = q.b && !x.bon ? tbon : 0;
    x.t = Math.max(x.t + extra, q.p ? tall + (q.b || x.bon ? tbon : 0) : 0);
    // En el orden de llegada cuenta la hora de la marca, si se hizo dentro de las fechas del día.
    if (q.p && !solo && !(fechas[gk] && q.p.f.slice(0, 10) > fechas[gk])) (fin[q.dia] = fin[q.dia] || []).push({ u: q.u, name: q.name, g: q.g, f: q.p.f, h: q.p.f.slice(11, 16) });
  });
  Object.keys(fin).forEach(function (d) { fin[d] = fin[d].map(function (e, i) { return [e, i]; }).sort(function (a, b) { return a[0].f < b[0].f ? -1 : a[0].f > b[0].f ? 1 : a[1] - b[1]; }).map(function (e) { return e[0]; }); });
  // Pregunta abierta: premio = SI en la hoja Abiertas -> + boletos_abierta (no se multiplica)
  var ab = +c.boletos_abierta || 0;
  (open || []).forEach(function (r) {
    if (norm(r.premio) !== 'si') return;
    var k = norm(r.usuario) + '|' + r.dia, x = by[k] = by[k] || { u: norm(r.usuario), dia: String(r.dia), t: 0 };
    if (!x.ab) { x.ab = true; x.t += ab; }
  });
  // Boletos del equipo (hoja Extras: fecha, usuario, boletos, motivo, visible)
  var ex = {};
  rows('Extras').forEach(function (r) {
    var n = +String(r.boletos).replace(',', '.'); if (!r.usuario || !n) return;
    (ex[norm(r.usuario)] = ex[norm(r.usuario)] || []).push({ f: r.fecha, n: n, m: r.motivo || '' });
  });
  return { by: by, first: first, fin: fin, N: N, ex: ex, fechas: fechas, mk: mk };
}
// Hoja Marcas (fecha, usuario, nombre, grupo, dia, paso, madrij): una fila por marca; paso = video, preguntas o bonus.
// Devuelve { 'usuario|dia': { u, name, g, dia, v, p, b } }, con { f: fecha, by: madrij } en cada paso marcado.
function marcas() {
  var out = {}, L = { video: 'v', preguntas: 'p', bonus: 'b' };
  rows('Marcas', 'yyyy-MM-dd HH:mm').forEach(function (r) {
    var s = L[norm(r.paso)], u = norm(r.usuario), k = u + '|' + r.dia; if (!s || !u) return;
    var o = out[k] = out[k] || { u: u, name: r.nombre, g: norm(r.grupo), dia: String(r.dia) };
    if (!o[s]) o[s] = { f: String(r.fecha || ''), by: r.madrij || '' };
  });
  return out;
}
// ¿Completó el día? Respondió todas las obligatorias en el sitio, o un madrij marcó sus preguntas.
function completo(T, k) {
  var x = T.by[k];
  return !!(T.mk[k] && T.mk[k].p) || !!(x && x.m && x.m.nm && x.done >= x.m.nm);
}
function board(u, users, T) {
  var us = users.filter(function (r) { return norm(r.grupo) === norm(u.grupo) && norm(r.prueba) !== 'si'; });
  var tot = {}; Object.keys(T.by).forEach(function (k) { var x = T.by[k]; tot[x.u] = (tot[x.u] || 0) + x.t; });
  Object.keys(T.ex).forEach(function (k) { T.ex[k].forEach(function (e) { tot[k] = (tot[k] || 0) + e.n; }); });
  var b = us.map(function (r) { return { k: norm(r.usuario), name: r.nombre, pts: tot[norm(r.usuario)] || 0, me: norm(r.usuario) === norm(u.usuario) }; });
  b.sort(function (x, y) { return y.pts - x.pts || String(x.name).localeCompare(String(y.name)); });
  var rank = 0, last = null;
  b.forEach(function (r, i) { if (r.pts !== last) { rank = i + 1; last = r.pts; } r.rank = rank; });
  // Movimiento desde ayer: el puesto que tenía cada uno sin los boletos de hoy (mv > 0 = ha subido).
  var hoyD = now().day, g = norm(u.grupo), ayer = {}, algo = 0;
  var fd = function (v) { return v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : String(v || '').slice(0, 10); };
  Object.keys(T.by).forEach(function (k) { var x = T.by[k], f = T.fechas[g + '|' + x.dia]; if (f && f < hoyD) { ayer[x.u] = (ayer[x.u] || 0) + x.t; algo += x.t; } });
  Object.keys(T.ex).forEach(function (k) { T.ex[k].forEach(function (e) { if (fd(e.f) < hoyD) { ayer[k] = (ayer[k] || 0) + e.n; algo += e.n; } }); });
  if (algo) {
    var y = us.map(function (r) { return { k: norm(r.usuario), name: r.nombre, pts: ayer[norm(r.usuario)] || 0 }; }), pr = {};
    y.sort(function (x, z) { return z.pts - x.pts || String(x.name).localeCompare(String(z.name)); });
    rank = 0; last = null; y.forEach(function (r, i) { if (r.pts !== last) { rank = i + 1; last = r.pts; } pr[r.k] = rank; });
    b.forEach(function (r) { if (pr[r.k] !== undefined) r.mv = pr[r.k] - r.rank; });
  }
  b.forEach(function (r) { delete r.k; });
  return { b: b, tot: tot };
}
function hoy(u, d, list, users, T) {
  // Competición de hoy dentro del grupo del niño (jóvenes / mayores por separado).
  var me = norm(u.usuario), dia = String(d.dia), g = norm(u.grupo), test = {}, grp = {};
  users.forEach(function (r) { var k = norm(r.usuario); grp[k] = norm(r.grupo); if (norm(r.prueba) === 'si') test[k] = 1; });
  var show = function (x) { return grp[x] === g && (!test[x] || x === me); }, seen = {}, order = [];
  rows('Vistos').forEach(function (r) { var x = norm(r.usuario); if (String(r.dia) === dia && show(x) && !seen[x]) { seen[x] = 1; order.push(x); } });
  list.forEach(function (r) { var x = norm(r.usuario); if (String(r.dia) === dia && show(x)) seen[x] = 1; });
  Object.keys(T.mk).forEach(function (k) { var q = T.mk[k]; if (q.dia === dia && show(q.u)) seen[q.u] = 1; });
  var dbl = (T.first[dia] || []).slice(0, T.N), fin = (T.fin[dia] || []).filter(function (x) { return show(x.u); });
  var lista = fin.map(function (x, i) { return { n: i + 1, name: x.name, g: x.g, h: x.h, me: x.u === me, x2: dbl.indexOf(x.u) >= 0 }; });
  var mine = lista.filter(function (x) { return x.me; })[0], vi = order.indexOf(me);
  return { vistos: Object.keys(seen).length, terminaron: lista.length, puesto: mine ? mine.n : null, visto: vi >= 0 ? vi + 1 : null, lista: lista };
}
// Página de inicio del niño: boletos, puesto, vecinos en la tabla, los 7 días y los boletos del equipo.
function home(u, T, B, c) {
  var me = norm(u.usuario), test = isTest(u), i = -1, sb = shabat();
  B.b.forEach(function (r, k) { if (r.me) i = k; });
  var days = groupDays(u.grupo).map(function (d) {
    var s = status(d, test), x = T.by[me + '|' + d.dia];
    return { d: +d.dia, fecha: d.fecha, st: s.st, k: s.open ? d.clave : '', t: x ? x.t : null,
      abre: sb && String(d.fecha) === sb.hasta.slice(0, 10) ? sb.hasta.slice(11, 16) : '6:00',
      hecho: completo(T, me + '|' + d.dia), late: !!(x && x.late) };
  });
  return { name: u.nombre, group: norm(u.grupo), total: B.tot[me] || 0, rank: i >= 0 ? B.b[i].rank : null, of: B.b.length,
    top: B.b.slice(0, 3), near: i >= 0 ? B.b.slice(Math.max(0, i - 2), i + 3) : [], board: B.b, days: days,
    extras: T.ex[me] || [], muro: muro(u), test: test, shabat: sb && sb.on && !test ? sb.hasta.slice(11, 16) : '',
    rules: { min: +c.minimo_correctas || 0, tmin: +c.boletos_minimo || 0, tall: +c.boletos_todas || 0, tbon: +c.boletos_bonus || 0, n: T.N, mult: +c.multiplicador_primeros || 1, nq: +c.preguntas_dia || 5, nb: c.bonus_dia === '' || c.bonus_dia === undefined ? 2 : +c.bonus_dia },
    abierta: c.pregunta_abierta ? { q: c.pregunta_abierta, t: +c.boletos_abierta || 0, n: +c.premiados_abierta || 10 } : null };
}
// Muro del campamento: boletos del equipo que los madrijim decidieron mostrar (hoja Extras, columna visible):
// grupo = lo ve todo el grupo del niño, todos = lo ve todo el campamento, vacío o nino = solo el niño.
// Los boletos del mismo día, motivo y número se juntan en una sola línea.
function muro(u) {
  var who = {}, g = norm(u.grupo), me = norm(u.usuario), out = [], idx = {};
  rows('Usuarios').forEach(function (r) { who[norm(r.usuario)] = r; });
  rows('Extras').forEach(function (r) {
    var v = norm(r.visible), k = norm(r.usuario), x = who[k], n = +String(r.boletos).replace(',', '.');
    if (!x || !(n > 0) || isTest(x)) return;
    if (v !== 'todos' && !(v === 'grupo' && norm(x.grupo) === g)) return;
    var key = [r.fecha, r.motivo, n, v, v === 'grupo' ? norm(x.grupo) : ''].join('|'), e = idx[key];
    if (!e) { e = idx[key] = { f: r.fecha, m: r.motivo || '', n: n, v: v, names: [], me: false }; out.push(e); }
    if (k === me) e.me = true; else e.names.push(x.nombre);
  });
  return out.reverse().slice(0, 8).map(function (e) {
    return { f: e.f, m: e.m, n: e.n, v: e.v, me: e.me, names: e.names.slice(0, 3), mas: Math.max(0, e.names.length - 3) };
  });
}
function homeOnly(u) {
  var c = cfg(), users = rows('Usuarios'), T = tickets(answers(), users, c, rows('Abiertas')), B = board(u, users, T);
  return { home: home(u, T, B, c), name: u.nombre, group: norm(u.grupo) };
}
function state(u, d, list, st) {
  var c = cfg(), qs = questions(u, d, c), me = norm(u.usuario), dia = String(d.dia);
  var mine = list.filter(function (r) { return norm(r.usuario) === me && String(r.dia) === dia; });
  var done = {};
  mine.forEach(function (r) { done[r.id] = { ok: r.correcta === 'SI' }; });
  var open = rows('Abiertas'), users = rows('Usuarios'), T = tickets(list, users, c, open), B = board(u, users, T);
  var myOpen = open.filter(function (r) { return norm(r.usuario) === me && String(r.dia) === dia; })[0];
  var x = T.by[me + '|' + dia] || {}, mr = B.b.filter(function (r) { return r.me; })[0];
  // ¿Este día cuenta como atrasado? Si ya empezó, lo decide su primera respuesta; si no, la fecha de hoy.
  var late = x.late !== undefined ? !!x.late : st === 'atrasado';
  var perDay = {}; Object.keys(T.by).forEach(function (k) { var y = T.by[k]; if (y.u === me) perDay[y.dia] = (perDay[y.dia] || 0) + y.t; });
  return { day: +d.dia, group: d.grupo, name: u.nombre, questions: qs.map(pub), done: done, video: d.video || '', late: late,
    today: x.t || 0, bonusOk: !!x.bon, doble: !!x.dbl, quedan: late ? 0 : Math.max(0, T.N - (T.first[dia] || []).length),
    rules: { min: +c.minimo_correctas || 0, tmin: +c.boletos_minimo || 0, tall: +c.boletos_todas || 0, tbon: +c.boletos_bonus || 0, n: T.N, mult: +c.multiplicador_primeros || 1 },
    abierta: c.pregunta_abierta ? { q: c.pregunta_abierta, text: myOpen ? myOpen.respuesta : '', premio: !!(myOpen && norm(myOpen.premio) === 'si'), t: +c.boletos_abierta || 0, n: +c.premiados_abierta || 10 } : null,
    total: B.tot[me] || 0, mine: perDay, hoy: hoy(u, d, list, users, T), rank: mr ? mr.rank : null, of: B.b.length, board: B.b,
    home: home(u, T, B, c) };
}

function handle(p) {
  if (String(p.a || '').indexOf('adm_') === 0) return admin(p);
  var u = auth(p);
  if (p.a === 'login') return { name: u.nombre, group: u.grupo };
  if (p.a === 'home') return homeOnly(u);
  var t = dayFor(p, u), d = t.d;
  if (t.closed) { var h = homeOnly(u); h.closed = t.closed; h.day = +d.dia; h.fecha = d.fecha; return h; }
  if (p.a === 'open') return state(u, d, answers(), t.st);
  if (p.a === 'visto') {
    var lv = LockService.getScriptLock(); lv.waitLock(20000);
    try {
      var sh = tab('Vistos', ['fecha', 'usuario', 'nombre', 'grupo', 'dia']); forget('Vistos');
      var was = rows('Vistos').some(function (r) { return norm(r.usuario) === norm(u.usuario) && String(r.dia) === String(d.dia); });
      if (!was) sh.appendRow([new Date(), u.usuario, u.nombre, d.grupo, d.dia]);
    } finally { lv.releaseLock(); }
    forget('Vistos');
    return state(u, d, answers(), t.st);
  }
  if (p.a === 'text') {
    var txt = String(p.text || '').trim().slice(0, 2000);
    if (txt.length < 10) fail('Escribe un poco más, por favor.');
    if (/^[=+\-@]/.test(txt)) txt = "'" + txt;
    var lk = LockService.getScriptLock(); lk.waitLock(20000);
    try {
      forget('Abiertas');
      var had = rows('Abiertas').some(function (r) { return norm(r.usuario) === norm(u.usuario) && String(r.dia) === String(d.dia); });
      if (!had) ss().getSheetByName('Abiertas').appendRow([new Date(), u.usuario, u.nombre, d.grupo, d.dia, txt, '']);
    } finally { lk.releaseLock(); }
    forget('Abiertas');
    return state(u, d, answers(), t.st);
  }
  if (p.a === 'answer') {
    var q = questions(u, d, cfg()).filter(function (r) { return r.id === String(p.id); })[0];
    if (!q) fail('Pregunta no encontrada.');
    var orig = q.perm[+p.choice], ok, prev, list;
    if (orig === undefined) fail('Respuesta no válida.');
    // Dentro del candado solo se comprueba y se escribe; el cálculo de la tabla va después, para no hacer cola.
    var lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      forget('Respuestas'); list = answers();
      prev = list.filter(function (r) { return norm(r.usuario) === norm(u.usuario) && r.id === q.id; })[0];
      if (prev) { ok = prev.correcta === 'SI'; orig = 'ABCD'.indexOf(String(prev.eleccion)); }
      else {
        ok = orig === q.right;
        ss().getSheetByName('Respuestas').appendRow([new Date(), u.usuario, u.nombre, d.grupo, d.dia, q.id, 'ABCD'[orig], ok ? 'SI' : 'NO']);
        list = list.concat([{ fecha: Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'), usuario: u.usuario, nombre: u.nombre, grupo: d.grupo, dia: String(d.dia), id: q.id, eleccion: 'ABCD'[orig], correcta: ok ? 'SI' : 'NO' }]);
      }
    } finally { lock.releaseLock(); }
    var st = state(u, d, list, t.st);
    st.result = { id: q.id, ok: ok, choice: q.perm.indexOf(orig), correct: q.perm.indexOf(q.right), e: q.explicacion, p: q.pagina, again: !!prev };
    return st;
  }
  fail('Acción desconocida.');
}
