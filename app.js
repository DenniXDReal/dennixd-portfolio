{
const $=i=>document.getElementById(i),f=s=>s.replace(/&/g,'&amp;'),get=i=>items.find(p=>p.id===i);
const cover=p=>p.cover===0||!p.img?'':p.img[0][0]; // the Open House game's pixel art only shows inside its details
const d=$('d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,wide=matchMedia('(min-width:961px)');

// Sounds. Browsers only allow them after the first click or key press.
let ac;
const beep=(hz,len=.07)=>{if(!navigator.userActivation?.hasBeenActive)return;ac??=new AudioContext();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='triangle';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*1.25,t+len);g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len)};

// Menus
const nav=$('nav'),shut=x=>nav.querySelectorAll('.dd.open').forEach(d=>{if(d!==x){d.classList.remove('open');d.firstElementChild.setAttribute('aria-expanded',false)}});
nav.addEventListener('click',e=>{const b=e.target.closest('.dd>button');if(!b)return;const d=b.parentElement;shut(d);b.setAttribute('aria-expanded',d.classList.toggle('open'));beep(440)});
document.addEventListener('click',e=>{if(!e.target.closest('.dd'))shut()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
$('burger').onclick=()=>{const o=nav.classList.toggle('open');$('burger').setAttribute('aria-expanded',o);beep(440)};

// Homelab: the menu link and the home page box only show while the status page is answering
const LAB='https://status.dennixd.org/api/status',labLink=v=>{$('lab').hidden=!v;try{v?localStorage.setItem('lab',1):localStorage.removeItem('lab')}catch{}};
try{if(localStorage.getItem('lab'))$('lab').hidden=false}catch{}
if(document.body.dataset.page==='homelab')$('lab').hidden=false;
else fetch(LAB).then(r=>r.json()).then(d=>{labLink(!!d);const h=$('live');if(!h||!d||Date.now()-d.at>3e5)return;const sv=d.services.filter(s=>s.status!=='off'&&!(s.id==='minecraft'&&s.status!=='up')),all=[...sv,...d.devices],down=all.filter(x=>x.status==='down').map(x=>x.name),ai=d.devices.find(x=>x.ai?.model)?.ai.model,p=h.querySelectorAll('strong,span');
 p[0].textContent=down.length?`Down right now: ${down.join(', ')}`:'My homelab is up and running';p[1].textContent=`${sv.filter(s=>s.status==='up').length} of ${sv.length} sites and servers up${ai?`. AI model running now: ${ai}`:''}`;h.hidden=false}).catch(()=>labLink(false));

// Moving strip on the home page: drifts left to right; scroll, drag or swipe to push it either way
if($('reel')){const reel=$('reel'),strip=$('strip'),l=featured.map(get),card=(p,copy)=>`<button data-id="${p.id}"${copy?' tabindex="-1" aria-hidden="true"':''}><img src="img/${cover(p)}.jpg" alt="" draggable="false"><strong>${f(p.t)}</strong></button>`;
 reel.innerHTML=l.map(p=>card(p)).join('')+l.map(p=>card(p,1)).join('');
 let x=0,v=0,last=0,hover=false,focus=false,drag=null,moved=false;
 const half=()=>reel.scrollWidth/2,place=()=>{const h=half();x=((x%h)-h)%h;reel.style.transform=`translate3d(${x}px,0,0)`};
 const step=t=>{const s=Math.min(50,t-last)/1000;last=t;if(!drag&&!d.open){x+=(v+(still||hover||focus?0:52))*s;v*=Math.exp(-3*s);if(Math.abs(v)<4)v=0;place()}requestAnimationFrame(step)};
 strip.addEventListener('wheel',e=>{if(e.ctrlKey)return;e.preventDefault();const px=e.deltaMode?30:1;v+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?-e.deltaX:e.deltaY)*px*5;v=Math.max(-4500,Math.min(4500,v))},{passive:false});
 strip.addEventListener('pointerenter',e=>{hover=e.pointerType==='mouse'});strip.addEventListener('pointerleave',()=>{hover=false});
 strip.addEventListener('pointerdown',e=>{if(e.button)return;moved=false;drag={id:e.pointerId,at:e.clientX,x,px:e.clientX,t:e.timeStamp};v=0});
 addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;if(!moved&&Math.abs(e.clientX-drag.at)<7)return;moved=true;const dt=Math.max(1,e.timeStamp-drag.t);v=.6*v+.4*(e.clientX-drag.px)/dt*1000;drag.px=e.clientX;drag.t=e.timeStamp;x=drag.x+e.clientX-drag.at;place();strip.classList.add('drag')});
 const drop=e=>{if(!drag||e.pointerId!==drag.id)return;if(e.timeStamp-drag.t>90)v=0;drag=null;strip.classList.remove('drag')};addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
 strip.addEventListener('click',e=>{if(moved){e.stopPropagation();moved=false}},true);
 strip.addEventListener('focusin',e=>{if(!e.target.matches(':focus-visible'))return;focus=true;strip.scrollLeft=0;const b=e.target;x=24-b.offsetLeft;place()});strip.addEventListener('focusout',()=>{focus=false});
 requestAnimationFrame(t=>{last=t;step(t)})}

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

// Contact page
if($('msg')){$('copy').onclick=async()=>{try{await navigator.clipboard.writeText('dennixdmain@gmail.com');$('copy').textContent='Copied'}catch{$('copy').textContent='Copy failed'}beep(520);setTimeout(()=>$('copy').textContent='Copy',2000)};
 $('msg').onsubmit=e=>{e.preventDefault();const v=new FormData(e.target);location.href=`mailto:dennixdmain@gmail.com?subject=${encodeURIComponent(v.get('subject'))}&body=${encodeURIComponent(v.get('body')+'\n\n'+v.get('name'))}`;beep(620,.12)}}

