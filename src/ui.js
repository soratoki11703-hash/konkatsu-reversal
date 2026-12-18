let audioEnabled=false, challenge=false, s=null, saved=null;
const soundButton=()=>btn('sound',icon(audioEnabled?'sound':'mute'),'mini',false,'aria-label="効果音の切り替え" aria-pressed="'+audioEnabled+'" title="'+(audioEnabled?'音を消す':'音を出す')+'"');
function head(){
 if(drawing){
  $('head').innerHTML='<div></div>'+soundButton();return
 }
 $('head').innerHTML=`${s?btn('self',heart+'婚活リバーサル！','brand'):'<div></div>'}
 <div class="hgroup">${soundButton()}
 ${btn('help',icon('help')+'遊び方','mini')}
 ${s?btn('home',icon('home'),'mini',false,'aria-label="タイトルへ"'):''}
 </div>`;
}
function home(){
 s=null;document.body.className="home";head();
 const play=(g,t,col)=>{
  const cast=castIds.indexOf(g==='f'?'F21':'M21'),r=RANK[castRanks[cast]];
  return btn('new/'+g,face({g,cast},'happy','studio')+`<span class="star-tier" aria-label="${r}ランク">${r}</span><span class="btn hero-key ${col}">${t}で始める ${icon('next')}</span>`,'hero-bt')
 }
 $('stage').innerHTML=`<section class="title-screen">
 <div class="tagline">180日間の婚活シミュレーション</div>
 <h1 class="title-wrap" aria-label="婚活リバーサル！">婚活<b>リバーサル</b><em>！</em><i class="spark sp3"></i><i class="spark sp4"></i></h1>
 <p class="intro">運命はガチャ。逆転の鍵は、あなたの一言。</p>
 <div class="hero-pair">${play('f','女性','pink')}<div class="heartdrop">${heart}<i class="spark sp1"></i><i class="spark sp2"></i></div>${play('m','男性','cyan')}</div>
 ${saved?key('resume','続きから　'+esc(saved.player.name)+'・'+saved.day+'日目 '+icon('next'),'resume'):''}
 ${btn('challenge','<span class="toggle"></span> Fティアからの下克上モード','playmode',false,'aria-pressed="'+challenge+'"')}
 <div class="about-time">${icon('time')} 1プレイ 約5〜10分　／　自動セーブ</div>
 ${typeof location!=='undefined'&&/^https?:$/.test(location.protocol)?'<a class="ranking-link" href="./profiles.html?ranking=M">72人の婚活ランキングを見る</a>':btn('ranking','72人の婚活ランキングを見る','ranking-link')}
 </section>`;window.scrollTo(0,0)
}



