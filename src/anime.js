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

// Faces are drawn from the visible stage direction. The memory prompt never
// reveals a preference. Rendering a hint or reloading consumes no random rolls.
const cueFaces=[
 'quiet quiet sigh quiet unsure sigh unsure relief quiet unsure quiet unsure sigh quiet sigh unsure quiet unsure',
 'curious eager tilt curious eager eager tilt curious tilt curious tilt eager tilt eager curious tilt curious eager',
 'blush tender blush tender tender fond blush fond fond tender blush tender blush blush fond tender fond blush',
 'unsure quiet sigh relief quiet sigh fond tender blush',
 'curious tilt unsure curious relief fond quiet unsure tender'
];
const faceForCue=new Map(cueFaces.flatMap((line,i)=>line.split(' ').map((name,j)=>[cue[i][j],name])));
const expressions={
 quiet: ['言葉を探す','side','dot','dots','tilt'],
 sigh: ['そっと息をつく','closed','dot','breath','bow'],
 unsure: ['心細そうな顔','worried','soft','drop','tilt'],
 curious: ['興味津々','open','dot','spark','tilt'],
 tilt: ['首をかしげる','side','dot','question','tilt'],
 eager: ['前のめり','open','grin','lines','nod'],
 blush: ['照れ笑い','side','soft','heart','bow'],
 tender: ['じっと見つめる','shine','soft','heart','tilt'],
 fond: ['はにかむ','smile','soft','heart','nod'],
 recall: ['思い出す','side','flat','dots','tilt'],
 relief: ['ほっとした笑顔','closed','soft','breath','nod','肩の力が抜けて、ほっと笑った。'],
 beam: ['満面の笑み','smile','grin','spark','hop','ぱっと顔を上げ、笑顔で大きくうなずいた。'],
 flutter: ['ときめき','shine','grin','heart','hop','頬を染め、うれしそうに目を輝かせた。'],
 delighted: ['大喜び','love','grin','spark','hop','思わず身を乗り出し、二人で笑い合った。'],
 promise: ['安心した笑顔','smile','grin','heart','nod','目を細めて、何度もうれしそうにうなずいた。'],
 pause: ['少し戸惑う','side','flat','drop','tilt','少し間を置いてから、小さくうなずいた。'],
 shySmile: ['控えめな笑顔','open','soft','dots','nod','こちらの顔をのぞき込み、控えめに笑った。'],
 downcast: ['しょんぼり','closed','frown','drop','bow','視線が下に落ちて、声が少し小さくなった。'],
 puzzled: ['戸惑った顔','worried','flat','dots','bow','眉尻が下がり、言葉を探すように目が泳いだ。']
};
function expressionFor(t,feedback,combo){
 const memory=t.kind==='memory';
 if(!feedback)return memory?'recall':faceForCue.get(t.cue)||'quiet';
 if(feedback.repaired)return 'relief';
 if(feedback.hit)return memory?'promise':combo>=3?'delighted':t.flirt&&feedback.a===3?'flutter':['relief','beam','flutter','relief','promise'][feedback.a];
 if(feedback.poor)return t.num%2?'downcast':'puzzled';
 return t.num%2?'pause':'shySmile'
}
const eyes={
 open:'<ellipse ry="5" rx="3.6" fill="currentColor"/>',
 side:'<ellipse cx="-2" ry="4.5" rx="3" fill="currentColor"/>',
 closed:'<path d="M-5 0Q0 5 5 0"/>',
 smile:'<path d="M-5 1Q0-7 5 1"/>',
 worried:'<path d="M-6-6Q0-6 3-10"/><ellipse ry="4" rx="3" fill="currentColor"/>',
 shine:'<ellipse ry="6.5" rx="5" fill="currentColor"/><circle cx="-1" cy="-2" r="2.5" fill="white" stroke="none"/>',
 love:'<path fill="#ef4877" stroke="#be235f" stroke-width="1.7" d="M0 6C-15-4-4-11 0-5C5-11 14-4 0 6Z"/>'
};
const mouths={
 dot:'<ellipse cx="33" cy="35" rx="2.4" ry="2.8" fill="#ef8290"/>',
 soft:'<path d="M27 34Q33 40 39 34"/>',
 flat:'<path d="M29 35h8"/>',
 frown:'<path d="M28 37Q33 32 38 37"/>',
 grin:'<path d="M25 33Q33 35 41 33C40 45 26 45 25 33Z" fill="#ff8395"/>'
};
const accents={
 dots:'<path d="M40 7h19" stroke="#fffaf0" stroke-width="10"/><path d="M41 7h.1M49 7h.1M57 7h.1" stroke-width="5"/>',
 heart:'<path d="M51 20C23 5 46-5 50 6C57-4 73 8 51 20Z" fill="#ff608a" stroke="#af2757"/>',
 spark:'<path d="M51 0Q52 9 62 10Q52 11 51 21Q50 11 40 10Q50 9 51 0Z" fill="#ffcf42" stroke="#ae611a"/>',
 question:'<circle cx="52" cy="10" r="11" fill="#fff4c2" stroke="none"/><path d="M46 7C46-1 60 0 58 7Q57 10 52 11V13M52 19v.1" stroke-width="4"/>',
 drop:'<path d="M53 1Q42 16 53 18Q65 16 53 1Z" fill="#82ddff" stroke="#3463a0"/>',
 lines:'<path d="M45 10L47 1M51 13L59 5M55 19L62 17" stroke="#ed8433" stroke-width="4"/>',
 breath:'<path d="M47 9h11q6-1 2-6M50 15h5q6 1 2 5" stroke="#6387b3"/>'
};
function expressionBubble(name){
 const [label,eye,mouth,accent,motion]=expressions[name];
 const tint=accent==='heart'||eye==='love'?'#fff0f4':accent==='drop'||mouth==='frown'?'#eef6ff':'#fffaf0';
 return `<svg class="emote emote-${motion}" viewBox="0 -2 66 64" role="img" aria-label="${label}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
  <title>${label}</title>
  <path fill="${tint}" d="M12 43C-5 22 13 4 32 4C66 4 70 50 33 51L25 50Q20 56 6 57Q13 50 12 43Z"/>
  <g stroke="none" fill="${accent==='heart'?'#ff919e':'#ffb7ab'}"><ellipse cx="17" cy="33" rx="6" ry="3.6"/><ellipse cx="49" cy="33" rx="6" ry="3.6"/></g>
  <g class="emote-eyes"><g transform="translate(22 25)">${eyes[eye]}</g><g transform="translate(44 25) scale(${eye==='worried'?-1:1} 1)">${eyes[eye]}</g></g>
  ${mouths[mouth]}<g class="emote-accent">${accents[accent]}</g>
 </svg>`
}
