// Rebuild the standalone directory from the same ID-keyed records as the game.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const read = name => fs.readFileSync(path.join(__dirname, '..', 'src', name), 'utf8');
const {castData, castProfiles, assessments, ratingPanel, ratingLimits, RANK} =
  new Function(read('data.js') + '\n' + read('rating.js') + '\nreturn {castData, castProfiles, assessments, ratingPanel, ratingLimits, RANK}')();
const byID = new Map(castData.map(([id, name], cast) => [id, {name, cast}]));
const ids = [...byID.keys()].sort();
assert.equal(castData.length, ids.length);
assert.deepEqual([...byID.keys()].sort(), ids);
assert.deepEqual(Object.keys(castProfiles).sort(), ids);

const pictures = new Map();
for (const [, kind, id, src] of read('style.css').matchAll(/\.(daily|studio)-([FM]\d{2})\{background-image:url\((data:image\/webp;base64,[^)]+)\)/g)) {
  const key = kind + id;
  assert.ok(!pictures.has(key), 'Duplicate image ' + key);
  const file = Buffer.from(src.split(',')[1], 'base64');
  assert.equal(file.toString('ascii', 8, 12), 'WEBP', key);
  assert.equal(file.readUInt32LE(4) + 8, file.length, key);
  pictures.set(key, src);
}
assert.equal(pictures.size, ids.length*2);
assert.equal(new Set(pictures.values()).size, pictures.size);
const esc = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function card(id) {
  const {name, cast} = byID.get(id);
  const a = assessments[cast];
  // Compare with the entire group before applying any directory filters. Ties share a place.
  const peers = ids.filter(other => other[0] === id[0]).map(other => assessments[byID.get(other).cast]);
  const position = key => 1 + peers.filter(other => other[key] > a[key]).length;
  assert.equal(a.groupSize, peers.length, id);
  assert.equal(a.position, position('total'), id);
  assert.equal(a.total, a.profile + a.meeting, id);
  const [age, height, job, salary, hobby, quote] = castProfiles[id];
  for (const text of [name, job, hobby, quote]) assert.ok(typeof text === 'string' && text.trim(), id);
  for (const n of [age, height, salary]) assert.ok(Number.isInteger(n) && n > 0, id);
  const pair = [['daily','日常の一枚'], ['studio','相談所の写真']].map(([kind, label]) => {
    const image = pictures.get(kind + id);
    assert.ok(image, 'No ' + kind + ' image for ' + id);
    return `<span><img class="${kind}" loading="lazy" decoding="async" width="434" height="434" src="${image}" alt="${esc(name)}の${label}"><small>${label}</small></span>`;
  }).join('');
  return `<article data-id="${id}" data-age="${age}" data-height="${height}" data-salary="${salary}"
 data-rank="${RANK[a.rank]}" data-score="${a.total}" data-position="${a.position}" data-group-size="${a.groupSize}"
 data-profile="${a.profile}" data-profile-position="${position('profile')}"
 data-meeting="${a.meeting}" data-meeting-position="${position('meeting')}">
<div class="standing" hidden><span>${id[0] === 'M' ? '男性' : '女性'}<span class="stage"></span></span><b></b><small>／${a.groupSize}人</small><span class="points"></span></div>
<div class="bio"><div class="card-title"><h2>${esc(name)}</h2><em>${RANK[a.rank]}ランク</em><code>${id}</code></div><strong>${esc(job)}</strong>
<dl>
 <dd aria-label="年齢">${age}<small>歳</small></dd>
 <dd aria-label="身長">${height}<small>cm</small></dd>
 <dd aria-label="年収">${salary}<small>万円</small></dd>
</dl>
<div class="summary"><span>プロフィール <b>${a.profile}</b></span><span>会った印象 <b>${a.meeting}</b></span></div>
</div>
<button class="photos" aria-label="${esc(name)}の写真とプロフィールを拡大" aria-haspopup="dialog">${pair}</button>
${ratingPanel(cast)}
<p><b>趣味　${esc(hobby)}</b>${esc(quote)}</p>
</article>`;
}

