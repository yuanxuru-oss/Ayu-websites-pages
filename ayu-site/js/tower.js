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
  const title = item.title.replace(/^🏆\s*/u, '');
  const year = document.createElement('time');
  year.textContent = item.tags[0];
  line.append(year, item.label === title ? '奖学金' : item.label);
  const badge = document.createElement('span');
  badge.textContent = item.status;
  if (item.status !== title) line.append(badge);
  article.append(line, title);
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
      awards ??= await fetch('./assets/award-preview.json', {cache:'no-cache'}).then(r => r.json())
        .then(items => items.sort((a, b) => Number(b.tags[0]) - Number(a.tags[0])));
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
      const bar = document.createElement('div');
      bar.className = 'honor-filter';
      const count = document.createElement('output');
      filter.onchange = () => {
        const matches = awards.filter(a => !filter.selectedIndex || a.label === filter.value);
        list.replaceChildren(...matches.map(record));
        count.textContent = '共 ' + matches.length + ' 项';
        panel.scrollTop = 0;
      };
      bar.append(filter, count);
      content.prepend(bar);
      filter.onchange();
    }
  };
}