const cash=n=>'¥'+n.toLocaleString('ja-JP');
const signed=n=>n>0?'+'+n:String(n);
const esc=t=>String(t).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
const rank=(v,big='')=>`<span class="rank t${v} ${big}">${RANK[v]}</span>`;
const badge=(txt,t='')=>`<span class="badge ${t}">${txt}</span>`;
const pic=(p,m='',mood='happy',style='after')=>`<div class="pic ${p.g} tone${p.face%6} ${m}">${face(p,mood,style)}</div>`;
const title=(step,h,desc='')=>`<div class="page-title"><div class="kicker">${step}</div><h1>${h}</h1>${desc?'<p>'+desc+'</p>':''}</div>`;
const action=html=>'<div class="actions">'+html+'</div>';
const note=(h,text='',tone='')=>`<div class="note ${tone}"><b>${h}</b>${text?'<div>'+text+'</div>':''}</div>`;
const guide=(body,label='担当仲人・こはる')=>`<div class="guide">${pic({g:'f',face:699,planner:true},'small')}<div><b>${label}</b><p>${body}</p></div></div>`;
const traits=p=>`<div class="traits">${[skills[p.skill],quirks[p.quirk]].map(([n,t],i)=>`<div>${badge(n,i?'rose':'aqua')}<p>${t}</p></div>`).join('')}</div>`;
const stats=p=>`<div class="attributes">${[['年齢',p.age+'歳'],['身長',p.height+'cm'],['年収',p.salary+'万円']].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>`;
const aboutMe=p=>p.hobby?`<p class="about-me"><b>${esc(p.hobby[0])}</b>${esc(p.hobby[1])}</p>`:'';
function toolbar(){
 const p=s.player;
 return `<div class="toolbar"><button data-a="self" class="myself" aria-label="自分のプロフィールを見る">${pic(p,'tiny')}<span class="myname">${p.name}</span>${rank(tier(s))}<span class="meter-mini"><i style="width:${100*(1-pointsToNext(s)/TIER_STEP)}%"></i></span></button>
 <div class="row wallet">${icon('yen')}<span>${s.cash.toLocaleString('ja-JP')}</span></div>
 <div class="row timeleft">${icon('time')}<span><small>残り</small> ${180-s.day}<small> 日</small></span></div></div>`
}
function groomingPrep(){
 const a=assessments[s.player.cast];
 if(!a)return '';
 const next=preparedRating(s),gain=next.meeting-a.meeting;
 const heading=gain?(s.prepared?'準備完了':'身支度で')+'　清潔感 '+a.parts[4]+' → '+next.parts[4]+'点':'清潔感　'+a.parts[4]+'点満点';
 const message=s.prepared?'「会った印象」が'+next.meeting+'点に。今後のお見合いに反映されます。':a.groomingNote;
 return `<div class="prep" aria-live="polite"><b>${heading}</b>
 ${gain&&!s.prepared?key('prepare','身だしなみを整える','compact white'):''}<p>${message}</p></div>`
}
function agePreference(){
 const wide=s.ageMode==='all';
 const option=(mode,label,chosen)=>btn('age/'+mode,(chosen?icon('check'):'')+label,'',false,'aria-pressed="'+chosen+'"');
 return groomingPrep()+`<div class="age-pref">
 <div role="group" aria-label="お相手の年齢">${option('near','同年代を優先',!wide)}${option('all','年齢を問わない',wide)}</div>
 <p aria-live="polite">${wide?'年齢差にかかわらず、幅広くご紹介します。':s.player.age+'歳のあなたと、年齢差5歳以内の方を優先します。'}</p></div>`
}
function profile(){
 const p=s.player;
 const result=s.photo>s.birth?'✦ '+RANK[s.birth]+' → '+RANK[s.photo]+'　ランクアップ！':s.birth===6?'最高ランクのSをキープ！':'ランクはそのまま。ここからは会話で勝負！';
 return `<div class="slim">${title('03　／　相談所','プロフィール写真が完成！',result)}
 <div class="sheet profile"><div class="photos">
 <div class="photo old"><span>ガチャ直後</span>${pic(p,'portrait','neutral','before')}${rank(s.birth,'lg')}</div>
 <div class="camera">${icon('next')}<span>撮影</span></div>
 <div class="photo new"><span>相談所の写真</span>${pic(p,'portrait','happy')}${rank(s.photo,'lg')}</div>
 </div>
 <div class="identity"><b>${p.name}　${p.age}歳</b>${btn('self','プロフィール・特性 '+icon('next'),'link')}</div>
 <div class="funds">${p.job}　／　資金 ${cash(s.fund)}</div>
 ${agePreference()}
 </div>
 ${action(key('find',female(s)?'届いた申し込みを見る '+icon('next'):'お相手を選ぶ '+icon('next')))}
 </div>`
}
function brief(c){
 return `<div class="name">${c.name} <small>${c.age}歳</small></div><div class="bio profile-info"><span>${esc(c.job)}</span><span>${c.height}cm</span><span>年収${c.salary}万円</span></div>`
}
const INTRO_PAGE_SIZE=3;
function pager(actionName,index,count){
 if(count<=1)return '';
 return `<nav class="pager" aria-label="ページの切り替え">
 ${btn(actionName+'/'+(index-1),'‹　前へ','',index===0)}
 <span aria-live="polite">${index+1} / ${count}</span>
 ${btn(actionName+'/'+(index+1),'次へ　›','',index===count-1)}</nav>`
}
function listBoard(){
 const n=s.selected.length,min=minPicks(s),f=female(s);
 const mode=s.ageMode==='near'?'同年代を優先':'年齢を問わない';
 const start=(s.boardPage||0)*INTRO_PAGE_SIZE;
 const pages=Math.ceil(s.people.length/INTRO_PAGE_SIZE);
 const help=(f?'1〜3人':'3人')+'を選択。'+(s.incoming?'「お誘い」は必ず会えます。':'虫眼鏡で詳しいプロフィールへ。');
 return title('第'+s.wave+'期　／　'+s.player.age+'歳　／　'+mode,s.incoming?'お見合いのお誘いが'+s.incoming+'件':'お見合いを申し込む',help)+
 `<div class="directory">${s.people.slice(start,start+INTRO_PAGE_SIZE).map(c=>{
   const checked=s.selected.includes(c.id),gap=c.age-s.player.age;
   const age=gap===0?'同い年':Math.abs(gap)+'歳'+(gap>0?'上':'下');
   return '<div class="cast-slot">'+btn('pick/'+c.id,`
    ${pic(c,'medium')}
    <div class="identity-line"><b>${c.name}</b> ${c.age}歳 <small>${age}</small> ${badge(c.inbound?'お誘い':'紹介',c.inbound?'rose':'aqua')}</div>
    <div class="bio">${esc(c.job)}</div>
    <div class="bio">${c.height}cm　年収${c.salary}万円</div>
    <div class="bio blue">${styles[c.style][0]} ・ ${c.hobby[0]}</div>
    <span class="boxcheck">${checked?icon('check'):''}</span>`,'sheet candidate '+(checked?'chosen':''),false,'aria-pressed="'+checked+'"')+btn('zoom/'+c.id,icon('zoom'),'zoom',false,'aria-label="'+c.name+'さんの顔を拡大"')+'</div>'
 }).join('')}</div>
 ${pager('browse',s.boardPage||0,pages)}
 <div class="dock"><div><strong>${n} <small> / 3人</small></strong><small>　7日経過</small><div class="picked-names" aria-live="polite">${n?s.selected.map(id=>byId(s,id).name).join('・'):'選択中の方はいません'}</div></div>${key('meet',n<min?'あと'+(min-n)+'人選ぶ':'お見合いへ '+icon('next'),'',n<min)}</div>`
}
function relationshipSteps(){
 const dates=s&&s.phase!=='end'?active(s):[];
 let step=-1;
 if(s?.won||s?.phase==='engaged')step=3;
 else if(dates.length)step=dates.some(steady)?2:1;
 else if(['board','meet'].includes(s?.phase))step=0;
 const stages=[
  ['お見合い','初めて二人で会う機会です。お互いに「また会いたい」と返事をすると、仮交際が始まります。'],
  ['仮交際','デートを重ねて、恋人としてお付き合いしたいかを確かめる期間です。複数の方と並行して会えます。'],
  ['真剣交際','一人に決めて、二人で結婚を考える期間です。ほかの方との仮交際は終わります。住まいやお金のことも話してみましょう。'],
  ['婚約','プロポーズを経て、二人で結婚を約束すること。このゲームでは、ここがゴールです。']
 ];
 return `<ol class="relationship">${stages.map(([name,text],i)=>
  `<li${step===i?' aria-current="step"':''}><b>${name}</b>${step===i?badge('今ここ','rose'):''}<p>${text}</p></li>`
 ).join('')}</ol>`
}
function meets(){
 return `<div class="narrow">${title('FIRST MEETING　／　お見合い報告','もう一度、会いたい人は？')}
 ${guide('両思いなら仮交際へ。恋人になる前に、複数の方とデートして相性を確かめられます。','仮交際ってなに？')}
 <div class="stack">${s.meet.map(id=>{
  let c=byId(s,id),met=c.status==='met',w=s.want.includes(id);
  return btn('want/'+id,`${pic(c,'medium',met?'happy':'neutral')}<div class="grow"><b>${c.name}　${c.age}歳</b><p>${met?c.intro:'今回はお見合い不成立です。'}</p>${met?badge('「'+styles[c.style][2]+'」','aqua'):''}</div>${met?'<span class="boxcheck">'+(w?icon('check'):'')+'</span>':''}`,'sheet meetcard '+(w?'chosen':''),!met,'aria-pressed="'+w+'"')
 }).join('')}</div>${action(key('reply',s.want.length?s.want.length+'人に交際希望を送る '+icon('mail'):'全員を見送る',s.want.length?'':'white'))}
 </div>`
}
function replyNote(c){
 if(c.status==='no'&&c.prepFeedback==='missed')return '「お話は楽しかったです。ただ、身だしなみが少し気になってしまって……」';
 if(c.status==='dating'&&c.prepFeedback==='helped')return '「きちんと準備して来てくれたのが伝わって、うれしかったです。また会いたいです！」';
 return {dating:'「次に会える日を楽しみにしています！」',pass:'お見合い不成立',no:'先方からお見送りのお返事がありました。',declined:'お見送りの意向をお伝えしました。'}[c.status]
}
function letter(){
 let a=active(s);
 return `<div class="slim">${title('MESSAGE　／　相談所からの連絡',a.length?a.length+'人と仮交際成立！':'お返事が届きました')}
 ${guide(a.length?'連絡先を交換しました。次は'+(a.length>1?'一人ずつ会って':'初デートで')+'、自然に話せるか感じてみてくださいね。':'今回は仮交際に進む方はいませんでした。また別のお相手をご紹介しますね。')}
 <div class="stack">${s.meet.map(id=>{
   const c=byId(s,id);return `<div class="sheet resultline">${pic(c,'small')}<div class="grow"><b>${c.name}さん</b><p>${replyNote(c)}</p></div>${c.status==='dating'?badge('仮交際','rose'):''}</div>`
 }).join('')}</div>
 ${action(key('hub',a.length?'デートの予定を決める '+icon('next'):'次のご縁を探す '+icon('next')))}</div>`
}
const feel=(c)=>c.guard>48?'sad':c.heart>80&&c.guard<20?'warm':c.guard>30?'neutral':'happy';
function meters(c,delta=null){
 let vals=[c.heart,c.trust,c.guard];
 return `<div class="meters ${delta?'changes':''}">${['好意','信頼','警戒'].map((k,i)=>{
 const change=delta&&delta[i]!==0;
 return `<div class="meter v${i} ${i===2&&vals[i]>=60?'risk':''}"><label>${k}</label><div class="track" role="meter" aria-label="${k}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${vals[i]}"><div style="width:${vals[i]}%;--prev:${vals[i]-(delta?.[i]||0)}%"></div></div><b>${vals[i]}</b>${delta?`<strong class="${change?((delta[i]>0)===(i!==2)?'good':'bad'):''}">${change?signed(delta[i]):'–'}</strong>`:''}</div>`
 }).join('')}</div>`
}
function req(c){
 const v=steady(c);
 let items=[[v?'真剣交際':'デート',v?c.exclusive:c.dates,v?4:3,'回'],['好意',c.heart,v?75:c.hGoal,''],['信頼',c.trust,v?75:c.tGoal,''],['警戒',c.guard,v?35:50,'以下']];
 return `<div class="goals">${items.map(([name,val,target,unit],i)=>`<span class="${(i===3?val<=target:val>=target)?'met':''}">${(i===3?val<=target:val>=target)?'✓ ':'○ '}${name}${target}${unit}</span>`).join('')}</div>`
}
function autoStory(c){
 const a=s.autoStory;
 if(!a||!c||!steady(c))return '';
 return `<article class="sheet auto-story">
  <div class="row dist">${badge('真剣交際'+c.exclusive+'回目・おまかせ','rose')}<b>${a.from}日目 → ${a.to}日目</b></div>
  <h3>${a.title}</h3><p>${a.text}</p>
  <p class="auto-wish">${c.name}さん「${visibleWish(c,a.topic)}」</p>
  <small>${['好意','信頼','警戒'].map((k,i)=>k+(a.delta[i]?signed(a.delta[i]):'±0')).join('　')}　／　デート代 ¥0</small>
 </article>`
}
function hubView(){
 let a=active(s),ser=a.some(steady);
 const chosen=a.find(c=>c.id===s.scheduleId)||a.find(c=>c.id===s.focus)||a[0];
 const desc=ser?'結婚後のことを話し合いましょう。':'最短3回で真剣交際へ。40日会わないと交際終了。';
 const contacts=a.length<2?'':`<nav class="contacts" aria-label="仮交際中のお相手">${a.map(c=>
   btn('person/'+c.id,pic(c,'tiny')+'<span>'+c.name+'<small>'+(s.day-c.last>=30?'次が最後':'デート'+c.dates+'回')+'</small></span>','',false,'aria-pressed="'+(c===chosen)+'"')
 ).join('')}</nav>`;
 return `<div class="narrow">${title('SCHEDULE　／　'+(ser?'真剣交際':'仮交際'),a.length?(ser?'二人の未来を描こう':'次は誰と会う？'):'新しいご縁へ',a.length?desc:'')}
 ${s.notice?guide(s.notice):''}${contacts}
 ${ser&&a[0].exclusive===3?autoStory(a[0]):''}
 <div class="stack">${a.filter(c=>c===chosen).map(c=>{
  let yes=steady(c)?proposeReady(c):ready(c)&&s.day+40<=180,left=40-(s.day-c.last);
  return `<article class="sheet match">
  <div class="match-profile">${pic(c,'medium',feel(c))}<div>${brief(c)}<div class="labels">${badge((steady(c)?'真剣 ':'デート ')+(steady(c)?c.exclusive:c.dates)+'回','aqua')}${badge(styles[c.style][0])}</div></div><div class="m-bars">${meters(c)}</div>
  </div>
  ${left<=10&&!ser?note('次に会わないと交際終了です。','','warning'):''}
  <div class="requirements"><b>${ser?'婚約':'真剣交際'}の条件</b>${req(c)}</div>
  ${ser&&s.autoDates&&c.exclusive===1?'<small>次のデートのあと、3回目は自動で10日進みます。</small>':''}
  <div class="row optrow">${btn('memo/'+c.id,'相手メモ','link')}${btn('split/'+c.id,'交際終了','link faint')}<div class="grow"></div>${key('place/'+c.id,'デート '+icon('next'),yes?'white compact':'compact',s.day+10>180)}${yes?key((ser?'proposal/':'commit/')+c.id,ser?'婚約へ':'真剣交際へ','pink compact'):''}</div></article>`
 }).join('')}</div>
 ${a.length?'<div class="stage-links">'+btn('stages','交際の進み方','subtle',false,'aria-haspopup="dialog"')+(!ser?btn('fresh','全員と交際を終えて探し直す','subtle'):'')+'</div>':''}
 ${!a.length?agePreference()+action(key('find','新しいお相手を探す '+icon('next'))):''}</div>`
}


