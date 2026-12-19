export function mountSky(panel, content, awards, select) {
  const lens = document.createElement('div');
  lens.className = 'tower-stars';
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1000;
  lens.append(canvas);
  const hint = document.createElement('p');
  hint.textContent = '轻点金色星星，翻看阿鱼的高光时刻';
  content.prepend(lens, hint);
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const points = [[19,45],[32,51],[46,44],[62,34],[76,47],[65,61],[46,64],[27,72]];
  const links = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,2],[6,7],[7,1]];
  let active = 0, near = -1, frame, last = -100;
  const stars = awards.map((award,i) => {
    const button = document.createElement('button');
    button.textContent = '✦';
    button.setAttribute('aria-label',award.title);
    button.style.left = points[i][0]+'%';
    button.style.top = points[i][1]+'%';
    button.onclick = () => {
      active = i;
      stars.forEach((s,j)=>s.setAttribute('aria-pressed',String(i===j)));
      select(award);
      paint(last);
    };
    lens.append(button);
    return button;
  });
  const dust = Array.from({length:1450},(_,i)=>{
    const x = Math.random()*1000;
    const y = i<850 ? Math.random()*1000 : 895-.83*x+(Math.random()+Math.random()-1)*210;
    return {x,y,r:.4+Math.random()**4*2.3,phase:Math.random()*6};
  });
  function paint(ms) {
    const t = reduced.matches ? 0 : ms/1000;
    ctx.clearRect(0,0,1000,1000);
    ctx.save();
    ctx.translate(500,500);
    ctx.rotate(.025*Math.sin(t*.09));
    ctx.translate(-500,-500);
    dust.forEach(({x,y,r,phase},i)=>{
      ctx.globalAlpha=.58+.35*Math.sin(t*(.5+phase*.14)+i);
      ctx.fillStyle=['#d2efff','#ffe6b2','#ffffff'][i%3];
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    });
    ctx.restore();
    for(const [a,b] of links) {
      const bright = [a,b].includes(near<0?active:near);
      ctx.strokeStyle=bright?'#ffdf9aca':'#d0e4ff59';
      ctx.lineWidth=bright?2.8:1.6;
      ctx.beginPath();ctx.moveTo(points[a][0]*10,points[a][1]*10);
      ctx.lineTo(points[b][0]*10,points[b][1]*10);ctx.stroke();
    }
    for(let i=0;i<72;i++){
      const a=i*Math.PI/36;
      ctx.strokeStyle='#fdd89c99';ctx.lineWidth=2;
      const r=i%6?475:458;
      ctx.beginPath();ctx.moveTo(500+r*Math.cos(a),500+r*Math.sin(a));
      ctx.lineTo(500+486*Math.cos(a),500+486*Math.sin(a));ctx.stroke();
    }
  }
  lens.onpointermove = event => {
    const box=lens.getBoundingClientRect();
    const x=(event.clientX-box.left)*100/box.width,y=(event.clientY-box.top)*100/box.height;
    near=points.findIndex(([a,b])=>Math.hypot(x-a,y-b)<9);
    paint(last);
  };
  lens.onpointerleave=()=>{near=-1;paint(last)};
  function tick(now){
    if(now-last>42){last=now;paint(now)}
    frame=requestAnimationFrame(tick);
  }
  const sync=()=>{
    cancelAnimationFrame(frame);
    if(!document.hidden && !reduced.matches) frame=requestAnimationFrame(tick);
  };
  stars[0].click();
  sync();
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  panel.addEventListener('close',()=>{
    cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange',sync);
    reduced.removeEventListener('change',sync);
  },{once:true});
}
