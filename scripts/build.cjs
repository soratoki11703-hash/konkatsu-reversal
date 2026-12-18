const fs=require('node:fs');
const path=require('node:path');
const input=name=>fs.readFileSync(path.join(__dirname,'..','src',name),'utf8').trimEnd();
const illustrations={};
for(const name of ['scenes','poses']){
 const dir=path.join(__dirname,'..','src',name);
 for(const file of fs.readdirSync(dir).filter(f=>/^[\w-]+\.webp$/.test(f)).sort()){
  const key=path.basename(file,'.webp');
  if(illustrations[key])throw Error('Duplicate illustration '+key);
  illustrations[key]='data:image/webp;base64,'+fs.readFileSync(path.join(dir,file)).toString('base64')
 }
}
const script='const illustrations='+JSON.stringify(illustrations)+';\n'+[
 'data.js','engine.js','art.js','anime.js','sfx.js','rating.js','gacha.js','score.js','illustration.js','cinema.js','ui.js','portrait.js'
].map(input).join('\n\n');
new Function(script);
const html=`<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#171740">
<title>婚活リバーサル！｜180日間の婚活シミュレーション</title>
<style>
${input('style.css')}
${input('gacha.css')}
${input('rating.css')}
${input('cinema.css')}
${input('portrait.css')}
${input('date-fit.css')}
</style>
</head>
<body>
<div id="sky" aria-hidden="true"></div>
<div id="scrim"></div>
<header id="head"></header>
<main id="stage"></main>
<dialog id="dialog" aria-labelledby="dialogtitle"></dialog>
<dialog id="cinema" aria-label="二人の記念日"></dialog>
<div id="toast" aria-live="polite"></div>
<script>
/* 結果画面のリンク設定。ゲームの成績や入力内容は送信しません。 */
const LINKS = { name: "ホンキ婚", site: "https://honkikon.com/", line: "https://liff.line.me/2010765898-Hmr4ouh4?source=OFFICIAL", booking: "https://reserve.honkikon.com/reserve" };
(()=>{
"use strict";

${script}


})();
</script>
</body></html>
`;
fs.writeFileSync(path.join(__dirname,'..','index.html'),html);
// Share the same profiles across the game, sample draws and portrait directory.
require('./preview.cjs');
require('./profiles.cjs');
require('./couples.cjs');
