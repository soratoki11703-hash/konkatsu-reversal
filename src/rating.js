// Shared by the game, draw preview and static profile directory.
function ratingPanel(cast,birth){
 const a=assessments[cast];
 if(!a||birth!=null&&birth!==a.rank){
  return '<div class="rating-note">保存したときの初期ランクを引き継いでいます。</div>'
 }
 const parts=a.parts.map((value,i)=>`<span>${ratingLabels[i]}
  <strong>${value}<small>/${ratingLimits[i]}</small></strong>
  <i style="--fill:${100*value/ratingLimits[i]}%"></i></span>`).join('');
 return `<div class="rating-card">
  <div class="rating-total">初期総合 <b>${RANK[a.rank]}ランク</b>　${a.total}点</div>
  <div class="rating-parts">${parts}</div>
  <div class="rating-note">${a.note}</div>
 </div>`
}
