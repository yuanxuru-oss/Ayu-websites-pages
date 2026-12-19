/** Reveals chapter content once as each chapter enters the reading area. */
export function initChapterReveal() {
  const chapters = [...document.querySelectorAll('.chapter, .personality-chapter')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion || !('IntersectionObserver' in window)) {
    chapters.forEach((chapter) => chapter.classList.add('is-visible'));
    return;
  }

  document.documentElement.classList.add('reveal-ready');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

  chapters.forEach((chapter) => observer.observe(chapter));
}

/** Applies the reference blur-and-rise title treatment below the homepage. */
export function initTitleReveal() {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;

  const headings = [...document.querySelectorAll('.chapter h2, .arrival-head h2')].map((heading) => {
    const groups = [...heading.querySelectorAll('[data-title-part]')];
    const parts = groups.length
      ? groups.map((group) => group.textContent)
      : Array.from(heading.textContent.trim());
    heading.setAttribute('aria-label', heading.textContent.trim());
    const visualParts = parts.map((text, index) => {
      const fragment = document.createElement('span');
      fragment.className = 'title-fragment';
      fragment.textContent = text;
      fragment.style.setProperty('--title-part', index);
      fragment.setAttribute('aria-hidden', 'true');
      return fragment;
    });

    heading.replaceChildren(...visualParts);
    heading.classList.add('title-motion-ready');
    return heading;
  }).filter(Boolean);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('title-revealed');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.25, rootMargin: '0px 0px -8% 0px' });

  headings.forEach((heading) => observer.observe(heading));
  reducedMotion.addEventListener('change', (event) => {
    if (!event.matches) return;
    observer.disconnect();
    headings.forEach((heading) => heading.classList.remove('title-motion-ready'));
  });
}
