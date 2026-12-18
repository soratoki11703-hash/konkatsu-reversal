// All pose combinations, both proposal branches, and the actual page controls.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const source=['data','engine','art','illustration','cinema'].map(n=>read('src/'+n+'.js')).join('\n');
const nodes={},cues=[];
let reduced=false;
function node(){
 return {style:{setProperty(){}},dataset:{},classList:{toggle(){},remove(){}},setAttribute(){},
  replaceChildren(...args){this.children=args},focus(){game.document.activeElement=this},
  getContext(){return paint}}
}
const paint={
 drawImage(image,...args){assert.ok(image&&args.every(Number.isFinite))},save(){},restore(){},fillRect(){},
 createRadialGradient(){return {addColorStop(){}}},createLinearGradient(){return {addColorStop(){}}}
};
const film={...node(),open:false,showModal(){this.open=true},close(){this.open=false},
 querySelector(key){return nodes[key]??=node()}};
const built=read('index.html');
const match=built.match(/^const illustrations=(\{.*\});$/m);
assert.ok(match,'Build the standalone game before running tests');
const illustrations=JSON.parse(match[1]);
for(const [key,img] of Object.entries(illustrations)){
 const bytes=Buffer.from(img.split(',')[1],'base64');
 assert.equal(bytes.toString('ascii',8,12),'WEBP',key);
 assert.equal(bytes.readUInt32LE(4)+8,bytes.length,key);
 if(/^[MF]\d\d-/.test(key)){
  // The pose must composite over every background. Check the WebP alpha flag.
  const type=bytes.toString('ascii',12,16);
  assert.ok((type==='VP8X'&&bytes[20]&16)||(type==='VP8L'&&bytes[24]&16),'Opaque pose: '+key)
 }
}
const game={
 document:{getElementById:id=>id==='cinema'?film:null,createElement:node},
 window:{matchMedia:()=>({matches:reduced})},esc:String,illustrations,
 Image:class{
  constructor(){this.width=this.naturalWidth=350;this.height=this.naturalHeight=500}
  set src(v){assert.ok(v);queueMicrotask(()=>this.onload())}
 },
 scoreCinema:night=>cues.push(night),sound:id=>cues.push(id),stopSounds(){}
};
const {castIds,castNames,sceneKeys,illustratedStory,playCinema,turnCinema,toggleIllustration,finishCinema}=
 vm.runInNewContext('"use strict";\n'+source+'\n({castIds,castNames,sceneKeys,illustratedStory,playCinema,turnCinema,toggleIllustration,finishCinema})',game);
