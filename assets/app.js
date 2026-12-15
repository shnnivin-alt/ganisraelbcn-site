{
// Página de un día. Cada día tiene su propia dirección secreta (data-key); el servidor decide
// qué día es, si está abierto (06:00–24:00, hora de Madrid), qué preguntas tocan y cuántos puntos hay.
const H=document.documentElement,KEY=H.dataset.key,GROUP=H.dataset.group||'jovenes',DAY=+H.dataset.day||1,B=GROUP==='mayores';
const main=document.getElementById('main'),pill=document.getElementById('pill'),page=document.getElementById('page');
const LS='ganisrael-user-v2';
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let me=null;try{me=JSON.parse(localStorage.getItem(LS)||'null')}catch(e){}
const saveMe=v=>{me=v;try{v?localStorage.setItem(LS,JSON.stringify(v)):localStorage.removeItem(LS)}catch(e){}};
let S=null,cur=null;

function theme(){const c=COLORS[DAY-1];pill.textContent=`Día ${DAY} · ${NAMES[DAY-1]}`;page.style.setProperty('--c',c);
 page.style.setProperty('--c2',`light-dark(color-mix(in srgb,${c} 12%,#fff),color-mix(in srgb,${c} 28%,#14202C))`)}
const top=()=>window.scrollTo({top:0});
const wait=t=>{main.innerHTML=`<p class="lead wait"><span class="spin"></span>${t}</p>`};

async function api(body){
 const r=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...body,u:me.u,c:me.c,k:KEY})});
 const j=await r.json();if(j.error){const e=new Error(j.error);e.server=true;throw e}return j}
function oops(e,retry){
 if(e.server&&/incorrecto/.test(e.message)){const u=me?.u;saveMe(null);return login(e.message,u)}
 main.innerHTML=`<section class="cover"><p class="lead" style="margin-top:30px">${e.server?esc(e.message):'No hay conexión. Comprueba internet e inténtalo otra vez.'}</p>
 ${e.server?'':'<button class="go" id="re">Intentar otra vez</button><br>'}<button class="ghost" id="out">Entrar con otro usuario</button></section>`;
 const re=document.getElementById('re');if(re)re.onclick=retry;document.getElementById('out').onclick=()=>{saveMe(null);login()}}

function head(){const k=ART_BY_DAY[DAY];return `${!B&&k&&ART[k]?`<div class="medal">${ART[k]}</div>`:''}<h1>${NAMES[DAY-1]}</h1>${SUBS[DAY]?`<p class="sub">${SUBS[DAY]}</p>`:''}`}

function login(err,lastU){
 main.innerHTML=`<section class="cover">${head()}
 <form class="name" id="lf" autocomplete="on"><p class="lead" style="margin:0 0 8px">Entra con el usuario y el código que te dio tu madrij.</p>
 <label for="u">Usuario</label><input id="u" name="username" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="40" value="${esc(lastU||me?.u||'')}">
 <label for="c">Código</label><input id="c" name="password" type="password" autocomplete="current-password" inputmode="numeric" maxlength="20">
 <p class="err" id="le" aria-live="polite">${esc(err||'')}</p><button class="go" type="submit">Entrar</button></form></section>`;
 const f=document.getElementById('lf');f.onsubmit=async e=>{e.preventDefault();const u=f.u.value.trim(),c=f.c.value.trim();
  if(!u||!c){document.getElementById('le').textContent='Escribe tu usuario y tu código.';return}
  saveMe({u,c});open()};
 (lastU||me?.u?f.c:f.u).focus({preventScroll:true})}

async function open(){wait('Cargando…');
 try{const s=await api({a:'open'});saveMe({...me,name:s.name});if(s.closed)return closed(s);S=s;cover()}catch(e){oops(e,open)}}

