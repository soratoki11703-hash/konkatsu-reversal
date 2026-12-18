// Each milestone is read at the player's pace, independently of game time.
const filmCaptions={
 confession:'夕暮れの海辺',return:'ふたりの思い出の海辺',proposal:'街の灯りを望むテラス',
 chapel:'月明かりのチャペル',hands:'夕日の中で重なるふたりの手',ring:'ケースの中の婚約指輪',
 letter:'封ろうをした手紙',roses:'赤いバラの花束'
};
function illustratedStory(game){
 const partner=current(game),proposal=game.phase==='engaged';
 const [him,her]=female(game)?[partner,game.player]:[game.player,partner];
 const day=proposal?game.day:game.autoStory?.from??game.day;
 const location=!proposal?'confession':game.plan===0?'return':game.plan===3?'chapel':'proposal';
 const ring=proposal&&(female(game)||game.ring>0);
 const detail=!proposal?'hands':game.plan===1?'roses':game.plan===0||!ring?'letter':'ring';
 const action=!proposal?'気持ちを伝える':ring?'片ひざをついて指輪を差し出す':'片ひざをついて手紙とバラを差し出す';
 const pair=sceneKeys(him,her,location,ring);
 // Pre-catalogue players have no matching pose. Never substitute a stranger.
 const legacy=!castIds[him.cast]||!castIds[her.cast];
 const caption=filmCaptions[location]+(legacy?'':'で、'+him.name+'が'+her.name+'に'+action);
 const lines=proposal?[
  ['これからも、隣にいてほしい。','結婚してください。'],
  ['はい。','一緒に、幸せになろうね。'],
  ring?['ふたりは、結婚を約束した。']:['ふたりは結婚を約束した。','指輪は今度、一緒に選びに行く。']
 ]:[
  ['好きです。','僕と、付き合ってください。'],
  ['はい。','私も、好きです。'],
  ['恋人になった帰り道、','ふたりは初めて手をつないだ。']
 ];
 return {day,proposal,location,title:proposal?'プロポーズ':'告白',names:him.name+'と'+her.name,pages:[
  {keys:pair,caption,speaker:him.name,lines:lines[0]},
  {keys:pair,caption,speaker:her.name,lines:lines[1]},
  {keys:[detail],caption:filmCaptions[detail],speaker:him.name+' ＆ '+her.name,lines:lines[2]}
 ]}
}
let openStory=null;
function finishCinema(){
 const film=$('cinema');
 if(!film.open)return;
 openStory=null;
 film.onkeydown=film.oncancel=null;
 stopSounds();film.close();film.replaceChildren()
}
function toggleIllustration(){
 if(!openStory)return;
 const film=$('cinema'),view=film.querySelector('.film-view');
 openStory.artOnly=!openStory.artOnly;
 film.classList.toggle('art-only',openStory.artOnly);
 view.setAttribute('aria-pressed',String(openStory.artOnly));
 view.textContent=openStory.artOnly?'会話に戻る':'絵だけ見る';
 if(openStory.artOnly)view.focus({preventScroll:true});
 else film.querySelector('.film-next').focus({preventScroll:true})
}
function showIllustration(story,panel){
 // Cache only this couple's artwork. If another page or game is opened
 // during image decoding, the previous request cannot replace the new one.
 const film=$('cinema'),target=film.querySelector('.film-picture');
 const id=panel.keys.join('/');
 if(story.image===id)return;
 story.image=id;
 if(!story.cache.has(id)){
  const render=async()=>{
   let images;
   try{images=await Promise.all(panel.keys.map(loadIllustration))}
   catch{images=[await loadIllustration(story.book.pages[2].keys[0])]}
   const art=document.createElement('canvas');
   composeIllustration(art,images,story.book.location);
   art.className='film-still';
   art.style.setProperty('--ratio',art.width/art.height);
   const bleed=document.createElement('canvas');
   bleed.width=64;bleed.height=64;
   bleed.getContext('2d').drawImage(art,0,0,64,64);
   bleed.className='film-bleed';
   return [bleed,art]
  };
  story.cache.set(id,render())
 }
 story.cache.get(id).then(layers=>{
  if(story!==openStory||story.image!==id)return;
  target.replaceChildren(...layers);
  target.setAttribute('aria-label',panel.caption);
  target.dataset.illustration=id
 }).catch(()=>{
  if(story!==openStory||story.image!==id)return;
  target.textContent=panel.caption
 })
}
function turnCinema(step){
 if(!openStory)return;
 if(openStory.artOnly){toggleIllustration();return}
 const {book,page}=openStory;
 const index=Math.max(0,page+step);
 if(index>=book.pages.length){finishCinema();return}
 openStory.page=index;
 const film=$('cinema'),panel=book.pages[index];
 showIllustration(openStory,panel);
 film.querySelector('.film-words').innerHTML=
  '<div class="film-speaker">'+esc(panel.speaker)+'</div>'+
  '<div class="film-line">'+panel.lines.map(esc).join('<br>')+'</div>';
 const back=film.querySelector('.film-prev'),next=film.querySelector('.film-next');
 if(index===0&&document.activeElement===back)next.focus({preventScroll:true});
 back.disabled=index===0;
 film.querySelector('.film-index').textContent='0'+(index+1)+'  /  0'+book.pages.length;
 next.innerHTML=(index===book.pages.length-1?'読み終える':'次へ')+icon('next')
}
function playCinema(replay=false){
 const film=$('cinema');
 if(!film||film.open||!['engaged','exclusive'].includes(s.phase)||!current(s))return;
 if(!replay&&window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  sound(s.phase==='engaged'?'ring':'photo');return
 }
 const book=illustratedStory(s);
 openStory={book,page:0,cache:new Map(),artOnly:false};
 film.classList.remove('art-only');
 film.setAttribute('aria-label',book.title);
 film.innerHTML='<div class="film-names">'+esc(book.names)+'</div>'+
  '<div class="film-page"><div class="film-picture" role="img"></div>'+
  '<div class="film-words" aria-live="polite" aria-atomic="true"></div></div>'+
  '<div class="film-heading"><span class="film-date">'+book.day+'日目</span>'+book.title+'</div>'+
  '<div class="film-nav">'+btn('prevFilm',icon('next')+'戻る','film-prev')+
  '<span class="film-index"></span>'+btn('nextFilm','','film-next',false,'autofocus')+'</div>'+
  '<div class="film-tools">'+btn('viewArt','絵だけ見る','film-view',false,'aria-pressed="false"')+
  btn('skipFilm','スキップ','film-skip')+'</div>';
 turnCinema(0);
 film.querySelector('.film-page').onclick=()=>turnCinema(1);
 film.oncancel=e=>{e.preventDefault();if(openStory?.artOnly)toggleIllustration();else finishCinema()};
 film.onkeydown=e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();turnCinema(e.key==='ArrowRight'?1:-1)
  }
 };
 film.showModal();
 stopSounds();scoreCinema(book.proposal)
}
