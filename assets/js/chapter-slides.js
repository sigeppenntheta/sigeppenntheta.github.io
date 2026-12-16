// Check the edge each section crosses, even if one scroll skips several sections.
(() => {
  if (!Element.prototype.animate) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sections = [
    '.block > .tag, .block > h2, .photos figure, .duo > *, .people > div',
    '.officers > article, .careers > article, .employers, .principle, .mission',
    '.booth .feature, .booth .browse, .archive .entry',
    '.buggy .film, .buggy .finish, .sing > img, .shows > article',
    '.quick > a, .directory > a, .aid-gallery > img, .aid-paths > section',
    '.donate .performance, .campaign, .donate-more',
    '#main > section:not(.spotlights), #main .spotlights > section, #main > div, #footer .inner',
    '.rush .questions > div, #mw-rush > div'
  ];

  const targets = document.querySelectorAll(sections.join(', '));
  const active = new Map();

  // Ignore rubber-band scrolling past either end of the page.
  function scrollPosition() {
    const limit = document.scrollingElement.scrollHeight - innerHeight;
    return Math.max(0, Math.min(scrollY, limit));
  }

  let previousY = scrollPosition();
  let pending = false;

  function update() {
    pending = false;
    const y = scrollPosition();
    const delta = y - previousY;
    previousY = y;
    if (!delta || reduced.matches) return;

    const height = innerHeight;
    const distance = Math.min(64, height * 0.08);
    const offset = delta > 0 ? distance : -distance;
    const entering = [];

    // Read all bounds before starting animations. Remove any current slide's
    // translation so its own movement can't trigger a second entrance.
    for (const target of targets) {
      const rect = target.getBoundingClientRect();
      if (!rect.height) continue;
      const shift = active.has(target)
        ? parseFloat(getComputedStyle(target).translate.split(' ')[1]) || 0
        : 0;
      const top = rect.top - shift;
      const bottom = rect.bottom - shift;
      if (bottom <= 0 || top >= height) continue;
      const crossed = delta > 0 ? top + delta >= height : bottom + delta <= 0;
      if (crossed && !target.matches(':target, :focus-within')) entering.push(target);
    }

    for (const target of entering) {
      active.get(target)?.cancel();
      const slide = target.animate(
        [{ translate: `0 ${offset}px` }, { translate: '0 0' }],
        { duration: 620, easing: 'cubic-bezier(.25,.55,.25,1)' }
      );
      active.set(target, slide);
      slide.onfinish = slide.oncancel = () => {
        if (active.get(target) === slide) active.delete(target);
      };
    }
  }

  addEventListener('scroll', () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  }, { passive: true });
})();
