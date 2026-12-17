const $=id=>document.getElementById(id);
const paths={
 zoom:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15.4 15.4L21 21M7 10h6M10 7v6",
 help:"M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3h.01 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
 mute:"M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6",
 sound:"M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8m3-11q7 7 0 14",
 time:"M12 6v6l4 2 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
 next:"M5 12h14m-6-6 6 6-6 6", home:"M2 11 12 3l10 8m-17-2v12h5v-7h4v7h5V9",
 user:"M4 21v-3a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v3M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
 mail:"M2 5h20v14H2z M2 5l10 8L22 5",
 close:"M5 5l14 14 M5 19 19 5",
 check:"M4 12l5 5L20 6", settings:"M2 7h8m5 0h7M2 17h12m4 0h4M14 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
 yen:"M5 3l7 9 7-9M5 12h14M5 16h14m-7-4v9",
 save:"M12 3v11m-5-5 5 5 5-5 M4 15v6h16v-6", tip:"M8 16v-2a7 7 0 1 1 8 0v2zm1 4h6",
 up:"M5 12l7-7 7 7M12 5v15",down:"M5 12l7 7 7-7M12 19V4"
}
const icon=k=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const heart='<svg class="love" viewBox="0 0 64 60" aria-hidden="true"><path fill="#ff5688" stroke="#fff8e9" stroke-width="4" d="M32 56C21 47 3 35 3 20C3 4 22 -3 32 12C42 -3 61 4 61 20C61 35 43 47 32 56Z"/><path fill="none" stroke="white" stroke-width="4" stroke-linecap="round" d="M11 20Q12 12 19 12"/></svg>';
const btn=(a,name,c='',disable=false,more="")=>`<button class="${c}" data-a="${a}" ${disable?'disabled':''} ${more}>${name}</button>`;
const key=(a,name,c='',disabled=false)=>btn(a,name,'btn '+c,disabled);
