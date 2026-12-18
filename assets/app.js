{
// Página de un día. Cada día tiene su propia dirección secreta (data-key); el servidor decide
// qué día es, si está abierto (06:00–24:00, hora de Madrid), qué preguntas tocan y cuántos boletos hay.
// Flujo: entrar -> vídeo -> (al terminar el vídeo) preguntas -> pregunta abierta -> boletos y "Mi camino".
const H=document.documentElement,KEY=H.dataset.key,GROUP=H.dataset.group||'jovenes',DAY=+H.dataset.day||1,B=GROUP==='mayores';
const main=document.getElementById('main'),hdr=document.getElementById('hdr'),ftr=document.getElementById('ftr');
const LS='ganisrael-user-v2',LSV='ganisrael-visto-'+KEY;
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let me=null;try{me=JSON.parse(localStorage.getItem(LS)||'null')}catch(e){}
const saveMe=v=>{me=v;try{v?localStorage.setItem(LS,JSON.stringify(v)):localStorage.removeItem(LS)}catch(e){}};
const seen=()=>{try{return localStorage.getItem(LSV)==='1'}catch(e){return false}};
const markSeen=()=>{try{localStorage.setItem(LSV,'1')}catch(e){}};
let S=null,cur=null;
const TK='🎟️',C=COLORS[DAY-1];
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
function animoPuesto(){if(!S.rank)return '';const b=S.board,i=b.findIndex(r=>r.me);if(i<0)return '';
 if(S.rank===1)return '¡Vas primero en tu grupo! 🏆';
 const above=b.slice(0,i).reverse().find(r=>r.pts>S.total);if(!above)return '';
 const d=above.pts-S.total;return `Te ${d===1?'falta 1 boleto':`faltan ${d} boletos`} para subir al puesto ${above.rank}º.`}

/* ---------- decorado ---------- */
const INK='#1E2B2A',N1='#0E1A2C',N2='#22406A',GOLD='#F6D628';
function stars(n,w,h){let s='',x=7;for(let i=0;i<n;i++){x=(x*9301+49297)%233280;const a=x/233280;x=(x*9301+49297)%233280;const b=x/233280;s+=`<circle cx="${(a*w).toFixed(0)}" cy="${(b*h).toFixed(0)}" r="${(0.6+((a*7)%1)*1.1).toFixed(1)}" fill="#fff" opacity="${(0.45+b*.5).toFixed(2)}"/>`}return s}
function pathSvg(){ // 7 estaciones del camino (una por día)
 const mine=S?.mine||{},w=340,xs=[...Array(7)].map((_,i)=>20+i*(w-40)/6);
 const ys=B?xs.map((_,i)=>30-i*2.5):xs.map((_,i)=>i%2?20:32);
 let s=`<svg class="trail" viewBox="0 0 ${w} 48" aria-hidden="true"><polyline points="${xs.map((x,i)=>x+','+ys[i]).join(' ')}" fill="none" stroke="${B?GOLD:'#C9A66B'}" stroke-width="${B?2:4}" stroke-dasharray="${B?'2 5':'0'}" stroke-linecap="round"/>`;
 xs.forEach((x,i)=>{const d=i+1,cur=d===DAY,has=mine[d]!==undefined;
  const fill=cur?(B?GOLD:C):has?(B?N2:COLORS[i]):(B?N1:'#fff');
  s+=`<circle cx="${x}" cy="${ys[i]}" r="${cur?10:7}" fill="${fill}" stroke="${B?(cur?N1:'#FFFBF2'):INK}" stroke-width="${B?1.5:2.5}"/>`;
  s+=`<text x="${x}" y="${ys[i]+(cur?4:3.5)}" text-anchor="middle" font-size="${cur?11:9}" font-weight="700" fill="${cur?(B?N1:'#fff'):has?'#fff':(B?'#FFFBF2':INK)}">${d}</text>`});
 return s+'</svg>'}
function drawHeader(){
 const chip=S?`<button class="chip" id="mytk" aria-label="Mis boletos">${TK} <b>${S.total}</b></button>`:'';
 const pill=`<span class="pill">Día ${DAY} · ${NAMES[DAY-1]}</span>`;
 if(B){hdr.innerHTML=`<svg class="night" viewBox="0 0 400 110" preserveAspectRatio="none" aria-hidden="true"><rect width="400" height="110" fill="${N1}"/>${stars(46,400,90)}<path d="M0 110 L0 92 L50 80 L95 88 L150 70 L200 84 L255 66 L310 82 L360 72 L400 80 L400 110z" fill="${N2}"/></svg>
 <div class="hrow">${pill}${chip}</div>${S?pathSvg():''}`}
 else{hdr.innerHTML=`<div class="sun"></div><svg class="cloud" viewBox="0 0 90 40" aria-hidden="true"><path d="M10 34 h70 a12 12 0 0 0 -7 -22 a17 17 0 0 0 -31 -7 a12 12 0 0 0 -19 12 a9 9 0 0 0 -13 17z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/></svg>
 <div class="hrow">${pill}${chip}</div>${S?pathSvg():''}`}
 const c=document.getElementById('mytk');if(c)c.onclick=camino}
function drawFooter(){
 if(B){ftr.innerHTML=`<svg viewBox="0 0 400 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70 L0 40 L45 28 L90 36 L140 18 L190 30 L240 12 L300 26 L350 16 L400 24 L400 70z" fill="${N2}"/><path d="M0 70 L0 52 L60 44 L120 54 L180 40 L250 50 L320 38 L400 48 L400 70z" fill="${N1}"/></svg><img class="logo" alt="Camp Gan Israel Barcelona" src="../assets/logo.png">`}
 else{const pine=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><rect x="-4" y="0" width="8" height="14" fill="#6B3E1F" stroke="${INK}" stroke-width="2.5"/><path d="M0 -62 L22 -24 L12 -24 L28 2 L-28 2 L-12 -24 L-22 -24z" fill="#3E7F7A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>`;
  ftr.innerHTML=`<svg viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true"><path d="M-5 38 C60 18 120 32 190 22 C260 12 330 30 405 16 L405 85 L-5 85z" fill="#9BD18B" stroke="${INK}" stroke-width="2"/><path d="M-5 56 C80 40 150 54 220 46 C290 38 340 50 405 42 L405 85 L-5 85z" fill="#7FC06F" stroke="${INK}" stroke-width="2"/><path d="M186 85 C192 66 196 56 202 44 C208 56 212 66 218 85z" fill="#F7E9D3" stroke="${INK}" stroke-width="2"/>${pine(330,40,.42)}${pine(356,48,.3)}<g transform="translate(270 60)"><path d="M0 0 L18 -24 L36 0z" fill="#F6D628" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M18 -24 L13 0 L23 0z" fill="#6B3E1F" stroke="${INK}" stroke-width="1.6"/></g></svg><img class="logo" alt="Camp Gan Israel Barcelona" src="../assets/logo.png">`}}
function chrome(){document.body.classList.add(B?'t-old':'t-young');document.body.style.setProperty('--c',C);drawHeader();drawFooter()}

/* ---------- servidor ---------- */
async function api(body){
 const r=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...body,u:me.u,c:me.c,k:KEY})});
 const j=await r.json();if(j.error){const e=new Error(j.error);e.server=true;throw e}return j}
