// Local coordinates are relative to the palm. Keep all paint and transforms local.
function drawGift(ctx,open,t,{ring=2,plan=0}={}){
 const g=ctx,ink='#151431',silk='#fff3da';
 g.save();g.lineJoin='round';g.lineCap='round';
 function paint(path,fill,line,width=1){
  const p=new Path2D(path);
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(line){g.strokeStyle=line;g.lineWidth=width;g.stroke(p)}
 }
 function grad(x,y,u,v,...colors){
  const f=g.createLinearGradient(x,y,u,v);
  colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));
  return f
 }
 function shine(x,y,r){
  g.save();g.translate(x,y);g.scale(r,r);
  paint('M0 -1 Q.05 -.1 .75 0 Q.06 .06 0 1 Q-.05 .1 -.75 0 Q-.07 -.1 0 -1','#fffde9');
  g.restore()
 }
 if(!ring){
  const bouquet=plan===1;
  g.translate(0,-23);g.rotate(-.08);
  g.save();g.translate(bouquet?0:16,3-open*3);
  if(bouquet)paint('M-16 -19Q-40 -26 -38 -40Q-27 -38 -22 -29L-31 -47Q-21 -43 -14 -25L25 -28Q27 -40 35 -42Q37 -26 16 -18Z','#44826b','#23434a');
  if(!bouquet)g.rotate(.26);
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   paint('M1 6 Q1 -15 8 -38 Q4 -13 4 5Z','#28534b');
   paint('M4 -16Q1 -30 3 -45Q13 -40 8 -25Q14 -39 26 -37Q22 -23 4 -16Z','#286055','#23434a');
   paint('M7 -22L20 -33Q13 -30 7 -22M5 -23L4 -42Q9 -36 5 -23','#7ca471');
   g.restore()
  }
  const roses=bouquet?[[-15,-47],[0,-51],[16,-46],[-23,-37],[-9,-37],[8,-37],[24,-33],[-15,-27],[1,-25],[15,-25],[-6,-19],[8,-16]]:[[0,-36]];
  roses.forEach(([x,y],i)=>{
   g.save();g.translate(x,y);g.rotate(.7*i-.3);
   paint('M-9 -3Q-8 -10 -2 -8Q5 -12 7 -5Q13 1 5 7Q0 11 -6 6Q-11 4 -9 -3','#9e163d','#691337');
   paint('M-9 -2Q-6 -10 1 -6Q6 -5 6 -1Q0 -7 -6 -2Q-2 3 6 0Q-3 7 -9 -2','#fc6066');
   paint('M-6 1Q4 8 9 -3Q7 12 -6 1','#dc224e');
   paint('M-4 -2Q0 -6 3 -1Q1 -3 -4 -2','#ffc59b');
   g.restore()
  });
  g.restore();
  paint('M-34 -20H34V20H-34Z',grad(0,-20,0,20,'#fffae9','#ebc597','#fff1d2'),'#8c5345',1.4);
  paint('M-33 19L0 -5L33 19',silk,'#c08968');
  paint('M-34 -20L-3 4Q0 6 3 4L34 -20Z','#fff9e7','#b67b58');
  paint('M-31 17V-17H31V17Z',null,'#cc974e',.8);
  paint('M-7 4Q-10 -3 -4 -5Q4 -10 7 -2Q10 6 3 8Q-5 11 -7 4','#ae1b40','#731638');
  paint('M0 6Q-8 0 -4 -2Q-2 -4 0 -1Q2 -4 4 -2Q8 0 0 6','#ed5161','#f9ac83',.75);
  shine(4,-4,2+open*2);
  g.restore();return
 }
 const gold=grad(-33,0,22,0,'#b47a47','#fff2b9','#d9974b','#ffdc89','#fff5cb');
 // Velvet body, inset satin pillow and the slot concealing the bottom of the band.
 paint('M-34 -16L-21 -23H34V-10Q34 -7 30 -6L20 -1H-29Q-34 -1 -34 -6Z','#191d42',ink,1.6);
 paint('M-34 -16L-21 -23H34L21 -16Z','#b78f7c',gold,1.5);
 paint('M-30 -16Q-20 -26 3 -23Q22 -25 31 -23L20 -16Z',silk);
 paint('M-15 -19Q0 -23 15 -20Q0 -17 -15 -19','#855865');
 const a=open*1.66,c=Math.cos(a),s=Math.sin(a);
 // Project the top or underside of the hinged lid as it turns past the eye line.
 g.save();g.translate(-34,-16);
 const inside=13*s>7*c;
 if(!inside)g.translate(-12*s,-12*c);
 g.transform(c,-s,13,-7,0,0);
 paint('M0 0H55V1H0Z',inside?'#ceb293':'#545886');
 if(inside)paint('M2 .16H53V.84H2Z',silk);
 g.restore();
 if(open>.1){
  const rise=Math.min(1,(open-.1)/.58);
  g.save();g.translate(1,-18);
  g.clip(new Path2D('M-50 0V-65H50V0Z'));
  g.translate(0,36*(1-rise)**2);
  const band='M-5 2A11 12 0 1 1 5 2Z';
  paint(band,null,'#7d4427',5);
  paint(band,null,grad(-11,0,11,0,'#ffefad','#ed9e36','#ffe38a','#b86922','#fff0ab'),3.7);
  paint('M-10 -15Q-8 -22 0 -22Q9 -22 11 -12M-10 -6L-9 -3',null,'#fffce1',1.35);
  paint('M-7 -25L0 -18L7 -25L3 -19H-3Z','#ffdb73','#925127');
  g.translate(0,-21);const scale=[0,.48,.72,.96,1.05][ring];
  g.scale(scale,scale);
  paint('M0 0L-10 -9L-5 -14H5L10 -9Z','#9aaff3','#fffaee',1.4);
  paint('M-10 -9L-5 -14L-3 -9L0 0L4 -9L10 -9L5 -14L-4 -14L4 -9Z','#e8ffff');
  paint('M0 0L-3 -9H4ZM4 -9L5 -14L-5 -14Z','#fff');
  paint('M0 0L10 -9H6Z','#6b76c3');
  if(ring===4)paint('M-12 -1L-9 -4L-6 -1L-9 2ZM6 -1L9 -4L12 -1L9 2Z','#e7fcff','#ffdc95');
  if(open>.66){
   const pulse=Math.sin(t*5)**4;
   shine(7,-12,5+6*pulse);shine(-10,-6,6-4*pulse);
   shine(17,-18,2+4*(1-pulse))
  }
  g.restore()
 }
 paint('M-34 -16H21V-5Q21 -1 17 -1H-29Q-34 -1 -34 -6Z',grad(0,-16,0,-1,'#373963','#292952','#18193d'),ink,1.5);
 paint('M-31 -13V-7Q-31 -4 -26 -4H-2L-27 -6Z','#626994');
 paint('M-34 -15H21L34 -22',null,gold,1.9);
 paint('M26 -16L30 -18V-14L26 -12Z','#ffe39c','#a97442',.8);
 g.save();g.translate(-34,-16);
 g.save();g.translate(55*c,-55*s);g.transform(s,c,13,-7,0,0);
 paint('M-10 0H0V1H-12V.3Q-12 0 -10 0Z','#202345');g.restore();
 g.rotate(-a);
 paint('M0 0V-7Q0 -12 5 -12H50Q55 -12 55 -7V0Z',grad(0,-12,0,0,'#606594','#373a66','#26274d'),ink,1.4);
 paint('M1 -1H54',null,grad(0,0,55,0,'#956141','#ffe69c','#b36a32','#ffefaf'),1.5);
 paint('M3 -6Q3 -10 8 -10H45L7 -8Z','#898abb');
 paint('M24 -6L28 -9L32 -6L28 -4Z','#ebc580');
 g.restore();g.restore()
}
