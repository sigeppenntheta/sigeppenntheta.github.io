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

// Follow native scroll position so reversing direction never queues animations.
const scene = hero.parentElement;
const frame = hero.querySelector('.frame');
const intro = hero.firstElementChild;
let pendingFrame;

function updateHouse() {
  pendingFrame = null;
  const bounds = scene.getBoundingClientRect();
  const travel = bounds.height - hero.getBoundingClientRect().height;
  const progress = travel > 1
    ? (parseFloat(getComputedStyle(hero).top) - bounds.top) / travel
    : scrollY / Math.max(1, scrollY + frame.getBoundingClientRect().top);
  const amount = Math.min(1, Math.max(0, progress));
  hero.style.setProperty('--progress', amount);
  intro.inert = travel > 1 && amount >= 0.45;
}

function scheduleHouse() {
  if (!pendingFrame) pendingFrame = requestAnimationFrame(updateHouse);
}

function configureHouse() {
  scene.classList.toggle('enabled', !reduced.matches);
  if (reduced.matches) {
    cancelAnimationFrame(pendingFrame);
    pendingFrame = null;
    intro.inert = false;
    hero.style.removeProperty('--progress');
    removeEventListener('scroll', scheduleHouse);
    removeEventListener('resize', scheduleHouse);
    return;
  }
  updateHouse();
  addEventListener('scroll', scheduleHouse, { passive: true });
  addEventListener('resize', scheduleHouse);
}

configureHouse();
reduced.addEventListener('change', configureHouse);
