// The short edge is 640 design units. Cache the illustrated set once per size,
// then animate only the light sources and their reflections on the river.
function createScenery(canvas,engaged){
 const pixel=Math.min(canvas.width,canvas.height)/640;
 const w=canvas.width/pixel,h=canvas.height/pixel,mid=w/2;
 const plate=document.createElement('canvas');
 plate.width=canvas.width;plate.height=canvas.height;
 const screen=canvas.getContext('2d'),art=plate.getContext('2d');
 let g=art,seed=engaged?177:213;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const tau=Math.PI*2;
 const lights=[],ripples=[];
 const gradient=(x,y,u,v,...colors)=>{
  const brush=g.createLinearGradient(x,y,u,v);
  colors.forEach((c,i)=>brush.addColorStop(i/(colors.length-1),c));
  return brush
 };
 const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
 const oval=(x,y,rx,ry,c,angle=0)=>{
  g.beginPath();g.ellipse(x,y,rx,ry,angle,0,tau);g.fillStyle=c;g.fill()
 };
 const shape=(d,fill,stroke,width=1)=>{
  const p=new Path2D(d);
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
 };
 function glow(x,y,r,color){
  const brush=g.createRadialGradient(x,y,0,x,y,r);
  brush.addColorStop(0,color);brush.addColorStop(1,color.slice(0,7)+'00');
  rect(x-r,y-r,2*r,2*r,brush)
 }
 function lamp(x,y,r,c){
  glow(x,y,r*6,c);oval(x,y,r,r,'#fffde0')
 }
 function river(){
  const bank=h*.765,road=bank-55,span=w*.72;
  rect(0,0,w,h,gradient(0,0,0,bank,'#110f3a','#293779','#704d98','#d96d99','#ffac8d','#ffe8a9'));
  glow(w*.32,bank-63,320,'#ffbf95bf');
  for(let i=0;i<340;i++){
   const x=rand()*w,y=rand()*bank*.75,r=.25+rand()**4*1.3;
   oval(x,y,r,r,'#fff7ef9c');
   if(r>1.16)lights.push([x,y,r*4,rand()*tau])
  }
  // A small crescent above long bands of sunlit cirrus.
  g.save();g.translate(w*.18,h*.166);g.rotate(-.27);glow(0,0,91,'#fbcbff66');
  shape('M -13 -27 A 30 30 0 1 0 26 15 A 28 28 0 0 1 -13 -27Z','#fff8dd');
  g.restore();
  for(let i=0;i<40;i++){
   const x=rand()*w,y=(.34+rand()*.56)*bank;
   g.save();g.translate(x,y);g.scale(.3+rand()*1.7,.18+rand());
   shape('M-104 0 Q-69 -1 -45 -5 Q-14 -17 22 -5 L108 -3 Q52 -1 16 2Z',
    gradient(0,-12,0,2,'#73468400','#bf70aa40','#ffd0b77d'));
   g.restore()
  }
  // Layered skylines with warm and cool windows.
  for(let layer=0;layer<3;layer++){
   let x=-4;
   while(x<w){
    const width=12+rand()*40,y=bank-13-rand()**2*(136-layer*37);
    rect(x,y,width,bank-y,['#8b538171','#503f79e0','#262956'][layer]);
    if(rand()<.32){
     rect(x+3,y-5,width*.6,6,'#4a396c');
     rect(x+6,y-18,1,14,'#433762');
     oval(x+6,y-18,1,1,'#ff685a')
    }
    if(layer)for(let u=x+3;u<x+width-4;u+=6)for(let v=y+5;v<bank;v+=7){
     if(rand()<.53)rect(u,v,3,2.7,['#ffe49fb0','#ffb5c4c0','#c2d2ffc9','#ffcd71b8'][Math.floor(rand()*4)])
    }
    x+=width-1
   }
  }
  // The suspension cables follow a parabola with the deck beneath them.
  const rise=Math.min(189,span*.285),gap=rise-15;
  const cable=t=>road-15-gap*(t/.5-1)**2;
  for(let i=0;i<=span;i+=13){
   const x=mid-span/2+i,y=cable(i/span);
   rect(x,y,.95,road-y,'#463162');
   oval(x,y,1.5,1.5,'#ffe5ac')
  }
  const cablePath='M0 '+(road-19)+' L'+(mid-span/2)+' '+(road-rise)+' Q'+mid+' '+(road+rise-30)+' '+(mid+span/2)+' '+(road-rise)+' L'+w+' '+(road-19);
  shape(cablePath,null,'#734070',4.5);shape(cablePath,null,'#ffdc9d',1.8);
  for(const side of [-1,1]){
   const x=mid+side*span/2,y=road-rise-15;
   for(const dx of [-13,5]){
    rect(x+dx,y,8,bank-y,gradient(x+dx,y,x+dx+8,y,'#36255b','#814b7d','#272659'));
    rect(x+dx+5,y,1,bank-y,'#ffba80');lamp(x+dx+4,y,1.9,'#ff8d56')
   }
   for(const dy of [10,36,74])if(y+dy<road-4){
    rect(x-12,y+dy,24,5,'#51305a');rect(x-9,y+dy+4,18,1.3,'#fff4ab')
   }
   rect(x-23,bank-10,46,10,'#191a46');
   for(let i=1;i<12;i++)lamp(x+side*i*span*.19/12,y+15+(rise-19)*i/12,1.25,'#ffc582')
  }
  rect(0,road,w,12,'#191943');rect(0,road,w,2,'#ffce98');rect(0,road+9,w,1,'#f98470');
  for(let x=0;x<w;x+=29){
   rect(x,road-8,1.2,9,'#372654');lamp(x,road-8,1.5,'#ffd58d')
  }
  rect(0,bank-5,w,5,'#282445');
  // Mirror a compressed strip of city lights under a translucent violet wash.
  g.save();g.translate(0,bank);g.scale(1,-.78);
  g.drawImage(plate,0,0,plate.width,bank*pixel,0,-bank,w,bank);g.restore();
  rect(0,bank,w,h-bank,gradient(0,bank,0,h,'#3e347696','#412360c4','#161b4df8'));
  for(let i=0;i<650;i++){
   const x=rand()*w,y=bank+rand()*(h-bank);
   rect(x,y,rand()*45,.6+rand()*1.3,rand()<.65?'#0a155f59':'#9689f63d')
  }
  for(let i=0;i<190;i++){
   const d=rand(),x=(i%3===0?w*.14:i%3===1?w*.86:rand()*w)+(rand()-.5)*(18+d*89);
   ripples.push([x,bank+d*(h-bank),3+rand()*(6+20*d),rand()*tau])
  }
 }
 function flowers(x,y,size){
  g.save();g.translate(x,y);g.scale(size,size);
  for(let k=0;k<13;k++){
   g.rotate(2.4);
   const l=.65+rand()*.65;
   oval(l,0,l,.24,['#54766a','#8ba680','#b0bc7a','#7b9568'][k%4],.16);
   rect(.18,-.022,l*1.5,.044,'#f9e8a784')
  }
  for(let i=0;i<6;i++){
   g.save();
   if(i<5){g.rotate(i*tau/5);g.translate(1+rand()*.4,.12);const z=.27+rand()*.41;g.scale(z,z)}
   const rose=rand()>.55;
   oval(0,0,1,1,rose?'#d67481':'#d3a88f');
   for(let j=0;j<4;j++){
    for(let k=0;k<5;k++){
     g.rotate(tau/5);
     oval(0,-.54,.58,.49,gradient(0,-1,0,-.13,rose?'#ffd1d3':'#fffef2',rose?'#ec8792':'#ffe5ce',rose?'#b84662':'#d39f7a'),.14)
    }
    g.scale(.64,.64);g.rotate(.67)
   }
   g.restore()
  }
  g.restore()
 }
 function chapel(){
  const axis=h*.815,arch=w*.341,top=h*.063,cy=top+Math.min(arch,h*.238),rose=Math.min(arch*.76,h*.225);
  rect(0,0,w,h,gradient(0,0,0,h,'#996663','#e5ba91','#ffe7b4','#e8a993','#af726f'));
  // Tall lancets and a radial stained-glass tracery.
  g.save();
  const opening=new Path2D('M'+(mid-arch)+' '+axis+'V'+cy+' C'+(mid-arch)+' '+top+' '+(mid+arch)+' '+top+' '+(mid+arch)+' '+cy+'V'+axis+'Z');
  g.lineWidth=40;g.strokeStyle='#fedfb1';g.stroke(opening);
  g.lineWidth=14;g.strokeStyle='#ac7756';g.stroke(opening);g.clip(opening);
  rect(0,0,w,h,gradient(0,0,0,axis,'#6e799d','#c2c3ef','#ffddd6','#fff5c9','#ffb792'));
  const pane=arch/8;
  for(let i=-8;i<8;i++){
   const x=mid+i*pane;
   rect(x,0,pane,h,['#ffe79870','#fffbee6e','#d6f7ff8a','#e594b843'][(i+8)%4]);
   rect(x,0,2.5,h,'#996177b0');
   for(let y=cy+rose*.8;y<axis;y+=1.6*pane){
    shape('M'+x+' '+y+'l'+pane/2+' '+pane*.8+'l'+pane/2+' '+(-pane*.8)+'l'+(-pane/2)+' '+(-pane*.8)+'Z','#fffbea6b','#d0a695',1)
   }
  }
  g.translate(mid,cy+rose*.27);g.scale(rose/100,rose/100);
  oval(0,0,101,101,'#9e7791');
  for(let i=0;i<16;i++){
   g.rotate(tau/16);
   shape('M0 -23 Q-15 -65 -15 -82 Q-14 -96 0 -98 Q14 -96 15 -82 Q15 -65 0 -23Z',
    gradient(0,-90,0,-24,i%2?'#b4d9fc':'#ffb6c5','#fff1be','#ffe5fb'),'#ffedc8',2);
   oval(0,-82,6,8,'#fff7ec');
   shape('M0 -9 Q-18 -36 0 -63 Q18 -36 0 -9Z',i%2?'#fff5d8':'#fecec2','#c28f99',1.2)
  }
  oval(0,0,24,24,'#ffd999');oval(0,0,21,21,'#fff6dd');g.restore();
  rect(0,axis,w,h-axis,gradient(0,axis,0,h,'#ffe8bb','#fffbea','#f4d1bd'));
  for(let i=-8;i<=8;i++){
   shape('M'+(mid+i*w*.046)+' '+axis+' L'+(mid+i*w*.13)+' '+h,null,'#d8ab958c',2)
  }
  for(let i=1;i<5;i++)rect(0,axis+(h-axis)*(i/5)**2,w,1,'#d3aa998a');
  for(const dir of [1,-1]){
   g.save();g.translate(dir===1?0:w,0);g.scale(dir,1);
   // Fluted columns in two planes and a length of gathered silk.
   for(let i=1;i>=0;i--){
    const cx=w*(i?.164:.064),r=i?17:34,base=h*(i?.815:.896),cap=cy*.82+i*18;
    const marble=gradient(cx-r,0,cx+r,0,'#936166','#ebbaa1','#fff3d7','#fffaf0','#d5926d');
    rect(cx-r,cap,r*2,base-cap,marble);
    for(let k=-3;k<=3;k++)rect(cx+r*k/4,cap,2,base-cap,'#b2665338');
    for(const edge of [base,cap]){
     for(let b=0;b<4;b++){
      const ext=r*(1+b*.16),y=edge+(edge===base?1:-1)*b*8;
      rect(cx-ext,y,ext*2,9,marble);rect(cx-ext,y+7,ext*2,1.8,'#c08349')
     }
    }
   }
   const tie=h*.52;
   g.save();g.scale(w/640,tie/340);
   for(let k=0;k<6;k++){
    const u=208-k*28;
    shape('M'+(u+40)+' 0 Q'+(u-8)+' 185 28 340 L8 340 Q'+(u-53)+' 136 '+u+' 0Z',
     gradient(0,0,0,340,'#fff4e1da','#fff9f3e8','#dfab9ecf'),'#fff7dfe0',2);
   }
   g.restore();
   shape('M0 '+tie+'Q'+(w*.091)+' '+(tie-35)+' '+w*.112+' '+h+'H0Z',
    gradient(0,0,w*.11,0,'#cd9889','#fff6f1','#edbc9c','#fffeec'));
   flowers(w*.04,tie,29);flowers(w*.14,h*.86,27);flowers(w*.034,h*.923,43);
   g.restore()
  }
  // The arch traces the top and falls away along the two sides.
  const count=Math.ceil(w/38);
  for(let i=0;i<=count;i++){
   const t=i/count;
   flowers(w*t,h*(.005+.164*(t*2-1)**4),12+rand()*14)
  }
  glow(mid,cy+rose*.27,rose*2.1,'#fff9d7a3');
  glow(mid,axis-44,Math.min(arch,410),'#fff7c9');
  for(let i=0;i<30;i++){
   const x=rand()*w;
   shape('M'+x+' 0l'+(rand()*38+3)+' 0L'+(x-w*.28)+' '+h+'Z','#ffffed18')
  }
  for(let i=0;i<84;i++)lights.push([w*rand(),h*rand(),3+rand()*7,tau*rand()])
 }
 art.scale(pixel,pixel);
 if(engaged)chapel();else river();
 g=screen;
 return function paint(seconds){
  g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(plate,0,0);g.scale(pixel,pixel);
  if(engaged){
   // A band of warm light sweeps from the high window onto the aisle.
   const beam=mid+Math.sin(seconds*.8-1)*w*.125;
   g.globalAlpha=.7;glow(beam,h*.83,128,'#fffed2c2');
   g.globalAlpha=.14;
   g.beginPath();g.moveTo(mid-16,h*.25);g.lineTo(beam-85,h);
   g.lineTo(beam+85,h);g.lineTo(mid+16,h*.25);
   g.fillStyle='#fff7dc';g.fill()
  }
  g.globalCompositeOperation='lighter';
  g.fillStyle='#ffdfa9';
  for(const [x,y,len,phase] of ripples){
   const a=Math.sin(seconds*2.35+phase);
   g.globalAlpha=.27+.23*a;
   g.fillRect(x+6*Math.cos(seconds*1.8+phase),y+a*1.3,len*(1+a*.48),1.5)
  }
  for(const [x,y,r,phase] of lights){
   const intensity=(1+Math.sin(phase+seconds*(1.7+r*.16)))*.5;
   if(intensity<.16)continue;
   const u=engaged?x+Math.sin(seconds+phase)*9:x,v=engaged?(h+y-seconds*9%h)%h:y;
   const size=r*intensity;
   g.globalAlpha=intensity*.4;
   g.fillRect(u-size,v-.5,size*2,1);g.fillRect(u-.5,v-size,1,size*2);
   oval(u,v,size*.23,size*.23,'#fff6da')
  }
  g.restore()
 }
}
