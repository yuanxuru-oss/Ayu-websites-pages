export function initSketch(allCards, openWork, viewer) {
  const book = document.querySelector('#sketch');
  const art = book.querySelector('.sketch-art');
  const play = book.querySelector('.sketch-play');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, elapsed = 0, frame = 0, last = 0, visible = false, paused = reduced.matches;
  const groups = { visual: ['ayu', 'kitchen', 'starlight'], interactive: ['fanpan-laixin', 'h5', 'tea', 'express'] };
  const filters = [...book.querySelectorAll('[data-group]')];
  const strip = book.querySelector('.sketch-strip');
  let cards, tabs, advancing;
  const canvas = art.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * density);
    canvas.height = Math.round(rect.height * density);
    ctx.setTransform(canvas.width / 1280, 0, 0, canvas.height / 720, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    if (tabs) draw();
  }
  new ResizeObserver(resizeCanvas).observe(canvas);
  window.addEventListener('resize', resizeCanvas);

  function selectGroup(group) {
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.group === group)));
    cards = allCards.filter(card => card.work ? group === 'visual' : groups[group].includes(card.dataset.projectCard)).slice(0, 12);
    tabs = cards.map((card, i) => {
      const button = document.createElement('button');
      button.setAttribute('aria-label', card.querySelector('.project-card-name').textContent);
      const thumb = card.querySelector('img');
      const img = thumb.cloneNode();
      if (!card.work) {
        img.onerror = () => { img.onerror = null; img.src = thumb.src; };
        img.src = './assets/works/' + card.dataset.projectCard + '-preview.webp';
      }
      img.onload = () => { if (book.open && index === i) draw(); };
      button.append(img);
      button.onclick = () => show(i);
      return button;
    });
    strip.replaceChildren(...tabs);
    show(0);
  }
  filters.forEach(button => button.onclick = () => selectGroup(button.dataset.group));

  function draw() {
    const f = elapsed * cards.length / 8000;
    const image = tabs[index].firstElementChild;
    if (image.naturalWidth) {
      const scale = reduced.matches ? 1 : 1.04 * (1 + .025 * f);
      const dy = reduced.matches ? 0 : (f - .5) * 18;
      const ratio = Math.max(1280 / image.naturalWidth, 720 / image.naturalHeight) * scale;
      const width = image.naturalWidth * ratio;
      const height = image.naturalHeight * ratio;
      ctx.drawImage(image, (1280-width)/2, (720-height)/2 + dy, width, height);
    }
    const t = Math.min(1, f / .17);
    const offset = advancing && index && !reduced.matches ? index - 1 + t*t*(3-2*t) : index;
    strip.style.setProperty('--position', offset);
  }

  function tick(now) {
    if (last) elapsed += Math.min(100, now - last);
    last = now;
    if (elapsed >= 8000 / cards.length) {
      show(index + 1, true);
      return;
    }
    draw();
    frame = requestAnimationFrame(tick);
  }

  function schedule() {
    cancelAnimationFrame(frame);
    last = 0;
    play.textContent = paused ? '播放' : '暂停';
    if (book.open && visible && !paused && !viewer.open && !document.hidden)
      frame = requestAnimationFrame(tick);
  }

  function show(i, advance = false) {
    index = (i + cards.length) % cards.length;
    advancing = advance;
    elapsed = 0;
    tabs.forEach((tab, n) => tab.setAttribute('aria-current', String(index === n)));
    book.querySelector('strong').textContent = String(index + 1).padStart(2,'0') + ' · ' + tabs[index].getAttribute('aria-label');
    draw();
    if (!advance) strip.style.setProperty('--position', index);
    schedule();
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(canvas);
  book.querySelector('.sketch-replay').onclick = () => { paused = reduced.matches; show(0); };
  document.querySelector('#bookHit').onclick = () => { book.showModal(); selectGroup('visual'); };
  book.querySelector('.sketch-close').onclick = () => book.close();
  play.onclick = () => { paused = !paused; schedule(); };
  art.onclick = book.querySelector('.sketch-full').onclick = () => { openWork(cards[index]); schedule(); };
  book.onkeydown = event => {
    if (['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(event.key)) {
      event.preventDefault();
      show(index + (['ArrowLeft','ArrowUp'].includes(event.key) ? -1 : 1));
    }
  };
  reduced.addEventListener('change', () => { paused = reduced.matches; if (book.open) show(index); });
  viewer.addEventListener('close', schedule);
  book.onclose = schedule;
  document.addEventListener('visibilitychange', schedule);
}
