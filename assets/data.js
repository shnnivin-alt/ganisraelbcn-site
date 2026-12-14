/* Contenido del sitio. Para añadir un día: preguntas en DAYS (jóvenes) o DAYS_B (mayores), vídeo en VIDEO. */
const COLORS=['#2A6FB0','#23806F','#357A2B','#E8A52D','#F2C418','#E06A4E','#7A5AA6'];
const ORD=['Primera','Segunda','Tercera','Cuarta','Quinta','Sexta','Séptima'];
const ART={
tefila:`<svg viewBox="0 0 200 200"><rect width="200" height="200" fill="#2A6FB0"/><g fill="#fff" opacity=".9"><circle cx="40" cy="60" r="2.5"/><circle cx="160" cy="52" r="3"/><circle cx="150" cy="100" r="2"/><circle cx="52" cy="104" r="2"/><circle cx="108" cy="84" r="2"/><circle cx="114" cy="98" r="1.6"/><circle cx="106" cy="110" r="1.4"/></g><path d="M0 150 L50 112 L80 132 L120 96 L160 128 L200 110 V200 H0Z" fill="#9CCBEB"/><path d="M60 125 L80 132 L68 140Z M120 96 L138 112 L118 110Z" fill="#fff"/><path d="M0 170 L60 140 L110 162 L160 138 L200 156 V200 H0Z" fill="#D7ECF8"/><path d="M100 170 C70 150 62 128 80 120 C90 116 98 122 100 130 C102 122 110 116 120 120 C138 128 130 150 100 170Z" fill="#fff" stroke="#2A6FB0" stroke-width="5"/><path d="M100 26 l7 15 16 2 -12 11 3 16 -14 -8 -14 8 3 -16 -12 -11 16 -2Z" fill="#F2C418"/></svg>`,
kashrut:`<svg viewBox="0 0 200 200"><rect width="200" height="200" fill="#357A2B"/><path d="M0 140 L60 92 L110 130 L150 100 L200 128 V200 H0Z" fill="#5E9A4E"/><path d="M0 168 L70 138 L130 160 L200 140 V200 H0Z" fill="#A9D48F" opacity=".9"/><ellipse cx="100" cy="158" rx="58" ry="17" fill="#fff"/><ellipse cx="100" cy="156" rx="44" ry="11" fill="none" stroke="#D8E8D2" stroke-width="3"/><path d="M100 72 C84 62 58 66 58 98 C58 126 78 150 92 150 C97 150 98 147 100 147 C102 147 103 150 108 150 C122 150 142 126 142 98 C142 66 116 62 100 72Z" fill="#E23B32"/><path d="M76 86 C72 94 72 104 76 112" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".55"/><path d="M100 72 C100 62 104 54 110 48" stroke="#6B3E1F" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M104 62 C114 50 130 50 134 56 C124 66 112 66 104 62Z" fill="#7BC35A"/><path d="M44 46 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4Z M156 78 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z" fill="#F2C418"/></svg>`};
const DAYS={
1:{slug:'tefila',name:'Tefilá',sub:'Tu línea directa con Hashem',qs:[
 {q:'¿Quién instituyó la tefilá de Minjá, la de la tarde?',o:['Abraham','Itzjak','Iaakov','Moshé Rabenu'],a:1,e:'Cada patriarca instituyó una tefilá: Abraham Shajarit, Itzjak Minjá y Iaakov Arvit.',p:2},
 {q:'¿De dónde vienen las palabras «Shemá Israel»?',o:['Las escribieron los 120 sabios en Babilonia','Las compuso Shmuel Hakatán en Iavne','Vienen de la propia Torá: Moshé Rabenu se las dijo al pueblo','Las escribió el Baal Shem Tov'],a:2,e:'El Shemá no lo escribieron los sabios. Viene de la Torá, y hay que decirlo dos veces al día: por la mañana y por la noche.',p:3},
 {q:'En lashón hakódesh, ¿qué significa de verdad la palabra «tefilá»?',o:['Suplicar','Recitar','Conexión','Cantar'],a:2,e:'Como el pegamento: quien pega un recipiente roto se llama «tofel». La tefilá es el momento en que me conecto con Hashem.',p:4},
 {q:'¿Cuánto tiempo esperaban los jasidim de antes antes de empezar a rezar?',o:['Un minuto','Una hora entera','Medio día','Nada, empezaban enseguida'],a:1,e:'«Jasidim harishonim hayu shohín shaá ajat»: una hora entera para preparar el corazón. ¿Y nosotros? Empecemos por un minuto.',p:5}],
 bonus:[
 {q:'¿Qué hay dibujado en el círculo de la portada?',o:['Una vela encendida','Una estrella y un corazón sobre las montañas','Un sidur abierto','Una manzana'],a:1,e:'Una estrella amarilla en el cielo y un corazón blanco: la línea directa entre nuestro corazón y Hashem.'},
 {q:'Según la portada, ¿qué número de mitzvá es la tefilá?',o:['La primera','La segunda','La tercera','La séptima'],a:0,e:'«Día 1 · Primera mitzvá». ¡Bien mirado!'}]},
3:{slug:'kashrut',name:'Kashrut',sub:'Eres lo que comes',qs:[
 {q:'¿Por qué el cerdo no es kosher?',o:['Porque no tiene la pezuña partida','Porque no rumia: tiene solo una de las dos señales','Porque no tiene escamas','Porque es demasiado grande'],a:1,e:'El cerdo tiene la pezuña partida, pero no rumia. Hacen falta las dos señales, ¡y una sola no basta!',p:2},
 {q:'¿Cuál de estos pescados es kosher?',o:['Gambas','Pulpo','Merluza','Calamar'],a:2,e:'Un pescado kosher tiene aletas y escamas. La merluza sí; las gambas, el pulpo y el calamar no. ¿Pulpo a la gallega? Lo sentimos…',p:3},
 {q:'¿Qué es un «hejsher»?',o:['El cuchillo especial del shojet','Un sello en el envase: un rabino lo revisó y es kosher','Una bendición antes de comer','La espera entre carne y leche'],a:1,e:'Hoy la comida viene de fábricas con decenas de ingredientes. Los rabinos las supervisan y ponen un sello, como OU, OK o Star-K.',p:5},
 {q:'Los sabios leen «venitmetém» como «venitmatém». ¿Qué le pasa al corazón con un alimento prohibido?',o:['Se vuelve más fuerte','Se queda como cerrado, y le cuesta sentir la santidad','No le pasa nada','Late más rápido'],a:1,e:'Es como una ventana sucia: el sol sigue fuera, pero la luz casi no entra.',p:6}],
 bonus:[
 {q:'¿Qué hay dibujado en el círculo de la portada?',o:['Un pescado','Una vaca','Una manzana roja en un plato','Una copa de vino'],a:2,e:'Una manzana roja sobre un plato blanco. Eres lo que comes.'},
 {q:'¿Cuál es el subtítulo del capítulo en la portada?',o:['Tu línea directa con Hashem','Eres lo que comes','Comida para el cuerpo','El mapa de la comida'],a:1,e:'«Kashrut · Eres lo que comes». ¡Bien mirado!'}]}};
const NAMES=['Tefilá','Torá','Kashrut','Shabat','Brajot','Kibud Av vaEm','Ahavat Israel'];
const SUBS={1:'Tu línea directa con Hashem',3:'Eres lo que comes'};
/* Preguntas para el grupo de mayores (mismo formato que DAYS). Vacío = solo vídeo. */
const DAYS_B={};
/* Vídeos: ID de YouTube (lo que va después de "v=" o de "youtu.be/"). Vacío = "llega pronto". */
const VIDEO={
 young:{1:'',2:'',3:'',4:'',5:'',6:'',7:''},
 bogrim:{1:'',2:'',3:'',4:'',5:'',6:'',7:''}};
/* Dirección del Google Apps Script que guarda las respuestas en la hoja. Vacío = no se envía. */
const SUBMIT_URL='https://script.google.com/macros/s/AKfycbxjgnD2MGtayR-ZBR-F5UR9QKJIgn7mv3Weqm7gx6KHxa1mgDHoPIgu2Z55Z1uVrmrp/exec';
