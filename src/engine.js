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
const TIER_STEP=12, MAX_TIER=RANK.length-1, TALKS_PER_DATE=3;
const tier=s=>Math.min(MAX_TIER,Math.floor(s.score/TIER_STEP));
const pointsToNext=s=>tier(s)===MAX_TIER?0:TIER_STEP-s.score%TIER_STEP;
const female=s=>s.player.g==='f';
const byId=(s,id)=>s.people.find(c=>c.id===id);
const active=s=>s.people.filter(c=>c.status==='dating'||c.status==='steady');
const current=s=>byId(s,s.focus);
const steady=c=>c.status==='steady';
const visibleWish=(c,i)=>memories[i][3][c.mem[i]];
const castIds=castData.map(row=>row[0]);
const castNames=castData.map(row=>row[1]);
function profileFor(cast){
 const [age,height,job,salary,hobby,intro]=castProfiles[castIds[cast]];
 return {age,height,job,salary,hobby:[hobby,intro]}
}
// Old saves keep the exact people, progress, opening rank and earned funds.
// A portrait from before the catalogue has no ID, so leave that person alone.
function syncProfiles(run){
 for(const person of [run.player,...(run.people||[])]){
  if(Number.isInteger(person.cast)&&castIds[person.cast]){
   Object.assign(person,profileFor(person.cast));
   if(person!==run.player)person.rank=castRanks[person.cast]
  }
 }
 // Bring the next introductions up to date without redrawing the current board.
 if(run.introDecks){
  const available=pools[female(run)?'m':'f'];
  for(const deck of Object.values(run.introDecks)){
   for(const cast of available)if(!deck.includes(cast))deck.push(cast)
  }
 }
 return run
}
// These draws used to choose age, job, height and income. Preserve the random
// stream for traits, photo bonuses, matching, questions and the fixed routes.
function skipOldRolls(rng,count){for(let i=0;i<count;i++)rng()}
const pools={m:[],f:[]},tierPools={m:RANK.map(()=>[]),f:RANK.map(()=>[])};
castIds.forEach((id,i)=>{
 const g=id[0].toLowerCase();
 pools[g].push(i);
 tierPools[g][castRanks[i]].push(i)
});
// Sample routes pin their cast and the original introductions, never a rank.
const sampleIds={7349:{m:'M20',f:'F10'},4:{m:'M18',f:'F21'}};
const drawSlots=[0,0,1,1,2,2,2,3,3,3,4,4,4,5,5,6,6];
function initGame(seed,g,challenge=false,prior=null,sample=false){
 const rng=prng(seed),pool=tierPools[g][challenge?0:pick(rng,drawSlots)];
 const draw=pick(rng,pool);
 const cast=sample?castIds.indexOf(sampleIds[seed][g]):draw;
 const birth=prior?.birth??castRanks[cast],photo=birth;
 const face=int(rng,1,990000);
 skipOldRolls(rng,4);
 let player={g,cast,name:castNames[cast],face,...profileFor(cast),skill:int(rng,0,7),quirk:int(rng,0,7)};
 if(prior)player={...prior.player};
 rng(); // Former photo roll. The actual studio bonus is resolved in shoot().
 let fund=10000*Math.round(player.salary*int(rng,5,13)*.01);
 let s={v:1,seed,challenge,player,birth,photo,score:photo*TIER_STEP+4,peak:photo,low:photo,day:1,cash:fund,fund,spent:0,
 tierHistory:[{day:1,tier:birth,title:'運命ガチャ'}],ageMode:'near',introduced:0,
 wave:0,people:[],phase:'drawn',focus:-1,selected:[],meet:[],want:[],steadyCount:0,autoDates:false,
 stats:{met:0,dated:0,dates:0,autoDates:0,turns:0,hits:0,wrong:0,missRow:0,combo:0,hints:0,types:[0,0,0,0,0],mem:0,attempts:0,loss:0},
 events:[],bag:{},notice:'',plan:0,ring:0,review:false};

 if(sample){s.sample=true;s.ageMode='all'}
 return s
}
function sampleGame(seed,g){
 return initGame(seed,g,false,null,!!sampleIds[seed])
}
function replayGame(s,opposite){
 const g=opposite?(female(s)?'m':'f'):s.player.g;
 const replay=initGame(s.seed,g,s.challenge,opposite?null:s,!!s.sample);
 replay.ageMode=s.ageMode==='all'?'all':'near';
 return replay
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
function nearAge(deck,age,size){
 const gap=i=>Math.abs(castProfiles[castIds[i]][0]-age);
 const nearest=deck.slice().sort((a,b)=>gap(a)-gap(b));
 const close=deck.filter(i=>gap(i)<=5);
 if(close.length<3)close.push(...nearest.slice(close.length,3));
 const radius=gap(nearest[size-1])<=8?8:10;
 const others=deck.filter(i=>gap(i)<=radius&&!close.includes(i));
 const nearCount=Math.min(close.length,Math.max(Math.round(size*.75),size-others.length));
 return [...close.slice(0,nearCount),...others.slice(0,size-nearCount)]
}
function introductions(s,g,size,offset){
 // Each preference keeps its own queue. Old saves used the full deck only.
 if(!s.introDecks){
   const order=shuffle(prng(s.seed+715),pools[g]),start=offset%order.length;
   const all=s.sample?shuffle(prng(s.seed+715),pools[g].slice(0,32)).concat(pools[g].slice(32)):order;
   s.introDecks={near:order,all:all.slice(start).concat(all.slice(0,start))}
 }
 const deck=s.introDecks[s.ageMode];
 // Don't reintroduce a just-declined partner, even after a change of mode.
 const last=new Set((s.meet??[]).map(id=>byId(s,id)?.cast));
 const eligible=deck.filter(i=>!last.has(i));
 const picks=s.ageMode==='near'&&Number.isFinite(s.player.age)
   ?nearAge(eligible,s.player.age,size):eligible.slice(0,size);
 s.introDecks[s.ageMode]=deck.filter(i=>!picks.includes(i)).concat(picks);
 return picks
}
// Profile appeal drives introductions. Only changes in the activity meter
// since enrolment carry over in full, including the studio promotion.
function applicationLevel(s){
 const a=assessments[s.player.cast];
 if(!a)return tier(s);
 return cap(Math.round((a.profile-29)/5+.3*s.birth+(tier(s)-s.birth)),0,MAX_TIER)
}
function preparedRating(s){
 const cast=s.player.cast,a=assessments[cast];
 return a&&a.clean<16?assessCast(cast,Math.min(16,a.clean+5)):a
}
function meetingChance(s,c,prepared=s.prepared){
 const a=prepared?preparedRating(s):assessments[s.player.cast];
 if(!a)return 62+c.fit*8+tier(s)*2;
 return cap(Math.round(64+(a.meeting-34)*1.5+c.fit*8+(tier(s)-s.birth)*2),20,96)
}
function board(s){
 delete s.boardPage;delete s.scheduleId;
 delete s.autoStory;s.autoDates=false;
 if(s.ageMode!=='all')s.ageMode='near';
 const appeal=applicationLevel(s);
 let rng=prng(s.seed+7919*(++s.wave)),g=female(s)?'m':'f',n=female(s)?cap(1+appeal+int(rng,0,2),1,8):0;
 // A wave reserves ten IDs, but only the profiles actually shown consume the deck.
 const offset=s.introduced??(s.wave-1)*10;
 const deck=introductions(s,g,Math.max(6,n+2),offset),qty=deck.length;
 s.incoming=Math.min(n,qty);s.people=[];s.selected=[];s.want=[];s.meet=[];s.focus=-1;
 s.introduced=offset+qty;
 skipOldRolls(rng,11); // The retired twelve-entry hobby shuffle.
 for(let i=0;i<qty;i++){
   let id=(s.wave-1)*10+i,seed=int(rng,121,15678920);
   const pref=int(rng,0,styles.length-1),fit=int(rng,0,3);
   rng(); // Former independent rank roll. Keep subsequent partner attributes reproducible.
   const cast=deck[i],rank=castRanks[cast];
   const face=int(rng,1,999999);
   skipOldRolls(rng,4);
   const c={id,seed,cast,name:castNames[cast],face,g,...profileFor(cast),
    rank,style:pref,trait:int(rng,0,ntraits.length-1),favorite:int(rng,0,3),wish:int(rng,0,4),
    ...dealMemories(rng,seed),inbound:i<n,meetRoll:int(rng,0,99),yesRoll:int(rng,0,99),fit,
    intro:pick(rng,['お茶を飲むのも忘れて、趣味の話で盛り上がりました。','帰り際、緊張がほどけてやっと笑顔が見えました。','お互いの仕事の話をしているうちに、あっという間に一時間。','言葉の間が心地よく、飾らずに過ごせました。','休日の話から、意外な共通点が見つかりました。','たまに会話が止まっても、丁寧に言葉を選んでくれました。']),
    status:'new',dates:0,exclusive:0,heart:12+fit*2+tier(s)+(s.player.quirk===6?4:0),trust:int(rng,13,21),guard:int(rng,13,26),last:0,
    hGoal:int(rng,42,50),tGoal:int(rng,42,50),tempo:int(rng,1,3),mood:shuffle(rng,[0,1,2]),clues:[],promises:0,seen:[],lost:''};
   if(!female(s)&&c.meetRoll<5+appeal*6+c.fit*3){
    c.inbound=true;s.incoming++
   }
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
   let ok=c.inbound||c.meetRoll<56+5*applicationLevel(s)+c.fit*6-c.rank*2;
   c.status=ok?'met':'pass';
   c.wants=c.yesRoll<meetingChance(s,c);
   // Attribute feedback only when preparation really changed this roll.
   if(ok&&c.yesRoll>=meetingChance(s,c,false)&&c.yesRoll<meetingChance(s,c,true)){
    c.prepFeedback=s.prepared?'helped':'missed'
   }
 });
 // Keep the pacing safeguard for a full round, not an automatic yes to
 // any single pick. Preparing must never take away the original fallback.
 if(s.meet.length===3&&!s.meet.some(id=>{
   const c=byId(s,id);
   return c.status==='met'&&c.yesRoll<meetingChance(s,c,false)
 })){
   let c=byId(s,s.meet.slice().sort((a,b)=>byId(s,b).fit-byId(s,a).fit)[0]);
   c.status='met';c.wants=true;delete c.prepFeedback;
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
function exclusive(s,id,autoDates=false){
 const c=byId(s,id);
 if(c?.status!=='dating'||!ready(c)||s.day+40>180)return;
 active(s).forEach(o=>{if(o!==c)o.status='farewell'});
 s.focus=id;c.status="steady";s.steadyCount++;s.autoDates=autoDates;
 logEvent(s,'真剣交際',c.name+'さんと二人で結婚について考えることに。');
 s.phase='exclusive';
 autoDate(s,c)
}
function split(s,c,why){
 delete s.autoStory;
 if(steady(c))s.autoDates=false;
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
// Only the two confirmed transitions advance time. Replaying the movie, loading
// a save or changing screens never spends days or chooses an answer.
function autoDate(s,c){
 if(!s.autoDates||!steady(c)||![0,2].includes(c.exclusive)||s.day+remaining(c)*10>180)return;
 const from=s.day,topic=newMemory(c);
 const [title,text]={
  2:['夕暮れの商店街','八百屋の前で足を止めた二人。夕飯の献立から、いつの間にか生活費の話になった。'],
  3:['帰り道に寄り道','駅までの道を少し遠回り。「この辺に住んだら」と、二人で街を眺めながら歩いた。'],
  4:['雨宿りのひととき','突然の雨に、二人で軒下へ。雨音を聞きながら、もしけんかしたらどうするかを話した。'],
  5:['公園のベンチで','花束を抱えた人を見送って、二人の記念日をどんなふうに過ごしたいか話し合った。']
 }[topic];
 tick(s,10);
 c.last=s.day;c.dates++;c.exclusive++;
 const old=[c.heart,c.trust,c.guard];
 c.heart=cap(c.heart+4);c.trust=cap(c.trust+4);c.guard=cap(c.guard-3);
 if(!c.clues.includes(topic))c.clues.push(topic);
 s.stats.dates++;s.stats.autoDates=(s.stats.autoDates??0)+1;
 s.autoStory={from,to:s.day,title,text,topic,delta:[c.heart-old[0],c.trust-old[1],c.guard-old[2]]};
 logEvent(s,c.name+'さんと真剣交際'+c.exclusive+'回目（自動）',title+'　'+text+'「'+visibleWish(c,topic)+'」')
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
// Keep the two speakers separate, including when resuming a saved conversation.
const spoken=(text,gender)=>gender==='m'?text.replaceAll('私','僕'):text;
function dealConversation(s,c,rng,fresh){
 // A shared middle slot must never let a memory erase the high-stakes question.
 let crisis=-1,memTurn=-1;
 if(c.dates&&fresh>=0)[crisis,memTurn]=pick(rng,[[0,1],[0,2],[1,2]]);
 else if(c.dates)crisis=int(rng,0,1);
 else if(fresh>=0)memTurn=int(rng,1,2);
 const previous=s.date?.cards||[],recent=new Set(previous.map(t=>t.vals[0]));
 const usedCues=new Set([previous.at(-1)?.cue]);
 const topics=seq(TALKS_PER_DATE-Number(memTurn>=0)).map(i=>{
  const group=i===0?'tension':steady(c)?'life':'casual';
  return {group,row:nextDeck(s,group,rng,recent)}
 });
 const prompts=shuffle(rng,topics);
 const cards=[];
 for(const i of seq(TALKS_PER_DATE)){
  const num=int(rng,0,119);
  if(i===memTurn){
   const [topic,question,choices]=memories[fresh],aim=c.mem[fresh];
   cards.push({kind:'memory',num,aim,bad:(aim+1)%3,order:shuffle(rng,seq(4)),
    cue:'「'+topic+'」の話、覚えてる？　前に聞いた本音は相手メモで確認できます。',
    vals:[question,...choices,'この前話したときと、今も同じ気持ち？']});
   continue
  }
  const {group,row}=prompts.pop(),sensitive=group==='tension';
  const weights=[0,1,2,3,4,styles[c.style][1]];
  if(sensitive)weights.push(0,3,4);
  if(c.guard>35||c.trait===6&&c.dates<2)weights.push(3,0);
  if(c.trust>50)weights.push(4);
  if(c.heart>40&&c.guard<25)weights.push(2);
  // The cue determines the preferred answer. No random roll decides a penalty.
  const aim=pick(rng,weights.filter(a=>i<2||cards.some(t=>t.kind==='memory'||t.aim!==a)));
  const flirt=aim===3&&!sensitive&&c.dates>0&&c.heart>=35&&c.guard<30;
  const gestures=aim===3?(flirt?cue[3].slice(6):cue[3].slice(0,6)):cue[aim];
  const clue=pick(rng,gestures.filter(text=>!usedCues.has(text)));
  usedCues.add(clue);
  const also=(sensitive?[4,4,4,0,0]:[3,0,1,4,2])[aim],bad=[1,2,3,2,1][aim];
  const vals=[spoken(row[0],c.g),...row.slice(1,6).map(text=>spoken(text,s.player.g))];
  cards.push({kind:i===crisis?'critical':group,vals,lines:row.slice(6).map(text=>spoken(text,c.g)),
   aim,also,bad,flirt,num,cue:clue,order:shuffle(rng,seq(5))})
 }
 return cards
}
function beginDate(s,id,v){
 const c=byId(s,id),fee=cost(s,v);
 if(s.day+10>180||s.cash<fee||!active(s).includes(c))return;
 delete s.autoStory;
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
const isPraise=text=>/素敵|すてき|似合|見とれ|魅力|表情|笑顔|その顔|可愛|かわいい|きれい|ところ、好き|そこ、好き|優しい顔/.test(text);
// Both the intention and the actual words matter. A pause is welcome when
// someone asks for room, but can sound like a goodbye when they want closeness.
function reactionTo(t,a,hit,poor,combo,previous){
 const thoughts=[
  ['今日は最後までちゃんと聞いてくれて、うれしいな。','あれ、こんなことまで話すつもりなかったのに。','途中で話を取らずに聞いてくれるんだ。もっと話したいな。'],
  ['二人でやるところ、ちょっと想像しちゃった。','そこまで一緒に考えてくれるんだ。なんか心強い。','次の楽しみができた。帰ったら予定を見てみよう。'],
  ['あ、ちゃんと言ってくれるんだ。顔、にやけてないかな。','今のひと言、帰ってからも思い出しそう。','うれしい。もう一回、聞いてもいいかな。'],
  ['急かさずに待ってくれるんだ。ほっとした。','返事を急がなくていいって、こんなに気楽なんだ。','こっちのペースも大事にしてくれてる。'],
  ['かっこつけずに話してくれた。こっちも素直になれそう。','いい顔ばかりしないところ、信じられる気がする。','言いにくいことも話せるって、いいな。']
 ];
 const why=[
  '答えを急がずに聞いたから、もう少し話してみようと思えた。',
  '次に何をするか、一緒に考えてくれるのが心強かった。',
  '好意を確かめたいときに、言葉で伝えてくれた。',
  t.flirt?'少し余韻を残したら、相手のほうから近づきたくなった。':'相手のペースを大切にして、安心して考えられる時間を渡せた。',
  '無理に合わせず、自分の考えを話したことで信頼が深まった。'
 ];
 if(hit){
  const result=combo>1?combo+'回続けて気持ちが通じた！':['話せてほっとした','次が楽しみになった','気持ちが届いた',t.flirt?'もっと会いたくなった':'肩の力が抜けた','素直に向き合えた'][a];
  let thought=thoughts[a][(t.num+combo)%3];
  if(a===3&&t.flirt)thought=previous?.a===2&&!previous.mem?
   'さっきはあんなにまっすぐだったのに、今日はここで引くんだ。ずるいな、もっと気になっちゃう。':
   'え、今日はちょっとそっけない？　なんか、こっちから誘いたくなってきた。';
  if(a===2&&previous?.a===3&&!previous.mem)thought='さっきはそっけなく感じたけど、そんなふうに思ってくれてたんだ。';
  if(a===0&&previous?.poor)thought='今度はちゃんと聞いてくれてる。言い直してよかった。';
  return {result,reply:t.lines[a],thought,why:why[a]}
 }
 const praise=a===2&&isPraise(t.vals[3]);
 const misses=[
  a===2?['あ、ありがとう。……それでね、さっきの話なんだけど。','褒めてくれたのはうれしい。でも今は、続きを聞いてほしかったな。','気持ちを打ち明けている途中で、話の中心が相手への評価に移った。']:
   ['うん、そういう方法もあるよね。でも、まだね……。','もう答えが出ちゃった。まだ言えてないことがあるのに。','解決策を出す前に、何が心に残っているのか聞いてみよう。'],
  ['うれしいけど……それで、これからどうしようか？','気持ちは伝わったよ。でも、次にどうするか一緒に考えたかった。','具体的な相談が途中で止まった。小さな提案を一つ返してみよう。'],
  ['あ、そっか。……もう少し話していたかったな。','今の、遠回しに断られたのかな。ちょっと寂しい。','近づきたいサインが出ていた。少し待つときも、また会いたい気持ちを添えよう。'],
  [praise?'あ、ありがとう……。ちょっと照れちゃうな。':'そっか……。少し、ゆっくりでもいい？',
   praise?'えっ、急に距離を詰めてきた？　うれしいけど、まだ気持ちが追いつかないよ。':'ちょっと待って。まだ、そこまで気持ちが追いついてないかも。',
   '相手は少し間を置きたかった。今は返事を求めず、ペースを任せてみよう。'],
  ['それもいいけど……本当はどう思ってるの？','話が進むのはうれしい。でも、無理して合わせてないかな。','予定を決める前に、自分がどう感じているかを伝えると安心できそう。']
 ];
 if(poor){
  const [reply,inner,reason]=misses[t.aim];
  return {result:'少しすれ違った',reply,thought:inner,why:reason}
 }
 const opening=['うん、聞いてくれてありがとう。','そっか、そういう手もあるね。',praise?'ありがとう。ちょっと照れるね。':'そう思ってくれてるの、うれしい。','急がなくていいんだね。','正直に言ってくれて、ありがとう。'][a];
 const more=['もう少し、このまま話してもいい？','一緒に、次のことも考えてくれる？','それでね、二人のことはどう思ってる？','今日は、ちょっとひと息つきたいな。','もう少し、あなたのことも聞かせて。'][t.aim];
 return {result:'少し心を開いてくれた',reply:opening+' '+more,
  thought:['今はとにかく、話を聞いてもらいたいな。','もう一歩、具体的な話ができたらな。','好きって思ってるの、こっちだけかな。','自分のペースで進みたいな。','あなた自身の気持ちも知りたいな。'][t.aim],
  why:['結論を急がず、続きを聞いてみよう。','次の一歩を一緒に考えてみよう。','あなたの好意を一言添えてみよう。','少し間を置いて、相手が話し出すのを待ってみよう。','自分の迷いや希望も、少し打ち明けてみよう。'][t.aim]}
}
function answer(s,a){
 const d=s.date,c=current(s),p=s.player,st=s.stats;
 if(s.phase!=='talk'||d.feedback||!d.cards[d.step].order.includes(a))return;
 const t=d.cards[d.step],mem=t.kind==='memory',hit=a===t.aim||a===t.also;
 const previous=d.hist.at(-1),repeat=previous&&!previous.mem&&previous.a===a&&!mem;
 const checking=mem&&a===3,modern=!!t.lines||mem&&t.order.length===4;
 const poor=!hit&&!checking&&(mem||a===t.bad||a===2&&t.aim===0&&isPraise(t.vals[3]));
 const wasCombo=d.combo, crit=t.kind==='critical', hint=d.hinted;
 d.combo=hit?d.combo+1:0;
 // Finish a date saved before the pace update with its original four-turn rules.
 const legacy=d.cards.length===4,last=d.step===d.cards.length-1;
 // Lock the catch-up rate at date start so question order can't change it.
 const catchUp=!legacy&&d.before<RANK.indexOf('C');
 const gain=legacy?3:catchUp?6:4, loss=modern?(catchUp?2:3):(catchUp?4:5);
 let h=0,b=0,g=0,boons=[],effect=hit?gain:poor?-loss:modern?2:0;
 let result,reply,why,thought='';
 if(!mem){while(st.types.length<labels.length)st.types.push(0);st.types[a]++}
 if(mem){
   st.attempts++;
   if(hit){st.mem++;c.promises++;h=4;b=7;g=-9;result='気持ちが一致';reply='覚えててくれたんだ。二人でそうしよう。';why='以前話した希望と一致。二人の約束が一つ増えた。'}
   else if(checking){h=2;b=5;g=-4;result='もう一度、確かめられた';reply='うん。今も、'+visibleWish(c,d.fresh)+'。';thought='ちゃんと確かめようとしてくれるの、うれしい。';why='決めつけずに聞き直したことで、安心して希望を伝えられた。'}
   else{h=-3;b=-4;g=4;result='希望が少し違った';reply='そっか。前にも話したけど、'+visibleWish(c,d.fresh)+'んだ。';thought='覚えてくれてたらうれしかったな。二人で決めたいし。';why='相手の希望は「'+visibleWish(c,d.fresh)+'」。迷ったら、決める前にもう一度聞いてみよう。'}
 }else if(t.lines){
   ({result,reply,why,thought}=reactionTo(t,a,hit,poor,d.combo,previous));
   if(hit){
    h=[4,5,7,t.flirt?7:4,4][a];b=[6,5,3,5,7][a];g=a===3?-10:-7;
    if(a===t.also&&!legacy){effect=catchUp?4:3;h-=2;b-=1}
    if(a===3&&t.flirt)boons.push('心地いい余韻');
    if(a===4)boons.push('本音のやりとり')
   }else if(poor){h=-4;b=-3;g=7}
   else{h=1;b=a===4?3:1;g=-1}
 }else if(hit){
   h=[3,5,6][a];b=[6,5,3][a];g=-7;
   result=d.combo>1?d.combo+'連続で心をつかんだ！':'心をつかんだ！';
   reply=responses[a][t.num%responses[a].length];why=['今は、気持ちを受け止める言葉が響いた。','具体的な提案で、次の一歩が見えた。','好意を素直に伝えたことで、距離が縮まった。'][a];
 }else if(poor){
   h=-5;b=-4;g=11;result='すれ違い';reply=missed[t.aim][t.num%missed[t.aim].length];
   why=['相手は気持ちを聞いてほしかった。','相手は具体的な一歩を求めていた。','相手は、こちらの好意を確かめたかった。'][t.aim];
 }else{
   h=1;b=1;g=2;result='少し距離が縮んだ';reply=lukewarm[t.num%lukewarm.length];
   why=['もう少し共感を示せば、さらに心を開いてくれそう。','具体的な提案があれば、もっと話が弾みそう。','好意を言葉にできれば、もう一歩近づけそう。'][t.aim]
 }
 // Leave room to recover from a misunderstanding while still getting acquainted.
 if(modern&&poor&&c.dates<2){h=mem?-1:-2;b=mem?-2:-1}
 if(hit&&!mem&&p.skill===a&&a<3){h+=a===1?1:a===2?2:0;b+=a===0?2:a===1?1:0;boons.push(skills[a][0])}
 if(hit&&!mem&&a===styles[c.style][1]){g-=2;boons.push(styles[c.style][0])}
 if(hit&&!legacy){h+=3;b+=3;g-=4}
 if(crit){
  if(hit){h+=3;b+=3;g-=2}
  if(effect>0||!modern)effect*=2;
  boons.push('勝負どころ')
 }
 if(hit&&p.skill===3&&previous?.poor){h+=3;b+=3;boons.push('逆境に強い')}
 if(hit&&p.skill===6&&c.dates>=2){b+=2;boons.push('大器晩成')}
 if(hit&&p.skill===7&&last){h+=3;b+=3;boons.push('勝負強い')}
 if(last&&p.skill===4){g-=5;boons.push('切り替え上手')}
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
 const old=[c.heart,c.trust,c.guard],ti=tier(s),oldScore=s.score;
 c.heart=cap(c.heart+h);c.trust=cap(c.trust+b);c.guard=cap(c.guard+g);
 adjust(s,effect,'会話 '+(d.step+1)+'手目');
 const delta=[c.heart-old[0],c.trust-old[1],c.guard-old[2]];
 st.turns++;st.hits+=+hit;st.wrong+=+poor;st.combo=Math.max(st.combo,d.combo);
 d.feedback={a,mem,hit,poor,result,reply:spoken(reply,c.g),thought,why,boons,delta,ti,hint,points:s.score-oldScore};
 d.hist.push({...d.feedback});
 if(crit||mem){
   s.lastMoment={day:s.day,who:c.name,hit,question:t.vals[0],reply:t.vals[a+1],why}
   if(poor)s.misstep=s.lastMoment;
   if(hit)s.best=s.lastMoment
 }
}
function followUp(t){
 if(t.kind==='memory')return ['ごめん、先に希望を聞けばよかった。もう一度、一緒に考えよう。','うん。二人とも納得できるように、もう少し話そう。'];
 return [
  ['ごめん、話の途中だったね。続きを聞かせて。','うん。まだうまく言えないけど、聞いてくれる？'],
  ['話を戻してもいい？　一緒にできることを考えたい。','よかった。ちょうど、一つ思いついたことがあるんだ。'],
  ['うまく言えなかったけど、一緒にいられてうれしいんだ。','そっか。ちょっと寂しかったから、聞けてうれしい。'],
  ['ちょっと先走っちゃったね。急がず、ゆっくりいこう。','ありがとう。ちょっと焦ってたから、ほっとした。'],
  ['正直、よく思われたくて。迷ってることも話していい？','もちろん。そうやって言ってくれるほうが、信じられるよ。']
 ][t.aim]
}
function repair(s){
 const d=s.date,f=d?.feedback;
 if(s.phase!=='talk'||!f?.poor||f.repaired)return false;
 const c=current(s),before=c.trust,guard=c.guard;
 c.trust=cap(c.trust+4);c.guard=cap(c.guard-5);
 f.delta[1]+=c.trust-before;f.delta[2]+=c.guard-guard;
 f.repaired=true;
 d.hist[d.step]={...f};
 s.stats.repairs=(s.stats.repairs||0)+1;
 return true
}
function proceed(s){
 const d=s.date,c=current(s);
 if(s.phase!=='talk'||!d.feedback)return;
 if(++d.step<d.cards.length){d.hinted=false;d.feedback=null;return}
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
 if(s.phase!=='recap')return;
 const c=current(s);
 if(steady(c)&&proposeReady(c))return prepare(s,c.id);
 if(s.day+10>180)return finish(s,false,'活動期間が残りわずか。婚約の前にもう一度会う時間が足りませんでした。');
 if(c.exclusive===2)autoDate(s,c);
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
