
// Character design is deterministic and completely separate from the game RNG.
const hairTones=[
 ['441d3a','772743','bc4158','ec7474','ffb398','ffe4bb'],
 ['211933','302343','453362','67539a','b48cd5','f0cdfb'],
 ['392039','60293b','8f3f46','bf6260','ff9980','ffd098'],
 ['121a36','1c2750','2d4172','536da3','89ade4','c0e7ff'],
 ['563029','9d4830','d8773d','f6a350','ffdb86','fff7cf'],
 ['452a45','845070','c986a3','f5adc0','ffdae3','fff4e5'],
 ['2c2033','4f3443','73514f','9c7263','db9c77','ffe3ad'],
 ['342239','653858','994f7f','bd73a6','eaa0de','ffdeef'],
 ['2b253a','55465e','8a809c','b8b3ca','e1e6fc','fffcee'],
 ['19243b','20384e','305863','44868a','88d3c7','e7ffec'],
 ['3b2342','604178','8364ad','ab8cda','e0bdfc','fef2ff'],
 ['4d333b','8a5945','c48a64','edb985','ffdcac','fff6de'],
 ['1d1931','292439','40344c','64526b','a68a9b','f0cacc'],
 ['4d1d30','85273c','b13841','dd5747','fc9368','ffd89e']
];
const irisTones=[
 ['35152c','8b2c47','ea694b','ffe790'],['161932','354589','53bbf2','bbfff1'],
 ['2f1629','773b39','da773d','fff09e'],['211432','653c9e','ab77fd','ffbad7'],
 ['161732','0a6374','42cfc9','d7fd9c'],['1d1d2d','516445','99bc48','fff6b3'],
 ['391832','ac345f','fc7eab','ffe1aa'],['362033','a75125','ffaf28','fffa9c'],
 ['1c1734','48487a','979be2','e3daff'],['211626','583644','a86967','ffe0bf']
];
const skinTones=[
 ['fff4e9','ffe6d8','ffc2b4','ee9389','ad5659'],
 ['fff0de','ffdcc9','fbb39e','e98d7b','a7534f'],
 ['fff8ef','ffe7e0','ffc9c3','ef9699','ac595f'],
 ['ffe4c7','f9c7a2','e89676','d8795e','95423e'],
 ['fff0e4','ffdfcb','fcb7ab','df8278','ae5456'],
 ['edb58e','d99677','c4785f','aa5546','793943']
];
const fabrics=[
 ['631f43','b83660','eb5573','ff9d9b'],['293453','385186','557cc0','9cbcf4'],
 ['513452','8b5396','bf8ed9','e4c4fd'],['153444','256678','3ca6a8','83ded5'],
 ['664333','af623e','e49c4f','ffe1a1'],['29223c','383352','544d72','837e9a'],
 ['864352','d17878','ffa498','ffd5bc'],['443850','6a6689','a8b2d4','dfe4ff'],
 ['532d39','834352','b16775','eba695'],['235764','408578','75b494','c0ebbd']
];
const colorize=arr=>arr.map(a=>'#'+a);
function casting(p){
 const f=p.g==='f',hero=p.hero, n=prng((p.face^(f?285511:130963))>>>0), roll=m=>Math.floor(n()*m);
 // Deal a separate hand for each facial component. No pair on a page shares a base face.
 const deal=(index,max)=>p.id>=0?shuffle(prng((p.scene+(1+Math.floor(p.id/10))*70201+index*7919)>>>0),seq(max))[p.id%10]:roll(max);
 let shape=deal(1,10),eye=deal(2,10),hair=deal(3,10),fringe=deal(4,10),dye=deal(5,14);
 if(!f)dye=[12,2,4,3,8,9,6,1,13,11,10,7,0,5][dye];
 let design={f,shape,eye,hair,fringe,dye,iris:deal(6,10),skin:pick(n,[0,0,1,1,2,2,3,4,4,5]),cloth:deal(7,10),
  outfit:roll(5),brow:roll(6),lip:roll(5),spec:roll(6)===0?1+roll(2):0,orn:roll(7),side:n()<.5?-1:1,
  ear:roll(6),angle:pick(n,[-6,-4,-2,0,2,4,6]),shift:roll(9)-4,mark:roll(8),nose:roll(4),distance:roll(8)-4,
  grin:n()<.4,view:roll(9)-4};
 if(hero)Object.assign(design,f?{shape:0,eye:0,hair:0,fringe:0,dye:0,iris:0,skin:2,cloth:0,outfit:1,brow:2,lip:0,spec:0,orn:1,side:1,ear:1,angle:5,shift:3,grin:true,mark:4,view:2}:
 {shape:3,eye:1,hair:0,fringe:0,dye:3,iris:4,skin:0,cloth:1,outfit:0,brow:2,lip:1,spec:0,side:-1,angle:4,shift:2,grin:false,mark:4,view:1});
 if(!hero&&!f&&[1,3,4].includes(design.shape))design.grin=false;
 if(p.face===699&&p.id<0)Object.assign(design,{hair:3,fringe:3,eye:3,dye:6,cloth:3,skin:0,iris:2,spec:1,ear:1,outfit:0});
 return design
}
function portrait(canvas,p,mode='happy',outfit='after',blink=false){
 const a=casting(p), f=a.f,before=outfit==='before',hero=!!p.hero,
  playful=mode==='joy',warmSmile=mode==='warm',smile=mode==='happy'||playful||warmSmile,shy=mode==='shy',sad=mode==='sad',flat=mode==='neutral';
 const scale=hero||canvas.parentElement?.matches('.full-art') ? 2.5 : canvas.parentElement?.matches('.tiny,.small') ? .6 : 1.35;
 canvas.width=canvas.height=Math.round(400*scale);
 const v=canvas.getContext('2d');v.scale(scale,scale);v.lineJoin='round';v.lineCap='round';
 const [ink,shadow,base,hi,glint,rim]=colorize(hairTones[a.dye]),[dark,iris,light,gem]=colorize(irisTones[a.iris]),
 [skin,warm,shade,blush,lip]=colorize(skinTones[a.skin]),[edge,low,mid,bright]=colorize(fabrics[before?7:a.cloth]);
 const lash='#301b30', outline=a.skin===5?'#622d34':'#823d4b',shine='#fff6dc',white='#fffaf4',
 collar='#fff7f1',collarShadow='#c8bfdc',jewel='#fbc15c';
 const path=(d,fill,stroke,w=2)=>{
   let z=typeof d==='string'?new Path2D(d):d;
   if(fill){v.fillStyle=fill;v.fill(z)}
   if(stroke){v.strokeStyle=stroke;v.lineWidth=w;v.stroke(z)}return z
 },line=(d,k,w=1.5)=>path(d,null,k,w);
 const oval=(x,y,rx,ry,col,stroke,w=2,turn=0)=>{
  let z=new Path2D();z.ellipse(x,y,rx,ry,turn,0,Math.PI*2);return path(z,col,stroke,w)
 };
 const grad=(g,cols)=>{cols.forEach((c,i)=>g.addColorStop(i/(cols.length-1),c));return g};
 const linear=(x1,y1,x2,y2,...cs)=>grad(v.createLinearGradient(x1,y1,x2,y2),cs);
 const radial=(x,y,r,...cs)=>grad(v.createRadialGradient(x,y,0,x,y,r),cs);
 const save=fn=>{v.save();fn();v.restore()};
 const position=(x,y,sx,sy,rot,fn)=>save(()=>{v.translate(x,y);v.rotate(rot*Math.PI/180);v.scale(sx,sy);fn()});
 const sides=fn=>[-1,1].forEach(d=>position(200,0,d,1,0,()=>fn(d)));
 const clip=(z,fn)=>save(()=>{v.clip(typeof z==='string'?new Path2D(z):z);fn()});
 const star=(x,y,n,col=shine,rot=0)=>position(x,y,n,n,rot,()=>path('M0 -1 Q.12 -.12 .77 0 Q.12 .12 0 1 Q-.12 .12 -.77 0 Q-.12 -.12 0 -1Z',col));
 const gemDrop=(x,y,size=1)=>position(x,y,size,size,0,()=>{
   oval(0,0,4,4,shine,'#984b47',1.7);line('M0 3V11','#8e4c44',2.4);line('M.6 3V11',jewel,1.5);
   path('M0 8L6 17L0 27L-6 17Z',jewel,'#8e4742',1.8);path('M0 8L2 17L-5 17Z',shine);path('M1 17L5 17L0 26Z','#d3773e');star(-3,15,7,'white');
 });
 const hairPaint=linear(135,24,158,277,base,hi,base,base,shadow);
 const locks=(d,k=hairPaint,w=2.45)=>path(d,k,ink,w);
 const thread=(d,w=1.35)=>line(d,ink+'ad',w);
 const streak=(d,k=glint+'c8')=>path(d,k);
 const faces=[
  [1,0,0,1],[1.049,-9,7,1.07],[.931,4,-7,.92],[.987,8,-4,1.01],[.952,-5,-2,.96],
  [1.052,4,8,1.08],[.953,0,-6,1.03],[1.038,2,5,1.01],[.966,9,0,.91],[.98,-6,0,1.04]
 ];
 const [fw,chinExtra,jaw,sw]=faces[a.shape],chin=(f?289:304)+chinExtra, tilt=a.angle+(sad?-2:playful?1:0);
 const eyeLine=(f?182:175)+a.shift+Math.round(chinExtra*.3);
 const hairN=a.hair,part=a.fringe;
 // All of the hair, face, and ears turn together.
 const head=fn=>position(200,244,1,1,tilt,()=>{v.translate(-200,-244);fn()});
 if(a.side===-1){v.translate(400,0);v.scale(-1,1)}
 const faceSpace=fn=>position(200,0,fw,1,0,()=>{v.translate(-200,0);fn()});
 function suit(){
   let type=before?4:a.outfit;
   const bg=linear(60,300,290,438,bright,mid,low);
   const jacket= f?'M13 418 Q18 360 54 347 L135 314 Q145 306 152 299 L248 299 Q256 310 270 315 L340 345 Q373 356 390 418Z':'M-5 418 L7 375 Q9 353 38 341 L112 310 L148 287 L248 287 L283 310 L358 342 Q388 351 395 378 L409 418Z';
   let silhouette=path(jacket,bg,edge,3.6);
   clip(silhouette,()=>{
    sides(()=>{
     path('M80 340 Q116 369 100 420 L120 365 L154 408 L177 417 L160 391 L166 374 L206 364 L206 420 L75 420Z',low+'9a');
     line('M166 365 L142 407',edge+'9c',2);
     path('M82 316L204 350L194 375L174 363 Q145 348 110 362 L75 350Z',bright+'a8');
    });
    line('M3 389 Q6 352 47 344L148 296','#fff2b08a',9);
   });
   let neck=path('M159 243 Q166 288 155 309 L125 329 Q125 363 200 399 Q270 364 271 330 L243 308 Q232 284 241 243Z',linear(177,265,191,365,blush,shade,warm,skin),outline,2.4);
   clip(neck,()=>{
    path('M148 273L245 251L247 294Q179 313 173 341L146 330Z',blush+'bd');
    path('M218 342 Q218 332 231 302 L229 326Z',blush+'9e');
    sides(()=>line('M11 365 Q30 352 67 350',blush,2.3));
   });
   if(type===4){
     path('M128 301Q186 323 270 299 L275 352Q244 379 200 377 Q161 383 125 355Z',linear(130,302,145,376,low,mid,low),edge,2.6);
     line('M130 332Q196 356 271 322 M128 344Q180 369 225 354',edge+'91',2);
     line('M132 317Q195 334 267 311',bright+'bf',3);
     sides(()=>{path('M94 320Q67 375 29 408L58 366L31 370L84 312Z',bright,edge,2.4);line('M83 339L50 397',mid,1.4)});
   }else if(!f||type===0){
     const tie=(!f&&[0,2].includes(type));
     path('M136 306 L200 359 L261 302 L294 326 L260 425 L136 425 L109 324Z',collar,'#625072',2.6);
     sides(()=>{
      path('M7 355L42 302L74 325L28 383L14 366L5 404Z',collarShadow);
      path('M0 359 L37 303 L40 283 L76 308 L30 379 L21 347Z',collar,'#665674',2.2);
      path('M42 298L31 355L49 335L64 324Z','#e1d6e0');
      path('M74 298L141 341L106 356L127 373L80 411L35 411Z',mid,edge,2.8);
      path('M74 301L80 323L47 402L63 362L64 337Z',bright);
      line('M109 357L85 345L117 342',edge+'9e',1.9)
     });
     if(tie){
      const tieCol=type===0?'#a7274a':'#146981';
      path('M181 350L201 344L219 352L209 376L220 413L179 413L191 375Z',tieCol,ink,2.3);
      path('M187 355L202 349L213 352L192 359Z M210 383L185 396L187 389L209 378Z',bright);
      line('M192 375L209 376',ink);
     }else{
      path('M191 352 L200 377L211 349L204 354L200 348Z',warm);
      line('M188 347L200 375L215 343 M199 375L199 406','#8c7486',1.7);
      oval(204,389,3.6,3.6,'white','#a795a4',1.4)
     }
     if(!f&&type===2)path('M296 391L329 377L355 388L353 391Z',white);
   }else{
     path('M109 331 Q149 380 200 380 Q248 380 286 328 Q286 361 310 411H93Z',type===1?collar:mid,edge,2);
     sides(()=>{
       path('M74 300L145 348 Q124 377 118 408H61 Q92 355 74 300Z',bg,edge,2.5);
       if(type===1){
        path('M64 305 Q72 339 39 404 L77 404 L96 350 L83 345 L106 337Z',mid,edge,2.3);
        line('M65 337L48 401',bright,5);
       }else if(type===2){
        path('M14 374Q66 345 57 305 Q94 316 101 342 Q75 394 14 391Z',white,edge,1.8);
       }else line('M10 389Q68 391 91 333',bright,3);
     });
     if(type!==2){
       line('M144 316Q160 357 200 367 Q245 354 256 315','#a96248',2.4);
       line('M144 317Q160 355 200 365 Q244 352 255 315','#ffe99e',1.7);
       gemDrop(200,365,.86)
     }else{
       path('M195 380Q163 357 150 364L149 405L195 395L207 395L250 406L249 362L208 381Z',low,edge,2.5);
       oval(200,386,11,11,bright,edge,2)
     }
   }
 }


 function drawEye(d){
  // Width, height, cant, iris size, and the point of the arch vary independently.
  const [xx,yy,slope,ir,arch]=[
   [1,1.05,-4,1.03,.0],[1.05,.84,-8,.98,.08],[.93,1.08,4,1.04,-.15],[1.06,.86,6,1,.15],
   [1.02,1,-12,.94,.04],[.92,.91,0,1.06,-.06],[1.06,.77,-2,.92,-.15],[1.01,.99,8,1,.15],[.94,1,-5,.96,.1],[1.04,.9,-10,1.02,-.1]
  ][a.eye];
  const sx=xx*(f?1:1.01),sy=yy*(f?1:.76),theta=slope+(sad?9:shy?3:0);
  const x=51+a.distance+d*a.view,y=eyeLine;
  // Brow
  let style=a.brow;
  position(x,y-(f?40:36)-(style%2)*3,1,1,theta*.25+(sad?17:shy?7:style===0?-6:style===3?4:0),()=>{
    let arch=(f?-12:-6)-[2,6,0,8,4,-2][style];
    let weight=(f?5.4:8.5)+(style%2?-1:1);
    path(`M-32 2C-17 ${arch*.4} 6 ${arch} 30 -2Q36 0 38 3 Q14 ${arch*.58} -28 ${weight}Q-34 ${weight+1} -32 2Z`,ink);
    line(`M-28 0Q5 ${arch*.8} 29 -3`,base,1.3);
  });
  position(x,y,sx,sy,theta,()=>{
   if(blink){
    path('M-31 6Q1 23 36 3L42 1L39 5L44 4L36 10Q5 31 -31 7Z',lash);
    line('M-17 2Q0 9 20 0',blush,1.6);
    return
   }
   if(playful){
     path('M-32 6Q-1 -28 35 1L41 -4L37 4L44 4L35 8Q7 -13 -32 8Z',lash);
     line('M-20 -10Q2 -23 22 -12',blush,2);
     line('M2 17Q19 16 26 12',lip+'9d',1.5);
     if(f)star(43,9,6,'#fff5ac');
     return
   }
   let top=arch*26,dy=(sad||shy?2:flat?1:0);
   const contour=`M-33 6C-27 -9 ${-18+top} -23 6 -23Q24 -23 34 -9 C32 10 23 22 0 22Q-23 22 -33 6Z`;
   const socket=path(contour,linear(0,-18,1,16,'#b99db2','#f4e9ec','#fffdfc'));
   clip(socket,()=>{
    position(-2.4+(d*a.view*.78)-(shy?d*3:0),dy-1,ir,1,0,()=>{
      oval(0,-1,20.6,24.7,linear(1,-19,0,23,dark,dark,iris,light),dark,2.8);
      oval(0,3,16.7,18.6,linear(1,-4,1,21,iris,light,gem));
      // Lower iris refracted light
      path('M-17 4Q0 22 17 4Q10 22 0 21Q-14 20 -17 4Z',gem+'d5');
      path('M-13 14L-16 4L-9 12L-8 5L-3 16L3 10L5 17L9 7L11 13L15 7Q12 20 0 20Q-9 21 -13 14',light+'a9');
      oval(0,-3,9.6,15.6,dark);
      oval(0,0,7.3,11.5,linear(0,-4,0,11,'#180f23',dark,iris));
      path('M-22 -1C-14 -8 7 -11 21 -3V-28H-22Z',dark+'df');
      line('M-10 17Q-3 21 6 19',gem,2);
      for(let j=-2;j<3;j++){
       let u=j*.62;oval(Math.sin(u)*15,Math.cos(u)*15,1.25,1.8,gem,null,1,-u)
      }
    });
    path('M-38 11 C-19 -14 1 -19 36 -2L37 -31L-38 -30Z',dark+'55')
   });
   line('M-24 15Q-8 25 8 22Q20 20 25 14','#883e4d99',1.5);
   path('M7 22Q24 20 31 8Q25 21 7 22Z',lash);
   if(f)line('M24 16L28 18M18 19L20 21',lash,1.4);
   line('M-26 -11 C-14 -29 5 -35 22 -26',lip+'b4',1.7);
   line('M-19 -17 Q-8 -27 1 -28',white,1.2);
   if(f){
     path(`M-34 8C-29 -12 ${-15+top} -31 11 -27 C23 -26 30 -20 35 -17 Q39 -16 45 -24 Q43 -15 38 -12 Q42 -9 46 -11 L34 1 L31 7 Q32 -10 19 -15 Q-10 -30 -34 8Z`,lash);
     path('M18 -23Q27 -21 28 -30 L31 -21 Q35 -21 38 -28Q37 -17 33 -14L22 -19Z',lash);
     path('M32 -8Q40 -4 43 -5L32 2Z',lash)
   }else{
     path(`M-35 9 Q${-10+top} -38 23 -23Q30 -21 36 -17L41 -19 L36 -9L34 2L30 -9 C23 -25 -11 -29 -35 9Z`,lash);
     line('M29 -12L34 -7',ink,2);
   }
   line('M-31 4C-26 -9 -10 -23 5 -22Q25 -22 33 -9',lash,2);
   position(0,0,d,1,0,()=>{
     let off=d>0?-2:2;
     oval(-7+off,-10,6.6,5.2,'#fff',null,1,-.44);
     oval(1+off,-15,2.3,2.3,'#fffcf8');
     oval(10+off,8,3.3,3.1,white);
     if(f||warmSmile)star(7+off,5,warmSmile?6.8:4.9,'white',14);
     oval(-12+off,11,1.6,1.5,'#fff6e5')
   });
  });
 }
 function ear(x){
  position(x,0,x>200?1:-1,1,0,()=>{
   path('M-9 176C13 149 30 172 21 197Q19 220 2 225Q-8 228 -12 216Z',linear(7,170,-12,206,skin,shade),outline,2.4);
   path('M-1 209C3 177 20 169 15 188Q11 203 -1 209Z',blush);
   line('M1 191Q12 163 19 183 M3 211 Q13 206 7 195',lip+'bc',1.8);
   if(before)return;
   if(f&&a.ear===1)gemDrop(9,219,1.22);
   else if(f&&a.ear===2)oval(10,232,9,15,null,'#bb763f',3.9),oval(11,232,9,15,null,'#ffe7a0',2);
   else if((f&&a.ear!==3)||(!f&&a.ear===2&&x>200))oval(8,219,5,5,radial(6,217,7,'#fff',f?'#fce4b4':'#8687ad'),'#8d5248',1.5)
  });
 }
 function features(){
   ear(89);ear(311);
   const shift=a.view*1.9,depth=chin-49,point=200+shift,
    angular=(!f?7:0)+[0,3,-1,0,-3,6,-2,3,5,-1][a.shape],
    pointWidth=(!f?22:15)+[1,5,-4,-3,-3,8,0,6,1,3][a.shape];
   let outlineFace=`M89 119Q92 42 193 34Q317 31 312 144 L304 206 Q${303+jaw} 238 ${277+angular} ${depth+1} C${250+angular} ${chin-21} ${point+pointWidth} ${chin} ${point} ${chin} C${point-pointWidth} ${chin} ${150-angular} ${chin-21} ${123-angular} ${depth+1} Q${96-jaw} 236 95 206Z`;
   const z=path(outlineFace,radial(196,222,115,skin,skin,warm,shade),outline,2.45);
   clip(z,()=>{
    path('M279 74Q317 238 237 282L347 245L340 95Z',shade+'aa');
    path('M109 130Q96 231 158 278L73 236L70 125Z',blush+'4a');
    sides(d=>{
      let x=69+d*a.view,y=eyeLine+32;
      position(x,y,1,.58,0,()=>{
       oval(0,0,48,49,radial(0,0,48,shy||playful||warmSmile?'#ff7f92b0':flat?'#f78b8748':'#ff828579','#fa847c2d','#ff8a8600'))
      });
      if(!flat){
       for(let i=0;i<4;i++){
        let j=x-9+i*6;line(`M${j} ${y-2}l-3 6`,shy?'#df6272ce':lip+'5f',1.25)
       }
       oval(x+5,y-4,3,1.7,skin+'e9')
      }
      if(a.mark===0){
       for(let i=0;i<7;i++)oval(x-27+((i*19)%36),y+((i*7)%13)-6,1.25,1.05,lip+'9c');
      }
    });
    let bangs=fringePath();
    v.save();v.translate(0,9);path(bangs,blush+'7b');v.restore();
   });
   sides(d=>drawEye(d));
   if(a.mark===1||a.mark===6)oval(200+(a.mark===6?-1:1)*69,eyeLine+28,2.1,2,dark);
   position(point+1,eyeLine+(f?37:41)+(a.nose%2)*2,1,1,0,()=>{
    path(f?'M2 -10L-4 0L3 3Z':'M4 -14L-6 0L4 4Z',shade);
    line(a.nose===1?'M-3 -3L-4 0L0 2':f?'M-2 0L1 1':'M-4 0L1 3',lip,1.8);
    oval(1,-6,1.8,2,white);if(!f&&a.nose!==1)line('M3 -26Q2 -23 2 -17',shade,2.1)
   });
   position(point,chin-(f?40:47)-(a.lip%3)*1.5,sw*[1,1.13,.85,.94,1.05][a.lip]*(f?1:1.14),1,a.lip===3?-4:0,()=>{
    const lipInk=f?'#963d4d':'#713448';
    if(playful||(smile&&a.grin)||warmSmile){
      let z=path(playful?'M-24 -4 Q-6 0 23 -5 Q18 18 1 18 Q-14 19 -24 -4Z':'M-19 -2 Q-4 1 19 -4 Q12 13 1 13 Q-10 14 -19 -2Z','#a32e48',lipInk,1.9);
      clip(z,()=>{oval(2,17,18,11,'#ff8992');path('M-19 -6 Q-3 0 21 -7 L19 -1Q1 6 -19 0Z',white)});
      line(playful?'M-5 21Q0 23 6 21':'M-5 16Q0 17 6 15',shade,2.4)
    }else{
      if(f&&!sad)oval(0,3,16,5,radial(0,4,14,'#f28f8a83','#e8878805'));
      let m=sad?'M-14 4Q-4 -3 10 0L15 3':flat?'M-14 1Q-5 3 1 1L15 1':shy?'M-16 -1Q-7 6 1 3Q12 3 17 -3':a.lip===0?'M-18 -2Q-9 5 0 2Q11 4 19 -2':'M-21 -2Q-4 8 11 2Q18 0 22 -4';
      if(!sad&&!flat&&!shy)m=[
       'M-17 -2Q-7 4 0 2Q9 5 17 -2','M-21 -2Q-1 9 19 -3','M-15 -1Q-1 7 16 -1',
       'M-21 0Q4 7 23 -6','M-21 -2C-5 8 9 8 21 -3Q0 4 -21 -2Z'
      ][a.lip];
      if(a.lip===4&&smile)path(m,'white');
      line(m,lipInk,2.2);
      if(!flat&&!sad)oval(shy?16:[16,18,15,20,18][a.lip],a.lip===3&&!shy?-4:-1,2.75,1.65,lipInk+'75');
      line('M-5 9Q-1 10 4 9',shade,2.7);if(f)oval(1,7,4,1.25,white)
    }
   });
   if(a.spec)glasses();
 }
 function glasses(){
  let y=eyeLine+5,k=a.spec===2?'#402741':'#91555a';
  sides(d=>position(52+d*a.view,y,1,1,0,()=>{
   let glass=a.spec===2?'M-42 -24Q0 -32 45 -23L40 12Q37 32 0 30Q-36 32 -38 9Z':'M-40 -2C-40 -51 40 -49 41 -4C42 45 -37 47 -40 -2Z';
   path(glass,linear(0,-28,0,30,'#c1dcfc35','#ece9f600','#d3ccff29'),k,a.spec===2?4.3:3.1);
   path('M17 -20L27 -20L6 18L0 18Z','#fff9f234');
   line('M40 -12L59 -20',k,4);
   line('M17 31Q35 26 38 11','#ffd697',1.6)
  }));
  line(`M${190+a.view} ${y-4}q10 -7 20 0`,k,3);
 }


 const frontF=[
 // wispy, blunt, centre curtain, swept, feathered, narrow part, fringe with gap, soft arch, tucked, open
 'Q295 151 287 115Q290 135 297 142Q261 120 247 89Q252 128 272 134Q228 129 216 98Q218 129 235 141Q209 136 193 95Q191 130 201 143Q180 134 179 108Q158 145 132 149Q147 134 151 115Q125 152 105 154',
 'L288 133L258 136L251 102L250 137L210 141L198 122L199 141L171 140L166 122L161 140L123 135L118 117L113 133L101 130',
 'Q303 127 282 116C251 102 220 77 201 57Q216 103 241 121Q201 110 191 78Q180 113 165 121Q172 107 171 93Q154 125 109 142L100 163',
 'C302 116 270 102 242 65Q259 126 172 149Q204 131 210 109Q169 146 118 133Q145 130 161 114Q101 131 98 171',
 'Q288 108 275 101Q277 125 289 143Q260 130 248 111L258 136Q231 127 223 99Q220 134 241 146Q212 145 197 118L192 147L172 123Q158 146 133 148L146 126Q106 153 93 137',
 'Q287 114 274 100Q271 120 281 136Q210 104 175 73Q166 132 205 146Q139 148 148 94Q118 139 100 151',
 'Q285 150 272 119L268 141L234 135L215 94L225 138L178 132L175 104Q169 130 155 135L129 136L131 93Q124 128 113 133L96 144',
 'Q301 141 273 117Q275 135 286 147Q248 134 225 103Q227 125 238 135Q190 129 182 90Q164 144 101 150',
 'Q315 143 281 128C210 113 186 70 160 68Q161 92 179 104Q144 95 144 79Q123 128 96 161',
 'Q305 111 276 103Q252 95 224 64Q234 89 261 101Q206 92 201 58Q184 109 117 131Q145 116 143 103Q122 122 94 159'
 ];
 const frontM=[
 'Q289 136 287 112Q275 123 288 148Q250 128 248 87Q220 132 185 162Q196 138 194 119Q159 146 121 147Q148 131 155 106Q120 136 107 126L97 162',
 'L287 106L284 136L253 99L263 142L219 113L195 163L189 116L149 140L158 105L117 131L122 104L91 137',
 'Q298 124 249 96Q209 71 207 52Q199 100 245 122Q202 109 193 69Q185 127 119 151Q146 129 148 110L100 152',
 'Q307 143 264 87Q270 115 293 129Q250 116 242 99Q202 137 162 128L190 104Q129 139 99 131',
 'L279 98Q273 131 251 146L263 108L223 132L226 105Q211 144 178 158Q183 138 182 115L139 146L147 116Q125 143 94 133',
 'Q290 120 267 106Q270 123 280 133Q244 121 221 90Q221 110 236 129Q201 120 196 103Q173 124 146 121L158 109Q125 131 95 146',
 'Q296 108 273 90L269 106Q239 95 212 68C186 113 168 127 117 137L151 97Q115 106 98 139',
 'Q300 124 240 92Q255 113 278 124Q208 117 181 65C150 76 145 119 171 145Q113 128 130 89L90 139',
 'Q315 143 289 128Q230 110 215 81L225 116L190 95L163 128L153 107L134 133L126 111L90 140',
 'Q295 103 260 67L278 117L249 95Q209 146 164 149Q187 125 203 106Q168 120 118 128L94 152'
 ];
 function fringePath(){
  const crownF=[
   'C49 100 95 14 188 18C265 -1 346 65 336 169',
   'C48 70 107 4 217 18Q346 25 336 169',
   'C44 72 128 0 194 23C268 -9 356 84 336 169'
  ];
  const crownM=[
   'Q61 147 54 129L67 132Q50 117 47 91Q57 102 72 99L64 73L83 80Q93 33 163 24L149 14Q173 9 201 21Q226 5 274 12L247 23Q299 24 326 71L307 66Q339 91 346 136L333 124L336 169',
   'L57 107L71 116L60 68L94 87L93 42L116 51L153 16L160 30L201 5L198 25L252 13L245 27L297 34L281 42L342 71L323 84L355 134L333 131L336 169',
   'C46 118 70 49 132 27Q176 12 201 25Q254 3 299 45Q354 89 336 169',
   'C45 115 83 74 96 67Q89 46 127 41Q131 14 178 24C193 1 239 19 258 29Q304 21 314 74Q349 80 336 169',
   'Q46 94 106 59Q97 46 86 45Q133 26 165 37Q123 22 127 10Q153 21 177 15C262 -6 352 67 336 169'
  ];
  const crown=f?crownF[[0,1,2,0,1,0,1,2,0,2][part]]:crownM[[0,1,2,3,0,3,1,2,4,4][part]];
  const ends=f?'Q342 185 330 204L320 181L307 222Q305 155 292 144':'L333 196L317 171L307 202L302 155L292 136';
  return 'M64 166'+crown+ends+(f?frontF:frontM)[part]+(f?'Q85 164 95 222Q63 195 64 166Z':'L91 196L80 164L68 189L64 166Z')
 }
 function rear(){
  if(!f&&[3,5,8].includes(hairN)){
    locks('M65 161Q28 121 68 89Q57 46 110 52Q130 10 194 26C223 7 306 7 317 59Q369 87 325 163L196 100Z',base,2.5);
    thread('M70 126Q39 88 78 69 M217 35Q276 -6 303 40 M332 99Q361 129 329 141');
  }
  if(!f&&[1,6].includes(hairN)){
    locks('M95 142Q51 140 51 95Q59 105 76 90Q78 52 112 42L105 53Q156 13 214 28Q260 15 301 62Q322 84 344 68Q340 88 324 95Q348 101 354 135L320 117L327 138Z',base,2.4);
  }
  if(f&&[7,8].includes(hairN)){
   locks('M97 141Q37 65 118 54Q143 -7 199 22Q286 -1 315 105L261 126Z',base);
   thread('M137 65Q162 3 191 18 M241 22Q288 4 305 72')
  }
 
  const deep=linear(90,92,295,391,base,shadow,ink,shadow);
  if(f&&hairN===3){
   locks('M85 113C15 98 30 34 66 28C111 -13 185 31 174 85Z');
   locks('M57 93C30 67 63 14 109 21C69 33 75 90 57 93Z',base,1.8);
   thread('M52 72Q52 6 123 26M70 71Q87 11 144 35');
   streak('M53 53Q63 32 93 28L79 33L78 36L69 41L72 36Z')
  }
  if(f&&[2,9].includes(hairN)){
   const side=hairN===9?-1:1;
   position(200,0,side,1,0,()=>{
    locks('M-88 99C-118 29 -208 102 -176 203Q-130 326 -189 358Q-166 355 -151 331Q-148 354 -178 380Q-77 365 -99 222Q-50 174 -88 99Z',linear(-184,177,-110,224,hi,base,shadow));
    streak('M-113 105Q-211 85 -136 275C-156 202 -175 122 -113 105Z');
    locks('M-141 113C-162 134 -113 241 -152 302Q-186 371 -103 383C-176 343 -122 326 -110 282Z',base,1.7);
    thread('M-131 85 C-198 60 -206 181 -173 255 M-152 87 Q-205 115 -146 244');
    path('M-137 100C-164 59 -182 72 -175 93L-159 114L-183 168L-167 156L-157 173L-143 115Z',mid,edge,2.2)
   })
  }
  if(f&&[0,4,5,7,8].includes(hairN)){
   let back=[
    'M67 130C51 245 86 271 19 339Q40 333 54 316Q49 356 13 388Q41 380 57 361L24 414L381 414Q350 380 347 344Q371 375 394 366Q342 331 346 272Q353 197 331 119Z',
    'M72 110C59 149 14 169 39 224Q53 254 34 284Q8 320 35 352L25 330Q28 366 74 396L114 426L362 409Q329 387 357 344Q398 287 344 250Q375 205 331 112Z',
    'M68 123Q56 240 69 330L76 299L82 384L133 395L146 339L149 397L265 401L311 380L330 290Q334 368 352 396L335 129Z',
    'M70 112Q41 191 64 266Q20 301 20 341Q52 304 89 315C33 399 106 424 113 423L312 416Q391 396 376 347Q343 282 345 246Q362 138 319 101Z',
    'M65 125Q66 220 29 297Q60 275 72 249Q69 330 42 354Q87 356 124 320Q182 372 292 329Q331 356 370 340Q322 326 325 252L357 304L336 143Z'
   ][[0,4,5,7,8].indexOf(hairN)];
   locks(back,deep,3.2);
   clip(back,()=>sides(()=>{
     path('M82 218Q135 243 116 407Q123 356 81 347Z',ink+'95');
     path('M129 144 Q176 251 134 375 Q167 337 158 283L205 381L193 136Z',base);
     path('M120 142 Q170 258 132 323 Q155 253 126 228Z',hi);
     thread('M131 172Q181 262 133 392 M124 215Q141 254 113 322');
   }))
  }else if(f&&hairN===1){
   locks('M67 108Q31 277 103 299L92 277L134 311L133 280L273 312L277 284L291 305Q370 258 330 112Z',deep,3.3);
   sides(()=>{streak('M131 140Q160 221 104 289Q145 255 129 175Z',base);thread('M120 188Q140 266 87 288')})
  }else{
    const rearShape=f||[1,2,6].includes(hairN)?'M69 123Q61 213 83 239L94 214L112 260L124 244L149 268L255 262L282 245L315 229L333 157Z':
     [0,3,7,8].includes(hairN)?'M66 132L77 215L89 200L79 234L103 217L99 255L119 234L120 266L139 251L147 281L245 266L271 245L286 264L289 229L317 245L309 218L333 210L326 181L337 151Z':
     'M66 120Q82 193 54 220Q72 216 89 208Q89 251 68 257Q85 261 102 245Q110 269 95 281Q128 277 132 254L148 287L269 265Q288 288 309 279L298 261Q326 271 330 260L308 226L337 228L331 132Z';
    locks(rearShape,deep,3);
    if(!f&&[4,5,9].includes(hairN))clip(rearShape,()=>sides(()=>{path('M105 170Q112 244 123 251L97 236L92 243L98 227Z',base)}))
  }
 }


 function bangs(){
   const z=locks(fringePath(),hairPaint,3.2);
   clip(z,()=>{
    const center=[221,201,191,244,174,168,192,162,144,208][part];
    // Curved locks and a broken band of reflected light
    sides(d=>{
     let u=(center-200)*d;
     line(`M${u-4} 34Q58 23 111 77`,shadow+'85',1.7);
     path(`M${u} 32Q117 49 119 125Q120 62 ${u+40} 46Q126 79 107 144Q113 59 ${u} 32`,base+'a6');
     streak('M146 118Q116 66 89 61Q116 71 128 117L126 104L136 146L126 138L139 173Z',shadow+'a3');
     thread('M64 45 Q127 79 96 155 M105 60 Q146 99 131 173 M69 53 Q93 72 94 98',1.05);
     path('M101 60Q118 75 114 116Q123 125 137 137L149 222L97 210Z',shadow+'77')
    });
    if(part===0&&f){
     streak('M208 38Q156 43 148 112Q174 47 208 38 M176 133Q194 97 180 71Q198 120 201 132Z',hi);
     path('M178 69Q189 137 202 140L200 153L160 139Q177 128 178 69M201 48Q203 147 241 121L240 147Q199 160 201 48',shadow+'87');
     thread('M224 45Q216 90 244 122M188 52Q158 79 174 122M210 53Q194 86 202 110M126 98Q115 127 84 140');
    }else if((!f&&[0,1,4,6,9].includes(part))||[3,5,7,8].includes(part)){
     const s=[5,7,8].includes(part)?-1:1;
     position(200,0,s,1,0,()=>{
      path('M51 62Q9 134 -53 148L-2 156L22 119L30 140L66 147L39 119Q62 69 51 62Z',shadow+'a0');
      path('M47 45Q-21 81 -66 133Q-28 73 47 45 M65 50Q64 111 101 133Q57 116 65 50',base+'a6');
      thread('M38 43Q-56 77 -85 150 M25 63Q21 91 -35 128 M58 50Q48 110 84 121');
      streak('M34 40Q-71 53 -93 119Q-71 69 34 40 M58 63Q49 112 10 140Q63 114 58 63',hi+'9c')
     })
    }else{
     sides(d=>position(0,0,1,1,0,()=>{
      let o=(center-200)*d;
      path(`M${o} 54Q${o+9} 129 67 149Q${o+38} 148 ${o+35} 100Q${o+49} 144 84 163Q${o-19} 141 ${o} 54`,shadow+'92');
      thread(`M${o+10} 47 Q62 73 64 153 M${o+14} 37 Q81 64 77 108 M${o} 41Q${o+6} 120 49 140`,1.1)
     }))
    }
    // Shine broken up by the direction of the individual locks
    const sheen=linear(93,87,295,68,glint+'99',rim+'b6',glint+'8f',glint+'c0');
    streak('M72 117Q84 87 121 78L109 90Q131 77 157 75L154 68L181 65L170 75L196 67L185 83L157 84L166 78L139 92L143 85L132 88L118 102L122 94Q89 102 76 124Z',sheen);
    streak('M206 64L225 66L220 61Q266 64 295 83L287 84L306 99L273 87L264 77L266 85L244 79L237 70L237 74L213 74Z',sheen);
    streak('M167 69L178 68L167 75L161 76Z M260 72L274 74L279 81Z M100 93L112 86L104 97L99 99Z',rim+'bc');
    line('M71 78Q110 25 171 26 M218 23Q274 12 316 78',rim+'85',4.7);
    line('M60 135Q75 57 154 33M229 21Q305 28 334 136',rim+'9a',2);
    line('M136 71Q150 64 157 63M255 94L263 96 M115 111L120 108',glint,2.5);
    if(f)star(121,83,7,rim,29);
   });
   if(!f){
    if([3,5,8].includes(hairN)){
     locks('M70 92C38 125 53 170 88 172Q65 158 79 140Q78 160 105 151C80 144 118 112 90 79',linear(77,82,68,159,hi,base,shadow),2.1);
     thread('M106 113Q76 172 112 167 M70 125Q54 156 98 162');
     streak('M65 108L71 98L71 110L85 99L78 116L75 112L58 123Z');
     locks('M275 62Q307 85 282 131Q310 114 308 93C338 127 303 135 315 157Q331 129 352 143Q330 135 339 107Q345 69 299 62',linear(282,61,329,143,hi,base,shadow),1.85);
     line('M287 70Q305 77 293 110 M308 68Q341 78 328 122',hi,3.4);
     thread('M225 36Q258 13 281 45 M309 91Q328 120 305 143');
    }
    if([2,7,9].includes(hairN)){
     locks('M116 56Q53 105 84 177Q89 138 125 112L104 138Q154 123 170 75',linear(130,62,110,168,hi,base,shadow),1.75);
     streak('M91 95L126 71L116 85L150 69L119 97L122 89L82 112Z');
     thread('M129 78Q96 102 94 143M155 67Q139 111 111 120')
    }
    if([0,1,4,6,8].includes(part)){
      locks('M252 51C245 114 214 106 181 162Q203 112 204 87Q173 114 144 125Q193 73 203 60',linear(227,58,216,145,hi,base,base),1.8);
      streak('M197 71L223 62L210 74L229 69L216 83L204 79L195 87L199 78L181 87Z');
      thread('M249 52Q247 112 210 126M200 88Q197 117 157 148')
    }
    if([0,4,5,7,8].includes(hairN)){
     thread('M84 95Q68 139 49 144M213 29C247 3 287 8 299 26M275 45Q337 50 349 104',1.8);
     locks('M74 114Q77 138 54 158L74 156L83 189L84 141L102 181L95 122',base,2);
     thread('M81 152L77 183 M277 117Q284 145 301 164')
    }
   }else{
     if(part===0)thread('M182 90 Q178 120 163 140 M215 99 Q215 142 246 151');
     if(hairN%2===0)line('M115 52Q170 -2 212 27 M91 71 Q30 102 62 183',ink+'aa',1.6)
   }
 }
 function sideLocks(){
   sides(d=>{
    if(!f){
     if([2,6].includes(hairN))return;
     let k=hairN%3;
     let lock=['M107 74Q108 151 86 158L100 150L102 205Q105 178 122 161L130 189Q151 116 107 74','M102 78Q138 165 87 172L106 173L114 211Q121 150 138 143L124 143Q149 99 102 78','M115 82C90 119 95 148 106 187L107 167L125 209L124 174L138 174Q131 155 131 145Q153 179 157 155Q131 130 115 82'][k];
     locks(lock,linear(117,72,100,196,hi,base,shadow),1.8);
     path('M113 99Q132 128 116 155L121 138L108 145Q120 111 113 99Z',hi+'ad');thread('M113 135L114 162');
     return
    }
    const long=[0,4,5,7,8].includes(hairN),single=[2,3,6,9].includes(hairN);
    const strands=[
     'M97 87C139 140 58 218 119 269C152 295 141 333 123 338C160 321 163 282 137 255C96 210 164 162 97 87',
     'M103 95C130 188 60 232 130 282C98 259 128 210 137 178Q139 122 103 95',
     'M101 92C145 144 69 214 110 294C89 215 159 142 101 92',
     'M102 94C128 165 70 203 116 253C87 205 144 149 102 94',
     'M101 95C156 181 47 212 110 278C155 320 98 359 92 359C199 328 106 267 111 233C121 196 151 149 101 95',
     'M103 87Q89 153 99 253L104 232L112 271L127 244Q144 114 103 87',
     'M97 89Q113 125 83 194Q121 162 112 123L127 139Z',
     'M102 83C121 198 25 235 103 314Q108 317 119 321C82 280 89 263 119 196Q138 150 102 83',
     'M93 77C132 190 36 212 140 306C80 227 154 187 93 77',
     'M98 99Q76 161 122 247Q112 187 125 145Z'
    ];
    const lock=long&&d<0&&hairN===0?'M98 81C147 163 57 244 114 314Q136 332 109 365C194 316 108 279 132 208Q160 133 98 81':strands[hairN];
    const z=locks(lock,linear(115,99,115,335,hi,base,shadow,base),1.7);
    clip(z,()=>{
      streak('M97 111Q122 141 104 217Q124 160 117 109Z',glint+'aa');
      line('M127 110Q127 151 104 209 M100 204Q81 252 124 278',hi,5);
      line('M120 120Q149 174 92 207 M114 178Q107 238 118 251',shadow,2.4);
      line('M86 197Q66 265 116 296M138 226C113 251 173 302 119 350',rim+'aa',3);
    });
    if(!single){
     thread('M96 139C110 173 68 224 103 265',1.2);
     if(long&&hairN!==5)thread('M133 151C162 208 94 224 154 294Q182 335 139 354',1.3)
    }
   });
 }


 function ornaments(){
  if(!f||before)return;
  if(a.orn===1||a.orn===4){
   function bloom(x,y,s,rot){
    position(x,y,s,s,rot,()=>{
     for(let j=0;j<5;j++)position(0,0,1,1,72*j,()=>{
      path('M0 2 Q-17 -9 -6 -20 L0 -17 L4 -21 Q16 -13 0 2Z',linear(0,-19,0,1,'#fffbe4','#ffd2d7','#f68298'),'#b75874',1.4);
      line('M0 -4L-3 -10M2 -3L4 -9','#e06a6d',1.4)
     });
     oval(0,0,5,5,jewel,'#cc6d57',1);star(2,-2,5)
    })
   }
   bloom(89,120,.92,-14);bloom(72,146,.57,8);
   star(94,102,9,'#fffbd8')
  }else if(a.orn<3){
   line('M314 112L278 128 M319 124L286 139','#753c56',7);
   line('M314 110L278 126 M319 122L286 137',jewel,4);
   star(297,118,9,shine,30)
  }else if(a.orn===5){
   line('M66 145Q83 9 201 26Q317 26 334 148',ink+'aa',10);
   line('M66 145Q83 9 201 26Q317 26 334 148',bright,6)
  }
 }
 head(rear);suit();head(()=>{faceSpace(features);bangs();sideLocks();ornaments()});
}