function places(){
 const c=current(s);
 return `<div class="slim">${title(dateTitle(c)+'　／　会話'+TALKS_PER_DATE+'問・10日間',c.name+'さんとの予定')}
 ${guide('「'+venues[c.favorite][0]+'」がお好きだそうです。好意が4上がり、警戒が3下がりますよ。')}
 <div class="stack places">${venues.map(([n,,situation],i)=>btn('date/'+i,`<div class="grow"><b>${n}</b> ${i===c.favorite?badge('好み','rose'):''}<p>${situation}</p></div><span>${cash(cost(s,i))}</span> ${icon('next')}`,'sheet option',cost(s,i)>s.cash)).join('')}</div>
 <div class="backline">${btn('hub','← 予定に戻る','subtle')}</div></div>`
}
function dateTitle(c){
 return (steady(c)?'真剣交際 '+(c.exclusive+1):'仮交際 '+(c.dates+1))+'回目'
}
function dateIntro(){
 let c=current(s),d=s.date,u=hurdles[d.upset];
 return `<div class="slim">${title(dateTitle(c),venues[d.v][0])}
 <article class="sheet startdate">
 <div class="introprofile">${pic(c,'large',feel(c))}<div><div class="name">${c.name}さん <small>${c.age}歳</small></div><p class="blue">${styles[c.style][0]} ・ ${ntraits[c.trait][0]}</p><p>${ntraits[c.trait][1]}</p>
 ${d.fav?badge('好きな場所　好意＋4　警戒−3','rose'):''}</div></div>
 ${u?note(u[0]+'　'+(u[2]?'好意−'+u[2]+' ':'')+(u[3]?'信頼−'+u[3]+' ':'')+'警戒＋'+u[4],u[1],'warning'):note('気持ちが届く返事はひとつじゃない','しぐさをヒントに言葉を選んでみて。すれ違ったら、ひと言フォローできます。')}
 ${d.fresh>=0?`<div class="wish"><b>${memories[d.fresh][0]}の本音　／　相手メモに記録</b><p>「${visibleWish(c,d.fresh)}」</p></div>`:''}
 ${meters(c)}
 </article>
 ${action(key('talk','会話を始める '+icon('next')))}</div>`
}
function rankProgress(f){
 const level=tier(s),left=pointsToNext(s),up=level>f.ti;
 const label=level===MAX_TIER?'最高ランク S':RANK[level+1]+'まであと'+left+'pt';
 const change=f.points?signed(f.points)+'pt':'';
 return `<div class="rank-progress${up?' promoted':''}" role="status">
  <span>${level===f.ti?'ランク '+RANK[level]:RANK[f.ti]+' → '+RANK[level]+(up?' UP!':' DOWN')}</span>
  ${change?`<strong class="${f.points>0?'good':'bad'}">${change}</strong>`:''}
  <span class="rank-track" aria-hidden="true"><i style="width:${100*(1-left/TIER_STEP)}%"></i></span>
  <span>${label}</span>
 </div>`
}
function showExchange(){
 const c=current(s),d=s.date,t=d.cards[d.step],f=d.feedback;
 const line=(who,text)=>`<p><b>${who}</b>「${esc(text)}」</p>`;
 const partner=c.name+'さん',[apology,response]=followUp(t);
 dialog('今のやりとり',`<div class="exchange">
  ${line(partner,spoken(t.vals[0],c.g))}
  <p class="clue">${esc(t.cue)}</p>
  ${line('あなた',spoken(t.vals[f.a+1],s.player.g))}
  ${line(partner,spoken(f.reply,c.g))}
  ${f.repaired?line('あなた',apology)+line(partner,response):''}
  <p class="clue">${expressions[expressionFor(t,f,d.combo)][5]}</p>
  <div class="labels">${f.boons.map(b=>badge(b)).join('')}</div>
 </div>${action(key('close','デートに戻る'))}`)
}
function showReply(c,d,t,f){
 const [apology,reply]=followUp(t);
 const follow=f.poor&&!f.repaired?btn('repair','<b>ひと言フォローする</b><span>「'+apology+'」</span>'+icon('next'),'follow-up'):'';
 const line=spoken(t.vals[f.a+1],s.player.g),response=spoken(f.reply,c.g);
 return `<section class="sheet reply ${f.hit||f.repaired?'yes':f.poor?'oops':''}">
  <div class="myline">あなた　「${esc(f.repaired?apology:line)}」</div>
  <div class="reaction" aria-live="polite">
   <div class="row dist"><b>${f.repaired?'少しほっとしたみたい':f.result}</b>${btn('exchange','会話を見返す','link',false,'aria-haspopup="dialog"')}</div>
   <p class="speech">「${esc(f.repaired?reply:response)}」</p>
   ${f.thought&&!f.repaired?'<p class="inner-voice"><b>心の声</b>'+esc(f.thought)+'</p>':''}
   <p class="why">${f.repaired?'すれ違いに気づいて向き合えた。上のゲージには、フォロー後の変化も含まれています。':esc(f.why)}</p>
   ${f.boons.length&&!f.repaired?'<div class="labels">'+f.boons.map(b=>badge(b)).join('')+'</div>':''}
  </div>
  ${rankProgress(f)}
 </section>${follow}${action(key('next',d.step===d.cards.length-1?'デートを振り返る '+icon('next'):'次の話へ '+icon('next')))}`
}
function talk(){
 let c=current(s),d=s.date,t=d.cards[d.step],f=d.feedback,mem=t.kind==='memory';
 let mood=f?f.repaired?'happy':f.hit?'joy':f.poor?'sad':'shy':feel(c);
 const reaction=expressionFor(t,f,d.combo);
 const helpMsg=mem?'「'+visibleWish(c,d.fresh)+'」と話していましたね。':[
  '今は共感を。気持ちをゆっくり聞いてみて。',
  '次の行動を具体的に提案してみて。',
  '好意をまっすぐ言葉にしてみて。',
  t.flirt?'少し余韻を残して、誘いを待ってみて。':'今は急かさず、相手のペースで待ってみて。',
  '迷いも含めて、自分の本音を話してみて。'][t.aim];
 const special=t.kind==='critical'?badge('勝負の一言 加点×2','sun'):mem?badge('記憶の一言','aqua'):'';
 return `<div class="talk-wrap${f?' answered':''}">
 <div class="talk-head"><div>${dateTitle(c)} ${special||'<span>／ '+venues[d.v][0]+'</span>'}</div><div class="turns"><strong class="mono">${d.step+1}/${d.cards.length}</strong>${d.cards.map((_,i)=>`<i class="${d.hist[i]?d.hist[i].hit?'hit':d.hist[i].poor?'miss':'even':i===d.step?'now':''}"></i>`).join('')}</div></div>
 <div class="sheet arena">
 <div class="battleaside"><div class="portraitbox">${pic(c,'arena-pic '+(f&&!f.repaired?(f.hit?'bounce':f.poor?'shake':''):''),mood)}${expressionBubble(reaction)}<div class="nametag">${c.name} <small>${c.age}歳</small></div></div>
 <div class="grow"><div class="row dist">${btn('memo/'+c.id,styles[c.style][0]+'・'+ntraits[c.trait][0]+' ›','link')}${d.combo>1?badge(d.combo+' COMBO','sun'):''}</div>
 ${meters(c,f?f.delta:null)}</div></div>
 <div class="dialogue">${f?'':`<p class="speech">${esc(spoken(t.vals[0],c.g))}</p>`}<p class="clue">${f?expressions[reaction][5]:esc(t.cue)}</p></div>
 </div>
 ${f?showReply(c,d,t,f):
 `<div class="tactics">${d.hinted?`<p class="hint" role="status">${helpMsg}</p>`:'<span>どう返す？</span>'}<div class="row">${btn('memo/'+c.id,'相手メモ','tinybtn')}${d.hinted?'':btn('hint',icon('tip')+'仲人に相談 '+d.hints,'tinybtn gold',!d.hints)}</div></div>
 <div class="choices">${t.order.map((a,i)=>btn('say/'+a,`<span class="chip">${i+1}</span><span>${mem?'':'<small class="stance s'+a+'">'+['聞く','提案','好意','待つ','本音'][a]+'</small>'}${esc(spoken(t.vals[a+1],s.player.g))}</span>${icon('next')}`,'choice '+(d.hinted&&a===t.aim?'hinted':''))).join('')}</div>`}
 </div>`
}
function recap(){
 let c=current(s),d=s.date,fail=c.status==='lost',go=steady(c)?proposeReady(c):ready(c)&&s.day+40<=180;
 const canCommit=!fail&&!steady(c)&&go;
 const autoNext=steady(c)&&s.autoDates&&c.exclusive===2&&s.day+20<=180;
 const again=!fail&&!go&&!autoNext&&s.day+remaining(c)*10<=180;
 const forward=canCommit?key('commit/'+c.id,'真剣交際へ '+icon('next'),'pink'):
   again?key('againDate/'+c.id,'次のデートを計画 '+icon('next')):'';
 const next=autoNext?'おまかせで10日進む':steady(c)&&go?'プロポーズへ進む':forward?'予定に戻る':'次へ';
 const message=fail?c.lost:go?steady(c)?'お二人の結婚の意思が固まったようですね。次はプロポーズです。':c.name+'さんも真剣交際を希望しています。ほかの方との仮交際を終えて、一人と向き合うか考えてみましょう。':c.guard>=50?'少し警戒しているようです。警戒が78以上のままデートを終えると交際終了です。次は仲人への相談も使ってみて。':c.heart<c.trust?'信頼を築けています。気持ちを聞きたそうなときは、好意も言葉にしてみてください。':'返事に迷ったら、相手のしぐさに注目しましょう。二人の希望も相手メモで見返せます。';
 return `<div class="slim">${title(c.name+'さんと'+c.dates+'回目のデート',fail?'交際終了のお知らせ':d.hits===d.cards.length?'二人の息がぴったり！':'デートの振り返り')}
 <article class="sheet startdate">
 <div class="introprofile">${pic(c,'medium',fail?'sad':feel(c))}<div class="grow"><div class="row dist"><h3>会話成功　${d.hits} / ${d.cards.length}</h3><div class="row">${rank(d.before)} → ${rank(tier(s))}</div></div>
 ${meters(c,[c.heart-d.base[0],c.trust-d.base[1],c.guard-d.base[2]])}</div></div>
 ${!fail?'<div class="requirements"><b>'+(steady(c)?'婚約':'真剣交際')+'の条件</b>'+req(c)+'</div>':''}
 </article>${guide(message)}
 ${d.drop.length?note('ほかのご縁について',d.drop.join('さん、')+'さんとは40日間予定が合わず、交際終了となりました。','warning'):''}
 ${action(forward+key('after',next+' '+icon('next'),forward?'white':''))}</div>`
}
function replayFilmButton(){
 return '<div class="backline">'+btn('film',s.phase==='exclusive'?'告白を読み返す':'プロポーズを読み返す','subtle')+'</div>'
}
function steadyView(){
 let c=current(s);
 return `<div class="slim">${title('EXCLUSIVE　／　真剣交際',c.name+'さんと恋人になりました！')}
 ${couple(c)}${autoStory(c)||guide('ここからは二人だけの交際です。4回以上のデートで、お金・住まい・すれ違い・お祝いについて話してくださいね。')}
 <div class="sheet inlay">${req(c)}</div>${action(key('hub','二人の予定を決める '+icon('next')))}${replayFilmButton()}</div>`
}
function couple(c){
 return `<div class="couple">${pic(s.player,'large','happy')}${heart}${pic(c,'large','happy')}</div>`
}


