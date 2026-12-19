/** Browses the honor collection without automatic playback. */
function awardCard(item) {
  const card = document.createElement('a');
  card.className = 'award-card';
  card.dataset.awardCard = '';
  card.href = './award-details.html?id=' + encodeURIComponent(item.id);
  card.style.setProperty('--award-color', item.color);
  card.setAttribute('aria-label', [item.title, item.status, '查看详情'].join('，'));
  for (const [name, text] of [
    ['year', item.tags[0] + ' · AYU HONORS'], ['medal', '✦'],
    ['label', item.label], ['category', item.category], ['level', item.status],
    ['link', '查看获奖记录 ↗']
  ]) {
    const field = document.createElement(name === 'level' ? 'strong' : 'span');
    field.className = 'award-' + name;
    field.textContent = text;
    card.append(field);
  }
  return card;
}

export async function initAwardStack() {
  const stage = document.querySelector('.award-stack');
  if (!stage) return;
  try {
    const response = await fetch('./assets/award-preview.json', {cache:'no-cache'});
    const records = await response.json();
    stage.replaceChildren(...records.map(awardCard));
  } catch {
    stage.textContent = '荣誉暂时无法加载，请刷新重试。';
    return;
  }
  const cards = [...stage.children];
  const collection = stage.parentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const chapter = stage.closest('.chapter');
  cards.forEach(card => {
    const front = document.createElement('span');
    front.className = 'award-face award-face-front';
    while (card.firstChild) front.append(card.firstChild);
    const back = document.createElement('span');
    back.className = 'award-face award-face-back';
    back.setAttribute('aria-hidden', 'true');
    const copy = selector => front.querySelector(selector).cloneNode(true);
    const year = copy('.award-year');
    year.textContent = year.textContent.split(' · ')[0];
    const medal = document.createElement('span');
    medal.className = 'isle-medal';
    const details = document.createElement('span');
    details.className = 'isle-prize';
    const category = copy('.award-category');
    category.textContent = [year.textContent, category.textContent.trim()].filter(Boolean).join(' · ');
    details.append(copy('.award-label'), copy('strong'), category, copy('.award-link'));
    back.append(year, medal, details);
    const flip = document.createElement('span');
    flip.className = 'award-flip';
    flip.append(front, back);
    card.append(flip);
  });
  let current = 0, start = null, dragged = false, spread = 0, flipProgress = 0;
  function render() {
    cards.forEach((card, index) => {
      const distance = (index - current + cards.length) % cards.length;
      const depth = Math.min(distance, 3);
      const clamp = value => Math.max(0, Math.min(1, value));
      const ease = value => value * value * (3 - 2 * value);
      const localFlip = reduced.matches ? 1 : ease(clamp(flipProgress * 3 - depth));
      const localSpread = reduced.matches ? 1 : ease(clamp(spread * 3 - depth));
      const visible = distance < 3;
      const spacing = Math.min(230, stage.clientWidth * .43);
      card.style.setProperty('--stack-x', `${depth * 16 * (1 - localSpread) + (depth - 1) * spacing * localSpread}px`);
      card.style.setProperty('--stack-y', `${depth * 12 * (1 - localSpread)}px`);
      card.style.setProperty('--stack-rotate', `${(depth * 5 - 5) * (1 - localSpread)}deg`);
      card.style.setProperty('--stack-scale', String(1 - depth * .035 * (1 - localSpread)));
      card.style.setProperty('--stack-opacity', visible ? '1' : '0');
      card.style.setProperty('--stack-z', String(cards.length - distance));
      card.style.setProperty('--award-flip', `${localFlip * 180}deg`);
      card.style.pointerEvents = visible ? 'auto' : 'none';
      card.tabIndex = visible ? 0 : -1;
      card.setAttribute('aria-hidden', String(!visible));
    });
    collection.querySelector('[data-award-count]').textContent = `${String(current + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
  }
  function move(step) { current = (current + step + cards.length) % cards.length; render(); }
  collection.querySelector('[data-award-prev]').addEventListener('click', () => move(-1));
  collection.querySelector('[data-award-next]').addEventListener('click', () => move(1));
  collection.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const cardFocused = cards.includes(document.activeElement);
    move(event.key === 'ArrowRight' ? 1 : -1);
    if (cardFocused) cards[current].focus({ preventScroll: true });
  });
  stage.addEventListener('dragstart', event => event.preventDefault());
  stage.addEventListener('pointerdown', event => { start = event.clientX; dragged = false; });
  window.addEventListener('pointerup', event => {
    if (start === null) return;
    const delta = event.clientX - start;
    start = null;
    if (Math.abs(delta) > 35) { dragged = true; move(delta < 0 ? 1 : -1); }
  });
  stage.addEventListener('pointercancel', () => { start = null; });
  stage.addEventListener('click', event => {
    if (dragged) { event.preventDefault(); dragged = false; }
  }, true);
  let queued = false;
  function updateSequence() {
    queued = false;
    const bounds = chapter.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (innerHeight * .85 - bounds.top) / (innerHeight * .75)));
    const ease = value => value * value * (3 - 2 * value);
    spread = reduced.matches ? 1 : Math.max(0, Math.min(1, (progress - .35) / .65));
    flipProgress = reduced.matches ? 1 : Math.max(0, Math.min(1, (progress - .35) / .65));
    render();
  }
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(updateSequence);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  reduced.addEventListener('change', schedule);
  updateSequence();
}
