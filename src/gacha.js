// Cosmetic effects never consume a game roll. Times are in milliseconds.
const reveals=[
 {open:1040, glyph:'✧', count:9,  rise:[], melody:[67,72], message:'Fからの大逆転、ここからが勝負！'},
 {open:1130, glyph:'✦', count:13, rise:[67], melody:[67,71,74], message:'小さな一歩が、未来を変える。'},
 {open:1230, glyph:'❖', count:16, rise:[64,69], melody:[69,76,73,81], message:'次は撮影。笑顔で第一印象を磨こう！'},
 {open:1360, glyph:'✶', count:20, rise:[67,72,76], melody:[72,76,79,76,84], message:'チャンス到来！ 自分らしく始めよう。'},
 {open:1530, glyph:'★', count:25, rise:[66,71,75,78,83], melody:[71,75,78,83,82,87], message:'好スタート！ 撮影でAを狙おう。'},
 {open:1760, glyph:'♥', count:31, rise:[65,69,72,76,77,81], melody:[69,72,77,81,84,89], message:'あと一歩で最高ランク。撮影に期待！'},
 {open:2050, glyph:'✦', count:42, rise:[60,64,67,71,74,76,79,83,86,91], melody:[67,72,76,79,84,88,91], message:'最高のSランク！ いよいよ運命の出会いへ。'}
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
 stopSounds();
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
   <div class="fate-stats"><div class="fate-job">職業<b>${esc(p.job)}</b></div>
    <div>年齢<b>${p.age}歳</b></div><div>身長<b>${p.height}cm</b></div><div>年収<b>${p.salary}万円</b></div>
   </div>
   ${key('welcome','相談所へ行く '+icon('next'),'pink drawcta')}
  </div>
 </section>`
}

// Musical pitches use MIDI note numbers. All offsets below are in seconds.
function drawChime(level,revealed){
 const {open,rise,melody}=reveals[level],split=open/1000;
 playEffect(({tone,air,bell,chord})=>{
  if(!revealed){
   // Ratchet on the crank, then the drop and the two contacts in capsule-drop.
   tone(0,290,95,.16,.19,'triangle');
   [0,.085,.159,.222,.276,.322,.364].forEach((t,i)=>{
    const pan=i%2?.22:-.22;
    air(t,2600+i*280,730,.053,.32,.001,pan);
    tone(t,610+i*67,350+i*27,.051,i%2?.091:.125,'triangle',pan);
    // Lighter return click on the other side of the mechanism.
    air(t+.026,1540,3500,.038,.22,.001,-pan);
    tone(t+.026,i%2?460:387,240,.072,.064,'triangle',-pan)
   });
   air(.35,2900,480,.3,.18,.145);
   tone(.38,870,246,.28,.064,'sine',0,.08);
   tone(.606,320,72,.272,.22);air(.606,1580,440,.096,.34);
   tone(.618,642,320,.105,.104,'triangle');
   tone(.811,461,308,.11,.106,'triangle');air(.81,2400,870,.066,.19);
   // The seam grows brighter, then everything goes quiet before the shell splits.
   const hold=level===MAX_TIER?.18:.075,span=split-.84-hold;
   rise.forEach((n,i)=>bell(.84+span*i/rise.length,n,Math.min(.22,span*(1-i/rise.length)),.065,i%2?.4:-.4));
   if(level>=3)air(.84,510,4700,span,.101,span*.75);
   if(level===5){
    tone(.942,190,95,.174,.166);tone(1.104,203,114,.211,.127)
   }
   if(level===MAX_TIER)chord(.87,[43,55,62],.88,.062);
   tone(split,310,82,.24,.19,'triangle');
   tone(split+.016,550,1370,.16,.1);
   air(split,3900,810,.135,.36,.002,-.28);
   air(split+.052,1030,5400,.22,.23,.014,.33);
   return
  }
  // The last note and the bass land with the badge in stamp-rank.
  const stamp=.42;
  melody.forEach((n,i)=>{
   const t=stamp*i/(melody.length-1),last=i===melody.length-1;
   bell(t,n,last?.28+level*.108:.235+level*.035,last?.129:.1,(i%2?1:-1)*level*.069)
  });
  tone(stamp,218,76,.16+level*.028,.12+level*.012);
  if(level>=2){
   const harmony=[null,null,[57,64],[48,60,67],[47,59,66,75],[41,53,60,69],[36,48,55,64,71]];
   chord(stamp,harmony[level],.36+level*.102,.062)
  }
  if(level>=4){
   air(.305,780,6200,.46,.137,.118);
   // Foil sweep (B), paired hearts (A), and a second answering phrase for S.
   if(level===4)[90,87,95].forEach((n,i)=>bell(.585+i*.105,n,.44+i*.069,.061,i%2?.56:-.56));
   if(level===5){
    [.67,.895].forEach((t,i)=>{
     const side=i?.43:-.43;
     tone(t,231,101,.26,.177);
     bell(t,81+i*3,.68,.09,side);bell(t+.041,89+i*4,.75,.065,side)
    })
   }
   if(level===MAX_TIER){
    chord(0,[43,55,62,71],.49,.055);
    chord(.755,[43,55,62,69],.57,.06);
    [88,91,93,91,96].forEach((n,i)=>bell(.585+i*.13,n,.49+i*.076,.069,i%2?.58:-.58));
    // Second downbeat. Hold a warm C6 under a cascade of high notes.
    air(.82,540,7100,.92,.1,.273);
    tone(1.091,156,64,.55,.18);
    chord(1.1,[48,55,60,64,69,76],.97,.069);
    bell(1.105,84,.98,.113);
    [100,96,93,91,88,84,91,96].forEach((n,i)=>bell(1.16+i*.052,n,.47,.041-i*.003,.7-i*.2))
   }
  }
 })
}
