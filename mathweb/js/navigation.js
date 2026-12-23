// One site navigation for both the Vietnamese lessons and the English fact lab.
// Each section attaches its own progress dialog to the shared trophy button.
function renderNavigation(page, topic) {
  const header = document.querySelector('header');
  const english = document.documentElement.lang.startsWith('en');
  const label = (vi, en) => english ? en : vi;
  const operations = [
    ['add', '+', 'Phép cộng', 'Addition'],
    ['sub', '−', 'Phép trừ', 'Subtraction'],
    ['multi', '×', 'Phép nhân', 'Multiplication'],
    ['div', '÷', 'Phép chia', 'Division']
  ];
  const facts = [
    ['addition', '+', 'Addition Facts'],
    ['subtraction', '−', 'Subtraction Facts'],
    ['multiplication', '×', 'Multiplication Facts'],
    ['division', '÷', 'Division Facts'],
    ['families', '△', 'Fact Families'],
    ['mixed', '±', 'Mixed Practice']
  ];
  const current = yes => yes ? 'aria-current="page"' : '';
  const link = (url, sign, name, selected) =>
    `<a href="${url}" ${current(selected)}><span aria-hidden="true">${sign}</span>${name}</a>`;
  const group = (id, title, selected, content) => `
    <div class="nav-group">
      <button type="button" class="nav-item${selected ? ' selected' : ''}" aria-expanded="false" aria-controls="${id}">
        ${title}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5"/></svg>
      </button>
      <div class="nav-panel" id="${id}" hidden>${content}</div>
    </div>`;
  const lessons = operations.map(([id,sign,vi,en]) =>
    link(id+'.html',sign,label(vi,en),page===id)).join('');
  const library = facts.map(([id,sign,name]) =>
    link(id==='multiplication'?'facts.html':'facts.html?topic='+id,sign,name,id===topic)).join('');
  header.innerHTML = `
    <div class="bar">
      <a class="logo" href="index.html"><svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M7 12h10m-5-5v10" stroke="#69b7ff"/><path d="M23 12h10" stroke="#ff8187"/>
        <path d="M8 24l8 8m0-8-8 8" stroke="#ffe44e"/><path d="M23 28h10m-5-5v.2m0 9.6v.2" stroke="#70e6ae"/>
      </svg>Toán Vui</a>
      <nav class="site-nav" aria-label="${label('Điều hướng chính','Main navigation')}">
        <a class="nav-item" href="index.html" ${current(!page)}>${label('Trang chủ','Home')}</a>
        ${group('lesson-links',label('Phép tính','Lessons'),operations.some(([id])=>id===page),lessons)}
        <a class="nav-item" href="practice.html" ${current(page==='practice')}>${label('Luyện tập','Practice')}</a>
        ${group('fact-links','<span lang="en">Math Facts</span> <small>EN</small>',page==='facts',
          `<div lang="en">${library}<a class="all-topics" href="index.html#math-facts">All Math Facts →</a></div>`)}
      </nav>
      <button id="progress" aria-haspopup="dialog"><svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M6 3h12v6a6 6 0 0 1-12 0z M6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 15v5M7 21h10"/>
      </svg>${label('Tiến độ','My progress')}</button>
    </div>`;

  const nav = header.querySelector('.site-nav');
  let openButton = null;
  function close() {
    if (!openButton) return;
    openButton.setAttribute('aria-expanded','false');
    openButton.nextElementSibling.hidden = true;
    openButton = null;
  }
  function show(button) {
    close();
    openButton = button;
    button.setAttribute('aria-expanded','true');
    button.nextElementSibling.hidden = false;
  }
  for (const button of nav.querySelectorAll('button')) {
    button.onclick = () => openButton === button ? close() : show(button);
    button.onkeydown = event => {
      if (event.key !== 'ArrowDown') return;
      event.preventDefault();
      show(button);
      button.nextElementSibling.querySelector('a').focus();
    };
  }
  document.addEventListener('click', event => {
    if (!openButton?.contains(event.target)) close();
  });
  document.addEventListener('focusin', event => {
    if (!openButton?.parentElement.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && openButton) {
      openButton.focus();
      close();
    }
  });
  window.addEventListener('pagehide', close);
}
