// Cosmetic effects never consume a game roll. Times are in milliseconds.
const reveals=[
 {open:1040, glyph:'✧', count:9,  notes:[392,523], message:'Fからの大逆転、ここからが勝負！'},
 {open:1130, glyph:'✦', count:13, notes:[392,494,587], message:'小さな一歩が、未来を変える。'},
 {open:1230, glyph:'❖', count:16, notes:[440,554,659,880], message:'次は撮影。笑顔で第一印象を磨こう！'},
 {open:1360, glyph:'✶', count:20, notes:[523,659,784,1047], message:'チャンス到来！ 自分らしく始めよう。'},
 {open:1530, glyph:'★', count:25, notes:[494,622,740,988,1245], message:'好スタート！ 撮影でAを狙おう。'},
 {open:1760, glyph:'♥', count:31, notes:[523,659,784,988,1047,1319], message:'あと一歩で最高ランク。撮影に期待！'},
 {open:2050, glyph:'✦', count:42, notes:[523,659,784,1047,1319,1568,2093], message:'最高のSランク！ いよいよ運命の出会いへ。'}
];
let drawing=null;
const crown='<svg class="fate-crown" viewBox="0 0 84 47" fill="#ffe58b" stroke="#aa641b" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M15 39 7 12 27 24 42 5 57 24 77 12 69 39Z"/><path d="M15 36H69V43H15Z" fill="#fff1b7"/><circle cx="7" cy="10" r="4"/><circle cx="77" cy="10" r="4"/><circle cx="42" cy="5" r="4"/><path d="M42 16 48 24 42 32 36 24Z" fill="#ff6382"/></svg>';

function stardust(level){
 const {count,glyph}=reveals[level];
 return '<div class="stardust" aria-hidden="true">'+seq(count).map(i=>{
   const theta=2*Math.PI*i/count, r=36+i*13%22;
   const x=(Math.cos(theta)*r).toFixed(2),y=(Math.sin(theta)*r).toFixed(2);
   return `<i style="--dx:${x}%;--dy:${y}%;--lag:${i*47%240}ms;--size:${11+i*11%19}px">${i%3?glyph:'✧'}</i>`
 }).join('')+'</div>'
}
function playDraw(game){
 if(drawing)return;
 // Persist the result on the first press. Reloading or skipping cannot redraw.
 saveRun(game);
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
   s=game;render();drawChime(s.birth,true);return
 }
 const level=game.birth, open=reveals[level].open;
 drawing={game,timer:setTimeout(()=>finishDraw(false),open+275)};
 const box=document.querySelector('.drawbox');
 box.inert=true;box.classList.add('rolling');
 head();
 $('stage').insertAdjacentHTML('beforeend',`
 <section class="draw-show rarity-${level}" style="--open:${open}ms" aria-label="運命ガチャ 抽選中">
  <div class="capsule-scene" aria-hidden="true">
   <div class="orbit"></div><div class="orbit inner"></div>
   <div class="capsule">
    <div class="capsule-body"><div class="lid"></div><div class="cup"></div><div class="seal">${heart}</div></div>
   </div>
   <div class="light-seam"></div>
   ${stardust(level)}
  </div>
  ${btn('reveal','演出をスキップ '+icon('next'),'skip-draw')}
 </section>`);
 document.querySelector('.skip-draw').focus({preventScroll:true});
 drawChime(level,false)
}
function finishDraw(skipped){
 if(!drawing)return;
 clearTimeout(drawing.timer);
 s=drawing.game;drawing=null;
 if(skipped)stopSounds();
 render();
 if(!skipped){
   document.body.classList.add('just-drawn');
   drawChime(s.birth,true)
 }
 document.querySelector('[data-a="welcome"]').focus({preventScroll:true})
}
function openingNote(game){
 const cast=game.player.cast;
 return castRanks[cast]===game.birth?castData[cast][3]:'旧版で引いたときの初期ランクを引き継いでいます。'
}
function drawn(){
 const p=s.player, level=s.birth, rankName=RANK[level];
 return `<section class="fortune rarity-${level}" aria-label="ガチャ結果">
  <div class="fate-bg" aria-hidden="true"></div>
  <div class="fate-label">02　／　写真の初期ランク</div>
  <div class="fate-frame">
   ${stardust(level)}
   <div class="fate-portrait">
    ${pic(p,'life','neutral','before')}
    <span class="filigree" aria-hidden="true"></span>
    <span class="medal" aria-label="${rankName}ランク">${level===MAX_TIER?crown:''}<b>${rankName}</b><small>RANK</small></span>
   </div>
  </div>
  <div class="fate-panel">
   <h1>${esc(p.name)}<small>さん</small></h1>
   <div class="shot-note">${openingNote(s)}</div>
   <p>${reveals[level].message}</p>
   <div class="fate-stats">${[['年齢',p.age+'歳'],['年収',p.salary+'万円'],['身長',p.height+'cm'],['職業',p.job]].map(([k,v])=>`<div>${k}<b>${v}</b></div>`).join('')}</div>
   ${key('welcome','相談所へ行く '+icon('next'),'pink drawcta')}
  </div>
 </section>`
}

// A short wind-up, a gap just before opening, then the rank's own cadence.
function drawChime(level,revealed){
 const {open,notes}=reveals[level];
 if(!revealed){
   const clicks=[196,247,294,392,523];
   const rise=notes.slice(0,level+1);
   playNotes(clicks.map((hz,i)=>[i*.081,hz,.085,.035,'triangle'])
     .concat(rise.map((hz,i)=>[.54+i*.132,hz,.21,.043,'sine']),
       [[open/1000,196,.36,.07,'triangle']]));
   return
 }
 const score=notes.map((hz,i)=>[i*.075,hz,.42,.057,'sine']);
 if(level>=4){
   const end=(notes.length-1)*.075;
   for(const hz of notes.slice(0,3))score.push([end,hz/2,.72,.045,'triangle']);
   if(level===MAX_TIER)score.push([end+.16,1568,.5,.032,'sine'],[end+.27,2093,.8,.03,'sine'])
 }
 playNotes(score)
}