function oops(e,retry){
 if(e.server&&/incorrecto/.test(e.message)){const u=me?.u;saveMe(null);S=null;drawHeader();return login(e.message,u)}
 main.innerHTML=`<section class="card center"><p>${e.server?esc(e.message):'No hay conexión. Comprueba internet e inténtalo otra vez.'}</p>
 ${e.server?'':'<button class="go" id="re">Intentar otra vez</button><br>'}<button class="ghost" id="out">Entrar con otro usuario</button></section>`;
 const re=document.getElementById('re');if(re)re.onclick=retry;document.getElementById('out').onclick=logout}
function logout(){saveMe(null);S=null;drawHeader();login()}
const title=()=>`<h1 class="ttl">${NAMES[DAY-1]}</h1>${SUBS[DAY]?`<p class="sub">${SUBS[DAY]}</p>`:''}`;

/* ---------- entrar ---------- */
function login(err,lastU){
 main.innerHTML=`${title()}<form class="card login" id="lf" autocomplete="on"><h2>¡Hola! Entra a tu camino</h2><p class="lead">Usa el usuario y el código que te dieron los madrijim.</p>
 <label for="u">Usuario</label><input id="u" name="username" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="40" value="${esc(lastU||me?.u||'')}">
 <label for="c">Código</label><input id="c" name="password" type="password" autocomplete="current-password" inputmode="numeric" maxlength="20">
 <p class="err" id="le" aria-live="polite">${esc(err||'')}</p><button class="go" type="submit">Entrar</button></form>`;
 const f=document.getElementById('lf');f.onsubmit=e=>{e.preventDefault();const u=f.u.value.trim(),c=f.c.value.trim();
  if(!u||!c){document.getElementById('le').textContent='Escribe tu usuario y tu código.';return}
  saveMe({u,c});open()};
 (lastU||me?.u?f.c:f.u).focus({preventScroll:true})}

