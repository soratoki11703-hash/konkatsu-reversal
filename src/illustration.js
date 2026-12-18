// Paint one static illustration. A pose already includes the face, clothing,
// gesture and prop. No part of a person is stretched, rigged or animated.
function sceneKeys(him,her,location,ring){
 const m=castIds[him.cast],f=castIds[her.cast],proposing=location!=='confession';
 if(!m||!f)return [location];
 // Bespoke illustrations for the title couple. Other settings and partners
 // use their own pose artwork, including the choose-a-ring-together route.
 if(m==='M21'&&f==='F21'){
  if(!proposing)return ['sunset'];
  if(location==='proposal'&&ring)return ['night']
 }
 if(m==='M22'&&f==='F10'){
  if(!proposing)return ['hiroshi-sunset'];
  if(location==='proposal'&&ring)return ['hiroshi-night']
 }
 if(m==='M22'&&f==='F22'){
  if(!proposing)return ['midori-sunset'];
  if(location==='return'&&!ring)return ['midori-letter']
 }
 if(!proposing)return [location,m+'-confession',f+'-confession'];
 return [location,m+(ring?'-proposal':'-letter'),f+'-proposal','bloom']
}
function loadIllustration(key){
 return new Promise((resolve,reject)=>{
  const photo=new Image();
  photo.onload=()=>resolve(photo);photo.onerror=()=>reject(new Error('Missing illustration '+key));
  photo.src=illustrations[key]
 })
}
function composeIllustration(canvas,images,location){
 const [view,man,woman,flowers]=images;
 const c=canvas.getContext('2d');
 if(!man||!woman){
  canvas.width=view.naturalWidth;canvas.height=view.naturalHeight;c.drawImage(view,0,0);return
 }
 const w=1000,h=1120,evening=location!=='confession';
 canvas.width=w;canvas.height=h;
 c.imageSmoothingQuality='high';
 const cover=Math.max(w/view.width,h/view.height)*1.055;
 const vw=view.width*cover,vh=view.height*cover;
 c.save();c.filter='blur(3px)';
 c.drawImage(view,(w-vw)/2,(h-vh)/2,vw,vh);c.restore();
 const wash=c.createLinearGradient(0,0,0,h);
 wash.addColorStop(0,evening?'#25234425':'#b2655330');
 wash.addColorStop(.5,evening?'#1728552a':'#ffdeaa0b');
 wash.addColorStop(1,evening?'#130c3694':'#50294550');
 c.fillStyle=wash;c.fillRect(0,0,w,h);
 function figure(img,x,y,width,height){
  c.save();
  c.shadowColor=evening?'#180e3170':'#603b5f50';
  c.shadowBlur=12;c.shadowOffsetY=7;
  c.drawImage(img,x,y,width,height);
  c.restore()
 }
 if(!evening){
  const mh=991,fh=945,mw=mh*man.width/man.height,fw=fh*woman.width/woman.height;
  figure(man,Math.max(530-mw,229-mw*.5),h-mh+8,mw,mh);
  figure(woman,Math.min(523,760-fw*.41),h-fh+8,fw,fh)
 }else{
  const mh=Math.min(1075,702*man.height/man.width),mw=mh*man.width/man.height;
  const fh=864,fw=fh*woman.width/woman.height;
  figure(woman,Math.min(620,792-fw*.28),h-fh-(flowers?57:-6),fw,fh);
  figure(man,612-mw,375,mw,mh);
  if(flowers){
   const height=w*flowers.height/flowers.width;
   c.drawImage(flowers,0,h-height,w,height)
  }
 }
 // A shared light source for the pair, with the same reflected sky colour.
 c.save();
 c.globalCompositeOperation='multiply';c.fillStyle=evening?'#c6c3ff47':'#ffac7735';
 c.fillRect(0,0,w,h);
 const glow=c.createRadialGradient(510,420,4,510,420,550);
 glow.addColorStop(0,evening?'#ffccab30':'#ffda9a58');
 glow.addColorStop(1,'#fee1c800');
 c.globalCompositeOperation='screen';c.fillStyle=glow;c.fillRect(0,0,w,h);c.restore()
}
