// Guarda cada respuesta del sitio en esta hoja de cálculo.
// Instalar: en la hoja, Extensiones > Apps Script, pegar esto, Implementar > Nueva implementación >
// Aplicación web, "Ejecutar como: yo", "Quién tiene acceso: cualquier usuario". Copiar la URL a SUBMIT_URL en assets/data.js.
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sh.getLastRow() === 0) sh.appendRow(['Fecha', 'Grupo', 'Día', 'Nombre', 'Aciertos', 'De', 'Bonus', 'Respuestas', 'Código']);
  sh.appendRow([new Date(), d.group, d.day, String(d.name).slice(0, 60), d.score, d.of, d.bonus ? '★' : '', "'" + d.answers, d.code]);
  return ContentService.createTextOutput('ok');
}
