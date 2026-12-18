// Optional Playwright smoke test. Run from the repository root after building.
// node tests/portrait.cjs [url or local] [375x550m,390x664f,430x820m,1440x810f]
// SAFE=47,34 simulates the top and bottom safe areas with Chromium.
// RESIZE=110 expands the browser bars. EXTRA=1 tests extra tabs and dialogs.
// MOTION=1 also checks the gacha animation. WEBKIT=1 runs WebKit.
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const {chromium,webkit}=require('playwright');
const game=pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const launch=()=>process.env.WEBKIT?webkit.launch():chromium.launch({channel:process.env.CHROME_CHANNEL});
const target=process.argv[2]&&process.argv[2]!=='local'?process.argv[2]:game;
const cases=(process.argv[3]||'375x550m,390x664f,430x820m,1440x810f').split(',');
const callback=async (browser,spec)=>{
 const [,w,h,g='m']=spec.match(/(\d+)x(\d+)([mf])?/);
 const p=await browser.newPage({viewport:{width:+w,height:+h},reducedMotion:'reduce',isMobile:+w<980,hasTouch:+w<980});
 const issues=[];
 p.on('pageerror',e=>issues.push(e.message));
 p.setDefaultTimeout(12000);p.setDefaultNavigationTimeout(90000);
 try{
 if(process.env.SAFE&&!process.env.WEBKIT&&+w<980){
   const [top,bottom]=process.env.SAFE.split(',').map(Number);
   const session=await p.context().newCDPSession(p);
   await session.send('Emulation.setSafeAreaInsetsOverride',{insets:{top,bottom,topMax:top,bottomMax:bottom}});
 }
 await p.addInitScript(seed=>{
   crypto.getRandomValues=arr=>{arr[0]=seed;return arr};
   localStorage.setItem('konkatsu-reversal:1sound','false');
 },g==='m'?136:4);
 await p.goto(target);
 await p.evaluate(()=>{
   const get=()=>JSON.parse(localStorage.getItem('konkatsu-reversal:1run'));
   const current=()=>document.querySelector('dialog[open]')||document;
   const visible=e=>{
     if(!e.getClientRects().length||getComputedStyle(e).visibility==='hidden'||e.closest('[inert]'))return false;
     let ancestor=e.parentElement;
     while(ancestor){
      if(ancestor.matches('details:not([open])')&&!ancestor.querySelector(':scope>summary')?.contains(e))return false;
      ancestor=ancestor.parentElement;
     }
     return !e.checkVisibility||e.checkVisibility({contentVisibilityAuto:true,opacityProperty:true,visibilityProperty:true});
   };
   const controls=()=>[...current().querySelectorAll('button,a[href],input,summary,select')].filter(visible);
   const find=key=>controls().find(e=>key.endsWith('*')?e.dataset.a?.startsWith(key.slice(0,-1)):e.dataset.a===key);
   const click=(k,ifAvailable=false)=>{
     const e=find(k);
     if(!e||e.disabled){
       if(ifAvailable)return false;
       throw Error('Missing or disabled '+k+' at '+document.body.className+', controls '+controls().map(t=>t.dataset.a).join(','));
     }
     e.click();return true;
   };
   const measures=()=>{
    const root=current(),isDoc=root===document;
    const dw=document.documentElement;
    const frame=isDoc?dw:root;
    const safe=document.createElement('div');
    safe.style.cssText='position:fixed;pointer-events:none;visibility:hidden;top:env(safe-area-inset-top,0px);bottom:env(safe-area-inset-bottom,0px)';
    document.body.appendChild(safe);
    const bounds=safe.getBoundingClientRect();
    safe.remove();
    const view={x:innerWidth,y:bounds.bottom,top:bounds.top};
    const actions=controls();
    let top=0,right=0,bottom=0,left=0,bad=[],overlap=[];
    const elements=new Set();
    for(const e of actions){
     const r=e.getBoundingClientRect();
     if(!r.width||!r.height)continue;
     if(r.top<view.top-1||r.left< -1||r.right>view.x+1||r.bottom>view.y+1)bad.push(e.dataset.a||e.tagName);
     top=Math.max(top,view.top-r.top);bottom=Math.max(bottom,r.bottom-view.y);
     left=Math.max(left,-r.left);right=Math.max(right,r.right-innerWidth);
     if(!e.disabled){
       const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
       if(hit&&!e.contains(hit)&&!hit.contains(e))overlap.push(e.dataset.a||e.tagName);
     }
     for(let x=e.parentNode;x&&x!==root&&x!==dw;x=x.parentNode)elements.add(x)
    }
    const nested=[];
    for(const x of elements){
      if(!x.tagName||x===document.body||x.clientHeight<=0)continue;
      const style=getComputedStyle(x),v=x.scrollHeight-x.clientHeight;
      if(v>2&&/auto|scroll/.test(style.overflowY))nested.push((x.id||x.className||x.tagName)+'+'+v)
    }
    // The story has a deliberate overscan underlay. Measure the controls rather than that decorative canvas.
    const canvas=frame.id==='cinema'&&getComputedStyle(frame).overflow==='hidden';
    const dx=canvas?0:Math.max(0,frame.scrollWidth-frame.clientWidth);
    const dy=canvas?0:Math.max(0,frame.scrollHeight-frame.clientHeight);
    const textOff=[];
    const walker=document.createTreeWalker(isDoc?document.body:frame,NodeFilter.SHOW_TEXT);
    let node;
    while(node=walker.nextNode()){
      if(!node.data.trim())continue;
      const parent=node.parentElement;
      if(!parent||parent.closest('script,style,svg,dialog:not([open]),[aria-hidden=true],.film-names')||!visible(parent))continue;
      const range=new Range();
      range.selectNodeContents(node);
      const r=range.getBoundingClientRect();
      if(r.width===0||r.height===0)continue;
      if(r.left< -2||r.top<view.top-2||r.right>view.x+2||r.bottom>view.y+2){
       textOff.push([parent.className||parent.tagName,node.data.trim().slice(0,10)]);if(textOff.length>2)break
      }
    }
    const scroll=Math.max(scrollY,scrollX,frame.scrollTop);
    const x=Math.round(Math.max(left,right));const y=Math.round(Math.max(top,bottom));
    const rect=Math.max(...actions.map(el=>el.getBoundingClientRect().bottom));
    const minText=actions.filter(e=>e.innerText?.trim()).reduce((n,e)=>Math.min(n,parseFloat(getComputedStyle(e).fontSize)*(e.getBoundingClientRect().width/e.offsetWidth)),99);
    return {dx,dy,x,y,textOff,bad:bad.slice(-3),overlap:overlap.slice(-3),nested,scroll,room:Math.round(view.y-rect),minText:Math.round(minText*10)/10,scope:isDoc?'doc':root.id,view};
   };
   window.probe={get,find,click,measures,controls};
 });
 const failBy={},samples={};let count=0;
 const short=async phase=>{
  if(!process.env.RESIZE)return;
  await p.setViewportSize({width:+w,height:+h-Number(process.env.RESIZE)});await shot(phase+'-short');
  await p.setViewportSize({width:+w,height:+h});await shot(phase+'-restored');
 };
 const exec=fn=>p.evaluate(fn);
 const cmd=(k,optional=false)=>p.evaluate(([k,optional])=>probe.click(k,optional),[k,optional]);
 const close=()=>p.evaluate(()=>{if(!probe.click('close',true))document.querySelector('dialog[open]')?.close()});
 const shot=async phase=>{
  count++;
  const data=await p.evaluate(async()=>{await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return probe.measures()});
  const {x,y,dx,dy,bad,overlap,nested,scroll,room,scope,view,minText,textOff}=data;
  const defects=[dx>1?'wide+'+dx:'',dy>1?'tall+'+dy:'',x>1?'offX+'+x:'',y>1?'offY+'+y:'',scroll>1?'scrolled+'+scroll:'',bad.length?'off('+bad+')':'',overlap.length?'covered('+overlap+')':'',nested.length?'nested('+nested+')':''].filter(Boolean);
  if(!bad.length&&textOff.length)defects.push('text-out('+textOff+')');
  if(defects.length){
   const amount=dx+dy+x+y+scroll+overlap.length+nested.length;
   if(!failBy[phase]||failBy[phase].amount<amount)failBy[phase]={amount,text:phase+' '+defects.join(' ')};
  }
  if(!samples[phase]||samples[phase].room>room)samples[phase]={phase,room,minText};
 };
 try{
 await shot('home');await cmd('help');await shot('help');
 const extra=process.env.EXTRA;
 const ratingDetails=async phase=>{
  if(!extra)return;
  const details=()=>p.evaluate(()=>{const el=document.querySelector('#dialog[open] .rating-habits summary');if(el)el.click();return !!el});
  if(await details()){await shot(phase+'-details');await details()}
 };
 if(extra){
  const chapters=await exec(()=>probe.controls().map(el=>el.dataset.a).filter(a=>a?.startsWith('chapter/')));
  for(const chapter of chapters){
   await cmd(chapter);await shot(chapter.replace('/','-'));await cmd('help')
  }
  await cmd('ranking');await shot('ranking');await ratingDetails('ranking');
  await cmd('bookm/1');await shot('ranking-next');
  await cmd('book/f0');await shot('ranking-female');await close();await cmd('help');
  if(await cmd('settings',true))await shot('settings');
 }
 await close();
 await cmd('new/'+g);await shot('lottery');
 if(process.env.MOTION)await p.emulateMedia({reducedMotion:'no-preference'});
 await cmd('draw/'+g);
 if(process.env.MOTION){await p.waitForTimeout(610);await shot('opening');await p.emulateMedia({reducedMotion:'reduce'})}
 if(await exec(()=>!!probe.find('reveal')))await cmd('reveal');
 await shot('drawn');
 const inline=async(selector,name)=>{
  if(!await p.evaluate(s=>{const el=document.querySelector(s);if(!el?.getClientRects().length)return false;el.click();return true},selector))return;
  await shot(name);
  await p.evaluate(s=>{const open=document.querySelector('dialog[open]');if(open&&s.startsWith('#stage')){open.close();return}document.querySelector(s)?.click()},selector);
 };
 await inline('#stage .rating-habits summary','drawn-open');
 await cmd('welcome');await shot('welcome');await cmd('shoot');await shot('profile');
 await short('profile');
 if(await cmd('age/all',true)){await shot('profile-all');await cmd('age/near')}
 if(await cmd('prepare',true))await shot('prepared');
 if(await cmd('self',true)){
  await shot('self');await ratingDetails('self');
  if(extra&&await cmd('self/detail',true))await shot('self-detail');
  await close();
 }
 await cmd('find');await shot('board');await short('board');
 if(await cmd('zoom/0',true)){
  await shot('zoom');
  if(extra&&await cmd('rating/0',true)){await shot('rating');await ratingDetails('rating')}
  await close();
 }
 if(await exec(()=>!!probe.find('browse/1'))){
  const size=await exec(()=>probe.get().people.length);
  await cmd('pick/0');
  for(let index=1;index<Math.ceil(size/3);index++){
   await cmd('browse/'+index);await shot('board-page-'+(index+1));
   if(!await p.evaluate(i=>!!probe.find('pick/'+(3*i)),index))throw Error('Page did not change '+index);
  }
  await cmd('pick/'+(size-1));
  if(!await p.evaluate(size=>probe.get().selected.join(',')==='0,'+(size-1),size))throw Error('Selection lost across pages');
  await cmd('pick/'+(size-1));
  for(let index=Math.ceil(size/3)-2;index>=0;index--)await cmd('browse/'+index);
  await cmd('pick/0');
 }
 for(let i=0;i<3;i++)await cmd('pick/'+i);
 await shot('selected');await cmd('meet');await shot('meet');
 for(let i=0;i<3;i++)await cmd('want/'+i,true);
 await shot('want');await cmd('reply');await shot('letter');await cmd('hub');await shot('hub');
 if(await cmd('person/2',true)){
  await shot('other-contact');
  if(!await exec(()=>!!probe.find('place/2')))throw Error('Selected person not active');
  await cmd('person/0');
 }
 if(await cmd('stages',true)){await shot('stages');await close()}
 if(await cmd('memo/*',true)){
  await shot('memo');
  if(extra&&await cmd('clues/*',true))await shot('clues');
  await close();
 }
 if(await cmd('split/*',true)){await shot('confirm-split');await close()}
 const cinema=async label=>{
   if(!await exec(()=>document.querySelector('#cinema').open))await cmd('film');
   for(let k=1;k<=3;k++){
     await p.waitForFunction(()=>document.querySelector('#cinema .film-still')!==null);
     await shot(label+'-film');
     await cmd('nextFilm');
   }
   await shot(label);
 };
 let t=0;
 for(let i=1;i<=7;i++){
  const phase=await exec(()=>probe.get().phase);
  if(phase==='propose')break;
  if(phase==='hub'){await shot(i===4?'steady-hub':i===5?'auto-hub':'hub');await cmd('place/*')}
  await shot('place');await cmd('date/0');await shot('intro');await cmd('talk');
  for(let k=0;k<3;k++){
   await shot('talk');t++;
   if(i===5&&k===1&&await cmd('memo/*',true)){await shot('memo-late');await close()}
   if(k===0&&await cmd('hint',true)){await shot('hint');if(await exec(()=>!!document.querySelector('dialog[open]')))await close()}
   const card=await exec(()=>{const d=probe.get().date;return d.cards[d.step]});
   const miss=i===1&&k===0||i===4&&card.kind==='memory';
   await cmd('say/'+(miss?card.bad:card.aim));await shot(miss?'miss':'reply');
   if(miss&&await cmd('repair',true))await shot('repair');
   if(miss&&await cmd('exchange',true)){await shot('exchange');await close()}
   await cmd('next');
  }
  await shot('recap');
  if(await cmd('commit/*',true)){
   await shot('confirm-exclusive');await cmd('exclusive/*');await cinema('exclusive');await cmd('hub')
  } else await cmd('after');
 }
 await shot('propose');await short('propose');
 if(g==='m'){
  const plan=await exec(()=>{const s=probe.get();return (s.people.find(c=>c.id===s.focus).wish+1)%4});
  await cmd('plan/'+plan,true);
 }
 await cmd('yes');
 if(await exec(()=>probe.get()?.phase==='propose')){await shot('review');await cmd('yes')}
 await cinema('engaged');await cmd('result');
 if(!await exec(()=>document.body.classList.contains('end')))throw Error('not at final CTA');
 if(!await exec(()=>probe.find('opposite').getBoundingClientRect().bottom<=innerHeight&&document.querySelector('.contact .booking')))throw Error('Result or agency action missing');
 await cmd('reflection');await shot('reflection');await close();
 await cmd('history/0');await shot('history');if(await cmd('history/1',true))await shot('history-next');await close();
 await cmd('home');await shot('home-after');
 if(t<15)throw Error('incorrect turn count '+t);
 }catch(e){issues.push(e.message.split('\n').slice(0,2).join(' '))}
 const fails=Object.values(failBy).map(x=>x.text).join(' | ');
 console.log(spec,count+' frames',Object.keys(failBy).length+' overflow phases',issues.join('\n')||'game complete',fails);
 if(process.env.ALL)console.table(Object.values(samples));
 if(issues.length||fails)process.exitCode=1;
 }finally{await p.close()}
};
(async()=>{const browser=await launch();try{await Promise.all(cases.map(x=>callback(browser,x)))}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
