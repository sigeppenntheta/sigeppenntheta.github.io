// Native details supports touch, Enter and Space even without JavaScript.
const bigThree = document.querySelector('.top .big-three');
const trigger = bigThree.querySelector('summary');
let openedByHover = false;

function closeBigThree() {
  bigThree.open = false;
  openedByHover = false;
}

bigThree.addEventListener('pointerenter', event => {
  if (event.pointerType === 'mouse' && !bigThree.open) {
    bigThree.open = true;
    openedByHover = true;
  }
});
bigThree.addEventListener('pointerleave', event => {
  if (event.pointerType === 'mouse' && !bigThree.querySelector('a:focus')) closeBigThree();
});
trigger.addEventListener('click', event => {
  // Keep the menu open on the first mouse click after hovering.
  if (openedByHover && event.detail > 0) event.preventDefault();
  openedByHover = false;
});

function dismissOutside(event) {
  if (!bigThree.contains(event.target)) closeBigThree();
}
document.addEventListener('pointerdown', dismissOutside);
document.addEventListener('focusin', dismissOutside);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && bigThree.open) {
    if (bigThree.contains(document.activeElement)) trigger.focus();
    closeBigThree();
  }
});
