// Content stays visible if scripts, motion, or intersection observers are unavailable.
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || !window.IntersectionObserver || !Element.prototype.animate) return;

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const section = entry.target;
      observer.unobserve(section);
      if (reducedMotion.matches || section.matches(':focus-within, :target')) continue;
      section.animate(
        [{ opacity: 0.35, translate: '0 14px' }, { opacity: 1, translate: '0 0' }],
        { duration: 420, easing: 'cubic-bezier(.22,.7,.35,1)' }
      );
    }
  });

  document.querySelectorAll('[data-reveal]').forEach(section => {
    if (section.getBoundingClientRect().top >= window.innerHeight) observer.observe(section);
  });
})();
