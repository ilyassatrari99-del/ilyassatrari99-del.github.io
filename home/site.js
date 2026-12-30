(()=>{'use strict';
const H=window.SITES,P=window.PROJ,L=window.TXT,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,top=$('.top');
const priceIn=(el,k)=>{const x=L.kinds[k];el.innerHTML=x.from?`<small>${L.from}</small> `:'';el.append(x.price)};

/* --- menu --- */
const burger=$('.burger'),menu=on=>{top.classList.toggle('open',on);burger.setAttribute('aria-expanded',on)};
burger.addEventListener('click',()=>menu(!top.classList.contains('open')));
$('#nav').addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&top.classList.contains('open')){menu(false);burger.focus()}});

/* --- hero: the chosen project goes on both screens and adds a little of its colour to the blue light --- */
const film=$('.film'),btns=$$('button',film),pc=$('.hero .scr.pc'),tel=$('.hero .scr.tel'),amb=$('.hero .amb'),pp=$('.pp'),hero=$('.hero');
let cur=0,timer=0,playing=!calm,seen=true,job=0;
const swap=(box,src)=>{const im=new Image();im.alt='';im.onload=()=>{box.append(im);im.offsetWidth;const old=$$('img.on',box);im.className='on';setTimeout(()=>old.forEach(o=>o.remove()),900)};im.src=src};
async function show(i,byHand){cur=(i+H.length)%H.length;const s=H[cur],my=++job,b=btns[cur];
 btns.forEach((x,k)=>x.setAttribute('aria-pressed',k===cur));
 film.scrollTo({left:b.offsetLeft-film.offsetLeft-(film.clientWidth-b.offsetWidth)/2,behavior:calm?'auto':'smooth'});
 if(byHand)play(false);
 const im=new Image();im.src=L.base+'home/s/'+s.id+'.webp';try{await im.decode()}catch{}
 if(my!==job)return;
 swap(pc,im.src);swap(tel,L.base+'home/s/'+s.id+'-t.webp');
 const g=document.createElement('i');g.style.backgroundImage=`url(${s.a})`;amb.append(g);g.offsetWidth;g.className='on';
 setTimeout(()=>{while(amb.children.length>1&&amb.firstElementChild!==g)amb.firstElementChild.remove()},1200);
 const o=$('#no');o.textContent=P[s.id].n;o.href=L.base+s.id+'/'}
function play(on){playing=on;clearInterval(timer);if(on)timer=setInterval(()=>{if(seen&&!document.hidden)show(cur+1)},5200);
 pp.setAttribute('aria-label',on?L.pause:L.play);pp.innerHTML=`<svg viewBox="0 0 18 18" aria-hidden="true"><path d="${on?'M3 2h4v14H3zM11 2h4v14h-4z':'M4 2l12 7-12 7z'}"/></svg>`}
btns.forEach((b,i)=>b.addEventListener('click',()=>show(i,true)));pp.addEventListener('click',()=>play(!playing));play(playing);
if(!calm&&matchMedia('(hover:hover)').matches){const t=$('.tilt');hero.addEventListener('pointermove',e=>{t.style.transform=`translate(${(.5-e.clientX/innerWidth)*20}px,${(.5-e.clientY/innerHeight)*14}px)`})}

/* --- floating WhatsApp button and header state --- */
const quiet=new Set(),fl=$('.float'),flo=()=>fl.classList.toggle('on',!quiet.size);
const watch=new IntersectionObserver(es=>{es.forEach(e=>{if(e.target===hero){seen=e.isIntersecting;top.classList.toggle('on',e.intersectionRatio<.9)}e.isIntersecting&&(e.target!==hero||e.intersectionRatio>.2)?quiet.add(e.target):quiet.delete(e.target)});flo()},{threshold:[0,.2,.9,1]});
[hero,$('#commander'),$('#contact')].forEach(x=>watch.observe(x));

