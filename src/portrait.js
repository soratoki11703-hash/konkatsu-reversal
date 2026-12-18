// Read the actual play area, including Safari's changing browser chrome.
// Compact layouts handle common heights. Only scale residual overflow (long
// names, large system fonts, or a short viewport), without cropping a button.
function watchPortrait(){
 if(typeof ResizeObserver==='undefined')return;
 const stage=$('stage'),modal=$('dialog');
 let page;
 function fit(){
  const available=stage.clientHeight-parseFloat(getComputedStyle(stage).paddingBottom);
  const adjust=(node,height)=>{
   if(!node||!node.offsetHeight)return;
   const factor=Math.min(1,Math.max(1,height)/node.offsetHeight);
   if(factor<1)node.style.setProperty('--fit',factor);
   else node.style.removeProperty('--fit')
  };
  if(document.body.classList.contains('end'))page?.style.removeProperty('--fit');
  else adjust(page,available);
  if(modal.open){
   const body=getComputedStyle(document.body);
   const safe=parseFloat(body.paddingTop)+parseFloat(body.paddingBottom);
   adjust(modal,document.documentElement.clientHeight-safe-24)
  }
 }
 const observer=new ResizeObserver(fit);
 function track(){
  if(page!==stage.firstElementChild){
   if(page)observer.unobserve(page);
   page=stage.firstElementChild;
   if(page)observer.observe(page)
  }
  fit()
 }
 observer.observe(stage);
 observer.observe(modal);
 new MutationObserver(track).observe(stage,{childList:true});
 window.addEventListener('resize',fit);
 track()
}
watchPortrait();
