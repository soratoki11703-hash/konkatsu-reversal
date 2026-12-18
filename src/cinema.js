// Story pages share the exact same portrait renderer as the date screens.
// Keep the original player reference for saves from before the 64-person cast.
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
 const last=ring&&detail!=='ring'?'ring':location;
 const lines=proposal?[
  ['これからも、隣にいてほしい。','結婚してください。'],
  ['はい。','一緒に、幸せになろうね。'],
  ring?['ふたりは、結婚を約束した。']:['ふたりは結婚を約束した。','指輪は今度、一緒に選びに行く。']
 ]:[
  ['好きです。','僕と、付き合ってください。'],
  ['はい。','私も、好きです。'],
  ['恋人になった帰り道、','ふたりは初めて手をつないだ。']
 ];
 return {day,proposal,title:proposal?'プロポーズ':'告白',names:him.name+'と'+her.name,pages:[
  {art:location,people:[him],lines:lines[0]},
  {art:detail,people:[her],lines:lines[1]},
  {art:last,people:[him,her],lines:lines[2]}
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
function turnCinema(step){
 if(!openStory)return;
 const {book,page}=openStory;
 const index=Math.max(0,page+step);
 if(index>=book.pages.length){finishCinema();return}
 openStory.page=index;
 const film=$('cinema'),{people,art,lines}=book.pages[index],both=people.length===2;
 const name=people.map(p=>esc(p.name)).join('<span aria-hidden="true"> ＆ </span>');
 const image=p=>'<div class="film-portrait">'+face(p,'happy','studio')+'</div>';
 film.classList.toggle('film-pair',both);
 film.querySelector('.film-page').innerHTML=
  '<div class="film-art film-art-'+art+'" role="img" aria-label="'+filmCaptions[art]+'"></div>'+
  '<div class="film-cast">'+people.map(image).join('')+'</div>'+
  '<div class="film-words"><div class="film-speaker">'+name+'</div>'+
  '<div class="film-line">'+lines.map(esc).join('<br>')+'</div></div>';
 const back=film.querySelector('.film-prev'),next=film.querySelector('.film-next');
 if(index===0&&document.activeElement===back)next.focus({preventScroll:true});
 back.disabled=index===0;
 film.querySelector('.film-index').textContent='0'+(index+1)+'  /  0'+book.pages.length;
 next.innerHTML=(both?'読み終える':'次へ')+icon('next')
}
function playCinema(replay=false){
 const film=$('cinema');
 if(!film||film.open||!['engaged','exclusive'].includes(s.phase)||!current(s))return;
 if(!replay&&window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  sound(s.phase==='engaged'?'ring':'photo');return
 }
 const book=illustratedStory(s);
 openStory={book,page:0};
 film.setAttribute('aria-label',book.title);
 film.innerHTML='<div class="film-names">'+esc(book.names)+'</div>'+
  '<div class="film-heading"><span class="film-date">'+book.day+'日目</span>'+book.title+'</div>'+
  '<div class="film-page" aria-live="polite" aria-atomic="true"></div>'+
  '<div class="film-nav">'+btn('prevFilm',icon('next')+'戻る','film-prev')+
  '<span class="film-index"></span>'+btn('nextFilm','','film-next',false,'autofocus')+'</div>'+
  btn('skipFilm','スキップ','film-skip');
 turnCinema(0);
 film.querySelector('.film-page').onclick=()=>turnCinema(1);
 film.oncancel=e=>{e.preventDefault();finishCinema()};
 film.onkeydown=e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();turnCinema(e.key==='ArrowRight'?1:-1)
  }
 };
 film.showModal();
 stopSounds();scoreCinema(book.proposal)
}
