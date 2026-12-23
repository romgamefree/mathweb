const page = document.body.dataset.page;
const $ = selector => document.querySelector(selector);
const paths = {
  trophy: 'M6 3h12v6a6 6 0 0 1-12 0z M6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 15v5M7 21h10',
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  list: 'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  back: 'M20 12H4m7-7-7 7 7 7',
  book: 'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  pen: 'M4 15 16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1z M14 5l5 5',
  close: 'M5 5l14 14M19 5 5 19',
  replay: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  play: 'M6 3v18l15-9z'
};
function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
}

const storageKey = 'toan-vui:v1';
let solved = new Set();
try { solved = new Set(JSON.parse(localStorage.getItem(storageKey))); } catch {}
function markSolved(id) {
  solved.add(id);
  try { localStorage.setItem(storageKey, JSON.stringify([...solved])); } catch {}
}
function exerciseId(key, index, i) {
  // Keep the original IDs of the five division topics after inserting new lessons.
  const id = key === 'div' ? [0,1,2,'lower','terms',3,'tenths','hundredths','thousandths',4][index] : index;
  return [key,id,i].join(':');
}
function countFor(key, index) {
  return operations[key].topics[index].tasks.filter((_, i) => solved.has(exerciseId(key,index,i))).length;
}
function totals(key) {
  const { topics } = operations[key];
  return {
    count: topics.reduce((n, _, i) => n + countFor(key, i), 0),
    total: topics.reduce((n, t) => n + t.tasks.length, 0)
  };
}

renderNavigation(page);
$('header').insertAdjacentHTML('afterend', '<dialog aria-labelledby="progress-title"></dialog>');
$('#progress').onclick = () => {
  const modal = $('dialog');
  modal.innerHTML = `<div class="row"><h2 id="progress-title">Tiến độ của em</h2>
    <button aria-label="Đóng">${icon('close')}</button></div>
    <p>Số bài đã giải đúng trên trình duyệt này</p>` +
    Object.entries(operations).map(([key, op]) => {
      const {count, total} = totals(key);
      return `<a href="${key}.html"><div class="row">${op.name}<span>${count} / ${total}</span></div>
        <progress style="accent-color:${op.color}" value="${count}" max="${total}"></progress></a>`;
    }).join('');
  $('dialog button').onclick = () => modal.close();
  modal.showModal();
};
