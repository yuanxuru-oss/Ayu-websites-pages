// Workshop-only motion. Keep the original project buttons and native dialog focus.
export function initFolio(board, viewer, reduced) {
  const strip = board.querySelector('.room-works');
  const nav = board.querySelector('.folio-nav');
  const [prev, next] = nav.querySelectorAll('button');
  const counter = nav.querySelector('output');
  let origin, motion, closing = false;
  const step = () => strip.children[1]?.offsetLeft - strip.children[0]?.offsetLeft || 1;
  function update() {
    const end = strip.scrollWidth - strip.clientWidth;
    nav.hidden = end < 2;
    prev.disabled = strip.scrollLeft < 2;
    next.disabled = strip.scrollLeft >= end - 2;
    const first = Math.round(strip.scrollLeft / step()) + 1;
    const last = Math.min(strip.children.length, first + Math.round(strip.clientWidth / step()) - 1);
    counter.value = (last > first ? first + '–' + last : first) + ' / ' + strip.children.length;
  }
  function move(direction) {
    strip.scrollBy({left:direction * step(), behavior:reduced.matches ? 'instant' : 'smooth'});
  }
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);
  strip.addEventListener('scroll', update, {passive:true});
  new ResizeObserver(update).observe(strip);

  function tilt(button) {
    button.onpointermove = event => {
      if (event.pointerType !== 'mouse' || reduced.matches) return;
      const r = button.getBoundingClientRect();
      button.style.setProperty('--tilt-x', (0.5 - (event.clientY-r.top)/r.height)*9 + 'deg');
      button.style.setProperty('--tilt-y', ((event.clientX-r.left)/r.width-0.5)*11 + 'deg');
    };
    button.onpointerleave = () => {
      button.style.removeProperty('--tilt-x');
      button.style.removeProperty('--tilt-y');
    };
  }

  function animate(back) {
    const a = origin.getBoundingClientRect(), b = viewer.getBoundingClientRect();
    const zoom = b.width / viewer.offsetWidth;
    const dx = (a.left - b.left + (a.width-b.width)/2) / zoom;
    const dy = (a.top - b.top + (a.height-b.height)/2) / zoom;
    const small = {transform:'translate('+dx+'px,'+dy+'px) scale('+a.width/b.width+','+a.height/b.height+')',opacity:.18};
    const full = {transform:'none',opacity:1};
    motion = viewer.animate(back ? [full,small] : [small,full],
      {duration:back ? 310 : 480, easing:back ? 'cubic-bezier(.45,0,.7,1)' : 'cubic-bezier(.18,.78,.22,1)'});
  }
  function expand(button, show) {
    origin = button;
    show();
    if (!reduced.matches) animate(false);
  }
  function close() {
    if (closing) return;
    if (!origin || reduced.matches) return viewer.close();
    closing = true;
    motion?.cancel();
    animate(true);
    motion.onfinish = () => viewer.close();
  }
  viewer.querySelector('[data-close]').onclick = close;
  viewer.addEventListener('cancel', e => {
    if (origin) { e.preventDefault(); close(); }
  });
  viewer.addEventListener('close', () => {
    motion?.cancel();
    origin = motion = null;
    closing = false;
  });
  return { tilt, expand, reset() { strip.scrollLeft = 0; update(); } };
}
