/* Contenido fijo del sitio. Las preguntas, usuarios y fechas están en la hoja de Google (ver tools/README-servidor.md). */
const COLORS=['#2A6FB0','#23806F','#357A2B','#E8A52D','#F2C418','#E06A4E','#7A5AA6'];
const ORD=['Primera','Segunda','Tercera','Cuarta','Quinta','Sexta','Séptima'];
const ART={
tefila:`<svg viewBox="0 0 200 200"><rect width="200" height="200" fill="#2A6FB0"/><g fill="#fff" opacity=".9"><circle cx="40" cy="60" r="2.5"/><circle cx="160" cy="52" r="3"/><circle cx="150" cy="100" r="2"/><circle cx="52" cy="104" r="2"/><circle cx="108" cy="84" r="2"/><circle cx="114" cy="98" r="1.6"/><circle cx="106" cy="110" r="1.4"/></g><path d="M0 150 L50 112 L80 132 L120 96 L160 128 L200 110 V200 H0Z" fill="#9CCBEB"/><path d="M60 125 L80 132 L68 140Z M120 96 L138 112 L118 110Z" fill="#fff"/><path d="M0 170 L60 140 L110 162 L160 138 L200 156 V200 H0Z" fill="#D7ECF8"/><path d="M100 170 C70 150 62 128 80 120 C90 116 98 122 100 130 C102 122 110 116 120 120 C138 128 130 150 100 170Z" fill="#fff" stroke="#2A6FB0" stroke-width="5"/><path d="M100 26 l7 15 16 2 -12 11 3 16 -14 -8 -14 8 3 -16 -12 -11 16 -2Z" fill="#F2C418"/></svg>`,
kashrut:`<svg viewBox="0 0 200 200"><rect width="200" height="200" fill="#357A2B"/><path d="M0 140 L60 92 L110 130 L150 100 L200 128 V200 H0Z" fill="#5E9A4E"/><path d="M0 168 L70 138 L130 160 L200 140 V200 H0Z" fill="#A9D48F" opacity=".9"/><ellipse cx="100" cy="158" rx="58" ry="17" fill="#fff"/><ellipse cx="100" cy="156" rx="44" ry="11" fill="none" stroke="#D8E8D2" stroke-width="3"/><path d="M100 72 C84 62 58 66 58 98 C58 126 78 150 92 150 C97 150 98 147 100 147 C102 147 103 150 108 150 C122 150 142 126 142 98 C142 66 116 62 100 72Z" fill="#E23B32"/><path d="M76 86 C72 94 72 104 76 112" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".55"/><path d="M100 72 C100 62 104 54 110 48" stroke="#6B3E1F" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M104 62 C114 50 130 50 134 56 C124 66 112 66 104 62Z" fill="#7BC35A"/><path d="M44 46 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4Z M156 78 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z" fill="#F2C418"/></svg>`};
const ART_BY_DAY={1:'tefila',3:'kashrut'};
const NAMES=['Tefilá','Torá','Kashrut','Shabat','Brajot','Kibud Av vaEm','Ahavat Israel'];
const SUBS={1:'Tu línea directa con Hashem',3:'Eres lo que comes'};
/* Vídeos: ID de YouTube (lo que va después de "v=" o de "youtu.be/"). Vacío = "llega pronto". */
const VIDEO={
 jovenes:{1:'ODvUOTSuy_M',2:'EJtiC7hWCgA',3:'NmuD9OwKyMU',4:'5Klyea4fakQ',5:'7D4ISlw5M04',6:'P63krfq529s',7:''},
 mayores:{1:'fU838ZpfFco',2:'VnRzFRho9FA',3:'YDFEwVsWnRw',4:'0y3po_EIQ9w',5:'_VcsXd5ee10',6:'XZ2Z60eJgw4',7:''}};
/* Servidor (Google Apps Script) */
const API='https://script.google.com/macros/s/AKfycbx_b1EPmzeC6W3hgHivLCOGGtW-UjLdgqBOBxPboRs8oFovhawGXFdqWAnHV3Vk120k/exec';
