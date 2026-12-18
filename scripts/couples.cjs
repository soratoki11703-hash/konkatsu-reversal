// Rebuild the standalone gallery with the same cast indices and illustrations as the game.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const src=path.join(__dirname,'..','src');
const text=file=>fs.readFileSync(path.join(src,file),'utf8');
const out=path.join(__dirname,'..','couple-gallery.html');
const illustrated=text('illustration.js');
const cast=vm.runInNewContext(text('data.js')+'\ncastData.map(([id,name])=>[id,name]);');
const illustrations={};
for(const dir of ['poses','scenes'])for(const file of fs.readdirSync(path.join(src,dir)).sort()){
 if(!/^[\w-]+\.webp$/.test(file))continue;
 const key=file.slice(0,-5);
 if(illustrations[key])throw Error(file);
 illustrations[key]='data:image/webp;base64,'+fs.readFileSync(path.join(src,dir,file),'base64');
}
const ids=cast.map(([id])=>id);
assert.equal(new Set(ids).size,cast.length,'Duplicate cast ID');
for(const id of ids){
 assert.match(id,/^[MF]\d\d$/);
 const poses=id.startsWith('M')?['confession','proposal','letter']:['confession','proposal'];
 for(const pose of poses)assert.ok(illustrations[id+'-'+pose],'Missing pose: '+id+'-'+pose);
}
const men=ids.filter(id=>id.startsWith('M')).length,women=ids.length-men;
assert.ok(men&&women,'Incomplete cast');
const html=`<!doctype html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>ふたりの一枚絵｜婚活リバーサル！</title>
<style>
:root{--ink:#402939;--accent:#86364f;--gold:#b48a54;--edge:#dfcebc;--light:#fdf9f2;--mincho:"Hiragino Mincho ProN","Yu Mincho",YuMincho,"Noto Serif JP",serif}
*{box-sizing:border-box}
body{margin:0;color:var(--ink);background:radial-gradient(ellipse at 100% 100%,#f6e6df60,transparent 63%),#fcf8f1;min-height:100svh;font:500 15px "Hiragino Kaku Gothic ProN",Meiryo,system-ui,sans-serif;display:grid;align-content:center}
main{width:min(1160px,92%);margin:auto;padding:clamp(23px,5vh,65px) 0;display:grid;grid-template-columns:minmax(0,1.38fr) minmax(348px,1fr);column-gap:clamp(44px,6vw,96px);row-gap:28px}
header{align-self:end}
.brand{display:flex;align-items:center;gap:14px;color:var(--accent);font:600 13px var(--mincho);letter-spacing:.17em}
.brand:before{content:"";width:34px;height:1px;background:var(--gold)}
h1{font:600 clamp(34px,3vw,46px)/1.4 var(--mincho);letter-spacing:.09em;margin:.35em 0 0}
figure{grid-column:1;grid-row:1/3;align-self:center;margin:0;text-align:center;min-width:0}
.frame{position:relative;display:inline-block;vertical-align:top;max-width:100%;padding:7px;border:1px solid #cba878;background:#fffdfa;box-shadow:0 18px 42px -18px #6237434a;line-height:0}
canvas{display:block;max-width:100%;max-height:min(79svh,755px);width:auto;height:auto}
figcaption{display:flex;justify-content:center;align-items:center;gap:18px;font:600 16px var(--mincho);letter-spacing:.12em;margin-top:20px}
figcaption:before,figcaption:after{content:"";height:1px;width:56px;background:linear-gradient(to right,transparent,#c39967)}
figcaption:after{transform:rotate(180deg)}
.controls{display:grid;gap:18px;align-self:start}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:15px}
button,select{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}
label,.legend{display:block;font-size:13px;letter-spacing:.1em;font-weight:600}
select{display:block;width:100%;margin-top:7px;background:#fffdf9;border:1px solid var(--edge);border-radius:5px;padding:0 32px 0 14px;font:600 16px var(--mincho);height:46px;letter-spacing:.055em;appearance:none;background-image:linear-gradient(45deg,transparent 48%,var(--accent) 50%,var(--accent) 66%,transparent 68%),linear-gradient(-45deg,transparent 48%,var(--accent) 50%,var(--accent) 66%,transparent 68%);background-position:calc(100% - 20px) 55%,calc(100% - 15px) 55%;background-size:6px 7px;background-repeat:no-repeat}
button{border-radius:5px}
button:hover,select:hover{border-color:var(--accent)}
:focus-visible{outline:3px solid #b67556;outline-offset:3px}
#save{display:flex;align-items:center;gap:12px;justify-content:center;width:100%;background:var(--accent);border:0;color:white;min-height:50px;letter-spacing:.1em;font-weight:600}
#save:hover{background:#762842}
#save:disabled{opacity:.6}
#save small{font:13px Georgia,serif;opacity:.9}
#giftRow{display:flex;gap:10px;align-items:center;justify-content:space-between}
#giftRow[hidden]{display:none}
.radio{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:73%}
.radio label{display:flex;align-items:center;justify-content:center;padding:10px 0;gap:8px;background:#fffdf9;border-radius:5px;cursor:pointer;border:1px solid var(--edge)}
.radio input{margin:0;accent-color:var(--accent)}
.radio label:has(:checked){color:var(--accent);border-color:#ac6272;background:#fceee9}
.picks{padding-top:18px;border-top:1px solid var(--edge)}
#shortcuts{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:12px}
#shortcuts button{background:transparent;border:0;padding:0;white-space:nowrap;font:600 14px var(--mincho)}
#shortcuts img{display:block;object-fit:cover;width:100%;height:clamp(65px,7.4vw,88px);object-position:50% 20%;margin-bottom:7px;border-radius:4px}
#shortcuts [aria-pressed=true] img,#shortcuts button:hover img{outline:2px solid var(--gold);outline-offset:2px}
@media all{
 body{padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom);min-height:100dvh}
 main{grid-template-columns:minmax(0,1fr);gap:10px;width:min(430px,94%);padding:8px 0}
 header{text-align:center}
 h1{font-size:22px;margin:0}
 .brand{font-size:11px;justify-content:center}
 .brand:before,.brand:after{content:"";width:22px;background:var(--gold);height:1px}
 figure{grid-row:2}
 canvas{max-height:clamp(100px,100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 448px,435px)}
 .frame{padding:5px}
 figcaption{margin-top:4px;font-size:14px}
 .controls{gap:8px}
 select{height:38px;margin-top:0;padding-inline:7px}
 .pair{gap:8px;grid-template-columns:repeat(2,minmax(0,1fr))}
 .controls>label,.pair label{display:flex;align-items:center;gap:6px;white-space:nowrap;font-size:12px}
 .radio label{padding:7px 0}
 #save{min-height:41px}
 .picks{padding-top:6px}
 #shortcuts{gap:8px;margin-top:6px}
 #shortcuts img{height:clamp(36px,8dvh,66px);margin-bottom:4px}
 #shortcuts button{font-size:13px}
}
@media(max-height:615px){
 main{gap:6px}
 h1{font-size:18px}
 .brand,.picks .legend{display:none}
 canvas{max-height:calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 356px)}
 #shortcuts button{font-size:11px}
 #shortcuts img{height:34px}
 .controls{gap:6px}
}
</style></head>
<body>
<main>
<header><div class="brand">婚活リバーサル！</div><h1>ふたりの一枚絵</h1></header>
<figure><div class="frame"><canvas width="1000" height="1120" id="art" role="img"></canvas></div>
<figcaption id="caption" aria-live="polite">読み込み中…</figcaption></figure>
<section class="controls" aria-label="イラストの選択">
<div class="pair">
<label>男性<select id="man"></select></label>
<label>女性<select id="woman"></select></label>
</div>
<label>場面<select id="place">
<option value="confession">告白　夕暮れの海辺</option>
<option value="proposal" selected>プロポーズ　夜景のテラス</option>
<option value="chapel">プロポーズ　チャペル</option>
<option value="return">プロポーズ　思い出の海辺</option>
</select></label>
<div id="giftRow"><span class="legend">贈り物</span>
<div class="radio" role="group" aria-label="贈り物">
<label><input type="radio" name="gift" id="ring" checked>指輪</label>
<label><input type="radio" name="gift" id="letter">手紙</label>
</div></div>
<button type="button" id="save" disabled><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>一枚絵を保存 <small>PNG</small></button>
<div class="picks"><div class="legend">おすすめの場面</div><div id="shortcuts"></div></div>
</section>
</main>
<script>
"use strict";
const castIds=${JSON.stringify(ids)};
const castNames=${JSON.stringify(cast.map(([,name])=>name))};
const illustrations=${JSON.stringify(illustrations)};
${illustrated}
const $=id=>document.getElementById(id);
const picks=[['M21','F21','proposal',true],['M22','F10','proposal',true],['M22','F22','return',false]];
const who=id=>({cast:castIds.indexOf(id)}), pairName=(m,f)=>castNames[who(m).cast]+' ＆ '+castNames[who(f).cast];
for(const id of castIds){
 const option=document.createElement('option');option.value=id;option.textContent=castNames[who(id).cast];
 $(id.startsWith('M')?'man':'woman').append(option)
}
for(const [m,f,l,r] of picks){
 const key=sceneKeys(who(m),who(f),l,r)[0],button=document.createElement('button'),img=new Image();
 img.src=illustrations[key];img.alt='';button.append(img,pairName(m,f));
 button.onclick=()=>show(m,f,l,r);$('shortcuts').append(button)
}
let revision=0,fileName='';
async function render(){
 const rev=++revision,m=$('man').value,f=$('woman').value,l=$('place').value,r=$('ring').checked;
 $('giftRow').hidden=l==='confession';
 $('save').disabled=true;
 const keys=sceneKeys(who(m),who(f),l,r);
 [...$('shortcuts').children].forEach((btn,i)=>btn.setAttribute('aria-pressed',picks[i].every((v,j)=>v===[m,f,l,r][j])));
 try{
  const images=await Promise.all(keys.map(loadIllustration));
  if(rev!==revision)return;
  composeIllustration($('art'),images,l);
  $('caption').textContent=pairName(m,f);
  fileName=pairName(m,f)+'　'+$('place').selectedOptions[0].textContent+(l==='confession'?'':r?'　指輪':'　手紙');
  $('art').setAttribute('aria-label',fileName);
  $('save').disabled=false
 }catch(e){
  if(rev===revision){$('art').width=1000;$('caption').textContent='画像を読み込めませんでした。'}
 }
}
function show(m,f,l,r){
 $('man').value=m;$('woman').value=f;$('place').value=l;$(r?'ring':'letter').checked=true;render()
}
document.querySelector('.controls').addEventListener('change',render);
$('save').onclick=()=>{
 const filename=fileName+'.png';
 $('art').toBlob(blob=>{
  if(!blob)return;
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000)
 },'image/png')
};
show(...picks[0]);
</script></body></html>`;
new Function(html.split('<script>')[1].split('</script>')[0]);
fs.writeFileSync(out,html);
console.log('OK — '+men+' × '+women+' characters, '+(men*women)+' pairs in couple-gallery.html');
