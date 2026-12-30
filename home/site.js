(()=>{'use strict';
const D=window.SITES,L=window.TXT,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement;
let store={};try{store=JSON.parse(sessionStorage.getItem('order')||'{}')}catch{}

/* --- hero: the chosen site goes on both screens, its light goes on the wall --- */
const film=$('.film'),btns=$$('button',film),pc=$('.hero .scr.pc'),tel=$('.hero .scr.tel'),amb=$('.hero .amb');
let cur=0,timer=0,playing=!calm,seen=true;
const swap=(box,src)=>new Promise(done=>{const im=new Image();im.alt='';im.decoding='async';im.onload=()=>{box.append(im);im.offsetWidth;const old=$$('img.on',box);im.className='on';
  setTimeout(()=>old.forEach(o=>o.remove()),900);done()};im.onerror=()=>done();im.src=src});
let job=0;
async function show(i,byHand){cur=(i+D.length)%D.length;const s=D[cur],my=++job;
 btns.forEach((b,k)=>b.setAttribute('aria-pressed',k===cur));
 const b=btns[cur];film.scrollTo({left:b.offsetLeft-(film.clientWidth-b.offsetWidth)/2,behavior:calm?'auto':'smooth'});
 const im=new Image();im.src=L.base+'home/s/'+s.id+'.webp';try{await im.decode()}catch{}
 if(my!==job)return;
 swap(pc,im.src);swap(tel,L.base+'home/s/'+s.id+'-t.webp');
 const g=document.createElement('i');g.style.backgroundImage=`url(${s.a})`;amb.append(g);g.offsetWidth;g.className='on';
 setTimeout(()=>{while(amb.children.length>1&&amb.firstElementChild!==g)amb.firstElementChild.remove()},1200);
 $('#nn').textContent=s.name;$('#nt').textContent=s.trade+', '+s.price;const o=$('#no');o.href=L.base+s.id+'/';o.setAttribute('aria-label',L.open+' : '+s.name);
 if(byHand)play(false)}
const pp=$('.pp');
function play(on){playing=on;clearInterval(timer);if(on)timer=setInterval(()=>{if(seen&&!document.hidden)show(cur+1)},5200);
 pp.setAttribute('aria-label',on?L.pause:L.play);pp.innerHTML=on?'<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 2h4v14H3zM11 2h4v14h-4z"/></svg>':'<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 2l12 7-12 7z"/></svg>'}
btns.forEach((b,i)=>b.addEventListener('click',()=>show(i,true)));
pp.addEventListener('click',()=>play(!playing));play(playing);
new IntersectionObserver(e=>{seen=e[0].isIntersecting;$('.top').classList.toggle('on',e[0].intersectionRatio<.86)},{threshold:[0,.86,1]}).observe($('.hero'));

/* --- examples: 3D sites play as they cross the window; the page takes the colour of the one in view --- */
const cards=$$('.site');let tick=0;
function onScroll(){tick=0;const h=innerHeight;let best=null,bd=1e9;
 for(const c of cards){const r=c.pic.getBoundingClientRect();if(r.bottom<-200||r.top>h+200){c.near=false;continue}
  const d=Math.abs(r.top+r.height/2-h*.48);if(d<bd){bd=d;best=c}
  if(c.reel&&!calm){const p=Math.min(1,Math.max(0,(h*.86-r.top-r.height*.35)/(h*.86)));const n=Math.min(7,Math.floor(p*8));if(n!==c.n){c.n=n;c.reel.style.setProperty('--n',n)}}}
 cards.forEach(c=>c.classList.toggle('near',c===best));
 if(best&&best!==onScroll.last){onScroll.last=best;best.closest('.wall').style.setProperty('--c',best.dataset.c)}}
cards.forEach(c=>{c.pic=$('.pic',c);c.reel=$('.reel',c)});
addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(onScroll)},{passive:true});addEventListener('resize',onScroll);onScroll();

/* --- order --- */
const form=$('#f'),biz=$('#biz'),err=$('#err'),names=$$('.page [data-n]'),pages=$$('.page');let like=store.like||'';
const kind=()=>L.kinds[form.elements.kind.value];
function draw(){const k=kind(),n=biz.value.trim()||L.your;names.forEach(e=>e.textContent=n);
 const w=Math.max(...n.split(/\s+/).map(x=>x.length)),big=Math.max(44,Math.min(118,820/(w*.68),n.length>22?72:118));
 pages.forEach(p=>{p.style.backgroundImage=`url(${L.base}home/k/${form.elements.kind.value}.webp)`;p.style.setProperty('--fs',big+'px');p.style.setProperty('--ft',Math.max(26,Math.min(58,300/(w*.68)))+'px')});
 $('#sk').textContent=k.name;$('#sp').innerHTML=k.from?`<small>${L.from}</small> `:'';$('#sp').append(k.price);
 const s=D.find(x=>x.id===like);$('.pick').hidden=!s;if(s)$('#ln').textContent=s.name;
 try{sessionStorage.setItem('order',JSON.stringify({like,kind:form.elements.kind.value,biz:biz.value,city:$('#city').value,who:$('#who').value,msg:$('#msg').value}))}catch{}}
if(store.kind&&L.kinds[store.kind])form.elements.kind.value=store.kind;
for(const k of ['biz','city','who','msg'])if(store[k])$('#'+k).value=store[k];
form.addEventListener('input',()=>{if(biz.value.trim()){err.hidden=true;biz.removeAttribute('aria-invalid')}draw()});
$$('[data-want]').forEach(a=>a.addEventListener('click',()=>{like=a.dataset.want;form.elements.kind.value=a.dataset.kind;draw()}));
$('#unlike').addEventListener('click',()=>{like='';draw()});
form.addEventListener('submit',e=>{e.preventDefault();if(!biz.value.trim()){err.hidden=false;biz.setAttribute('aria-invalid','true');biz.focus();return}
 const k=kind(),s=D.find(x=>x.id===like),m=L.m,t=[m[0],'',`${m[1]} : ${k.name}`,`${m[2]} : ${k.from?L.from+' ':''}${k.price}`];
 if(s)t.push(`${m[3]} : ${s.name}`);t.push(`${m[4]} : ${biz.value.trim()}`);
 [['#city',5],['#who',6],['#msg',7]].forEach(([q,i])=>{const v=$(q).value.trim();if(v)t.push(`${m[i]} : ${v}`)});
 const u='https://wa.me/'+L.wa+'?text='+encodeURIComponent(t.join('\n'));const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';a.click()});
draw();
})();
