const hero = document.querySelector('.hero');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// Keep the original heading intact after the entrance, including its kerning.
function playEntrance() {
  const cover = document.querySelector('.chapter-intro');
  if (reduced.matches || location.hash || scrollY > 0) {
    cover.remove();
    return;
  }
  const heading = hero.querySelector('h1');
  const original = heading.cloneNode(true);
  heading.setAttribute('aria-label', heading.innerText.replace(/\s+/g, ' '));
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  let order = 0;
  for (const node of nodes) {
    node.replaceWith(...Array.from(node.data, char => {
      if (char === ' ') return char;
      const letter = document.createElement('span');
      letter.textContent = char;
      letter.style.setProperty('--order', order++);
      return letter;
    }));
  }
  hero.classList.add('entering');

  const events = ['scroll', 'pointerdown', 'keydown', 'pagehide'];
  const timer = setTimeout(finish, 1950);
  function finish() {
    clearTimeout(timer);
    events.forEach(type => removeEventListener(type, finish));
    reduced.removeEventListener('change', finish);
    cover.remove();
    hero.classList.remove('entering');
    heading.replaceWith(original);
  }
  events.forEach(type => addEventListener(type, finish, { passive:true }));
  reduced.addEventListener('change', finish);
}
playEntrance();
