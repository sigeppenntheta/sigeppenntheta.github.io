const board = document.querySelector('.soundboard');
const player = board.querySelector('audio');
const search = board.querySelector('input');
const shuffle = board.querySelector('#shuffle');
const statusLine = board.querySelector('[role=status]');
const clips = Array.from(board.querySelectorAll('[data-clip]'));
let current;

function stopClip() {
  player.pause();
  if (current) current.setAttribute('aria-pressed', 'false');
  current = null;
}

function playClip(button) {
  const wasPlaying = current === button;
  stopClip();
  statusLine.textContent = '';
  if (wasPlaying) return;
  current = button;
  button.setAttribute('aria-pressed', 'true');
  player.src = button.dataset.clip;
  player.play().catch(error => {
    if (current !== button || error.name === 'AbortError') return;
    stopClip();
    statusLine.textContent = 'This clip couldn’t play. Try another sound.';
  });
}

player.addEventListener('ended', stopClip);
for (const button of clips) {
  button.addEventListener('click', () => playClip(button));
}

shuffle.addEventListener('click', () => {
  const available = clips.filter(button => !button.hidden && button !== current);
  if (!available.length) return stopClip();
  playClip(available[Math.floor(Math.random() * available.length)]);
});

search.addEventListener('input', () => {
  const words = search.value.toLowerCase().trim().split(/\s+/);
  for (const section of board.querySelectorAll('section')) {
    const group = section.querySelector('h2').textContent;
    for (const button of section.querySelectorAll('button')) {
      const text = (group + ' ' + button.textContent).toLowerCase();
      button.hidden = !words.every(word => text.includes(word));
    }
    section.hidden = !section.querySelector('button:not([hidden])');
  }
  if (current?.hidden) stopClip();
  shuffle.disabled = clips.every(button => button.hidden);
  statusLine.textContent = shuffle.disabled ? 'No sounds found. Try another name or phrase.' : '';
});