// Details window
let cur,from,lib;
const viewer=(n,view)=>`<model-viewer src="models/${n}.glb" poster="img/m-${n}.jpg" alt="3D model you can turn" camera-controls ${view?`camera-orbit="${view[2]}deg ${view[3]}deg 105%"`:still?'':'auto-rotate auto-rotate-delay="800"'} touch-action="pan-y" interaction-prompt="none" shadow-intensity="0.6" exposure="1.1" min-camera-orbit="auto 0deg auto" max-camera-orbit="auto 180deg auto"></model-viewer>`;
// Models with photos show the real object beside the scan. Turning the scan switches to the closest photo.
const stage=m=>m[2]?`<div class="cmp"><figure><figcaption>Real object</figcaption><div><img id="real" src="img/${m[2][0][1]}.jpg" alt="Photo of the real object, front"></div></figure><figure><figcaption>My 3D scan</figcaption><div class="three">${viewer(m[0],m[2][0])}</div></figure></div><div class="views" role="group" aria-label="Choose a side">${m[2].map((v,i)=>`<button class="btn" data-v="${i}" aria-pressed="${!i}">${v[0]}</button>`).join('')}</div>`:`<div class="three">${viewer(m[0])}</div>`;
const side=i=>{const v=mod[2][i];if($('real').dataset.i===String(i))return;$('real').dataset.i=i;$('real').src=`img/${v[1]}.jpg`;$('real').alt=`Photo of the real object, ${v[0].toLowerCase()}`;$('three').querySelectorAll('[data-v]').forEach((b,n)=>b.setAttribute('aria-pressed',n===i))};
let mod;const mount=m=>{mod=m;$('three').innerHTML=stage(m);const mv=$('three').querySelector('model-viewer');if(m[2])mv.addEventListener('camera-change',e=>{if(e.detail.source!=='user-interaction')return;const t=mv.getCameraOrbit().theta*180/Math.PI,gap=a=>Math.abs(((t-a)%360+540)%360-180);side(m[2].reduce((b,v,i)=>gap(v[2])<gap(m[2][b][2])?i:b,0))})};
const show=p=>{cur=p;$('dt').innerHTML=f(p.t);
 const sec=(h,b)=>b?`<h3>${h}</h3>${b}`:'',para=x=>x&&`<p>${f(x)}</p>`;
 const facts=[['My role',p.role],['Built with',p.tech],['Issued by',p.by],['Type',p.type],['Date',p.when],['Team',p.team]].filter(x=>x[1]).map(x=>`<div><dt>${x[0]}</dt><dd>${f(x[1])}</dd></div>`).join('');
 const play=p.play?`<div class="play ${p.play[1]==='phone'?'phone':''}" style="${p.play[1]==='phone'?'':'aspect-ratio:'+p.play[1]}"><img src="img/${p.img[0][0]}.jpg" alt=""><button class="btn" id="run">${p.play[2]}</button></div><div class="under" id="under" hidden><button class="btn" id="full">Full screen</button><a class="btn" href="${p.play[0]}" target="_blank" rel="noopener">Open in new tab</a></div>`:'';
 const three=p.models?`<div id="three"></div><p class="hint">Drag to turn it. Scroll or pinch to zoom. Hold right-click, or use two fingers, to move it.</p>${p.models.length>1?`<div class="pick" id="pick">${p.models.map((m,i)=>`<button data-m="${m[0]}" aria-pressed="${!i}"><img src="img/m-${m[0]}.jpg" alt=""><span>${m[1]}</span></button>`).join('')}</div>`:''}`:'';
 if(three&&!lib){lib=document.createElement('script');lib.type='module';lib.src='lib/model-viewer.min.js';document.head.append(lib)}
 const vid=p.vid?`<video src="vid/${p.vid}.mp4" poster="img/${p.img[0][0]}.jpg" controls playsinline preload="none"></video>`:'';
 const pics=(p.img||[]).slice(p.vid||p.play||p.models?1:0).map(i=>`<img src="img/${i[0]}.jpg" alt="${f(i[1])}">`).join('');
 $('db').innerHTML=(vid?`<div class="media">${vid}</div>`:'')+play+three+`<dl class="facts">${facts}</dl>`+sec('Overview',para(p.about))+sec('What I did',p.did&&`<ul>${p.did.map(x=>`<li>${f(x)}</li>`).join('')}</ul>`)+sec('Credits and notes',para(p.credit))+sec('Award',para(p.award))+(pics?(p.by?'':'<h3>Images</h3>')+`<div class="media">${pics}</div>`:'');
 if(p.models)mount(p.models[0]);
 $('go').innerHTML=[...(p.links||[]),...(p.src?[['View files',SRC+p.src],['Download',`source/${p.src}.zip`]]:[])].map(l=>`<a class="btn" href="${l[1]}"${l[1].startsWith('http')?' target="_blank" rel="noopener"':' download'}>${l[0]}</a>`).join('');
 $('pv').hidden=$('nx').hidden=items.filter(x=>x.g===p.g).length<2;
 if(!d.open){from=document.activeElement;d.showModal();document.documentElement.style.overflow='hidden'}$('db').scrollTop=0;history.replaceState(null,'','#'+p.id);beep(500,.1)};
$('db').addEventListener('click',e=>{const m=e.target.closest('[data-m]');
 if(m){mount(cur.models.find(x=>x[0]===m.dataset.m));$('pick').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===m));beep(440)}
 const b=e.target.closest('[data-v]');if(b){const i=+b.dataset.v,v=mod[2][i],mv=$('three').querySelector('model-viewer');side(i);mv.cameraOrbit=`${v[2]}deg ${v[3]}deg 105%`;beep(440)}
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
