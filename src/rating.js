// Shared by the game, draw preview and static profile directory.
function ratingAdvice(a){
 if(a.clean<=6&&a.profile>=40)return 'お誘いは多くても、会ったときの身だしなみが惜しいところ。';
 if(a.clean<=6)return '次に会うときは、身だしなみを整える時間を取ってみて。';
 if(a.meeting>=a.profile+6&&a.meeting>=40)return '会ってからが強み。丁寧な身支度や話の聞き方が好印象です。';
 if(a.profile>=a.meeting+9)return '写真や条件で注目されやすい人。初対面では相手の話にも耳を傾けて。';
 if(a.meeting>=41&&a.profile>=40)return '会う前の期待に、当日の気遣いでも応えられる人です。';
 return a.note
}
function ratingPanel(cast,birth){
 const a=assessments[cast];
 if(!a)return '<div class="rating-note">保存したときの初期ランクを引き継いでいます。</div>';
 const old=birth!=null&&birth!==a.rank;
 const parts=a.parts.map((value,i)=>`<span>${ratingLabels[i]}
  <strong>${value}<small>/${a.limits[i]}</small></strong>
  <i style="--fill:${100*value/a.limits[i]}%"></i></span>`);
 const stage=(title,value,cells)=>`<div class="rating-stage">
  <div>${title}<strong>${value}<small>/50</small></strong></div>
  <div class="rating-parts">${cells.join('')}</div></div>`;
 const advice=ratingAdvice(a);
 const legacy=old?'<div class="rating-legacy">保存時の初期ランクは'+RANK[birth]+'のままです。以下は新版での評価です。</div>':'';
 return `<div class="rating-card">${legacy}
  <div class="rating-total"><b>${RANK[a.rank]}ランク</b> ${a.total}点 <span>${a.gender==='M'?'男性':'女性'}総合 ${a.groupSize}人中${a.position}位</span></div>
  ${stage('プロフィール',a.profile,parts.slice(0,4))}
  ${stage('会った印象',a.meeting,parts.slice(4))}
  <div class="rating-note">${advice}</div>
  <details class="rating-habits"><summary>身だしなみと仲人のコメント</summary>
   <div>${a.groomingNote}${advice===a.note?'':'<br>'+a.note}</div>
   <small>ゲーム内の初期評価です。同点は同順位です。</small>
  </details>
 </div>`
}
