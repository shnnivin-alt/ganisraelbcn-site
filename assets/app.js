{
// Cada código QR abre su día (data-key), pero el niño entra siempre a su página de inicio ("Mi camino"):
// sus boletos, su puesto, quién está justo encima y debajo, y los 7 días. Desde ahí entra al día de hoy
// o completa un día atrasado (mitad de boletos). Los días que aún no se abren se ven en gris.
// El servidor decide qué día está abierto y solo manda preguntas y vídeo de los días abiertos.
// Flujo de un día: vídeo -> (al terminar el vídeo) preguntas -> pregunta abierta -> boletos -> Mi camino.
const H=document.documentElement;
let KEY=H.dataset.key||'',GROUP=H.dataset.group||'',DAY=+H.dataset.day||0,B=GROUP==='mayores';
const main=document.getElementById('main'),hdr=document.getElementById('hdr'),ftr=document.getElementById('ftr');
const LS='ganisrael-user-v2';let LSV='ganisrael-visto-'+KEY,LSF='ganisrael-fin-'+KEY;
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let me=null;try{me=JSON.parse(localStorage.getItem(LS)||'null')}catch(e){}
const saveMe=v=>{me=v;try{v?localStorage.setItem(LS,JSON.stringify(v)):localStorage.removeItem(LS)}catch(e){}};
const seen=()=>{try{return localStorage.getItem(LSV)==='1'}catch(e){return false}};
const markSeen=()=>{try{localStorage.setItem(LSV,'1')}catch(e){}};
let S=null,HM=null,cur=null,view='home';
const TK='🎟️';let C=COLORS[(DAY||1)-1];
const bol=n=>`${n} ${n===1?'boleto':'boletos'}`;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const top=()=>window.scrollTo({top:0});
const wait=t=>{main.innerHTML=`<p class="lead wait"><span class="spin"></span>${t}</p>`};

/* ---------- frases de ánimo ---------- */
const ANIMO={
 ok:['¡Bien hecho!','¡Exacto!','¡Lo sabías!','¡Eres un crack!','¡Sigue así!','¡Muy bien leído!'],
 bad:['¡Casi! La próxima es tuya.','No pasa nada: así se aprende.','¡Ánimo! Lee la explicación y sigue.','Se te escapó esta, ¡pero vas bien!'],
 bonusOk:['¡Estrella bonus!','¡Leíste hasta el final!'],
 hola:['¡Hoy es un gran día para aprender!','¡Tu camino sigue hoy!','¡Vamos a por otra etapa!','¡Qué bueno verte de nuevo!'],
};
function animoFinal(){const n=nMain(),ok=okMain(),need=Math.min(S.rules.min,n);
 if(S.doble)return '¡Fuiste de los más rápidos del campamento! Tus boletos de hoy valen el doble.';
 if(ok===n)return pick(['¡Perfecto! Leíste el capítulo de verdad.','¡Todas bien! Eres un ejemplo para tu grupo.']);
 if(ok>=need)return `¡Buen trabajo! Mañana ve a por las ${n}: todas bien valen ${bol(S.rules.tall)}.`;
 return 'Hoy no salió, ¡pero mañana es una nueva oportunidad! Lee con calma Fuente, Esencia y Leyes.'}

/* ---------- decorado ---------- */
const INK='#1E2B2A',N1='#0E1A2C',N2='#22406A',GOLD='#F6D628';
function stars(n,w,h){let s='',x=7;for(let i=0;i<n;i++){x=(x*9301+49297)%233280;const a=x/233280;x=(x*9301+49297)%233280;const b=x/233280;s+=`<circle cx="${(a*w).toFixed(0)}" cy="${(b*h).toFixed(0)}" r="${(0.6+((a*7)%1)*1.1).toFixed(1)}" fill="#fff" opacity="${(0.45+b*.5).toFixed(2)}"/>`}return s}
function pathSvg(){ // las 7 etapas del camino: cada estación se puede tocar
 const days=HM?.days||[],w=340,h=80,xs=[...Array(7)].map((_,i)=>22+i*(w-44)/6);
 const ys=B?xs.map((_,i)=>40-i*3):xs.map((_,i)=>i%2?24:40);
 const now=view==='home'?(days.find(x=>x.st==='hoy')||{}).d:DAY;
 let s=`<svg class="trail" viewBox="0 0 ${w} ${h}" role="group" aria-label="Las 7 etapas del camino"><polyline points="${xs.map((x,i)=>x+','+ys[i]).join(' ')}" fill="none" stroke="${B?GOLD:'#C9A66B'}" stroke-width="${B?2:5}" stroke-dasharray="${B?'2 5':'0'}" stroke-linecap="round"/>`;
 xs.forEach((x,i)=>{const d=i+1,y=ys[i],X=days.find(z=>z.d===d)||{d,st:'pronto'},cur=d===now,lock=!X.k,r=cur?16:13;
  const fill=lock?(B?'#2B3A52':'#DCE3E1'):cur?(B?GOLD:C):X.hecho?(B?N2:COLORS[i]):X.st==='atrasado'?'#fff':(B?N2:COLORS[i]);
  const txt=lock?(B?'#7D8AA0':'#8A9693'):cur?(B?N1:'#fff'):X.st==='atrasado'&&!X.hecho?(B?N1:INK):'#fff';
  const lab=X.hecho?`${TK}${X.t}`:X.st==='hoy'?'HOY':X.st==='atrasado'?'½':X.st==='shabat'?'🕯️':lock&&X.fecha?'🔒':'';
  const al=`Etapa ${d}: ${NAMES[i]}. ${X.hecho?`Completada, ${bol(X.t)}`:X.st==='hoy'?'Abierta hoy':X.st==='atrasado'?'Atrasada: mitad de boletos':X.st==='fin'?'Cerrada':`Se abre el ${X.fecha?fechaC(X.fecha):''}`}`;
  s+=`<g class="st${lock?' lk':''}${cur?' now':''}" data-d="${d}" role="button" tabindex="0" aria-label="${esc(al)}"><circle cx="${x}" cy="${y}" r="24" fill="transparent"/>`;
  if(cur)s+=`<circle class="ring" cx="${x}" cy="${y}" r="${r+5}" fill="none" stroke="${B?GOLD:C}" stroke-width="2.5"/>`;
  s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${B?(cur?N1:lock?'#4A5A74':'#FFFBF2'):INK}" stroke-width="${B?1.5:2.5}"${X.st==='atrasado'&&!X.hecho?` stroke-dasharray="4 3"`:''}/>`;
  s+=`<text x="${x}" y="${y+(cur?5.5:4.5)}" text-anchor="middle" font-size="${cur?15:13}" font-weight="800" fill="${txt}">${X.hecho&&!cur?'✓':d}</text>`;
  if(lab)s+=`<text x="${x}" y="${y+r+13}" text-anchor="middle" font-size="11" font-weight="800" fill="${B?(lock?'#7D8AA0':GOLD):INK}">${lab}</text>`;
  s+='</g>'});
 return s+'</svg>'}
function wireTrail(){hdr.querySelectorAll('.trail .st').forEach(g=>{const go=()=>{const x=dayInfo(+g.dataset.d);if(view==='day'&&x.d===DAY&&S)return;openDay(x)};
 g.onclick=go;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}})}
