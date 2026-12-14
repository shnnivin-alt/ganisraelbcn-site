// Servidor del sitio del cuaderno (Google Apps Script, aplicación web, acceso: cualquier usuario).
// Hojas: Usuarios, Dias, Preguntas, Config, Respuestas. Ver tools/README-servidor.md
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
function rows(name) {
  var v = ss().getSheetByName(name).getDataRange().getValues();
  var h = v.shift().map(function (x) { return String(x).trim().toLowerCase(); });
  return v.filter(function (r) { return r.join('') !== ''; }).map(function (r) {
    var o = {}; h.forEach(function (k, i) { o[k] = r[i] instanceof Date ? Utilities.formatDate(r[i], TZ, 'yyyy-MM-dd') : String(r[i]).trim(); }); return o;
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
function hash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000003; return h; }
function questions(u, d) {
  var q = rows('Preguntas').filter(function (r) { return norm(r.grupo) === norm(d.grupo) && String(r.dia) === String(d.dia); });
  var main = q.filter(function (r) { return norm(r.tipo) !== 'bonus'; });
  var bon = q.filter(function (r) { return norm(r.tipo) === 'bonus'; });
  if (bon.length) main.push(bon[hash(norm(u.usuario) + d.dia) % bon.length]);
  return main;
}
function pub(r, i) {
  return { n: i + 1, id: r.id, bonus: norm(r.tipo) === 'bonus', q: r.pregunta, o: [r.a, r.b, r.c, r.d].filter(function (x) { return x !== ''; }) };
}
function answers() { return rows('Respuestas'); }
function score(list, user, c) {
  var tot = 0, byDay = {};
  list.forEach(function (r) { if (norm(r.usuario) === norm(user)) { var p = +r.puntos || 0; tot += p; byDay[r.dia] = (byDay[r.dia] || 0) + p; } });
  return { total: tot, byDay: byDay };
}
function board(u, list) {
  var us = rows('Usuarios').filter(function (r) { return norm(r.grupo) === norm(u.grupo) && norm(r.prueba) !== 'si'; });
  var pts = {}; list.forEach(function (r) { var k = norm(r.usuario); pts[k] = (pts[k] || 0) + (+r.puntos || 0); });
  var b = us.map(function (r) { return { name: r.nombre, pts: pts[norm(r.usuario)] || 0, me: norm(r.usuario) === norm(u.usuario) }; });
  b.sort(function (x, y) { return y.pts - x.pts || String(x.name).localeCompare(String(y.name)); });
  var rank = 0, last = null;
  b.forEach(function (r, i) { if (r.pts !== last) { rank = i + 1; last = r.pts; } r.rank = rank; });
  return b;
}
function state(u, d, list) {
  var qs = questions(u, d), mine = list.filter(function (r) { return norm(r.usuario) === norm(u.usuario) && String(r.dia) === String(d.dia); });
  var done = {};
  mine.forEach(function (r) { done[r.id] = { choice: +r.eleccion, ok: r.correcta === 'SI', pts: +r.puntos || 0 }; });
  var s = score(list, u.usuario);
  var b = board(u, list), me = b.filter(function (r) { return r.me; })[0];
  return { day: +d.dia, group: d.grupo, name: u.nombre, questions: qs.map(pub), done: done,
    today: s.byDay[d.dia] || 0, total: s.total, rank: me ? me.rank : null, of: b.length, board: b };
}

function handle(p) {
  var u = auth(p);
  if (p.a === 'login') return { name: u.nombre, group: u.grupo };
  var t = dayFor(p, u), d = t.d;
  if (t.closed) return { closed: t.closed, day: +d.dia, group: d.grupo, fecha: d.fecha, name: u.nombre };
  if (p.a === 'open') return state(u, d, answers());
  if (p.a === 'answer') {
    var lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      var list = answers(), qs = questions(u, d), q = qs.filter(function (r) { return r.id === String(p.id); })[0];
      if (!q) fail('Pregunta no encontrada.');
      var prev = list.filter(function (r) { return norm(r.usuario) === norm(u.usuario) && r.id === q.id; })[0];
      var ok, pts, choice = +p.choice;
      if (prev) { ok = prev.correcta === 'SI'; pts = +prev.puntos || 0; choice = +prev.eleccion; }
      else {
        var c = cfg(); ok = choice === 'ABCD'.indexOf(String(q.correcta).toUpperCase());
        pts = ok ? +(norm(q.tipo) === 'bonus' ? c.puntos_bonus : c.puntos_correcta) || 0 : 0;
        ss().getSheetByName('Respuestas').appendRow([new Date(), u.usuario, u.nombre, d.grupo, d.dia, q.id, choice, ok ? 'SI' : 'NO', pts]);
        list.push({ usuario: u.usuario, dia: d.dia, id: q.id, eleccion: choice, correcta: ok ? 'SI' : 'NO', puntos: pts });
      }
      var st = state(u, d, list);
      st.result = { id: q.id, ok: ok, choice: choice, correct: 'ABCD'.indexOf(String(q.correcta).toUpperCase()), e: q.explicacion, p: q.pagina, pts: pts, again: !!prev };
      return st;
    } finally { lock.releaseLock(); }
  }
  fail('Acción desconocida.');
}