async function open(){wait('Cargando…');
 try{const s=await api({a:'open'});saveMe({...me,name:s.name});if(s.closed)return closed(s);S=s;drawHeader();videoPage()}catch(e){oops(e,open)}}

function fecha(f){const d=new Date(f+'T12:00:00');return d.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'})}
function closed(s){
 main.innerHTML=`${title()}<section class="card center"><h2>¡Hola, ${esc(s.name)}!</h2>
 <p>${s.closed==='pronto'?`Este día se abre el <b>${fecha(s.fecha)}</b> a las 6:00 de la mañana. ¡Vuelve entonces!`:'Este día ya terminó. ¡Nos vemos en el código QR del próximo día!'}</p>
 <button class="ghost" id="out">No soy ${esc(s.name)}</button></section>`;
 document.getElementById('out').onclick=logout;top()}

/* ---------- competición de hoy (todo el campamento) ---------- */
const GN={jovenes:'Jóvenes',mayores:'Mayores'};
function liveBar(){const h=S.hoy;if(!h)return '';
 return `<div class="live"><div><b>${h.vistos}</b><small>👀 ya vieron el vídeo</small></div><div><b>${h.terminaron}</b><small>✅ ya terminaron las preguntas</small></div>${h.puesto?`<div class="mine"><b>${h.puesto}º</b><small>🏁 tu puesto de hoy</small></div>`:''}</div>
 ${!h.puesto&&S.quedan>0&&h.terminaron?`<p class="hurry">⚡ ¡Date prisa! Aún quedan ${S.quedan} plazas de doble premio.</p>`:''}`}
function finTable(){const h=S.hoy;if(!h||!h.lista.length)return '<p class="center pend">Todavía nadie ha terminado hoy. ¡Puedes ser el primero!</p>';
 return `<div class="finwrap"><table class="board fin"><thead><tr><th>#</th><th>Nombre</th><th>Hora</th></tr></thead><tbody>${h.lista.map(r=>`<tr class="${r.me?'me':''}"><td>${r.n}</td><td>${esc(r.name)}${r.me?' (tú)':''} <span class="gtag">${GN[r.g]||''}</span>${r.x2?' <span title="doble premio">⚡</span>':''}</td><td>${esc(r.h||'')}</td></tr>`).join('')}</tbody></table></div>`}
function antes(){const h=S.hoy;if(!h||!h.puesto)return '';const b=h.lista.filter(r=>r.n<h.puesto).slice(-3).map(r=>esc(r.name));
 return `<section class="card center fin1"><p class="rt">🏁 ¡Terminaste el nº ${h.puesto} de todo el campamento hoy!</p>
 <p>${h.puesto===1?'¡Nadie terminó antes que tú! 🏆':`Justo antes que tú: ${b.join(', ')}.`}</p><p class="pend">${h.vistos} ya vieron el vídeo · ${h.terminaron} ya terminaron</p></section>`}

/* ---------- 1. el vídeo ---------- */
const nMain=()=>S.questions.filter(q=>!q.bonus).length;
const okMain=()=>S.questions.filter(q=>!q.bonus&&S.done[q.id]?.ok).length;
const done=()=>S.questions.filter(q=>S.done[q.id]).length;
const next=()=>S.questions.find(q=>!S.done[q.id]);
const allDone=()=>S.questions.length>0&&done()>=S.questions.length;
const vid=()=>(VIDEO[GROUP]||{})[DAY];
let ytReady=null;
function loadYT(){if(ytReady)return ytReady;ytReady=new Promise((res,rej)=>{if(window.YT&&YT.Player)return res();
 window.onYouTubeIframeAPIReady=()=>res();const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=rej;document.head.appendChild(s);setTimeout(rej,9000)});return ytReady}
function videoPage(){const id=vid(),ready=!id||seen()||done()>0,first=S.total===0&&done()===0;
 const label=done()===0?'Ir a las preguntas':!allDone()?`Seguir con las preguntas (${done()} de ${S.questions.length})`:'Ver mis boletos';
 main.innerHTML=`${title()}<p class="hi">¡Hola, ${esc(S.name)}! ${first?'¡Empieza tu camino!':pick(ANIMO.hola)}</p>
 ${liveBar()}<section class="screen${B?' tall':''}"><div class="vbox">${id?'<div id="yt"></div>':`<p class="soon">🎬 El vídeo del día llega pronto</p>`}</div></section>
 <div class="gate"><button class="go big" id="toq" ${ready?'':'disabled'}>${label} ➜</button>
 <p class="hint" id="hint">${ready?'':'🔒 Mira el vídeo hasta el final y se abrirán las preguntas.'}</p></div>
 <p class="center"><button class="ghost" id="out">No soy ${esc(S.name)}</button></p>`;
 const go=document.getElementById('toq');go.onclick=()=>allDone()?result():intro();
 document.getElementById('out').onclick=logout;top();
 if(id){const unlock=()=>{if(!go.disabled)return;markSeen();go.disabled=false;go.classList.add('pop');document.getElementById('hint').textContent='¡Muy bien! Ya puedes ir a las preguntas.'};
  loadYT().then(()=>{new YT.Player('yt',{host:'https://www.youtube-nocookie.com',videoId:id,playerVars:{rel:0,playsinline:1,modestbranding:1},
   events:{onStateChange:e=>{if(e.data===0){if(!seen())api({a:'visto'}).catch(()=>{});unlock()}},onError:unlock}})}).catch(()=>{const y=document.getElementById('yt');
   if(y)y.outerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&playsinline=1" title="Vídeo del día ${DAY}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;unlock()})}}

/* ---------- 2. reglas y preguntas ---------- */
function rulesHtml(){const R=S.rules,n=nMain(),need=Math.min(R.min,n),nb=S.questions.filter(q=>q.bonus).length,G=B?'mayores':'jóvenes';
 const rng=(a,b)=>a===b?`${a}`:`${a}–${b}`;
 return `<div class="rules">
 <div class="rbox req"><p class="rt">📘 Lectura obligatoria: <b>Fuente, Esencia y Leyes</b></p>
 <p>${n} preguntas sobre estas tres secciones.</p>
 <div class="rows"><div><small>${rng(0,need-1)} correctas</small><b>ningún boleto</b></div>${need<n?`<div><small>${rng(need,n-1)} correctas</small><b>${TK} ${bol(R.tmin)}</b></div>`:''}<div><small>${n} correctas</small><b>${TK}${TK} ${bol(R.tall)}</b></div></div></div>
 ${nb&&R.tbon?`<div class="rbox bon"><p class="rt">⭐ Bonus: <b>${B?'Viaje en el tiempo':'Historia con mensaje y Viaje en el tiempo'}</b></p><p>${B?'No es obligatoria, ¡pero vale la pena leerla!':'No son obligatorias, ¡pero vale la pena leerlas!'} ${nb} ${nb===1?'pregunta adicional':'preguntas adicionales'}. Si respondes bien ${nb===2?'a ambas':nb===1?'':'a todas'}: ${bol(R.tbon)} extra.</p></div>`:''}
 ${R.n&&R.mult>1?`<div class="rbox fast"><p class="rt">⚡ Los ${R.n} primeros: ¡doble recompensa!</p><p>Los primeros ${R.n} de todo el campamento que respondan bien las ${n} preguntas obligatorias reciben el doble de todos los boletos de ese día.</p><p class="left">${S.quedan?`Hoy quedan <b>${S.quedan}</b> plazas.`:'Hoy ya se llenaron las plazas.'}</p></div>`:''}
 ${S.abierta&&S.abierta.t?`<div class="rbox open"><p class="rt">✍️ Pregunta abierta: <b>${esc(S.abierta.q)}</b></p><p>Las ${S.abierta.n} respuestas más completas y significativas del grupo de ${G} reciben ${bol(S.abierta.t)} extra.</p></div>`:''}
 <p class="fine">Solo cuenta tu primera respuesta a cada pregunta: ¡piénsalo bien antes de tocar una opción! Cada uno recibe sus propias preguntas.</p></div>`}
function intro(){if(done()>0)return ask();
 main.innerHTML=`<h1 class="ttl sm">¿Cómo se ganan boletos?</h1>${rulesHtml()}<p class="center"><button class="go big" id="start">¡Empezar! ➜</button></p><p class="center"><button class="ghost" id="back">Volver al vídeo</button></p>`;
 document.getElementById('start').onclick=ask;document.getElementById('back').onclick=videoPage;top()}

function ask(){const q=next();if(!q)return S.abierta&&!S.abierta.text?openQ():result();cur=q;const n=nMain(),i=S.questions.indexOf(q),nb=S.questions.filter(x=>x.bonus).length;
 main.innerHTML=`<div class="bar">${S.questions.map((x,k)=>`<i class="${S.done[x.id]?(S.done[x.id].ok?'ok':'no'):k===i?'on':''}${x.bonus?' b':''}"></i>`).join('')}</div>
 <div class="qhead"><span>${q.bonus?`★ Pregunta bonus${nb>1?` ${q.n-n} de ${nb}`:''}`:`Pregunta ${q.n} de ${n}`}</span><span>${TK} hoy: ${S.today}</span></div>
 <section class="card q${q.bonus?' bonus':''}">${q.bonus?`<span class="badge">★ Bonus · ${B?'Viaje en el tiempo':'Historia o Viaje en el tiempo'}</span>`:''}
 <h2 class="qt">${esc(q.q)}</h2><div class="opts" role="group">${q.o.map((o,k)=>`<button class="opt" data-i="${k}"><b>${'ABCD'[k]}</b><span>${esc(o)}</span></button>`).join('')}</div>
 <div class="fb" id="fb" aria-live="polite"></div></section><div class="next" id="nx"></div>`;
 main.querySelectorAll('.opt').forEach(b=>b.onclick=()=>choose(+b.dataset.i));top()}

async function choose(i){const q=cur,btns=[...main.querySelectorAll('.opt')];btns.forEach(b=>b.disabled=true);btns[i].classList.add('sel');
 const fb=document.getElementById('fb');fb.innerHTML='<p><span class="spin"></span>Comprobando…</p>';fb.classList.add('show');
 let s;try{s=await api({a:'answer',id:q.id,choice:i})}catch(e){
  if(e.server)return oops(e,open);
  fb.innerHTML='<p>No hay conexión. Toca otra vez tu respuesta.</p>';btns.forEach(b=>{b.disabled=false;b.classList.remove('sel')});return}
 if(s.closed)return closed(s);S=s;drawHeader();const r=s.result;
 btns.forEach((b,k)=>{b.classList.remove('sel');if(k===r.correct)b.classList.add('ok');else if(k===r.choice)b.classList.add('bad')});
 fb.className='fb show '+(r.ok?'good':'miss');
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
  try{S=await api({a:'text',text:t});drawHeader();result()}catch(e){bt.disabled=false;te.textContent=e.server?e.message:'No hay conexión. Inténtalo otra vez.'}};
 top();ta.focus({preventScroll:true})}