function proposal(){
 const c=current(s),f=female(s);
 if(f)return `<div class="slim">${title('PROPOSAL　／　'+c.name+'さんから','プロポーズの返事は？')}
 ${couple(c)}
 <div class="sheet inlay center"><div class="kicker">${plans[c.wish][0]}</div><p class="speech">「初めて会ったとき、${c.hobby[0]}の話を聞いてくれたこと、今でも覚えています。これからも、隣にいてほしい。結婚してください」</p></div>
 ${action(key('yes','二人で結婚を決める '+icon('next'),'pink')+key('wait','もう一度話したい','white',s.day+10>180))}
 <div class="backline">${btn('split/'+c.id,'結婚を見送る','subtle')}</div></div>`
 const select=(arr,num,attr,label)=>`<div class="plan-group"><h3>${label}</h3>
 <div class="plans">${arr.map(([t,n],i)=>btn(attr+'/'+i,`<span>${t}</span><small>${n?cash(n):attr==='ring'?'当日 ¥0':'¥0'}</small>`,'plan '+(num===i?'picked':''),false,'aria-pressed="'+(num===i)+'"')).join('')}</div></div>`;
 return `<div class="narrow">${title('PROPOSAL　／　婚約','どんなプロポーズにする？')}
 ${guide(c.name+'さんの希望は「'+plans[c.wish][2]+'」。金額よりも、二人らしさを大切に。')}
 <div class="sheet planlist">
 <div class="plan-columns">${select(plans,s.plan,'plan','場所と演出')}${select(rings,s.ring,'ring','婚約指輪')}</div>
 <small>「一緒に選ぶ」の指輪代は後日のお支払いです。</small>
 <div class="row dist amount"><b>合計 ${cash(bill(s))}</b><b class="${s.cash<bill(s)?'bad':''}">${s.cash<bill(s)?'予算超過 '+cash(bill(s)-s.cash):'残り '+cash(s.cash-bill(s))}</b></div>
 ${s.review?note('希望と違う演出です。','好みに合わせるとボーナス。このままでも進めます。','warning'):''}</div>
 ${action(key('wait','交際に戻る','white')+key('yes',s.review?'このプランで決める':'プロポーズする '+icon('next'),'',s.cash<bill(s)))}</div>`
}
function engaged(){
 const c=current(s);
 return `<div class="slim">${title('HAPPY END　／　婚約','ご成婚おめでとうございます！')}
 ${couple(c)}
 <div class="sheet inlay center"><h2>${s.player.name} ＆ ${c.name}</h2><p>${s.proposalText}</p>
 <div class="wish"><b>数か月後</b><p>二人は婚姻届を提出。${c.promises>0?'初めてのお祝いには、二人で交わした約束を一つずつ思い出しました。':'新しい暮らしが始まりました。'}</p></div></div>
 ${action(key('result','婚活レポートと相談所の案内を見る '+icon('next')))}${replayFilmButton()}</div>`
}
function consultationTopic(){
 const st=s.stats;
 if(!st.turns)return '自分に合う人の探し方や、最初のお見合いで話すこと';
 if(st.repairs)return '会話ですれ違ったとき、どう気持ちを伝え直すか';
 if(st.attempts&&st.mem<st.attempts/2)return 'お互いの希望が違うときの話し合い方';
 return [
  '話を聞いた後、自然に次のデートへ誘う方法',
  '具体的な提案をする前に、相手の気持ちを確かめる方法',
  '好意を伝えるタイミングと、心地よい距離感',
  '相手のペースを尊重しながら、会いたい気持ちを伝える方法',
  '無理に合わせず、将来の希望を話し合える相手の探し方'
 ][st.types.indexOf(Math.max(...st.types))]
}
function contact(){
 const config=getLinks(),brand=config.name==='ホンキ婚';
 const link=(href,label,style)=>href&&/^https:\/\//i.test(href)?
  '<a class="'+style+'" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>':'';
 return `<aside class="contact" aria-label="結婚相談所のご案内">
  <div class="agency">${heart} 結婚相談所${config.name?'　'+esc(config.name):''}</div>
  <h3>${s.won?'次は、あなたの出会いへ。':'どう返せばよかったかな？'}</h3>
  <p>${brand?'ホンキ婚の無料オンライン相談では、最近の出会いや今の悩みを伺い、次のデートで試せることを一緒に考えます。':'実際の婚活で迷った場面を、仲人と一緒に振り返ってみませんか。'}</p>
  <div class="topic"><b>今回のプレイから、相談するなら</b><p>${consultationTopic()}</p>
  ${btn('copy','相談文をコピー','link')}</div>
  ${link(config.booking,brand?'無料相談の空き日時を見る':'相談の空き日時を見る','btn pink booking')}
  <div class="agency-links">${link(config.line,'LINEで質問する','line')}${link(config.site,brand?'ホンキ婚の公式サイト':'相談所の公式サイト','')}</div>
  <small>ゲームの結果は自動送信されません。</small>
 </aside>`
}
function trend(){
 // Older saves have only one snapshot per event.
 const data=s.tierHistory||[{day:1,tier:s.birth,title:'運命ガチャ'},...s.events];
 const bars=data.map(e=>`<span style="height:${20+11*e.tier}%" class="t${e.tier}" title="${e.day}日目　${esc(e.title)}　${RANK[e.tier]}">${RANK[e.tier]}</span>`).join('');
 return '<div class="trend"><div><b>活動中のティア推移</b><small>ガチャ → 現在</small></div><div class="bars">'+bars+'</div></div>'
}
function reflections(){
 const st=s.stats;
 let top=st.types.indexOf(Math.max(...st.types)),moment=s.won?s.best:s.misstep||s.best;
 let idea=!st.turns?'次は、少しでも気になる方に、もう一度会ってみるのも手です。':st.attempts&&st.mem<st.attempts/2?'相手の希望と何度か食い違いました。「相手メモ」を開いて、前に聞いた話をヒントにしてみましょう。':
 st.hits<st.turns*.5?'しぐさと返事がかみ合わない場面がありました。視線が合って照れたら好意を、言葉に詰まったら共感を試してみましょう。':
 !s.won?'相手の気持ちは読めています。次は予定を見直し、一緒にいたい人との時間を確保してみましょう。':
 ['感情を受け止める返事をよく選びました。次の約束も具体的に伝えると関係が深まります。','具体的に動く提案をよく選びました。相手が迷ったときは、気持ちを聞く時間も大切に。','好意を言葉にする選択が多め。相手のペースも確かめながら話せたことが実を結びました。','相手が自分のペースで考える時間を大切にしました。別れ際には「また会いたい」のひと言も忘れずに。','自分の迷いも希望も素直に話せましたね。これからも、お互いに本音を話せる時間を大切に。'][top];
 dialog('会話の振り返り',`<div class="feedback-report">
 ${st.autoDates?'<p class="fine">デート'+st.dates+'回のうち、おまかせは'+st.autoDates+'回。会話成功数は自分で答えた分です。</p>':''}
 ${moment?`<div class="wish"><b>${moment.day}日目 ・ ${moment.who}さんとの一言</b><p>「${moment.question}」</p><p>あなた「${moment.reply}」</p><small>${moment.why}</small></div>`:''}
 <h3>${st.turns?'よく選んだ会話は「'+labels[top]+'」':'次回へのヒント'}</h3><p>${idea}</p>

 ${trend()}</div>${action(key('close','レポートに戻る','compact'))}`)
}
function historyPage(index){
 const entries=s.events.slice(index*3,index*3+3);
 dialog('活動の記録',`${entries.map(e=>`<div class="entry"><b>${e.day}日目　${e.title}　${rank(e.tier)}</b><p>${e.body}</p></div>`).join('')}
 ${pager('history',index,Math.ceil(s.events.length/3))}${action(key('close','レポートに戻る','white compact'))}`)
}
function ending(){
 let st=s.stats,c=current(s);
 let titleText=s.won?(s.peak>=5&&s.low<=1&&s.photo>=4?'転落からの復活成婚！':s.birth===0&&tier(s)===6?'大逆転！ FからSで成婚':s.birth<3&&tier(s)>s.birth?'下克上、成婚達成！':'二人でつかんだ成婚'):s.peak>=5&&tier(s)<=2?'波乱！ '+RANK[s.peak]+'から'+RANK[tier(s)]+'に転落':'今回の活動を終えました';
 const metrics=[['お見合い',st.met+'人'],['仮交際',st.dated+'人'],['デート',st.dates+'回'],['会話成功',st.hits+' / '+st.turns],['最大連続',st.combo+'回'],['支出',cash(s.spent)]];
 return `<div class="narrow">${title('RESULT　／　活動 '+s.day+'日目',titleText,s.won?c.name+'さんと婚約。'+(s.birth===0?'最低ティアからの逆転を達成！':'二人の新しい暮らしが始まります。'):s.reason)}
 <div class="sheet report">
 <div class="evolution">${[['運命ガチャ',s.birth],['入会写真',s.photo],['最高',s.peak],['最終',tier(s)]].map(([t,v])=>`<div>${rank(v,'lg')}<span>${t}</span></div>`).join('<span class="arrow">→</span>')}</div>
 <div class="metrics">${metrics.map(([a,b])=>'<div><small>'+a+'</small><b>'+b+'</b></div>').join('')}</div>
 <div class="report-links">${btn('reflection','会話とランクの振り返り','link')}${btn('history/0','活動の記録 '+s.events.length+'件','link',!s.events.length)}</div>
 </div>
 ${action(key('replay','同じ人生でもう一度','compact')+key('opposite','異性で遊ぶ','cyan compact')+key('home','タイトルへ','white compact'))}
 ${contact()}
 <p class="caption">ゲーム内での行動に対する振り返りです。実際の成婚可能性を示すものではありません。</p></div>`
}
function reportText(){
 return 'はじめまして。「婚活リバーサル！」をプレイしました。'+consultationTopic()+'について、自分の場合はどうすればいいか相談したいです。'
}


