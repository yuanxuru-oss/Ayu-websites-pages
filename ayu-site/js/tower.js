const room = document.querySelector('#room');
const pan = room.querySelector('.tower-pan');
const panel = document.querySelector('#towerPanel');
const content = panel.querySelector('.tower-content');
new ResizeObserver(() => {
  if (pan.clientWidth) pan.scrollLeft = pan.scrollWidth * .43 - pan.clientWidth / 2;
}).observe(pan);

function record(item) {
  const article = document.createElement('article');
  const line = document.createElement('b');
  line.textContent = [item.tags[0],item.label,item.status].join(' · ');
  article.append(line,item.title);
  return article;
}

let awards;
for (const entry of pan.querySelectorAll('button')) {
  entry.onclick = async () => {
    const view = entry.getAttribute('aria-label');
    panel.dataset.view = view;
    panel.querySelector('h2').textContent = view;
    content.textContent = '正在翻开收藏…';
    panel.showModal();
    if (view === '观星') {
      const sky = document.createElement('iframe');
      sky.title = '观星';
      sky.src = './assets/stargazing.html';
      sky.sandbox = 'allow-scripts';
      content.replaceChildren(sky);
      panel.addEventListener('close', () => sky.remove(), {once:true});
      return;
    }
    try {
      awards ??= await fetch('./assets/award-preview.json', {cache:'no-cache'}).then(r => r.json());
    } catch {
      content.textContent = '暂时无法读取收藏，请关闭后重试。';
      return;
    }
    if (panel.dataset.view !== view) return;
    const list = document.createElement('div');
    content.replaceChildren(list);
    if (view === '荣誉柜') {
      const filter = document.createElement('select');
      filter.setAttribute('aria-label','按赛事筛选');
      for (const label of new Set(['全部荣誉',...awards.map(a=>a.label)])) filter.add(new Option(label));
      filter.onchange = () => list.replaceChildren(...awards.filter(a=>!filter.selectedIndex || a.label===filter.value).map(record));
      content.prepend(filter);
      filter.onchange();
    }
  };
}
