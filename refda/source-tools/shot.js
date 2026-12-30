const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const U='http://localhost:8124/refda/';const O='/home/user/w/s_';
const go=async(vp,tag,ls)=>{const c=await b.newContext({viewport:vp,hasTouch:vp.width<800,isMobile:vp.width<800});const p=await c.newPage();p.on('pageerror',e=>console.log(tag,'ERR',e.message));p.on('response',r=>r.status()>399&&console.log(r.status(),r.url()));
await p.goto(U+ls);await p.waitForTimeout(700);await p.evaluate(()=>{document.documentElement.style.scrollBehavior='auto'});
const at=f=>p.evaluate(f=>{const e=document.getElementById('barre');scrollTo(0,(e.offsetHeight-innerHeight)*f)},f);
await p.screenshot({path:O+tag+'1.png'});for(const k of ['yellow','blue'])await p.click(`label:has(input[value=${k}])`);await p.waitForTimeout(800);await p.screenshot({path:O+tag+'2.png'});
await at(.45);await p.waitForTimeout(600);await p.screenshot({path:O+tag+'3.png'});for(const k of ['red','green'])await p.click(`label:has(input[value=${k}])`);
await at(.95);await p.waitForTimeout(800);await p.screenshot({path:O+tag+'4.png'});
await p.evaluate(()=>{document.querySelector('.lift').style.height='100vh';document.querySelectorAll('img').forEach(i=>i.loading='eager')});await p.waitForTimeout(600);await p.screenshot({path:O+tag+'f.png',fullPage:true});
console.log(tag,await p.evaluate(()=>document.documentElement.scrollWidth+'/'+innerWidth));await c.close()};
await Promise.all([go({width:1440,height:900},'d',''),go({width:390,height:760},'m',process.argv[2]||'')]);await b.close()})()
