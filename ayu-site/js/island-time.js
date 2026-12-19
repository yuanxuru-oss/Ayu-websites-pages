export function initIslandTime() {
  const choice = document.querySelector('#islandTime');
  const art = document.querySelector('#islandArt');
  const map = art.querySelector(':scope > img');
  const daylight = map.src;
  const maps = {day: daylight};
  for (const period of ['dawn','dusk','night']) {
    maps[period] = new URL(`../assets/ayu-island-${period}.webp`,import.meta.url).href;
  }
  const layers = art.querySelectorAll('[data-building-sprite] img');
  let requested;
  async function setMap(src) {
    if (requested === src) return;
    requested = src;
    if (map.src === src) return;
    const image = new Image();
    image.src = src;
    try { await image.decode(); }
    catch { if (requested === src) requested = null; return; }
    if (requested !== src) return;
    map.src = src;
    for (const layer of layers) layer.src = src;
    art.classList.toggle('alternate-map',src !== daylight);
  }
  const key = 'ayu-island-time';
  try {
    const saved = localStorage.getItem(key);
    if ([...choice.options].some(o => o.value === saved)) choice.value = saved;
  } catch {}

  function update() {
    const h = new Date().getHours();
    const local = h<5 || h>=19 ? 'night' : h<8 ? 'dawn' : h<17 ? 'day' : 'dusk';
    const period = choice.value === 'auto' ? local : choice.value;
    document.documentElement.dataset.period = period;
    setMap(maps[period]);
  }
  choice.onchange = () => {
    try { localStorage.setItem(key,choice.value); } catch {}
    update();
  };
  update();
  setInterval(update,60000);
  document.addEventListener('visibilitychange',update);
}