const html = `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#fff6ed">
<title>婚活リバーサル！｜${ids.length}人の婚活ランキングとプロフィール</title>
<style>
${read('rating.css')}
:root{--ink:#302344;--muted:#6e6178;--paper:#fffcf7;--border:2px solid var(--ink);--gap:10px}
*{box-sizing:border-box}
[hidden],#grid article:not(.current){display:none!important}
body{margin:0;color:var(--ink);font:500 15px/1.45 "Hiragino Maru Gothic ProN","Hiragino Kaku Gothic ProN","Yu Gothic",system-ui,sans-serif;background:linear-gradient(165deg,#ffe6e5,transparent 45%),radial-gradient(#dc9a7930 1px,transparent 1.5px) 0 0/13px 13px,#fff7ec}
main{height:100vh;height:min(100dvh,900px);max-width:430px;margin:auto;padding:8px 12px;display:grid;grid-template-rows:auto auto auto minmax(0,1fr) auto;gap:8px}
button,input,select,.brand{color:inherit;font:inherit;min-width:0;cursor:pointer;touch-action:manipulation}
button,.brand{background:none;border:none;border-radius:12px;font-weight:800}
button:disabled{opacity:.4;cursor:default}
:focus-visible,article:focus-within{outline:3px solid #9a2a62;outline-offset:2px}
h1,h2,h3,p,dl,dd{margin:0}
.intro,.pager{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;text-align:center}
.brand,#method{display:flex;align-items:center;min-height:40px;font-size:13px;color:#90305a;text-decoration:none;padding:2px 5px}
.brand{justify-self:start}
#method{justify-self:end}
#method:hover,.brand:hover{text-decoration:underline}
h1{font-size:clamp(18px,5.4vw,22px);font-weight:900;line-height:1.3;text-shadow:0 2px white}
.tools{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px}
.tools>*{min-height:40px}
.tools input,select,fieldset,#clear{background:#fff;border:var(--border);border-radius:12px;margin:0;font-weight:700}
.tools input{width:100%;cursor:text;padding:0 9px;font-size:16px}
select{font-size:14px;padding:0 3px}
fieldset{padding:2px;display:grid;grid-column:1/-1;grid-template-columns:1fr 2fr 2fr;gap:2px;min-width:0}
fieldset button{border-radius:8px;padding:4px 0;white-space:nowrap;font-size:clamp(12px,3.6vw,14px)}
fieldset button:hover,.quick button:hover{background:#f5e9ec}
fieldset button[aria-pressed="true"]{background:var(--ink);color:#fff6ec}
fieldset button[value=M][aria-pressed="true"]{background:#354e79}
fieldset button[value=F][aria-pressed="true"]{background:#90305a}
.quick,.tabs,.summary,.dialog-head,.card-title{display:flex;align-items:center;gap:7px}
.quick button{border:1px solid #d5acbb;border-radius:20px;padding:4px 13px;min-height:32px;color:#753351;font-size:13px;background:var(--paper)}
.quick button[aria-pressed="true"]{color:white;background:#90305a;border-color:#90305a}
output,.pager span{font-size:14px;font-weight:800;text-align:center;font-variant-numeric:tabular-nums}
output{margin-right:auto}
#grid{grid-area:4/1;display:grid;gap:var(--gap);grid-template-rows:repeat(var(--rows,1),minmax(0,195px));align-content:start;min-height:0;padding-bottom:3px}
#grid article{position:relative;display:grid;grid-template-columns:30% 1fr;grid-template-rows:auto 1fr;column-gap:10px;align-items:center;max-height:200px;background:var(--paper);border:var(--border);border-radius:16px;box-shadow:0 3px 0 var(--ink);line-height:1.25}
.standing{grid-column:1/-1;display:flex;align-items:center;gap:4px;color:white;background:#59446d;border-radius:14px 14px 0 0;font-size:13px;font-weight:800;font-variant-numeric:tabular-nums;padding:3px 10px}
.standing[data-place="1"]{background:linear-gradient(105deg,#ffd479,#fff1b1 67%,#ffcf74);color:#623718}
.standing[data-place="2"]{background:linear-gradient(105deg,#b9ccde,#eef7ff 67%,#cad9e9);color:#244360}
.standing[data-place="3"]{background:linear-gradient(105deg,#ecb498,#ffe3cd 67%,#e9ab8d);color:#643026}
.stage{margin-left:.45em}
.standing b{font-size:17px;font-weight:900;margin-left:3px}
.standing small{font-size:11px;opacity:.9}
.points{margin-left:auto;font-size:14px}
.bio{grid-column:2;grid-row:2;display:grid;align-content:space-evenly;height:100%;padding:4px 8px 5px 0;font-size:13px}
.card-title h2{font-weight:900;font-size:17px}
.card-title em{font-size:12px;font-style:normal;color:var(--paper);background:#4c305f;padding:2px 5px;border-radius:6px}
.card-title::after{content:'›';font-size:20px;color:#914060}
code{margin-left:auto;font:700 12px ui-monospace,monospace;background:#fbe2eb;border-radius:5px;padding:3px 6px}
[data-id^="M"] code{background:#dceafa}
.bio strong{color:#914060;font-size:13px}
.photos{grid-row:2;grid-column:1;height:100%;min-height:0;padding:0}
#grid .photos{outline:none;background:linear-gradient(#f9f4fe,#fbe9f4)}
#grid .photos::after{content:'';position:absolute;inset:0}
#grid article:hover{border-color:#9a2a62}
#grid .photos span:first-child,#grid .photos small,#grid .rating-card,#grid article>p{display:none}
#grid .photos span+span{display:flex;align-items:center;height:100%}
img{display:block;object-fit:contain;width:100%;height:auto}
#grid img{height:100%;object-fit:cover;object-position:50% 26%;border-radius:0 0 0 14px}
.summary{gap:6px;font-size:12px;font-weight:700;white-space:nowrap;color:#653e8e}
.summary span+span{color:#91355b;border-left:1px solid #dac9e6;padding-left:6px}
dl{display:flex;gap:8px;font-size:14px;font-weight:800}
dd small{margin-left:2px;font-size:12px;font-weight:600}
#empty{grid-area:4/1;color:var(--muted);font-size:13px;align-self:center;text-align:center}
#clear{display:block;padding:8px 16px;margin:14px auto;color:var(--ink)}
.pager{grid-area:5/1;gap:14px}
.pager button{min-height:42px;border:var(--border);background:var(--paper);box-shadow:0 2px 0 var(--ink);font-size:14px}
.pager button:last-child{background:#ffe38d}
dialog{padding:11px 12px 14px;background:var(--paper);color:inherit;border:var(--border);border-radius:20px;box-shadow:0 4px var(--ink);width:min(96vw,422px);max-width:96vw;max-height:96vh;max-height:96dvh}
dialog::backdrop{background:#19112bcf}
.dialog-head{justify-content:space-between;gap:3px}
.dialog-head h2{font-size:18px}
#close{background:#ffe2e8;border:var(--border);border-radius:50%;height:39px;width:39px;line-height:1;font-size:21px}
.tabs{background:#ede5f3;padding:3px;border-radius:12px;gap:3px;margin:8px 0 10px}
.tabs button{flex:auto;font-size:14px;min-height:38px;padding:4px;border-radius:10px}
.tabs button[aria-pressed=true]{background:#523666;color:white}
dialog .photos{display:grid;grid-template-columns:1fr 1fr;gap:3px;height:auto;width:100%;cursor:zoom-in}
dialog .photos small{display:block;padding:4px;font-size:12px;color:var(--muted)}
dialog img{height:min(26vh,175px);height:min(26dvh,175px);border-radius:10px;object-fit:cover;object-position:50% 23%}
dialog .bio{display:block;height:auto;padding:4px 0}
dialog .card-title,dialog .summary{display:none}
dialog dl{float:right;font-size:13px;gap:6px}
dialog .rating-card{margin:7px auto 0}
dialog .rating-card .rating-habits,dialog article>p{display:none}
dialog[data-tab=about] .photos,dialog[data-tab=about] .rating-total,dialog[data-tab=about] .rating-stage{display:none}
dialog[data-tab=about] article>p,dialog[data-tab=about] .rating-card .rating-habits{display:block}
dialog[data-tab=about] article>p{font-size:14px;line-height:1.6;padding:8px 5px 0}
dialog[data-tab=about] article>p b{display:block;color:#91355b;font-size:14px;margin:2px auto 4px}
dialog .rating-card .rating-habits{font-size:14px}
dialog[data-tab=photo] .bio,dialog[data-tab=photo] .rating-card{display:none}
dialog[data-tab=photo] .photos{cursor:zoom-out;gap:0;grid-template-columns:1fr}
dialog[data-tab=photo] .photos span{display:none}
dialog[data-tab=photo] .photos span.selected{display:block}
dialog[data-tab=photo] img{height:min(65vh,395px);height:min(65dvh,395px);object-fit:contain}
dialog[data-tab=photo] .photos small{font-size:14px;color:#91355b}
.method{font-size:14px;line-height:1.6;padding:4px 4px 10px}
.method p+p{margin-top:10px}
.method h3{font-size:15px;margin:0 auto 5px;color:#90305a}
.method p+h3{margin-top:8px}
.method nav{display:grid;gap:10px;margin-top:14px}
.method a{color:#723861;text-underline-offset:3px}
@media(max-width:374px){
 main{padding-inline:8px}
 .tools input{padding:0 5px}select{font-size:13px}
 .standing{padding-inline:8px;gap:2px;font-size:12px}
 .summary{font-size:11px}
 .bio strong{font-size:12px}
 dl{font-size:13px;gap:6px}
 dialog .bio{display:flex;flex-wrap:wrap;justify-content:center;gap:3px 10px}
 .brand,#method{font-size:12px;padding:0}
}
@media(max-height:620px){
 main{gap:6px;padding-block:5px}
 .brand,#method{min-height:32px}
 .tools>*{min-height:36px}
 dialog{padding:7px 9px 10px}
 .tabs{margin:5px 0}
 dialog img{height:min(23vh,145px);height:min(23dvh,145px)}
 .rating-card{padding:6px 8px}
 .rating-note{font-size:12px}
}
@media(max-height:535px){
 dialog:not([data-tab=photo]) img{height:17vh;height:17dvh}
 dialog:not([data-tab=photo]) .photos small{padding:2px 0}
 .method{font-size:13px}
}
@media(max-height:485px){
 main{gap:4px}
 .tools>*{min-height:34px}
 .quick button{min-height:26px}
 .pager button{min-height:36px}
 dialog:not([data-tab=photo]) .photos{display:none}
}
</style></head>
<body><main>
<header class="intro">
<a class="brand" href="./index.html" aria-label="婚活リバーサル！のゲームに戻る">‹ ゲーム</a>
<h1>婚活ランキング</h1>
<button id="method" aria-haspopup="dialog">評価方法</button>
</header>
<div class="tools">
 <fieldset aria-label="性別"><button value="" aria-pressed="true">全員</button><button value="M" aria-pressed="false">男性ランキング</button><button value="F" aria-pressed="false">女性ランキング</button></fieldset>
 <input type="search" id="search" aria-label="名前・職業・趣味・初期ランク・IDで検索" placeholder="名前・職業・趣味" autocomplete="off">
 <select id="sort" aria-label="並べ替え">
  <option value="-score">総合点の高い順</option>
  <option value="-profile">プロフィール順</option><option value="-meeting">会った印象順</option>
  <option value="age">年齢の低い順</option><option value="-age">年齢の高い順</option>
  <option value="height">身長の低い順</option><option value="-height">身長の高い順</option>
  <option value="salary">年収の低い順</option><option value="-salary">年収の高い順</option>
  <option value="id">ID順</option>
 </select>
</div>
<div class="quick">
 <output aria-live="polite">${ids.length} / ${ids.length}人</output>
 <button value="Sランク" aria-pressed="false">Sランク</button>
 <button value="新登場" aria-pressed="false">新登場</button>
</div>
<div id="grid">${ids.map(card).join('\n')}</div>
<div id="empty" hidden>条件に合う人物が見つかりませんでした。<button id="clear">絞り込みを解除</button></div>
<div id="pager" class="pager" role="group" aria-label="ページ送り">
 <button id="prev">‹ 前へ</button>
 <span aria-live="polite"></span>
 <button id="next">次へ ›</button>
</div>
</main>
<dialog aria-labelledby="detailName">
 <div class="dialog-head"><h2 id="detailName"></h2><button id="close" aria-label="閉じる">×</button></div>
 <div class="tabs" role="group" aria-label="表示内容"></div>
 <div id="detail"></div>
</dialog>
<template id="guide">
 <section class="method" data-label="順位">
  <h3>「会ってみたい」「また会いたい」各50点</h3>
  <p>初期ランクは「プロフィール」と「会った印象」の合計点で決まります。同性36人の中での順位で、同点は同順位です。</p>
  <p>並べ替えで「プロフィール順」「会った印象順」を選ぶと、それぞれの順位が出ます。絞り込んでも順位は変わりません。</p>
  <p>「冬真、岳人」のように名前を読点で区切って検索すると、気になる人を並べて比較できます。</p>
 </section>
 <section class="method" data-label="配点">
  <h3>プロフィール（50点）</h3>
  <p>写真・年齢・身長・年収から、お見合いを申し込みたくなるかを評価します。男性は34歳、女性は32歳まで年齢点が同じで、その後は2歳ごとに1点ずつ下がります。男性の身長点は172cmで上限です。女性は身長差が9〜16cmになる男性の人数で最大1点の差をつけています。</p>
  <h3>会った印象（50点）</h3>
  <p>清潔感・対話力・生活力から、また会いたいと思えるかを評価します。男性の清潔感は${ratingLimits.M[4]}点満点で、年収の${ratingLimits.M[2]}点や写真の${ratingLimits.M[3]}点よりも大きく響きます。</p>
 </section>
 <section class="method" data-label="参考資料">
  <h3>参考資料</h3>
  <p>IBJの公開資料を参考にした、ゲーム内の架空の登場人物${ids.length}人のための独自の配点と順位です。実際の成婚率やIBJの公式ランキングを示すものではありません。</p>
  <nav aria-label="参考資料">
   <a href="https://www.ibjapan.jp/mirai-lab/seikon-hakusho/1178/" target="_blank" rel="noopener">申受けと交際への移行</a>
   <a href="https://www.ibjapan.jp/mirai-lab/seikon-hakusho/706/" target="_blank" rel="noopener">身長と年収</a>
   <a href="https://www.ibjapan.jp/mirai-lab/seikon-hakusho/538/" target="_blank" rel="noopener">年収帯と成婚率</a>
   <a href="https://www.ibjapan.jp/mirai-lab/survey-report/1251/" target="_blank" rel="noopener">結婚相手に求める条件</a>
  </nav>
 </section>
</template>
<script>
'use strict';
const el = selector => document.querySelector(selector);
const grid = el('#grid'), search = el('#search'), sort = el('#sort');
const dialog = el('dialog'), detail = el('#detail');
const cards = Array.from(grid.children);
const normal = value => value.normalize('NFKC').toLowerCase().replace(/\\s+/g,'');
const text = new Map(cards.map(item => [item, normal(item.textContent)+(+item.dataset.id.slice(1)>32?'新登場':'')]));
const stages = {
  score: ['総合','position',100],
  profile: ['プロフィール','profilePosition',50],
  meeting: ['会った印象','meetingPosition',50]
};
function showStanding(item,key) {
  const bar = item.querySelector('.standing');
  const stage = stages[key];
  bar.hidden = !stage;
  if (!stage || bar.dataset.key === key) return;
  const [label,position,max] = stage;
  bar.dataset.key = key;
  bar.dataset.place = item.dataset[position];
  bar.querySelector('.stage').textContent = label;
  bar.querySelector('b').textContent = bar.dataset.place + '位';
  bar.querySelector('.points').textContent = item.dataset[key] + ' / ' + max + '点';
}
let gender = '', matches = [], page = 0, perPage = 1;
const prev=el('#prev'), next=el('#next'), pager=el('#pager');
function turn(index) {
  const total=Math.ceil(matches.length/perPage);
  page=Math.max(0,Math.min(index,total-1));
  const first=page*perPage;
  grid.style.setProperty('--rows',Math.max(1,Math.min(matches.length,perPage)));
  matches.forEach((item,i)=>item.classList.toggle('current',i>=first && i<first+perPage));
  prev.disabled=page===0;
  next.disabled=page+1>=total;
  pager.querySelector('span').textContent=total?page+1+' / '+total+' ページ':'0人';
}
function resize() {
  // Reserve space for the header, search, chips and pager, even with Safari's bars visible.
  const first=page*perPage;
  const gap=parseFloat(getComputedStyle(grid).rowGap);
  perPage=Math.min(4,Math.max(1,Math.floor((grid.clientHeight-3+gap)/(130+gap))));
  turn(Math.floor(first/perPage));
}
prev.onclick=()=>turn(page-1);
next.onclick=()=>turn(page+1);
new ResizeObserver(resize).observe(grid);
document.addEventListener('keydown',e=>{
  if(dialog.open || ['INPUT','SELECT'].includes(e.target.tagName))return;
  if(e.key==='ArrowLeft')turn(page-1);
  if(e.key==='ArrowRight')turn(page+1);
});
function refresh() {
  const query = normal(search.value);
  const rank = /^([sabcdef])ランク$/.exec(query);
  const terms = query.split(/[,、]/).filter(Boolean);
  const descending = sort.value.startsWith('-');
  const key = sort.value.replace('-','');
  const sorted = cards.slice().sort((a,b) => {
    const diff = key === 'id' ? 0 : (+a.dataset[key] - +b.dataset[key]);
    return (descending ? -diff : diff) || a.dataset.id.localeCompare(b.dataset.id);
  });
  let groupSize=0;
  matches=[];
  sorted.forEach((item,i) => {
    const inGroup = item.dataset.id.startsWith(gender);
    if (inGroup) groupSize++;
    const match = rank ? item.dataset.rank === rank[1].toUpperCase() :
      !terms.length || terms.some(term=>text.get(item).includes(term));
    item.hidden = !inGroup || !match;
    if (!item.hidden) {
      matches.push(item);
      showStanding(item,stages[key]?key:"score");
    }
    if (grid.children[i] !== item) grid.insertBefore(item,grid.children[i]);
  });
  el('output').textContent = matches.length+' / '+groupSize+'人';
  el('#empty').hidden = matches.length > 0;
  document.querySelectorAll('fieldset button').forEach(btn => btn.setAttribute('aria-pressed',btn.value === gender));
  document.querySelectorAll('.quick button').forEach(btn => btn.setAttribute('aria-pressed',normal(btn.value) === query));
  turn(0);
}
el('fieldset').onclick = e => {
  if (e.target.tagName !== 'BUTTON') return;
  gender = e.target.value;
  if (gender && !stages[sort.value.slice(1)]) sort.value = '-score';
  refresh();
};
el('.quick').onclick = e => {
  if (e.target.tagName !== 'BUTTON') return;
  search.value = normal(search.value) === normal(e.target.value) ? '' : e.target.value;
  refresh();
};
search.oninput = sort.onchange = refresh;
const params = new URLSearchParams(location.search);
const ranking = params.get('ranking');
if (ranking && /^[MF]$/i.test(ranking)) gender = ranking.toUpperCase();
const initialRank = params.get('rank');
if (initialRank && /^[SABCDEF]$/i.test(initialRank)) {
  search.value = initialRank.toUpperCase() + 'ランク';
} else if(params.has('new')) {
  search.value = '新登場';
} else if(params.has('q')) {
  search.value = params.get('q').slice(0,120);
}
resize();
refresh();
el('#clear').onclick = () => { gender = search.value = ''; sort.value = '-score'; refresh(); search.focus() };
function openPanel(title,content,labels,select) {
  el('#detailName').textContent=title;
  detail.replaceChildren(content);
  const tabs=el('.tabs');
  const buttons=labels.map((label,i)=>{
    const button=document.createElement('button');
    button.textContent=label;
    button.onclick=()=>{
      buttons.forEach(b=>b.setAttribute('aria-pressed',b===button));
      select(i);
    };
    return button;
  });
  tabs.replaceChildren(...buttons);
  buttons[0].click();
  dialog.showModal();
}
el('#method').onclick=()=>{
  const guide=el('#guide').content.cloneNode(true);
  const sections=Array.from(guide.children);
  dialog.dataset.tab='guide';
  openPanel('評価方法',guide,sections.map(s=>s.dataset.label),i=>{
    sections.forEach((section,j)=>section.hidden=i!==j);
  });
};
grid.onclick=e=>{
  const photos=e.target.closest('.photos');
  if(!photos)return;
  const copy=photos.closest('article').cloneNode(true);
  const name=copy.querySelector('h2').textContent;
  const comments=copy.querySelector('.rating-habits');
  const expanded=document.createElement('div');
  expanded.className='rating-habits';
  expanded.append(comments.querySelector('div'));
  comments.replaceWith(expanded);
  copy.querySelector('.standing').remove();
  const pair=copy.querySelector('.photos');
  pair.removeAttribute('aria-haspopup');
  const images=Array.from(pair.children);
  pair.onclick=e=>{
    const index=dialog.dataset.tab==='photo'?0:2+Math.max(0,images.indexOf(e.target.closest('span')));
    el('.tabs').children[index].click();
  };
  openPanel(name+'さん　'+copy.dataset.id,copy,['総合評価','人柄・趣味','日常','相談所'],i=>{
    dialog.dataset.tab=['score','about','photo','photo'][i];
    pair.setAttribute('aria-label',i>=2?'総合評価へ戻る':'写真を拡大');
    images.forEach((image,j)=>image.classList.toggle('selected',j===i-2));
  });
};
dialog.onclick=e=>{if(e.target===dialog || e.target.closest('#close'))dialog.close()};
dialog.onclose=()=>detail.replaceChildren();
</script></body></html>
`;
new Function(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
assert.equal((html.match(/<article /g)||[]).length, ids.length);
assert.equal((html.match(/<img /g)||[]).length, pictures.size);
fs.writeFileSync(path.join(__dirname, '..', 'profiles.html'), html);
console.log('OK —',ids.length,'profiles matched to',pictures.size,'unique portrait images');