let shownTotal=null;
function drawHeader(){
 const tot=HM?HM.total:null,up=tot!==null&&shownTotal!==null&&tot>shownTotal;
 const chip=tot!==null?`<button class="chip${up?' bump':''}" id="mytk" aria-label="Mis boletos: volver a Mi camino">${TK} <b>${tot}</b></button>`:'';
 if(tot!==null)shownTotal=tot;
 const pill=`<span class="pill">${view==='home'||!DAY?'Mi camino':`Día ${DAY} · ${NAMES[DAY-1]}`}</span>`;
 if(B){hdr.innerHTML=`<svg class="night" viewBox="0 0 400 110" preserveAspectRatio="none" aria-hidden="true"><rect width="400" height="110" fill="${N1}"/>${stars(46,400,90)}<path d="M0 110 L0 92 L50 80 L95 88 L150 70 L200 84 L255 66 L310 82 L360 72 L400 80 L400 110z" fill="${N2}"/></svg>
 <div class="hrow">${pill}${chip}</div>${HM?pathSvg():''}${HM&&view==='home'?'<p class="trailcap">Toca una etapa del camino</p>':''}`}
 else{hdr.innerHTML=`<div class="sun"></div><svg class="cloud" viewBox="0 0 90 40" aria-hidden="true"><path d="M10 34 h70 a12 12 0 0 0 -7 -22 a17 17 0 0 0 -31 -7 a12 12 0 0 0 -19 12 a9 9 0 0 0 -13 17z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/></svg>
 <div class="hrow">${pill}${chip}</div>${HM?pathSvg():''}${HM&&view==='home'?'<p class="trailcap">Toca una etapa del camino</p>':''}`}
 const c=document.getElementById('mytk');if(c)c.onclick=()=>homePage();wireTrail()}
function drawFooter(){
 if(B){ftr.innerHTML=`<svg viewBox="0 0 400 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70 L0 40 L45 28 L90 36 L140 18 L190 30 L240 12 L300 26 L350 16 L400 24 L400 70z" fill="${N2}"/><path d="M0 70 L0 52 L60 44 L120 54 L180 40 L250 50 L320 38 L400 48 L400 70z" fill="${N1}"/></svg><img class="logo" alt="Camp Gan Israel Barcelona" src="../assets/logo.png">`}
 else{const pine=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><rect x="-4" y="0" width="8" height="14" fill="#6B3E1F" stroke="${INK}" stroke-width="2.5"/><path d="M0 -62 L22 -24 L12 -24 L28 2 L-28 2 L-12 -24 L-22 -24z" fill="#3E7F7A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>`;
  ftr.innerHTML=`<svg viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true"><path d="M-5 38 C60 18 120 32 190 22 C260 12 330 30 405 16 L405 85 L-5 85z" fill="#9BD18B" stroke="${INK}" stroke-width="2"/><path d="M-5 56 C80 40 150 54 220 46 C290 38 340 50 405 42 L405 85 L-5 85z" fill="#7FC06F" stroke="${INK}" stroke-width="2"/><path d="M186 85 C192 66 196 56 202 44 C208 56 212 66 218 85z" fill="#F7E9D3" stroke="${INK}" stroke-width="2"/>${pine(330,40,.42)}${pine(356,48,.3)}<g transform="translate(270 60)"><path d="M0 0 L18 -24 L36 0z" fill="#F6D628" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M18 -24 L13 0 L23 0z" fill="#6B3E1F" stroke="${INK}" stroke-width="1.6"/></g></svg><img class="logo" alt="Camp Gan Israel Barcelona" src="../assets/logo.png">`}}
function chrome(){document.body.classList.remove('t-old','t-young');document.body.classList.add(B?'t-old':'t-young');document.body.style.setProperty('--c',C);drawHeader();drawFooter()}
// La página de inicio (dirección raíz) no sabe el grupo hasta que el niño entra.
function setGroup(g){if(!g||g===GROUP)return;GROUP=g;B=g==='mayores';CONF=confCols();GRP=grpName();chrome()}
function setDay(d,k){DAY=d;KEY=k;C=COLORS[d-1];LSV='ganisrael-visto-'+k;LSF='ganisrael-fin-'+k;document.body.style.setProperty('--c',C)}
function take(s){if(!s)return;if(s.home)HM=s.home;if(s.questions)S=s;if(s.group)setGroup(String(s.group).toLowerCase())}

/* ---------- efectos: confeti, avisos, boletos ---------- */
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const confCols=()=>B?['#F6D628','#E8A52D','#FFFBF2','#22406A','#F2C418']:['#F6D628','#E06A4E','#2A6FB0','#23806F','#7A5AA6','#FF8FB1','#3BC4E8','#7BC35A'];
let CONF=confCols();
function confetti(n){if(calm()||!n)return;const w=document.createElement('div');w.className='conf';w.setAttribute('aria-hidden','true');
 for(let i=0;i<n;i++){const s=document.createElement('i');s.style.cssText=`left:${(Math.random()*100).toFixed(1)}%;background:${CONF[i%CONF.length]};--dx:${((Math.random()*2-1)*120).toFixed(0)}px;--r:${(Math.random()*900).toFixed(0)}deg;animation-delay:${(Math.random()*.3).toFixed(2)}s;animation-duration:${(1.5+Math.random()*1.3).toFixed(2)}s`;w.appendChild(s)}
 document.body.appendChild(w);setTimeout(()=>w.remove(),3400)}
// Aviso grande en el centro de la pantalla. El emoji del título pasa a ser el icono gigante.
function banner(html,big){if(!html)return;document.getElementById('bn')?.remove();
 let ic='';html=html.replace(/^<b>((?:\p{Extended_Pictographic}|\u200d|\ufe0f)+)\s*/u,(m,e)=>{ic=e;return '<b>'});
 const b=document.createElement('div');b.id='bn';b.className='bn';b.setAttribute('role','status');
 b.innerHTML=`<div class="bn-rays" aria-hidden="true"></div><div class="bn-in">${ic?`<p class="bn-ic" aria-hidden="true">${ic}</p>`:''}${html}<small>Toca para cerrar</small></div>`;
 document.body.appendChild(b);confetti(big?(B?40:90):(B?14:30));
 const close=()=>{if(!b.isConnected)return;b.classList.add('out');setTimeout(()=>b.remove(),350)};b.onclick=close;setTimeout(close,7000)}