const storageKey='konkatsu-reversal:1';
function read(key){try{return JSON.parse(localStorage.getItem(storageKey+key))}catch{return null}}
function storeLocal(k,v){try{localStorage.setItem(storageKey+k,JSON.stringify(v));return true}catch{return false}}
function loadGame(){
 const v=read('run');return v?.v===1&&v.phase&&v.player&&v.phase!=='end'?syncProfiles(v):null
}
function getLinks(){return read('links')||LINKS}
let toastTimer=null,nsave=true;
function toast(txt){
 clearTimeout(toastTimer);$('toast').textContent=txt;$('toast').className='visible';
 toastTimer=setTimeout(()=>{$('toast').className=''},2300)
}
function dialog(t,body){
 const d=$('dialog');
 d.innerHTML=`<div class="modalhead"><h2 id="dialogtitle">${t}</h2>${btn('close',icon('close'),'mini',false,'aria-label="閉じる"')}</div><div class="modalbody">${body}</div>`;
 if(!d.open)d.showModal();d.scrollTop=0
}
function confirmBox(t,desc,yes,a){
 dialog(t,'<p>'+desc+'</p>'+action(key('close','やめる','white')+key(a,yes)))
}
function castBook(g='m',index=0){
 const list=pools[g].slice().sort((x,y)=>assessments[y].total-assessments[x].total||castIds[x].localeCompare(castIds[y]));
 const cast=list[index],p=profileFor(cast);
 const choose=(key,label)=>btn('book/'+key+'0',label,'',false,'aria-pressed="'+(g===key)+'"');
 dialog('婚活ランキング',`<div class="castbook">
  <div class="switcher">${choose('m','男性')}${choose('f','女性')}</div>
  <article>
   <select id="cast-jump" aria-label="表示する人物">${list.map((i,k)=>`<option value="${g}${k}" ${i===cast?'selected':''}>${assessments[i].position}位　${castNames[i]}　${profileFor(i).age}歳</option>`).join('')}</select>
   <div class="castdemo">${face({cast},'neutral','before')}${face({cast},'happy','studio')}</div>
   <div class="bio">${p.job}　${p.height}cm　年収${p.salary}万円</div>
   ${ratingPanel(cast)}
   <div class="cast-hobby">${p.hobby[0]}　${p.hobby[1]}</div>
  </article>
  ${pager('book'+g,index,list.length)}
 </div>`);
 $('cast-jump').onchange=e=>route('book/'+e.target.value)
}
function showHelp(page=-1){
 const sample=(g,seed)=>key('sample/'+g+seed,(g==='f'?'女性・':'男性・')+sampleGame(seed,g).player.name,'compact '+(g==='f'?'pink':'cyan'));
 const startFunds=g=>{const {player:p,fund}=sampleGame(7349,g);return p.name+'　年収'+p.salary+'万円・資金'+fund/10000+'万円'};
 const chapters=[
  ['ガチャとランク',`${guide('担当プランナーのこはるです。お見合いの日程を調整したり、デート中に「仲人に相談」でお返事のヒントをお伝えしたりします。')}<p>性別を選び、運命ガチャで主人公を決定。演出はスキップできます。相談所で身だしなみを整えて撮影すると、S未満なら通常10％、写真映えの特性があれば20％の確率で1ティア上がります。Fは最低、Sは最高。入会後の会話で何度でも変わります。</p>
 <p>初期ランクは「プロフィール」と「会った印象」が各50点。合計${rankFloors[MAX_TIER]}点からSです。年齢・身長・年収・写真はお見合いのきっかけに、清潔感・対話力・生活力は仮交際の返事に影響します。</p>
 <p>男性の清潔感は22点満点。写真撮影のあとに「身だしなみを整える」と、初期順位はそのままで、以降のお見合いで好印象を持たれやすくなります。すでに満点の人は準備万端です。</p>
    <p class="fine">${RANK.map((r,i)=>r+' '+rankDescriptions[i]).reverse().join(' ／ ')}</p>`],
  ['お見合い',`<p>撮影後と、交際を終えて次のお相手を探すときに、紹介の条件を選べます。「同年代を優先」は年齢差5歳以内の方が中心です。「年齢を問わない」は全世代が対象です。</p>
 <p>お誘いと紹介から、女性は1〜3人、男性は3人を選びます。写真の虫眼鏡から総合評価の内訳も確認できます。「お誘い」の方を選ぶとお見合いが成立します。3人を選ぶと仲人がサポートし、少なくとも1人から交際希望が届きます。</p>`],
  ['交際の流れ',relationshipSteps()],
  ['デートと会話',`<p>デートは1回10日で${TALKS_PER_DATE}問。セリフとしぐさを見て、聞く・提案・好意・待つ・本音の5つから選びます。気持ちが通じる返事は2つ。急いで答えを出さずに待つことや、迷いを素直に話すことも大切です。</p>
 <p>12ptで1ランク上がります。F〜Dでは気持ちが通じると＋6ptか＋4pt、すれ違うと−2pt。C〜Sでは＋4ptか＋3pt、すれ違うと−3pt。少し心を開いてくれたら＋2pt。連続成功は2問目からさらに＋1pt。</p>
 <p>2回目以降の「勝負の一言」は加点が2倍です。「記憶の一言」では相手メモを参考に。迷ったら、相手にもう一度確認しても大丈夫。すれ違ったら、その場でひと言フォローして信頼を取り戻せます。</p>
 ${s?.date?.cards.length===4&&['intro','talk'].includes(s.phase)?'<p>保存していたデートは4問のまま、以前の配点で続けられます。次のデートから3問になります。</p>':''}
 <p>迷ったら「仲人に相談」で正解のヒント。「相手メモ」で聞いた本音を確認。警戒が78以上のままデートが終わると交際終了。40日間会えない相手ともお別れです。</p>`],
  ['告白から婚約まで',relationshipRules()],
  ['日数・費用・保存',`<p>お見合いはまとめて7日。男性は1件1,800円を負担。30日ごとに年収に応じた活動費が入り、月会費1万円を支払います。出会いをやり直すには最短77日必要です。</p>
 <h3>プレイデータ</h3><p>このブラウザに自動保存します。端末の設定やプライベートモードでは保存できない場合があります。再挑戦では人物や好みを再現。選択によって未来は変わります。</p>
 <p class="fine">登場人物・日数・費用・ティアはゲーム上の架空の設定です。人物の価値や現実の成婚率を表しません。</p>`],
  ...(!s?[
   ['新しい8人で始める',`
 <p>選んだ主人公で、撮影からお見合いまで体験できます。そのまま婚約まで遊べます。</p>
 ${[['m',109,36,10,30],['f',10,36,30,175]].map(([g,...seeds])=>`<div class="new-cast">${seeds.map(seed=>sample(g,seed)).join('')}</div>`).join('')}`],
   ['年収1,000万円を超える二人を比べる',`
 <p>お誘いの多い冬真と、会うと好印象の岳人。身だしなみや会話で、次のデートにつながるか試してみましょう。</p>
 <div class="row">${sample('m',136)}${sample('m',109)}</div>`],
   ['同じ条件で逆転・転落に挑戦',`<p>主人公と出会いを固定した再現用のガチャです。攻略メモと同じ相手に会うには、撮影後の「年齢を問わない」をそのままにしてください。</p>
<div class="scenario"><b>Fランクからの逆転</b><p>初期 F → 撮影後 F<br>${startFunds('f')}<br>${startFunds('m')}</p>
<div class="row">${sample('f',7349)}${sample('m',7349)}</div></div>
<div class="scenario"><b>最高ティアを守れる？</b><p>初期 S → 撮影後 S　／　すれ違いが続くと転落も</p>
<div class="row">${sample('f',4)}${sample('m',4)}</div></div>`]
  ]:[])
 ];
 const entry=([name],i)=>btn('chapter/'+i,name+icon('next'),'chapter');
 const menu=`<h3>180日以内に、二人で婚約しよう</h3>
  <div class="contents">${chapters.map(entry).join('')}
   ${btn('ranking','72人の婚活ランキング'+icon('next'),'chapter')}
  </div>
  ${!s?btn('settings',icon('settings')+' 相談所の案内先を設定する','link'):''}`;
 const chapter=chapters[page];
 dialog(chapter?chapter[0]:'遊び方',`<div class="help">${chapter?
   chapter[1]+action(key('help','遊び方の目次へ','white compact')):menu}</div>`)
}
function relationshipRules(){
 return '<p>同じ方と最短3回のデートで、好意・信頼・警戒の条件を満たすと、その場で「真剣交際へ」を選べます。婚約にはさらに4回以上のデートが必要です。</p><p>真剣交際を始めるときに「おまかせ」を選ぶと、1回目と3回目は各10日が自動で進みます。二人の本音は相手メモに残ります。最短15問で婚約、すべて自分で進めると最短21問です。</p>'
}
function confirmExclusive(c){
 if(!c||c.status!=='dating'||!ready(c)||s.day+40>180)return;
 dialog(c.name+'さんと真剣交際へ',`<p>真剣交際に進むと、二人は恋人になります。ほかの方との仮交際はすべて終了します。</p>
  <label class="auto-option"><input type="checkbox" id="autoDates" checked>
   <span><b>1回目と3回目はこはるにおまかせ</b><br>真剣交際のデートが2回、それぞれ10日ずつ自動で進みます。デート代は0円です。<br><small>チェックを外すと、毎回自分で予定を決められます。</small></span>
  </label>${action(key('close','もう少し考える','white')+key('exclusive/'+c.id,'一人に決める','pink'))}`)
}
function settings(){
 let c=getLinks();
 dialog('結果画面の案内先',`<p>空欄のボタンは表示しません。設定はこのブラウザに保存されます。配布用には「設定入りHTMLを保存」を使えます。</p>
 <div class="settings">${[['name','相談所名'],['line','公式LINEのURL'],['site','公式サイトのURL'],['booking','相談予約のURL']].map(([i,k])=>`<label>${k}<input type="${i==='name'?'text':'url'}" id="link-${i}" maxlength="${i==='name'?45:500}" autocomplete="off" placeholder="${i==='name'?'未設定':'https://'}" value="${esc(c[i]||'')}"></label>`).join('')}</div><div class="bad" id="error" role="alert"></div>
 ${action(key('links','設定を保存')+key('download','設定入りHTMLを保存','cyan'))}`)
}
function saveLinks(exportGame){
 const conf={};
 for(let i of ['name','line','site','booking']){
  let v=$('link-'+i).value.trim();
  if(v&&i!=='name'){
   try{let u=new URL(v);if(u.protocol!=='https:'||u.username||u.password)throw Error();v=u.href}
   catch{$('error').textContent='https:// から始まる有効なURLを入力してください。';return}
  }
  conf[i]=v
 }
 let savedOk=storeLocal('links',conf);
 if(!savedOk)Object.assign(LINKS,conf);
 if(exportGame){
   let doc=document.documentElement.cloneNode(true);
   for(let id of ['stage','dialog','toast','head']){const el=doc.querySelector('#'+id);el.innerHTML='';el.removeAttribute('open');el.removeAttribute('class')}
   let tag=doc.querySelector('script');
   tag.textContent=tag.textContent.replace(/^const LINKS = .*;$/m,()=>'const LINKS = '+JSON.stringify(conf).replaceAll('<','\\u003c').replaceAll('>','\\u003e')+';');
   const file=URL.createObjectURL(new Blob(['<!doctype html>\n'+doc.outerHTML],{type:'text/html;charset=utf-8'}));
   let link=document.createElement('a');link.href=file;link.download='konkatsu-reversal-configured.html';link.click();setTimeout(()=>URL.revokeObjectURL(file),4000)
 }
 $('dialog').close();toast(exportGame?'設定入りHTMLを作成しました':savedOk?'設定を保存しました':'このタブでのみ有効です')
}
function switcher(choices,selected){
 return `<div class="switcher">${choices.map(([a,label],i)=>btn(a,label,'',false,'aria-pressed="'+(i===selected)+'"')).join('')}</div>`
}
function self(detail=false){
 const p=s.player;
 const details=`${aboutMe(p)}${traits(p)}
 <div class="wish">${tier(s)===MAX_TIER?'最高のSティアです。':'次のティアまであと'+pointsToNext(s)+'ポイント。'}<br>初期資金 ${cash(s.fund)}　累計支出 ${cash(s.spent)}</div>
 <p>毎月の活動費 ${cash(Math.round(p.salary/20)*1000)}　月会費 ¥10,000</p>
 <p>活動 ${s.day}日目　／　デート ${s.stats.dates}回</p>`;
 dialog('あなたのプロフィール',`${switcher([['self','総合評価'],['self/detail','特性と活動記録']],Number(detail))}
 <div class="introprofile">${pic(p,'large')}<div>${brief(p)}<div class="row">初期 ${rank(s.birth)} → 現在 ${rank(tier(s))}</div></div></div>
 ${detail?details:ratingPanel(p.cast,s.birth)+(s.prepared?groomingPrep():'')}
 ${action(key('close','戻る','compact'))}`)
}
function closeUp(c,rating=false){
 const canPick=!s.selected.includes(c.id);
 const bio=`<div class="closeup">
 ${pic(c,'full-art')}<div>${brief(c)}</div>
 <div>${badge(styles[c.style][0],'aqua')} ${badge(c.hobby[0],'rose')}</div><p>「${c.hobby[1]}」</p></div>`;
 dialog(c.name+'さんのプロフィール',`${switcher([['zoom/'+c.id,'写真・自己紹介'],['rating/'+c.id,'総合評価']],Number(rating))}
 ${rating?ratingPanel(c.cast,c.rank):bio}
 ${action(key('close','一覧に戻る','white compact')+key('pick/'+c.id,canPick?(s.selected.length===3?'3人選択中':'この人を選ぶ'):'選択を外す','compact',canPick&&s.selected.length===3))}`)
}
function memo(c,showClues=c.clues.length>0){
 const clues=`<div class="wish"><b>これまでに聞いた本音</b><p>好きなデート　${venues[c.favorite][0]}</p>
 ${c.clues.map(i=>`<p>${memories[i][0]}　「${visibleWish(c,i)}」</p>`).join('')}</div>`;
 const personality=`${meters(c)}
 ${note(styles[c.style][0],styles[c.style][2])}${note(ntraits[c.trait][0],ntraits[c.trait][1],'normal')}${req(c)}`;
 dialog(c.name+'さんのメモ',`${switcher([['traits/'+c.id,'性格・交際状況'],['clues/'+c.id,'好みと本音']],Number(showClues))}
 <div class="introprofile">${pic(c,'large')}<div>${brief(c)}<p>${c.hobby[1]}</p></div></div>
 ${showClues?clues:personality}${action(key('close','戻る','compact'))}`)
}


