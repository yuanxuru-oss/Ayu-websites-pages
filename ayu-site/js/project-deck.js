import { initFolio } from './folio.js';
import { initSketch } from './sketch.js?v=fan1';
export function initProjectDeck() {
  const deck = document.querySelector('.project-deck');
  if (!deck) return;
  const base = './assets/collection/';
  const catalog = fetch(base + 'catalog.json', { cache: 'no-store' }).then(response => response.json());
  const cards = [...deck.querySelectorAll('[data-project-card]')];
  const stage = deck.querySelector('.project-deck-stage');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0, visible = false, hovered = false;
  let pointerStart = null, dragged = false;
  const viewer = document.querySelector('#workViewer');
  const image = viewer.querySelector('img');
  const zoom = viewer.querySelector('[data-zoom]');
  viewer.onclose = () => image.removeAttribute('src');
  zoom.onclick = () => {
    const area = image.parentElement;
    const progress = area.scrollTop / area.scrollHeight;
    const enlarged = !image.classList.contains('enlarged');
    area.querySelectorAll('img').forEach(img => img.classList.toggle('enlarged', enlarged));
    zoom.textContent = enlarged ? '适宽' : '放大';
    area.scrollTop = progress * area.scrollHeight;
  };
  const half = Math.floor(cards.length / 2);
  function render() {
    const spacing = Math.min(72, stage.clientWidth * (innerWidth <= 760 ? .09 : .145));
    cards.forEach((card, index) => {
      const offset = ((index - current + cards.length + half) % cards.length) - half;
      card.style.setProperty('--card-x', `${offset * spacing}px`);
      card.style.setProperty('--card-y', `${Math.abs(offset) * 18}px`);
      card.style.setProperty('--card-rotate', `${offset * 12}deg`);
      card.style.setProperty('--card-scale', `${1 - Math.abs(offset) * .09}`);
      card.style.zIndex = 5 - Math.abs(offset);
      card.setAttribute('aria-pressed', String(index === current));
    });
    deck.querySelector('[data-deck-count]').textContent = `${String(current + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, "0")}`;
  }
  function move(step) { current = (current + step + cards.length) % cards.length; render(); }
  cards.forEach((card, index) => card.addEventListener('click', () => {
    if (dragged) { dragged = false; return; }
    current = index; render();
    openWork(card);
  }));
  function openWork(card) {
    const { versions } = card;
    const title = versions ? card.title : card.querySelector('.project-card-name').textContent;
    viewer.querySelector('strong').textContent = title;
    const fanpan = card.dataset?.projectCard === 'fanpan-laixin';
    viewer.querySelector('header a').hidden = !fanpan;
    image.alt = title + '作品长图';
    image.classList.remove('enlarged');
    zoom.textContent = '放大';
    const area = image.parentElement;
    area.replaceChildren(image);
    if (versions) {
      area.replaceChildren();
      for (const [index, version] of versions.entries()) {
        const heading = document.createElement('h3');
        heading.textContent = version.title;
        const caption = document.createElement('p');
        caption.textContent = version.caption;
        const shot = index === 0 ? image : new Image();
        shot.alt = version.title + '首页截图';
        shot.src = base + version.image;
        area.append(heading, caption, shot);
      }
    } else if (card.work) {
      const work = card.work;
      image.src = base + work.imgMain;
      const lines = [work.date + ' · ' + work.tags.join(' / '), work.summary, work.desc,
        ...Object.values(work.caseStudy)];
      for (const text of lines.filter(Boolean)) {
        const paragraph = document.createElement('p');
        paragraph.textContent = text;
        area.append(paragraph);
      }
      for (const [index,file] of work.extra.entries()) {
        const page = new Image();
        page.src = base + file;
        page.alt = work.title + ' · ' + (index + 1);
        area.append(page);
      }
    } else {
      image.src = './assets/works/' + card.dataset.projectCard + (fanpan ? '.webp' : '.jpg');
    }
    viewer.showModal();
    image.parentElement.scrollTo(0, 0);
  }
  const room = document.querySelector('#room');
  const sketchCards = cards.slice();
  initSketch(sketchCards, openWork, viewer);
  for (const entry of document.querySelectorAll('.building-hit[aria-haspopup="dialog"]')) {
    if (['cinema','market'].includes(entry.dataset.building)) continue;
    entry.addEventListener('click', () => {
      room.dataset.scene = entry.dataset.building;
      room.setAttribute('aria-label', entry.dataset.label);
      room.showModal();
    });
  }
  const board = document.querySelector('#projectBoard');
  const folio = initFolio(board, viewer, reduced);
  const projects = [
    ['course', '课程桌 CourseDesk', '效率工具'],
    ['fanpan-laixin', '番畔来信', '互动 H5'],
    ['h5', '下班了吗？', '互动 H5']
  ];
  const filters = board.querySelector('.board-filters');
  function filter(category) {
    for (const button of filters.children)
      button.setAttribute('aria-pressed', String(button.textContent === category));
    const visible = projects.filter(item => category === '全部' || item[2] === category);
    board.querySelector('.room-works').replaceChildren(...visible.map(([id, name, type, project]) => {
      const card = cards.find(el => el.dataset.projectCard === id);
      const button = document.createElement('button');
      folio.tilt(button);
      const label = document.createElement('small');
      const title = document.createElement('strong');
      title.textContent = name;
      const action = document.createElement('span');
      action.className = 'project-action';
      label.textContent = type;
      if (project) {
        label.textContent = project.tags.join(' · ');
        if (project.cover || project.id === 'proj-teahouse-sos') {
          const cover = new Image();
          cover.src = project.cover ? base + project.cover : './assets/works/tea-preview.webp';
          cover.alt = project.cover ? '' : '茶记救急中 · TEAHOUSE SOS';
          button.append(cover);
        }
        const summary = document.createElement('span');
        summary.textContent = project.desc;
        action.textContent = project.versions?.length ? project.linkText + ' ↗' : project.linkText;
        button.append(label, title, summary, action);
        if (project.versions?.length) {
          button.setAttribute('aria-haspopup', 'dialog');
          button.onclick = () => folio.expand(button, () => openWork(project));
        } else if (project.link) {
          button.onclick = () => window.open(project.link, '_blank', 'noopener,noreferrer');
        } else {
          button.onclick = () => {
            board.close();
            room.close();
            location.hash = 'intro';
          };
        }
        return button;
      }
      action.textContent = '查看作品 ↗';
      button.append(card.querySelector('img').cloneNode(), label, title, action);
      button.setAttribute('aria-haspopup', 'dialog');
      button.onclick = () => folio.expand(button, () => {
        openWork(card);
        viewer.querySelector('strong').textContent = name;
      });
      return button;
    }));
    folio.reset();
  }
  catalog.then(data => {
    for (const work of data.works) {
      const cover = new Image();
      cover.src = base + work.imgMain;
      const name = document.createElement('span');
      name.className = 'project-card-name';
      name.textContent = work.title;
      const item = document.createElement('span');
      item.work = work;
      item.append(cover, name);
      sketchCards.push(item);
    }
    for (const project of data.projects) {
      projects.push([project.id, project.title, project.tags[0], project]);
    }
    addFilters();
    if (board.open) filter('全部');
  }).catch(console.error);
  function addFilters() {
    filters.replaceChildren();
  for (const category of new Set(['全部', ...projects.map(item => item[2])])) {
    const button = document.createElement('button');
    button.textContent = category;
    button.onclick = () => filter(category);
    filters.append(button);
  }
  }
  addFilters();
  room.querySelector('#boardHit').onclick = () => {
    filter('全部');
    board.showModal();
    folio.reset();
    board.scrollTop = 0;
  };

  deck.querySelector('[data-deck-prev]').addEventListener('click', () => move(-1));
  deck.querySelector('[data-deck-next]').addEventListener('click', () => move(1));
  deck.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1);
  });
  stage.addEventListener('pointerdown', event => { pointerStart = event.clientX; dragged = false; });
  window.addEventListener('pointerup', event => {
    if (pointerStart === null) return;
    const delta = event.clientX - pointerStart;
    pointerStart = null;
    if (Math.abs(delta) > 30) { dragged = true; move(delta < 0 ? 1 : -1); }
  });
  stage.addEventListener('pointercancel', () => { pointerStart = null; });
  deck.addEventListener('pointerenter', () => { hovered = true; });
  deck.addEventListener('pointerleave', () => { hovered = false; });
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }, { threshold: .45 }).observe(deck);
  new ResizeObserver(render).observe(stage);
  setInterval(() => {
    if (!viewer.open && visible && !hovered && !reduced.matches && !document.hidden && !deck.contains(document.activeElement)) move(1);
  }, 3200);
  render();
}