let serial=0;
const ticket=(i=0)=>`<span class="tk" style="--i:${i}"><span class="tk-a"><b>BOLETO</b><small>Día ${DAY} · ${esc(NAMES[DAY-1])}</small></span><span class="tk-b">${TK}<small>Nº ${String(((DAY*37+(++serial)*13)%900)+100)}</small></span></span>`;
function countUp(el,to){if(!el)return;if(calm()||to<1){el.textContent=to;return}const t0=performance.now(),dur=Math.min(1400,350+to*150);
 const f=t=>{const k=Math.min(1,(t-t0)/dur);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
function flyToChip(from){const chip=document.getElementById('mytk');if(!from||!chip||calm())return;const a=from.getBoundingClientRect(),c=chip.getBoundingClientRect();
 const g=from.cloneNode(true);g.classList.add('fly');Object.assign(g.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px'});document.body.appendChild(g);
 requestAnimationFrame(()=>{g.style.transform=`translate(${c.left+c.width/2-a.left-a.width/2}px,${c.top+c.height/2-a.top-a.height/2}px) scale(.15) rotate(-20deg)`;g.style.opacity='.4'});
 setTimeout(()=>{g.remove();chip.classList.remove('bump');void chip.offsetWidth;chip.classList.add('bump')},750)}
function ticketWin(n){if(n<1)return;document.querySelector('.tw')?.remove();const o=document.createElement('div');o.className='tw';o.setAttribute('role','status');
 o.innerHTML=`<div class="tw-card"><p class="tw-t">${n===1?'¡Ganaste un boleto!':`¡Ganaste ${n} boletos!`}</p><div class="tw-tix">${[...Array(Math.min(n,4))].map((_,i)=>ticket(i)).join('')}</div>
 <p class="tw-s">Ya tienes <b>${bol(HM?HM.total:S.total)}</b> para el gran sorteo</p><button class="go" id="twok">¡Guardarlo! ${TK}</button></div>`;
 document.body.appendChild(o);confetti(B?30:70);
 const close=()=>{if(!o.isConnected)return;flyToChip(o.querySelector('.tw-tix'));o.classList.add('out');setTimeout(()=>o.remove(),300)};
 o.querySelector('#twok').onclick=close;o.onclick=e=>{if(e.target===o)close()};setTimeout(close,4200)}
// Boletos del equipo nuevos (tefilá a tiempo, etc.): ventana grande en cuanto llegan.
const LSX=()=>'ganisrael-extras-'+(me?.u||'').toLowerCase();
function newExtras(){if(!HM||!HM.extras)return [];let n=-1;try{n=+(localStorage.getItem(LSX())??-1)}catch(e){}
 if(n<0||n>HM.extras.length)n=0;return HM.extras.slice(n)}
function extraWin(){const all=newExtras(),xs=all.filter(x=>x.n>0);if(!all.length||document.querySelector('.tw'))return false;
 try{localStorage.setItem(LSX(),String(HM.extras.length))}catch(e){}
 if(!xs.length)return false;
 const n=xs.reduce((a,x)=>a+x.n,0),o=document.createElement('div');o.className='tw prize';o.setAttribute('role','status');
 const tk=i=>`<span class="tk" style="--i:${i}"><span class="tk-a"><b>PREMIO</b><small>de los madrijim</small></span><span class="tk-b">${TK}<small>+1</small></span></span>`;
 o.innerHTML=`<div class="bn-rays" aria-hidden="true"></div><div class="tw-card"><p class="pz-ic" aria-hidden="true">🏅</p><p class="tw-t">¡Premio de los madrijim!</p>
 <div class="pz-why">${xs.map(x=>`<p><b>+${x.n}</b> ${esc(x.m||'¡Por tu esfuerzo!')}</p>`).join('')}</div>
 <div class="tw-tix">${[...Array(Math.min(n,4))].map((_,i)=>tk(i)).join('')}</div>
 <p class="tw-s">Ya tienes <b>${bol(HM.total)}</b> para el gran sorteo</p><button class="go" id="twok">¡Guardarlo! ${TK}</button></div>`;
 document.body.appendChild(o);confetti(B?44:100);
 const close=()=>{if(!o.isConnected)return;flyToChip(o.querySelector('.tw-tix'));o.classList.add('out');setTimeout(()=>o.remove(),300)};
 o.querySelector('#twok').onclick=close;o.onclick=e=>{if(e.target===o)close()};return true}
// Mientras la página está abierta, mira cada 2 minutos (y al volver a ella) si llegaron boletos nuevos.
let pollT=0;async function poll(){if(!HM||!me?.u||document.hidden)return;const was=HM.total;
 try{const s=await api({a:'home'},0);HM=s.home;if(HM.total!==was){drawHeader();if(view==='home'&&!document.querySelector('.tw,.modal'))homePage(null,true)}extraWin()}catch(e){}}
function startPoll(){clearInterval(pollT);pollT=setInterval(poll,120000)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});
function rulesModal(){const m=document.createElement('div');m.className='modal';
 m.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-label="Reglas"><button class="x" aria-label="Cerrar">✕</button><h2 class="ttl sm">¿Cómo se ganan boletos?</h2>${rulesHtml()}<p class="center"><button class="go" id="rok">¡Entendido!</button></p></div>`;
 document.body.appendChild(m);const c=()=>m.remove();m.querySelector('.x').onclick=c;m.querySelector('#rok').onclick=c;m.onclick=e=>{if(e.target===m)c()};m.querySelector('#rok').focus({preventScroll:true})}
const rulesBtn=()=>`<button class="rulesb" data-rules>📜 ¿Cómo se ganan boletos?</button>`;
const wireRules=()=>main.querySelectorAll('[data-rules]').forEach(b=>b.onclick=rulesModal);

/* ---------- servidor ---------- */
// Si el servidor está saturado (muchos niños a la vez) o se corta la red, se vuelve a intentar solo,
// hasta 3 veces con esperas crecientes. Repetir es seguro: el servidor solo cuenta la primera respuesta.
const BUSY=/lock|too many|simultaneous|timed? ?out|service|exceeded|internal|try again|quota|rate/i;
const BUSYMSG='Ahora hay muchos niños a la vez. Espera unos segundos e inténtalo otra vez.';
async function api(body,tries=3){
 for(let i=0;;i++){let j=null;
  try{const r=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...body,u:me.u,c:me.c,k:KEY})});j=await r.json()}catch(_){}
  if(j&&!j.error)return j;
  if(j&&!BUSY.test(j.error)){const e=new Error(j.error);e.server=true;throw e}
  if(i>=tries){const e=new Error(j?BUSYMSG:'net');e.busy=!!j;throw e}
  await new Promise(r=>setTimeout(r,1000*(i+1)+Math.random()*1500))}}
function oops(e,retry){
 if(e.server&&/incorrecto/.test(e.message)){const u=me?.u;saveMe(null);S=null;HM=null;drawHeader();return login(e.message,u)}
 main.innerHTML=`<section class="card center"><p>${e.server?esc(e.message):e.busy?BUSYMSG:'No hay conexión. Comprueba internet e inténtalo otra vez.'}</p>
 ${e.server?'':'<button class="go" id="re">Intentar otra vez</button><br>'}<button class="ghost" id="out">Entrar con otro usuario</button></section>`;
 const re=document.getElementById('re');if(re)re.onclick=retry;document.getElementById('out').onclick=logout}
function logout(){saveMe(null);S=null;HM=null;view='home';drawHeader();login()}
const title=()=>DAY?`<h1 class="ttl">${NAMES[DAY-1]}</h1>${SUBS[DAY]?`<p class="sub">${SUBS[DAY]}</p>`:''}`:'<h1 class="ttl">Camp Gan Israel</h1>';

/* ---------- entrar ---------- */
function login(err,lastU){
 main.innerHTML=`${title()}<form class="card login" id="lf" autocomplete="on"><h2>¡Hola! Entra a tu camino</h2><p class="lead">Usa el usuario y el código que te dieron los madrijim.</p>
 <label for="u">Usuario</label><input id="u" name="username" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="40" value="${esc(lastU||me?.u||'')}">
 <label for="c">Código</label><input id="c" name="password" type="password" autocomplete="current-password" inputmode="numeric" maxlength="20">
 <p class="err" id="le" aria-live="polite">${esc(err||'')}</p><button class="go" type="submit">Entrar</button></form>`;
 const f=document.getElementById('lf');f.onsubmit=e=>{e.preventDefault();const u=f.u.value.trim(),c=f.c.value.trim();
  if(!u||!c){document.getElementById('le').textContent='Escribe tu usuario y tu código.';return}
  saveMe({u,c});start()};
 (lastU||me?.u?f.c:f.u).focus({preventScroll:true})}

// Entrar: con código QR se carga también el día del QR; sin QR (dirección raíz) solo la página de inicio.
const start=()=>KEY?enter():enterHome();
async function enter(){wait('Cargando…');
 try{const s=await api({a:'open'});saveMe({...me,name:s.name});take(s);
  startPoll();if(s.closed)return homePage(()=>extraWin()||banner(lockMsg(s.day),false));
  homePage(()=>{if(extraWin())return;if(greet&&S&&!S.late){greet=false;banner(holaMsg(),true)}})}catch(e){oops(e,start)}}
async function enterHome(){wait('Cargando…');
 try{const s=await api({a:'home'});saveMe({...me,name:s.name});take(s);startPoll();homePage(()=>extraWin())}catch(e){oops(e,start)}}
// Abrir otro día desde la página de inicio (sin cambiar de página).
async function openDay(x){if(!x.k)return locked(x.d,x.st);setDay(x.d,x.k);view='day';S=null;drawHeader();wait('Cargando…');
 try{const s=await api({a:'open'});take(s);if(s.closed)return locked(s.day,s.closed);drawHeader();videoPage()}catch(e){oops(e,()=>openDay(x))}}

const fecha=f=>new Date(f+'T12:00:00').toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});
const fechaC=f=>new Date(f+'T12:00:00').toLocaleDateString('es-ES',{weekday:'long',day:'numeric'});
const dayInfo=d=>(HM?.days||[]).find(x=>x.d===d)||{d,st:'pronto'};
const abre=x=>x.abre&&x.abre!=='6:00'?`a las ${x.abre}, al salir Shabat`:'a las 6:00 de la mañana';
const SHAB=h=>`<b>🕯️ ¡Shabat Shalom!</b><span>Mi camino descansa en Shabat. Vuelve el sábado por la noche${h?`, a las ${h}`:''}. ¡Buen Shabat!</span>`;
function lockMsg(d){const x=dayInfo(d);if(x.st==='shabat')return SHAB(HM?.shabat);return x.st==='fin'?`<b>🏁 El campamento terminó</b><span>Ya no se pueden contestar preguntas. ¡Mira tus boletos en Mi camino!</span>`:
 `<b>🔒 La etapa ${d} todavía está cerrada</b><span>Se abre el ${x.fecha?fechaC(x.fecha):''} ${abre(x)}. ¡Mientras tanto, mira tu camino!</span>`}
function locked(d,st){const x=dayInfo(d);view='day';if(DAY!==d){DAY=d;C=COLORS[d-1];document.body.style.setProperty('--c',C)}drawHeader();
 main.innerHTML=`${title()}<section class="card center lockd"><p class="lockic" aria-hidden="true">🔒</p>
 <h2>${st==='shabat'||x.st==='shabat'?'🕯️ ¡Shabat Shalom!':st==='fin'||x.st==='fin'?'Esta etapa ya terminó':'Esta etapa todavía está cerrada'}</h2>
 <p>${st==='shabat'||x.st==='shabat'?`Mi camino descansa en Shabat. Vuelve el sábado por la noche${HM?.shabat?`, a las ${HM.shabat}`:''}.`:st==='fin'||x.st==='fin'?'El campamento terminó y ya no se pueden contestar preguntas.':`Se abre el <b>${x.fecha?fecha(x.fecha):''}</b> ${abre(x)}. Ese día podrás ver el vídeo y contestar las preguntas.`}</p>
 <div class="screen ghostv${B?' tall':''}"><div class="vbox"><p class="soon">🎬 Vídeo cerrado</p></div></div></section>
 <p class="center"><button class="go" id="back">➜ Volver a Mi camino</button></p>`;
 document.getElementById('back').onclick=()=>homePage();top()}

/* ---------- competición de hoy (dentro de tu grupo) ---------- */
const grpName=()=>B?'los mayores':'los jóvenes';let GRP=grpName();
function liveBar(){const h=S.hoy;if(!h)return '';
 return `<div class="live"><div class="l1"><b>${h.vistos}</b><small>👀 ya vieron el vídeo</small></div><div class="l2"><b>${h.terminaron}</b><small>✅ ya terminaron las preguntas</small></div>${h.puesto?`<div class="mine"><b>${h.puesto}º</b><small>🏁 tu puesto de hoy</small></div>`:h.visto?`<div class="l3"><b>${h.visto}º</b><small>🎬 en ver el vídeo</small></div>`:''}</div>
 <p class="livecap">Hoy, entre ${GRP}</p>
 ${!h.puesto&&S.quedan>0&&h.terminaron?`<p class="hurry">⚡ ¡Date prisa! Aún quedan ${S.quedan} plazas de doble premio en el campamento.</p>`:''}`}
function holaMsg(){const h=S.hoy;if(!h)return '';const nx=h.terminaron+1;
 if(h.puesto)return `<b>🏁 ¡Eres el nº ${h.puesto}!</b><span>${h.puesto===1?'¡El primero de '+GRP+' en terminar hoy! 🏆':`Terminaste el nº ${h.puesto} de ${GRP} hoy.${h.puesto<=3?' 🏆':''}`}</span>`;
 if(h.visto)return `<b>👀 ¡Eres el nº ${h.visto} en ver el vídeo!</b><span>${h.terminaron?`Ya ${h.terminaron===1?'terminó 1':`terminaron ${h.terminaron}`}. ¡Puedes ser el nº ${nx} en terminar!`:'Nadie ha terminado todavía: ¡puedes ser el primero!'}</span>`;
 if(!h.vistos)return `<b>🚀 ¡Llegaste el primero!</b><span>Nadie de ${GRP} ha visto todavía el vídeo de hoy. ¡Abre tú el camino!</span>`;
 return `<b>🔥 ¡Ya ${h.vistos===1?'hay 1 que vio':`hay ${h.vistos} que vieron`} el vídeo!</b><span>${h.terminaron?`Y ${h.terminaron===1?'1 ya terminó':`${h.terminaron} ya terminaron`}.`:'Y nadie ha terminado todavía.'} Mira el vídeo y serás el nº ${h.vistos+1}.</span>`}
function vistoMsg(){const h=S.hoy;if(!h||!h.visto)return '';
 return `<b>🎉 ¡Eres el nº ${h.visto} de ${GRP} en ver el vídeo!</b><span>${S.quedan?`⚡ Aún quedan ${S.quedan} plazas de doble premio. ¡A por las preguntas!`:'¡Ahora, a por las preguntas!'}</span>`}
function finTable(){const h=S.hoy;if(!h||!h.lista.length)return '<p class="center pend">Todavía nadie ha terminado hoy. ¡Puedes ser el primero!</p>';
 return `<div class="finwrap"><table class="board fin"><thead><tr><th>#</th><th>Nombre</th><th>Hora</th></tr></thead><tbody>${h.lista.map(r=>`<tr class="${r.me?'me':''}"><td>${r.n}</td><td>${esc(r.name)}${r.me?' (tú)':''}${r.x2?' <span title="doble premio">⚡</span>':''}</td><td>${esc(r.h||'')}</td></tr>`).join('')}</tbody></table></div>`}
function antes(){const h=S.hoy;if(!h||!h.puesto)return '';const b=h.lista.filter(r=>r.n<h.puesto).slice(-3).map(r=>esc(r.name));
 return `<section class="card center fin1"><p class="rt">🏁 ¡Terminaste el nº ${h.puesto} de ${GRP} hoy!</p>
 <p>${h.puesto===1?'¡Nadie terminó antes que tú! 🏆':`Justo antes que tú: ${b.join(', ')}.`}</p><p class="pend">${h.vistos} ya vieron el vídeo · ${h.terminaron} ya terminaron</p></section>`}

/* ---------- 1. el vídeo ---------- */
const nMain=()=>S.questions.filter(q=>!q.bonus).length;
const okMain=()=>S.questions.filter(q=>!q.bonus&&S.done[q.id]?.ok).length;
const done=()=>S.questions.filter(q=>S.done[q.id]).length;
/* Las bonus no son obligatorias: al acabar las obligatorias el niño elige si las hace o se las salta (y puede volver a ellas desde sus boletos). */
const LSB=()=>'ganisrael-sinbonus-'+KEY+'-'+(me?.u||'').toLowerCase();
const skipB=()=>{try{return localStorage.getItem(LSB())==='1'}catch(e){return false}};
const setSkipB=v=>{try{v?localStorage.setItem(LSB(),'1'):localStorage.removeItem(LSB())}catch(e){}};
const mainLeft=()=>S.questions.find(q=>!q.bonus&&!S.done[q.id]);
const bonusLeft=()=>S.questions.find(q=>q.bonus&&!S.done[q.id]);
const next=()=>mainLeft()||(skipB()?null:bonusLeft());
const allDone=()=>S.questions.length>0&&!next();
let bonusYes=false;
const vid=()=>S.video||(VIDEO[GROUP]||{})[DAY];
const lateNote=()=>S.late?'<p class="late">⏰ Estás completando una etapa atrasada: hoy vale la <b>mitad de los boletos</b> y no hay doble premio.</p>':'';
/* Fin del vídeo. Los vídeos verticales y cortos son Shorts: en YouTube vuelven a empezar solos y nunca avisan de que han terminado. Por eso también se vigila el tiempo: llegar al final o dar la vuelta al principio cuenta como terminado. */
function watchEnd(p,fin){let last=0;const iv=setInterval(()=>{const f=p.getIframe&&p.getIframe();if(!f||!document.body.contains(f)){clearInterval(iv);return}
 let t,d;try{t=p.getCurrentTime();d=p.getDuration()}catch(_){return}
 if(d>0&&(t>=d-0.6||(last>=d-2.5&&t<last-3))){clearInterval(iv);try{p.pauseVideo()}catch(_){}fin()}last=t},300)}
/* En el iPhone, dentro de la app instalada (pantalla de inicio), YouTube se queda en negro: es un fallo de iOS. Allí el vídeo se abre en YouTube y las preguntas se abren al volver, si pasó al menos VUELTA segundos fuera. */
const VUELTA=40;
const fuera=()=>isIOS()&&standalone();
let ytReady=null;
function loadYT(){if(ytReady)return ytReady;ytReady=new Promise((res,rej)=>{if(window.YT&&YT.Player)return res();
 window.onYouTubeIframeAPIReady=()=>res();const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=rej;document.head.appendChild(s);setTimeout(rej,9000)});return ytReady}
let greet=true;
function videoPage(){view='day';drawHeader();const id=vid(),ready=!id||seen()||done()>0,first=S.total===0&&done()===0;
 const label=done()===0?'Ir a las preguntas':!allDone()?`Seguir con las preguntas (${done()} de ${S.questions.length})`:'Ver mis boletos';
 main.innerHTML=`${title()}<p class="hi">¡Hola, ${esc(S.name)}! ${first?'¡Empieza tu camino!':pick(ANIMO.hola)}</p>
 ${lateNote()}<div id="lv">${S.late?'':liveBar()}</div><section class="screen${B?' tall':''}"><div class="vbox">${!id?`<p class="soon">🎬 El vídeo del día llega pronto</p>`:fuera()?`<div class="ytout" style="background-image:url(https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg)"><button class="go big" id="ytgo">▶️ Ver el vídeo</button><p id="ytmsg">Se abre en YouTube. Cuando termines, vuelve aquí.</p></div>`:'<div id="yt"></div>'}</div></section>
 <div class="gate"><button class="go big" id="toq" ${ready?'':'disabled'}>${label} ➜</button>
 <p class="hint" id="hint">${ready?'':'🔒 Mira el vídeo hasta el final y se abrirán las preguntas.'}</p></div>
 <p class="center">${rulesBtn()}</p><p class="center"><button class="ghost" id="home">← Mi camino</button></p>`;
 const go=document.getElementById('toq');go.onclick=()=>allDone()?result():ask();
 document.getElementById('home').onclick=()=>homePage();wireRules();top();
 if(id){const unlock=()=>{if(!go.disabled)return;markSeen();go.disabled=false;go.classList.add('pop');document.getElementById('hint').textContent='¡Muy bien! Ya puedes ir a las preguntas.'};
  let ended=0;const fin=()=>{if(ended++)return;if(!seen())api({a:'visto'}).then(s=>{if(s&&s.hoy){take(s);drawHeader();const lv=document.getElementById('lv');if(lv)lv.innerHTML=liveBar();banner(vistoMsg(),true)}}).catch(()=>{});unlock()};
  if(fuera()){let t0=0;const msg=document.getElementById('ytmsg');
   document.getElementById('ytgo').onclick=()=>{t0=Date.now();window.open('https://www.youtube.com/watch?v='+encodeURIComponent(id),'_blank')};
   const back=()=>{if(!document.getElementById('ytgo')){document.removeEventListener('visibilitychange',back);return}
    if(document.hidden||!t0)return;if(Date.now()-t0>=VUELTA*1000){fin();msg.textContent='¡Muy bien! Ya puedes ir a las preguntas.'}else msg.textContent='Mira el vídeo hasta el final y luego vuelve aquí.'};
   document.addEventListener('visibilitychange',back);return}
  loadYT().then(()=>{new YT.Player('yt',{host:'https://www.youtube-nocookie.com',videoId:id,playerVars:{rel:0,playsinline:1,modestbranding:1},
   events:{onReady:e=>watchEnd(e.target,fin),onStateChange:e=>{if(e.data===0)fin()},onError:unlock}})}).catch(()=>{const y=document.getElementById('yt');
   if(y)y.outerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&playsinline=1" title="Vídeo del día ${DAY}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;unlock()})}}

/* ---------- 2. reglas y preguntas ---------- */
function rulesHtml(){const R=S?S.rules:HM.rules,n=S?nMain():R.nq,need=Math.min(R.min,n),nb=S?S.questions.filter(q=>q.bonus).length:R.nb,G=B?'mayores':'jóvenes',AB=S?S.abierta:HM.abierta;
 const rng=(a,b)=>a===b?`${a}`:`${a}–${b}`;
 return `<div class="rules">
 <div class="rbox req"><p class="rt">📘 Lectura obligatoria: <b>Fuente, Esencia y Leyes</b></p>
 <p>${n} preguntas sobre estas tres secciones.</p>
 <div class="rows"><div><small>${rng(0,need-1)} correctas</small><b>ningún boleto</b></div>${need<n?`<div><small>${rng(need,n-1)} correctas</small><b>${TK} ${bol(R.tmin)}</b></div>`:''}<div><small>${n} correctas</small><b>${TK}${TK} ${bol(R.tall)}</b></div></div></div>
 ${nb&&R.tbon?`<div class="rbox bon"><p class="rt">⭐ Bonus: <b>${B?'Viaje en el tiempo':'Historia con mensaje y Viaje en el tiempo'}</b></p><p>${B?'No es obligatoria, ¡pero vale la pena leerla!':'No son obligatorias, ¡pero vale la pena leerlas!'} ${nb} ${nb===1?'pregunta adicional':'preguntas adicionales'}. Si respondes bien ${nb===2?'a ambas':nb===1?'':'a todas'}: ${bol(R.tbon)} extra.</p></div>`:''}
 ${R.n&&R.mult>1?`<div class="rbox fast"><p class="rt">⚡ Los ${R.n} primeros: ¡doble recompensa!</p><p>Los primeros ${R.n} de todo el campamento que respondan bien las ${n} preguntas obligatorias reciben el doble de todos los boletos de ese día.</p>${S&&!S.late?`<p class="left">${S.quedan?`Hoy quedan <b>${S.quedan}</b> plazas.`:'Hoy ya se llenaron las plazas.'}</p>`:''}</div>`:''}
 ${AB&&AB.t?`<div class="rbox open"><p class="rt">✍️ Pregunta abierta: <b>${esc(AB.q)}</b></p><p>Las ${AB.n} respuestas más completas y significativas del grupo de ${G} reciben ${bol(AB.t)} extra.</p></div>`:''}
 <div class="rbox late"><p class="rt">⏰ ¿Te perdiste un día?</p><p>Puedes completarlo más tarde, hasta el final del campamento, desde Mi camino. Una etapa atrasada vale la mitad de los boletos (redondeando hacia arriba) y no entra en el doble premio.</p></div>
 <p class="fine">Solo cuenta tu primera respuesta a cada pregunta: ¡piénsalo bien antes de tocar una opción! Cada uno recibe sus propias preguntas.</p></div>`}
function ask(){const q=next();if(!q)return S.abierta&&!S.abierta.text?openQ():result();
 if(q.bonus&&!bonusYes&&!S.questions.some(x=>x.bonus&&S.done[x.id]))return bonusOffer();cur=q;const n=nMain(),i=S.questions.indexOf(q),nb=S.questions.filter(x=>x.bonus).length;
 main.innerHTML=`<div class="bar">${S.questions.map((x,k)=>`<i class="${S.done[x.id]?(S.done[x.id].ok?'ok':'no'):k===i?'on':''}${x.bonus?' b':''}"></i>`).join('')}</div>
 <div class="qhead"><span>${q.bonus?`★ Pregunta bonus${nb>1?` ${q.n-n} de ${nb}`:''}`:`Pregunta ${q.n} de ${n}`}</span><button class="rl" data-rules>📜 Reglas</button><span>${TK} hoy: ${S.today}</span></div>
 ${done()===0?'<p class="tip">💡 Solo cuenta tu primera respuesta: ¡piénsalo bien antes de tocar!</p>':''}
 <section class="card q${q.bonus?' bonus':''}">${q.bonus?`<span class="badge">★ Bonus · ${B?'Viaje en el tiempo':'Historia o Viaje en el tiempo'}</span>`:''}
 <h2 class="qt">${esc(q.q)}</h2><div class="opts" role="group">${q.o.map((o,k)=>`<button class="opt" data-i="${k}"><b>${'ABCD'[k]}</b><span>${esc(o)}</span></button>`).join('')}</div>
 <div class="fb" id="fb" aria-live="polite"></div></section><div class="next" id="nx"></div>`;
 main.querySelectorAll('.opt').forEach(b=>b.onclick=()=>choose(+b.dataset.i));wireRules();top()}

function afterQs(){return S.abierta&&!S.abierta.text?openQ():result()}
function bonusOffer(){const R=S.rules,nb=S.questions.filter(x=>x.bonus).length;
 main.innerHTML=`<div class="bar">${S.questions.map(x=>`<i class="${S.done[x.id]?(S.done[x.id].ok?'ok':'no'):''}${x.bonus?' b':''}"></i>`).join('')}</div>
 <section class="card q bonus center offer"><span class="badge">★ Bonus · ${B?'Viaje en el tiempo':'Historia o Viaje en el tiempo'}</span>
 <h2 class="qt">¡Terminaste las preguntas obligatorias! 🎉</h2>
 <p class="lead">¿Quieres ${nb===1?'una pregunta bonus':`${nb} preguntas bonus`}? No ${nb===1?'es obligatoria':'son obligatorias'}${R.tbon?`: si ${nb===1?'la respondes bien':nb===2?'respondes bien las dos':'las respondes todas bien'}, ganas ${bol(R.tbon)} extra ${TK}`:''}.</p>
 <div class="next center"><button class="go big" id="byes">⭐ ¡Sí, al bonus!</button></div></section>
 <p class="center"><button class="ghost" id="bno">Saltar el bonus</button></p>`;
 document.getElementById('byes').onclick=()=>{bonusYes=true;setSkipB(false);ask()};
 document.getElementById('bno').onclick=()=>{setSkipB(true);afterQs()};top()}

async function choose(i){const q=cur,btns=[...main.querySelectorAll('.opt')],had=S.today;btns.forEach(b=>b.disabled=true);btns[i].classList.add('sel');
 const fb=document.getElementById('fb');fb.innerHTML='<p><span class="spin"></span>Comprobando…</p>';fb.classList.add('show');
 let s;try{s=await api({a:'answer',id:q.id,choice:i})}catch(e){
  if(e.server)return oops(e,()=>openDay(dayInfo(DAY)));
  fb.innerHTML=`<p>${e.busy?'Hay muchos niños a la vez. Espera un momento y':'No hay conexión.'} Toca otra vez tu respuesta.</p>`;btns.forEach(b=>{b.disabled=false;b.classList.remove('sel')});return}
 if(s.closed){take(s);return locked(s.day,s.closed)}take(s);drawHeader();const r=s.result;
 btns.forEach((b,k)=>{b.classList.remove('sel');if(k===r.correct)b.classList.add('ok');else if(k===r.choice)b.classList.add('bad')});
 fb.className='fb show '+(r.ok?'good':'miss');if(r.ok&&!r.again)confetti(B?10:28);
 const gain=S.today-had;if(gain>0&&!r.again)setTimeout(()=>ticketWin(gain),700);
 fb.innerHTML=`<h3>${r.ok?(q.bonus?pick(ANIMO.bonusOk):pick(ANIMO.ok)):pick(ANIMO.bad)}</h3>
 ${r.again?'<p><b>Ya habías contestado esta pregunta.</b></p>':''}<p>${esc(r.e)}</p>${r.p?`<span class="pg">📖 Página ${esc(r.p)}</span>`:''}`;
 const last=!next();document.getElementById('nx').innerHTML=`<button class="go" id="nb">${last?(S.abierta&&!S.abierta.text?'Última: la pregunta abierta':'Ver mis boletos'):'Siguiente'} ➜</button>`;
 const nb=document.getElementById('nb');nb.onclick=()=>last?(S.abierta&&!S.abierta.text?openQ():result()):ask();fb.scrollIntoView({block:'nearest',behavior:'smooth'})}

function openQ(){const A=S.abierta;
 main.innerHTML=`<section class="card q"><span class="badge">✍️ Pregunta abierta</span><h2 class="qt">${esc(A.q)}</h2>
 <p class="lead">Comparte con tus propias palabras qué has aprendido del capítulo de hoy y qué enseñanza te llevas para tu vida. Las ${A.n} respuestas más completas y significativas del grupo ganan ${bol(A.t)} extra ${TK}. Solo puedes enviarla una vez.</p>
 <textarea id="ta" class="ta" maxlength="2000" rows="6" placeholder="Hoy aprendí que…"></textarea>
 <p class="err" id="te" aria-live="polite"></p><div class="next"><button class="go" id="send">Enviar</button></div></section>
 <p class="center"><button class="ghost" id="skip">Ahora no</button></p>`;
 const ta=document.getElementById('ta'),te=document.getElementById('te'),bt=document.getElementById('send');
 document.getElementById('skip').onclick=result;
 bt.onclick=async()=>{const t=ta.value.trim();if(t.length<10){te.textContent='Escribe un poco más, por favor.';ta.focus();return}
  bt.disabled=true;te.innerHTML='<span class="spin"></span>Enviando…';
  try{take(await api({a:'text',text:t}));drawHeader();result()}catch(e){bt.disabled=false;te.textContent=e.server?e.message:e.busy?BUSYMSG:'No hay conexión. Inténtalo otra vez.'}};
 top();ta.focus({preventScroll:true})}

/* ---------- 3. boletos de hoy ---------- */
function tix(n){return n?`<div class="tix">${[...Array(Math.min(n,8))].map((_,i)=>ticket(i)).join('')}${n>8?`<b>+${n-8}</b>`:''}</div>`:'<p class="notix">Hoy todavía no hay boletos… ¡mañana es otra oportunidad!</p>'}
function result(){view='day';drawHeader();const R=S.rules,n=nMain(),ok=okMain(),need=Math.min(R.min,n),base=ok===n?R.tall:ok>=need?R.tmin:0,bon=S.questions.filter(q=>q.bonus);
 const li=q=>{const d=S.done[q.id];return `<div><span class="m ${d?(d.ok?'ok':'no'):''}">${d?(d.ok?'✓':'✗'):'·'}</span><span>${q.bonus?'<b>Bonus:</b> ':''}${esc(q.q)}</span></div>`};
 main.innerHTML=`<section class="card center res"><p class="lbl">Hoy ganaste</p><p class="score"><span class="num" id="cnt">0</span><span> ${S.today===1?'boleto':'boletos'}</span></p>${tix(S.today)}
 <p class="cheer">${animoFinal()}</p>
 <div class="why"><p>📘 Obligatorias: <b>${ok} de ${n}</b> bien → ${base?bol(base):'sin boleto'}</p>
 ${bon.length&&R.tbon?`<p>⭐ Bonus: ${S.bonusOk?`todas bien → +${bol(R.tbon)}`:(bonusLeft()?'todavía sin hacer':'no todas bien esta vez')}</p>`:''}
 ${S.doble?`<p>⚡ ¡De los ${R.n} primeros! → ×${R.mult}</p>`:''}
 ${S.late?'<p>⏰ Etapa atrasada → la mitad de los boletos</p>':''}
 ${S.abierta?.premio?`<p>✍️ Respuesta abierta elegida → +${bol(S.abierta.t)}</p>`:''}</div></section>
 ${antes()}<div class="list">${S.questions.map(li).join('')}</div>
 ${S.abierta?(S.abierta.text?`<div class="card open"><small>Tu respuesta abierta</small><p>${esc(S.abierta.text)}</p>${S.abierta.premio?`<p class="win">⭐ ¡Tu respuesta fue elegida! +${bol(S.abierta.t)}</p>`:'<p class="pend">Los madrijim la leerán y elegirán las mejores.</p>'}</div>`:`<p class="center"><button class="go" id="oq">✍️ Responder la pregunta abierta</button></p>`):''}
 <p class="center"><button class="go big" id="cam">Ver mi camino ${TK} ${HM?HM.total:S.total}</button></p>
 ${S.late?'':`<h2 class="sec">La carrera de hoy</h2>${liveBar()}<p class="sub">Orden de llegada de hoy entre ${GRP} (⚡ = doble premio):</p>${finTable()}`}
 ${next()?'<p class="center"><button class="ghost" id="more">Seguir contestando</button></p>':skipB()&&bonusLeft()?'<p class="center"><button class="go" id="bback">⭐ Hacer las preguntas bonus</button></p>':''}<p class="center"><button class="ghost" id="back">Volver al vídeo</button></p>`;
 const m=document.getElementById('more');if(m)m.onclick=ask;const bb=document.getElementById('bback');if(bb)bb.onclick=()=>{bonusYes=true;setSkipB(false);ask()};const oq=document.getElementById('oq');if(oq)oq.onclick=openQ;
 document.getElementById('cam').onclick=()=>homePage();document.getElementById('back').onclick=videoPage;top();
 const fw=main.querySelector('.finwrap'),fr=fw&&fw.querySelector('tr.me');if(fr)fw.scrollTop=Math.max(0,fr.offsetTop-fw.clientHeight/2);
 countUp(document.getElementById('cnt'),S.today);if(S.today)confetti(B?24:50);
 let f=false;try{f=localStorage.getItem(LSF)==='1'}catch(e){}
 if(!f&&allDone()&&S.hoy?.puesto){try{localStorage.setItem(LSF,'1')}catch(e){}setTimeout(()=>banner(`<b>🏁 ¡Terminaste el nº ${S.hoy.puesto} de ${GRP}!</b><span>${S.doble?'⚡ ¡Y entre los más rápidos del campamento: tus boletos valen doble!':S.today?`Te llevas ${bol(S.today)} para el sorteo. ${TK}`:'¡Mañana a por los boletos!'}</span>`,true),900)}}

/* ---------- 4. Mi camino: la página de inicio del niño ---------- */
// Las frases de la carrera: quién está justo encima y quién viene detrás, cada una en su línea.
function duel(){const b=HM.board,i=b.findIndex(r=>r.me);if(i<0)return '';const L=[];
 if(HM.rank===1)L.push(`<p class="duel top"><span class="di">🏆</span><span>¡Vas <b>primero</b> en tu grupo!</span></p>`);
 else{const above=b.slice(0,i).reverse().find(r=>r.pts>HM.total);if(above){const d=above.pts-HM.total;
  L.push(`<p class="duel up"><span class="di">🎯</span><span>Te ${d===1?'falta':'faltan'} <b class="big">${bol(d)}</b> para pasar a <b>${esc(above.name)}</b> <small>(${above.rank}º)</small></span></p>`)}}
 const below=b.slice(i+1).find(r=>r.pts<HM.total);
 if(below){const d=HM.total-below.pts;L.push(d<=2?`<p class="duel down"><span class="di">⚠️</span><span>¡Cuidado! <b>${esc(below.name)}</b> está a solo <b class="big">${bol(d)}</b> de ti</span></p>`
  :`<p class="duel safe"><span class="di">🛡️</span><span>Le llevas <b class="big">${bol(d)}</b> a <b>${esc(below.name)}</b>. ¡No te duermas!</span></p>`)}
 const tie=b.filter(r=>!r.me&&r.pts===HM.total).length;
 if(tie)L.push(`<p class="duel tie"><span class="di">⚔️</span><span>Empatado con <b class="big">${tie}</b> ${tie===1?'compañero':'compañeros'}: ¡un boleto más y los dejas atrás!</span></p>`);
 return L.map(x=>{const k=x.match(/class="duel (\w+)"/)[1];return `<div class="dw ${k}">${x}</div>`}).join('')}
let allRows=false;
function ladder(){const b=HM.board,i=b.findIndex(r=>r.me);if(!b.length)return '';
 const keep=new Set(allRows?b.map((_,k)=>k):[0,1,2,i-2,i-1,i,i+1,i+2].filter(k=>k>=0&&k<b.length));let last=-1,h='';
 [...keep].sort((x,y)=>x-y).forEach(k=>{if(k>last+1)h+=`<tr class="gap"><td colspan="3">···</td></tr>`;const r=b[k];last=k;
  h+=`<tr class="${r.me?'me':''}${k<3?' podio':''}"><td>${k<3?['🥇','🥈','🥉'][r.rank-1]||r.rank+'º':r.rank+'º'}</td><td>${esc(r.name)}${r.me?' (tú)':''}</td>${B?`<td class="mv">${mvTag(r.mv)}</td>`:''}<td>${r.pts} ${TK}</td></tr>`});
 if(last<b.length-1)h+=`<tr class="gap"><td colspan="3">···</td></tr>`;
 if(B)h=h.replace(/colspan="3"/g,'colspan="4"');
 if(!B){h=h.replace(/<tr class="gap"><td colspan="3">···<\/td><\/tr>/g,'<div class="gap">···</div>').replace(/<tr class="([^"]*)"><td>(.*?)<\/td><td>(.*?)<\/td><td>(.*?)<\/td><\/tr>/g,'<div class="$1"><span><em>$2</em> $3</span><b>$4</b></div>');
  return `<div class="rope">${h}</div><p class="center"><button class="ghost" id="all">${allRows?'Ver menos':`Ver toda la cordada (${b.length})`}</button></p>`}
 return `<table class="board ladder"><tbody>${h}</tbody></table><p class="center"><button class="ghost" id="all">${allRows?'Ver menos':`Ver toda la liga (${b.length})`}</button></p>`}
const mvTag=m=>m>0?`<span class="up" aria-label="Sube ${m}">▲${m}</span>`:m<0?`<span class="dn" aria-label="Baja ${-m}">▼${-m}</span>`:m===0?'<span class="eq" aria-label="Igual">=</span>':'';
function tiles(){const D=HM.days,mx=Math.max(3,...D.map(x=>x.t||0)),me=HM.board.find(r=>r.me),hechas=D.filter(x=>x.hecho).length;
 const bars=D.map(x=>{const cl=x.hecho?'ok':x.st==='hoy'?'now':x.k?'half':'';const h=x.hecho?Math.max(10,Math.round((x.t||0)/mx*100)):x.st==='hoy'?100:8;
  return `<i class="${cl}" style="height:${h}%" title="Día ${x.d}${x.hecho?`: ${bol(x.t)}`:''}"></i>`}).join('');
 const mv=me&&me.mv?`<span class="mvx ${me.mv>0?'up':'dn'}">${me.mv>0?'▲':'▼'} ${Math.abs(me.mv)} desde ayer</span>`:me&&me.mv===0?'<span class="mvx eq">= como ayer</span>':'';
 return `<section class="tiles"><div class="tl t1"><p class="lbl">Tus boletos</p><p class="n"><span class="num">${HM.total}</span></p><div class="spark" aria-label="Boletos por día">${bars}</div><div class="sd">${D.map(x=>`<span>D${x.d}</span>`).join('')}</div></div>
 <div class="tl t2"><p class="lbl">Puesto</p><b>${HM.rank?HM.rank+'º':'–'}</b><small>${HM.rank?`de ${HM.of}`:'usuario de prueba'}</small>${mv}</div>
 <div class="tl t3"><p class="lbl">Etapas</p><b>${hechas}/7</b><span class="pbar"><i style="width:${Math.round(hechas/7*100)}%"></i></span></div></section>`}
function h2h(){const b=HM.board,i=b.findIndex(r=>r.me);if(i<0)return duel()?`<div class="duels">${duel()}</div>`:'';
 const above=b.slice(0,i).reverse().find(r=>r.pts>HM.total),below=b.slice(i+1).find(r=>r.pts<HM.total),mx=Math.max(1,...b.map(r=>r.pts));
 const short=n=>{const p=String(n).trim().split(/\s+/);return esc(p.length>1?`${p[0]} ${p[1][0]}.`:p[0])};
 const row=(r,me)=>`<div class="hb${me?' me':''}"><span>${me?'Tú':short(r.name)}</span><span class="tr"><i style="width:${Math.max(4,Math.round(r.pts/mx*100))}%"></i></span><b>${r.pts}</b></div>`;
 return `<section class="card h2h"><h3>Cara a cara</h3>${above?row(above):''}${row(b[i],true)}${below?row(below):''}<div class="duels">${duel()}</div></section>`}
function todayCard(){if(HM.shabat)return `<section class="card center tcard shab"><p class="lbl">🕯️ ¡Shabat Shalom!</p><h2 class="tname">Mi camino descansa</h2><p>Vuelve el sábado por la noche, a las ${HM.shabat}. ¡Buen Shabat!</p></section>`;
 const x=HM.days.find(d=>d.st==='hoy')||(HM.test&&DAY?dayInfo(DAY):null);
 if(!x){const nx=HM.days.find(d=>d.st==='pronto');return `<section class="card center tcard"><p class="lbl">${nx?`La etapa ${nx.d} se abre el ${fechaC(nx.fecha)} ${abre(nx)}`:'¡El campamento terminó! Gracias por recorrer el camino.'}</p></section>`}
 const lab=x.hecho?'Ver mis boletos de hoy':x.t!==null?'Seguir con las preguntas':'Empezar: ver el vídeo';
 const head=`<p class="lbl">${x.st==='hoy'?'Etapa de hoy':'Etapa de prueba'} · Día ${x.d}</p><h2 class="tname">${NAMES[x.d-1]}</h2>`;
 if(!B)return `<section class="card tcard fire" style="--c:${COLORS[x.d-1]}">${FIRE}<div>${head}<button class="go" id="today">${x.hecho?lab:x.t!==null?'¡Seguir subiendo!':'¡A caminar!'} ➜</button></div></section>`;
 return `<section class="card tcard liga"><span class="dn">${x.d}</span><div><p class="lbl">${x.st==='hoy'?'Etapa de hoy':'Etapa de prueba'}</p><h2 class="tname">${NAMES[x.d-1]}</h2><small>${x.hecho?bol(x.t||0)+' hoy':`Vídeo + ${HM.rules.nq+HM.rules.nb} preguntas`}</small></div>
 <button class="go" id="today">${x.hecho?'Ver':x.t!==null?'Seguir':'Jugar'} ➜</button></section>`}
const FIRE=`<svg class="fireic" viewBox="0 0 60 60" aria-hidden="true"><path class="fl" d="M30 6 C41 21 45 30 39 41 C43 30 35 26 30 18 C28 28 20 30 22 41 C13 32 19 19 30 6Z" fill="#FFB347" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path class="fl" d="M30 24 C34 32 34 36 31 41 C26 38 26 32 30 24Z" fill="#F6D628" stroke="${INK}" stroke-width="2"/><path d="M10 50 L50 41 M10 41 L50 50" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M10 50 L50 41 M10 41 L50 50" stroke="#6B3E1F" stroke-width="5" stroke-linecap="round"/></svg>`;
/* ---------- Mi camino como app en el móvil ---------- */
let bip=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();bip=e});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('/sw.js').catch(()=>{});
const instBtn=()=>standalone()?'':`<p class="center"><button class="rulesb inst" id="inst">📲 Instalar Mi camino en el móvil</button></p>`;
function wireInst(){const b=document.getElementById('inst');if(!b)return;b.onclick=async()=>{
 if(bip){const p=bip;bip=null;p.prompt();const r=await p.userChoice.catch(()=>null);if(r&&r.outcome==='accepted')b.closest('p').remove();return}
 const ios=isIOS(),m=document.createElement('div');m.className='modal';
 m.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="ih"><button class="x" aria-label="Cerrar">✕</button><h2 id="ih">📲 Mi camino en tu pantalla</h2>
 <ol class="steps">${ios?`<li>Abre esta página en <b>Safari</b>.</li><li>Toca <b>Compartir</b> <span aria-hidden="true">⬆️</span> (abajo o arriba).</li><li>Elige <b>«Añadir a pantalla de inicio»</b> y toca <b>Añadir</b>.</li>`
  :`<li>Abre esta página en <b>Chrome</b>.</li><li>Toca el menú <b>⋮</b> (arriba a la derecha).</li><li>Elige <b>«Instalar aplicación»</b> o <b>«Añadir a pantalla de inicio»</b>.</li>`}</ol>
 <p class="fine">Aparecerá el logo del campamento en tu pantalla. La primera vez que lo abras, entra con tu usuario y tu código.</p></div>`;
 document.body.appendChild(m);const close=()=>m.remove();m.onclick=e=>{if(e.target===m)close()};m.querySelector('.x').onclick=close;m.querySelector('.x').focus()}}
function homePage(after,quiet){view='home';if(!HM)return start();drawHeader();
 const late=HM.days.filter(x=>x.st==='atrasado'&&!x.hecho);
 main.innerHTML=`<h1 class="ttl sm">¡Hola, ${esc(HM.name)}!</h1>
 ${!B?`<section class="sign"><p class="lbl">Tus boletos para el gran sorteo</p><p class="score"><span class="num">${HM.total}</span></p>
 <div class="tags"><span class="tag a">⛰️ ${HM.rank?`${HM.rank}º de ${HM.of}`:'usuario de prueba'}</span><span class="tag b">🚩 ${HM.days.filter(x=>x.hecho).length} de 7 etapas</span></div></section>`:
 tiles()+h2h()}${!B&&duel()?`<div class="duels">${duel()}</div>`:''}
 ${todayCard()}
 ${late.length?`<p class="late">⏰ Tienes ${late.length===1?'1 etapa atrasada':`${late.length} etapas atrasadas`}: todavía puedes completarla${late.length>1?'s':''} por la mitad de boletos. Búscala en el camino de arriba (½).</p>`:''}
 <h2 class="sec">${B?'Liga de los mayores':'La cordada de los jóvenes'}</h2><div id="lad">${ladder()}</div>
 ${HM.muro&&HM.muro.length?`<h2 class="sec">📣 Premios de los madrijim</h2><div class="list xtra muro">${HM.muro.map(e=>{const who=(e.me?['¡Tú!']:[]).concat(e.names);
  return `<div><span class="m ok">+${e.n}</span><span><b>${esc(who.join(', '))}${e.mas?` y ${e.mas} más`:''}</b> · ${esc(e.m||'¡Por su esfuerzo!')}${e.f?` <small>· ${esc(String(e.f).slice(5,10).split('-').reverse().join('/'))}${e.v==='todos'?' · todo el campamento':''}</small>`:''}</span></div>`}).join('')}</div>`:''}
 ${HM.extras.length?`<h2 class="sec">Boletos del equipo</h2><div class="list xtra">${HM.extras.map(e=>`<div><span class="m ${e.n>0?'ok':'no'}">${e.n>0?'+':''}${e.n}</span><span>${esc(e.m||'Boletos de los madrijim')}${e.f?` <small>· ${esc(String(e.f).slice(5,10).split('-').reverse().join('/'))}</small>`:''}</span></div>`).join('')}</div>`:''}
 <p class="center">${rulesBtn()}</p>${instBtn()}<p class="center"><button class="ghost" id="out">No soy ${esc(HM.name)}</button></p>`;
 const tb=document.getElementById('today');if(tb)tb.onclick=()=>{const x=HM.days.find(d=>d.st==='hoy')||dayInfo(DAY);openDay(x)};
 const wa=()=>{const a=document.getElementById('all');if(a)a.onclick=()=>{allRows=!allRows;document.getElementById('lad').innerHTML=ladder();wa()}};wa();
 document.getElementById('out').onclick=logout;wireRules();wireInst();if(!quiet)top();if(after)setTimeout(after,350)}

chrome();if(me?.u&&me?.c)start();else login();
}