/* ---------- 3. boletos de hoy ---------- */
function tix(n){return n?`<div class="tix">${[...Array(Math.min(n,12))].map((_,i)=>`<span style="--i:${i}">${TK}</span>`).join('')}${n>12?`<b>+${n-12}</b>`:''}</div>`:''}
function result(){const R=S.rules,n=nMain(),ok=okMain(),need=Math.min(R.min,n),base=ok===n?R.tall:ok>=need?R.tmin:0,bon=S.questions.filter(q=>q.bonus);
 const li=q=>{const d=S.done[q.id];return `<div><span class="m ${d?(d.ok?'ok':'no'):''}">${d?(d.ok?'✓':'✗'):'·'}</span><span>${q.bonus?'<b>Bonus:</b> ':''}${esc(q.q)}</span></div>`};
 main.innerHTML=`<section class="card center res"><p class="lbl">Hoy ganaste</p><p class="score">${S.today}<span> ${S.today===1?'boleto':'boletos'}</span></p>${tix(S.today)}
 <p class="cheer">${animoFinal()}</p>
 <div class="why"><p>📘 Obligatorias: <b>${ok} de ${n}</b> bien → ${base?bol(base):'sin boleto'}</p>
 ${bon.length&&R.tbon?`<p>⭐ Bonus: ${S.bonusOk?`todas bien → +${bol(R.tbon)}`:'no todas bien esta vez'}</p>`:''}
 ${S.doble?`<p>⚡ ¡De los ${R.n} primeros! → ×${R.mult}</p>`:''}
 ${S.abierta?.premio?`<p>✍️ Respuesta abierta elegida → +${bol(S.abierta.t)}</p>`:''}</div></section>
 ${antes()}<div class="list">${S.questions.map(li).join('')}</div>
 ${S.abierta?(S.abierta.text?`<div class="card open"><small>Tu respuesta abierta</small><p>${esc(S.abierta.text)}</p>${S.abierta.premio?`<p class="win">⭐ ¡Tu respuesta fue elegida! +${bol(S.abierta.t)}</p>`:'<p class="pend">Los madrijim la leerán y elegirán las mejores.</p>'}</div>`:`<p class="center"><button class="go" id="oq">✍️ Responder la pregunta abierta</button></p>`):''}
 <p class="center"><button class="go big" id="cam">Ver mi camino ${TK} ${S.total}</button></p>
 ${next()?'<p class="center"><button class="ghost" id="more">Seguir contestando</button></p>':''}<p class="center"><button class="ghost" id="back">Volver al vídeo</button></p>`;
 const m=document.getElementById('more');if(m)m.onclick=ask;const oq=document.getElementById('oq');if(oq)oq.onclick=openQ;
 document.getElementById('cam').onclick=camino;document.getElementById('back').onclick=videoPage;top()}

