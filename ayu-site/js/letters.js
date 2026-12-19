export const preview = location.origin === 'http://127.0.0.1:8108';
const publicEndpoint = ''; // Worker origin after acceptance
const endpoint = preview ? 'http://127.0.0.1:8111' : publicEndpoint;
export const available = Boolean(endpoint);
const key = 'ayu-resident-v2:' + endpoint;

export function resident() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return saved?.islander && saved.nickname && saved.token ? saved : null;
  } catch { return null; }
}

async function post(path, data) {
  if (!endpoint) throw new Error('线上邮局还未开放。');
  const response = await fetch(endpoint + path,{
    method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify(data), signal:AbortSignal.timeout(10000), credentials:'omit', redirect:'error'
  });
  if (response.status === 429) throw new Error('操作频繁，请稍后再试。');
  if (response.status === 403) {
    localStorage.removeItem(key);
    throw new Error('请合上明信片，重新登记身份。');
  }
  if (!response.ok) throw new Error('邮局暂时无法处理，请稍后再试。');
  return response.json();
}

export async function register(nickname) {
  const member = await post('/register',{nickname});
  if (!member.token || !member.islander) throw new Error('未收到编号，请重试。');
  localStorage.setItem(key,JSON.stringify(member));
  return member;
}

export function initLetters(requestRegistration) {
  const dialog = document.querySelector('#postCard');
  const form = dialog.querySelector('#letterForm');
  const status = dialog.querySelector('[role=status]');
  const send = form.querySelector('button');
  const close = dialog.querySelector('form[method] button');
  let receipt, pending = false;
  function compose() {
    const profile = resident();
    if (!profile) return requestRegistration();
    dialog.querySelector('#senderId').textContent = profile.nickname + ' · ' + profile.islander;
    dialog.querySelector('#letterPrivacy').textContent = preview
      ? '本机试寄 · 编号、署名和正文仅存入本机测试收件箱。'
      : '编号、署名和正文将寄给阿鱼，不会公开展示。请勿填写敏感信息。';
    form.hidden = false;
    status.textContent = '';
    send.textContent = preview ? '试寄到本机收件箱' : '寄给阿鱼';
    dialog.showModal();
  }
  document.querySelector('[data-post=send]').onclick = compose;
  dialog.oncancel = event => { if (pending) event.preventDefault(); };
  dialog.onclose = () => { form.reset(); receipt = null; };
  form.oninput = () => { receipt = null; status.textContent = ''; };
  form.onsubmit = async event => {
    event.preventDefault();
    if (pending) return;
    const member = resident();
    if (!member) { dialog.close(); return requestRegistration(); }
    const message = form.elements.message.value.trim();
    if (!message) { status.textContent = '请先写点什么吧。'; return; }
    receipt ??= crypto.randomUUID();
    pending = send.disabled = close.disabled = form.elements.message.readOnly = true;
    status.textContent = '正在投递…';
    try {
      const result = await post('/postcards',{receipt,token:member.token,message});
      if (result.receipt !== receipt) throw new Error('未收到回执，请重试。');
      form.hidden = true;
      status.textContent = (preview ? '本机试寄成功' : '已送达阿鱼的收件箱') + ' · 回执 ' + receipt.slice(0,8);
    } catch (e) {
      status.textContent = e.name === 'Error' ? e.message : '未收到回执，请保留内容并重试。';
    } finally {
      pending = send.disabled = close.disabled = form.elements.message.readOnly = false;
    }
  };
  return compose;
}
