// The pages use the same portraits as normal dates and never change a run.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const source=['data','engine','art','anime','cinema'].map(n=>read('src/'+n+'.js')).join('\n');
const nodes={},cues=[];
let reduced=false;
const film={
 open:false,showModal(){this.open=true},close(){this.open=false},
 querySelector(key){return nodes[key]??={focus(){game.document.activeElement=this}}},
 setAttribute(){},classList:{toggle(){}},replaceChildren(){this.innerHTML=''}
};
const game={
 document:{getElementById:id=>id==='cinema'?film:null},
 window:{matchMedia:()=>({matches:reduced})},esc:String,
 scoreCinema:night=>cues.push(night),sound:id=>cues.push(id),stopSounds(){}
};
const {castIds,castNames,face,illustratedStory,playCinema,turnCinema,finishCinema}=
 vm.runInNewContext('"use strict";\n'+source+'\n({castIds,castNames,face,illustratedStory,playCinema,turnCinema,finishCinema})',game);
const people=Array.from(castIds,(id,cast)=>({cast,name:castNames[cast],g:id[0].toLowerCase(),id:cast}));
const men=people.filter(p=>p.g==='m'),women=people.filter(p=>p.g==='f');
const run=(player,other)=>({phase:'exclusive',day:48,autoStory:{from:38},player,people:[other],focus:other.id,seed:7349});
const page=()=>nodes['.film-page'].innerHTML;
const built=read('index.html');
for(const id of castIds)assert.ok(built.includes('.studio-'+id+'{background-image:url(data:image/webp;base64,'));
for(const name of ['confession','proposal','return','chapel','hands','letter','roses','ring']){
 assert.ok(built.includes('.film-art-'+name+'{background-image:url(data:image/webp;base64,'));
}
assert.equal(men.length*women.length,1024);
for(const man of men)for(const woman of women){
 game.s=run(woman,man);
 const pages=illustratedStory(game.s).pages;
 assert.equal(pages[0].people[0],man);
 assert.equal(pages[1].people[0],woman);
 assert.equal(pages[2].people[0],man);
 assert.equal(pages[2].people[1],woman);
 assert.equal(pages[1].art,'hands');
}
for(const player of people){
 const other=player.g==='f'?men[0]:women[0];
 game.s=run(player,other);
 const before=structuredClone(game.s);
 playCinema();
 assert.ok(film.open);assert.match(film.innerHTML,/38日目/);
 const [him,her]=player.g==='m'?[player,other]:[other,player];
 const his=face(him,'happy','studio'),hers=face(her,'happy','studio');
 assert.ok(page().includes(his)&&!page().includes(hers));
 turnCinema(-1);
 nodes['.film-page'].onclick();
 assert.ok(page().includes(hers)&&!page().includes(his));
 film.onkeydown({key:'ArrowRight',preventDefault(){}});
 assert.ok(page().includes(his)&&page().includes(hers));
 film.onkeydown({key:'ArrowLeft',preventDefault(){}});
 assert.ok(page().includes(hers)&&!page().includes(his));
 turnCinema(1);turnCinema(1);
 assert.ok(!film.open);
 assert.deepEqual(game.s,before);
}
for(let plan=0;plan<5;plan++)for(let ring=0;ring<5;ring++){
 game.s={...run(men[0],women[0]),day:78,phase:'engaged',plan,ring};
 const before=structuredClone(game.s);
 playCinema();
 assert.match(film.innerHTML,/78日目/);
 assert.ok(page().includes('film-art-'+['return','proposal','proposal','chapel','proposal'][plan]));
 const pages=illustratedStory(game.s).pages;
 assert.equal(pages.some(p=>p.art==='ring'),ring>0);
 if(plan===1)assert.equal(pages[1].art,'roses');
 if(plan===0)assert.equal(pages[1].art,'letter');
 assert.equal(pages[2].lines.join('').includes('選びに行く'),!ring);
 film.oncancel({preventDefault(){}});
 assert.ok(!film.open);
 assert.deepEqual(game.s,before);
}
// Earlier versions use sprite sheets rather than a cast ID.
game.s=run({g:'m',name:'旧主人公',face:10},{id:1,g:'f',name:'旧相手',look:4});
playCinema();turnCinema(1);turnCinema(1);
assert.ok(page().includes(face(game.s.player,'happy','studio')));
assert.ok(page().includes(face(game.s.people[0],'happy','studio')));
finishCinema();
reduced=true;playCinema();assert.ok(!film.open);
playCinema(true);assert.ok(film.open);
assert.deepEqual(cues.slice(-2),['photo',false]);
finishCinema();
console.log('OK — 原画64人・1,024組、旧セーブ、挿絵8枚、全25プランと指輪の組み合わせ、前後移動・スキップ・読み返し');
