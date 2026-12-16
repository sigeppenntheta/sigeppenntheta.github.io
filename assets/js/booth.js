// Without JavaScript all decades remain visible and photos still expand.
const filters = document.querySelector('.booth .filters');
const decades = document.querySelectorAll('.booth [data-decade]');

function showDecade(button) {
  for (const option of filters.querySelectorAll('button')) {
    option.setAttribute('aria-pressed', String(option === button));
  }
  for (const group of decades) {
    group.hidden = group.dataset.decade !== button.value;
  }
}

for (const button of filters.querySelectorAll('button')) {
  button.addEventListener('click', () => showDecade(button));
}
showDecade(filters.querySelector('[aria-pressed="true"]'));
filters.hidden = false;
