function face(p,mood="happy",style="after"){
 if(p.planner)return '<span class="bust planner" role="img" aria-label="こはる"></span>';
 if(Number.isInteger(p.cast)&&castIds[p.cast]){
   const before=style==='before'||(s?.phase==='drawn'&&p===s.player&&style!=='studio');
   return '<span class="bust person64 '+(before?'daily-':'studio-')+castIds[p.cast]+' '+mood+'" role="img" aria-label="'+castNames[p.cast]+(before?'の日常':'の相談所写真')+'"></span>'
 }
 if(Number.isInteger(p.look)){
   const before=style==='before'||s?.phase==='drawn',col=2*(p.look%2)+(before?0:1),row=Math.floor(p.look/2);
   return '<span class="bust life-art life-'+p.g+'" aria-hidden="true" style="background-position:'+((1.125+101.25*col)/305*100)+'% '+((1.125+101.25*row)/305*100)+'%"></span>'
 }
 const npc=Number.isInteger(p.id);
 const count=p.g==='f'?11:12;
 const idx=npc?shuffle(prng((s.seed+Math.floor(p.id/10)*70201)>>>0),seq(count))[p.id%10]:
   p.hero?0:p===s?.player?p.face%count:11;
 const sad=mood==='sad'||style==='before';
 const sheet=p.g+(sad?'s':'');
 const x=(1+101*(idx%4))/304*100,y=(1+101*Math.floor(idx/4))/203*100;
 return '<span class="bust art-'+sheet+' '+mood+' '+style+'" aria-hidden="true" style="background-position:'+x+'% '+y+'%"></span>'
}
