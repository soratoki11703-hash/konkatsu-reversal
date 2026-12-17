function prng(seed){
 let a=seed>>>0;
 return ()=>{a=(a+0x6d2b79f5)|0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296};
}


const cap=(v,lo=0,hi=100)=>Math.max(lo,Math.min(hi,v));
const pick=(rng,pool)=>pool[Math.floor(rng()*pool.length)];
const int=(rng,a,b)=>a+Math.floor(rng()*(b+1-a));
function shuffle(rng,arr){
 const a=arr.slice();for(let i=a.length-1;i;i--){let j=int(rng,0,i);[a[i],a[j]]=[a[j],a[i]]}return a
}
const seq=n=>Array.from({length:n},(_,i)=>i);
const TIER_STEP=12, MAX_TIER=RANK.length-1;
const tier=s=>Math.min(MAX_TIER,Math.floor(s.score/TIER_STEP));
const pointsToNext=s=>tier(s)===MAX_TIER?0:TIER_STEP-s.score%TIER_STEP;
const female=s=>s.player.g==='f';
const byId=(s,id)=>s.people.find(c=>c.id===id);
const active=s=>s.people.filter(c=>c.status==='dating'||c.status==='steady');
const current=s=>byId(s,s.focus);
const steady=c=>c.status==='steady';
const visibleWish=(c,i)=>memories[i][3][c.mem[i]];
const castIds=["M01","M02","F01","F02","F03","F04","F05","F06","F07","F08","F09","F10","F11","F12","F13","F14","F15","F16","F17","F18","F19","F20","F21","F22","F23","F24","F25","F26","F27","F28","F29","F30","F31","F32","M03","M04","M05","M06","M07","M08","M09","M10","M11","M12","M13","M14","M15","M16","M17","M18","M19","M20","M21","M22","M23","M24","M25","M26","M27","M28","M29","M30","M31","M32"],castNames=["健太","蓮","ひなた","詩織","美咲","玲奈","愛花","真由","杏奈","結衣","香織","菜々","千尋","あかり","咲","瑠璃","希","真希","文香","花梨","潤","萌","セナ","緑","絵美里","莉子","環","夏美","すみれ","洋子","夏帆","葵","ユナ","花音","悠斗","翔太","大輔","和也","涼","直樹","誠","陸","俊介","晴人","理央","岳","伊織","修平","圭介","光","宗一郎","優作","隼人","博","新","冬真","達也","薫","智也","航平","朝陽","英司","ミンジュン","慧"];
const pools={m:[],f:[]};castIds.forEach((id,i)=>pools[id[0].toLowerCase()].push(i));
function castBook(){
 const group=(label,list)=>'<details><summary>'+label+'</summary>'+list.map(cast=>'<h4>'+castNames[cast]+'</h4><div class="castdemo">'+face({cast},'neutral','before')+face({cast},'happy','studio')+'</div>').join('')+'</details>';
 return '<details class="castbook"><summary>主人公64人の撮影前後を見る</summary><p>左が運命ガチャ、右が相談所での写真です。</p>'+group('韓国アイドル風の4人',[22,32,52,62])+['f','m'].map(g=>seq(4).map(i=>group((g==='f'?'女性':'男性')+'　'+(8*i+1)+'〜'+(8*i+8),pools[g].slice(i*8,i*8+8))).join('')).join('')+'</details>'
}
function initGame(seed,g,challenge=false){
 let rng=prng(seed),birth=challenge?0:pick(rng,[0,0,1,1,2,2,2,3,3,3,4,4,4,5,5,6,6]);
 const player={g,name:pick(rng,names[g]),face:int(rng,1,990000),age:int(rng,25,42),job:pick(rng,jobs),
 height:g==='f'?int(rng,149,177):int(rng,159,191),salary:10*int(rng,24,47+6*birth),skill:int(rng,0,7),quirk:int(rng,0,7)};
 rng();const photo=birth;player.cast=pools[g][player.face%32];player.name=castNames[player.cast];
 let fund=10000*Math.round(player.salary*int(rng,5,13)*.01);
 let s={v:1,seed,challenge,player,birth,photo,score:photo*TIER_STEP+4,peak:photo,low:photo,day:1,cash:fund,fund,spent:0,
 tierHistory:[{day:1,tier:birth,title:'運命ガチャ'}],introduced:0,
 wave:0,people:[],phase:'drawn',focus:-1,selected:[],meet:[],want:[],steadyCount:0,
 stats:{met:0,dated:0,dates:0,turns:0,hits:0,wrong:0,missRow:0,combo:0,hints:0,types:[0,0,0],mem:0,attempts:0,loss:0},
 events:[],bag:{},notice:'',plan:0,ring:0,review:false};

 return s
}
function shoot(s){
 if(s.phase!=='drawn')return;
 const bonus=prng(s.seed^0xa52c49)()<(s.player.quirk===4?.2:.1);
 s.photo=Math.min(MAX_TIER,s.birth+Number(bonus));s.phase='profile';
 s.score=s.photo*TIER_STEP+4;s.peak=s.photo;
 s.tierHistory?.push({day:s.day,tier:s.photo,title:'入会写真'});
 logEvent(s,'入会写真',s.birth===s.photo?RANK[s.photo]+'ティアで活動開始。':RANK[s.birth]+'から'+RANK[s.photo]+'へ。撮影で第一印象が変わった。')
}
function adjust(s,d,title){
 const before=tier(s);
 s.score=cap(s.score+d,0,(MAX_TIER+1)*TIER_STEP-1);
 const after=tier(s);
 s.peak=Math.max(s.peak,after);s.low=Math.min(s.low,after);
 if(before!==after)s.tierHistory?.push({day:s.day,tier:after,title})
}
function logEvent(s,title,body){s.events.push({day:s.day,title,body,tier:tier(s)})}
function pay(s,n){s.cash-=n;s.spent+=n}
function tick(s,n){
 const before=Math.floor((s.day-1)/30);
 s.day=Math.min(180,s.day+n);
 for(let i=before;i<Math.floor((s.day-1)/30);i++){
  s.cash+=Math.round(s.player.salary/20)*1000;pay(s,10000)
 }
}
function board(s){
 let rng=prng(s.seed+7919*(++s.wave)),g=female(s)?'m':'f',n=female(s)?cap(1+tier(s)+int(rng,0,2),1,8):0;
 s.incoming=n;s.people=[];s.selected=[];s.want=[];s.meet=[];s.focus=-1;
 const deck=shuffle(prng(s.seed+715),pools[g]);
 const qty=Math.max(6,n+2),hobbies=shuffle(rng,passions);
 // A wave reserves ten IDs, but only the profiles actually shown consume the deck.
 const offset=s.introduced??(s.wave-1)*10;
 s.introduced=offset+qty;
 for(let i=0;i<qty;i++){
   let id=(s.wave-1)*10+i,seed=int(rng,121,15678920);
   let pref=int(rng,0,styles.length-1),fit=int(rng,0,3),rank=int(rng,0,6);
   const cast=deck[(offset+i)%deck.length];const c={id,seed,cast,name:castNames[cast],face:int(rng,1,999999),g,age:int(rng,25,42),salary:10*int(rng,27,80+5*rank),height:g==='f'?int(rng,150,176):int(rng,160,189),
    job:pick(rng,jobs),hobby:hobbies[i],rank,style:pref,trait:int(rng,0,ntraits.length-1),favorite:int(rng,0,3),wish:int(rng,0,4),
    ...dealMemories(rng,seed),inbound:i<n,meetRoll:int(rng,0,99),yesRoll:int(rng,0,99),fit,
    intro:pick(rng,['お茶を飲むのも忘れて、趣味の話で盛り上がりました。','帰り際、緊張がほどけてやっと笑顔が見えました。','お互いの仕事の話をしているうちに、あっという間に一時間。','言葉の間が心地よく、飾らずに過ごせました。','休日の話から、意外な共通点が見つかりました。','たまに会話が止まっても、丁寧に言葉を選んでくれました。']),
    status:'new',dates:0,exclusive:0,heart:12+fit*2+tier(s)+(s.player.quirk===6?4:0),trust:int(rng,13,21),guard:int(rng,13,26),last:0,
    hGoal:int(rng,42,50),tGoal:int(rng,42,50),tempo:int(rng,1,3),mood:shuffle(rng,[0,1,2]),clues:[],promises:0,seen:[],lost:''};
   s.people.push(c)
 }
 s.phase='board'
}
const minPicks=s=>female(s)?1:3;
function meetings(s){
 if(s.selected.length<minPicks(s)||s.selected.length>3)return;
 tick(s,7);
 s.meet=s.selected.slice();s.want=[];
 s.meet.forEach(id=>{
   let c=byId(s,id);
   let ok=c.inbound||c.meetRoll<56+5*tier(s)+c.fit*6-c.rank*2;
   c.status=ok?'met':'pass';
   c.wants=(c.yesRoll<62+c.fit*8+tier(s)*2);
 });
 // The counselor secures one introduction when applications alone fail.
 if(!s.meet.some(id=>byId(s,id).status==='met'&&byId(s,id).wants)){
   let c=byId(s,s.meet.slice().sort((a,b)=>byId(s,b).fit-byId(s,a).fit)[0]);
   c.status='met';c.wants=true;
 }
 for(let id of s.meet){let c=byId(s,id);if(c.status==='met'){s.stats.met++;if(!female(s))pay(s,1800)}}
 s.phase='meet'
}
function sendReplies(s){
 for(let id of s.meet){
  let c=byId(s,id);if(c.status==='pass')continue;
  c.status=!s.want.includes(id)?'declined':c.wants?'dating':'no';
  if(c.status==='dating'){s.stats.dated++;c.last=s.day}
 }
 s.phase='letter'
}
function hub(s,notice=''){
 s.notice=notice;s.phase='hub';
 let a=active(s);
 if(!a.length){
   if(s.day+77>180)return finish(s,false,'新しい出会いから婚約までに必要な日数が足りなくなりました。');
   return
 }
 if(!a.some(c=>s.day+remaining(c)*10<=180)){
  return finish(s,false,'残りの日数では、二人の気持ちを確かめる時間が足りませんでした。')
 }
}
function remaining(c){
 // Meeting the date count alone is not enough to advance.
 if(steady(c))return proposeReady(c)?0:Math.max(1,4-c.exclusive);
 return ready(c)?4:Math.max(1,3-c.dates)+4
}
const ready=c=>c.dates>=3&&c.heart>=c.hGoal&&c.trust>=c.tGoal&&c.guard<=50;
const proposeReady=c=>c.exclusive>=4&&c.heart>=75&&c.trust>=75&&c.guard<=35;
const cost=(s,v)=>Math.round(venues[v][1]*(s.player.quirk===5?.8:1));
function exclusive(s,id){
 let c=byId(s,id);if(!ready(c)||steady(c))return;
 active(s).forEach(o=>{if(o!==c)o.status='farewell'});
 s.focus=id;c.status="steady";s.steadyCount++;
 logEvent(s,'真剣交際',c.name+'さんと二人で結婚について考えることに。');
 s.phase='exclusive'
}
function split(s,c,why){
 c.status='lost';c.lost=why;s.stats.loss++;
 if(s.player.quirk!==7)adjust(s,-8,'交際終了');
 logEvent(s,'交際終了',c.name+'さんとお別れ。'+why)
}
function finish(s,won,why){
 s.won=won;s.reason=why;s.phase='end';
 if(won)logEvent(s,'成婚退会',current(s).name+'さんとの婚約が決まりました。');
}
function dealMemories(rng,seed){
 // Shuffle within each relationship stage without changing the seeded sequence of answers.
 const order=prng(seed+101);
 const topics=[...shuffle(order,[0,1]),...shuffle(order,[2,3,4,5])];
 const mem=[];
 for(const topic of topics)mem[topic]=int(rng,0,2);
 return {mem,topics}
}
function newMemory(c){
 const slot=steady(c)?c.exclusive<4?2+c.exclusive:-1:c.dates<2?c.dates:-1;
 return c.topics?.[slot]??slot // Keep the original order for existing saves.
}
function nextDeck(s,group,rng,recent){
 const src={casual,tension,life}[group];
 if(!s.bag[group]?.length){
  const deck=shuffle(rng,seq(src.length));
  // Draw from the end. Defer questions seen on this or the previous date.
  const seen=i=>recent.has(src[i][0]);
  s.bag[group]=deck.filter(seen).concat(deck.filter(i=>!seen(i)))
 }
 const row=src[s.bag[group].pop()];
 recent.add(row[0]);
 return row
}
function dealConversation(s,c,rng,fresh){
 const memTurn=fresh>=0?int(rng,2,3):-1,crisis=c.dates>0?int(rng,0,1):-1;
 const pool=steady(c)?['life','tension','life','life']:['casual','casual','tension','casual'];
 const previous=s.date?.cards||[],recent=new Set(previous.map(t=>t.vals[0]));
 const usedCues=new Set([previous.at(-1)?.cue]);
 const cards=[],topics=[];
 for(let i=0;i<4;i++){
  const special=i===memTurn,group=pool[i];
  if(!special)topics.push({kind:group,vals:nextDeck(s,group,rng,recent)});
  const favType=styles[c.style][1],other=pick(rng,c.mood);
  let aim=special?c.mem[fresh]:rng()<(c.tempo/10+.16)?favType:other;
  if(!special&&i>=2&&cards[i-1].aim===aim&&cards[i-2].aim===aim)aim=(aim+int(rng,1,2))%3;
  const bad=(aim+1+int(rng,0,1))%3;
  const order=shuffle(rng,[0,1,2]);
  const clue=special?'前に「'+memories[fresh][0]+'」について話したことを思い出そう。':pick(rng,cue[aim].filter(text=>!usedCues.has(text)));
  usedCues.add(clue);
  cards.push({aim,bad,order,cue:clue,num:int(rng,0,119)})
 }
 // Every regular question has one answer per intent. Vary their order independently
 // of the intents, so replaying a seeded route keeps its original button sequence.
 const prompts=shuffle(rng,topics);
 return cards.map((card,i)=>{
  if(i===memTurn)return {...card,kind:'memory',vals:[memories[fresh][1],...memories[fresh][2]]};
  const {kind,vals}=prompts.pop();
  return {...card,kind:i===crisis?'critical':kind,vals}
 })
}
function beginDate(s,id,v){
 const c=byId(s,id),fee=cost(s,v);
 if(s.day+10>180||s.cash<fee||!active(s).includes(c))return;
 s.focus=id;pay(s,fee);tick(s,10);s.stats.dates++;
 const rng=prng(c.seed+613*c.dates),fav=v===c.favorite;
 if(fav){c.heart=cap(c.heart+4);c.guard=cap(c.guard-3)}
 const upset=c.dates?shuffle(prng(c.seed+77),seq(hurdles.length))[(c.dates-1)%hurdles.length]:-1;
 if(upset>=0){
   let u=hurdles[upset];
   c.heart=cap(c.heart-u[2]);c.trust=cap(c.trust-u[3]);c.guard=cap(c.guard+u[4]);
 }
 const fresh=newMemory(c),cards=dealConversation(s,c,rng,fresh);
 s.date={upset,v,fee,fav,fresh,cards,step:0,hinted:false,hints:s.player.skill===5?2:1,hist:[],feedback:null,combo:0,base:[c.heart,c.trust,c.guard],before:tier(s),beforeScore:s.score};
 c.last=s.day;
 if(fresh>=0&&!c.clues.includes(fresh))c.clues.push(fresh);
 s.phase='intro'
}


