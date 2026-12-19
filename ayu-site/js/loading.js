/** Owns the loading screen and starts the flight when loading is dismissed. */
export function initLoading(startFlight) {
  const loading = document.querySelector('#loading');
  const button = loading.querySelector('#confirmBoarding');
  const area = button.parentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const parade = loading.querySelector('.island-parade');
  parade.after(parade.cloneNode(true));

  function issuePass() {
    const now = new Date(performance.timeOrigin);
    const pair = value => String(value).padStart(2, '0');
    const date = pair(now.getMonth() + 1) + '/' + pair(now.getDate());
    loading.querySelectorAll('[data-pass-date]').forEach(field => field.textContent = date);
    loading.querySelector('[data-pass-time]').textContent = pair(now.getHours()) + ':' + pair(now.getMinutes());
  }
  issuePass();

  function resetMagnet() {
    button.style.removeProperty('--mx');
    button.style.removeProperty('--my');
  }

  area.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduced.matches || button.disabled) return;
    const rect = area.getBoundingClientRect();
    button.style.setProperty('--mx', (event.clientX - rect.left - rect.width / 2) * .17 + 'px');
    button.style.setProperty('--my', (event.clientY - rect.top - rect.height / 2) * .22 + 'px');
  });
  area.addEventListener('pointerleave', resetMagnet);
  button.addEventListener('focus', resetMagnet);

  function board() {
    if (button.disabled) return;
    button.disabled = true;
    resetMagnet();
    loading.classList.add('stamped');
    button.textContent = '已登机 ✓';
    loading.querySelector('#boardingMessage').textContent = '一切就绪，准备登岛！';
    setTimeout(() => {
      loading.classList.add('done');
      startFlight();
      setTimeout(() => loading.close(), reduced.matches ? 0 : 650);
    }, reduced.matches ? 500 : 1750);
  }

  loading.addEventListener('cancel', event => event.preventDefault());
  button.addEventListener('click', board);
  loading.showModal();
  requestAnimationFrame(() => loading.querySelector('#loadingFill').classList.add('go'));
}
