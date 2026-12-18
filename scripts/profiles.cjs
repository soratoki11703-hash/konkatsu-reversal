// Rebuild the standalone directory from the same ID-keyed records as the game.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const read = name => fs.readFileSync(path.join(__dirname, '..', 'src', name), 'utf8');
const {castData, castProfiles, assessments, ratingPanel} =
  new Function(read('data.js') + '\n' + read('rating.js') + '\nreturn {castData, castProfiles, assessments, ratingPanel}')();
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
  const [age, height, job, salary, hobby, quote] = castProfiles[id];
  for (const text of [name, job, hobby, quote]) assert.ok(typeof text === 'string' && text.trim(), id);
  for (const n of [age, height, salary]) assert.ok(Number.isInteger(n) && n > 0, id);
  const pair = [['daily','日常の一枚'], ['studio','相談所の写真']].map(([kind, label]) => {
    const image = pictures.get(kind + id);
    assert.ok(image, 'No ' + kind + ' image for ' + id);
    return `<span><img class="${kind}" loading="lazy" decoding="async" width="434" height="434" src="${image}" alt="${esc(name)}の${label}"><small>${label}</small></span>`;
  }).join('');
  return `<article data-id="${id}" data-age="${age}" data-height="${height}" data-salary="${salary}" data-score="${assessments[cast].total}">
<header><h2>${esc(name)}</h2><strong>${esc(job)}</strong><code>${id}</code></header>
<button class="photos" aria-label="${esc(name)}の写真とプロフィールを拡大" aria-haspopup="dialog">${pair}</button>
<dl>
 <div><dt>年齢</dt><dd>${age}<small>歳</small></dd></div>
 <div><dt>身長</dt><dd>${height}<small>cm</small></dd></div>
 <div><dt>年収</dt><dd>${salary}<small>万円</small></dd></div>
</dl>
${ratingPanel(cast)}
<p><b>趣味　${esc(hobby)}</b>${esc(quote)}</p>
</article>`;
}

