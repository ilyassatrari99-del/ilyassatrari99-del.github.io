const {chromium}=require('playwright');const U='http://localhost:8124/refda/',O='/home/user/w/q_';
(async()=>{const b=await chromium.launch();
const sc=(p,f)=>p.evaluate(f=>{document.documentElement.style.scrollBehavior='auto';const e=document.getElementById('barre');scrollTo(0,(e.offsetHeight-innerHeight)*f)},f);
await Promise.all([
async()=>{const c=await b.newContext({viewport:{width:1280,height:720}});await c.route('https://wa.me/**',r=>r.fulfill({body:'ok'}));const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(U+'?lang=en');await p.waitForTimeout(500);
 await p.click('label:has(input[value=red])');await p.screenshot({path:O+'en.png'});
 await p.click('#form button');console.log(await p.textContent('#err'));await p.click('.day:nth-child(3) .class');console.log('go',await p.textContent('#go'));await p.click('#form button');console.log(await p.textContent('#err'));await p.fill('#name','Salma & co');await p.click('#terms label:nth-child(3)');
 const [w]=await Promise.all([c.waitForEvent('page'),p.click('#form button')]);await w.waitForLoadState().catch(()=>{});console.log(decodeURIComponent(w.url()));
 console.log('untranslated',await p.evaluate(()=>[...document.querySelectorAll('[data-t]')].filter(e=>!EN[e.dataset.t]).map(e=>e.dataset.t).join()));
 await p.evaluate(()=>document.querySelector('#essai').scrollIntoView());await p.waitForTimeout(500);await p.screenshot({path:O+'form.png'});
 await p.click('label:has(input[value=red])');console.log('removed total',await p.textContent('#total'))},
async()=>{const c=await b.newContext({viewport:{width:360,height:640},isMobile:true,hasTouch:true});const p=await c.newPage();await p.goto(U);await p.waitForTimeout(500);await p.tap('label:has(input[value=blue])');await p.waitForTimeout(700);await p.screenshot({path:O+'s1.png'});await sc(p,.95);await p.waitForTimeout(700);await p.screenshot({path:O+'s2.png'})},
async()=>{const c=await b.newContext({viewport:{width:820,height:1180}});const p=await c.newPage();await p.goto(U);await p.waitForTimeout(500);await p.screenshot({path:O+'t1.png'});await sc(p,.95);await p.waitForTimeout(700);await p.screenshot({path:O+'t2.png'})},
async()=>{const c=await b.newContext({viewport:{width:1920,height:1080}});const p=await c.newPage();await p.goto(U);await p.waitForTimeout(500);await p.click('label:has(input[value=yellow])');await sc(p,.45);await p.waitForTimeout(800);await p.screenshot({path:O+'w.png'});await sc(p,.95);await p.waitForTimeout(800);await p.screenshot({path:O+'w2.png'})}
].map(f=>f()));
// weight and smoothness on a phone four times slower
const c=await b.newContext({viewport:{width:390,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:2});const p=await c.newPage();let kb=0,N=0;p.on('response',async r=>{const l=(await r.body().catch(()=>'')).length;kb+=l;N++});
const s=await c.newCDPSession(p);await s.send('Emulation.setCPUThrottlingRate',{rate:4});await p.goto(U);await p.waitForTimeout(1500);console.log('first load KB',Math.round(kb/1024),'files',N);
await p.evaluate(()=>{document.documentElement.style.scrollBehavior='auto'});
console.log(await p.evaluate(()=>new Promise(r=>{let y=0,t=performance.now(),d=[];const e=document.getElementById('barre').offsetHeight;const f=n=>{d.push(n-t);t=n;y+=12;scrollTo(0,y);y<e?requestAnimationFrame(f):r({frames:d.length,avg:+(d.reduce((a,b)=>a+b)/d.length).toFixed(1),over34:d.filter(x=>x>34).length,max:Math.round(Math.max(...d))})};requestAnimationFrame(f)})));
await b.close()})()
