const apiEndpoint = 'https://script.google.com/macros/s/AKfycbxbZQAJ1jFvglj41Gn2r8I-CpENnJ3d3mf9RqxNFalf_I293gWHU9KpofWpY2xeyXGivQ/exec';

const meals = document.querySelector('#meals');
const weekend = document.querySelector('#weekend');
const updated = document.querySelector('#last-updated');
const retry = document.querySelector('#retry');
const dates = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long', timeZone: 'America/New_York'
});

function renderMenu(rows) {
  if (!Array.isArray(rows) || rows.length < 5) throw new Error('Incomplete menu');
  const body = document.createDocumentFragment();
  const notes = document.createDocumentFragment();
  // The sheet uses Friday's dinner cell for its last edit time.
  const stamp = String(rows[4].Dinner || '').trim();
  const date = new Date(stamp);
  for (const [index, row] of rows.slice(0, 5).entries()) {
    const tr = document.createElement('tr');
    const day = document.createElement('th');
    day.scope = 'row';
    day.textContent = row.Day;
    tr.append(day);
    for (const meal of ['Lunch', 'Dinner']) {
      const cell = document.createElement('td');
      let text = String(row[meal] || '').trim();
      if (index === 4 && meal === 'Dinner') text = '';
      // Weekend notices are sometimes placed in otherwise blank meal cells.
      if (/^(Saturday|Sunday)\s*:/i.test(text)) {
        const note = document.createElement('p');
        note.textContent = text;
        notes.append(note);
        text = '';
      }
      cell.textContent = text || '—';
      tr.append(cell);
    }
    body.append(tr);
  }
  meals.replaceChildren(body);
  weekend.replaceChildren(notes);
  weekend.hidden = !weekend.childElementCount;
  updated.textContent = Number.isNaN(date.getTime()) ? '' : 'Updated ' + dates.format(date);
}

async function refreshMenu() {
  retry.hidden = true;
  if (!meals.rows.length) updated.textContent = 'Loading menu…';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(apiEndpoint, { signal: controller.signal });
    if (!response.ok) throw new Error('Menu unavailable');
    renderMenu(await response.json());
  } catch {
    updated.textContent = meals.rows.length
      ? 'Couldn’t refresh. Showing the last menu loaded.'
      : 'The menu couldn’t load.';
    retry.hidden = false;
  } finally {
    clearTimeout(timer);
  }
}

retry.addEventListener('click', refreshMenu);
refreshMenu();
setInterval(refreshMenu, 300000);
