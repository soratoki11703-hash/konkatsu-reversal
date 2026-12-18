const fs=require('node:fs');
const path=require('node:path');
const input=name=>fs.readFileSync(path.join(__dirname,'..','src',name),'utf8').trimEnd();
const illustrations=['confession','proposal','chapel','return','hands','ring','letter','roses'].map(name=>{
 const image=fs.readFileSync(path.join(__dirname,'..','src','scenes',name+'.webp')).toString('base64');
 return '.film-art-'+name+'{background-image:url(data:image/webp;base64,'+image+')}';
}).join('\n');
const script=[
 'data.js','engine.js','art.js','anime.js','gacha.js','score.js','cinema.js','ui.js'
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
${input('cinema.css')}
${illustrations}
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
/* 結果画面のリンク設定。空欄ならボタンを表示しません。 */
const LINKS = { name: "", line: "", site: "" };
(()=>{
"use strict";

${script}


})();
</script>
</body></html>
`;
fs.writeFileSync(path.join(__dirname,'..','index.html'),html);