/* --- 3D gallery --- */
const scene=$('.scene'),ring=$('.ring'),pan=$$('li',ring),n=pan.length,step=360/n;let ang=0,goal=0,raf=0,front=-1,drag=null,film3=0,ringSeen=false;
pan.forEach((p,i)=>p.style.transform=`rotateY(${i*step}deg) translateZ(var(--r))`);ring.style.setProperty('--r',`calc(var(--pw)*${(1.09/2/Math.tan(Math.PI/n)).toFixed(3)})`);
function paint(){ring.style.setProperty('--a',ang+'deg');pan.forEach((p,i)=>{const d=Math.abs(((i*step+ang)%360+540)%360-180);p.style.setProperty('--o',Math.min(.72,d/step*.42).toFixed(3))})}
function turn(){raf=0;const d=goal-ang;ang=Math.abs(d)<.05||calm?goal:ang+d*.13;paint();if(ang!==goal)raf=requestAnimationFrame(turn);else if(!drag)settle()}
const go=()=>{if(!raf)raf=requestAnimationFrame(turn)};
function settle(){const i=((Math.round(-goal/step)%n)+n)%n;if(i!==front){front=i;const id=pan[i].dataset.id,x=P[id];$('#rn').textContent=x.n;$('#rt').textContent=x.t;$('#ro').href=L.base+id+'/';$('#rw').dataset.want=id}reel()}
/* the front screen plays through its site once */
function reel(){clearInterval(film3);$$('.rl.on',ring).forEach(r=>r.classList.remove('on'));if(calm||!ringSeen)return;const p=pan[front];let r=$('.rl',p);
 if(!r){r=new Image();r.className='rl';r.alt='';r.draggable=false;r.src=L.base+'home/r/'+p.dataset.id+'.webp';p.append(r)}
 const f=front;r.decode().then(()=>{if(f!==front||drag)return;let k=0;r.style.setProperty('--n',0);r.classList.add('on');clearInterval(film3);film3=setInterval(()=>{if(++k>7){clearInterval(film3);r.classList.remove('on');return}r.style.setProperty('--n',k)},680)}).catch(()=>{})}
const move=d=>{goal=Math.round(goal/step)*step-d*step;go()};
$$('.arr').forEach(b=>b.addEventListener('click',()=>move(+b.dataset.d)));
scene.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();move(d)}});
scene.addEventListener('pointerdown',e=>{if(e.button)return;drag={x:e.clientX,g:goal,m:0};clearInterval(film3)});
addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;drag.m=Math.max(drag.m,Math.abs(dx));if(drag.m>4){goal=drag.g+dx/ring.offsetWidth*step*1.05;go()}});
const drop=e=>{if(!drag)return;const tap=drag.m<5&&e.type==='pointerup';drag=null;
 if(tap){const w=ring.offsetWidth*.52,dx=e.clientX-(scene.getBoundingClientRect().left+scene.clientWidth/2);if(Math.abs(dx)<w)open(pan[front].dataset.id);else move(dx>0?1:-1);return}
 goal=Math.round(goal/step)*step;go()};
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v===ringSeen)return;ringSeen=v;if(v){if(front<0)front=0;reel()}else clearInterval(film3)},{threshold:.5}).observe(scene);paint();

/* --- portfolio --- */
const grid=$('.grid'),cards=$$('.card'),chips=$$('.chips button');grid.classList.add('short');
const ease=fn=>document.startViewTransition&&!calm?document.startViewTransition(fn):fn();
chips.forEach(c=>c.addEventListener('click',()=>ease(()=>{chips.forEach(x=>x.setAttribute('aria-pressed',x===c));const [k,v]=c.dataset.f.split(':');grid.classList.toggle('short',k==='all');cards.forEach(x=>x.hidden=k!=='all'&&x.dataset[k]!==v)})));
$('#all').addEventListener('click',()=>{grid.classList.remove('short');cards[9]?.querySelector('a').focus({preventScroll:true})});
grid.addEventListener('click',e=>{const a=e.target.closest('.card>a');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();open(a.parentElement.dataset.id)});
let tick=0;const reels=$$('.card .reel');
function scroll(){tick=0;const h=innerHeight;for(const r of reels){const b=r.getBoundingClientRect();if(!b.height||b.bottom<0||b.top>h)continue;const k=Math.min(7,Math.max(0,Math.floor((h*.8-b.top)/(h*.72)*8)));if(k!==r.k){r.k=k;r.style.setProperty('--n',k)}}}
if(!calm)addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(scroll)},{passive:true});