const views={drawn,profile,board:listBoard,meet:meets,letter,hub:hubView,place:places,intro:dateIntro,talk,recap,exclusive:steadyView,propose:proposal,engaged,end:ending};
function saveRun(game){
 saved=game;
 if(!storeLocal('run',saved)&&nsave){toast('保存できない環境です。このタブで続けてください。');nsave=false}
}
function render(stay=false){
 let y=window.scrollY;
 document.body.className=s.phase;
 if($('dialog').open)$('dialog').close();
 saveRun(s.phase==='end'?null:s);
 head();
 $('stage').innerHTML=`<div class="shell">${['drawn','profile','end','engaged'].includes(s.phase)?'':toolbar()}${views[s.phase]()}</div>${s.phase==='drawn'?drawBackdrop():''}`;
 if(!stay)window.scrollTo(0,0);else window.scrollTo(0,y)
}
function start(g,mode=challenge){
 if($('dialog').open)$('dialog').close();
 s=null;document.body.className='lottery';head();
 const balls=['#ff759a','#6edcec','#ffc848','#b596ff','#ff759a','#66cabe','#ffbf64','#f594bb','#a192ef','#68c7ff','#ff7965','#ffca54'];
 const toy='<div class="toy" aria-hidden="true"><div class="globe">'+balls.map((c,i)=>'<i style="--c:'+c+';left:'+[4,29,55,74,1,22,49,70,13,38,62,33][i]+'%;bottom:'+[1,-4,0,4,23,19,22,29,44,41,51,65][i]+'%;--r:'+(i*73)+'deg"></i>').join('')+'</div><div class="console"><b>♥</b><i></i></div></div>';
 $('stage').innerHTML='<div class="slim">'+title('01　／　'+(g==='f'?'女性':'男性')+(mode?'・下克上モード':''),'運命ガチャ','どんな自分で、180日を過ごす？')+'<section class="drawbox">'+toy+'<div class="unknown">'+['年齢','年収','身長','職業'].map(t=>'<span>'+t+'<strong>？</strong></span>').join('')+'</div>'+key('draw/'+g,'運命ガチャを引く','pink drawcta')+btn('home','性別を選び直す','backchoice')+'</section></div>';
 window.scrollTo(0,0)
}

