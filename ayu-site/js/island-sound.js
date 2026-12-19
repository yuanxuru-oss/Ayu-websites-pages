// Original 16-bar island theme. Start only from a user gesture.
const chords = [[48,55,64,71],[43,50,59,62],[45,52,60,67],[41,48,57,64],
  [50,57,65,72],[43,50,59,65],[40,47,55,62],[45,52,60,64],
  [41,48,57,64],[43,50,59,67],[40,47,55,62],[45,52,60,67],
  [50,57,65,69],[43,50,59,65],[48,55,62,64],[43,50,59,62]];
const tune = [[76,79,81,79],[74,0,71,74],[72,76,79,0],[69,0,67,0],
  [77,76,74,69],[71,74,79,0],[76,0,74,71],[72,0,0,0],
  [69,72,76,79],[81,79,74,0],[71,74,76,79],[84,0,81,76],
  [77,74,72,69],[71,74,79,77],[76,72,0,0],[0,0,67,71]];

// Mixkit — Campfire crackles, item 1330. Reuse the recording across visits.
function ovenSound(ctx, master) {
  const audio=new Audio('./assets/campfire-crackles-1330.mp3');
  audio.loop=true;
  const gain=ctx.createGain();
  gain.gain.value=0;
  ctx.createMediaElementSource(audio).connect(gain).connect(master);
  let pause;
  return active=>{
    clearTimeout(pause);
    gain.gain.setTargetAtTime(active ? .54 : 0,ctx.currentTime,active ? .24 : .055);
    if(active) {
      if(audio.paused) audio.play().catch(()=>{});
    } else pause=setTimeout(()=>audio.pause(),350);
  };
}

export function initIslandSound(){
  const panel=document.querySelector('#soundPanel');
  const music=panel.querySelector('#musicOn'), shore=panel.querySelector('#shoreOn');
  const volume=panel.querySelector('#isleVolume'), still=panel.querySelector('#quietMotion');
  const fields=[music,shore,volume,still], key='ayu-sound-1';
  try {
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved) for(const field of fields) {
      if(field===volume) volume.value=saved[field.id];
      else field.checked=!!saved[field.id];
    }
  } catch {}
  const system=matchMedia('(prefers-reduced-motion: reduce)');
  let preference = still.checked;
  function motion(){
    still.disabled=system.matches;
    still.checked=system.matches || preference;
    document.body.classList.toggle('still-isle',system.matches || still.checked);
    document.dispatchEvent(new Event('isle-motion'));
  }
  motion();
  system.addEventListener('change',motion);
  let ctx, master, song, ocean, cinema=false, onIsland=false, next=0, beat=0, timer;
  const room=document.querySelector('#room');
  let fire;
  const baking=()=>room.open && room.dataset.scene==='bakery';
  const muted=()=>cinema || document.hidden || (!music.checked && !((onIsland || baking()) && shore.checked)) || !Number(volume.value);
  function mix(){
    if(!ctx)return;
    const t=ctx.currentTime;
    master.gain.setTargetAtTime(muted()?0:Number(volume.value)/100,t,.16);
    song.gain.setTargetAtTime(music.checked?1:0,t,.09);
    const inside=baking();
    ocean.gain.setTargetAtTime(!inside && onIsland && shore.checked?1:0,t,.12);
    const burning=inside && shore.checked && !muted();
    if(burning && !fire) fire=ovenSound(ctx,master);
    fire?.(burning);
    clearTimeout(timer);
    if(muted()) timer=setTimeout(()=>ctx.suspend(),850);
    else if(ctx.state==='suspended') ctx.resume().catch(()=>{});
  }
  function note(bus,hz,time,len,level,slide=0){
    const osc=ctx.createOscillator(), gain=ctx.createGain();
    osc.frequency.setValueAtTime(hz,time);
    if(slide)osc.frequency.linearRampToValueAtTime(hz+slide,time+len);
    gain.gain.setValueAtTime(0,time);
    gain.gain.linearRampToValueAtTime(level,time+.018);
    gain.gain.exponentialRampToValueAtTime(.0001,time+len);
    osc.connect(gain).connect(bus);osc.start(time);osc.stop(time+len+.01);
  }
  function schedule(){
    if(ctx.state!=='running'||muted())return;
    next=Math.max(next,ctx.currentTime+.025);
    while(next<ctx.currentTime+.16){
      const bar=Math.floor(beat/8), step=beat%8;
      if(music.checked){
        const root=chords[bar][[0,2,1,3,0,2,1,3][step]];
        const hz=440*2**((root-69)/12);
        note(song,hz,next,1.25,step%4===0?.17:.068);
        note(song,hz*2,next,.35,.022);
        const lead=tune[bar][step/2];
        if(lead) note(song,440*2**((lead-69)/12),next,1.5,.098);
      }
      if(onIsland && shore.checked && beat%32===4){
        note(ocean,1540,next,.16,.029,420);note(ocean,1780,next+.21,.23,.02,-300);
      }
      next+=.35;beat=(beat+1)%128;
    }
  }
  function start(){
    if(ctx){mix();return;}
    if(!window.AudioContext){panel.querySelector('p').textContent='此浏览器不支持小岛音频。';return;}
    ctx=new AudioContext(); master=ctx.createGain();song=ctx.createGain();ocean=ctx.createGain();
    master.gain.value=ocean.gain.value=0;
    song.connect(master);ocean.connect(master);master.connect(ctx.destination);
    const noise=ctx.createBufferSource(), buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);
    const wave=buffer.getChannelData(0);
    for(let i=0;i<wave.length;i++)wave[i]=Math.random()*2-1;
    noise.buffer=buffer;noise.loop=true;
    const filter=ctx.createBiquadFilter(), swell=ctx.createGain(), tide=ctx.createOscillator(), depth=ctx.createGain();
    filter.frequency.value=730;swell.gain.value=.16;depth.gain.value=.11;tide.frequency.value=.142;
    tide.connect(depth).connect(swell.gain);noise.connect(filter).connect(swell).connect(ocean);
    noise.start();tide.start();mix();setInterval(schedule,95);
  }
  document.querySelector('#openSound').onclick=()=>{start();panel.showModal();};
  document.querySelector('#confirmBoarding').addEventListener('click',start,{once:true});
  for(const field of fields) field.oninput=()=>{
    if(field===still) preference=still.checked;
    try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(fields.map(f=>[f.id,f===volume?f.value:f===still?preference:f.checked]))));}catch{}
    if(field===still)motion();
    if(ctx)mix();
  };
  new IntersectionObserver(([entry])=>{onIsland=entry.isIntersecting;mix();},{threshold:.1}).observe(document.querySelector('#islandStage'));
  document.addEventListener('cinema-change',e=>{cinema=e.detail;mix();});
  new MutationObserver(mix).observe(room,{attributes:true,attributeFilter:['open','data-scene']});
  document.addEventListener('visibilitychange',mix);
}