const people=Array.from(castIds,(id,cast)=>({cast,name:castNames[cast],g:id[0].toLowerCase(),id:cast}));
const men=people.filter(p=>p.g==='m'),women=people.filter(p=>p.g==='f');
const run=(player,other)=>({phase:'exclusive',day:48,autoStory:{from:38},player,people:[other],focus:other.id,seed:7349});
const dedicated={
 'M21/F21/confession':'sunset','M21/F21/proposal/ring':'night',
 'M22/F10/confession':'hiroshi-sunset','M22/F10/proposal/ring':'hiroshi-night',
 'M22/F22/confession':'midori-sunset','M22/F22/return/letter':'midori-letter'
};
const pairs=men.length*women.length,poseCount=men.length*3+women.length*2;
assert.ok(pairs>0);
// Catch stale standalone galleries, including reordered characters or missing poses.
const gallery=read('couple-gallery.html');
assert.ok(gallery.includes('const castIds='+JSON.stringify(castIds)+';'));
assert.ok(gallery.includes('const castNames='+JSON.stringify(castNames)+';'));
assert.ok(gallery.includes(read('src/illustration.js').trimEnd()));
const galleryImages=JSON.parse(gallery.match(/^const illustrations=(\{.*\});$/m)[1]);
assert.deepEqual(Object.keys(galleryImages).sort(),Object.keys(illustrations).sort());
for(const key of Object.keys(illustrations)){
 assert.ok(galleryImages[key]===illustrations[key],'Gallery mismatch: '+key)
}
const used=new Set();
for(const man of men)for(const woman of women){
 const m=castIds[man.cast],f=castIds[woman.cast];
 for(const place of ['confession','return','chapel','proposal'])for(const ring of [true,false]){
  const giving=place==='confession'?'':ring?'/ring':'/letter';
  const hero=dedicated[m+'/'+f+'/'+place+giving];
  const keys=sceneKeys(man,woman,place,ring);
  const expected=hero?[hero]:!giving?[place,m+'-confession',f+'-confession']:
   [place,m+(ring?'-proposal':'-letter'),f+'-proposal','bloom'];
  assert.deepEqual(Array.from(keys),expected);
  for(const k of keys){assert.ok(illustrations[k],k);used.add(k)}
 }
}
assert.equal([...used].filter(key=>/^[MF]\d\d-/.test(key)).length,poseCount);
const flushed=()=>new Promise(resolve=>setImmediate(resolve));
(async()=>{
 for(const player of people){
  const other=player.g==='f'?men[0]:women[0];
  game.s=run(player,other);
  const before=structuredClone(game.s);
  playCinema();
  assert.ok(film.open);assert.match(film.innerHTML,/38日目/);
  await flushed();
  const picture=nodes['.film-picture'],page=nodes['.film-page'];
  const pair=picture.dataset.illustration;
  assert.equal(picture.children[1].className,'film-still');
  const [him,her]=player.g==='m'?[player,other]:[other,player];
  assert.ok(nodes['.film-words'].innerHTML.includes(him.name));
  turnCinema(-1);toggleIllustration();page.onclick();
  assert.equal(nodes['.film-view'].textContent,'絵だけ見る');
  assert.ok(nodes['.film-index'].textContent.startsWith('01'));
  page.onclick();
  assert.ok(nodes['.film-words'].innerHTML.includes(her.name));
  film.onkeydown({key:'ArrowRight',preventDefault(){}});
  film.onkeydown({key:'ArrowLeft',preventDefault(){}});
  await flushed();assert.equal(picture.dataset.illustration,pair,'Late image overwrote earlier page');
  turnCinema(1);await flushed();assert.equal(picture.dataset.illustration,'hands');
  turnCinema(1);assert.ok(!film.open);assert.deepEqual(game.s,before)
 }
 for(let plan=0;plan<5;plan++)for(let ring=0;ring<5;ring++){
  game.s={...run(men[0],women[0]),day:78,phase:'engaged',plan,ring};
  const before=structuredClone(game.s),book=illustratedStory(game.s);
  playCinema();await flushed();
  assert.match(film.innerHTML,/78日目/);
  assert.equal(book.location,['return','proposal','proposal','chapel','proposal'][plan]);
  assert.ok(book.pages[0].keys.includes(ring?'M01-proposal':'M01-letter'));
  assert.equal(book.pages[2].keys[0],plan===1?'roses':plan===0||!ring?'letter':'ring');
  assert.equal(book.pages[2].lines.join('').includes('選びに行く'),!ring);
  film.oncancel({preventDefault(){}});
  assert.ok(!film.open);assert.deepEqual(game.s,before)
 }
 game.s=run({g:'m',name:'旧主人公',face:10},{id:1,g:'f',name:'旧相手',look:4});
 assert.deepEqual(Array.from(illustratedStory(game.s).pages[0].keys),['confession']);
 playCinema();finishCinema();
 reduced=true;playCinema();assert.ok(!film.open);
 playCinema(true);assert.ok(film.open);
 assert.deepEqual(cues.slice(-2),['match',false]);
 finishCinema();await flushed();
 console.log('OK — '+pairs.toLocaleString('ja-JP')+'組・'+poseCount+'ポーズ・専用画6枚、ギャラリー照合、全25通りの演出選択、旧セーブ、絵だけ表示、ページ送り、読み込み中の再操作')
})().catch(e=>{console.error(e);process.exitCode=1});
