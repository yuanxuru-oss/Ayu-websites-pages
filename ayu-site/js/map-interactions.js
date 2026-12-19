/** Owns map building hover, keyboard focus, tap selection, and feedback labels. */
export function initMapInteractions() {
  const stage = document.querySelector('#islandStage');
  const buttons = [...document.querySelectorAll('.building-hit')];

  const map = stage.querySelector('#islandArt > img');
  for (const sprite of stage.querySelectorAll('[data-building-sprite]')) {
    const layer = map.cloneNode(false);
    layer.alt = '';
    sprite.replaceChildren(layer);
  }

  let notice;
  let timeout;
  function showClosed(button) {
    clearTimeout(timeout);
    notice?.remove();
    const tip = stage.querySelector('[data-building-tip="' + button.dataset.building + '"]');
    tip.classList.remove('is-visible');
    notice = tip.cloneNode(false);
    notice.className = 'building-tip closed-notice';
    notice.setAttribute('role', 'status');
    notice.textContent = '暂未开放';
    tip.after(notice);
    notice.addEventListener('animationend', event => event.currentTarget.remove());
    timeout = setTimeout(() => notice.classList.add('is-fading'), 2000);
  }

  function setBuilding(button, active) {
    const key = button.dataset.building;
    stage.querySelector(`[data-building-effect="${key}"]`)
      ?.classList.toggle('is-active', active);
    stage.querySelector(`[data-building-sprite="${key}"]`)
      ?.classList.toggle('is-active', active);
    stage.querySelector(`[data-building-tip="${key}"]`)
      ?.classList.toggle('is-visible', active);
  }

  function pulseBuilding(button) {
    const sprite = stage.querySelector(
      `[data-building-sprite="${button.dataset.building}"]`,
    );
    if (!sprite) return;
    sprite.classList.remove('is-active');
    void sprite.offsetWidth;
    sprite.classList.add('is-active');
  }

  buttons.forEach((button) => {
    button.addEventListener('pointerenter', () => {
      setBuilding(button, true);
      pulseBuilding(button);
    });
    button.addEventListener('pointerleave', () => {
      if (button.getAttribute('aria-pressed') !== 'true'
        && document.activeElement !== button) setBuilding(button, false);
    });
    button.addEventListener('focus', () => {
      setBuilding(button, true);
      pulseBuilding(button);
    });
    button.addEventListener('blur', () => {
      if (button.getAttribute('aria-pressed') !== 'true') setBuilding(button, false);
    });
    button.addEventListener('click', () => {
      if (button.hasAttribute('data-closed')) return showClosed(button);
      if (button.dataset.building === 'market') return document.querySelector('#marketPanel').showModal();
      if (button.dataset.building === 'cinema') return openCinema();
      if (button.hasAttribute('aria-haspopup')) return;
      const selected = button.getAttribute('aria-pressed') !== 'true';
      buttons.forEach((other) => {
        const active = other === button && selected;
        if (other.hasAttribute('aria-haspopup') || other.hasAttribute('data-closed')) return;
        other.setAttribute('aria-pressed', String(active));
        setBuilding(other, active);
      });
      if (selected) pulseBuilding(button);
    });
  });
}

function openCinema() {
  const room = document.createElement('dialog');
  room.dataset.scene = 'cinema';
  room.setAttribute('aria-label', '露天影院');
  room.style.cssText = 'margin:0;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;background:#34281f';
  const frame = document.createElement('iframe');
  frame.title = '鱼骨岛露天影院';
  frame.allowFullscreen = true;
  frame.style.cssText = 'display:block;width:100%;height:100%;border:0';
  frame.src = './cinema-playground.html?v=seat1';
  room.style.zoom = 1 / (document.body.currentCSSZoom || 1);
  room.append(frame);
  document.body.append(room);
  function leave(event) {
    if (event.source === frame.contentWindow && event.origin === location.origin && event.data === 'leave-cinema') room.close();
  }
  window.addEventListener('message', leave);
  room.addEventListener('close', () => {
    window.removeEventListener('message', leave);
    room.remove();
    document.dispatchEvent(new CustomEvent('cinema-change', {detail:false}));
  }, {once:true});
  room.showModal();
  document.dispatchEvent(new CustomEvent('cinema-change', {detail:true}));
  frame.focus();
}
