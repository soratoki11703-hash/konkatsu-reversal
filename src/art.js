
// Pixel scenery. Everything is drawn at runtime, with no external assets.
function landscape(){
 const c=document.querySelector('#sky'), ctx=c.getContext('2d');
 const ww=window.innerWidth,hh=window.innerHeight;
 const h=360, w=Math.round(h*ww/hh), mid=w/2;
 c.width=w; c.height=h;
 const rand=prng(77838), rr=(a,b)=>a+Math.floor(rand()*(b-a+1));
 const r=(x,y,n,m,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(n),Math.ceil(m))};
 function line(x1,y1,x2,y2,color,n=1){
  let d=Math.max(Math.abs(x2-x1),Math.abs(y2-y1),1);
  for(let i=0;i<=d;i++) r(x1+(x2-x1)*i/d,y1+(y2-y1)*i/d,n,n,color);
 }
 let sky=ctx.createLinearGradient(0,0,0,300);
 ['#242054','#483381','#7751ab','#b664b6','#ff8894','#ffbf85','#85539c'].forEach((col,i)=>sky.addColorStop([0,.19,.36,.5,.64,.798,1][i],col));r(0,0,w,h,sky);
 let sunX=mid+Math.min(140,w*.35), sunY=218;
 let halo=ctx.createRadialGradient(sunX,sunY,16,sunX,sunY,130);
 halo.addColorStop(0,'#ffda83cd');halo.addColorStop(1,'#ff989900');r(0,0,w,h,halo);
 for(let i=0;i<Math.round(w*.36);i++){
  let x=rr(2,w-2),y=rr(1,173);
  r(x,y,1,1,rand()<.6?'#fbdde89c':'#ffe1ba61');
  if(i%15===0){r(x-1,y,3,1,'#fff0dd');r(x,y-1,1,3,'#fff0dd');r(x,y,1,1,'#fff')}
 }
 for(let j=-29;j<30;j++){
  let k=Math.round(Math.sqrt(900-j*j));if(![2,9,11,17,18,23,24,25].includes(j))r(sunX-k,sunY+j,k*2,1,j<0?'#fff7c9':'#ffdf9e')
 }
 function cloud(x,y,n,pal){
  const a=rr(0,5);
  for(let j=0;j<n;j+=2){
   let m=j/n, u=Math.sin(m*3.14)*(.35+.36*Math.sin(m*12+a)+.5*Math.sin(m*7+a)+.38);
   let f=Math.round((.012+Math.max(0,u)*.13)*n/2)*2;
   r(x+j,y-f,2,f,pal[0]);if(f>2)r(x+j,y-f+2,2,f-2,pal[1]);
   if(j>n*.16&&j<n*.76)r(x+j,y-2,2,2,pal[2])
  }
  for(let j=0;j<5;j++)r(x+rr(-10,n),y+rr(0,3)*2,rr(5,27),1,pal[j%3]);
 }
 for(let i=0;i<Math.ceil(w/22);i++){
  let y=rr(102,227);cloud(rr(-85,w),y,rr(15,85),y<170?['#cd74c055','#774fa760','#ab66bb66']:['#ffb491','#ea799b99','#ffa59a'])
 }
 for(let i=0;i<12;i++)r(rr(-20,w),rr(208,239),rr(8,40),1,'#ffe7b066')
 const horizon=280;
 function city(y,scale,base,edge,side,light,wide){
  for(let i=-8;i<w;){
   let span=rr(4,wide), ht=rr(7,scale)+Math.max(0,Math.abs(i-mid)/w-.24)*scale*1.6;
   ht=Math.floor(ht);
   r(i,y-ht,span,ht,base);
   r(i+span-3,y-ht,3,ht,side);
   r(i,y-ht,span,1,edge);
   if(rand()>.45){r(i+2,y-ht-3,span-4,3,base);r(i+2,y-ht-3,span-4,1,edge)}
   if(rand()>.75){let t=rr(6,13);r(i+3,y-ht-t,1,t,side);r(i+3,y-ht-t,1,1,'#ffbb80')}
   for(let a=i+1;a<i+span-2;a+=3)for(let b=y-ht+3;b<y-1;b+=4){
    if(rand()>.48)r(a,b,rand()>.4?2:1,2,light[rr(0,light.length-1)])
   }
   i+=span+rr(-2,1);
  }
 }
 city(265,23,'#cd6595','#ffa07e','#b76092',['#ff9e85','#f98b91'],10);
 city(273,36,'#875095','#e37c96','#70468c',['#c571ab','#ffad86','#a461a1'],15);
 function tower(x,bottom){
  const base='#70325f', peach='#ff936b', red='#da4a65',spark='#ffe399';
  // antenna
  r(x-1,bottom-141,2,72,base);r(x-1,bottom-138,1,67,peach);
  for(let u=0;u<5;u++)r(x-2,bottom-134+u*5,4,3,u%2?spark:red);
  r(x-1,bottom-142,2,2,spark);r(x-1,bottom-145,1,2,'#fffab3')
  let half=j=>j>98?2:j>42?Math.round(2+(98-j)*.085):Math.round(7+(42-j)*(42-j)*.007);
  for(let j=1;j<105;j++){
   let q=half(j);
   for(let d of [-1,1]){r(x+d*q-1,bottom-j,3,1,base);r(x+d*q,bottom-j,1,1,j>75||j<50?peach:spark)}
   if(j%6===0){r(x-q,bottom-j,q*2,1,red);for(let d of [-1,1])line(x-q*d,bottom-j,x+half(j+6)*d,bottom-j-6,base)}
  }
  for(let [j,n] of [[51,10],[97,5]]){
   r(x-n,bottom-j-5,n*2+1,6,base);r(x-n,bottom-j-5,2*n+1,1,peach);
   r(x-n,bottom-j-3,n*2+1,2,spark);for(let a=-n;a<n;a+=3)r(x+a,bottom-j-3,1,2,red)
  }
  r(x-9,bottom-23,19,2,base);
 }
 tower(Math.round(Math.max(ww<560?9:24,mid-178-w*.018)),horizon-7);
 city(horizon,35,'#463379','#8e4a8a','#583384',['#7a51a7','#ffb576','#eb7897','#b975ca'],19);
 function highrise(x,y,n,m,facade,light,hot){
   r(x,y,n,m,facade);r(x+2,y-4,n-4,4,facade);r(x-1,y,n+2,1,hot);
   for(let j=3;j<m-3;j+=5){
    r(x+2,y+j,n-4,2,light);
    for(let i=2;i<n-2;i+=3)if(rand()>.32)r(x+i,y+j,2,2,rand()<.7?facade:'#ffce8b');
   }
   r(x+n-3,y,1,m,hot);r(x+4,y-13,1,10,facade);r(x+4,y-14,1,1,'#ff7087')
 }
 if(w>250){
   highrise(w-42,159,24,121,'#402966','#985ea1','#ff8496');
   highrise(w-61,192,16,88,'#4e3377','#8660ae','#a074b8');
   highrise(w-24,211,27,69,'#2c255d','#8a5898','#bd67bc');
   highrise(2,181,24,99,'#392963','#82529e','#e882ad');
   highrise(24,212,15,68,'#3a306f','#915dae','#f59d91');
 }
 // waterfront
 let river=ctx.createLinearGradient(0,horizon,0,h);
 ['#944e90','#522f79','#302356','#181733'].forEach((v,i)=>river.addColorStop(i/3,v));r(0,horizon,w,h-horizon,river);
 for(let j=0;j<w*2.3;j++){
   let x=rr(-5,w),y=rr(280,343);
   let near=Math.abs(x-sunX)<(y-252)*.82;r(x,y,rr(1,11),1,near?(rand()<.36?'#ffa981b0':'#ff86a665'):rand()<.15?'#fe868b5e':'#ac77dc56')
 }
 for(let x=0;x<w;x+=3)r(x,horizon-1,2,1,rand()>.28?'#ffc590':'#c564a2');
 for(let x=0;x<w;x+=48){
   r(x,321,5,31,'#19183c');r(x,321,5,1,'#a56b9e');r(x+1,321,1,30,'#43316a')
 }
 r(0,325,w,3,'#1e183e');r(0,324,w,1,'#a96495');r(0,342,w,2,'#201a40');
 r(0,351,w,9,'#161632');r(0,350,w,1,'#805287')
}
function bounds(x,a,b){return Math.min(b,Math.max(a,x))}
function pixel(c,w,h){
 c.width=w;c.height=h;
 const v=c.getContext('2d');v.imageSmoothingEnabled=false;
 function r(x,y,n,m,k){v.fillStyle=k;v.fillRect(Math.round(x),Math.round(y),n,m)}
 function line(x,y,X,Y,n,k){
  const d=Math.max(Math.abs(x-X),Math.abs(y-Y),1);
  for(let i=0;i<=d;i++)r(x+(X-x)*i/d,y+(Y-y)*i/d,n,n,k)
 }
 function poly(coords,col){
  let min=90,max=-1;
  for(let j=1;j<coords.length;j+=2){min=Math.min(min,coords[j]);max=Math.max(max,coords[j])}
  for(let y=min;y<max;y++){
    let scan=[];
    for(let i=0;i<coords.length;i+=2){
     let j=(i+2)%coords.length,dy=coords[j+1]-coords[i+1];
     if(dy&&(y-coords[i+1])*(y+.001-coords[j+1])<=0&&y<Math.max(coords[j+1],coords[i+1])&&y>=Math.min(coords[j+1],coords[i+1]))
      scan.push(Math.round(coords[i]+(y+.5-coords[i+1])*(coords[j]-coords[i])/dy))
    }
    scan.sort((a,b)=>a-b);for(let i=1;i<scan.length;i+=2)r(scan[i-1],y,scan[i]-scan[i-1],1,col)
  }
 }
 const ell=(cx,cy,rx,ry,col)=>{for(let j=-ry;j<=ry;j++){
  let z=Math.round(rx*Math.sqrt(Math.max(0,1-(j/(ry+.4))**2)));r(cx-z,cy+j,z*2+1,1,col)
 }}
 return {v,r,line,poly,ell}
}
function titlePixels(c){
 const map=[
 [[4,0,2,10],[0,4,6,4],[5,5,4,11],[2,10,6,14],[4,11,0,15],[8,2,8,8],[8,2,15,1],[7,5,16,5],[12,1,13,6,15,8,16,7],[8,8,11,7],[8,10,15,10,15,15,8,15,8,10],[9,12.5,15,12.5]],
 [[1,1,4,3],[0,6,3,8],[3,10,0,15],[6,2,15,1],[10,2,10,9],[5,6,16,6],[6,9,15,9,15,15,6,15,6,9]],
 [[3,1,3,9],[12,1,12,10,10,13,6,15]],
 [[4,4,3,10,0,14],[9,4,12,9,14,14],[12,1,13,3],[15,0,16,2]],
 [[0,7,15,7]],
 [[0,5,16,5],[4,1,4,10],[12,1,12,10,10,13,6,15]],
 [[4,3,4,10,1,14],[9,1,9,14,13,12,16,8]],
 [[6,0,6,10],[6,14,6,15]]
 ];
 let w=160,h=29;
 const {v,r,line}=pixel(c,w,h);
 for(let [a,b,d,col] of [[0,3,4,'#221839'],[0,2,3,'#221839'],[0,2,2,'#d53363'],[0,0,2,'#221839'],[0,0,0,'']]){
 map.forEach((k,i)=>{
   k.forEach(path=>{
    let pen=i===0?1.8:i===1?2:i===7?4:3.2;
    for(let j=0;j<path.length-2;j+=2){
     let x1=path[j],y1=path[j+1],x2=path[j+2],y2=path[j+3],d0=Math.max(Math.abs(x2-x1),Math.abs(y2-y1),1);
     for(let j=0;j<=d0;j++){
       let t=y1+(y2-y1)*j/d0,x=6+19*i+x1+(x2-x1)*j/d0+(15-t)*.125,y=t+4+(i>1&&i<7?1:0);
       const ink=col||(i<2?t<11?'#fff9df':'#ffdfc3':t<8?'#ffef8b':t<13?'#ffcd58':'#ffab53');
       r(x+a-d,y+b-d,Math.round(pen)+2*d,Math.round(pen)+d*2,ink)
     }
    }
   })
 })
 }
}
function heartCanvas(c){
 const {r}=pixel(c,17,16);
 const lines=['  ####   ####  ',' #1111# #2222# ','#133111#222222#','#1331111111222#','#1111111111122#','#1111111111122#','#1111111111222#',' #11111111222# ','  #111111222#  ','   #1111222#   ','    #11222#    ','     #122#     ','      #2#      ','       #       '];
 lines.forEach((s,y)=>Array.from(s).forEach((k,x)=>{if(k!==' ')r(x+1,y+1,1,1,({'#':'#30173e','1':'#ff4764','2':'#cb2157','3':'#fff3ba'})[k])}))
}

