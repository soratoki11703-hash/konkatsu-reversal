const fs=require("fs");
const input=f=>fs.readFileSync(__dirname+"/../src/"+f,"utf8");
const script=["data.js","engine.js","art.js","anime.js","ui.js"].map(input).join("\n");
new Function(script)
fs.writeFileSync(__dirname+"/../index.html",`<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#171740">
<title>婚活リバーサル！｜180日間の婚活シミュレーション</title>
<style>${input('style.css')}</style>
</head>
<body>
<canvas id="sky" aria-hidden="true"></canvas>
<div id="scrim"></div>
<header id="head"></header>
<main id="stage"></main>
<dialog id="dialog" aria-labelledby="dialogtitle"></dialog>
<div id="toast" aria-live="polite"></div>
<script>
/* 結果画面のリンク設定。空欄ならボタンを表示しません。 */
const LINKS = { name: "", line: "", site: "" };
(()=>{
"use strict";
${script}
})();
</script>
</body></html>`);

