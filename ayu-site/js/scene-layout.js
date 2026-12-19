export function initSceneLayout() {
  const room = document.querySelector('#room');
  const pan = room.querySelector('.room-pan');
  const focus = { bakery:[.43,.55], atelier:[.24,.65], workshop:[.5,.444], 'post-office':[.5,.55] };
  function frame() {
    const target = focus[room.dataset.scene];
    const movable = pan.clientWidth && pan.scrollWidth > pan.clientWidth + 2;
    room.classList.toggle('can-pan', Boolean(movable));
    if (!target || !pan.clientWidth) return;
    pan.scrollLeft = (pan.scrollWidth - pan.clientWidth) * target[0];
    pan.scrollTop = (pan.scrollHeight - pan.clientHeight) * target[1];
  }
  new ResizeObserver(frame).observe(pan);
  new MutationObserver(frame).observe(room,{attributes:true,attributeFilter:['open','data-scene']});
  pan.addEventListener('pointerdown', () => room.classList.remove('can-pan'));

  const stage = document.querySelector('#islandStage');
  const toggle = document.querySelector('.map-tools button');
  const narrow = matchMedia('(max-width:760px)');
  function zoom(active) {
    stage.classList.toggle('zoomed',active);
    toggle.textContent = active ? '查看全岛' : '放大地图';
    toggle.nextElementSibling.textContent = active ? '左右滑动探索' : '放大后左右滑动探索';
    stage.scrollLeft = active ? (stage.scrollWidth - stage.clientWidth) / 2 : 0;
  }
  toggle.onclick = () => {
    zoom(!stage.classList.contains('zoomed'));
    const section = stage.closest('.arrival');
    if (section.getBoundingClientRect().top < -12 && toggle.getBoundingClientRect().bottom < innerHeight + 30) {
      section.scrollIntoView({block:'start', behavior:'instant'});
    }
  };
  narrow.addEventListener('change', () => zoom(false));
}