const html = `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#fff6ed">
<title>婚活リバーサル！｜${ids.length}人のプロフィール</title>
<style>
${read('rating.css')}
:root{--ink:#302344;--pink:#ff91ac;--muted:#6e6178;--paper:#fffcf7;--border:2px solid var(--ink)}
*{box-sizing:border-box}
[hidden]{display:none!important}
body{margin:0;color:var(--ink);font:500 15px/1.6 "Hiragino Maru Gothic ProN","Hiragino Kaku Gothic ProN","Yu Gothic",system-ui,sans-serif;background:linear-gradient(165deg,#ffe6e5,transparent 45%),radial-gradient(#dc9a7930 1px,transparent 1.5px) 0 0/13px 13px,#fff7ec;background-attachment:fixed}
main{max-width:1480px;margin:auto;padding:0 clamp(12px,3vw,40px) 48px}
button,input,select{color:inherit;font:inherit;min-width:0;cursor:pointer;touch-action:manipulation}
button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #9a2a62;outline-offset:3px}
h1,h2,p,dl,dd{margin:0}
.intro{text-align:center;padding:28px 0 19px}
.brand{font-weight:900;color:#90305a;font-size:15px;letter-spacing:.1em}
.brand svg{width:21px;vertical-align:-4px;margin-right:7px}
h1{font-size:clamp(26px,5vw,40px);font-weight:900;line-height:1.35;margin:4px 0 7px;letter-spacing:.03em;text-shadow:0 3px white}
.intro p{color:#69506a;font-size:14px}
.tools{position:sticky;top:0;z-index:2;padding:10px 0;background:#fff3ecf5;border-bottom:1px solid #7d426238;display:flex;justify-content:center;flex-wrap:wrap;align-items:center;gap:10px}
.tools>*{min-height:42px}
.tools input,select,fieldset,#clear{background:#fff;border:var(--border);border-radius:12px;margin:0;font-weight:700}
.tools input{cursor:text;padding:0 12px;flex:auto;max-width:380px;font-size:16px}
select{font-size:14px;padding:0 8px}
fieldset{padding:2px;display:flex;gap:2px;min-width:0}
fieldset button{background:none;border:0;min-width:56px;border-radius:8px;flex:1;padding:5px 10px;font-weight:800}
fieldset button[aria-pressed="true"]{background:var(--ink);color:#fff6ec}
output{font-size:14px;line-height:42px;font-weight:800;text-align:center;font-variant-numeric:tabular-nums}
#grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:22px 16px;margin:16px 0}
article{background:var(--paper);border:var(--border);border-radius:20px;box-shadow:0 4px 0 var(--ink);width:100%;max-width:540px;justify-self:center;overflow:hidden}
article header{display:flex;gap:10px;align-items:center;padding:10px 14px 9px;flex-wrap:wrap;line-height:1.45}
h2{font-weight:900;font-size:20px}
strong{font-size:14px;color:#914060}
code{margin-left:auto;font:700 12px ui-monospace,monospace;background:#fbe2eb;border-radius:6px;padding:4px 7px}
[data-id^="M"] code{background:#dceafa}
.photos{display:grid;grid-template-columns:1fr 1fr;gap:1px;border:0;border-block:1px solid #e7d4d5;background:#e7d4d5;width:100%;padding:0;cursor:zoom-in}
.photos:focus-visible{outline-offset:-4px;position:relative}
.photos span{background:white;min-width:0;display:block}
.photos small{display:block;color:var(--muted);background:#fff1ee;line-height:2.1;font-size:11px;font-weight:800;letter-spacing:.08em}
.photos span+span small{background:#f1edf9}
img{display:block;object-fit:contain;width:100%;height:auto;aspect-ratio:1}
dl{display:grid;grid-template-columns:repeat(3,1fr);text-align:center;margin:13px 0 10px;line-height:1.32}
dl div+div{border-left:1px dashed #cfbccc}
dt{font-size:12px;color:var(--muted)}
dd{font-size:22px;font-variant-numeric:tabular-nums;font-weight:800}
dd small{font-size:13px;margin-left:2px}
article p{margin:0 14px 14px;padding-top:9px;color:#4a4057;font-size:14px;border-top:1px dashed #dac7d3}
article b{display:block;color:#654589;font-size:12px;margin:0 auto 2px}
article .rating-total b{margin:0}
article .rating-card{margin:12px}
article .rating-note{font-size:12px}
#empty,footer{color:var(--muted);font-size:13px;text-align:center;padding:20px 3px}
#clear{display:block;padding:8px 16px;margin:14px auto;color:var(--ink)}
body:has(dialog[open]){overflow:hidden}
dialog{width:min(94vw,800px,125dvh);max-height:94dvh;padding:0;border:none;border-radius:20px;background:var(--paper);color:inherit;overscroll-behavior:contain}
dialog::backdrop{background:#19112bcf}
dialog article{max-width:none;box-shadow:none}
dialog article header{padding-right:60px;min-height:60px}
dialog .photos{cursor:zoom-out}
#close{position:absolute;right:10px;top:10px;border:var(--border);background:#ffe2e8;width:40px;height:40px;font-size:25px;line-height:1;border-radius:50%}
@media(max-width:800px){
 .tools{display:grid;grid-template-columns:1fr auto;gap:7px 10px;padding:8px 0;background:#fff4ee}
 .tools input{grid-row:1;max-width:none;width:100%}
 fieldset{grid-row:2;grid-column:1}
 fieldset button{min-width:0;padding:5px 2px;font-size:14px}
 output{grid-row:1;grid-column:2}
 .intro{padding:18px 0 10px}.intro p{font-size:12px}
 select{font-size:13px;width:116px;padding:0 2px}
 #grid{gap:18px 12px}
}
@media(max-width:385px){
 .tools{gap:6px}.tools input{font-size:16px;padding:0 6px}
 select{width:105px;font-size:12px}
 h2{font-size:18px}article header{gap:6px;padding-inline:10px}strong{font-size:13px}
}
</style></head>
<body><main>
<header class="intro">
<div class="brand"><svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C8 17 1 13 1 7A6 6 0 0 1 12 4A6 6 0 0 1 23 7C23 13 16 17 12 21Z" fill="#ff7394" stroke="#53253f" stroke-width="1.5"/></svg>婚活リバーサル！</div>
<h1>${ids.length}人のプロフィール</h1>
<p>写真・収入・生活力・対話力で総合評価します。<br>「新登場」「Sランク」などで検索できます。</p>
</header>
<div class="tools">
 <fieldset aria-label="性別"><button value="" aria-pressed="true">全員</button><button value="F" aria-pressed="false">女性</button><button value="M" aria-pressed="false">男性</button></fieldset>
 <input type="search" id="search" aria-label="名前・職業・趣味・初期ランク・IDで検索" placeholder="名前・職業・趣味など" autocomplete="off">
 <select id="sort" aria-label="並べ替え">
  <option value="id">ID順</option><option value="-score">総合点の高い順</option>
  <option value="age">年齢の低い順</option><option value="-age">年齢の高い順</option>
  <option value="height">身長の低い順</option><option value="-height">身長の高い順</option>
  <option value="salary">年収の低い順</option><option value="-salary">年収の高い順</option>
 </select>
 <output aria-live="polite">${ids.length} / ${ids.length}人</output>
</div>
<div id="grid">${ids.map(card).join('\n')}</div>
<div id="empty" hidden>条件に合う人物が見つかりませんでした。<button id="clear">絞り込みを解除</button></div>
<footer>登場人物とプロフィールはすべてゲーム内の架空の設定です。</footer>
</main>
<dialog aria-labelledby="detailName"><button id="close" aria-label="閉じる">×</button><div id="detail"></div></dialog>
<script>
'use strict';
const el = selector => document.querySelector(selector);
const grid = el('#grid'), search = el('#search'), sort = el('#sort');
const dialog = el('dialog'), detail = el('#detail');
const cards = Array.from(grid.children);
const normal = value => value.normalize('NFKC').toLowerCase().replace(/\\s+/g,'');
const text = new Map(cards.map(item => [item, normal(item.textContent)+(+item.dataset.id.slice(1)>32?'新登場':'')]));
let gender = '';
function refresh() {
  const query = normal(search.value);
  const descending = sort.value.startsWith('-');
  const key = sort.value.replace('-','');
  const sorted = cards.slice().sort((a,b) => {
    const diff = key === 'id' ? 0 : (+a.dataset[key] - +b.dataset[key]);
    return (descending ? -diff : diff) || a.dataset.id.localeCompare(b.dataset.id);
  });
  let count=0;
  sorted.forEach((item,i) => {
    item.hidden = !item.dataset.id.startsWith(gender) || !text.get(item).includes(query);
    if (!item.hidden) count++;
    if (grid.children[i] !== item) grid.insertBefore(item,grid.children[i]);
  });
  el('output').textContent = count+' / '+cards.length+'人';
  el('#empty').hidden = count > 0;
  document.querySelectorAll('fieldset button').forEach(btn => btn.setAttribute('aria-pressed',btn.value === gender));
  window.scrollTo(0,0);
}
el('fieldset').onclick = e => { if (e.target.tagName === 'BUTTON') {gender=e.target.value;refresh()} };
search.oninput = sort.onchange = refresh;
const params = new URLSearchParams(location.search);
const initialRank = params.get('rank');
if (initialRank && /^[SABCDEF]$/i.test(initialRank)) {
  search.value = initialRank.toUpperCase() + 'ランク';
  refresh();
} else if(params.has('new')) {
  search.value = '新登場';
  refresh();
}
el('#clear').onclick = () => { gender = search.value = ''; sort.value = 'id'; refresh(); search.focus() };
grid.onclick = e => {
  const photos = e.target.closest('.photos');
  if (!photos) return;
  const copy = photos.closest('article').cloneNode(true);
  copy.querySelector('h2').id='detailName';
  copy.querySelector('.photos').setAttribute('aria-label','閉じる');
  copy.querySelector('.photos').removeAttribute('aria-haspopup');
  detail.replaceChildren(copy);
  dialog.showModal();
};
dialog.onclick = e => { if(e.target === dialog || e.target.closest('#close,.photos')) dialog.close() };
dialog.onclose = () => detail.replaceChildren();
</script></body></html>
`;
new Function(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
assert.equal((html.match(/<article /g)||[]).length, ids.length);
assert.equal((html.match(/<img /g)||[]).length, pictures.size);
fs.writeFileSync(path.join(__dirname, '..', 'profiles.html'), html);
console.log('OK —',ids.length,'profiles matched to',pictures.size,'unique portrait images');