function askHint(s){
 const d=s.date;
 if(!d.hinted&&d.hints>0&&!d.feedback){s.stats.hints++;d.hints--;d.hinted=true}
}
function answer(s,a){
 const d=s.date,c=current(s),p=s.player,st=s.stats;
 if(s.phase!=='talk'||d.feedback||![0,1,2].includes(a))return;
 const t=d.cards[d.step],mem=t.kind==='memory',hit=a===t.aim;
 const previous=d.hist.at(-1),repeat=previous&&!previous.mem&&previous.a===a&&!mem;
 let poor=!hit&&(mem||a===t.bad||repeat||t.kind==='critical');
 const wasCombo=d.combo, crit=t.kind==='critical', hint=d.hinted;
 d.combo=hit?d.combo+1:0;
 let h=0,b=0,g=0,boons=[],effect=hit?3:poor?-5:0;
 let result,reply,why;
 if(!mem)st.types[a]++;
 if(mem){
   st.attempts++;
   if(hit){st.mem++;c.promises++;h=4;b=7;g=-9;result='気持ちが一致';reply='覚えててくれたんだ。二人でそうしよう。';why='以前話した希望と一致。二人の約束が一つ増えた。'}
   else{h=-2;b=-6;g=7;result='希望の違い';reply='そっか、私はちょっと違うかも。今度ゆっくり話そう。';why='相手の希望は「'+visibleWish(c,d.fresh)+'」でした。'}
 }else if(hit){
   h=[3,5,6][a];b=[6,5,3][a];g=-7;
   result=d.combo>1?d.combo+'連続で心をつかんだ！':'心をつかんだ！';
   reply=responses[a][t.num%5];why=['今は、気持ちを受け止める言葉が響いた。','具体的な提案で、次の一歩が見えた。','好意を素直に伝えたことで、距離が縮まった。'][a];
   if(p.skill===a){h+=a===1?1:a===2?2:0;b+=a===0?2:a===1?1:0;boons.push(skills[a][0])}
   if(a===styles[c.style][1]){g-=2;boons.push(styles[c.style][0])}
 }else if(poor){
   h=-5;b=-4;g=11;result='すれ違い';reply=missed[t.aim][t.num%3];
   why=['相手は気持ちを聞いてほしかった。','相手は具体的な一歩を求めていた。','相手は、こちらの好意を確かめたかった。'][t.aim];
 }else{
   h=1;b=1;g=2;result='少し距離が縮んだ';reply=lukewarm[t.num%4];
   why=['もう少し共感を示せば、さらに心を開いてくれそう。','具体的な提案があれば、もっと話が弾みそう。','好意を言葉にできれば、もう一歩近づけそう。'][t.aim]
 }
 if(crit){h+=hit?3:-3;b+=hit?3:-3;g+=hit?-2:5;effect*=2;boons.push('勝負どころ')}
 if(hit&&p.skill===3&&previous?.poor){h+=3;b+=3;boons.push('逆境に強い')}
 if(hit&&p.skill===6&&c.dates>=2){b+=2;boons.push('大器晩成')}
 if(hit&&p.skill===7&&d.step===3){h+=3;b+=3;boons.push('勝負強い')}
 if(d.step===3&&p.skill===4){g-=5;boons.push('切り替え上手')}
 if(poor&&p.quirk===0&&c.dates===0&&!d.step){g+=4;boons.push('初対面は緊張')}
 if(repeat&&((a===2&&p.quirk===1)||(a===1&&p.quirk===2)||(a===0&&p.quirk===3))){
  if(a===2)g+=4;if(a===1)b-=3;if(a===0)h-=3;boons.push(quirks[p.quirk][0])
 }
 let trait=true;
 switch(c.trait){
 case 0:if(!d.step&&poor)g+=6;else trait=false;break;
 case 1:if(d.combo>=2)h+=2;else trait=false;break;
 case 2:if(repeat)h-=4;else trait=false;break;
 case 3:if(!mem&&a===0&&c.guard>=30){g-=6;b+=3}else trait=false;break;
 case 4:if(poor)b+=4;else trait=false;break;
 case 5:if(poor&&wasCombo)g+=4;else trait=false;break;
 case 6:if(!mem&&a===2&&c.dates<2)g+=4;else trait=false;break;
 case 7:if(hit&&c.dates>=2){h+=2;b+=2}else trait=false
 }
 if(trait)boons.push(ntraits[c.trait][0]);
 if(d.combo>=2){effect+=1;g-=2}
 // Uncertainty is recoverable. A mismatch at the edge is never an instant exit.
 if(h>1&&c.heart>=66)h=Math.ceil(h*.55);
 if(b>1&&c.trust>=66)b=Math.ceil(b*.55);
 const old=[c.heart,c.trust,c.guard],ti=tier(s);
 c.heart=cap(c.heart+h);c.trust=cap(c.trust+b);c.guard=cap(c.guard+g);
 adjust(s,effect,'会話 '+(d.step+1)+'手目');
 const delta=[c.heart-old[0],c.trust-old[1],c.guard-old[2]];
 st.turns++;st.hits+=+hit;st.wrong+=+poor;st.combo=Math.max(st.combo,d.combo);
 d.feedback={a,mem,hit,poor,result,reply,why,boons,delta,ti,hint};
 d.hist.push({...d.feedback});
 if(crit||mem){
   s.lastMoment={day:s.day,who:c.name,hit,question:t.vals[0],reply:t.vals[a+1],why}
   if(poor)s.misstep=s.lastMoment;
   if(hit)s.best=s.lastMoment
 }
}
function proceed(s){
 const d=s.date,c=current(s);
 if(!d.feedback)return;
 if(++d.step<4){d.hinted=false;d.feedback=null;return}
 c.dates++;if(steady(c))c.exclusive++;
 d.drop=[];d.hits=d.hist.filter(x=>x.hit).length;
 if(c.guard>=78||(c.heart<=4&&c.trust<=8&&c.dates>=2)){
    split(s,c,c.guard>=78?'警戒が78以上に。相手は少し距離を置きたいと感じました。':'すれ違いが続き、二人の気持ちが離れました。')
 }else{
    logEvent(s,c.name+'さんと'+c.dates+'回目のデート',venues[d.v][0]+'。好意 '+c.heart+'・信頼 '+c.trust+'・警戒 '+c.guard+'。')
 }
 for(let o of active(s)){
   if(o!==c&&s.day-o.last>=40){
    split(s,o,'40日間予定が合わず、別のご縁に進みました。');d.drop.push(o.name)
   }
 }
 s.phase='recap'
}
function afterDate(s){
 const c=current(s);
 if(steady(c)&&proposeReady(c))return prepare(s,c.id);
 if(s.day+10>180)return finish(s,false,'活動期間が残りわずか。婚約の前にもう一度会う時間が足りませんでした。');
 hub(s)
}
function prepare(s,id){
 s.focus=id;s.phase="propose";s.ring=0;s.plan=female(s)?current(s).wish:0;s.review=false
}
const bill=s=>female(s)?0:plans[s.plan][1]+rings[s.ring][1];
function commit(s){
 const c=current(s);
 if(!proposeReady(c)||bill(s)>s.cash)return;
 if(!female(s)&&c.wish!==s.plan&&!s.review){
   s.review=true;return
 }
 pay(s,bill(s));if(s.plan===c.wish){adjust(s,4,'プロポーズ');c.heart=cap(c.heart+5)}
 s.proposalText=plans[s.plan][0]+'。'+(female(s)?'二人で新しい一歩を踏み出しました。':s.ring?'婚約指輪も渡しました。':'指輪は後日、二人で選ぶ約束をしました。');
 s.phase="engaged"
}
