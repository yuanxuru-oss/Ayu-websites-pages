import { reveal, reduced } from './pc-motion.js';

export function setupPenguin(button) {
  const image = button.querySelector('img');
  const moods = ['发呆','哼歌','心动','打瞌睡','戴上小皇冠'];
  let index = 0;
  let request = 0;
  button.onclick = async () => {
    index = (index + 1) % moods.length;
    const token = ++request;
    const next = new Image();
    next.src = './assets/pc/' + (index ? 'mood'+index : 'penguin') + '.webp';
    try { await next.decode(); } catch { return; }
    if (token !== request) return;
    if (image.naturalWidth) reveal(button,image);
    image.src = next.src;
    button.setAttribute('aria-label','企鹅正在'+moods[index]+'，点击换表情');
  };
}

const ideas = [
  ['邮局','寄给明天的信','如果把一句话塞进漂流瓶，明天的潮水会把它送到谁的窗前？',5,'#ffe3ac'],
  ['高光塔','收集错过的星星','把每个没来得及实现的点子挂上夜空。等它们连成星座，再挑一颗开工。',2,'#e3dbfa'],
  ['工坊','给废稿放个假','让回收站里的草稿搭船出海。回来时，每张都带着一枚陌生小岛的邮戳。',4,'#bde2d3'],
  ['面包房','烤一朵晚霞','把傍晚的云揉进面团里。撕开面包，厨房里也能看一次日落。',3,'#ffcfb9'],
  ['创作小屋','一张会长大的画','每天只添一笔，看看一条小鱼要游多久，才能游出整片海。',0,'#c8e4ec'],
  ['码头','最后一班纸飞机','把今天没做完的事折成飞机，让它在桌上停一晚。明早再出发。',1,'#fae9b5']
];

export function openIdeas(container) {
  container.innerHTML = `
    <div class="idea-shelf">
      <div class="idea-stack"><article aria-live="polite"></article></div>
      <div class="idea-tools"><button aria-label="上一张灵感">←</button><span>左右滑动翻卡</span><button aria-label="下一张灵感">→</button></div>
    </div>`;
  const card = container.querySelector('article');
  const shelf = container.firstElementChild;
  let index = 0, drag;
  function paint() {
    const [place,label,copy,icon,color] = ideas[index];
    card.style.backgroundColor = color;
    card.innerHTML = `<div><img alt="" draggable="false" src="./assets/pc/${icon}.png"><small>${place}</small><b>0${index+1} / 06</b></div><h3>${label}</h3><p>${copy}</p>`;
  }
  function turn(step) {
    const from = getComputedStyle(card).transform;
    drag = null;
    card.style.transform = '';
    if (!reduced.matches) {
      const ghost = card.cloneNode(true);
      ghost.removeAttribute('aria-live');
      ghost.setAttribute('aria-hidden','true');
      ghost.className = 'idea-ghost';
      ghost.style.transform = from;
      card.parentNode.append(ghost);
      ghost.animate([{transform:ghost.style.transform},{transform:'translateX('+(-step*115)+'%) rotate('+(-step*14)+'deg)',opacity:0}],{duration:260,easing:'ease-out'}).onfinish = () => ghost.remove();
      card.animate([{transform:'scale(.93)'},{transform:'scale(1)'}],{duration:240});
    }
    index = (index+step+ideas.length)%ideas.length;
    paint();
  }
  shelf.querySelectorAll('button').forEach((button,i) => button.onclick = () => turn(i ? 1 : -1));
  shelf.onkeydown = e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      turn(e.key === 'ArrowLeft' ? -1 : 1);
    }
  };
  card.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = {x:e.clientX,id:e.pointerId};
    card.setPointerCapture(e.pointerId);
  };
  card.onpointermove = e => {
    if (drag?.id !== e.pointerId || reduced.matches) return;
    const dx = e.clientX-drag.x;
    card.style.transform = 'translateX('+dx*.7+'px) rotate('+dx*.035+'deg)';
  };
  card.onpointerup = e => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX-drag.x;
    if (Math.abs(dx)>Math.min(55,card.clientWidth*.18)) turn(dx<0 ? 1 : -1);
  };
  card.onlostpointercapture = card.onpointercancel = () => {
    drag = null;
    card.style.transform = '';
  };
  paint();
}
