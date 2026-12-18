// One context for short effects and the two story scores. Only create it on interaction.
let playedSound=null;
const activeSounds=new Set(),noiseBuffers=new WeakMap();
const effectGain=1.5; // Leave headroom for the layered capsule and shutter transients.
function audioContext(){
 if(!audioEnabled||document.hidden)return null;
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!playedSound&&!Audio)return null;
 const ctx=playedSound||=new Audio();
 if((ctx.state==='suspended'||ctx.state==='interrupted')&&!ctx.startRendering)ctx.resume().catch(()=>{});
 return ctx
}
function stopSounds(){
 for(const source of activeSounds)source.stop();
 activeSounds.clear()
}
// A local noise bed for plastic, air and shutter transients. Never advance a game roll.
function noiseBuffer(ctx){
 if(!noiseBuffers.has(ctx)){
  const buf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
  const data=buf.getChannelData(0),random=prng(1936);
  for(let i=0;i<data.length;i++)data[i]=random()*2-1;
  noiseBuffers.set(ctx,buf)
 }
 return noiseBuffers.get(ctx)
}
function playEffect(compose){
 try{
  const ctx=audioContext();
  if(!ctx)return;
  const start=ctx.currentTime,hz=note=>440*2**((note-69)/12);
  // Schedule the entire gesture on the audio clock, including its quiet gaps.
  function voice(source,output,at,length,peak,attack,pan){
   const t=start+at,end=t+length,g=ctx.createGain();
   g.gain.setValueAtTime(0,t);
   g.gain.linearRampToValueAtTime(peak*effectGain,t+attack);
   g.gain.exponentialRampToValueAtTime(peak*effectGain*.002,end);
   g.gain.linearRampToValueAtTime(0,end+.004);
   output.connect(g);
   if(pan&&ctx.createStereoPanner){
    const p=ctx.createStereoPanner();p.pan.value=pan;g.connect(p).connect(ctx.destination)
   }else g.connect(ctx.destination);
   source.onended=()=>{activeSounds.delete(source);source.disconnect()};
   source.start(t);source.stop(end+.005);activeSounds.add(source)
  }
  function tone(at,from,to,length,peak,wave='sine',pan=0,attack=.003){
   const o=ctx.createOscillator();o.type=wave;
   o.frequency.setValueAtTime(from,start+at);
   if(from!==to)o.frequency.exponentialRampToValueAtTime(to,start+at+length*.72);
   voice(o,o,at,length,peak,attack,pan)
  }
  function air(at,from,to,length,peak,attack=.002,pan=0){
   const source=ctx.createBufferSource(),f=ctx.createBiquadFilter();
   source.buffer=noiseBuffer(ctx);f.type='bandpass';f.Q.value=1.1;
   f.frequency.setValueAtTime(from,start+at);
   f.frequency.exponentialRampToValueAtTime(to,start+at+length*.8);
   source.connect(f);voice(source,f,at,length,peak,attack,pan)
  }
  function bell(at,note,length,peak,pan=0){
   const f=hz(note);
   tone(at,f,f,length,peak,'sine',pan);
   tone(at,f*2.012,f*2.003,length*.62,peak*.29,'sine',pan);
   tone(at,f*3.98,f*3.98,length*.22,peak*.12,'sine',-pan)
  }
  function chord(at,notes,length,peak){
   notes.forEach((n,i)=>tone(at+i*.012,hz(n),hz(n),length,peak,'triangle',i%2?.32:-.32,.028))
  }
  compose({tone,air,bell,chord})
 }catch{
  // The game remains playable in browsers that block Web Audio.
 }
}

function sound(kind,combo=1){
 playEffect(({tone,air,bell,chord})=>{
  function flourish(at){
   [72,76,79,84,88].forEach((n,i)=>bell(at+i*.073,n,i===4?.62:.32,.082,i%2?.26:-.26));
   chord(at+.29,[48,60,67],.62,.055)
  }
  switch(kind){
   case 'tick':
    tone(0,790,520,.071,.055,'triangle');tone(.009,1060,810,.055,.023);break;
   case 'start':
    bell(0,72,.21,.076);bell(.075,79,.31,.082);break;
   case 'photo':case 'photoUp':
    // Two curtains of a camera shutter, then a glint on the new portrait.
    air(0,3700,900,.075,.38);tone(0,530,180,.077,.13,'triangle');
    air(.083,1450,5100,.093,.34);tone(.083,930,530,.05,.083,'triangle');
    if(kind==='photoUp')flourish(.19);
    else bell(.18,83,.39,.066);
    break;
   case 'high':{
    const root=[72,74,76][Math.min(2,Math.max(0,combo-1))];
    bell(0,root,.18,.077);bell(.082,root+7,.35,.085);
    if(combo>=3)bell(.166,root+12,.43,.055);
    break
   }
   case 'low':
    tone(0,392,322,.17,.068,'triangle');tone(.092,294,246,.21,.061);break;
   case 'rankUp':flourish(0);break;
   case 'match':case 'ring':
    chord(.045,[53,60,69],.88,.049);
    [72,77,81,84].forEach((n,i)=>bell(i*.107,n,.65,.078,i%2?.3:-.3));
    if(kind==='ring'){chord(.59,[48,55,64,71],1.1,.051);bell(.6,88,1.24,.083)}
    break
  }
 })
}