/* --- project details --- */
const dlg=$('#dlg'),df=$('#df'),ds=$('#ds');
function open(id){const x=P[id],c=cards.find(k=>k.dataset.id===id);$('#dn').textContent=x.n;$('#dt').textContent=x.t;df.className=x.d?'f reel':'f';df.style.setProperty('--n',0);ds.value=0;$('#dsl').hidden=!x.d;
 const im=new Image();im.alt=x.n;im.src=L.base+(x.d?'home/r/':'home/s/')+id+'.webp';df.replaceChildren(im);const t=$('#dtel');t.alt='';t.src=L.base+'home/s/'+id+'-t.webp';
 $('#du').replaceChildren(...$$('ul li',c).map(l=>l.cloneNode(true)));$('#dk').textContent=L.kinds[x.k].name;priceIn($('#dpr'),x.k);$('#do').href=L.base+id+'/';$('#dw').dataset.want=id;dlg.showModal();dlg.scrollTop=0;document.documentElement.style.overflow='hidden'}
ds.addEventListener('input',()=>df.style.setProperty('--n',ds.value));
dlg.addEventListener('close',()=>document.documentElement.style.overflow='');$('.x').addEventListener('click',()=>dlg.close());dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});

/* --- order --- */
const form=$('#f'),biz=$('#biz'),err=$('#err'),names=$$('.page [data-n]'),pages=$$('.page');let store={};try{store=JSON.parse(sessionStorage.getItem('order')||'{}')}catch{}let like=P[store.like]?store.like:'';
const kv=()=>form.elements.kind.value;
function draw(){const nm=biz.value.trim()||L.your;names.forEach(e=>e.textContent=nm);const w=Math.max(...nm.split(/\s+/).map(x=>x.length)),big=Math.max(44,Math.min(118,820/(w*.68),nm.length>22?72:118));
 pages.forEach(p=>{p.style.backgroundImage=`url(${L.base}home/k/${kv()}.webp)`;p.style.setProperty('--fs',big+'px');p.style.setProperty('--ft',Math.max(26,Math.min(58,300/(w*.68)))+'px')});
 $('#sk').textContent=L.kinds[kv()].name;priceIn($('#sp'),kv());$('.pick').hidden=!like;if(like)$('#ln').textContent=P[like].n;
 try{sessionStorage.setItem('order',JSON.stringify({like,kind:kv(),biz:biz.value,city:$('#city').value,who:$('#who').value,msg:$('#msg').value}))}catch{}}
if(L.kinds[store.kind])form.elements.kind.value=store.kind;for(const k of ['biz','city','who','msg'])if(store[k])$('#'+k).value=store[k];
form.addEventListener('input',()=>{if(biz.value.trim()){err.hidden=true;biz.removeAttribute('aria-invalid')}draw()});
document.addEventListener('click',e=>{const a=e.target.closest('[data-want],[data-pick]');if(!a)return;if(a.dataset.want){like=a.dataset.want;form.elements.kind.value=P[like].k}else form.elements.kind.value=a.dataset.pick;if(dlg.open)dlg.close();draw()});
$('#unlike').addEventListener('click',()=>{like='';draw()});
form.addEventListener('submit',e=>{e.preventDefault();if(!biz.value.trim()){err.hidden=false;biz.setAttribute('aria-invalid','true');biz.focus();return}
 const k=L.kinds[kv()],m=L.m,t=[m[0],'',`${m[1]} : ${k.name}`,`${m[2]} : ${k.from?L.from+' ':''}${k.price}`];if(like)t.push(`${m[3]} : ${P[like].n}`);t.push(`${m[4]} : ${biz.value.trim()}`);
 [['#city',5],['#who',6],['#msg',7]].forEach(([q,i])=>{const v=$(q).value.trim();if(v)t.push(`${m[i]} : ${v}`)});
 const a=document.createElement('a');a.href='https://wa.me/'+L.wa+'?text='+encodeURIComponent(t.join('\n'));a.target='_blank';a.rel='noopener';a.click()});
draw();
})();
