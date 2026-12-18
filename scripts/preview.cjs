// Keep the seven sample draws in sync with character, sound and game data.
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,'src',name),'utf8');
const slice=(a,b)=>{const ui=read('ui.js');const i=ui.indexOf(a),j=ui.indexOf(b,i+1);if(i<0||j<0)throw Error(a);return ui.slice(i,j)};
const seeds=[7,8,32,10,73,41,109];
const genders="fmmfffm";
const engine=read('data.js')+'\n'+read('engine.js');
const sample=new Function(engine+';return (seed,g)=>{const s=initGame(seed,g);return [castIds[s.player.cast],s.birth]}')();
const ids=seeds.map((seed,i)=>{
 const [id,level]=sample(seed,genders[i]);
 if(level!==i)throw Error('Wrong sample rank for '+id);
 return id
});
const gallery=String.raw`
let audioEnabled=true,s=null;
const seeds=${JSON.stringify(seeds)},genders=${JSON.stringify(genders)};
function saveRun(){}
function head(){
 $('head').innerHTML='<div class="brand">'+heart+'婚活リバーサル！</div><div class="hgroup">'+soundButton()+(s?btn('list','演出一覧','mini'):'')+'</div>'
}
function gallery(){
 stopSounds();start('f');
 document.querySelector('.page-title').outerHTML=title('GACHA COLLECTION','運命ガチャ演出集','ランクを選んで、7つの音を聴き比べよう。');
 const box=document.querySelector('.drawbox');
 box.querySelectorAll('.unknown,.drawcta,.backchoice').forEach(el=>el.remove());
 box.insertAdjacentHTML('beforeend','<div class="examples">'+RANK.map((r,i)=>btn('watch/'+i,rank(i,'lg'),'pick-level',false,'aria-label="'+r+'の演出を再生"')).join('')+'</div><p class="preview-intro">右上のスピーカーで音を切り替えられます。<br>ゲームのセーブデータには影響しません。</p>');
}
function render(){
 document.body.className='drawn';head();
 $('stage').innerHTML='<div class="shell">'+drawn()+'</div>'+drawBackdrop();
 const again=document.querySelector('[data-a=welcome]');
 again.innerHTML='もう一度見る '+icon('next');
 window.scrollTo(0,0)
}
document.addEventListener('click',e=>{
 const item=e.target.closest('button[data-a]');if(!item)return;
 const [a,x]=item.dataset.a.split('/');
 if(a==='sound'){audioEnabled=!audioEnabled;if(audioEnabled)sound('high');else stopSounds();head();return}
 if(a==='reveal')return finishDraw(true);
 if(drawing)return;
 if(a==='list')return gallery();
 const level=a==='welcome'?s.birth:+x;
 if(a==='welcome')gallery();
 playDraw(initGame(seeds[level],genders[level]))
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(drawing)finishDraw(true);else if(s)gallery()}
});
gallery();
`;
const js=[
engine,read('art.js'),read('anime.js'),read('rating.js'),read('gacha.js'),slice('const soundButton','function head'),slice('const esc=','const action='),read('sfx.js'),slice('function start(g','function welcome('),gallery].join('\n').replace('function start(g,mode=challenge)','function start(g,mode=false)');
new Function(js);
const skin=read('style.css').replace(/url\(data:image[^)]*\)/g,(url,at,css)=>{
 const selector=css.slice(css.lastIndexOf('\n',at)+1,at);
 return selector.startsWith('#sky{')||ids.some(id=>selector.endsWith('.daily-'+id+'{background-image:'))?url:'none'
});
const html=fs.readFileSync(path.join(root,'index.html'),'utf8')
.replace(/<title>[^<]*<\/title>/,'<title>婚活リバーサル！｜運命ガチャ演出集</title>')
.replace(/<style>[^]*?<\/style>/,()=>'<style>'+skin+'\n'+read('gacha.css')+'\n'+read('rating.css')+'\n'+read('portrait.css')+`
.examples{display:flex;align-items:center;justify-content:space-evenly;gap:7px;max-width:380px;margin:29px auto 20px}
.examples .rank.lg{width:clamp(30px,10.5vw,44px);height:clamp(37px,12.5vw,48px);font-size:clamp(22px,7.5vw,30px)}
.pick-level{min-height:48px}.pick-level:hover .rank,.pick-level:focus-visible .rank{box-shadow:0 0 0 3px #fff,0 0 0 5px #e24f78}
.preview-intro{font-size:13px;color:#71506e;line-height:1.8}
@media(max-width:380px){.examples{gap:4px}.drawbox{padding-inline:10px}}
</style>`)
.replace(/<script>[^]*?<\/script>/,()=>'<script>\n(()=>{"use strict";\n'+js+'\n'+read('portrait.js')+'\n})();\n</script>');
fs.writeFileSync(path.join(root,'gacha-preview.html'),html.replace(/^ +$/gm,''));
console.log('OK — 7 sample draws',ids.join(' '))
