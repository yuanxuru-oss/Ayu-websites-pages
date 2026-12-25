import { setupPenguin, openIdeas } from './pc-eggs.js';
import { openArchive } from './pc-archive.js?v=motion1';
import { reveal, secret } from './pc-motion.js';
const pc = document.querySelector('#computer');
const find = s => pc.querySelector(s);
const app = find('.pc-app');
const task = find('.pc-task');
const start = find('footer button');
const menu = find('nav');
const screenArea = find('.pc-screen');
const title = find('#pcTitle');
setupPenguin(find('.pc-paper'));
const icons = ['创作日志','正在施工','未完成的梦','灵感碎片','回收站','神秘文件'];
function toggleMenu(open) {
  menu.hidden = !open;
  start.setAttribute('aria-expanded', String(open));
}
function resetPosition() {
  app.style.left = app.style.top = '';
}
function restore() {
  toggleMenu(false);
  app.hidden = false;
  find('header button').focus();
}
function minimize() {
  app.hidden = true;
  task.focus();
}
function closeApp() {
  app.hidden = task.hidden = true;
  (task.dataset.index === undefined ? updates : find('.pc-icons').children[task.dataset.index]).focus();
}
icons.forEach((name,index) => {
  const icon = `<img alt="" src="./assets/pc/${index}.png">`;
  for (const parent of [find('.pc-icons'),menu]) {
    const button = document.createElement('button');
    button.innerHTML = icon + name;
    button.onclick = () => {
      task.hidden = false;
      task.dataset.index = index;
      task.textContent = title.textContent = name;
      const content = find('.pc-content');
      const archive = index === 0 || index === 4;
      app.classList.remove('updates');
      app.classList.toggle('archive',archive);
      app.classList.toggle('ideas',index === 3);
      if (index === 3) openIdeas(content);
      else if (archive) openArchive(content,index === 4);
      else if (index === 5) secret(content);
      else content.innerHTML = '<div class="pc-empty">' + icon + '<p>这里还是空的</p></div>';
      resetPosition();
      restore();
    };
    parent.append(button);
  }
});
const updates = find('.pc-updates');
const menuUpdates = updates.cloneNode(true);
menu.append(menuUpdates);
updates.onclick = menuUpdates.onclick = async () => {
  app.classList.remove('ideas','archive');
  app.classList.add('updates');
  task.hidden = false;
  delete task.dataset.index;
  title.textContent = task.textContent = updates.textContent;
  const list = document.createElement('div');
  list.className = 'pc-log';
  list.tabIndex = 0;
  list.textContent = '正在翻阅小岛记录…';
  find('.pc-content').replaceChildren(list);
  resetPosition();
  restore();
  try {
    const response = await fetch('./assets/pc/updates.json',{cache:'no-cache'});
    if (!response.ok) throw Error();
    const entries = await response.json();
    list.replaceChildren();
    for (const {date,title,changes} of entries) {
      const item = document.createElement('details');
      item.open = !list.childElementCount;
      const summary = document.createElement('summary');
      const stamp = document.createElement('time');
      stamp.textContent = date;
      summary.append(stamp,title);
      const lines = document.createElement('ul');
      for (const change of changes) {
        const li = document.createElement('li');
        li.textContent = change;
        lines.append(li);
      }
      item.append(summary,lines);
      list.append(item);
    }
  } catch {
    list.textContent = '暂时读不到更新日志，请重新打开。';
  }
};
const bar = find('header');
bar.querySelector('button').onclick = minimize;
bar.lastElementChild.onclick = closeApp;
task.onclick = () => app.hidden ? restore() : minimize();
start.onclick = () => toggleMenu(menu.hidden);
pc.addEventListener('click', e => {
  if (!menu.contains(e.target) && e.target !== start) toggleMenu(false);
});
pc.oncancel = e => {
  if (!app.hidden && menu.hidden && find('.archive-body.expanded')) { e.preventDefault(); find('.archive-picture').click(); }
  else if (!menu.hidden) { e.preventDefault(); toggleMenu(false); start.focus(); }
  else if (!app.hidden) { e.preventDefault(); closeApp(); }
};
bar.onpointerdown = e => {
  if (e.target.closest('button') || screenArea.clientWidth <= 540) return;
  bar.setPointerCapture(e.pointerId);
  const x = e.clientX - app.offsetLeft, y = e.clientY - app.offsetTop;
  bar.onpointermove = event => {
    app.style.left = Math.max(0,Math.min(screenArea.clientWidth-app.offsetWidth,event.clientX-x))+'px';
    app.style.top = Math.max(0,Math.min(screenArea.clientHeight-app.offsetHeight-find("footer").offsetHeight,event.clientY-y))+'px';
  };
};
bar.onlostpointercapture = () => bar.onpointermove = null;
window.addEventListener('resize', resetPosition);
let timer;
function tick() {
  find('time').textContent = new Date().toTimeString().slice(0,5);
}
document.querySelector('#computerHit').onclick = () => {
  const hit = document.querySelector('#computerHit').getBoundingClientRect();
  pc.style.setProperty('--origin', (hit.left + hit.width / 2) + 'px ' + (hit.top + hit.height / 2) + 'px');
  tick();
  timer = setInterval(tick,10000);
  pc.showModal();
  reveal(screenArea);
};
find('footer').lastElementChild.onclick = () => pc.close();
pc.onclose = () => {
  clearInterval(timer);
  toggleMenu(false);
  app.hidden = task.hidden = true;
};
