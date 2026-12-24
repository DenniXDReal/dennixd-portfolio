{
const $=i=>document.getElementById(i),f=s=>s.replace(/&/g,'&amp;'),get=i=>items.find(p=>p.id===i);
const cover=p=>p.cover===0||!p.img?'':p.img[0][0]; // the Open House game's pixel art only shows inside its details
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,wide=matchMedia('(min-width:961px)');
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{}};

// Sound is on unless the visitor turned it off. Browsers only allow it after the first click or key press.
let ac,on=store('sound')!=='off';
const beep=(hz,len=.07)=>{if(!on||!navigator.userActivation?.hasBeenActive)return;ac??=new AudioContext();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='triangle';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*1.25,t+len);g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len)};
const label=()=>{$('snd').textContent=on?'Sound on':'Sound off';$('snd').setAttribute('aria-pressed',on)};label();
$('snd').onclick=()=>{on=!on;store('sound',on?'on':'off');label();beep(520,.12)};

// Menus
const nav=$('nav'),shut=x=>nav.querySelectorAll('.dd.open').forEach(d=>{if(d!==x){d.classList.remove('open');d.firstElementChild.setAttribute('aria-expanded',false)}});
nav.addEventListener('click',e=>{const b=e.target.closest('.dd>button');if(!b)return;const d=b.parentElement;shut(d);b.setAttribute('aria-expanded',d.classList.toggle('open'));beep(440)});
document.addEventListener('click',e=>{if(!e.target.closest('.dd'))shut()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
$('burger').onclick=()=>{const o=nav.classList.toggle('open');$('burger').setAttribute('aria-expanded',o);beep(440)};

// Moving strip on the home page
if($('reel')){const card=(p,copy)=>`<button data-id="${p.id}"${copy?' tabindex="-1" aria-hidden="true"':''}><img src="img/${cover(p)}.jpg" alt=""><strong>${f(p.t)}</strong></button>`,l=featured.map(get);
 $('reel').innerHTML=l.map(p=>card(p)).join('')+(still?'':l.map(p=>card(p,1)).join(''));
 $('hold').hidden=still;$('hold').onclick=()=>{const s=$('strip').classList.toggle('held');$('hold').textContent=s?'Start moving':'Stop moving'}}

// Project lists
const list=$('list');
if(list){const all=items.filter(p=>p.g===list.dataset.g),chips=$('chips');let seen;
 const peek=p=>{list.querySelectorAll('.r').forEach(r=>r.classList.toggle('cur',r.dataset.id===p.id));if(seen===p)return;seen=p;const c=cover(p);
  $('pre').innerHTML=`<div class="m">${p.vid&&!still&&wide.matches?`<video src="vid/${p.vid}.mp4#t=5" poster="img/${c}.jpg" autoplay muted loop playsinline></video>`:c?`<img src="img/${c}.jpg" alt="">`:`<b>${f(p.t)}</b>`}</div><div class="t"><strong>${f(p.t)}</strong><p>${f(p.role)}</p><p>${f(p.tech)}</p></div>`};
 const draw=k=>{list.innerHTML=all.filter(p=>k==='all'||p.k===k).map(p=>`<button class="r" data-id="${p.id}">${cover(p)?`<img src="img/${cover(p)}.jpg" alt="" loading="lazy">`:''}<span><strong>${f(p.t)}</strong><span>${f(p.s)}</span></span></button>`).join('');peek(get(list.querySelector('.r').dataset.id))};
 if(chips){chips.innerHTML=[['all','All'],...Object.entries(kinds)].map((c,i)=>`<button class="btn${i?'':' on'}" data-f="${c[0]}" aria-pressed="${!i}">${c[1]} (${all.filter(p=>!i||p.k===c[0]).length})</button>`).join('');
  chips.onclick=e=>{const b=e.target.closest('button');if(!b)return;chips.querySelectorAll('button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});draw(b.dataset.f);beep(440)}}
 for(const ev of['pointerover','focusin'])list.addEventListener(ev,e=>{const r=e.target.closest('.r');if(r&&!r.classList.contains('cur')){peek(get(r.dataset.id));beep(330,.04)}});
 draw('all')}
document.querySelectorAll('[data-certs]').forEach(e=>e.innerHTML=items.filter(p=>p.g===e.dataset.certs).map(p=>`<button class="p" data-id="${p.id}"><img src="img/${p.img[0][0]}.jpg" alt="" loading="lazy"><div><strong>${f(p.t)}</strong><span>${f(p.s)}</span></div></button>`).join(''));

// Details window
const d=$('d');let cur,from,lib;
const viewer=n=>`<model-viewer src="models/${n}.glb" poster="img/m-${n}.jpg" alt="3D model you can turn" camera-controls ${still?'':'auto-rotate auto-rotate-delay="800"'} touch-action="pan-y" interaction-prompt="none" shadow-intensity="0.6" exposure="1.1" min-camera-orbit="auto 0deg auto" max-camera-orbit="auto 180deg auto"></model-viewer>`;
const show=p=>{cur=p;$('dt').innerHTML=f(p.t);
 const sec=(h,b)=>b?`<h3>${h}</h3>${b}`:'',para=x=>x&&`<p>${f(x)}</p>`;
 const facts=[['My role',p.role],['Built with',p.tech],['Issued by',p.by],['Type',p.type],['Date',p.when],['Team',p.team]].filter(x=>x[1]).map(x=>`<div><dt>${x[0]}</dt><dd>${f(x[1])}</dd></div>`).join('');
 const play=p.play?`<div class="play ${p.play[1]==='phone'?'phone':''}" style="${p.play[1]==='phone'?'':'aspect-ratio:'+p.play[1]}"><img src="img/${p.img[0][0]}.jpg" alt=""><button class="btn" id="run">${p.play[2]}</button></div><div class="under" id="under" hidden><button class="btn" id="full">Full screen</button><a class="btn" href="${p.play[0]}" target="_blank" rel="noopener">Open in new tab</a></div>`:'';
 const three=p.models?`<div class="three" id="three">${viewer(p.models[0][0])}</div><p class="hint">Drag to turn it. Scroll or pinch to zoom. Hold right-click, or use two fingers, to move it.</p>${p.models.length>1?`<div class="pick" id="pick">${p.models.map((m,i)=>`<button data-m="${m[0]}" aria-pressed="${!i}"><img src="img/m-${m[0]}.jpg" alt=""><span>${m[1]}</span></button>`).join('')}</div>`:''}`:'';
 if(three&&!lib){lib=document.createElement('script');lib.type='module';lib.src='lib/model-viewer.min.js';document.head.append(lib)}
 const vid=p.vid?`<video src="vid/${p.vid}.mp4" poster="img/${p.img[0][0]}.jpg" controls playsinline preload="none"></video>`:'';
 const pics=(p.img||[]).slice(p.vid||p.play||p.models?1:0).map(i=>`<img src="img/${i[0]}.jpg" alt="${f(i[1])}">`).join('');
 $('db').innerHTML=(vid?`<div class="media">${vid}</div>`:'')+play+three+`<dl class="facts">${facts}</dl>`+sec('Overview',para(p.about))+sec('What I did',p.did&&`<ul>${p.did.map(x=>`<li>${f(x)}</li>`).join('')}</ul>`)+sec('Credits and notes',para(p.credit))+sec('Award',para(p.award))+(pics?(p.by?'':'<h3>Images</h3>')+`<div class="media">${pics}</div>`:'');
 $('go').innerHTML=[...(p.links||[]),...(p.src?[['View files',SRC+p.src],['Download',`source/${p.src}.zip`]]:[])].map(l=>`<a class="btn" href="${l[1]}"${l[1].startsWith('http')?' target="_blank" rel="noopener"':' download'}>${l[0]}</a>`).join('');
 $('pv').hidden=$('nx').hidden=items.filter(x=>x.g===p.g).length<2;
 if(!d.open){from=document.activeElement;d.showModal();document.documentElement.style.overflow='hidden'}$('db').scrollTop=0;history.replaceState(null,'','#'+p.id);beep(500,.1)};
$('db').addEventListener('click',e=>{const m=e.target.closest('[data-m]');
 if(m){$('three').innerHTML=viewer(m.dataset.m);$('pick').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===m));beep(440)}
 if(e.target.id==='run'){const b=e.target.parentElement;b.innerHTML=`<iframe src="${cur.play[0]}" title="${f(cur.t)}" allow="autoplay; fullscreen; gamepad; geolocation; clipboard-write" allowfullscreen></iframe>`;b.firstChild.focus();$('under').hidden=false;beep(620,.12)}
 if(e.target.id==='full')$('db').querySelector('iframe').requestFullscreen?.()});
const go=s=>{const l=items.filter(p=>p.g===cur.g);show(l[(l.indexOf(cur)+s+l.length)%l.length])};
const fromHash=()=>{const p=get(location.hash.slice(1));if(p)show(p);else if(d.open)d.close()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b)show(get(b.dataset.id));if(e.target===d)d.close()});
$('x').onclick=()=>d.close();$('pv').onclick=()=>go(-1);$('nx').onclick=()=>go(1);
d.addEventListener('close',()=>{document.documentElement.style.overflow='';$('db').innerHTML='';history.replaceState(null,'',location.pathname+location.search);from?.focus({preventScroll:true})});
d.addEventListener('keydown',e=>{if(/VIDEO|IFRAME|MODEL-VIEWER/.test(e.target.tagName))return;if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)});
addEventListener('hashchange',fromHash);fromHash();
}
