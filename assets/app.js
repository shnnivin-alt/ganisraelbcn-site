{
const H=document.documentElement,GROUP=H.dataset.group||'young',ROOT=H.dataset.root||'../',B=GROUP==='bogrim';
const QUIZ=B?DAYS_B:DAYS,PFX=B?'b':'';
const main=document.getElementById('main'),dots=document.getElementById('dots'),pill=document.getElementById('pill'),page=document.getElementById('page');
const L='ganisrael-quiz-v1'+(B?'-b':'');
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const code=t=>{let h=7;for(const c of t)h=(h*31+c.charCodeAt(0))>>>0;return h.toString(36).toUpperCase().slice(-4).padStart(4,'X')};
let saved={};try{saved=JSON.parse(localStorage.getItem(L)||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem(L,JSON.stringify(saved))}catch(e){}};
const day=Math.min(7,Math.max(1,+H.dataset.day||1));let st=null;
const STAR=f=>`<svg viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.1l1.4-7L2 9.3l7-.8Z" fill="${f?'#F2C418':'none'}" stroke="#E0A800" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
function nav(){dots.innerHTML=COLORS.map((c,i)=>{const d=i+1;return `<a class="dot" style="--dc:${c}" aria-label="Día ${d}" aria-current="${d===day}" href="${ROOT}${PFX}${d}/">${d}${saved[d]?'<span class="done"></span>':''}</a>`}).join('');
 pill.textContent=`Día ${day} · ${ORD[day-1]} mitzvá`;page.style.setProperty('--c',COLORS[day-1]);page.style.setProperty('--c2',`light-dark(color-mix(in srgb,${COLORS[day-1]} 12%,#fff),color-mix(in srgb,${COLORS[day-1]} 28%,#14202C))`)}
function video(){const id=(VIDEO[GROUP]||{})[day];
 if(!id)return `<div class="vid soon-v${B?' tall':''}"><p class="bric">🎬 El vídeo del día llega pronto</p></div>`;
 return `<div class="vid${B?' tall':''}"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&playsinline=1" title="Vídeo del día ${day}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>`}
function cover(){const D=QUIZ[day];st=null;const name=NAMES[day-1],sub=SUBS[day]||'';const s=saved[day];
 main.innerHTML=`<section class="cover">${!B&&D&&ART[D.slug]?`<div class="medal">${ART[D.slug]}</div>`:''}<h1>${name}</h1>${sub?`<p class="sub">${sub}</p>`:''}
 ${video()}
 ${D?`<h2 class="bric qt">Preguntas del día</h2>
 <p class="lead">¿Leíste bien el capítulo? ${D.qs.length} preguntas sobre el capítulo y una pregunta bonus para quien miró bien la portada.</p>
 <form class="name" id="nf"><label for="nm">¿Cómo te llamas?</label><input id="nm" autocomplete="name" maxlength="40" placeholder="Nombre y apellido" value="${esc(saved.name||'')}"><p class="err" id="ne" aria-live="polite"></p></form>
 <div class="plan"><span class="tag">${D.qs.length} preguntas</span><span class="tag b">★ 1 bonus</span></div>
 ${s?`<p class="lead" style="margin-bottom:14px"><b>Tu resultado:</b> ${s.score} de ${D.qs.length}${s.bonus?' + ★ bonus':''}</p>`:''}
 <button class="go" id="start">${s?'Jugar otra vez':'¡Empezar!'}</button>`:`<p class="lead">Las preguntas del día aparecerán aquí pronto.</p>`}</section>`;
 if(!D)return;
 const go=()=>{const v=document.getElementById('nm').value.trim();if(v.length<2){document.getElementById('ne').textContent='Escribe tu nombre para poder enviar tus respuestas.';document.getElementById('nm').focus();return}saved.name=v;save();start()};
 document.getElementById('start').onclick=go;document.getElementById('nf').onsubmit=e=>{e.preventDefault();go()}}
function start(){const D=QUIZ[day];const b=D.bonus[Math.floor(Math.random()*D.bonus.length)];st={list:[...D.qs,{...b,bonus:true}],i:0,ans:[]};ask()}
function ask(){const D=QUIZ[day],q=st.list[st.i],n=D.qs.length;
 main.innerHTML=`<div class="bar">${st.list.map((x,i)=>`<i class="${i<=st.i?(x.bonus?'bo':'on'):''}"></i>`).join('')}</div>
 <div class="qhead"><span>${q.bonus?'Pregunta bonus':`Pregunta ${st.i+1} de ${n}`}</span><span>${NAMES[day-1]}</span></div>
 <section class="box${q.bonus?' bonus':''}">${q.bonus?`<span class="badge">★ Bonus · ¿Miraste bien la portada?</span>`:''}
 <h2 class="q">${q.q}</h2><div class="opts" role="group">${q.o.map((o,i)=>`<button class="opt" data-i="${i}"><b>${'ABCD'[i]}</b><span>${o}</span></button>`).join('')}</div>
 <div class="fb" id="fb" aria-live="polite"></div></section><div class="next" id="nx"></div>`;
 main.querySelectorAll('.opt').forEach(b=>b.onclick=()=>pick(+b.dataset.i));
 main.querySelector('.opt').focus({preventScroll:true});window.scrollTo({top:0})}
function pick(i){const q=st.list[st.i],ok=i===q.a;st.ans.push(ok);
 main.querySelectorAll('.opt').forEach(b=>{const k=+b.dataset.i;b.disabled=true;if(k===q.a)b.classList.add('ok');else if(k===i)b.classList.add('bad')});
 const fb=document.getElementById('fb');fb.innerHTML=`<h3 class="bric" style="color:${ok?'var(--ok)':'var(--bad)'}">${ok?(q.bonus?'¡Estrella bonus!':'¡Correcto!'):'¡Casi!'}</h3><p>${q.e}</p>${q.p?`<span class="pg">Lo encontrarás en la página ${q.p}</span>`:''}`;fb.classList.add('show');
 const last=st.i===st.list.length-1;const nx=document.getElementById('nx');nx.innerHTML=`<button class="go" id="nb">${last?'Ver resultado':'Siguiente'}</button>`;
 const nb=document.getElementById('nb');nb.onclick=()=>{if(last)result();else{st.i++;ask()}};nb.focus({preventScroll:true});fb.scrollIntoView({block:'nearest',behavior:'smooth'})}
async function send(row,el){if(!SUBMIT_URL){el.textContent='';return}
 el.textContent='Enviando tus respuestas…';
 try{await fetch(SUBMIT_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(row)});el.textContent='✓ Tus respuestas llegaron al madrij.'}
 catch(e){el.textContent='No se pudo enviar. Comprueba la conexión y pulsa «Jugar otra vez».'}}
function result(){const D=QUIZ[day],n=D.qs.length;const score=st.ans.slice(0,n).filter(Boolean).length,bonus=st.ans[n];
 const prev=saved[day];saved[day]={score:Math.max(score,prev?.score||0),bonus:bonus||!!prev?.bonus};save();nav();
 const msg=score===n?'¡Perfecto! Leíste el capítulo de verdad.':score>=n-1?'¡Muy bien! Casi todo.':score>=n/2?'¡Buen intento! Repasa las páginas y vuelve a probar.':'Abre el cuaderno, repasa y vuelve a intentarlo.';
 const cd=code(saved.name+'|'+GROUP+day+'|'+st.ans.map(Number).join(''));
 main.innerHTML=`<section class="res"><div class="qhead" style="justify-content:center"><span>${NAMES[day-1]} · Resultado</span></div>
 <p class="score">${score}<span style="font-size:.4em;color:var(--soft)"> / ${n}</span></p>
 <div class="stars">${st.ans.slice(0,n).map(a=>STAR(a)).join('')}</div>
 <p class="sub bric" style="font-size:21px;font-weight:600;margin:6px 0 2px">${msg}</p>
 <p class="lead">${bonus?'Y además ganaste la <b>estrella bonus</b> de la portada ★':'La pregunta bonus se te escapó esta vez.'}</p>
 <p class="lead sent" id="sent" aria-live="polite"></p>
 <div class="list">${st.list.map((q,i)=>`<div><span class="m" style="background:${st.ans[i]?'var(--ok)':'var(--bad)'}">${st.ans[i]?'✓':'✗'}</span><span>${q.bonus?'<b>Bonus:</b> ':''}${q.q}<br><b>${q.o[q.a]}</b></span></div>`).join('')}</div>
 <p class="code">Código de control: <b>${cd}</b></p>
 <button class="go" id="again">Jugar otra vez</button><br><button class="ghost" id="back">Volver al vídeo</button></section>`;
 document.getElementById('again').onclick=start;document.getElementById('back').onclick=cover;window.scrollTo({top:0});
 send({group:B?'mayores':'jóvenes',day,name:saved.name,score,of:n,bonus:!!bonus,answers:st.ans.map(a=>a?1:0).join(''),code:cd},document.getElementById('sent'))}
nav();cover();
}
