/** Scrubs the typographic introduction against the actual viewport position. */
export function initPersonality() {
  const section = document.querySelector('#personality');
  if (!section) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  for (const video of section.querySelectorAll('.personality-sticker video')) {
    let visible = false;
    const syncPlayback = () => {
      if (visible && !reducedMotion.matches && !document.hidden) {
        video.play().catch(() => {}); // Keep the poster when autoplay is blocked.
      } else video.pause();
    };
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    }).observe(video);
    reducedMotion.addEventListener('change', syncPlayback);
    document.addEventListener('visibilitychange', syncPlayback);
  }
  const lines = [...section.querySelectorAll('.personality-line')];
  const stickers = [...section.querySelectorAll('.personality-sticker')];
  const clamp = (value) => Math.max(0,Math.min(1,value));
  let queued = false;
  function layoutTop(element) {
    let top = 0;
    for (let current = element; current; current = current.offsetParent) top += current.offsetTop;
    return top - scrollY;
  }
  function update() {
    queued = false;
    section.classList.toggle('personality-motion-ready',!reducedMotion.matches);
    if (reducedMotion.matches) return;
    lines.forEach((line) => {
      const progress = clamp((innerHeight * .93 - layoutTop(line)) / (innerHeight * .36));
      const ease = 1 - (1-progress) ** 3;
      line.style.setProperty('--line-opacity',String(clamp(progress * 3)));
      line.style.setProperty('--line-offset',`${36*(1-ease)}px`);
      line.style.setProperty('--line-skew',`${-10*(1-ease)}deg`);
      line.style.setProperty('--line-scale',String(.94+.06*ease));
    });
    stickers.forEach((sticker,index) => {
      const progress = clamp((innerHeight * .93 - layoutTop(sticker)) / (innerHeight * .32));
      const ease = progress === 1 ? 1 : 1 + 2.70158*(progress-1)**3 + 1.70158*(progress-1)**2;
      const direction = index % 2 ? -1 : 1;
      const tilt = parseFloat(getComputedStyle(sticker).getPropertyValue('--tilt')) || 0;
      sticker.style.setProperty('--sticker-opacity',String(clamp(progress*4)));
      sticker.style.setProperty('--sticker-offset',`${direction*100*(1-ease)}px`);
      sticker.style.setProperty('--sticker-rise',`${-30*(1-ease)}px`);
      sticker.style.setProperty('--sticker-rotation',`${tilt+direction*14*(1-ease)}deg`);
      sticker.style.setProperty('--sticker-scale',String(1+.15*(1-ease)));
    });
  }
  function schedule() {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  reducedMotion.addEventListener('change',schedule);
  update();
}
