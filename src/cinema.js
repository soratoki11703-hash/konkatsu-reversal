// A five-second scene plays over the already-saved milestone. Its timeline
// owns no game state, so replay, skip and resize cannot advance the calendar.
let cinemaFrame=0;
function finishCinema(){
 const film=$('cinema');
 if(!film.open)return;
 cancelAnimationFrame(cinemaFrame);cinemaFrame=0;
 stopSounds();
 film.close();film.replaceChildren()
}
function scoreCinema(engaged){
 // Original bell melody with sustained arpeggios under the reveal.
 const chords=engaged?[[196,247,294],[220,277,330],[147,220,294],[196,247,392]]:
  [[175,220,262],[196,247,294],[165,196,247],[131,196,262]];
 const melody=engaged?[587,740,880,988,1175,1480,1319,1175,1568]:[523,659,784,880,1047,1319,988,784,1047];
 const notes=[];
 chords.forEach((ch,i)=>ch.forEach((hz,j)=>notes.push([i*1.13+j*.1,hz,1.85,.027,'sine'])));
 melody.forEach((hz,i)=>{
  const time=[.07,.42,.87,1.42,1.92,2.07,2.38,3.04,3.65][i];
  notes.push([time,hz,1.54,.042,'sine'],[time+.006,hz*2,.45,.008,'sine'])
 });
 playNotes(notes)
}
function filmJewel(engaged){
 const bands=[-1,1].map(dir=>`<g transform="translate(${80+dir*22} 58) rotate(${dir*26})">
  <ellipse rx="32" ry="39" stroke="#884716" stroke-width="12"/>
  <ellipse rx="32" ry="39" stroke="url(#metal)" stroke-width="10"/>
  <ellipse rx="35" ry="42" stroke="#fffae3" stroke-width="1.5"/>
 </g>`).join('');
 return `<svg class="film-jewel" viewBox="0 0 160 112" fill="none" aria-hidden="true">
  <defs>
   <linearGradient id="metal" x2=".85" y2="1"><stop stop-color="#fffbd8"/><stop offset=".2" stop-color="#dd8326"/><stop offset=".4" stop-color="#fffddb"/><stop offset=".69" stop-color="#e2972c"/><stop offset=".84" stop-color="#fffbbb"/><stop offset="1" stop-color="#efa13a"/></linearGradient>
   <linearGradient id="ruby" x2=".45" y2="1"><stop stop-color="#ffdae6"/><stop offset=".36" stop-color="#ff6990"/><stop offset="1" stop-color="#a2124f"/></linearGradient>
  </defs>
  ${engaged?bands+`<path d="M91 12L104 3L124 6L132 20L104 39Z" fill="#e7ffff" stroke="#d09255" stroke-width="2"/>
   <path d="M91 12L106 16L104 39ZM106 16L120 17L124 6ZM120 17L132 20L104 39Z" fill="#8fcbef"/><path d="M106 16L120 17L104 39Z" fill="#c8e6ff"/>`:
   '<path d="M80 103C46 81 12 58 20 28C27 0 63 2 80 27C97 2 133 0 140 28C148 58 114 81 80 103Z" fill="url(#ruby)" stroke="url(#metal)" stroke-width="6"/><path d="M34 39Q34 18 56 21" stroke="#fff2ed" stroke-width="6" stroke-linecap="round"/>'}
  <path class="jewel-star" fill="white" d="M120 0Q121 18 140 20Q121 22 120 42Q118 22 100 20Q118 18 120 0Z"/>
 </svg>`
}
function filmParticles(canvas,engaged){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,m=Math.min(w,h);
 const rnd=prng(engaged?173:601);
 const pieces=seq(83).map(()=>({x:rnd(),y:rnd(),speed:.08+.21*rnd(),r:.005+rnd()*.011,a:6.28*rnd()}));
 return seconds=>{
  ctx.clearRect(0,0,w,h);
  for(let i=0;i<pieces.length;i++){
   const p=pieces[i],t=p.a+seconds*(p.speed*9+1),size=m*p.r;
   const x=p.x*w+.062*m*Math.sin(.7*t),y=((p.y+seconds*p.speed)%1.1-.05)*h;
   const center=Math.abs(x-w*.5)<w*.32&&Math.abs(y-h*.5)<h*.24;
   ctx.save();ctx.translate(x,y);ctx.rotate(t*.62);
   ctx.scale(size*Math.cos(t),size);ctx.globalAlpha=center ? .18 : .5+p.speed;
   ctx.fillStyle=engaged?['#fff4a3','#fff','#ffce61'][i%3]:['#fff1f2','#ffb9d1','#ffe5c4'][i%3];
   if(engaged&&i%3)ctx.fillRect(-.34,-.86,.68,1.72);
   else{
    ctx.beginPath();ctx.moveTo(0,1);ctx.bezierCurveTo(-1,-.1,-.51,-1.26,0,-.65);
    ctx.bezierCurveTo(.51,-1.26,1,-.1,0,1);ctx.fill()
   }
   ctx.restore()
  }
  const age=seconds-1.86;
  if(age<=0||age>2.45)return;
  const progress=1-Math.exp(-1.9*age);
  ctx.save();ctx.translate(w/2,h*.475);ctx.globalCompositeOperation='lighter';
  pieces.forEach((p,i)=>{
   const a=6.283*i/pieces.length,r=progress*(.38+p.speed)*m;
   const x=Math.cos(a)*r*1.23,y=Math.sin(a)*r*.86+age*age*m*.035;
   const size=m*(.0018+.003*p.x);
   ctx.globalAlpha=Math.max(0,1-age/2.45)*(.65+.35*Math.cos(6*age+p.a));
   ctx.fillStyle=i%2?'#ffc765':'#ffedd6';ctx.fillRect(x-size,y-3*size,2*size,6*size);
   ctx.fillRect(x-3*size,y-size,6*size,2*size)
  });
  ctx.restore()
 }
}
function playCinema(replay=false){
 const film=$('cinema'),engaged=s.phase==='engaged';
 if(!film||film.open||(!engaged&&s.phase!=='exclusive'))return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced&&!replay){sound(engaged?'ring':'photo');return}
 const c=current(s),day=engaged?s.day:s.autoStory?.from??s.day;
 const portrait=p=>'<div class="film-portrait">'+face(p,'happy','studio')+'</div>';
 const line=engaged?'これからも、隣にいてください。':'あなたと、もっと一緒にいたい。';
 film.className=engaged?'wedding':'twilight';
 film.innerHTML=`<canvas aria-hidden="true"></canvas><div class="film-shade"></div>
  <div class="film-first"><div>DAY ${day}</div><p>${line}</p></div>
  <div class="film-event">
   <div class="film-date">DAY ${day}</div>
   <div class="film-pair">${portrait(s.player)}${portrait(c)}${filmJewel(engaged)}</div>
   <div class="film-names">${esc(s.player.name)}<em>＆</em>${esc(c.name)}</div>
   <h2>${engaged?'婚約成立':'真剣交際スタート'}</h2>
   <div class="film-flourish">✦</div>
   <p>${engaged?'ふたりで歩む、これからの毎日。':'今日から、ふたりは恋人。'}</p>
  </div>
  <canvas aria-hidden="true"></canvas><div class="film-flare"></div>
  ${btn('skipFilm',reduced?'閉じる':('スキップ '+icon('next')),'film-skip')}
  <div class="film-clock"></div>`;
 film.showModal();
 const [back,front]=film.querySelectorAll('canvas');
 if(!back.getContext('2d')||!front.getContext('2d')){finishCinema();return}
 const start=performance.now();
 let scenery,particles,width=0,height=0;
 function frame(now){
  if(!film.open)return;
  const t=reduced?3.7:Math.max(0,(now-start)/1000);
  if(t>=5.6){finishCinema();return}
  const w=film.clientWidth,h=film.clientHeight;
  if(w&&h){
   if(w!==width||h!==height){
    width=w;height=h;
    const ratio=Math.min(window.devicePixelRatio||1,2,1600/Math.max(width,height));
    for(const el of [back,front]){
     el.width=Math.round(w*ratio);el.height=Math.round(h*ratio)
    }
    scenery=createScenery(back,engaged);particles=filmParticles(front,engaged)
   }
   scenery(t);particles(t)
  }
  if(!reduced)cinemaFrame=requestAnimationFrame(frame)
 }
 film.oncancel=e=>{e.preventDefault();finishCinema()};
 stopSounds();if(!reduced)scoreCinema(engaged);
 cinemaFrame=requestAnimationFrame(frame)
}
