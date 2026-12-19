// Foot positions use the map illustration's 800 × 446 coordinate system.
const locals = [
  {
    name:'小芦', moment:'letter', aside:'再看看地址，差点把信送去对岸啦。',
    night:'夜班的信，明早第一趟送。', shop:'post-office', line:'今天的风，刚好能把信送到桥那头。',
    path:[[626,89],[658,119],[610,151],[580,165],[551,179],[537,210],[512,216]], speed:10,
    art:`<path fill="#609c84" d="M18 67l6-29h18l5 27-11 4-5-7-3 7z"/>
    <path fill="#a7d886" d="M14 40Q5 36 9 24Q5 6 18 8q8 0 9 10l9-1Q40 3 50 8q9 4 5 17 6 18-19 18z"/>
    <path fill="#fffbe0" d="M13 23Q9 10 18 12t6 11zm26-1q1-13 9-11t4 12z"/>
    <path d="M21 18v2m28-3v2M17 31q15 5 29-1M26 45v16m12-16v16"/>
    <path fill="#f5c14c" d="M16 43l31 17-10 4-25-17z"/><rect x="33" y="53" width="19" height="14" rx="3" fill="#f09b4e"/><path d="M34 56l8 6 9-6"/> `
  },
  {
    name:'麦麦', moment:'sniff', aside:'闻到了吗？这一炉加了点蜂蜜。',
    night:'留了一只小面包，给晚归的人。', shop:'bakery',line:'我闻到面包香了！要一起去吗？',
    path:[[474,284],[457,291],[430,284],[410,271],[385,278],[339,278],[301,272],[270,262]], speed:12,
    art:`<path fill="#ffe5bd" d="M16 43Q3 33 19 25Q8 2 17 1q6-1 12 20h7Q39 0 46 2q8 1 0 23 19 19-9 21Z"/>
    <path d="M18 9l5 11m21-10-3 10" stroke="#e6937d"/>
    <path d="M25 31v3m18-4v3m-12 3 4 2 3-3"/>
    <path fill="#df7055" d="M23 45h17l12 21q-17 6-38 0Z"/>
    <path stroke="#ffedbd" d="M21 53l22-1M19 60l28-1"/>
    <path fill="#dd9540" d="M37 52Q51 24 57 36T43 59Z"/><path d="M49 40l6 3m-10 3 6 3" stroke="#ffecb6"/>`
  },
  {
    name:'墨仔', moment:'sit', aside:'嘘……我在等下一场。其实也没在等什么。',
    night:'今晚的星星，比银幕上的还多。',line:'今晚露天影院开场，记得来找我呀！',
    path:[[163,286],[154,283],[193,300],[215,285],[239,240],[281,198],[345,185]],speed:9,
    art:`<path fill="#365778" d="M18 42Q4 37 12 19T43 8q14 6 9 27L41 45Z"/>
    <ellipse cx="37" cy="25" rx="12" ry="13" fill="#fff7df"/><circle cx="41" cy="24" r="4" fill="#372e39"/>
    <path fill="#f7c050" d="M52 24l12 6-13 3z"/><path fill="#edb442" d="M20 43h22l3 24H18Z"/>
    <path fill="#55bbb1" d="M14 40h32v8H16L3 56l3-10Z"/><path d="M13 11Q12 2 5 4m11 5q2-7 6-6M26 53l10 9m-11-2 10-7"/>`
  },
  {
    name:'栗子', moment:'wave', aside:'嘿！收摊前再尝一口蜂蜜吧。',
    night:'小摊收好啦，明天见！', shop:'market', line:'市集收摊前，来挑一罐蜂蜜吧！',
    path:[[475,208],[446,222],[413,204],[388,194],[345,185]], speed:10,
    art:`<path fill="#efad54" d="M21 41h23l6 26H15z"/>
    <path fill="#c38255" d="M12 21C-3 7 20 0 22 13Q32 9 43 13C47 0 67 10 53 22Q64 46 33 46T12 21Z"/>
    <ellipse fill="#ffe6bf" cx="33" cy="34" rx="11" ry="8"/>
    <path d="M22 24v2m22-2v2m-14 6h6l-3 3zM20 50l26 1"/><path fill="#75b79c" d="M26 53h14v9H26z"/>`
  },
  {
    name:'松松', moment:'sketch', aside:'这片叶子的形状，我要画下来。',
    night:'今晚想画一盏会发光的橡果灯。', ownArms:true, line:'创作小屋的画纸上，藏着一颗橡果。',
    path:[[204,188],[218,201],[234,225],[273,260],[318,274],[368,277]], speed:12,
    art:`<path fill="#cf7540" d="M32 67C4 76-8 30 10 27C24 24 26 46 14 46Q13 53 29 51Z"/>
    <path stroke="#ffce88" d="M17 64Q2 54 7 39Q10 32 15 36"/>
    <path fill="#71bca7" d="M25 41Q16 50 19 66Q32 72 49 66L44 41Z"/>
    <g fill="#e69956"><circle cx="19" cy="14" r="9"/><circle cx="50" cy="14" r="9"/>
    <path d="M12 29C12 5 55 4 56 28C69 49 8 55 10 34Z"/></g>
    <path fill="#fff0c5" stroke="none" d="M12 34Q16 25 27 34Q34 28 41 34Q55 25 56 35C55 47 11 50 12 34"/>
    <path stroke="#a65334" d="M30 14l1 6m6-6-1 6"/>
    <path stroke-width="4" d="M24 27v2m20-2v2m-11 5h2"/>
    <path stroke-width="1.7" d="M30 37q4 4 8 0"/>
    <path stroke="#ef956f" d="M17 35h4m26 0h4"/>
    <path fill="#efab51" d="M29 55Q35 76 43 55Z"/><path fill="#985739" d="M27 56Q35 44 45 56Z"/><path d="M36 51l2-4"/>
    <path fill="#eda45f" d="M20 52q12 0 10 8t-10-2m27-6q-10 2-7 8t9-3"/>`
  },
  {
    name:'冰豆', moment:'look', aside:'站在这里，刚好能看见塔尖。',
    night:'刚才有颗星星，从塔尖滑下去了。', ownArms:true, line:'高光塔里，每一枚奖章都有故事。',
    path:[[141,111],[160,122],[212,126],[250,144],[281,169],[291,195]], speed:9,
    art:`<path fill="#486989" d="M16 42Q0 48 4 62Q10 64 20 52M49 41Q62 43 63 30Q53 26 46 37"/>
    <path fill="#486989" d="M11 30C11 1 54 0 55 30L54 44C65 79 1 79 12 44Z"/>
    <path fill="#fff8de" stroke="none" d="M16 31C16 17 27 16 33 23C42 14 51 21 50 32C49 40 46 39 49 50C56 72 10 72 17 50Q19 42 16 31Z"/>
    <path fill="#78cfbf" d="M14 18Q15 4 32 6Q47 5 51 16Q31 12 14 18Z"/>
    <circle fill="#ffd15e" cx="31" cy="5" r="4"/>
    <path stroke-width="4" d="M25 29v2m16-2v2"/>
    <path stroke="#f3a490" stroke-width="3.5" d="M20 35h3m20 0h3"/>
    <path fill="#ffb843" stroke-width="2" d="M27 35Q33 29 39 35Q33 42 27 35Z"/>
    <path fill="#ef8266" d="M43 47l9 12-8 3-6-14Z"/>
    <path fill="#ef8266" d="M12 40Q32 46 54 40L55 47Q35 54 11 47Z"/>
    <circle fill="#ffda69" cx="39" cy="48" r="4"/>`
  }
];

