import { initLetters, resident, register, preview, available } from './letters.js?v=isle2';
// Existing entries and personal notes stay in this browser.
const storageKey = 'ayu-passports-v1';
const faces = {dog:'小狗',cat1:'小猫',rabbit:'兔子',bear:'小熊',frog:'青蛙',penguin:'企鹅',
  sheep:'绵羊',duck:'鸭子',cat2:'花猫',squirrel:'松鼠',hamster:'仓鼠',bird:'小鸟'};

function readEntries() {
  const entries = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
  if (!Array.isArray(entries)) throw new Error('Invalid passport data');
  return entries;
}

function avatar(id) {
  const img = new Image();
  img.alt = faces[id];
  img.src = './assets/avatars/' + id + '.png';
  return img;
}

export function initPostOffice() {
  const book = document.querySelector('#postBook');
  const form = book.querySelector('#postRegister');
  const wall = book.querySelector('#postWall');
  const status = book.querySelector('[role=status]');
  const toggle = book.querySelector('#postSwitch');
  for (const id of Object.keys(faces)) {
    const label = document.createElement('label');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'face';
    radio.value = id;
    radio.defaultChecked = id === 'penguin';
    label.append(radio, avatar(id));
    book.querySelector('#postFaces').append(label);
  }
  function display(history) {
    status.textContent = '';
    const member = resident();
    book.querySelector('#passportNumber').textContent = member ? member.nickname + ' · ' + member.islander : '';
    book.querySelector('#postInfo').textContent = history || member ? '手记仅保存在当前浏览器。' :
      (preview ? '先登记，再寄信。昵称将登记到本机测试邮局，手记仅自己可见。' :
      '先登记，再寄信。昵称将登记到鱼骨岛邮局，手记只保存在本机。');
    write.hidden = !member;
    form.elements.nickname.readOnly = !!member;
    form.elements.nickname.value = member?.nickname || '';
    form.querySelector('button').textContent = member ? '保存手记' : '盖章登记';
    form.hidden = history || !available;
    if (!history && !available) {
      book.querySelector('#postInfo').textContent = '邮局正在筹备中，岛民登记和明信片投递暂未开放。你仍可以查看本机的旧足迹。';
    }
    wall.hidden = !history;
    book.querySelector('h2').textContent = history ? '我的登岛足迹' : '岛民登记簿';
    toggle.textContent = history ? (available ? '写下新足迹' : '返回登记簿') : '查看足迹';
    book.scrollTop = 0;
    wall.replaceChildren();
    if (!history) return;
    let entries;
    try { entries = readEntries(); }
    catch { status.textContent = '无法读取本机登记簿，原记录会保留。'; return; }
    for (const entry of entries.reverse()) {
      if (!entry || typeof entry.name !== 'string') continue;
      const id = Object.keys(faces).find(key => entry.img === 'avatars/' + key + '.png');
      const card = document.createElement('article');
      const name = document.createElement('strong');
      const date = document.createElement('time');
      const note = document.createElement('p');
      name.textContent = entry.name;
      date.textContent = entry.time || '';
      note.textContent = entry.message || '';
      card.append(avatar(id || 'penguin'), name, date, note);
      wall.append(card);
    }
    if (!wall.children.length) status.textContent = available ? '还没有足迹，来盖下第一枚邮戳吧。' : '当前浏览器里还没有足迹。';
  }
  const write = book.querySelector('#writeNow');
  const compose = initLetters(() => {
    display(false);
    book.showModal();
    form.elements.nickname.focus({preventScroll:true});
  });
  write.onclick = () => { book.close(); compose(); };
  for (const button of document.querySelectorAll('[data-post]:not([data-post=send])')) {
    button.onclick = () => {
      display(button.dataset.post === 'wall');
      book.showModal();
    };
  }
  toggle.onclick = () => display(!form.hidden);
  book.onclose = () => { form.reset(); wall.replaceChildren(); };
  const submit = form.querySelector('button');
  book.oncancel = e => { if (submit.disabled) e.preventDefault(); };
  form.onsubmit = async event => {
    if (submit.disabled) { event.preventDefault(); return; }
    event.preventDefault();
    const data = new FormData(form);
    const name = data.get('nickname').trim();
    if (!name) {
      status.textContent = '请先写下昵称。';
      form.elements.nickname.focus();
      return;
    }
    const now = new Date();
    const two = n => String(n).padStart(2,'0');
    const time = [now.getFullYear(),two(now.getMonth()+1),two(now.getDate())].join('.') +
      ' ' + two(now.getHours()) + ':' + two(now.getMinutes());
    const close = book.querySelector('form[method] button');
    submit.disabled = close.disabled = toggle.disabled = write.disabled = true;
    status.textContent = '正在盖章…';
    try {
      const entries = readEntries();
      const member = resident() || await register(name);
      entries.push({name, islander:member.islander, message:data.get('note').trim(), img:'avatars/'+data.get('face')+'.png', time});
      localStorage.setItem(storageKey,JSON.stringify(entries));
    } catch (error) {
      status.textContent = error.name === 'Error' ? error.message : '未完成登记，请检查邮局连接及浏览器存储权限。';
      return;
    } finally {
      submit.disabled = close.disabled = toggle.disabled = write.disabled = false;
    }
    form.reset();
    display(true);
    status.textContent = '已盖章，足迹已保存在本机。';
    write.focus({preventScroll:true});
  };
}
