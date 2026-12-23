/* Escritorio de los madrijim · hebreo y español · habla con admin.gs (acciones adm_...) */
{
const API = window.API_ADM || '';
const LSK = 'ganisrael-desk';
const COL = ['#2A6FB0', '#23806F', '#357A2B', '#E8A52D', '#D9A80F', '#E06A4E', '#7A5AA6'];
const GR = ['jovenes', 'mayores'];
const DN = {
  he: ['תפילה', 'תורה', 'כשרות', 'שבת', 'ברכות', 'כיבוד אב ואם', 'אהבת ישראל'],
  es: ['Tefilá', 'Torá', 'Kashrut', 'Shabat', 'Brajot', 'Kibud Av vaEm', 'Ahavat Israel']
};
// Motivos listos para los boletos del equipo. El niño los ve en el sitio, por eso van en español.
const MOTIVOS = ['Llegaste a tiempo a la tefilá', 'Ayudaste a un amigo', 'Participaste en la clase', 'Ganaste el concurso del día', 'Buen comportamiento'];

const TX = {
he: {
  app: 'דסק הקעמפ', sub: 'גן ישראל ברצלונה · מדריכים', user: 'שם משתמש', pass: 'סיסמה', enter: 'כניסה', logout: 'יציאה',
  nav_hoy: 'היום', nav_ab: 'תשובות', nav_bol: 'כרטיסים', nav_ninos: 'ילדים', nav_mas: 'עוד',
  g_all: 'כולם', g_jovenes: 'צעירים', g_mayores: 'בוגרים', day: 'יום {n}', today: 'היום', refresh: 'רענון',
  updated: 'עודכן ב־{h} · מתעדכן לבד כל דקה', retry: 'לנסות שוב', other_lang: 'ES',
  finished: 'סיימו את השאלון', st_fin: 'סיימו', st_emp: 'באמצע השאלון', st_vio: 'רק צפו בסרטון', st_nada: 'עוד לא נכנסו',
  st_empezo: 'באמצע', st_vio1: 'צפה', st_nada1: 'לא נכנס',
  open_answers: 'תשובות פתוחות', chosen: 'נבחרו', tickets_today: 'כרטיסים היום', arrival: 'סדר ההגעה', missing: 'עוד לא סיימו',
  x2left: '×2 לראשונים שעונים נכון על הכול: נשארו {n} מקומות מתוך {N} (שתי הקבוצות יחד).', late: 'באיחור', nobody: 'עוד אף אחד',
  all_done: 'כולם סיימו!', q_of: '{ok}/{of} נכונות', answered_n: '{n}/{of} שאלות',
  ab_title: 'תשובות פתוחות', ab_hint: 'בכל קבוצה בוחרים עד {max} תשובות ליום. כל תשובה שנבחרת נותנת לילד כרטיס נוסף.',
  f_all: 'הכול', f_yes: 'נבחרו', f_no: 'לא נבחרו', choose: 'לבחור', chosen1: 'נבחרה', ab_none: 'עוד אין תשובות פתוחות ליום הזה.',
  test: 'בדיקה',
  bol_title: 'כרטיסי הגרלה', search: 'חיפוש לפי שם', add_tickets: 'הוספת כרטיסים', select_kids: 'סמנו את הילדים',
  sel_n: 'סומנו {n}', add_to: 'להוסיף', cancel: 'ביטול', copy_table: 'העתקת הטבלה', copied: 'הטבלה הועתקה. אפשר להדביק בגיליון.',
  copy_manual: 'מעתיקים מכאן:', team: 'צוות', total: 'סה״כ', draw: 'הגרלה', mark_group: 'לסמן את כל הקבוצה',
  amount: 'כמה כרטיסים', custom: 'מספר אחר', reason: 'הסיבה', reason_hint: 'הילד רואה את הסיבה באתר, ולכן כותבים אותה בספרדית.',
  vis: 'מי יראה את זה באתר?', vis_nino: 'רק הילד', vis_grupo: 'הקבוצה שלו', vis_todos: 'כל הקעמפ',
  vis_nino_s: 'רק הילד רואה', vis_grupo_s: 'הקבוצה רואה', vis_todos_s: 'כל הקעמפ רואה',
  vis_hint: 'הילד עצמו תמיד רואה. בקבוצה או בכל הקעמפ, זה מופיע גם בדף הבית של האחרים, בקיר "Premios de los madrijim".',
  vis_neg: 'כשמורידים כרטיסים, רק הילד רואה.',
  save: 'שמירה', added: 'נוספו כרטיסים ל־{n} ילדים', add_for: 'כרטיסים ל־{n} ילדים', add_for1: 'כרטיסים ל{name}', minus_hint: 'מספר שלילי מוריד כרטיסים.',
  sor_title: 'הגרלה', sor_hint: 'כל כרטיס הוא עוד סיכוי. ככל שיש לילד יותר כרטיסים, הסיכוי שלו גדול יותר.',
  prize: 'הפרס (לא חובה)', excl: 'בלי מי שכבר זכה', part: '{n} משתתפים · {t} כרטיסים', go_draw: 'להגריל!', drawing: 'מגרילים…',
  chance: '{t} כרטיסים מתוך {of} · סיכוי של {p}%', winners: 'הזוכים עד עכשיו', void: 'ביטול', unvoid: 'להחזיר', no_winners: 'עוד לא הוגרל אף אחד.',
  void_q: 'לבטל את הזכייה של {name}? למשל אם הוא לא נמצא. אחר כך אפשר להגריל שוב.', ready: 'מוכנים?',
  kids_title: 'ילדים', new_kid: 'ילד חדש', code: 'קוד', name: 'שם מלא', group: 'קבוצה',
  is_test: 'משתמש בדיקה: נכנס בכל שעה ולא מופיע בטבלאות', gen: 'קוד חדש', edit: 'עריכה', del: 'מחיקה',
  del_q: 'למחוק את {name}? הוא לא יוכל להיכנס יותר ולא יופיע בטבלאות. התשובות שלו נשארות בגיליון.',
  back: 'חזרה', rank_lbl: 'מקום בקבוצה, מתוך {of}', days_lbl: 'ימים שהושלמו', tickets: 'כרטיסים', days_done: '{n}/7 ימים', show: 'להציג', hide: 'להסתיר',
  watched: 'צפה בסרטון ב־{h}', not_watched: 'לא צפה בסרטון', no_answers: 'עוד לא ענה', bonus: 'בונוס', dbl: '×2',
  answered: 'ענה: {a}', right_was: 'הנכונה: {a}', team_tickets: 'כרטיסים מהצוות', none: 'אין', closed_future: 'עוד לא נפתח',
  saved: 'נשמר', deleted: 'נמחק', user_hint: 'אותיות באנגלית קטנות, ספרות, נקודה או מקף. הילד מקליד את זה בכניסה.',
  kid_login: 'פרטי הכניסה של הילד', boletos_n: '{n} כרטיסים', open_q: 'שאלה פתוחה', yes: 'כן', no: 'לא',
  mas_title: 'עוד', nav_sor: 'הגרלה', nav_q: 'סטטיסטיקה של שאלות', nav_rev: 'בדיקה לפני הקעמפ', nav_log: 'יומן פעולות',
  install: 'להוסיף למסך הבית כאפליקציה', ok: 'הבנתי',
  inst_ios: 'בספארי לוחצים על כפתור השיתוף (ריבוע עם חץ למעלה), ואז "הוספה למסך הבית".',
  inst_android: 'בכרום לוחצים על התפריט (שלוש נקודות), ואז "הוספה למסך הבית" או "התקנת אפליקציה".',
  inst_note: 'האייקון כחול וכתוב עליו MADRIJIM, כדי שלא יתבלבל עם Mi camino של הילדים.',
  lang: 'Español', hello: 'שלום, {name}',
  q_title: 'סטטיסטיקה של שאלות', q_n: '{n} ענו', q_review: 'כדאי לבדוק', q_hard: 'הקשות קודם', q_order: 'לפי הסדר',
  q_none: 'עוד אין תשובות', page: 'עמ׳ {p}', q_hint: 'כמה ילדים בחרו בכל תשובה. שאלה שרוב הילדים טועים בה כדאי לבדוק, אבל לא משנים שאלות של יום פתוח.',
  rev_title: 'בדיקה לפני הקעמפ', log_title: 'יומן פעולות', log_none: 'עוד אין פעולות.',
  r_users_count_ok: '{g}: {n} ילדים ברשימה', r_users_count_err: '{g}: אין עדיין ילדים ברשימה',
  r_users_dup_ok: 'אין שמות משתמש כפולים', r_users_dup_err: 'שמות משתמש כפולים: {list}',
  r_users_bad_ok: 'לכל הילדים יש שם, קוד וקבוצה', r_users_bad_err: 'חסר שם, קוד או קבוצה אצל: {list}',
  r_users_test_ok: 'משתמשי בדיקה: {list}', r_users_test_warn: 'אין משתמש בדיקה',
  r_days_ok: '{g}: 7 ימים עם תאריך וברקוד', r_days_err: '{g}: יש {n} ימים בלשונית Dias במקום 7',
  r_shabat_warn: 'יום {d} ({fecha}) יוצא בשבת, והדף שלו פתוח מ־06:00. צריך להחליט מה עושים איתו.',
  r_q_count_ok: '{g}: בכל הימים יש מספיק שאלות ({m} חובה + {b} בונוס)', r_q_count_warn: '{g}: חסרות שאלות בימים {list} (צריך {m} חובה + {b} בונוס)',
  r_q_dup_ok: '{g}: אין מזהי שאלות כפולים', r_q_dup_err: '{g}: מזהי שאלות כפולים: {list}',
  r_q_right_ok: '{g}: לכל שאלה יש תשובה נכונה תקינה', r_q_right_err: '{g}: תשובה נכונה לא תקינה בשאלות: {list}',
  r_config_ok: 'כל הגדרות הניקוד קיימות', r_config_warn: 'חסרות הגדרות בלשונית Config: {list}',
  r_madrijim_ok: '{n} מדריכים עם גישה לדסק', r_madrijim_warn: 'רק {n} מדריך עם גישה לדסק',
  r_video_ok: 'לכל 14 הסרטונים יש מזהה YouTube', r_video_warn: 'חסרים {n} סרטונים: {list}',
  a_login: 'נכנס לדסק', a_premio_abierta: 'בחר תשובה פתוחה', a_quitar_premio: 'ביטל בחירה של תשובה', a_boletos_equipo: 'הוסיף כרטיסים',
  a_borrar_boletos: 'מחק כרטיסים', a_sorteo: 'הגריל', a_anular_sorteo: 'ביטל זכייה', a_nuevo_nino: 'הוסיף ילד', a_cambiar_nino: 'שינה פרטי ילד', a_borrar_nino: 'מחק ילד',
  mk_title: 'סימון לילדים בלי טלפון', mk_btn: 'סימון לילדים בלי טלפון',
  mk_hint: 'מסמנים לפי הסדר: סרטון, שאלות, בונוס. השאלות נותנות {p} כרטיסים, והבונוס עוד {b}. נשמר לבד.',
  mk_v: 'סרטון', mk_p: 'שאלות', mk_b: 'בונוס', mk_site: 'באתר', mk_site_l: 'כבר נעשה באתר', mk_legend: 'מה שהילד כבר עשה באתר מופיע עם מנעול, ואי אפשר לשנות אותו.',
  mk_saving: 'שומר…', mk_saved: 'הכול נשמר', mk_wait: 'עוד לא נשמר', mk_future: 'היום הזה עוד לא התחיל, ולכן אי אפשר לסמן.',
  mk_fail: 'הסימון לא נשמר: {e}', mk_casc: 'בוטלו גם הסימונים שאחריו', mk_by: 'סומן על ידי {n}', mk_tag: 'סומן',
  a_marcar: 'סימן לילדים', E_FUTURO: 'היום הזה עוד לא התחיל',
  E_LOGIN: 'שם משתמש או סיסמה לא נכונים', E_LOCKED: 'יותר מדי ניסיונות. אפשר לנסות שוב בעוד 10 דקות.',
  E_SESSION: 'הכניסה פגה. צריך להיכנס שוב.', E_CHANGED: 'מישהו אחר שינה את זה בינתיים. מרעננים ומנסים שוב.',
  E_MAX: 'כבר נבחר המספר המקסימלי של תשובות בקבוצה הזאת ביום הזה. כדי לבחור עוד, מבטלים קודם בחירה אחרת.',
  E_NUM: 'מספר הכרטיסים לא תקין', E_MOTIVO: 'צריך לכתוב סיבה', E_NOUSER: 'הילד לא נמצא',
  E_USUARIO: 'שם משתמש לא תקין: 2 עד 30 אותיות באנגלית קטנות, ספרות, נקודה או מקף', E_CODIGO: 'קוד לא תקין', E_NOMBRE: 'צריך שם',
  E_GRUPO: 'צריך לבחור קבוצה', E_DUP: 'שם המשתמש הזה כבר קיים', E_RENAME: 'אי אפשר לשנות שם משתמש של ילד שכבר התחיל, כי הפעילות שלו רשומה על השם הזה.',
  E_REGROUP: 'אי אפשר להעביר לקבוצה אחרת ילד שכבר התחיל.', E_NOPART: 'אין משתתפים עם כרטיסים', E_SHEET: 'חסרה עמודה בגיליון',
  E_NET: 'אין חיבור לשרת. בודקים את האינטרנט ומנסים שוב.', E_ACTION: 'פעולה לא מוכרת', E_NOAPI: 'עוד לא הוגדרה כתובת השרת (API_ADM).'
},
es: {
  app: 'Escritorio del campamento', sub: 'Gan Israel Barcelona · madrijim', user: 'Usuario', pass: 'Contraseña', enter: 'Entrar', logout: 'Salir',
  nav_hoy: 'Hoy', nav_ab: 'Respuestas', nav_bol: 'Boletos', nav_ninos: 'Niños', nav_mas: 'Más',
  g_all: 'Todos', g_jovenes: 'Jóvenes', g_mayores: 'Mayores', day: 'Día {n}', today: 'hoy', refresh: 'Actualizar',
  updated: 'Actualizado a las {h} · se actualiza solo cada minuto', retry: 'Reintentar', other_lang: 'עב',
  finished: 'terminaron el cuestionario', st_fin: 'Terminaron', st_emp: 'A mitad del cuestionario', st_vio: 'Solo vieron el vídeo', st_nada: 'Todavía no entraron',
  st_empezo: 'a mitad', st_vio1: 'vio el vídeo', st_nada1: 'no entró',
  open_answers: 'respuestas abiertas', chosen: 'elegidas', tickets_today: 'boletos de hoy', arrival: 'Orden de llegada', missing: 'Todavía no terminaron',
  x2left: '×2 para los primeros con todo bien: quedan {n} de {N} plazas (los dos grupos juntos).', late: 'tarde', nobody: 'Todavía nadie',
  all_done: '¡Todos terminaron!', q_of: '{ok}/{of} bien', answered_n: '{n}/{of} preguntas',
  ab_title: 'Respuestas abiertas', ab_hint: 'En cada grupo se eligen hasta {max} respuestas por día. Cada respuesta elegida le da al niño un boleto más.',
  f_all: 'Todas', f_yes: 'Elegidas', f_no: 'Sin elegir', choose: 'Elegir', chosen1: 'Elegida', ab_none: 'Todavía no hay respuestas abiertas para este día.',
  test: 'prueba',
  bol_title: 'Boletos del sorteo', search: 'Buscar por nombre', add_tickets: 'Añadir boletos', select_kids: 'Marca a los niños',
  sel_n: '{n} marcados', add_to: 'Añadir', cancel: 'Cancelar', copy_table: 'Copiar la tabla', copied: 'Tabla copiada. Se puede pegar en una hoja.',
  copy_manual: 'Cópiala desde aquí:', team: 'equipo', total: 'Total', draw: 'Sorteo', mark_group: 'Marcar todo el grupo',
  amount: 'Cuántos boletos', custom: 'Otro número', reason: 'Motivo', reason_hint: 'El niño ve el motivo en el sitio.',
  vis: '¿Quién lo ve en el sitio?', vis_nino: 'Solo el niño', vis_grupo: 'Su grupo', vis_todos: 'Todo el campamento',
  vis_nino_s: 'solo lo ve el niño', vis_grupo_s: 'lo ve su grupo', vis_todos_s: 'lo ve todo el campamento',
  vis_hint: 'El niño siempre lo ve. Con su grupo o todo el campamento, sale también en la página de inicio de los demás, en «Premios de los madrijim».',
  vis_neg: 'Cuando se quitan boletos, solo lo ve el niño.',
  save: 'Guardar', added: 'Boletos añadidos a {n} niños', add_for: 'Boletos para {n} niños', add_for1: 'Boletos para {name}', minus_hint: 'Un número negativo quita boletos.',
  sor_title: 'Sorteo', sor_hint: 'Cada boleto es una oportunidad más: quien tiene más boletos tiene más posibilidades.',
  prize: 'Premio (opcional)', excl: 'Sin los que ya ganaron', part: '{n} participantes · {t} boletos', go_draw: '¡Sortear!', drawing: 'Sorteando…',
  chance: '{t} boletos de {of} · {p}% de posibilidades', winners: 'Ganadores hasta ahora', void: 'Anular', unvoid: 'Restaurar', no_winners: 'Todavía no hay ganadores.',
  void_q: '¿Anular el premio de {name}? Por ejemplo, si no está. Luego se puede sortear otra vez.', ready: '¿Listos?',
  kids_title: 'Niños', new_kid: 'Niño nuevo', code: 'Código', name: 'Nombre completo', group: 'Grupo',
  is_test: 'Usuario de prueba: entra a cualquier hora y no sale en las tablas', gen: 'Nuevo código', edit: 'Editar', del: 'Borrar',
  del_q: '¿Borrar a {name}? Ya no podrá entrar y no saldrá en las tablas. Sus respuestas se quedan en la hoja.',
  back: 'Volver', rank_lbl: 'puesto en el grupo, de {of}', days_lbl: 'días completos', tickets: 'boletos', days_done: '{n}/7 días', show: 'Mostrar', hide: 'Ocultar',
  watched: 'Vio el vídeo a las {h}', not_watched: 'No vio el vídeo', no_answers: 'Todavía sin respuestas', bonus: 'Bonus', dbl: '×2',
  answered: 'Respondió: {a}', right_was: 'Correcta: {a}', team_tickets: 'Boletos del equipo', none: 'Ninguno', closed_future: 'Todavía no abre',
  saved: 'Guardado', deleted: 'Borrado', user_hint: 'Letras minúsculas sin acentos, números, punto o guion. Es lo que el niño escribe al entrar.',
  kid_login: 'Datos de entrada del niño', boletos_n: '{n} boletos', open_q: 'Pregunta abierta', yes: 'Sí', no: 'No',
  mas_title: 'Más', nav_sor: 'Sorteo', nav_q: 'Estadística de preguntas', nav_rev: 'Revisión antes del campamento', nav_log: 'Registro de acciones',
  install: 'Añadir a la pantalla de inicio', ok: 'Entendido',
  inst_ios: 'En Safari, toca el botón de compartir (el cuadrado con la flecha hacia arriba) y luego «Añadir a pantalla de inicio».',
  inst_android: 'En Chrome, toca el menú (tres puntos) y luego «Añadir a pantalla de inicio» o «Instalar aplicación».',
  inst_note: 'El icono es azul y dice MADRIJIM, para no confundirlo con Mi camino de los niños.',
  lang: 'עברית', hello: 'Hola, {name}',
  q_title: 'Estadística de preguntas', q_n: '{n} respondieron', q_review: 'Revisar', q_hard: 'Las más difíciles primero', q_order: 'En orden',
  q_none: 'Todavía sin respuestas', page: 'pág. {p}', q_hint: 'Cuántos niños eligieron cada opción. Conviene revisar una pregunta en la que casi todos fallan, pero no se cambian preguntas de un día abierto.',
  rev_title: 'Revisión antes del campamento', log_title: 'Registro de acciones', log_none: 'Todavía no hay acciones.',
  r_users_count_ok: '{g}: {n} niños en la lista', r_users_count_err: '{g}: todavía no hay niños en la lista',
  r_users_dup_ok: 'No hay usuarios repetidos', r_users_dup_err: 'Usuarios repetidos: {list}',
  r_users_bad_ok: 'Todos los niños tienen nombre, código y grupo', r_users_bad_err: 'Falta nombre, código o grupo en: {list}',
  r_users_test_ok: 'Usuarios de prueba: {list}', r_users_test_warn: 'No hay usuario de prueba',
  r_days_ok: '{g}: 7 días con fecha y QR', r_days_err: '{g}: hay {n} días en la hoja Dias en lugar de 7',
  r_shabat_warn: 'El día {d} ({fecha}) cae en Shabat y su página abre a las 06:00. Hay que decidir qué hacer.',
  r_q_count_ok: '{g}: todos los días tienen preguntas suficientes ({m} + {b} bonus)', r_q_count_warn: '{g}: faltan preguntas en los días {list} (hacen falta {m} + {b} bonus)',
  r_q_dup_ok: '{g}: no hay ids de preguntas repetidos', r_q_dup_err: '{g}: ids repetidos: {list}',
  r_q_right_ok: '{g}: todas las preguntas tienen una respuesta correcta válida', r_q_right_err: '{g}: respuesta correcta no válida en: {list}',
  r_config_ok: 'Están todos los valores de puntuación', r_config_warn: 'Faltan valores en la hoja Config: {list}',
  r_madrijim_ok: '{n} madrijim con acceso al escritorio', r_madrijim_warn: 'Solo {n} madrij con acceso al escritorio',
  r_video_ok: 'Los 14 vídeos tienen ID de YouTube', r_video_warn: 'Faltan {n} vídeos: {list}',
  a_login: 'entró al escritorio', a_premio_abierta: 'eligió una respuesta abierta', a_quitar_premio: 'quitó una elección', a_boletos_equipo: 'añadió boletos',
  a_borrar_boletos: 'borró boletos', a_sorteo: 'sorteó', a_anular_sorteo: 'anuló un premio', a_nuevo_nino: 'añadió un niño', a_cambiar_nino: 'cambió datos de un niño', a_borrar_nino: 'borró un niño',
  mk_title: 'Marcar a los niños sin móvil', mk_btn: 'Marcar a los niños sin móvil',
  mk_hint: 'Se marca en orden: vídeo, preguntas, bonus. Las preguntas dan {p} boletos y el bonus {b} más. Se guarda solo.',
  mk_v: 'Vídeo', mk_p: 'Preguntas', mk_b: 'Bonus', mk_site: 'en el sitio', mk_site_l: 'ya hecho en el sitio', mk_legend: 'Lo que el niño ya hizo en el sitio sale con un candado y no se puede cambiar.',
  mk_saving: 'Guardando…', mk_saved: 'Todo guardado', mk_wait: 'Sin guardar todavía', mk_future: 'Este día todavía no ha empezado y no se puede marcar.',
  mk_fail: 'No se guardó la marca: {e}', mk_casc: 'Se quitaron también las marcas siguientes', mk_by: 'Marcado por {n}', mk_tag: 'marcado',
  a_marcar: 'marcó a niños', E_FUTURO: 'Este día todavía no ha empezado',
  E_LOGIN: 'Usuario o contraseña incorrectos', E_LOCKED: 'Demasiados intentos. Prueba otra vez en 10 minutos.',
  E_SESSION: 'La sesión terminó. Entra otra vez.', E_CHANGED: 'Alguien lo cambió mientras tanto. Actualiza y prueba otra vez.',
  E_MAX: 'Ya se eligió el máximo de respuestas de este grupo para este día. Para elegir otra, quita primero una elección.',
  E_NUM: 'Número de boletos no válido', E_MOTIVO: 'Escribe un motivo', E_NOUSER: 'No se encontró al niño',
  E_USUARIO: 'Usuario no válido: de 2 a 30 letras minúsculas, números, punto o guion', E_CODIGO: 'Código no válido', E_NOMBRE: 'Falta el nombre',
  E_GRUPO: 'Elige un grupo', E_DUP: 'Ese usuario ya existe', E_RENAME: 'No se puede cambiar el usuario de un niño que ya empezó: su actividad está guardada con ese usuario.',
  E_REGROUP: 'No se puede cambiar de grupo a un niño que ya empezó.', E_NOPART: 'No hay participantes con boletos', E_SHEET: 'Falta una columna en la hoja',
  E_NET: 'No hay conexión con el servidor. Revisa internet y prueba otra vez.', E_ACTION: 'Acción desconocida', E_NOAPI: 'Todavía no está configurada la dirección del servidor (API_ADM).'
}};

// ---------- estado ----------
const store = { get() { try { return JSON.parse(localStorage.getItem(LSK) || '{}'); } catch (e) { return {}; } },
  set(o) { try { localStorage.setItem(LSK, JSON.stringify(o)); } catch (e) {} } };
let S = store.get();
let lang = S.lang === 'es' ? 'es' : 'he';
const V = { view: 'hoy', dia: null, days: [], g: S.g || 'all', kid: null, from: 'ninos', sel: null, q: '', abf: 'all', qhard: false, sg: 'jovenes', mg: 'jovenes', data: null, seq: 0, at: '' };
const save = () => store.set({ t: S.t, name: S.name, lang, g: V.g, chosen: S.chosen });

const $ = s => document.querySelector(s);
const main = $('#main'), top = $('#top'), nav = $('#nav'), dlg = $('#dlg');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const t = (k, a) => { let s = TX[lang][k] ?? TX.es[k] ?? k; if (a) s = s.replace(/\{(\w+)\}/g, (_, x) => a[x] ?? ''); return s; };
const tt = (k, a) => esc(t(k, a));
const dname = d => DN[lang][d - 1] || '';
const hm = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const ymd = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const fdt = f => fdate(f) + ' ' + String(f || '').slice(11, 16);
const fdate = f => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(f || ''); return m ? +m[3] + '.' + +m[2] : ''; };
const groupsShown = () => V.g === 'all' ? GR : [V.g];
const errText = e => { const k = String(e && e.message || e); return TX[lang][k] || TX.es[k] || k; };

