/**
 * Scroll reveal: añade .is-revealed a cada [data-reveal] al entrar
 * en viewport. Sin JS los elementos son visibles (ver motion.css).
 */
export function initReveal(selector = '[data-reveal]') {
  const elements = document.querySelectorAll<HTMLElement>(selector);

  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-revealed'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.1 },
  );

  elements.forEach((el) => observer.observe(el));
}
