// Original eight-second cues. The opening phrase returns a major third higher on the rooftop.
function scoreCinema(engaged){
 if(!audioEnabled)return;
 try{
  const ctx=playedSound||=new (window.AudioContext||window.webkitAudioContext)();
  if(ctx.state==='suspended'&&!ctx.startRendering)ctx.resume().catch(()=>{});
  const random=prng(427),bus=ctx.createGain(),master=ctx.createGain();
  const noise=(seconds,decay)=>{
   const buf=ctx.createBuffer(2,Math.round(ctx.sampleRate*seconds),ctx.sampleRate);
   for(let ch=0;ch<2;ch++){
    const samples=buf.getChannelData(ch);
    let low=0;
    for(let i=0;i<samples.length;i++){
     low+=.21*(2*random()-1-low);
     samples[i]=low*(decay?Math.exp(-6*i/samples.length):1)
    }
   }
   return buf
  };
  const room=ctx.createConvolver(),wet=ctx.createGain();
  room.buffer=noise(1.92,true);wet.gain.value=.58;
  bus.connect(room).connect(wet).connect(master);
  bus.connect(master).connect(ctx.destination);
  const air=noise(engaged ? .25 : 8,false);
  const start=ctx.currentTime;
  master.gain.setValueAtTime(1,start+7.06);
  master.gain.linearRampToValueAtTime(0,start+8);
  let pending=0;
  function soundSource(source,at,envelope,decay=0){
   const volume=ctx.createGain(),t=start+at;
   volume.gain.setValueAtTime(0,t);
   for(const [offset,value] of envelope)volume.gain.linearRampToValueAtTime(value,t+offset);
   const end=t+envelope[envelope.length-1][0];
   if(decay)volume.gain.setTargetAtTime(0,end,decay);
   source.connect(volume).connect(bus);
   source.onended=()=>{
    activeSounds.delete(source);
    if(--pending===0)master.disconnect()
   };
   source.start(t);source.stop(Math.min(start+8,end+7*decay));
   pending++;activeSounds.add(source);
  }
  function breath(at,envelope){
   const source=ctx.createBufferSource();source.buffer=air;
   soundSource(source,at,envelope)
  }
  const hz=note=>440*2**((note-69)/12);
  // Felt hammer, stretched upper partials and a slightly detuned second string.
  function piano(at,note,velocity=1){
   const pitch=hz(note),amp=.050*velocity;
   breath(at,[[.007,amp*.56],[.04,amp*.1],[.105,0]]);
   [1,.51,.33,.14,.16,.081,.037,.033,.55,.42,.32,.17].forEach((weight,i)=>{
    const o=ctx.createOscillator(),n=i%8+1;
    const freq=pitch*n*(1+.00011*(n*n-1)+(i>=8 ? .0021 : 0));
    o.frequency.setValueAtTime(freq*1.002,start+at);
    o.frequency.setTargetAtTime(freq,start+at,.017);
    const peak=amp*weight*(n===1?1:velocity),attack=.003+.003*random();
    const tau=1.13/(.7+pitch/830)/(1+(n-1)*.32);
    soundSource(o,at,[[attack,peak*1.35],[.041,peak]],tau)
   })
  }
  if(engaged){
   // Two desks of muted strings, gently widening in pitch as the case opens.
   const timbre=ctx.createPeriodicWave(new Float32Array(16),new Float32Array([0,1,.7,.47,.31,.24,.2,.15,.11,.07,.06,.05,.04,.025,.02,.02]));
   function strings(at,notes,span){
    for(const note of notes)for(const side of [-1,1]){
     const o=ctx.createOscillator();o.setPeriodicWave(timbre);o.frequency.value=hz(note);
     const drift=random()*6;
     for(let i=0;i<=span*18;i++)o.detune.linearRampToValueAtTime(side*6+(3+i*.13)*Math.sin(i*(1.44+drift*.07)+drift),start+at+i/18);
     soundSource(o,at,[[span*.46,.017],[span*.71,.026],[span,0]])
    }
   }
   strings(.17,[48,55,64,71],3.1);strings(2.42,[50,57,64,66],2.96);
   strings(4.85,[43,55,59,62,69],3.15);
   [[.12,48,.66],[.49,55,.48],[.84,62,.55],[1.12,79,.97],[1.18,64,.51],[1.94,78,.72],
    [2.52,50,.74],[2.62,76,.83],[2.99,57,.55],[3.27,66,.46],[3.59,69,.56],
    [3.8,74,.9],[3.88,81,.38],[3.98,86,.22],[4.12,90,.15],[4.91,76,.7],[5.32,78,.78],
    [5.8,43,.79],[5.84,79,1],[5.95,50,.54],[6.07,59,.59],[6.22,62,.57],[6.48,69,.53],[6.82,74,.71]].forEach(a=>piano(...a))
  }else{
   breath(0,[[.64,.022],[2.75,.009],[4.18,.019],[5.75,.008],[7.35,.017],[8,0]]);
   [[.39,44,.58],[.68,51,.48],[.97,58,.47],[1.12,75,.93],[1.24,60,.47],[2.12,74,.7],
    [2.72,46,.59],[2.83,72,.74],[3.13,53,.45],[3.52,62,.51],[3.96,68,.42],
    [4.31,48,.6],[4.37,70,.91],[4.8,55,.45],[5.13,63,.47],[5.62,72,.65],
    [6.28,39,.66],[6.34,70,.82],[6.47,46,.4],[6.63,55,.47],[6.92,65,.4],[7.14,67,.59]].forEach(a=>piano(...a))
  }
 }catch{}
}