const IC = {
  hoy: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  ab: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  bol: '<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 7v2M14 11v2M14 15v2"/>',
  ninos: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2a5 5 0 0 1 5.5 4.8"/>',
  mas: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  ref: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  gift: '<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8S10 3 7.5 4.5 9 8 12 8zm0 0s2-5 4.5-3.5S15 8 12 8z"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  play: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1.9-1.1 1.8M12 16.8v.1"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
  out: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 8l-4 4 4 4M6 12h10"/>'
};
const ic = (n, cls) => `<svg class="i ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

// ---------- servidor ----------
async function api(a, d) {
  if (!API) throw new Error('E_NOAPI');
  let r;
  try {
    r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, keepalive: a === 'adm_marcar', body: JSON.stringify(Object.assign({ a, t: S.t }, d || {})) }).then(x => x.json());
  } catch (e) { throw new Error('E_NET'); }
  if (r && r.error) {
    if (r.error === 'E_SESSION' && a !== 'adm_login') { S.t = ''; save(); login(t('E_SESSION')); }
    throw new Error(r.error);
  }
  return r;
}
let toastT;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2600); }

// ---------- marco ----------
function setLang(l) {
  lang = l; save();
  document.documentElement.lang = l; document.documentElement.dir = l === 'he' ? 'rtl' : 'ltr';
  document.title = t('app');
}
function frame() {
  top.innerHTML = `<div class="in"><img src="../assets/logo.png" alt=""><div class="tt"><h1>${tt('app')}</h1><p>${S.t ? tt('hello', { name: S.name || '' }) : tt('sub')}</p></div>
    ${S.t ? `<button data-act="refresh" aria-label="${tt('refresh')}">${ic('ref')}</button>` : ''}<button data-act="lang" aria-label="${tt('lang')}">${tt('other_lang')}</button></div>`;
  nav.hidden = !S.t;
  const tabs = [['hoy', 'hoy', 'nav_hoy'], ['respuestas', 'ab', 'nav_ab'], ['boletos', 'bol', 'nav_bol'], ['ninos', 'ninos', 'nav_ninos'], ['mas', 'mas', 'nav_mas']];
  const cur = { kid: V.from === 'marcas' ? 'hoy' : V.from, marcas: 'hoy', sorteo: 'boletos', preguntas: 'mas', revision: 'mas', registro: 'mas' }[V.view] || V.view;
  nav.innerHTML = tabs.map(([v, i, k]) => `<button data-act="go" data-v="${v}" ${cur === v ? 'aria-current="page"' : ''}>${ic(i)}<span>${tt(k)}</span></button>`).join('');
}
function tools(withDay, withGroup) {
  let h = '<div class="tools">';
  if (withDay && V.days.length) h += `<div class="days" role="group">${V.days.map(d => `<button data-act="day" data-d="${d.d}" aria-pressed="${d.d === V.dia}" style="--c:${COL[d.d - 1]}"><b>${d.d}</b>${esc(dname(d.d))}${d.hoy ? `<i>${tt('today')}</i>` : ''}</button>`).join('')}</div>`;
  if (withGroup) h += `<div class="seg" role="group">${['all'].concat(GR).map(g => `<button data-act="grp" data-g="${g}" aria-pressed="${V.g === g}">${tt('g_' + g)}</button>`).join('')}</div>`;
  return h + '</div>';
}
const updated = () => `<p class="upd">${tt('updated', { h: V.at })}</p>`;
const loadingHTML = '<p class="wait"><span class="spin"></span></p>';
const gtag = g => `<span class="gt ${g}">${tt('g_' + g)}</span>`;
const testTag = x => x ? `<span class="chip">${tt('test')}</span>` : '';

// Carga los datos de una vista y la dibuja. quiet = sin pantalla de carga (actualización automática).
async function load(view, quiet) {
  const my = ++V.seq;
  if (!quiet) main.innerHTML = loadingHTML;
  try {
    const d = await VIEWS[view].get();
    if (my !== V.seq) return;
    V.data = d; V.at = hm();
    if (d.days) { V.days = d.days; if (V.dia == null) V.dia = d.hoy || d.dia; }
    if (quiet && view === 'kid') drawKeep(); else VIEWS[view].draw(d);
  } catch (e) {
    if (my !== V.seq || !S.t) return;
    if (quiet) return;
    main.innerHTML = `<div class="card"><p class="err">${esc(errText(e))}</p><button class="btn pri" data-act="refresh">${ic('ref')}${tt('retry')}</button></div>`;
  }
}
function go(view, opts) {
  mFlush();
  V.view = view; V.data = null; Object.assign(V, opts || {});
  if (view !== 'boletos') V.sel = null;
  const h = view === 'kid' ? '' : view;
  if (h && location.hash !== '#' + h) history.replaceState(null, '', '#' + h);
  frame(); scrollTo(0, 0); load(view);
}
const redraw = () => { if (V.data) VIEWS[V.view].draw(V.data); };

// ---------- 1. Hoy ----------
function hoyCard(g, o, max) {
  const fin = o.terminaron, emp = o.empezaron - fin, vio = o.vieron - o.empezaron, nada = o.total - o.vieron;
  const seg = [['fin', fin], ['emp', emp], ['vio', vio], ['nada', nada]];
  const pct = n => o.total ? n * 100 / o.total : 0;
  const st = { empezo: 'var(--emp)', vio: 'var(--vio)', nada: 'var(--nada)' };
  return `<article class="card gc ${g}">
    <header class="gh"><h2>${tt('g_' + g)}</h2><span>${tt('day', { n: V.dia })} · ${esc(dname(V.dia))}</span></header>
    <div class="big"><b>${fin}</b><span>/ ${o.total}</span><em>${tt('finished')}</em></div>
    <div class="bar">${seg.map(([k, n]) => n ? `<i class="s-${k}" style="width:${pct(n)}%"></i>` : '').join('')}</div>
    <ul class="legend">${seg.map(([k, n]) => `<li><i class="s-${k}"></i>${tt('st_' + k)}<b>${n}</b></li>`).join('')}</ul>
    <div class="kpis"><div><b>${o.abiertas}</b><span>${tt('open_answers')}</span></div><div><b>${o.premiadas}/${max}</b><span>${tt('chosen')}</span></div><div><b>${o.boletos}</b><span>${tt('tickets_today')}</span></div></div>
    <details open><summary>${tt('arrival')} <b>${o.llegada.length}</b></summary>
      ${o.llegada.length ? `<ol class="list">${o.llegada.map(x => `<li><button class="row" data-act="kid" data-u="${esc(x.u)}"><span class="n">${x.n}</span><span class="nm">${esc(x.name)}</span>${x.x2 ? '<span class="chip gold">×2</span>' : ''}${x.late ? `<span class="chip">${tt('late')}</span>` : ''}${x.mk ? `<span class="chip ok">${tt('mk_tag')}</span>` : `<span class="sm">${tt('q_of', { ok: x.ok, of: x.of })}</span>`}<span class="h">${esc(x.h)}</span></button></li>`).join('')}</ol>` : `<p class="empty">${tt('nobody')}</p>`}
    </details>
    <details><summary>${tt('missing')} <b>${o.faltan.length}</b></summary>
      ${o.faltan.length ? `<ul class="list">${o.faltan.map(x => `<li><button class="row" data-act="kid" data-u="${esc(x.u)}"><span class="dot" style="background:${st[x.st]}"></span><span class="nm">${esc(x.name)}</span><span class="sm">${x.st === 'empezo' ? tt('answered_n', { n: x.n, of: x.of }) : tt('st_' + x.st + '1')}</span></button></li>`).join('')}</ul>` : `<p class="empty">${tt('all_done')}</p>`}
    </details>
  </article>`;
}
const vHoy = {
  get: () => api('adm_hoy', { dia: V.dia }),
  draw: d => {
    main.innerHTML = tools(true, true) + `<div class="actions"><button class="btn pri wide" data-act="go" data-v="marcas">${ic('check')}${tt('mk_btn')}</button></div><p class="note">${tt('x2left', { n: d.quedan, N: d.N })}</p>
      <div class="grid ${V.g === 'all' ? 'two' : ''}">${groupsShown().map(g => hoyCard(g, d.g[g], d.max)).join('')}</div>` + updated();
  }
};

// ---------- Marcas: niños sin móvil ----------
// x.mk = pasos marcados por un madrij ('vpb'), x.st = pasos que el niño ya hizo en el sitio. El orden es v → p → b.
// Cada toque se ve al momento; los cambios se juntan y se mandan en una sola petición (Apps Script es lento).
const PASOS = [['v', 'play'], ['p', 'quiz'], ['b', 'star']];
const MQ = { q: new Map(), timer: 0, busy: false }; // 'dia|usuario' -> { dia, u, was, mk }
const mHas = (x, s) => x.mk.includes(s) || x.st.includes(s);
function mSteps(x, dia, open) {
  return `<span class="steps" role="group">${PASOS.map(([s, i], k) => {
    const mk = x.mk.includes(s), site = !mk && x.st.includes(s), free = k === 0 || mHas(x, PASOS[k - 1][0]);
    return `<button class="step ${mk ? 'on' : site ? 'site' : ''}" data-act="mark" data-s="${s}" data-u="${esc(x.u)}" data-d="${dia}" aria-pressed="${mk || site}" ${site || !free || !open ? 'disabled' : ''}
      aria-label="${tt('mk_' + s)}${site ? ' · ' + tt('mk_site_l') : ''}">${ic(mk ? 'check' : site ? 'lock' : i)}<span>${tt('mk_' + s)}</span></button>`; }).join('')}</span>`;
}
// Cambios que todavía no llegaron al servidor, encima de los datos recién cargados.
const mOver = (x, dia) => { const e = MQ.q.get(dia + '|' + x.u); if (e) x.mk = e.mk; return x; };
const mRow = x => `<li class="mr" data-k="${esc(x.u)}"><button class="mn" data-act="kid" data-u="${esc(x.u)}">${esc(x.name)}${testTag(x.test)}</button><span class="chip ${x.t ? 'gold' : ''}">${ic('bol')}${x.t}</span>${mSteps(x, V.data.dia, V.data.abierto[x.g])}</li>`;
function mRows(d) {
  const q = V.q.trim().toLowerCase();
  // Los que ya terminaron solos en el sitio van al final: arriba quedan los que hay que marcar.
  const list = d.list.filter(x => x.g === V.mg && (!q || x.name.toLowerCase().includes(q) || x.u.toLowerCase().includes(q))).sort((a, b) => (a.test - b.test) || (a.st.includes('p') - b.st.includes('p')) || a.name.localeCompare(b.name));
  return `<ul class="tb">${list.map(mRow).join('')}</ul>`;
}
const vMar = {
  get: () => api('adm_marcas', { dia: V.dia }),
  draw: d => {
    d.list.forEach(x => mOver(x, d.dia));
    main.innerHTML = `<button class="back" data-act="go" data-v="hoy">${ic('back', 'flip')}${tt('nav_hoy')}</button><h1 class="vh">${tt('mk_title')}</h1>` + tools(true, false) + `
      <div class="tools"><div class="seg" role="group">${GR.map(g => `<button data-act="mg" data-g="${g}" aria-pressed="${V.mg === g}">${tt('g_' + g)}</button>`).join('')}</div></div>
      <p class="note">${d.abierto[V.mg] ? tt('mk_hint', { p: d.tall, b: d.tbon }) + ' ' + tt('mk_legend') : tt('mk_future')}</p>
      <input id="q" class="search" type="search" placeholder="${tt('search')}" value="${esc(V.q)}" autocomplete="off">
      <div id="rows">${mRows(d)}</div><p id="mst" class="mst" role="status"></p>`;
    mStatus();
  }
};
function mStatus(k) {
  const el = $('#mst'); if (!el) return;
  k = k || (MQ.busy ? 'mk_saving' : MQ.q.size ? 'mk_wait' : '');
  el.textContent = k ? t(k) : ''; el.classList.toggle('show', !!k);
}
function mPaint(x) { // redibuja solo esta fila, sin perder el foco
  const f = document.activeElement, s = f && f.dataset && f.dataset.act === 'mark' ? f.dataset.s : '';
  const li = [...main.querySelectorAll('.mr')].find(e => e.dataset.k === x.u); if (!li) return;
  const had = li.contains(f); li.outerHTML = mRow(x);
  if (had && s) { const n = [...main.querySelectorAll('.mr')].find(e => e.dataset.k === x.u).querySelector(`[data-s="${s}"]`); n && n.focus({ preventScroll: true }); }
}
function mark(el) {
  const s = el.dataset.s, dia = +el.dataset.d, kid = V.view === 'kid';
  const x = kid ? V.data.days.find(d => d.d === dia) : V.data.list.find(e => e.u === el.dataset.u); if (!x) return;
  const u = el.dataset.u, key = dia + '|' + u, was = MQ.q.has(key) ? MQ.q.get(key).was : x.mk;
  if (x.mk.includes(s)) {
    const n = x.mk.length; x.mk = x.mk.replace(s, '');
    if (!mHas(x, 'v')) x.mk = x.mk.replace('p', '');
    if (!mHas(x, 'p')) x.mk = x.mk.replace('b', '');
    if (x.mk.length < n - 1) toast(t('mk_casc'));
  } else x.mk = PASOS.map(p => p[0]).filter(k => k === s || x.mk.includes(k)).join('');
  if (x.mk === was && !MQ.busy) MQ.q.delete(key); else MQ.q.set(key, { dia, u, was, mk: x.mk });
  if (kid) drawKeep(); else mPaint(x);
  mStatus(); clearTimeout(MQ.timer); MQ.timer = setTimeout(mFlush, 900);
}
async function mFlush() {
  clearTimeout(MQ.timer);
  if (MQ.busy || !MQ.q.size || !S.t) return;
  MQ.busy = true; mStatus();
  const dia = [...MQ.q.values()][0].dia, sent = [...MQ.q].filter(([, e]) => e.dia === dia);
  const dif = (a, b) => [...a].filter(c => !b.includes(c)).join('');
  const ch = sent.map(([, e]) => ({ u: e.u, on: dif(e.mk, e.was), off: dif(e.was, e.mk) }));
  let d = null, err = null;
  // Repetir la misma petición no hace daño: si el servidor está lleno o se corta la red, se prueba hasta 3 veces.
  for (let i = 0; i < 3 && !d; i++) {
    if (i) await new Promise(ok => setTimeout(ok, 1500 * i));
    try { d = await api('adm_marcar', { dia, ch }); err = null; } catch (e) { err = e; if (e.message !== 'E_NET') break; }
  }
  MQ.busy = false;
  // Lo que cambió mientras se guardaba se queda en la cola, comparado con lo que ya está guardado.
  sent.forEach(([k, e]) => { const now = MQ.q.get(k); if (err || now === e || now.mk === e.mk) MQ.q.delete(k); else now.was = e.mk; });
  if (!S.t) return;
  if (err) { toast(t('mk_fail', { e: errText(err) })); if (V.view === 'marcas' || V.view === 'kid') load(V.view, true); }
  else if (V.view === 'marcas' && V.data && V.data.dia === dia) {
    d.list.forEach(x => mOver(x, dia)); V.data = d;
    d.list.filter(x => x.g === V.mg).forEach(mPaint);
  } else if (V.view === 'kid' || V.view === 'hoy') load(V.view, true);
  if (MQ.q.size) { mStatus(); MQ.timer = setTimeout(mFlush, 300); }
  else { mStatus(err ? '' : 'mk_saved'); setTimeout(() => { if (!MQ.q.size && !MQ.busy) mStatus(); }, 1800); }
}

// ---------- 2. Respuestas abiertas ----------
const vAb = {
  get: () => api('adm_abiertas', { dia: V.dia }),
  draw: d => {
    const f = V.abf;
    let h = tools(true, true) + `<h1 class="vh">${tt('ab_title')} · ${tt('day', { n: d.dia })}</h1><p class="note">${tt('ab_hint', { max: d.max })}</p>`;
    if (d.q) h += `<p class="oq" dir="auto">“${esc(d.q)}”</p>`;
    h += `<div class="filters seg" role="group">${['all', 'yes', 'no'].map(k => `<button data-act="abf" data-f="${k}" aria-pressed="${f === k}">${tt('f_' + k)}</button>`).join('')}</div>`;
    for (const g of groupsShown()) {
      const all = d.list.filter(x => x.g === g), n = all.filter(x => x.premio && !x.test).length;
      const list = all.filter(x => f === 'all' || (f === 'yes') === x.premio);
      h += `<div class="ab-head"><h2>${gtag(g)} <span class="mut">${all.length}</span></h2><span class="meter ${n >= d.max ? 'full' : ''}"><svg viewBox="0 0 24 24">${IC.star}</svg>${n}/${d.max}</span></div>`;
      h += list.length ? list.map(x => `<article class="ans ${x.premio ? 'on' : ''}">
        <header><button data-act="kid" data-u="${esc(x.u)}">${esc(x.name)}</button><span class="mut">${esc(x.h)}</span>${testTag(x.test)}</header>
        <p dir="auto">${esc(x.text)}</p>
        <button class="star" data-act="star" data-row="${x.row}" data-u="${esc(x.u)}" data-on="${x.premio ? 0 : 1}" aria-pressed="${x.premio}"><svg viewBox="0 0 24 24">${IC.star}</svg>${tt(x.premio ? 'chosen1' : 'choose')}</button>
      </article>`).join('') : `<p class="empty">${tt('ab_none')}</p>`;
    }
    main.innerHTML = h;
  }
};

// ---------- 3. Boletos ----------
function bolRows(d) {
  const q = V.q.trim().toLowerCase();
  let h = '';
  for (const g of groupsShown()) {
    const list = d.list.filter(x => x.g === g && (!q || x.name.toLowerCase().includes(q) || x.u.toLowerCase().includes(q)))
      .sort((a, b) => (a.test - b.test) || (b.t - a.t) || a.name.localeCompare(b.name));
    h += `<div class="sec-h"><h2>${tt('g_' + g)}</h2><span class="mut">${list.length}</span>${V.sel ? `<button class="btn sm" data-act="markall" data-g="${g}">${tt('mark_group')}</button>` : ''}</div>`;
    h += `<ol class="tb">${list.map(x => {
      const on = V.sel && V.sel.has(x.u);
      const cells = [1, 2, 3, 4, 5, 6, 7].map(i => { const v = x.d[i]; return `<span class="${v ? 'y' : ''}" style="--c:${COL[i - 1]}" title="${tt('day', { n: i })}">${v ?? '·'}</span>`; }).join('');
      return `<li><button class="tr ${on ? 'sel' : ''}" data-act="${V.sel ? 'pick' : 'kid'}" data-u="${esc(x.u)}" aria-pressed="${V.sel ? !!on : ''}">
        ${V.sel ? `<span class="ck">${on ? ic('check') : ''}</span>` : `<span class="rk ${x.rank && x.rank <= 3 ? 'top' : ''}">${x.test ? '–' : x.rank}</span>`}
        <span class="nm">${esc(x.name)}${testTag(x.test)}</span>
        <span class="tot">${x.t}<small>${tt('tickets')}</small></span>
        <span class="cells">${cells}${x.ex ? `<span class="ex">${tt('team')} <span dir="ltr">${x.ex > 0 ? '+' : ''}${x.ex}</span></span>` : ''}</span>
      </button></li>`; }).join('')}</ol>`;
  }
  return h;
}
const vBol = {
  get: () => api('adm_boletos'),
  draw: d => {
    main.innerHTML = tools(false, true) + `<h1 class="vh">${tt('bol_title')}</h1>
      <div class="actions"><button class="btn gold" data-act="go" data-v="sorteo">${ic('gift')}${tt('draw')}</button>
      ${V.sel ? '' : `<button class="btn" data-act="selmode">${ic('plus')}${tt('add_tickets')}</button>`}
      <button class="btn" data-act="copy">${ic('copy')}${tt('copy_table')}</button></div>
      ${V.sel ? `<p class="note">${tt('select_kids')}</p>` : ''}
      <input id="q" class="search" type="search" placeholder="${tt('search')}" value="${esc(V.q)}" autocomplete="off">
      <div id="rows">${bolRows(d)}</div>
      ${V.sel ? `<div class="selbar"><div><b>${tt('sel_n', { n: V.sel.size })}</b><button class="btn sm" data-act="selcancel">${tt('cancel')}</button><button class="btn sm pri" data-act="seladd" ${V.sel.size ? '' : 'disabled'}>${tt('add_to')}</button></div></div>` : ''}`;
  }
};
function addDialog(us, after, name) {
  let n = 1, vis = 'grupo';
  dlg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="dlgh"><h2 id="dlgh">${name ? tt('add_for1', { name }) : tt('add_for', { n: us.length })}</h2>
    <div class="f">${tt('amount')}<div class="nums" role="group">${[-1, 1, 2, 3, 5].map(k => `<button type="button" dir="ltr" data-n="${k}" aria-pressed="${k === n}">${k > 0 ? '+' : ''}${k}</button>`).join('')}</div>
      <span class="hint">${tt('minus_hint')}</span></div>
    <label class="f">${tt('custom')}<input id="xn" type="number" inputmode="numeric" step="1" min="-50" max="50" value="1"></label>
    <label class="f">${tt('reason')}<input id="xm" type="text" maxlength="120" dir="ltr" placeholder="${esc(MOTIVOS[0])}"><span class="hint">${tt('reason_hint')}</span>
      <span class="presets">${MOTIVOS.map(m => `<button type="button" data-m="${esc(m)}">${esc(m)}</button>`).join('')}</span></label>
    <div class="f">${tt('vis')}<div class="seg vis" role="group" id="xv">${['nino', 'grupo', 'todos'].map(v => `<button type="button" data-v="${v}" aria-pressed="${v === vis}">${tt('vis_' + v)}</button>`).join('')}</div>
      <span class="hint" id="xvh">${tt('vis_hint')}</span></div>
    <p class="err" id="xe"></p>
    <div class="foot"><button class="btn" data-act="close">${tt('cancel')}</button><button class="btn pri" id="xs">${tt('save')}</button></div></div>`;
  openDlg();
  const xn = $('#xn'), xm = $('#xm'), vb = [...dlg.querySelectorAll('#xv button')];
  const paint = () => { const neg = +xn.value < 0; vb.forEach(b => { b.disabled = neg && b.dataset.v !== 'nino'; b.setAttribute('aria-pressed', (neg ? 'nino' : vis) === b.dataset.v); }); $('#xvh').textContent = t(neg ? 'vis_neg' : 'vis_hint'); };
  vb.forEach(b => b.onclick = () => { vis = b.dataset.v; paint(); });
  dlg.querySelectorAll('.nums button').forEach(b => b.onclick = () => { xn.value = b.dataset.n; dlg.querySelectorAll('.nums button').forEach(x => x.setAttribute('aria-pressed', x === b)); paint(); });
  xn.oninput = () => { dlg.querySelectorAll('.nums button').forEach(x => x.setAttribute('aria-pressed', x.dataset.n === xn.value)); paint(); };
  dlg.querySelectorAll('.presets button').forEach(b => b.onclick = () => { xm.value = b.dataset.m; });
  $('#xs').onclick = async () => {
    const b = $('#xs'); b.disabled = true; $('#xe').textContent = '';
    try { await api('adm_extra', { us, n: xn.value, motivo: xm.value, vis: +xn.value < 0 ? 'nino' : vis }); closeDlg(); toast(t('added', { n: us.length })); after && after(); }
    catch (e) { $('#xe').textContent = errText(e); b.disabled = false; }
  };
}
async function copyTable() {
  const d = V.data, head = ['grupo', 'nombre', 'usuario', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'equipo', 'total'];
  const rows = d.list.filter(x => !x.test).sort((a, b) => a.g.localeCompare(b.g) || b.t - a.t)
    .map(x => [x.g, x.name, x.u].concat([1, 2, 3, 4, 5, 6, 7].map(i => x.d[i] ?? '')).concat([x.ex || '', x.t]));
  const txt = [head].concat(rows).map(r => r.join('\t')).join('\n');
  try { await navigator.clipboard.writeText(txt); toast(t('copied')); }
  catch (e) {
    dlg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><h2>${tt('copy_manual')}</h2><label class="f"><textarea id="ct" rows="10" dir="ltr" readonly>${esc(txt)}</textarea></label><div class="foot"><button class="btn" data-act="close">${tt('cancel')}</button></div></div>`;
    openDlg(); $('#ct').select();
  }
}

// ---------- sorteo ----------
const vSor = {
  get: () => api('adm_sorteo_info', { g: V.sg }),
  draw: d => {
    const tot = d.part.reduce((a, x) => a + x.t, 0);
    main.innerHTML = `<button class="back" data-act="go" data-v="boletos">${ic('back', 'flip')}${tt('bol_title')}</button>
      <div class="tools"><div class="seg" role="group">${GR.map(g => `<button data-act="sg" data-g="${g}" aria-pressed="${V.sg === g}">${tt('g_' + g)}</button>`).join('')}</div></div>
      <article class="card stage"><p class="hint">${tt('sor_hint')}</p>
        <div class="drum" id="drum" aria-live="polite">${tt('ready')}</div>
        <label>${tt('prize')}<input type="text" id="prize" maxlength="80" autocomplete="off"></label>
        <label class="chk"><input type="checkbox" id="excl" checked>${tt('excl')}</label>
        <p class="hint">${tt('part', { n: d.part.length, t: tot })}</p>
        <button class="go" data-act="draw" ${d.part.length ? '' : 'disabled'}>${tt('go_draw')}</button>
      </article>
      <section class="card"><h2>${tt('winners')}</h2>
        ${d.gan.length ? `<ol class="list wl">${d.gan.map(x => `<li class="${x.anulado ? 'void' : ''}"><span class="who"><b>${esc(x.name)}</b><small>${esc(x.premio || '')}${x.premio ? ' · ' : ''}${tt('boletos_n', { n: x.t })} · ${esc(x.by)} · ${esc(fdt(x.f))}</small></span>
          <button class="btn sm" data-act="void" data-row="${x.row}" data-u="${esc(x.u)}" data-name="${esc(x.name)}" data-on="${x.anulado ? 0 : 1}">${tt(x.anulado ? 'unvoid' : 'void')}</button></li>`).join('')}</ol>` : `<p class="empty">${tt('no_winners')}</p>`}
      </section>`;
  }
};
async function doDraw(btn) {
  const d = V.data, drum = $('#drum'), prize = $('#prize').value, excl = $('#excl').checked;
  btn.disabled = true; btn.textContent = t('drawing'); drum.classList.remove('won');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const names = d.part.map(x => x.name);
  let spin = true, delay = 60;
  const roll = () => { if (!spin) return; drum.textContent = names[Math.floor(Math.random() * names.length)] || '…'; delay = Math.min(delay * 1.07, 240); setTimeout(roll, delay); };
  if (!reduce) roll(); else drum.textContent = '…';
  const wait = new Promise(r => setTimeout(r, reduce ? 300 : 2600));
  try {
    const [r] = await Promise.all([api('adm_sorteo', { g: V.sg, premio: prize, excl }), wait]);
    spin = false; V.data = r;
    vSor.draw(r);
    const dr = $('#drum'), w = r.win;
    dr.innerHTML = `${esc(w.name)}<small>${tt('chance', { t: w.t, of: w.of, p: Math.round(w.t * 1000 / w.of) / 10 })}</small>`;
    dr.classList.add('won'); $('#prize').value = prize; $('#excl').checked = excl;
    if (!reduce) confetti(dr.parentNode);
  } catch (e) { spin = false; drum.textContent = errText(e); btn.disabled = false; btn.textContent = t('go_draw'); }
}
function confetti(box) {
  const c = ['#F2C418', '#fff', '#E06A4E', '#5B9BE6', '#3CC29A'];
  for (let i = 0; i < 46; i++) {
    const s = document.createElement('i'); s.className = 'conf';
    s.style.cssText = `left:${Math.random() * 100}%;background:${c[i % c.length]};animation-delay:${Math.random() * .5}s;animation-duration:${1.8 + Math.random() * 1.4}s`;
    box.appendChild(s); setTimeout(() => s.remove(), 4000);
  }
}

// ---------- 5 y 6. Niños ----------
const vNinos = {
  get: () => api('adm_ninos'),
  draw: d => {
    main.innerHTML = tools(false, true) + `<h1 class="vh">${tt('kids_title')}</h1>
      <div class="actions"><button class="btn pri" data-act="newkid">${ic('plus')}${tt('new_kid')}</button><button class="btn" data-act="go" data-v="marcas">${ic('check')}${tt('mk_btn')}</button></div>
      <input id="q" class="search" type="search" placeholder="${tt('search')}" value="${esc(V.q)}" autocomplete="off">
      <div id="rows">${ninoRows(d)}</div>`;
  }
};
function ninoRows(d) {
  const q = V.q.trim().toLowerCase();
  return groupsShown().map(g => {
    const list = d.list.filter(x => x.g === g && (!q || x.name.toLowerCase().includes(q) || x.u.toLowerCase().includes(q))).sort((a, b) => a.name.localeCompare(b.name));
    return `<div class="sec-h"><h2>${tt('g_' + g)}</h2><span class="mut">${list.length}</span></div>
      <ul class="tb">${list.map(x => `<li><button class="tr" data-act="kid" data-u="${esc(x.u)}"><span class="rk">${esc(x.name.slice(0, 1))}</span>
        <span class="nm">${esc(x.name)}${testTag(x.test)}<span class="mut" dir="ltr">${esc(x.u)}</span></span>
        <span class="tot">${x.t}<small>${tt('tickets')}</small></span>
        <span class="cells"><span class="ex">${tt('days_done', { n: x.dias })}</span></span></button></li>`).join('')}</ul>`;
  }).join('');
}
const vKid = {
  get: () => api('adm_nino', { u: V.kid }),
  draw: k => {
    k.days.forEach(d => { d.u = k.u; mOver(d, d.d); });
    const today = ymd();
    const days = k.days.map(d => {
      const future = d.fecha > today && !d.visto && !d.ans.length && !d.mk;
      const chips = future ? `<span class="chip">${tt('closed_future')}</span>` :
        `${d.mk ? `<span class="chip ok">${tt('mk_tag')}</span>` : ''}${d.of && d.ans.length ? `<span class="chip ${d.done >= d.of ? 'ok' : ''}">${tt('q_of', { ok: d.ok, of: d.of })}</span>` : ''}${d.bonus ? `<span class="chip ok">${tt('bonus')}</span>` : ''}${d.dbl ? '<span class="chip gold">×2</span>' : ''}${d.late ? `<span class="chip">${tt('late')}</span>` : ''}${d.abierta && d.abierta.premio ? `<span class="chip gold">${ic('star')}</span>` : ''}<span class="chip">${tt('boletos_n', { n: d.t })}</span>`;
      return `<details class="day" data-day="${d.d}" style="--c:${COL[d.d - 1]}"><summary><span class="dn">${d.d}</span><span class="dt">${esc(dname(d.d))}</span><span class="mut">${fdate(d.fecha)}</span><span class="sum">${chips}</span></summary>
        ${mSteps(d, d.d, d.abierto)}${d.mk && d.by ? `<p class="mut">${tt('mk_by', { n: d.by })}</p>` : ''}
        ${d.visto ? `<p>${tt('watched', { h: d.visto })}</p>` : d.mk ? '' : `<p>${tt('not_watched')}</p>`}
        ${d.ans.length ? `<ol class="qa">${d.ans.map(a => `<li><div class="q" dir="auto">${a.bonus ? `<span class="chip">${tt('bonus')}</span> ` : ''}${esc(a.q)}</div>
          <div class="a ${a.ok ? 'ok' : 'no'}">${a.ok ? '✓' : '✗'} <span dir="auto">${esc(a.a)}</span></div>${a.ok ? '' : `<div class="mut" dir="auto">${tt('right_was', { a: a.right })}</div>`}</li>`).join('')}</ol>` : d.mk ? '' : `<p class="mut">${tt('no_answers')}</p>`}
        ${d.abierta ? `<p><b>${tt('open_q')}</b>${d.abierta.premio ? ' <span class="chip gold">' + tt('chosen1') + '</span>' : ''}</p><p class="oa" dir="auto">${esc(d.abierta.text)}</p>` : ''}
      </details>`;
    }).join('');
    main.innerHTML = `<button class="back" data-act="go" data-v="${V.from}">${ic('back', 'flip')}${tt('back')}</button>
      <article class="card kid"><h1>${esc(k.name)}</h1><p>${gtag(k.g)} ${testTag(k.test)}</p>
        <div class="kpis"><div><b>${k.total}</b><span>${tt('tickets')}</span></div><div><b>${k.rank ?? '–'}</b><span>${tt('rank_lbl', { of: k.of })}</span></div><div><b>${k.days.filter(d => d.fin).length}/7</b><span>${tt('days_lbl')}</span></div></div>
        <p class="mut" style="margin:12px 0 0;font-size:13px;font-weight:600">${tt('kid_login')}</p>
        <dl class="cred"><div><dt>${tt('user')}</dt><dd>${esc(k.u)}</dd></div>
          <div><dt>${tt('code')}</dt><dd><span id="kc">••••</span><button data-act="showcode" data-c="${esc(k.c)}">${tt('show')}</button></dd></div></dl>
        <div class="actions"><button class="btn" data-act="editkid">${tt('edit')}</button><button class="btn" data-act="kidadd">${ic('plus')}${tt('add_tickets')}</button><button class="btn bad" data-act="delkid">${ic('trash')}${tt('del')}</button></div>
      </article>
      ${days}
      <section class="card"><h2 style="font-size:19px;margin-bottom:6px">${tt('team_tickets')}</h2>
        ${k.extras.length ? `<ul class="xl">${k.extras.map(x => `<li><b dir="ltr">${x.n > 0 ? '+' : ''}${x.n}</b><span dir="auto">${esc(x.m)}<small>${esc(fdt(x.f))} · ${tt('vis_' + (x.v || 'nino') + '_s')}</small></span><button class="ib" data-act="delx" data-row="${x.row}" aria-label="${tt('del')}">${ic('trash')}</button></li>`).join('')}</ul>` : `<p class="empty">${tt('none')}</p>`}
      </section>`;
  }
};
// Redibuja la ficha sin cerrar los días que están abiertos.
function drawKeep() {
  const open = [...main.querySelectorAll('details.day[open]')].map(e => e.dataset.day), y = scrollY;
  redraw(); open.forEach(d => { const e = main.querySelector(`details.day[data-day="${d}"]`); if (e) e.open = true; }); scrollTo(0, y);
}
function kidForm(k) {
  const isNew = !k;
  k = k || { u: '', c: '', name: '', g: V.g === 'all' ? 'jovenes' : V.g, test: false };
  dlg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="dlgh"><h2 id="dlgh">${tt(isNew ? 'new_kid' : 'edit')}</h2>
    <label class="f">${tt('name')}<input id="kn" type="text" maxlength="60" dir="auto" value="${esc(k.name)}" autocomplete="off"></label>
    <label class="f">${tt('user')}<input id="ku" type="text" maxlength="30" dir="ltr" autocapitalize="none" autocomplete="off" spellcheck="false" value="${esc(k.u)}"><span class="hint">${tt('user_hint')}</span></label>
    <div class="f">${tt('code')}<div class="in"><input id="kk" type="text" maxlength="20" dir="ltr" inputmode="numeric" autocomplete="off" value="${esc(k.c)}"><button type="button" class="btn" id="kg">${tt('gen')}</button></div></div>
    <div class="f">${tt('group')}<div class="seg" role="group" id="kgr">${GR.map(g => `<button type="button" data-g="${g}" aria-pressed="${k.g === g}">${tt('g_' + g)}</button>`).join('')}</div></div>
    <label class="f chk"><input id="kt" type="checkbox" ${k.test ? 'checked' : ''}>${tt('is_test')}</label>
    <p class="err" id="ke"></p>
    <div class="foot"><button class="btn" data-act="close">${tt('cancel')}</button><button class="btn pri" id="ks">${tt('save')}</button></div></div>`;
  openDlg();
  let grp = k.g, touched = !isNew;
  const kn = $('#kn'), ku = $('#ku'), kk = $('#kk');
  const slug = s => { const p = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, '').trim().split(/\s+/); return (p[0] || '') + (p[1] ? p[1][0] : ''); };
  kn.oninput = () => { if (!touched) ku.value = slug(kn.value); };
  ku.oninput = () => { touched = true; };
  const gen = () => { kk.value = String(Math.floor(1000 + Math.random() * 9000)); };
  $('#kg').onclick = gen; if (isNew) gen();
  dlg.querySelectorAll('#kgr button').forEach(b => b.onclick = () => { grp = b.dataset.g; dlg.querySelectorAll('#kgr button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#ks').onclick = async () => {
    const b = $('#ks'); b.disabled = true; $('#ke').textContent = '';
    try {
      const r = await api('adm_guardar', { row: isNew ? 0 : k.row, orig: isNew ? '' : k.u, usuario: ku.value, codigo: kk.value, nombre: kn.value, grupo: grp, prueba: $('#kt').checked });
      closeDlg(); toast(t('saved')); go('kid', { kid: r.u });
    } catch (e) { $('#ke').textContent = errText(e); b.disabled = false; }
  };
  setTimeout(() => kn.focus(), 50);
}
function confirmDlg(text, okLabel, fn) {
  dlg.innerHTML = `<div class="sheet" role="alertdialog" aria-modal="true"><p style="font-size:17px;margin:0 0 14px">${esc(text)}</p><p class="err" id="ce"></p>
    <div class="foot"><button class="btn" data-act="close">${tt('cancel')}</button><button class="btn pri" id="cy">${esc(okLabel)}</button></div></div>`;
  openDlg();
  $('#cy').onclick = async () => { const b = $('#cy'); b.disabled = true; try { await fn(); closeDlg(); } catch (e) { $('#ce').textContent = errText(e); b.disabled = false; } };
}

// ---------- 4. Preguntas ----------
const vQ = {
  get: () => api('adm_preguntas', { dia: V.dia }),
  draw: d => {
    let h = tools(true, true) + `<h1 class="vh">${tt('q_title')} · ${tt('day', { n: d.dia })}</h1><p class="note">${tt('q_hint')}</p>
      <div class="filters seg" role="group"><button data-act="qsort" data-h="0" aria-pressed="${!V.qhard}">${tt('q_order')}</button><button data-act="qsort" data-h="1" aria-pressed="${V.qhard}">${tt('q_hard')}</button></div>`;
    const pc = s => s.n ? Math.round(s.ok * 100 / s.n) : null;
    for (const g of groupsShown()) {
      let qs = d.qs.filter(q => q.g === g);
      if (V.qhard) qs = qs.slice().sort((a, b) => (pc(a.s) ?? 101) - (pc(b.s) ?? 101));
      h += `<div class="sec-h"><h2>${tt('g_' + g)}</h2><span class="mut">${qs.length}</span></div>`;
      h += qs.map(q => {
        const p = pc(q.s), col = p == null ? 'var(--mut)' : p >= 70 ? 'var(--ok)' : p >= 45 ? 'var(--vio)' : 'var(--bad)';
        return `<article class="qc"><header><span class="chip" dir="ltr">${esc(q.id)}</span>${q.bonus ? `<span class="chip gold">${tt('bonus')}</span>` : ''}${p != null && p < 45 && q.s.n >= 5 ? `<span class="chip bad">${tt('q_review')}</span>` : ''}<span class="pct" style="color:${col}">${p == null ? '–' : p + '%'}</span></header>
          <p class="qt" dir="auto">${esc(q.q)}</p>
          <ul class="opts">${q.o.map((o, i) => o ? `<li class="${i === q.right ? 'right' : ''}"><span class="l">${'ABCD'[i]}</span><span class="ot" dir="auto">${esc(o)}</span><span class="ob"><i style="width:${q.s.n ? q.s.c[i] * 100 / q.s.n : 0}%"></i></span><b>${q.s.c[i]}</b></li>` : '').join('')}</ul>
          <footer>${q.s.n ? tt('q_n', { n: q.s.n }) : tt('q_none')}${q.p ? ' · ' + tt('page', { p: q.p }) : ''}</footer></article>`;
      }).join('');
    }
    main.innerHTML = h;
  }
};

// ---------- 7. Revisión y registro ----------
const vRev = {
  get: () => api('adm_revision'),
  draw: d => {
    const V2 = typeof VIDEO !== 'undefined' ? VIDEO : {}, miss = [];
    for (const g of GR) for (let i = 1; i <= 7; i++) {
      const row = d.dias.find(x => x.g === g && x.d === i);
      if (!(row && row.video) && !((V2[g] || {})[i])) miss.push((g === 'jovenes' ? 'J' : 'M') + i);
    }
    const checks = d.checks.concat([{ lv: miss.length ? 'warn' : 'ok', k: 'video', a: { n: miss.length, list: miss.join(', ') } }]);
    const order = { err: 0, warn: 1, ok: 2 };
    checks.sort((a, b) => order[a.lv] - order[b.lv]);
    main.innerHTML = `<button class="back" data-act="go" data-v="mas">${ic('back', 'flip')}${tt('mas_title')}</button><h1 class="vh">${tt('rev_title')}</h1>
      <section class="card"><ul class="chk-l">${checks.map(c => {
        const a = Object.assign({}, c.a); if (a.g) a.g = t('g_' + a.g); if (a.fecha) a.fecha = fdate(a.fecha);
        return `<li><span class="lv ${c.lv}">${c.lv === 'ok' ? '✓' : '!'}</span><span>${tt('r_' + c.k + '_' + c.lv, a)}</span></li>`; }).join('')}</ul></section>`;
  }
};
const vLog = {
  get: () => api('adm_registro'),
  draw: d => {
    main.innerHTML = `<button class="back" data-act="go" data-v="mas">${ic('back', 'flip')}${tt('mas_title')}</button><h1 class="vh">${tt('log_title')}</h1>
      <section class="card">${d.list.length ? `<ul class="chk-l log">${d.list.map(x => `<li><b>${esc(x.by)}</b> ${tt('a_' + x.a)}${x.d ? ` · <span dir="auto">${esc(x.d)}</span>` : ''}<br><small>${esc(fdt(x.f))}</small></li>`).join('')}</ul>` : `<p class="empty">${tt('log_none')}</p>`}</section>`;
  }
};
const vMas = {
  get: async () => ({}),
  draw: () => {
    main.innerHTML = `<h1 class="vh">${tt('hello', { name: S.name || '' })}</h1><div class="menu">
      <button class="btn" data-act="go" data-v="sorteo">${ic('gift')}${tt('nav_sor')}</button>
      <button class="btn" data-act="go" data-v="preguntas">${ic('chart')}${tt('nav_q')}</button>
      <button class="btn" data-act="go" data-v="revision">${ic('check')}${tt('nav_rev')}</button>
      <button class="btn" data-act="go" data-v="registro">${ic('list')}${tt('nav_log')}</button>
      ${standalone() ? '' : `<button class="btn" data-act="install">${ic('phone')}${tt('install')}</button>`}
      <button class="btn" data-act="lang">${ic('globe')}${tt('lang')}</button>
      <button class="btn bad" data-act="logout">${ic('out')}${tt('logout')}</button></div>`;
  }
};
const VIEWS = { hoy: vHoy, marcas: vMar, respuestas: vAb, boletos: vBol, sorteo: vSor, ninos: vNinos, kid: vKid, preguntas: vQ, revision: vRev, registro: vLog, mas: vMas };

// ---------- entrada ----------
function login(msg) {
  V.seq++; frame();
  main.innerHTML = `<div class="login"><form class="card" id="lf"><img src="../assets/logo.png" alt=""><h1>${tt('app')}</h1><p>${tt('sub')}</p>
    <label class="f">${tt('user')}<input id="lu" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" dir="ltr" required></label>
    <label class="f">${tt('pass')}<input id="lp" type="password" autocomplete="current-password" dir="ltr" required></label>
    <p class="err" id="le">${esc(msg || '')}</p><button class="btn pri wide" id="lb">${tt('enter')}</button></form></div>`;
  $('#lf').onsubmit = async e => {
    e.preventDefault(); const b = $('#lb'); b.disabled = true; $('#le').textContent = '';
    try {
      const r = await api('adm_login', { u: $('#lu').value, c: $('#lp').value });
      S.t = r.t; S.name = r.name; if (r.lang && !S.chosen) setLang(r.lang); save();
      go(routeFromHash() || 'hoy');
    } catch (e2) { $('#le').textContent = errText(e2); b.disabled = false; }
  };
}
async function logout() { await mFlush(); const tk = S.t; S.t = ''; S.name = ''; save(); if (tk) api('adm_logout', { t: tk }).catch(() => {}); login(); }
const ROUTES = ['hoy', 'marcas', 'respuestas', 'boletos', 'sorteo', 'ninos', 'preguntas', 'revision', 'registro', 'mas'];
const routeFromHash = () => { const h = location.hash.slice(1); return ROUTES.includes(h) ? h : ''; };

// ---------- ventanas ----------
let lastFocus = null;
function openDlg() { lastFocus = document.activeElement; dlg.hidden = false; const f = dlg.querySelector('input,button'); f && f.focus(); }
function closeDlg() { dlg.hidden = true; dlg.innerHTML = ''; lastFocus && lastFocus.focus && lastFocus.focus(); }
dlg.addEventListener('click', e => { if (e.target === dlg) closeDlg(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !dlg.hidden) closeDlg(); });

// ---------- acciones (un solo manejador para toda la página) ----------
const ACT = {
  go: el => go(el.dataset.v),
  refresh: () => load(V.view),
  lang: () => { S.chosen = true; setLang(lang === 'he' ? 'es' : 'he'); frame(); if (!S.t) login(); else if (V.data) redraw(); else load(V.view); },
  logout: () => logout(),
  day: el => { mFlush(); V.dia = +el.dataset.d; load(V.view); },
  grp: el => { V.g = el.dataset.g; save(); redraw(); },
  kid: el => { if (V.view !== 'kid') V.from = ['hoy', 'marcas', 'respuestas', 'boletos', 'ninos'].includes(V.view) ? V.view : 'ninos'; go('kid', { kid: el.dataset.u }); },
  mark: el => mark(el),
  mg: el => { V.mg = el.dataset.g; redraw(); },
  abf: el => { V.abf = el.dataset.f; redraw(); },
  star: async el => {
    el.disabled = true;
    try { const d = await api('adm_premio', { row: +el.dataset.row, u: el.dataset.u, dia: V.dia, on: el.dataset.on === '1' }); V.data = d; redraw(); }
    catch (e) { toast(errText(e)); el.disabled = false; if (e.message === 'E_CHANGED') load(V.view, true); }
  },
  selmode: () => { V.sel = new Set(); redraw(); },
  selcancel: () => { V.sel = null; redraw(); },
  pick: el => { const u = el.dataset.u; V.sel.has(u) ? V.sel.delete(u) : V.sel.add(u); redraw(); },
  markall: el => { V.data.list.filter(x => x.g === el.dataset.g && !x.test).forEach(x => V.sel.add(x.u)); redraw(); },
  seladd: () => addDialog([...V.sel], () => { V.sel = null; load('boletos', true); }),
  copy: () => copyTable(),
  sg: el => { V.sg = el.dataset.g; load('sorteo'); },
  draw: el => doDraw(el),
  void: el => confirmDlg(el.dataset.on === '1' ? t('void_q', { name: el.dataset.name }) : t('unvoid') + ': ' + el.dataset.name, t(el.dataset.on === '1' ? 'void' : 'unvoid'),
    async () => { V.data = await api('adm_sorteo_anular', { g: V.sg, row: +el.dataset.row, u: el.dataset.u, on: el.dataset.on === '1' }); redraw(); }),
  newkid: () => kidForm(null),
  editkid: () => kidForm(V.data),
  kidadd: () => addDialog([V.data.u], () => load('kid', true), V.data.name),
  delkid: () => confirmDlg(t('del_q', { name: V.data.name }), t('del'), async () => { await api('adm_borrar', { row: V.data.row, u: V.data.u }); toast(t('deleted')); go('ninos'); }),
  delx: el => confirmDlg(t('del') + '?', t('del'), async () => { V.data = await api('adm_extra_borrar', { row: +el.dataset.row, u: V.data.u }); redraw(); }),
  showcode: el => { const s = $('#kc'), on = s.textContent !== el.dataset.c; s.textContent = on ? el.dataset.c : '••••'; el.textContent = t(on ? 'hide' : 'show'); },
  qsort: el => { V.qhard = el.dataset.h === '1'; redraw(); },
  close: () => closeDlg(),
  install: async () => {
    if (installEv) { installEv.prompt(); try { await installEv.userChoice; } catch (e) {} installEv = null; return; }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    dlg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="dlgh"><h2 id="dlgh">${tt('install')}</h2>
      <p>${tt(ios ? 'inst_ios' : 'inst_android')}</p><p class="mut">${tt('inst_note')}</p>
      <div class="foot"><button class="btn pri" data-act="close">${tt('ok')}</button></div></div>`;
    openDlg();
  }
};
// Instalar como app (Android / Chrome dan el aviso; en el iPhone se hace desde Compartir).
let installEv = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEv = e; });
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const f = ACT[el.dataset.act]; if (!f) return;
  e.preventDefault(); f(el);
});
document.addEventListener('input', e => {
  if (e.target.id !== 'q') return;
  V.q = e.target.value;
  const box = $('#rows'); if (!box || !V.data) return;
  box.innerHTML = V.view === 'boletos' ? bolRows(V.data) : V.view === 'marcas' ? mRows(V.data) : ninoRows(V.data);
});
addEventListener('hashchange', () => { const r = routeFromHash(); if (S.t && r && r !== V.view) go(r); });
// Hoy se actualiza solo cada minuto mientras la pantalla está abierta.
setInterval(() => { if (S.t && V.view === 'hoy' && !document.hidden && dlg.hidden) load('hoy', true); }, 60000);
document.addEventListener('visibilitychange', () => { if (document.hidden) mFlush(); if (!document.hidden && S.t && V.view === 'hoy') load('hoy', true); });

setLang(lang);
if (S.t) go(routeFromHash() || 'hoy'); else login();
}
