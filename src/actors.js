// Local coordinates face right. The head pivots at the nape, the body at
// the hips. Mirroring the whole rig keeps the two lines of sight together.
const filmArt=(()=>{
 const {sin,cos,atan2,hypot,acos,PI}=Math;
 const mix=(a,b,u)=>a+(b-a)*u;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=(a,b,t)=>{let u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
 const between=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
 const tint=(a,b,u)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),u)).toString(16).padStart(2,'0')).join('');
 const paths=new Map();
 function pen(c){
  c.lineJoin=c.lineCap='round';
  function path(d,fill,line,w=1.35){
   let p=paths.get(d);
   if(!p){
    p=new Path2D(d);
    if(paths.size<650)paths.set(d,p)
   }
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}
   return p
  }
  function oval(x,y,rx,ry,f,line,w=1,r=0){
   c.beginPath();c.ellipse(x,y,rx,ry,r,0,2*PI);
   if(f){c.fillStyle=f;c.fill()}
   if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke()}
  }
  function gradient(x,y,X,Y,...colors){
   const g=c.createLinearGradient(x,y,X,Y);
   colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
  }
  function haze(x,y,r,color){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
   oval(x,y,r,r,g)
  }
  function at(x,y,a=0,sx=1,sy=sx){c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy)}
  function end(){c.restore()}
  return {c,path,oval,gradient,haze,at,end}
 }
 function palette(d,night){
  const tone=(v,u=.09)=>tint(v,night?'#595a9b':'#ffac75',u);
  const shade=(v,u=.4)=>tint(v,night?'#141737':'#2d1c3b',u);
  const ink=night?'#131128':'#2c162b',rim=night?'#c4e1ff':'#fff1b2';
  const hair=tone(d.hair,.055),skin=tone(d.skin,night?.115:.04),coat=tone(d.coat,.065),shirt=tone(d.shirt);
  return {...d,night,tone,shade,ink,rim,hair,skin,coat,shirt,skinD:tint(skin,night?'#8b4961':'#bd5146',.33),
   contour:tint(skin,'#471c35',.79),dark:shade(hair,.6),hi:tint(hair,night?'#c5cafe':'#ffcfad',.26)}
 }
 function backHair(p,a,g){
  const {path:P,at,end,gradient:G,oval:O}=p,{style,hair,dark,hi,ink,rim}=a;
  const long=style==='wave'||style==='long',pon=style==='pony',bob=style==='bob';
  const wind=g.wind;
  if(style==='bun'){
   O(-60,-116,34,32,G(-45,-144,-61,-88,hi,hair,dark),ink,1.6);
   P('M-90 -112Q-86 -145 -60 -146Q-83 -137 -87 -113M-83 -97Q-70 -94 -52 -107Q-57 -92 -83 -97',hair);
   P('M-63 -146Q-106 -139 -90 -105M-95 -119Q-97 -153 -60 -152',null,hair,1);
   O(-79,-98,4,4,'#f8deb6')
  }
  if(long||pon||bob){
   at(-34,-99,.04+wind*.13,pon?.78:1,bob?.52:1);
   if(a.braid){
    at(-11,39,.12+.062*wind);
    for(let i=0;i<9;i++){
     at(i%2?1:-3,18*i,i%2?-.18:.18,(i%2?1:-1)*(1-i*.056),1);
     P('M0 -17Q-30 -12 -18 13L0 24Q20 19 20 2L12 -19Q14 -9 0 -4Z',G(-19,-3,17,2,dark,hi,hair,dark),ink);
     P('M-12 -6Q-16 2 6 13M-6 -4Q-13 1 15 10',null,hair,1.26);end()
    }
    P('M-9 162Q-9 187 -23 193Q-5 195 0 182L7 197L9 162Z',hair,ink);
    O(0,161,12,4,a.coat,ink);end()
   }else if(pon){
    O(-29,-12,14,15,a.coat,ink);
    P('M-25 -25C-143 -50 -31 153 -143 192Q-108 191 -91 162Q-108 203 -157 212C-46 211 -69 109 -40 91Q-57 176 -92 187C-5 156 -56 18 -11 3Z',G(0,-28,-66,178,hair,hi,hair,dark),ink);
    P('M-25 -18C-103 -37 -32 173 -124 196M-32 -11C-132 -35 -24 116 -128 178',null,hi,1.7)
   }else{
    const flow=style==='wave'?
     'M-11 -8C-61 7 -30 55 -60 92C-110 154 -25 170 -116 236Q-76 227 -69 211Q-79 245 -123 254C-40 260 -48 163 -16 152C-59 226 2 228 -52 276Q-2 259 -6 209C4 233 23 231 15 266C49 230 -19 178 31 134Q11 184 60 214C22 143 82 80 37 11Z':
     'M-15 -8C-71 22 -19 171 -105 244Q-70 232 -54 198L-72 253Q-44 224 -31 161Q-37 247 -65 266Q-9 223 0 156L-5 252Q28 192 29 87L48 226Q62 144 50 32Z';
    P(flow,G(-48,18,10,244,dark,hair,dark,hair),ink,1.4);
    P('M-27 18C-29 102 -94 119 -79 186Q-72 111 -14 85Q-58 147 -48 194Q-43 143 9 111L15 60Z',hair);
    P('M-26 22C-52 135 -113 115 -95 182Q-102 135 -68 116M-30 105C-85 175 -33 207 -107 260',null,hair,1.35);
    P('M-24 25Q-24 99 -76 124M-45 137Q-67 158 -69 203M-33 120Q-22 170 -41 190',null,hi,1)
   }
   end()
  }
 }
 function fringe(p,a,g){
  const {path:P,gradient:G,at,end,oval:O}=p,{style,bangs,hair,dark,hi,ink,rim}=a;
  const short=style==='short'||style==='crop',tousled=style==='messy';
  if(style==='shaved'){
   P('M-54 -54Q-67 -100 -39 -114Q-30 -120 -19 -117L-26 -111L-18 -112Q-15 -106 -3 -106L-13 -96Q-4 -96 -1 -93Q-10 -87 -7 -56L-14 -67L-37 -43L-40 -30L-44 -39L-47 -31Z',G(-60,-109,-18,-48,hi,hair,dark),ink);
   P('M-51 -102Q-36 -128 -18 -123M-46 -113Q-19 -136 -7 -118M-24 -120Q-2 -143 26 -126',null,hair,1.5);
   return
  }
  if(style==='crop'){
   P('M-39 -31Q-69 -70 -52 -110L-56 -110L-39 -125L-41 -130L-16 -136L-17 -140L7 -138Q34 -144 47 -122L55 -124L51 -115L60 -115L52 -99Q39 -106 38 -110Q19 -107 6 -98L-6 -85L-8 -58L-17 -68Q-32 -75 -34 -53Z',G(0,-138,-27,-36,hi,hair,dark),ink,1.4);
   P('M-56 -81Q-41 -104 0 -108Q-20 -97 -15 -71L-27 -72L-41 -46Z',dark);
   P('M-44 -101L-21 -117L-31 -106L-2 -120L-10 -113L28 -127Q-26 -120 -44 -101M-41 -62L-29 -91L-43 -77Z',hi);
   P('M-52 -110Q-27 -137 3 -137L-27 -128Z',rim+'a1');
   return
  }
  const base=G(-6,-146,-33,-31,hair,hi,hair,dark);
  P('M-38 -32C-61 -43 -72 -73 -58 -107C-42 -151 8 -155 42 -135Q63 -127 66 -98Q38 -102 17 -116Q5 -88 -3 -83L-12 -59L-18 -76Q-37 -70 -29 -52Z',base,ink,1.55);
  P('M-58 -94Q-47 -147 10 -142Q-48 -132 -58 -94M-54 -66Q-62 -99 -43 -117Q-59 -92 -51 -68',hi);
  P('M-37 -34L-28 -46Q-45 -66 -38 -91Q-32 -72 -22 -73Q-15 -78 6 -107Q-28 -85 -32 -124Q-60 -92 -42 -65Q-52 -67 -55 -78Q-50 -43 -37 -34',dark);
  if(!g.f){
   P(short?'M-57 -74L-46 -27L-40 -36L-37 -25L-27 -51L-33 -80Z':
    'M-61 -82Q-59 -42 -68 -43Q-58 -37 -53 -43L-57 -28L-47 -33L-40 -15L-37 -25L-29 -20L-31 -47Q-29 -63 -38 -77',G(-63,-67,-40,-29,hair,dark),ink,1.3);
   P('M-59 -86Q-62 -66 -54 -58L-50 -79Q-53 -62 -41 -46Q-43 -65 -35 -79Z',hair)
  }
  if(tousled||style==='part'){
   P('M-52 -94Q-68 -92 -70 -78Q-72 -95 -57 -108L-69 -106Q-64 -119 -41 -121L-50 -128Q-36 -143 -8 -141Q-25 -150 -30 -145Q4 -159 23 -140Q53 -148 60 -125L39 -113L-20 -107Z',G(0,-146,-10,-99,hair,hi,hair));
   P('M-67 -79Q-77 -96 -53 -111M-55 -119Q-15 -159 13 -137M-27 -146Q-5 -154 21 -136M20 -137Q34 -155 51 -141',null,hair,1.5)
  }
  if(tousled){
   P('M-42 -121L-61 -132Q-47 -132 -34 -129L-47 -144L-9 -136Q-12 -145 -22 -151L9 -143L5 -156Q22 -152 27 -136L39 -149L38 -130Q54 -139 65 -134Q51 -127 54 -113Z',G(0,-151,0,-117,hair,hi,hair));
   P('M-63 -114Q-64 -128 -49 -135M-23 -152Q7 -142 14 -128M13 -129Q39 -151 56 -140',null,hair,1.5)
  }
  at(19,-124,.028*g.wind);
  const fg=G(3,-10,0,68,hi,hair,hair,dark);
  if(bangs==='open'){
   P('M-43 -1Q-12 -17 11 -12Q42 -18 50 6Q37 1 29 4Q46 7 50 21Q27 10 9 12Q-6 13 -26 40L-27 25L-37 36Q-34 19 -43 -1',fg,ink,1.05);
   P('M14 -3Q-24 2 -31 24L-17 9L-17 14Q0 -1 25 1Z',hi);
   P('M-23 29Q-14 6 12 10Q31 13 38 27M-7 -7Q16 -18 39 -7',null,dark,1)
  }else if(bangs==='curtain'){
   P('M0 -4Q21 -20 39 8Q47 18 56 24Q44 24 35 18Q40 29 52 32Q28 34 25 16Q24 28 36 37Q16 35 12 14Q10 6 0 -4',fg,ink,1.15);
   P('M3 -1Q14 4 17 26Q14 14 7 11Q11 23 8 35Q3 5 -12 12Q-2 5 3 -1',hair);
   P('M3 0Q-7 -10 -23 0Q-58 11 -48 72Q-51 48 -34 42Q-46 64 -29 85Q-31 55 -18 45Q-28 69 -13 83Q-21 62 -5 40Q6 24 3 0',fg,ink,1.15);
   P('M-25 58Q-28 48 -2 24Q3 19 3 4Q14 34 -11 54Q-7 46 -5 36Q-15 43 -25 58',hair);
   P('M0 2Q15 21 -2 41Q-11 51 -6 62M-2 2Q-12 -4 -32 15M8 -5Q40 -21 55 15',null,dark,1);
   P('M-4 1Q-34 11 -34 40Q-23 16 -4 1M11 -4Q29 -5 35 7L23 2L24 5Z',hi)
  }else if(bangs==='fringe'){
   P('M-48 15Q-55 59 -33 71L-27 36Q-26 45 -16 51L-16 37L-6 47L-4 24Q-3 43 18 46L13 36L25 44L23 24L36 43L35 34L45 40Q43 1 22 -5Q-5 -20 -48 15',fg,ink,1.05);
   P('M-18 12Q-14 25 -8 36M7 10Q3 36 23 46M24 1Q22 23 46 46',null,dark,.9)
  }else{
   P('M-33 -4Q14 -27 43 10L53 28Q39 20 33 9Q27 36 8 44L16 27Q5 47 -22 53Q-6 42 -5 32Q-37 66 -45 64Q-35 51 -33 30L-44 42Q-41 16 -33 -4',fg,ink,1.08);
   P('M29 6Q-11 21 -14 37L3 26L-22 49Q-13 19 29 6M8 -8Q-18 -12 -36 20Q-10 -5 8 -8',hi);
   P('M29 6Q42 25 16 43M26 5Q23 17 6 24Q-9 30 -5 59M34 9Q39 32 55 32',null,dark,1.1)
  }
  end();
  if(g.f&&!['pony','bun'].includes(style)){
   at(-3,-86,.048*g.wind);
   P('M-9 -7C-23 28 5 51 -15 82Q-8 76 -6 65Q-9 84 -24 88C6 87 5 62 2 30L8 65Q8 48 5 23Q3 13 13 -4',G(-20,23,7,0,dark,hair,hi));
   P('M10 -3C-10 35 25 64 -3 89M-6 8Q-17 50 -32 56',null,hair,1.1);end()
  }
  P('M-47 -119Q-25 -153 14 -143Q-26 -146 -47 -119M-61 -91Q-61 -103 -51 -116Q-57 -101 -61 -91',rim+'c0');
  P('M-53 -89L-48 -100L-48 -95L-37 -107L-39 -100L-31 -103L-39 -94L-44 -93L-44 -90ZM-21 -107L-11 -113L-16 -107L-28 -104Z',rim+'59');
  P('M-49 -117C-31 -148 7 -154 35 -135M-57 -107Q-76 -69 -49 -50',null,hair,.9)
 }
 function expression(p,a,g){
  const {path:P,gradient:G,haze,oval:O,at,end,c}=p;
  const {eye,ink,contour,skinD,rim}=a,{f,smile,say,blink,look,brow,tear}=g;
  const eyeAngle=a.style==='wave'||a.style==='part'?.045:a.glasses?-.075:0;
  at(33,-69-brow*.8,eyeAngle,a.glasses?.94:1,(f?1:.78)*(1-.17*smile)*(a.build>1.26?.9:1));
  // A clipped cornea lets the iris follow the other person while the lids move.
  const lid=1-.97*blink,curve=9*lid+smile*4*(1-lid);
  at(0,0,0,1,lid);
  const aperture='M-12 -4Q1 -13 12 -3Q12 5 8 8Q-1 11 -10 4Z';
  if(blink<.95){
   c.save();c.clip(P(aperture,'#fff7ef'));
   at(4.4-g.shy*4,look);
   O(0,0,7.7,11.4,G(0,-6,0,9,ink,eye,a.hi),ink,1);
   O(0,-.4,4.25,7,ink);O(.3,5.6,3.4,1.6,'#ffe3b38c');
   O(2.5,-4,2.15,2.3,'#fff');O(-3.6,2.5,1.1,1.3,'#fff4db');end();
   P('M-14 -12L16 -10L15 0Q0 -6 -14 0Z','#44245036');
   c.restore();P('M-10 4Q-8 6 -5 7M4 9L9 8',null,contour,.95)
  }
  end();
  const lash='M-17 '+(-4*lid-2)+' Q-13 '+(-1*lid)+' -10 '+(-6*lid-.4)+' Q0 '+(-curve*1.68-1)+' 12 '+(-3*lid)+' Q2 '+(-curve*1.4+2)+' -9 '+(-3.5*lid+1)+'Z';
  P(lash,ink,ink,.72);
  if(f)P('M-9 -4Q-14 -4 -18 -10Q-17 -6 -14 -4L-19 -6Q-17 -2 -10 -2Z',ink);
  P('M-9 -11Q1 -16 9 -10',null,contour+'9a',.88);
  end();
  at(34,-86-3*brow,-.16*brow+.07*smile,1,f?.67:1.2);
  P('M-16 2Q-7 -5 5 -2L14 0Q14 3 10 3Q-6 -2 -16 2',a.dark);end();
  if(a.glasses){
   P('M-19 -64L17 -74Q25 -82 51 -77L58 -79',null,a.dark,2.6);
   P('M17 -73C17 -90 52 -88 52 -73C52 -56 47 -52 35 -52Q16 -51 17 -73Z','#c2e8ff21',a.ink,1.85);
   P('M22 -73Q23 -81 40 -81L22 -69Z','#fbfdff92')
  }
  if(a.beard)P('M-15 -49Q13 -18 33 -24Q41 -21 49 -31Q39 1 17 -12Q-10 -25 -15 -49M24 -34Q34 -42 51 -40L50 -36Q41 -39 24 -34',a.dark+'c5');
  at(48,-33,-.09,1+smile*.24,1);
  const v=1+say*9.5,lip=-5*smile;
  if(say>.05){
   c.save();c.clip(P('M-12 '+lip+' Q-3 '+(-say*4)+' 4 0 Q0 '+(v+3)+' -12 '+lip+'Z','#852e42',contour,.9));
   O(-3,6,6,3.5,'#f18c83');O(-1,-2,6,2,'#fff3e6');c.restore()
  }
  P('M-13 '+lip+' Q-9 1 -5 0L3 0',null,contour,1.15);
  P('M-6 4L-2 4',null,skinD,1.3);
  if(f)O(-3,3,1.8,.65,'#fff1db');
  end();
  if(tear>0){
   at(23,-61);c.globalAlpha=clamp(tear*7);
   const y=tear*26;
   P('M0 0Q-4 '+(y*.48)+' -1 '+y,null,'#fffcf8ab',1.6);
   O(-1,y,2.15,3,'#c3ecff9f','#c9cfff',.6);O(-.4,y-1.3,.9,1.3,'white');O(1,0,3.4,1,'white');
   haze(0,0,7,'#fff8dfac');end()
  }
 }
 function face(p,a,g){
  const {path:P,gradient:G,haze,oval:O,at,end,c}=p;
  const {skin,skinD,ink,contour,rim}=a;
  const shape=a.build>1.24?
    'M-48 -57C-73 -108 -18 -152 31 -129Q60 -110 53 -86L50 -71Q51 -64 62 -53Q63 -51 55 -48L55 -40L57 -37L54 -34L55 -29L51 -24Q54 -8 37 -8Q-5 -7 -26 -33Z':g.f?
    'M-44 -51C-74 -95 -29 -153 28 -129Q60 -118 52 -86L49 -71Q49 -65 61 -54Q63 -51 54 -49L53 -41L56 -37L53 -34L54 -30Q52 -27 50 -25Q49 -9 40 -11Q8 -16 -17 -35Z':
    'M-47 -57C-72 -114 -14 -154 34 -126Q56 -111 54 -90L51 -76L50 -70L64 -50L54 -47L54 -41L57 -37L54 -34L55 -29L51 -25L48 -15Q47 -9 40 -10L12 -17L-20 -37Z';
  c.save();c.clip(P(shape,G(0,-117,41,-22,skinD,skin,skin),contour,1.7));
  P('M-45 -127L63 -114L62 -91L39 -98L45 -89L18 -98L6 -65L3 -76Q-10 -48 17 -14L-36 -14Z',skinD);
  P('M53 -79L50 -68L66 -49L48 -45L43 -49L53 -51Z',skinD);
  P('M52 -64L61 -53L55 -54Z',rim+'bf');
  P('M53 -28L49 -15L38 -7L55 -10Z',rim);
  haze(23,-47,22,g.f?'#ff58665b':'#ec53543e');
  for(let i=0;i<6;i++){
   at(12+i*4,-49+sin(i)*1.4,-.03);
   P('M0 2L3 -2',null,'#c2525589',.74);end()
  }
  c.restore();
  P('M45 -49L48 -50',null,contour,1);
  expression(p,a,g);
  O(-19,-56,12,16,skin,contour,1.15,-.41);
  P('M-27 -61Q-20 -74 -12 -55Q-20 -62 -21 -54L-16 -52Q-15 -43 -19 -46Q-25 -48 -27 -61Z',skinD);
  P('M-25 -62Q-21 -67 -16 -61M-16 -52Q-13 -48 -18 -47',null,contour,.94);
  if(g.f){
   at(-14,-43,g.wind*.22);
   O(0,0,3,3,'#ffe796',contour,.75);P('M0 1V10',null,'#fff4b8',1.25);
   O(0,11,2.6,4,'#fff9e7','#c99267',.7);end()
  }
  fringe(p,a,g)
 }
 // Reach for a point with two fixed-length bones. Bend chooses which of
 // the two intersections of the elbow and wrist circles is anatomical.
 function joint(u,v,h,k,bend){
  const x=v[0]-u[0],y=v[1]-u[1],d=Math.max(.001,hypot(x,y));
  const angle=atan2(y,x)+bend*acos(Math.min(1,Math.max(-1,(h*h+d*d-k*k)/(2*h*d))));
  return [u[0]+cos(angle)*h,u[1]+sin(angle)*h]
 }
 function bone(p,u,v,len){
  const dx=v[0]-u[0],dy=v[1]-u[1];
  p.at(u[0],u[1],atan2(dy,dx)-PI/2,1,hypot(dx,dy)/len)
 }
 function legs(p,a,g){
  const {path:P,oval:O,at,end,gradient:G}=p;
  const {ink,skin,skinD,shade,coat,shirt,rim}=a;
  const cloth=g.f?coat:shade(coat,.28),lo=shade(cloth,.52);
  for(let near=0;near<2;near++){
   const dir=near?-1:1;
   const ankle=[(g.f?27:34)*dir+(near?-147:130)*g.knee, -g.y-30-(near?42*Math.sin(g.knee*1.57):0)];
   const hip=[dir*22,-5],knee=joint(hip,ankle,177,172,-1);
   const fab=G(-42,0,40,7,lo,near?cloth:lo,lo);
   at(ankle[0],ankle[1],near?g.knee*1.11:0);
   P('M-25 -10Q-8 -5 17 -7Q16 5 54 13Q66 15 65 25L59 30L10 30L-7 25L-8 30L-27 30Z',G(0,0,0,30,lo,'#392b38',ink),ink,1.9);
   P('M-27 25L-9 22L9 27H63M21 14L50 17',null,'#d2a5928c',1.45);
   end();
   bone(p,knee,ankle,172);
   if(g.f){
    P('M-23 -9Q-35 34 -16 109L-12 165L15 174Q8 118 23 57L24 -10Z',G(-23,0,23,0,skinD,skin,skinD),ink,1.4)
   }else{
    P('M-35 -2Q-36 59 -28 138L-32 154L-27 161L-29 174L30 177L32 166L26 146L29 139L31 14L35 -3Q21 -44 -16 -30Z',fab,ink,1.7);
    P('M-22 9L16 23L-16 25L-24 111L-30 -12L-14 -18ZM-21 134L21 151L3 152L18 165L-29 154Z',lo);
    P('M22 27L23 132M-26 166L18 170',null,a.hi+'54',1.45)
   }
   end();
   bone(p,hip,knee,177);
   P('M-55 -19Q-64 31 -37 149L-36 177Q-29 189 30 184L38 166L47 60L46 0Q12 -60 -55 -19Z',fab,ink,1.7);
   P('M-53 20Q-30 22 0 97L-32 71L-20 143L-37 171ZM-38 164L12 172L-24 180L29 190L-34 188Z',lo);
   P('M41 68L36 145',null,rim+'4d',1.2);end()
  }
  if(!g.f)return;
  at(0,0,.035*g.wind,1+.54*(a.build-1),1);
  P('M-62 -57Q-84 9 -94 134Q-101 215 -131 258Q-102 255 -81 272L-44 266L-2 278L46 267L85 269L118 251Q84 115 71 -57Z',G(-108,0,118,0,lo,cloth,shade(cloth,.1),cloth,lo),ink,1.6);
  P('M-68 32L-127 257L-79 269L-66 127L-56 212L-40 87L-54 243L-42 265L-7 276L-21 33L-31 149ZM7 120L23 250L17 24L53 247L41 265L75 265L55 71L97 249L110 244L66 -12Z',lo+'9b');
  P('M-123 254Q-93 249 -83 263L-43 257L-4 268L43 258L81 260L116 245M-77 80L-98 220M2 45L6 101',null,rim+'79',1.8);end()
 }
 function jacket(p,a,g){
  const {path:P,at,end,oval:O,gradient:G}=p;
  const {skin,skinD,shade,ink,contour,coat,shirt,rim}=a;
  const fold=shade(coat,.42),deep=shade(coat,.68),high=tint(coat,rim,.18);
  // Collar and neckline are layered over the nape, below the chin.
  const breadth=1+.63*(a.build-1);
  // The upper neck stays tucked under the rotating jaw. At the other
  // end the tendons and collar move with the shoulders, never the head.
  const nape=(u,v)=>{
   const x=u*(1+.23*(a.build-1));
   return (3+x*cos(g.tilt)-v*sin(g.tilt))/breadth+' '+(-243+x*sin(g.tilt)+v*cos(g.tilt))
  };
  at(0,0,0,breadth,1);
  const throat='M'+nape(-35,-62)+' L'+nape(14,-52)+' Q18 -234 34 -218L58 -202L20 -142L-54 -226Q-29 -236 '+nape(-35,-62)+'Z';
  p.c.save();p.c.clip(P(throat,G(-8,-249,11,-201,skinD,skin),contour));
  P('M'+nape(-41,-63)+' L'+nape(29,-48)+' L42 -229L16 -222Q-18 -245 '+nape(-41,-63),skinD);
  P('M-21 -251Q-15 -232 5 -220',null,skinD,1.4);
  p.c.restore();
  const outer=g.f?'M-29 -231Q-85 -224 -70 -159L-55 -68Q-62 -34 -82 21Q-26 43 24 23L50 4L65 19L80 17L65 -90Q106 -137 57 -182L30 -217L24 -175Z':
    'M-23 -235Q-84 -227 -82 -180L-63 -60Q-61 -16 -88 24Q-63 52 33 46L64 17L74 33L87 27L76 -68Q87 -195 41 -213L27 -221L26 -162Z';
  P(outer,G(-80,-10,70,9,fold,coat,coat,high,coat),ink,1.8);
  if(g.f){
   P('M-10 -222Q10 -183 32 -203L45 -192L70 -166Q77 -131 59 -95L62 -56L24 -55Z',G(20,-137,77,-81,shirt,shade(shirt,.18)),ink,1.4);
   P('M-30 -228C-6 -202 40 -180 38 -124L30 -53L-11 -50L-20 -169L-45 -220Z',coat,fold,1.3);
   P('M-32 -230Q44 -199 37 -114L31 -54M-68 -48L62 -52',null,rim+'aa',3);
   P('M-49 -203L-18 -203L-24 -197L8 -167L12 -104L-20 -122Z',fold);
   P('M17 -219Q45 -175 39 -166L-13 -219',null,'#cf9663',1.1);
   O(38,-166,3.9,5.2,'#ffefa9','#ac7654',1.15);
   for(let i=0;i<3;i++)O(23,-124+i*27,4.7,5,'#fff1ca','#946543',1.2);
   P('M-61 -45L31 -50L68 -48L70 -28L-72 -22Z',fold,ink);
   P('M22 -49L48 -49V-29L22 -27Z',null,'#e7c28a',3);
  }else{
   P('M-29 -239L34 -210L39 -221Q67 -191 61 -62Q48 -149 -18 -166Z',G(0,-185,69,-153,shirt,shade(shirt,.21),shirt),ink,1.3);
   P('M28 -214L37 -192L40 -214L31 -226Z',skin,contour);
   P('M29 -218L19 -188L-28 -225L-31 -247ZM39 -225L37 -203L52 -195Z',shirt,fold,1.3);
   P('M38 -191L53 -152L62 -87',null,shade(shirt,.27),2);
   for(let i=0;i<3;i++)O(41+i*7,-176+i*31,2,2,shade(shirt,.53));
   P('M42 -213Q74 -186 80 -130L59 -68L62 -122L50 -184L63 -178Z',fold,ink,1.25);
   P('M-41 -229Q24 -216 60 -85L19 -142L-7 -176L-25 -191L-8 -197L-41 -205Z',G(0,-214,26,-126,high,coat,fold),ink,1.6);
   P('M-4 -181L-12 -157L20 -100L44 -89L-3 -158L5 -160L-15 -181Z',fold);
   P('M56 -84L60 21L39 40M-58 -21L-5 -24V-9L-63 -5M32 -151L8 -148',null,deep,1.9);
   P('M9 -149L21 -159L26 -151Z',shirt);
   for(let i=0;i<2;i++)O(48,-75+i*49,5,5,deep,high)
  }
  P('M-48 -212Q-94 -182 -33 -93L-44 -121L-14 -80L-25 -129L-7 -104L-19 -151Z',fold);
  P('M-28 -229L-5 -223M56 -180L64 -161',null,rim+'7c',1.8);
  end()
 }
 function fingers(p,a,rot,pose){
  const {path:P,at,end,gradient:G}=p;
  const {contour,skinD,skin,rim}=a;
  const flat=pose==='give'||pose==='offer',soft=pose==='rest',hold=pose==='touch';
  at(0,0,rot,1,1);
  if(flat){
   if(pose==='offer')P('M0 -9Q17 -15 28 -29Q36 -35 34 -26L29 -15L25 -8Z',skinD,contour);
   P('M-12 -15Q2 -11 16 -14Q31 -19 48 -15L70 -18Q76 -18 72 -12Q77 -10 71 -6L62 -2Q65 1 59 4L46 9Q46 12 41 13Q14 17 3 13L-10 14Z',G(-4,-10,0,16,skin,skin,skinD),contour,1.15);
   P('M72 -12L50 -6L28 -5M62 -2L48 2L29 3M46 9L37 10L27 10M-3 -2Q13 2 22 -7',null,contour,1.02);
   P('M8 -9Q16 -14 23 -9L14 -1Z',skinD);
   end();return
  }
  const tone=G(12,-14,29,14,skin,skin,skinD);
  P('M-10 -13Q19 -17 36 -12L43 7L8 13L-9 14Z',tone,contour,1.2);
  for(let i=3;i>=0;i--){
   at(26,5.7*i-9,soft?.19:hold?.09:-.14+i*.058,1-[.07,0,.1,.25][i],1);
   const bend=soft?9:hold?5:-1;
   P('M0 -4 Q14 -4 19 -3L38 '+(bend-2)+'Q44 '+bend+' 39 '+(bend+3)+'L17 4L1 4',tone,contour,1);
   if(i<2)P('M26 -1L34 '+(bend-1),null,rim+'99',1.6);
   end()
  }
  P('M5 -11L18 -19L36 -24Q43 -23 37 -18L28 -13Q24 0 11 1',skin,contour,1.15);
  P('M10 10L18 7M0 -6L7 -6',null,skinD,1.5);end()
 }
 function arm(p,a,g,near){
  const {path:P,at,end,oval:O,gradient:G}=p,{coat,ink,shade,shirt,rim}=a;
  const [x,y,rot,pose]=near?g.front:g.back;
  const wrist=[x,y],shoulder=[near?(g.f?-24:-31):30,-201+g.breath];
  const elbow=joint(shoulder,wrist,g.f?137:145,g.f?124:132,1);
  const sleeve=near?coat:shade(coat,.25),lo=shade(sleeve,.45),glow=tint(sleeve,rim,.17);
  const width=(g.f?.84:1)+.45*(a.build-1);
  // Wrist first so the cuff covers the base of the hand.
  at(x,y);fingers(p,a,rot,pose);end();
  bone(p,shoulder,elbow,144);
  at(0,0,0,width,1);
  P('M-38 6C-39 -37 21 -48 34 -8Q41 19 30 91L34 119L28 154Q9 181 -29 165L-36 132L-31 120Z',G(-35,4,34,17,lo,sleeve,glow,sleeve,lo),ink,1.65);
  P('M-35 -4Q-40 25 -22 107L-30 93L-32 121L1 151L-30 137L-13 166L-29 161L-35 136ZM31 55L24 98L3 84L29 120Z',lo);
  P('M-29 -14Q-17 -34 6 -31M-29 26L-26 83',null,rim+'9c',1.65);
  P('M15 -14Q28 -6 28 20M-19 110L13 130M12 120L27 135',null,lo,1.25);
  end();end();
  bone(p,elbow,wrist,130);
  at(0,0,0,width,1);
  P('M-21 96L22 93L20 131L-20 131Z',shirt,ink,1.3);
  P('M-30 -5Q-40 21 -26 55L-25 119Q-2 127 23 119L29 58L32 43L28 8L17 -14',G(-27,2,33,6,lo,sleeve,sleeve,glow),ink,1.6);
  P('M-31 -1L-23 13L0 3L-19 19L3 26L-21 31L-15 91L-24 116L-26 56Z',lo);
  P('M25 24L22 44M-23 117L22 116',null,rim+'78',1.6);
  for(let i=0;i<3;i++)O(-15,87+i*11,3.8,3.8,lo,glow,.8);
  end();end();
  if(pose==='give'){
   at(x+39,y-13);
   drawGift(p.c,g.open,g.t,g.options);end()
  }
 }
 function person(p,d,g){
  const {path:P,at,end,oval:O}=p;
  const a=palette(d,g.night);
  const scale=g.f?-.925:1;
  at(g.x,0,0,scale,Math.abs(scale));
  if(g.full){
   O(0,0,g.knee?241:134,18,'#1f122953');
   O(0,1,g.knee?194:91,7,'#1d122c5c')
  }
  at(0,g.y);
  if(g.full)legs(p,a,g);
  at(0,0,g.lean);
  const head=()=>at(3,-243+g.breath,g.tilt,1+.23*(a.build-1),1);
  head();backHair(p,a,g);end();
  arm(p,a,g,false);
  at(0,g.breath);jacket(p,a,g);end();
  head();face(p,a,g);end();
  arm(p,a,g,true);
  end();end();end()
 }
 return {mix,clamp,ease,between,pen,person}
})();
