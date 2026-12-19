/** Owns the resident card's entrance, click flip, and keyboard controls. */
export function initProfileCard() {
  const stage = document.querySelector('[data-card-stage]');
  const card = stage?.querySelector('[data-profile-card]');
  if (!card) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let entranceObserver;
  let entranceAnimation;

  card.addEventListener('click', () => {
    card.setAttribute('aria-pressed', String(card.getAttribute('aria-pressed') !== 'true'));
  });

  function playEntrance() {
    if (entranceAnimation || card.classList.contains('is-intro-done')) return;
    if (reducedMotion.matches) {
      card.classList.remove('is-intro-pending');
      card.classList.add('is-intro-done');
      return;
    }

    entranceAnimation = card.animate([
      { opacity: 0, transform: 'translateY(-4rem) rotateY(-90deg) rotateZ(0deg)' },
      { opacity: 1, transform: 'translateY(0) rotateY(0deg) rotateZ(6deg)' },
    ], {
      duration: 1050,
      easing: 'cubic-bezier(.34, 1.56, .64, 1)',
      fill: 'both',
    });
    entranceAnimation.onfinish = () => {
      entranceAnimation.cancel();
      entranceAnimation = null;
      card.classList.remove('is-intro-pending');
      card.classList.add('is-intro-done');
      card.style.setProperty('--card-rz', '6deg');
    };
  }

  if (reducedMotion.matches) {
    card.classList.add('is-intro-done');
  } else {
    card.classList.add('is-intro-pending');
    if ('IntersectionObserver' in window) {
      entranceObserver = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        entranceObserver.disconnect();
        playEntrance();
      }, { threshold: 0.35 });
      entranceObserver.observe(card);
    } else playEntrance();
  }

  reducedMotion.addEventListener('change', () => {
    entranceObserver?.disconnect();
    entranceAnimation?.cancel();
    card.classList.remove('is-intro-pending');
    card.classList.add('is-intro-done');
  });
}
