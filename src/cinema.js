// Milestones are saved before opening the dialog. No frame changes the run.
let cinemaFrame=0,filmSession=0;
function finishCinema(){
 const film=$('cinema');
 if(!film.open)return;
 filmSession++;
 cancelAnimationFrame(cinemaFrame);cinemaFrame=0;
 stopSounds();film.close();film.replaceChildren()
}
function playCinema(replay=false){
 const film=$('cinema'),engaged=s.phase==='engaged';
 if(!film||film.open||(!engaged&&s.phase!=='exclusive'))return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced&&!replay){sound(engaged?'ring':'photo');return}
 const c=current(s),day=engaged?s.day:s.autoStory?.from??s.day;
 const [him,her]=female(s)?[c,s.player]:[s.player,c];
 const man=animeCast[castIds[him.cast]]||animeCast.M21;
 const woman=animeCast[castIds[her.cast]]||animeCast.F21;
 const options={plan:s.plan,ring:female(s)?2:s.ring};
 const which=!engaged?0:s.plan===3?2:s.plan===0?3:1;
 const transcript=(engaged?[1.5,4.4,6.7]:[1.8,2.6,4.5]).map(t=>filmLine(engaged,t)[2]).join(' ');
 film.innerHTML='<div class="film-transcript" id="filmText"><span class="film-date">'+day+'日目</span> '+
  '<span class="film-names">'+esc(him.name)+'と'+esc(her.name)+'</span> '+transcript+'</div>'+
  '<canvas aria-hidden="true"></canvas>'+btn('skipFilm',reduced?'閉じる':'スキップ　›','film-skip');
 film.setAttribute('aria-describedby','filmText');
 film.setAttribute('aria-label',engaged?'プロポーズ':'告白');
 film.oncancel=e=>{e.preventDefault();finishCinema()};
 film.showModal();
 const session=++filmSession,canvas=film.querySelector('canvas');
 if(!canvas.getContext('2d')){finishCinema();return}
 let start;
 const picture=new Image();
 function frame(now){
  if(!film.open||session!==filmSession)return;
  if(start===undefined){start=now;if(!reduced)scoreCinema(engaged)}
  const t=reduced?7.46:(now-start)/1000;
  if(t>=8){finishCinema();return}
  const w=film.clientWidth,h=film.clientHeight;
  if(w&&h){
   const factor=Math.min(devicePixelRatio||1,2,1600/Math.max(w,h));
   const width=Math.round(w*factor),height=Math.round(h*factor);
   if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
   paintAnime(canvas,picture,man,woman,engaged,t,options)
  }
  if(!reduced)cinemaFrame=requestAnimationFrame(frame)
 }
 stopSounds();
 picture.onload=()=>{if(session===filmSession)cinemaFrame=requestAnimationFrame(frame)};
 picture.onerror=()=>{if(session===filmSession)finishCinema()};
 picture.src=filmPlates[which]
}