/* ---------- 4. mi camino: boletos por día, total y tabla ---------- */
function camino(){const mine=S.mine||{};
 const st=NAMES.map((nm,i)=>{const d=i+1,t=mine[d],cur=d===DAY;return `<li class="${cur?'cur':''}${t!==undefined?' done':''}" style="--dc:${COLORS[i]}"><span class="dot">${d}</span><span class="nm">${nm}</span><span class="t">${t!==undefined?`${TK} ${t}`:cur?'hoy':d<DAY?'—':''}</span></li>`}).join('');
 const rows=S.board.map(r=>`<tr class="${r.me?'me':''}"><td>${r.rank}</td><td>${esc(r.name)}${r.me?' (tú)':''}</td><td>${r.pts}</td></tr>`).join('');
 main.innerHTML=`<h1 class="ttl sm">Mi camino</h1>
 <section class="card center tot"><p class="lbl">Tus boletos para el gran sorteo</p><p class="score">${S.total}<span> ${TK}</span></p>
 <p class="cheer">${animoPuesto()||'¡Cada día es una nueva oportunidad de sumar boletos!'}</p>
 <div class="stats"><div><small>Tu puesto</small><b>${S.rank?S.rank+'º':'–'}</b><small>${S.rank?`de ${S.of}`:'usuario de prueba'}</small></div><div><small>Hoy</small><b>${S.today}</b><small>${S.today===1?'boleto':'boletos'}</small></div></div></section>
 <h2 class="sec">Hoy en el campamento</h2>${liveBar()}<p class="sub">Orden de llegada de hoy, los dos grupos (⚡ = doble premio):</p>${finTable()}
 ${rows?`<h2 class="sec">Boletos de tu grupo</h2><table class="board"><thead><tr><th>#</th><th>Nombre</th><th>${TK}</th></tr></thead><tbody>${rows}</tbody></table>`:''}
 <h2 class="sec">Las 7 etapas</h2><ol class="road">${st}</ol>
 <p class="center"><button class="go" id="back">Volver</button></p>`;
 document.getElementById('back').onclick=()=>allDone()?result():videoPage();top();
 const fw=main.querySelector('.finwrap'),fr=fw&&fw.querySelector('tr.me');if(fr)fw.scrollTop=Math.max(0,fr.offsetTop-fw.clientHeight/2)}

chrome();if(!KEY){main.innerHTML='<p class="lead">Escanea el código QR de tu cuaderno.</p>'}else if(me?.u&&me?.c)open();else login();
}
