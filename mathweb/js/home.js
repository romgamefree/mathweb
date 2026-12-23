// Hand-drawn counters show the same calculation as the equation below.
function counter(x, y, color, crossed = false) {
  return `<g transform="translate(${x} ${y}) rotate(${x % 29 - 15})">
    <path fill="${color}" d="M-12 0Q-12-13 1-12Q12-12 12 0Q12 12 0 12Q-12 11-12 0"/>
    <path d="M-7-3Q-6-7-2-7" stroke="white" opacity=".65" stroke-width="2"/>
    ${crossed ? '<path d="M-15 15L15-15" stroke="#ff7179" stroke-width="4"/>' : ''}
  </g>`;
}
function thumbnail(key, op) {
  const c = op.color;
  const white = '#fafafa';
  const dots = (n, x, step, color, crossFrom = n, y = 62) =>
    Array.from({length:n}, (_,i) => counter(x+i*step, y+(i%2)*2, color, i>=crossFrom)).join('');
  const groups = (n, size) => Array.from({length:n}, (_,i) => {
    const x = 150 + (i-(n-1)/2) * (size*30+20);
    return `<g transform="translate(${x} 62) rotate(${i%2 ? 3 : -3})">
      <ellipse rx="${size*15+6}" ry="26" stroke="${c}" stroke-width="2.7"/>
      ${dots(size, (1-size)*15, 30, white, size, 0)}</g>`;
  }).join('');
  const pictures = {
    add: dots(3,55,32,c) + '<path d="M151 63h22m-11 -11v22" stroke="white" stroke-width="4"/>' + dots(2,206,32,c),
    sub: dots(5,70,40,white,3),
    multi: groups(3,2),
    div: groups(2,3)
  };
  const [a,b,result] = {add:[3,2,5],sub:[5,2,3],multi:[2,3,6],div:[6,2,3]}[key];
  return `<svg class="picture" viewBox="0 0 300 190" aria-hidden="true">
    ${pictures[key]}
    <g transform="rotate(-2 150 130)" text-anchor="middle">
      <text x="54" y="151">${a}</text><text x="100" y="151" fill="${c}">${op.symbol}</text>
      <text x="147" y="151">${b}</text><text x="193" y="151">=</text>
      <text x="242" y="152" fill="${c}">${result}</text>
      <path d="M220 162q23-5 44-3m-36 7 30-2" stroke="${c}" stroke-width="2.7"/>
    </g>
    <path stroke="${c}" stroke-width="2.5" d="M253 103l5-10m3 15 10-6m-7 13 10-1"/>
  </svg>`;
}

$('#cards').innerHTML = Object.entries(operations).map(([key, op]) => {
  const {count,total} = totals(key);
  return `<a class="card" href="${key}.html" style="--color:${op.color}">
    ${thumbnail(key,op)}
    <div><h3>${op.name}</h3>
    <span>${op.topics.length} dạng bài <b>·</b> ${count ? count+'/' : ''}${total} bài tập</span></div>
    <i>${icon('arrow')}</i></a>`;
}).join('');

document.querySelectorAll('.switch button').forEach(button => {
  button.innerHTML = icon(button.dataset.icon);
  button.onclick = () => {
    $('.switch [aria-pressed=true]').ariaPressed = 'false';
    button.ariaPressed = 'true';
    $('#cards').classList.toggle('list', button.dataset.icon === 'list');
  };
});