function fecha(f){const d=new Date(f+'T12:00:00');return d.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'})}
function closed(s){
 main.innerHTML=`<section class="cover">${head()}<p class="hi">¡Hola, ${esc(s.name)}!</p>
 <p class="lead">${s.closed==='pronto'?`Este día se abre el <b>${fecha(s.fecha)}</b> a las 6:00 de la mañana. ¡Vuelve entonces!`:'Este día ya terminó. ¡Nos vemos en el código QR del próximo día!'}</p>
 <button class="ghost" id="out">No soy ${esc(s.name)}</button></section>`;
 document.getElementById('out').onclick=()=>{saveMe(null);login()};top()}

function video(){const id=(VIDEO[GROUP]||{})[DAY];
 if(!id)return `<div class="vid soon-v${B?' tall':''}"><p class="bric">🎬 El vídeo del día llega pronto</p></div>`;
 return `<div class="vid${B?' tall':''}"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&playsinline=1" title="Vídeo del día ${DAY}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>`}
const done=()=>S.questions.filter(q=>S.done[q.id]).length;
const next=()=>S.questions.find(q=>!S.done[q.id]);
const nMain=()=>S.questions.filter(q=>!q.bonus).length,hasBonus=()=>S.questions.some(q=>q.bonus);

const TK='🎟️';
const bol=n=>`${n} ${n===1?'boleto':'boletos'}`;
function rulesHtml(){const R=S.rules,n=nMain(),need=Math.min(R.min,n),nb=S.questions.filter(q=>q.bonus).length,G=B?'mayores':'jóvenes';
 const rng=(a,b)=>a===b?`${a}`:`${a}–${b}`;
 return `<div class="rules"><h3 class="bric">¿Cómo se ganan boletos? ${TK}</h3>
 <p class="rt">📘 Lectura obligatoria: <b>Fuente, Esencia y Leyes</b></p>
 <p>${n} preguntas sobre estas tres secciones.</p>
 <ul><li>${rng(0,need-1)} correctas: ningún boleto</li>${need<n?`<li>${rng(need,n-1)} correctas: ${bol(R.tmin)}</li>`:''}<li>${n} correctas: ${bol(R.tall)}</li></ul>
 ${nb&&R.tbon?`<p class="rt">⭐ Bonus: <b>${B?'Viaje en el tiempo':'Historia con mensaje y Viaje en el tiempo'}</b></p><p>${B?'No es obligatoria, ¡pero vale la pena leerla!':'No son obligatorias, ¡pero vale la pena leerlas!'} ${nb} ${nb===1?'pregunta adicional':'preguntas adicionales'}. Si respondes bien ${nb===2?'a ambas':nb===1?'':'a todas'}: ${bol(R.tbon)} extra.</p>`:''}
 ${R.n&&R.mult>1?`<p class="hot">⚡ <b>Los ${R.n} primeros: ¡doble recompensa!</b><br>Los primeros ${R.n} de todo el campamento que respondan bien las ${n} preguntas obligatorias reciben el doble de todos los boletos de ese día.<br>${S.quedan?`Hoy quedan <b>${S.quedan}</b> plazas.`:'Hoy ya se llenaron las plazas.'}</p>`:''}
 ${S.abierta&&S.abierta.t?`<p class="rt">✍️ Pregunta abierta: <b>${esc(S.abierta.q)}</b></p><p>Las ${S.abierta.n} respuestas más completas y significativas del grupo de ${G} reciben ${bol(S.abierta.t)} extra.</p>`:''}
 <p class="fine">Solo cuenta tu primera respuesta a cada pregunta: ¡piénsalo bien antes de tocar una opción! Cada uno recibe sus propias preguntas.</p></div>`}

function cover(){const n=S.questions.length,d=done();
 main.innerHTML=`<section class="cover">${head()}<p class="hi">¡Hola, ${esc(S.name)}!</p>
 ${video()}
 <h2 class="bric qt">Preguntas del día</h2>
 ${n?`<p class="lead">¿Leíste bien el capítulo? ¡Demuéstralo!</p>
 ${rulesHtml()}
 ${d?`<p class="lead">Hoy llevas <b>${bol(S.today)}</b> ${TK}</p>`:''}
 <button class="go" id="start">${d===0?'¡Empezar!':d<n?`Seguir (${d} de ${n})`:'Ver mis boletos'}</button>`
 :`<p class="lead">Las preguntas del día aparecerán aquí pronto.</p>`}
 <br><button class="ghost" id="out">No soy ${esc(S.name)}</button></section>`;
 const st=document.getElementById('start');if(st)st.onclick=()=>next()?ask():result();
 document.getElementById('out').onclick=()=>{saveMe(null);login()};top()}

function ask(){const q=next();if(!q)return result();cur=q;const n=nMain(),i=S.questions.indexOf(q),nb=S.questions.filter(x=>x.bonus).length;
 main.innerHTML=`<div class="bar">${S.questions.map((x,k)=>`<i class="${S.done[x.id]||k===i?(x.bonus?'bo':'on'):''}"></i>`).join('')}</div>
 <div class="qhead"><span>${q.bonus?`Pregunta bonus${nb>1?` ${q.n-n} de ${nb}`:''}`:`Pregunta ${q.n} de ${n}`}</span><span>${NAMES[DAY-1]}</span></div>
 <section class="box${q.bonus?' bonus':''}">${q.bonus?`<span class="badge">★ Bonus</span>`:''}
 <h2 class="q">${esc(q.q)}</h2><div class="opts" role="group">${q.o.map((o,k)=>`<button class="opt" data-i="${k}"><b>${'ABCD'[k]}</b><span>${esc(o)}</span></button>`).join('')}</div>
 <div class="fb" id="fb" aria-live="polite"></div></section><div class="next" id="nx"></div>`;
 main.querySelectorAll('.opt').forEach(b=>b.onclick=()=>pick(+b.dataset.i));top()}

async function pick(i){const q=cur,btns=[...main.querySelectorAll('.opt')];btns.forEach(b=>b.disabled=true);btns[i].classList.add('sel');
 const fb=document.getElementById('fb');fb.innerHTML='<p><span class="spin"></span>Comprobando…</p>';fb.classList.add('show');
 let s;try{s=await api({a:'answer',id:q.id,choice:i})}catch(e){
  if(e.server)return oops(e,open);
  fb.innerHTML='<p>No hay conexión. Toca otra vez tu respuesta.</p>';btns.forEach(b=>{b.disabled=false;b.classList.remove('sel')});return}
 if(s.closed)return closed(s);S=s;const r=s.result;
 btns.forEach((b,k)=>{b.classList.remove('sel');if(k===r.correct)b.classList.add('ok');else if(k===r.choice)b.classList.add('bad')});
 fb.innerHTML=`<h3 class="bric" style="color:${r.ok?'var(--ok)':'var(--bad)'}">${r.ok?(q.bonus?'¡Bonus correcto!':'¡Correcto!'):'¡Casi!'}</h3>
 ${r.again?'<p><b>Ya habías contestado esta pregunta.</b></p>':''}<p>${esc(r.e)}</p>${r.p?`<span class="pg">Lo encontrarás en la página ${esc(r.p)}</span>`:''}`;
 const last=!next();document.getElementById('nx').innerHTML=`<button class="go" id="nb">${last?'Ver mis boletos':'Siguiente'}</button>`;
 const nb=document.getElementById('nb');nb.onclick=()=>last?(S.abierta&&!S.abierta.text?openQ():result()):ask();fb.scrollIntoView({block:'nearest',behavior:'smooth'})}

function openQ(){const A=S.abierta;
 main.innerHTML=`<section class="box"><span class="badge">✍️ Pregunta abierta</span><h2 class="q">${esc(A.q)}</h2>
 <p class="lead" style="margin:0 0 12px;text-align:start">Comparte con tus propias palabras qué has aprendido del capítulo de hoy y qué enseñanza te llevas para tu vida. Las ${A.n} respuestas más completas y significativas del grupo ganan ${bol(A.t)} extra ${TK}. Solo puedes enviarla una vez.</p>
 <textarea id="ta" class="ta" maxlength="2000" rows="6" placeholder="Hoy aprendí que…"></textarea>
 <p class="err" id="te" aria-live="polite"></p><div class="next"><button class="go" id="send">Enviar</button></div></section>
 <p style="text-align:center"><button class="ghost" id="skip">Ahora no</button></p>`;
 const ta=document.getElementById('ta'),te=document.getElementById('te'),bt=document.getElementById('send');
 document.getElementById('skip').onclick=result;
 bt.onclick=async()=>{const t=ta.value.trim();if(t.length<10){te.textContent='Escribe un poco más, por favor.';ta.focus();return}
  bt.disabled=true;te.innerHTML='<span class="spin"></span>Enviando…';
  try{S=await api({a:'text',text:t});result()}catch(e){bt.disabled=false;te.textContent=e.server?e.message:'No hay conexión. Inténtalo otra vez.'}};
 top();ta.focus({preventScroll:true})}

function result(){const R=S.rules,main_=S.questions.filter(q=>!q.bonus),bon=S.questions.filter(q=>q.bonus);
 const ok=main_.filter(q=>S.done[q.id]?.ok).length,n=main_.length,need=Math.min(R.min,n),base=ok===n?R.tall:ok>=need?R.tmin:0;
 const rows=S.board.map(r=>`<tr class="${r.me?'me':''}"><td>${r.rank}</td><td>${esc(r.name)}${r.me?' (tú)':''}</td><td>${r.pts}</td></tr>`).join('');
 const li=q=>{const d=S.done[q.id];return `<div><span class="m" style="background:${d?(d.ok?'var(--ok)':'var(--bad)'):'var(--line)'}">${d?(d.ok?'✓':'✗'):'·'}</span><span>${q.bonus?'<b>Bonus:</b> ':''}${esc(q.q)}</span></div>`};
 main.innerHTML=`<section class="res"><div class="qhead" style="justify-content:center"><span>${NAMES[DAY-1]} · Tus boletos</span></div>
 <p class="lbl">Hoy ganaste</p><p class="score">${S.today}<span class="u"> ${S.today===1?'boleto':'boletos'} ${TK}</span></p>
 <div class="why"><p>Preguntas del capítulo: <b>${ok} de ${n}</b> bien → ${base?bol(base):`necesitas ${need} para ganar un boleto`}</p>
 ${bon.length&&R.tbon?`<p>Bonus: ${S.bonusOk?`todas bien → +${bol(R.tbon)}`:'no todas bien esta vez'}</p>`:''}
 ${S.doble?`<p class="hot">⚡ ¡Estás entre los ${R.n} primeros del campamento! Tus boletos de hoy valen <b>el doble</b>.</p>`:''}</div>
 <div class="list">${S.questions.map(li).join('')}</div>
 ${S.abierta?(S.abierta.text?`<div class="open"><small>Tu respuesta abierta</small><p>${esc(S.abierta.text)}</p>${S.abierta.premio?`<p class="hot">⭐ ¡Tu respuesta fue elegida! +${bol(S.abierta.t)}</p>`:''}</div>`:`<button class="go" id="oq">✍️ Responder la pregunta abierta</button><br><br>`):''}
 <div class="stats"><div><small>Boletos del campamento</small><b>${S.total}</b><small>en total</small></div>
 <div><small>Tu puesto</small><b>${S.rank?S.rank+'º':'–'}</b><small>${S.rank?`de ${S.of}`:'usuario de prueba'}</small></div></div>
 ${rows?`<h2 class="bric qt">Tabla del grupo</h2><table class="board"><thead><tr><th>#</th><th>Nombre</th><th>${TK}</th></tr></thead><tbody>${rows}</tbody></table>`:''}
 ${next()?'<button class="go" id="more">Seguir contestando</button><br>':''}<button class="ghost" id="back">Volver al vídeo</button></section>`;
 const m=document.getElementById('more');if(m)m.onclick=ask;const oq=document.getElementById('oq');if(oq)oq.onclick=openQ;document.getElementById('back').onclick=cover;top();
 const mine=main.querySelector('tr.me');if(mine&&S.board.length>12)mine.scrollIntoView({block:'center'})}

theme();if(!KEY){main.innerHTML='<p class="lead">Escanea el código QR de tu cuaderno.</p>'}else if(me?.u&&me?.c)open();else login();
}
