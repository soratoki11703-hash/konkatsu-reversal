// The same clock drives the gestures, camera, dialogue and offline preview.
// Coordinates in each shot refer to the same pair, even across reverse cuts.
function filmBlocking(night,t,options){
 const {ease,between}=filmArt;
 const {sin,cos}=Math;
 const move=(from,to)=>ease(from,to,t);
 const pulse=(from,to)=>sin(Math.PI*move(from,to));
 const knee=night?move(.69,2.49):0,open=move(2.88,3.82);
 const reach=night?move(1.63,3.11):move(2.44,3.86);
 const take=night?move(6.24,7.62):move(5.48,6.91);
 const shy=night?1-move(1.79,2.91):1-move(.82,1.64);
 const yes=night?move(5.38,6.22):move(3.85,4.79);
 const nod=night?pulse(5.89,6.49):pulse(4.19,4.84);
 const delight=night?move(6.05,6.68):move(4.2,4.99);
 function role(f){
  const wave=sin(3.17*t+Number(f)*1.82);
  const blink=f?pulse(1.98,2.21)+pulse(3.84,4.09)+nod+delight*.18:
   pulse(.86,1.18)+pulse(3.82,4.04)+pulse(6.18,6.47);
  const talk=f?(night?[[5.91,6.23],[6.46,7.54]]:[[4.31,4.6],[4.71,5.5],[5.65,6.19]]):
   (night?[[1.14,1.73],[1.93,2.47],[4.03,5.25]]:[[1.32,1.98],[2.21,3.56]]);
  const say=talk.reduce((v,[from,to])=>v+ease(from,from+.1,t)*ease(to,to-.09,t)*(.53+.4*sin(29*t)+.06*sin(13*t)),0);
  return {f,night,knee:f?0:knee,open,t,options,full:true,breath:2.4*wave,
   wind:.44*sin(3.1*t)+.17*sin(6.5*t+.8)+.48*pulse(3,5.1),
   say,blink:Math.min(1,blink),tilt:0,lean:0,smile:0,look:0,tear:0,brow:0,shy:0}
 }
 const m=role(false),w=role(true);
 Object.assign(m,{x:night?-157-29*knee:-151,y:-374+174*knee,shy,
   lean:.015+(night?.18*pulse(.66,2.41):.063*reach)-.035*take+.025*pulse(6.43,7.58),
   tilt:.12*shy+.104*(1-knee)-.25*knee+.036*m.say-.041*yes+.067*pulse(6.35,7.27),
   smile:.17+.78*delight,brow:-.23+.82*delight,look:1.1+shy*2-4*knee});
 const lift=night?move(2.33,4.21):move(1.37,2.47);
 Object.assign(w,{x:night?166:153,y:-374,
   lean:.025*lift+.096*take,
   tilt:-.14+.40*knee+.18*nod-.043*yes+.024*w.say+.04*take,
   shy:lift*(1-yes),smile:.07+.93*yes,brow:lift*1.14-yes*.73,
   look:-1.6+4*knee+1.8*lift-1.2*yes,tear:night?move(5.46,6.95):0});
 const hand=(start,end,u,pose)=>[...between(start.slice(0,3),end,u),pose];
 if(night){
  m.front=hand([91,-12,-.06],[177,-177,-.04],reach,'give');
  const cover=options.ring?move(2.08,2.93)*(1-move(3.56,4.1)):0;
  m.back=[m.front[0]-24-cover*(2+33*open),m.front[1]+3-cover*(29+19*open),-.19-.28*cover*open,'touch'];
  w.front=hand([48,49,1.52],[82,-209,-2.21],lift,'touch');
  w.back=hand([77,51,1.43],[78,-141,-1.78],lift,'touch');
  w.front=hand(w.front,[86,-160,-1.94],take,'touch')
 }else{
  m.front=hand([24,62,1.38],[123,-98,-.24],reach,reach>.3?'offer':'rest');
  m.back=[69,59+3*sin(t*3),1.46,'rest'];
  w.front=hand([36,48,1.2],[78,-164,-1.98],lift,'touch');
  w.front=hand(w.front,[100,-170,.025],take,'touch');
  w.back=hand([76,50,1.79],[74,-148,-1.86],move(4.19,5.76),'touch')
 }
 // Project an attachment point into stage space for the lens.
 function project(g,x,y){
  const u=g.f?.925:1;
  return [g.x+(g.f?-u:u)*(x*cos(g.lean)-y*sin(g.lean)),u*(g.y+y*cos(g.lean)+x*sin(g.lean))]
 }
 const gift=project(m,m.front[0]+39,m.front[1]-13);
 const focus=g=>project(g,6,-306);
 const shot=night?(t<2.7?'wide':t<4.08?'gift':t<5.35?'man':t<6.79?'woman':'end'):
    (t<1.29?'wide':t<3.68?'man':t<5.56?'woman':'end');
 let x=0,y=-386,width=624,height=917;
 if(shot==='wide'){
  const approach=move(0,night?2.7:1.49);
  y-=night?-16*knee:14*approach;
  width+=night?95*knee:-77*approach;height-=43*approach;
  x-=night?50*knee:0
 }else if(shot==='gift'){
  x=gift[0];y=gift[1]-32;width=175-32*move(2.7,4.08);height=190-25*open
 }else if(shot==='man'||shot==='woman'){
  const reverse=shot==='woman';
  [x,y]=focus(reverse?w:m);
  x+=reverse?-23:26;y+=15;
  const push=reverse?(night?move(5.35,6.79):move(3.68,5.56)):(night?move(4.08,5.35):move(1.29,3.68));
  width=237-36*push;height=260-31*push
 }else{
  const drift=move(night?6.79:5.56,8);
  x=night?-10:0;y=night?-436:-519;
  width=(night?583:501)-27*drift;height=(night?735:595)-29*drift
 }
 m.full=w.full=shot==='wide'||shot==='end';
 return {m,w,shot,x,y,width,height}
}
const filmFocus=new WeakMap();
function paintLocation(p,plate,w,h,scene,night,t,plan){
 const {c,haze,oval:O}=p;
 const {shot}=scene,close=!scene.m.full;
 const special=night&&(plan===0||plan===3);
 // Blur the background once per plate, never the actors.
 let source=plate;
 if(close){
  if(!filmFocus.has(plate)){
   const layer=document.createElement('canvas');
   layer.width=layer.height=480;const ctx=layer.getContext('2d');
   ctx.filter='blur(4px)';ctx.drawImage(plate,-8,-8,496,496);
   filmFocus.set(plate,layer)
  }
  source=filmFocus.get(plate)
 }
 const zoom=close?1.23:1.025;
 const size=Math.max(w,h)*zoom;
 const anchor=close?(shot==='man'?.27:.78):special?.41:night?.84:.165;
 const left=(w-size)*(anchor+.012*Math.sin(t*.92));
 const top=(h-size)*(close?.371:.422+.018*Math.cos(.77*t));
 c.drawImage(source,left,top,size,size);
 if(!night&&!close){
  // Short glints stay on the strip of sea.
  for(let i=0;i<39;i++){
   const x=(.22+.094*Math.sin(i*12.83))*size+left,y=(.418+.126*(i%23)/23)*size+top;
   const r=Math.sin(i*44+t*(2+i%4));
   if(r>.28)O(x,y,r*size*.005,size*.00085,'#fffac6c9')
  }
 }
 if(night&&!special){
  for(let i=0;i<40;i++){
   const x=left+size*(.5+.4*Math.sin(i*7)),y=top+size*(.426+.11*(i%27)/27);
   const r=.5+.43*Math.sin(t*2+i);
   haze(x,y,size*(close?.017:.0035)*r,i%3?'#ffe3b3ae':'#80d9ffab')
  }
 }
 if(close){
  const side=shot==='woman'?0:1;
  haze(w*side,h*.45,h*.66,night?'#5652be77':'#ff90605e')
 }
}
function filmLine(night,t){
 const lines=night?[[.92,2.74,'この先も、ずっと一緒に。'],[3.88,5.43,'結婚してください。'],[5.84,7.88,'はい。幸せになろうね。']]:
 [[1.17,2.12,'好きです。'],[2.12,3.78,'僕と、付き合ってください。'],[4.23,6.55,'はい。私も、好きです。']];
 return lines.find(([a,b])=>t>=a&&t<b)
}
function paintAnime(canvas,plate,man,woman,night,t,options){
 const w=canvas.width,h=canvas.height;
 const c=canvas.getContext('2d'),{ease,person}=filmArt,p=filmArt.pen(c);
 const scene=filmBlocking(night,t,options);
 const {shot,m, w:lady}=scene;
 const scale=Math.min(w/scene.width,h/scene.height);
 c.save();
 paintLocation(p,plate,w,h,scene,night,t,options.plan);
 const frameX=w*.5+(shot==='woman'?.10:shot==='man'?-.1:0)*Math.max(0,w-h);
 p.at(frameX,h*(m.full?.5:.465),0,scale);
 c.translate(-scene.x,-scene.y);
 if(shot!=='woman')person(p,man,m);
 if(shot!=='man'&&shot!=='gift')person(p,woman,lady);
 p.end();
 // Reflected light from the setting sun or the terrace windows.
 c.globalCompositeOperation='screen';
 p.haze(w*(night?.96:.02),h*(night?.78:.39),Math.max(w,h)*.56,night?'#aca8ff29':'#ff99684e');
 if(!night)p.haze(.18*w,.4*h,.21*h,'#ffd79635');
 c.globalCompositeOperation='source-over';
 const vignette=p.gradient(0,h*.59,0,h,'#0f0d2400','#14102422','#12112983');
 c.fillStyle=vignette;c.fillRect(0,h*.59,w,h*.41);
 const line=filmLine(night,t);
 if(line){
  const [from,to,text]=line,em=Math.min(w*.053,h*.045);
  p.at(w/2,h*.872);c.globalAlpha=ease(from,from+.12,t)*ease(to,to-.13,t);
  c.font='600 '+em+'px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif';
  c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#fff9f1';c.shadowColor='#120d22';c.shadowBlur=em*.26;c.shadowOffsetY=em*.06;
  c.fillText(text,0,0);p.end()
 }
 c.fillStyle='#100f23';c.globalAlpha=1-ease(0,.38,t)*ease(8,7.64,t);
 c.fillRect(0,0,w,h);c.restore()
}
