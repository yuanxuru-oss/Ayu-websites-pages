import { reveal, reduced } from './pc-motion.js';
const journal = [
  ['desk','工坊里藏着一只企鹅','把工坊原画放大，左边工作台上有一台小小的笔记本。屏幕上只有几个图标，正中间却能看清一只企鹅。于是，电脑有了第一位住客。'],
  ['prototype','把企鹅画成像素','试过把整台电脑画成街机，连摇杆都装上了。最后留下的是像素字、网点和暖黄色的小窗。把它们装回笔记本，企鹅就回到了原来的位置。'],
  ['warm','坐到窗前看看','从房间里看，工作台在左边。坐到电脑前，拱窗就到了正中间。重新画过的工具墙和黄铜灯稍稍虚化，桌面上的六个图标就清楚了。'],
  ['silver','换一层银色外壳','把厚边框收窄，换上独立黑键帽，给触控板多留了一点位置。打开屏幕，里面还是那只像素企鹅。']
];
const drafts = [
  ['notes','贴满便签的桌面','拍立得、手写便签和戴耳机的企鹅挤在一起。后来撤掉了装饰，把空间留给文件图标。'],
  ['arcade','长出摇杆的电脑','最初连外壳都变成了街机。回头看工坊里的小电脑，才发现这台机器在工作桌上放不下了。'],
  ['console','街机里的六个入口','六个图标排成两行，像游戏选关。后来给企鹅留出中间的位置，把回收站挪到了右下角。'],
  ['warm','第一副键盘','早期键盘和机身颜色很接近。换上深色键帽后，键盘、触控板和掌托的轮廓更清楚了。']
];

export function openArchive(container, trash) {
  const items = trash ? drafts : journal;
  container.innerHTML = `
    <div class="archive-pages" role="group" aria-label="${trash ? '旧稿' : '日志'}目录"></div>
    <div class="archive-body">
      <button class="archive-picture" aria-label="放大图片"><img alt=""></button>
      <div class="archive-text" aria-live="polite">
        <small></small><h3></h3><p></p>
        <button class="archive-compare">对比当前版</button>
      </div>
    </div>`;
  const get = s => container.querySelector(s);
  const body = get('.archive-body');
  const compare = get('.archive-compare');
  const image = get('img');
  const picture = get('.archive-picture');
  const pages = get('.archive-pages');
  body.classList.toggle('drafts',trash);
  if (trash) {
    const hint = document.createElement('span');
    hint.textContent = '左右滑动翻稿';
    pages.append(hint);
  }
  image.draggable = false;
  let current = 0, comparing = false;
  function render() {
    const [file, label, copy] = items[current];
    const showCurrent = comparing && trash;
    image.src = './assets/pc/archive/' + (showCurrent ? 'silver' : file) + '.webp';
    image.alt = showCurrent ? '银色笔记本桌面' : label;
    get('small').textContent = showCurrent ? '当前版' : (trash ? '旧稿 ' : '工坊手记 ') + '0' + (current + 1);
    get('h3').textContent = showCurrent ? '现在的阿鱼电脑' : label;
    get('p').textContent = showCurrent ? journal.at(-1)[2] : copy;
    compare.hidden = !trash;
    compare.textContent = showCurrent ? '回看这张旧稿' : '对比当前版';
    [...pages.querySelectorAll('button')].forEach((button,i) => button.setAttribute('aria-pressed',String(i === current)));
    body.scrollTop = 0;
  }
  function select(i, direction = Math.sign(i-current)) {
    const old = pages.querySelector('[aria-pressed=true]');
    current = i;
    comparing = false;
    body.classList.remove("comparing");
    enlarge(false);
    picture.querySelector('canvas')?.remove();
    render();
    const next = pages.querySelector('[aria-pressed=true]');
    if (reduced.matches || old === next) return;
    const slider = document.createElement('i');
    slider.setAttribute('aria-hidden','true');
    pages.append(slider);
    const move = slider.animate([
      {transform:'translateX('+old.offsetLeft+'px)'},
      {transform:'translateX('+next.offsetLeft+'px)'}
    ],{duration:220,easing:'ease-out'});
    move.onfinish = () => slider.remove();
    for (const part of [picture,get('.archive-text')]) {
      part.animate([{opacity:.3,transform:'translateX('+direction*16+'px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});
    }
  }
  function enlarge(active) {
    body.classList.toggle('expanded',active);
    picture.setAttribute('aria-label',active ? '缩小图片' : '放大图片');
    body.scrollTop = 0;
  }
  items.forEach(([,label],i) => {
    const button = document.createElement('button');
    button.textContent = '0' + (i+1);
    button.title = label;
    button.setAttribute('aria-label',label);
    button.onclick = () => select(i);
    pages.append(button);
  });
  let drag, moved = false;
  picture.onpointerdown = e => {
    moved = false;
    if (!trash || comparing || body.classList.contains('expanded') || !e.isPrimary || e.button !== 0) return;
    picture.setPointerCapture(e.pointerId);
    drag = {x:e.clientX,id:e.pointerId};
  };
  picture.onpointermove = e => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx)>7) moved = true;
    if (moved && !reduced.matches) picture.style.transform = 'translateX('+dx*.55+'px) rotate('+dx*.035+'deg)';
  };
  picture.onlostpointercapture = picture.onpointercancel = () => {
    drag = null;
    picture.style.transform = '';
  };
  picture.onpointerup = e => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx)>Math.min(50,picture.clientWidth*.2)) {
      moved = true;
      const step = dx<0 ? 1 : -1;
      select((current+step+items.length)%items.length,step);
    }
  };
  picture.onclick = e => {
    if (!moved || !e.detail) enlarge(!body.classList.contains('expanded'));
  };
  compare.onclick = async () => {
    const target = new Image();
    target.src = './assets/pc/archive/' + (comparing ? items[current][0] : 'silver') + '.webp';
    const index = current;
    compare.disabled = true;
    try {
      await target.decode();
      if (!body.isConnected || index !== current) return;
      if (image.naturalWidth) reveal(picture,image);
      comparing = !comparing;
      body.classList.toggle('comparing',comparing);
      render();
    } catch {
      compare.textContent = '加载失败，点击重试';
    } finally {
      compare.disabled = false;
    }
  };
  render();
}