function welcome(){
 const name=esc(s.player.name);
 dialog('結婚相談所へようこそ', `
 <section class="koharu">
  <div class="kh-scene"><div class="kh-name"><small>担当プランナー（仲人）</small><h3>こはる</h3></div></div>
  <p>${name}さん、はじめまして！<br>今日から180日間、婚活をお手伝いするこはるです。</p>
  <p>お見合いの日程調整は私にお任せください。デート中に返事に迷ったら、<b>「仲人に相談」</b>を押してくださいね。一緒に考えましょう。</p>
  <p>まずは、お相手に見てもらうプロフィール写真を撮りましょう。髪と服を整えたら、肩の力を抜いて……いつもの笑顔で！</p>
  ${key('shoot','よろしくお願いします！ 写真を撮る','pink kh-go')}
 </section>`)
}
async function copyResults(){
 let txt=reportText();
 try{await navigator.clipboard.writeText(txt);toast('相談文をコピーしました。')}
 catch{dialog('相談用の記録','<textarea readonly class="copytext">'+esc(txt)+'</textarea>'+action(key('close','閉じる')));$('dialog').querySelector('textarea').select()}
}
function route(raw){
 const [a,x]=raw.split('/'),n=+x;
 let stay=false;
 if($('cinema')?.open){
  if(a==='skipFilm')finishCinema();
  if(a==='viewArt')toggleIllustration();
  if(a==='nextFilm')turnCinema(1);
  if(a==='prevFilm')turnCinema(-1);
  return
 }
 if(a==='film'){playCinema(true);return}
 if(drawing&&a!=='sound'&&a!=='reveal')return;
 if(!['say','sound','new','start','yes','exclusive','draw','reveal','fixed','sample','opposite','replay','home','welcome','shoot','reply'].includes(a))sound('tick');
 switch(a){
  case 'sound':audioEnabled=!audioEnabled;storeLocal('sound',audioEnabled);if(audioEnabled)sound('high');else stopSounds();head();return;
  case 'challenge':challenge=!challenge;home();return;
  case 'help':showHelp();return;
  case 'chapter':showHelp(n);return;
  case 'ranking':castBook();return;
  case 'book':castBook(x[0],+x.slice(1));return;
  case 'bookm':case 'bookf':castBook(a.slice(-1),n);return;
  case 'stages':dialog('お見合いから婚約まで',relationshipSteps()+action(key('chapter/4','告白と婚約の条件へ','compact')+key('close','予定に戻る','white compact')));return;
  case 'close':$('dialog').close();return;
  case 'settings':settings();return;
  case 'links':case 'download':saveLinks(a==='download');return;
  case 'self':self(x==='detail');return;
  case 'home':stopSounds();home();return;
  case 'sample':if(saved)return confirmBox('同じ条件で挑戦しますか？','進行中のデータは上書きされます。','挑戦する','fixed/'+x);
  case 'fixed':{
    start(x[0],false);
    const game=sampleGame(+x.slice(1),x[0]);
    playDraw(game);return
  }
  case 'new':if(saved){sound('tick');return confirmBox('新しい人生を始めますか？','進行中のデータは新しいプレイで上書きされます。','始める','start/'+x)}
  case 'start':sound('start');start(x);return;
  case 'resume':s=saved;break;
  case 'replay':case 'opposite':{
    const game=replayGame(s,a==='opposite');
    start(game.player.g,game.challenge);playDraw(game);return
  }
  case 'draw':
    if(document.body.className==='lottery')playDraw(initGame(crypto.getRandomValues(new Uint32Array(1))[0],x,challenge));
    return;
  case 'reveal':finishDraw(true);return;
  case 'welcome':if(s?.phase==='drawn'){stopSounds();sound('tick');welcome()}return;
  case 'shoot':if(s?.phase!=='drawn')return;stopSounds();shoot(s);sound(s.photo>s.birth?'photoUp':'photo');break;
  case 'age':case 'find':case 'prepare':
    if(s.phase!=='profile'&&!(s.phase==='hub'&&!active(s).length))return;
    if(a==='find'){board(s);break}
    if(a==='prepare'){
     if(s.prepared||preparedRating(s)===assessments[s.player.cast])return;
     s.prepared=true;stay=true;break
    }
    if(!['near','all'].includes(x))return;
    s.ageMode=x;render(true);
    $('stage').querySelector('.age-pref [aria-pressed="true"]').focus({preventScroll:true});return;
  case 'browse':
    if(s.phase!=='board'||!Number.isInteger(n)||n<0||n*INTRO_PAGE_SIZE>=s.people.length)return;
    s.boardPage=n;break;
  case 'person':
    if(s.phase!=='hub'||!active(s).some(c=>c.id===n))return;
    s.scheduleId=n;break;
  case 'exchange':if(s?.phase==='talk'&&s.date.feedback)showExchange();return;
  case 'pick':case 'want':{
   let list=a==='pick'?s.selected:s.want;
   if(list.includes(n))list.splice(list.indexOf(n),1);
   else if(list.length<3)list.push(n);else return toast('一度に選べるのは3人までです。');
   stay=true;break
  }
  case 'meet':meetings(s);break;
  case 'reply':
    if(!s.want.length){sound('tick');return confirmBox('全員を見送りますか？','お断りの返事を仲人からお伝えします。','見送る','skip')}
    sendReplies(s);sound(s.meet.some(id=>byId(s,id).status==='dating')?'match':'tick');break;
  case 'skip':sendReplies(s);break;
  case 'hub':hub(s);break;
  case 'fresh':return confirmBox('お相手を探し直す',s.day+77>180?'残り日数が足りないため、現在の交際を終えると活動終了になります。':'現在の仮交際はすべて終わります。','交際を終える','again');
  case 'again':active(s).forEach(c=>split(s,c,'新しいご縁を探すことに。'));hub(s);break;
  case 'zoom':case 'rating':return closeUp(byId(s,n),a==='rating');
  case 'traits':case 'clues':return memo(byId(s,n),a==='clues');
  case 'memo':memo(byId(s,n));return;
  case 'split':return confirmBox(byId(s,n).name+'さんとの交際を終了？','仲人がお断りを伝えます。'+(s.day+77>180&&active(s).length===1?'ほかのご縁を探す日数が足りず、今回の活動は終わります。':'この相手との交際には戻れません。'),'終了する','part/'+n);
  case 'part':split(s,byId(s,n),'自分の意思で交際を終了しました。');hub(s,'お相手に交際終了のご意向をお伝えしました。');break;
  case 'place':s.phase='place';s.focus=n;break;
  case 'date':beginDate(s,s.focus,n);break;
  case 'talk':s.phase='talk';break;
  case 'hint':askHint(s);stay=true;break;
  case 'say':{
    if(s.phase!=='talk'||s.date.feedback)return;
    answer(s,n);
    const f=s.date.feedback;
    if(!f)return;
    sound(tier(s)>f.ti?'rankUp':f.hit?'high':f.poor?'low':'tick',s.date.combo);break
  }
  case 'repair':if(!repair(s))return;break;
  case 'next':proceed(s);break;
  case 'after':afterDate(s);break;
  case 'againDate':
    if(s.phase!=='recap'||s.focus!==n||!active(s).includes(current(s)))return;
    afterDate(s);if(s.phase==='hub')s.phase='place';break;
  case 'commit':return confirmExclusive(byId(s,n));
  case 'exclusive':
    if(!$('dialog').open||!['recap','hub'].includes(s.phase))return;
    exclusive(s,n,!!$('autoDates')?.checked);break;
  case 'proposal':prepare(s,n);break;
  case 'ring':case 'plan':s[a]=n;s.review=false;stay=true;break;
  case 'wait':hub(s);break;
  case 'yes':if(s.phase!=='propose')return;commit(s);if(s.phase!=='engaged')sound('tick');break;
  case 'result':finish(s,true,'婚約');break;
  case 'reflection':if(s?.phase==='end')reflections();return;
  case 'history':if(s?.phase==='end')historyPage(n);return;
  case 'copy':copyResults();return;
  default:return
 }
 render(stay);
 if((a==='exclusive'&&s.phase==='exclusive')||(a==='yes'&&s.phase==='engaged'))playCinema()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-a]');
 if(!b||b.disabled||!document.contains(b))return;
 route(b.dataset.a)
});
document.addEventListener('keydown',e=>{
 if(drawing&&e.key==='Escape'){e.preventDefault();finishDraw(true);return}
 if($('dialog').open||e.metaKey||e.ctrlKey||e.altKey||s?.phase!=='talk'||e.repeat)return;
 if(!s.date.feedback&&/^[1-5]$/.test(e.key)&&+e.key<=s.date.cards[s.date.step].order.length){e.preventDefault();route('say/'+s.date.cards[s.date.step].order[+e.key-1])}
 else if(s.date.feedback&&e.key==='Enter'){e.preventDefault();route('next')}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSounds()});
audioEnabled=read('sound')!==false;saved=loadGame();home();