export function initResidents() {
  const art = document.querySelector('#islandArt');
  const bubble = document.createElement('span');
  bubble.className = 'isle-chat';
  bubble.setAttribute('role','status');
  art.append(bubble);
  let timeout, speaker;
  const actors = locals.map((person,index) => {
    const button = document.createElement('button');
    button.className = 'isle-resident';
    button.setAttribute('aria-label','和'+person.name+'打招呼');
    button.innerHTML = `<svg viewBox="0 0 66 90" aria-hidden="true" fill="none" stroke="#48352d" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">
      <ellipse cx="32" cy="84" rx="23" ry="4" fill="#6c462f55" stroke="none"/>
      <path class="foot-a" d="M24 65l-1 16h7"/><path class="foot-b" d="M39 65l2 16h6"/>
      <g class="body-art">${person.ownArms ? '' : '<path d="M21 47l-10 12m30-10 11 10"/>'}${person.art}</g></svg>`;
    const props = {
      letter:'<rect x="23" y="43" width="31" height="20" rx="3" fill="#fff6d8"/><path d="M24 45l14 10 15-10"/>',
      sketch:'<rect x="22" y="45" width="26" height="23" rx="3" fill="#fff6d8"/><path stroke="#53977b" d="M29 60l10-7"/><path stroke="#cc7438" stroke-width="5" d="M40 58l16-16"/>'
    };
    if (props[person.moment]) button.querySelector('svg').insertAdjacentHTML('beforeend',
      `<g class="moment-prop">${props[person.moment]}</g>`);
    art.append(button);
    const start = [5,3,2][index] ?? 0;
    button.hidden = !start;
    const actor = {button,person,index:start,dir:index===1 || index===2 ? -1 : 1,wait:1+index,...position(person.path[start])};
    button.onclick = () => {
      speaker = actor;
      const portrait = button.querySelector('svg').cloneNode(true);
      portrait.setAttribute('viewBox','3 -3 58 58');
      portrait.classList.add('chat-portrait');
      const name = document.createElement('strong');
      name.textContent = person.name;
      const line = document.createElement('span');
      line.textContent = button.dataset.moment ? person.aside :
        document.documentElement.dataset.period==='night' ? person.night : person.line;
      bubble.replaceChildren(portrait, name, line);
      placeBubble();
      clearTimeout(timeout);
      timeout = setTimeout(dismiss,3400);
    };
    return actor;
  });
  function position([x,y]) { return {x,y}; }
  const stage = art.parentElement;
  function placeBubble() {
    if (!speaker) return;
    const half = bubble.offsetWidth / 2;
    const anchor = speaker.x / 800 * art.clientWidth;
    const center = Math.max(stage.scrollLeft + half + 14,
      Math.min(stage.scrollLeft + stage.clientWidth - half - 8, anchor));
    const head = speaker.y / 446 * art.clientHeight - speaker.button.offsetHeight;
    bubble.style.left = center + 'px';
    const below = head < bubble.offsetHeight + 19;
    bubble.classList.toggle('below',below);
    bubble.style.top = (below ? head + speaker.button.offsetHeight + 7 : head - bubble.offsetHeight - 10) + 'px';
    bubble.style.setProperty('--tail', Math.max(16,Math.min(half*2-16,anchor-center+half))+'px');
  }
  new ResizeObserver(placeBubble).observe(art);
  function dismiss(){ speaker = null; bubble.textContent = ''; }
  stage.addEventListener('scroll',placeBubble,{passive:true});
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false, frame, previous=0;
  function paint(actor){
    actor.button.style.left=actor.x/8+'%';
    actor.button.style.top=actor.y/4.46+'%';
  }
  actors.forEach(paint);
  const indoors = actors.filter(a => a.button.hidden);
  function arrive(actor) {
    actor.button.hidden = true;
    actor.button.classList.remove('walking');
    actor.dir = 1;
    indoors.push(actor);
    const next = indoors.shift();
    next.wait = .6;
    next.button.hidden = false;
  }
  function tick(now){
    const dt=Math.min(.05,(now-previous)/1000);
    previous=now;
    for (const actor of actors){
      const {button,person}=actor;
      if (button.hidden) continue;
      const paused=actor===speaker || button.matches(':focus-visible') ||
        (matchMedia('(hover:hover)').matches && button.matches(':hover'));
      if (!paused) actor.wait-=dt;
      button.classList.toggle('walking',!paused && actor.wait<=0);
      if (paused || actor.wait>0) continue;
      if (button.dataset.moment) delete button.dataset.moment;
      const [x,y]=person.path[actor.index+actor.dir];
      const dx=x-actor.x, dy=y-actor.y, distance=Math.hypot(dx,dy);
      const step=dt*person.speed;
      if(distance<=step){
        actor.x=x; actor.y=y;
        actor.index += actor.dir;
        if (actor.index===1 && actor.dir<0 && (!actor.visited || Math.random()<.68)) {
          actor.visited=true;
          button.dataset.moment=person.moment;
          button.style.setProperty('--face',actor.x>400?-1:1);
          actor.wait=person.moment==='sit' ? 10 : 5;
        } else if (actor.index===0) arrive(actor);
        else if (actor.index===person.path.length-1) {
          actor.dir=-1; actor.wait=2+Math.random()*3;
        } else if(Math.random()<.3) actor.wait=1.4;
      } else {
        actor.x+=dx*step/distance; actor.y+=dy*step/distance;
        button.style.setProperty('--face',dx<0?-1:1);
      }
      paint(actor);
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    actors.forEach(a=>a.button.classList.remove('walking'));
    if(visible && !document.hidden && !reduced.matches && !document.body.classList.contains('still-isle') && !document.querySelector('dialog[open]')) frame=requestAnimationFrame(tick);
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(art);
  function updateStaff(room) {
    room.querySelector('.shop-staff')?.remove();
    if (!room.open || !room.dataset.scene) return;
    const actor = actors.find(a => a.person.shop === room.dataset.scene);
    if (!actor) return;
    const {person,button} = actor;
    const host = document.createElement('div');
    host.className = 'shop-staff';
    if (button.hidden) {
      const hello = document.createElement('button');
      hello.type = 'button';
      const figure = button.querySelector('svg').cloneNode(true);
      hello.append(figure, person.name);
      const speech = document.createElement('span');
      speech.hidden = true;
      speech.textContent = person.line;
      hello.setAttribute('aria-expanded','false');
      hello.onclick = () => {
        speech.hidden = !speech.hidden;
        figure.setAttribute('viewBox',speech.hidden ? '0 0 66 90' : '3 -3 58 58');
        figure.classList.toggle('chat-portrait',!speech.hidden);
        hello.setAttribute('aria-expanded',String(!speech.hidden));
      };
      host.append(hello,speech);
    } else host.textContent = person.name+'出门散步啦';
    room.append(host);
  }
  new MutationObserver(records => {
    for (const {target} of records) if (target.matches('dialog')) updateStaff(target);
    if (speaker && document.querySelector('dialog[open]')) dismiss();
    sync();
  }).observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('isle-motion',sync);
  reduced.addEventListener('change',sync);
}
