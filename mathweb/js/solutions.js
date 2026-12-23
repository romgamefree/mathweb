// Each step is a complete board snapshot: replay, back and hints use the same data.
const step = (board, note) => ({ board, note });
const sum = numbers => numbers.reduce((a,b) => a + b, 0);
const places = ['đơn vị','chục','trăm','nghìn','chục nghìn'];
const digits = n => [...String(n)].map(Number);
const parts = n => digits(n).map((d,i,arr) => d * 10 ** (arr.length-i-1));
const highlight = text => `<em>${text}</em>`;

// One active cell, even when it is inside the number line or a table.
function drillInput(label,decimal=false,signed=false) {
  return `<input id="work-cell" form="work-form" autocomplete="off" aria-label="${label}"
    inputmode="${signed?'text':decimal?'decimal':'numeric'}" placeholder="?" maxlength="8">`;
}

function drill(name,expected,board,prompt,hint) {
  return {name,expected,board:board.replace('{input}',drillInput(name)),prompt,hint};
}

function solve(key, method, numbers) {
  if (key === "div") return solveDivision(method, numbers);
  const [a,b] = numbers;
  const answers = {add: sum(numbers), sub: a-b, multi: a*b};
  const answer = answers[key];
  const result = String(answer);
  const expression = numbers.join(' ' + operations[key].symbol + ' ');
  const drills = [];
  const steps = methods[method](numbers, key, answer, drills);
  const check = {
    add: `Kiểm tra bằng cách lấy tổng trừ số hạng cuối: ${answer} − ${numbers.at(-1)} = ${sum(numbers.slice(0,-1))}.`,
    sub: `Kiểm tra bằng cách cộng hiệu với số trừ: ${answer} + ${b} = ${a}.`,
    multi: `Kiểm tra bằng phép chia: ${answer} ${operations.div.symbol} ${b} = ${a}.`,
  };
  steps.push(step(`${expression} = ${highlight(result)}`, check[key]));
  return { expression, question:expression+' = ?', answer, result, steps, drills, needsSummary:false };
}

function numberLine([a,b], key, answer, drills) {
  const dir = key === 'add' ? 1 : -1;
  const start = Math.min(0,a-1,answer-1);
  const end = Math.max(a+1,answer+1,0);
  const way = dir > 0 ? 'phải' : 'trái';
  const plot = (n,interactive=false) => {
    const x = v => 24 + (v-start)*48;
    const width = x(end)+24;
    let shapes = `<path d="M8 68H${width-8}l-6-5m6 5-6 5"/>`;
    for(let i=start;i<=end;i++) {
      shapes += `<path d="M${x(i)} 62v12"/><text x="${x(i)}" y="101">${i}</text>`;
      if(interactive) shapes += `<rect data-point="${i}" x="${x(i)-23}" y="47" width="46" height="68" rx="6"/>`;
    }
    for(let i=0;i<n;i++) {
      shapes += `<path stroke="var(--color)" d="M${x(a+i*dir)} 58q${dir*24} -64 ${dir*48} 0l${-dir*10} -6m${dir*10} 6v-12"/>`;
    }
    return `<svg class="axis" viewBox="0 0 ${width} 116" style="max-width:${width*1.5}px" aria-hidden="true">${shapes}
       <circle pointer-events="none" fill="var(--color)" cx="${x(a+n*dir)}" cy="68" r="7"/></svg>`;
  };
  const steps = [step(plot(0), `Bắt đầu ở số ${a}. ${dir>0?'Cộng thêm':'Trừ đi'} ${b} nghĩa là đi ${b} bước sang ${way}, mỗi bước một đơn vị.`)];
  for(let i=1;i<=b;i++) {
    const value = a+i*dir;
    const name = 'Bước nhảy '+i+' / '+b;
    drills.push({
      name,expected:value,
      board:plot(i-1,true)+`<div class="jump">${value-dir} ${operations[key].symbol} 1 = ${drillInput(name,false,true)}</div>`,
      prompt:`Từ ${value-dir}, đi một bước sang ${way}. Chạm vào số tiếp theo hoặc nhập số đó.`,
      hint:`Mỗi vạch cách nhau 1 đơn vị. ${dir>0?'Cộng thì đi sang phải, số lớn dần.':'Trừ thì đi sang trái, số nhỏ dần.'} Bên trái 0 là các số âm.`
    });
    const zero = value===0 && i<b ? ` Qua mốc 0, các số bên ${way} là số ${dir>0?'dương':'âm'}.` : '';
    steps.push(step(plot(i), `Đi sang ${way} từ ${value-dir} đến ${value}. Đã đi ${i} trong ${b} bước.${zero}`));
  }
  return steps;
}

function stack(rows, symbol, result, carry = '') {
  return `<div class="stack"><small>${carry}</small>${rows.map((r,i) =>
    `<div>${i===rows.length-1 ? '<b>'+symbol+'</b>' : ''}${r}</div>`).join('')}
    <em>${result}</em></div>`;
}

function column(nums,key,answer,drills) {
  const plus = key === 'add';
  const sign = operations[key].symbol;
  const width = String(Math.max(...nums)).length;
  const steps = [step(stack(nums,sign,'?'), 'Viết các số thẳng hàng đơn vị, chục, trăm… Tính từ phải sang trái. Ô trống bên trái được tính là 0.')];
  let carry = 0, written = '';
  for(let i=0;i<width;i++) {
    const values = nums.map(n => Math.floor(n/10**i)%10);
    const incoming = carry;
    const place = 'Hàng '+places[i];
    const pending = incoming ? (plus?'Nhớ ':'Mượn ')+incoming+' '+places[i] : '';
    let note = `Hàng ${places[i]}: `;
    let value;
    if(plus) {
      if(carry) values.push(carry);
      value = sum(values);
      drills.push(drill(place,value%10,stack(nums,sign,'{input}'+written,pending),
        `${values.join(' + ')} bằng bao nhiêu? Viết chữ số cuối của tổng vào hàng ${places[i]}.`,
        'Cộng các chữ số cùng cột'+(incoming?' và cộng thêm '+incoming+' đã nhớ':'')+'. Nếu tổng có hai chữ số, chỉ viết chữ số bên phải.'));
      note += `${values.join(' + ')} = ${value}. `;
      carry = Math.floor(value/10);
      if(carry) drills.push(drill('Ghi nhớ',carry,stack(nums,sign,value%10+written,'Nhớ {input} '+places[i+1]),
        `Tổng ở hàng ${places[i]} là ${value}. Em nhớ mấy sang hàng ${places[i+1]}?`,
        'Mỗi nhóm 10 đơn vị ở cột này đổi được 1 đơn vị ở cột bên trái.'));
      note += `Viết ${value%10}${carry ? ', nhớ '+carry+' sang hàng '+places[i+1] : ''}.`;
    } else {
      const [top,bottom] = values;
      const take = bottom + carry;
      if(carry) note += `cộng 1 đã mượn vào số trừ: ${bottom} + 1 = ${take}. `;
      carry = Number(top < take);
      const adjustment = incoming ? `Tính cả lần mượn trước: ${bottom} + 1 = ${take}. ` : '';
      if(carry) drills.push(drill('Mượn',top+10,stack(nums,sign,'·'+written,top+' + 10 = {input}'),
        `${adjustment}${top} nhỏ hơn ${take}. Mượn 1 ${places[i+1]} thì có bao nhiêu ${places[i]}?`,
        `Đổi 1 ${places[i+1]} thành 10 ${places[i]} rồi cộng vào ${top}.`));
      if(carry) note += `${top} nhỏ hơn ${take}, mượn 1 ${places[i+1]} để thêm 10 ${places[i]}. `;
      value = top + 10*carry - take;
      drills.push(drill(place,value,stack(nums,sign,'{input}'+written,carry?'Mượn 1 '+places[i+1]:pending),
        `${adjustment}Viết kết quả ${top+10*carry} − ${take} vào hàng ${places[i]}.`,
        `Đếm từ ${take} lên đến ${top+10*carry}. Nếu hai số bằng nhau thì viết 0.`));
      note += `${top+10*carry} − ${take} = ${value}. Viết ${value}.`;
    }
    written = value%10 + written;
    steps.push(step(stack(nums,sign,written, carry ? (plus?'Nhớ ':'Mượn ')+carry+' '+places[i+1] : ''), note));
  }
  if(carry) {
    drills.push(drill('Số nhớ cuối',carry,stack(nums,sign,'{input}'+written),
      `Đã cộng hết các cột. Viết số nhớ còn lại ở hàng ${places[width]}.`,'Xem lại số vừa nhớ ở bước trước.'));
    steps.push(step(stack(nums,sign,answer), `Viết thêm ${carry} ở hàng ${places[width]} vì vẫn còn số nhớ.`));
  }
  return steps;
}

function repeat([a,b],key,answer,drills) {
  const steps = [step(`${a} × ${b}`, `Lấy ${a} tất cả ${b} lần. Viết thành tổng có ${b} số hạng, mỗi số bằng ${a}.`)];
  for(let n=1;n<=b;n++) {
    drills.push(drill('Nhóm '+n+' / '+b,a*n,Array(n).fill(a).join(' + ')+' = {input}',
      n===1 ? `Mỗi nhóm có ${a} phần tử. Một nhóm có bao nhiêu phần tử?` : `Thêm nhóm thứ ${n}. Bây giờ có tất cả bao nhiêu phần tử?`,
      `Cộng thêm ${a} vào số đã có: ${(n-1)*a} + ${a}.`));
    steps.push(step(Array(n).fill(a).join(' + ') + ' = ' + highlight(a*n),
      n===1 ? `Bắt đầu với nhóm thứ nhất có ${a} phần tử.` : `Thêm nhóm thứ ${n}: ${a*(n-1)} + ${a} = ${n*a}.`));
  }
  return steps;
}

function multiply([a,b],key,answer,drills) {
  const steps = [step(stack([a,b],'×','?'), 'Đặt tính thẳng cột. Nhân lần lượt từng chữ số của số dưới với số trên, bắt đầu từ bên phải.')];
  const products = [];
  parts(b).reverse().forEach((part,i) => {
    const digit = part / 10**i;
    let carry = 0, written = '';
    const line = (text,remember='') => stack([a,b],'×',[...products,text].join('<br>'),remember);
    if(i) drills.push(drill('Dịch hàng',0,line('{input}'),
      `Đang nhân với ${digit} ${places[i]}. Điền chữ số giữ chỗ ở hàng đơn vị của tích riêng này.`,
      `Nhân với ${part} tức là nhân với ${digit} rồi nhân với ${10**i}. Tích là số tròn chục.`));
    digits(a).reverse().forEach((d,j,arr) => {
      const incoming = carry;
      const value = digit*d + carry;
      const calc = `${digit} × ${d}${carry ? ' + '+carry : ''} = ${value}`;
      const last = j === arr.length-1;
      carry = last ? 0 : Math.floor(value/10);
      const write = last ? value : value%10;
      const suffix = written+'0'.repeat(i);
      drills.push(drill('Tích riêng '+(i+1),write,
        line('{input}'+suffix,incoming?'Nhớ '+incoming:''),
        `Tính ${digit} × ${d}${incoming?' + '+incoming:''}. ${last?'Viết toàn bộ kết quả còn lại.':'Viết chữ số hàng đơn vị của kết quả.'}`,
        `Nhân ${digit} với chữ số hàng ${places[j]} của ${a}${incoming?', sau đó cộng '+incoming+' đã nhớ':''}.`));
      written = write + written;
      if(carry) drills.push(drill('Ghi nhớ',carry,line(written+'0'.repeat(i),'Nhớ {input}'),
        `Vừa tính được ${value}, đã viết ${write}. Cần nhớ mấy cho lượt nhân tiếp theo?`,
        'Số nhớ là số chục trong kết quả vừa tính.'));
      const shift = i ? `Vì ${digit} ở hàng ${places[i]}, viết sẵn ${i} chữ số 0 bên phải. ` : '';
      steps.push(step(stack([a,b],'×',[...products,written+'0'.repeat(i)].join('<br>')),
        (j===0 ? shift : '') + calc + `. Viết ${write}${carry ? ', nhớ '+carry : ''}.`));
    });
    products.push(a*part);
  });
  if(products.length>1) {
    column(products,'add',answer,drills);
    steps.push(step(stack(products,'+',sum(products)), `Cộng các tích riêng: ${products.join(' + ')} = ${sum(products)}.`));
  }
  return steps;
}

function grid(cols,rows,cells) {
  return `<table class="math-grid"><thead><tr><th>×</th>${cols.map(v=>'<th>'+v+'</th>').join('')}</tr></thead><tbody>` +
    rows.map((r,i)=>`<tr><th>${r}</th>${cols.map((_,j)=>`<td>${cells[i*cols.length+j] || ''}</td>`).join('')}</tr>`).join('') + '</tbody></table>';
}

function expand([a,b],box,drills) {
  const cols = parts(a), rows = parts(b);
  const split = `(${cols.join(' + ')}) × (${rows.join(' + ')})`;
  const products = [];
  if(!box) {
    for(const n of [a,b]) {
      const values = parts(n);
      if(values.length<2) continue;
      values.forEach((part,i) => {
        const splitRow = values.map((v,j)=>j<i?v:j===i?'{input}':'…').join(' + ');
        const place = places[values.length-i-1];
        drills.push(drill('Tách số',part,n+' = '+splitRow,
          `Chữ số ${digits(n)[i]} ở hàng ${place} của ${n} có giá trị bao nhiêu?`,
          `Lấy ${digits(n)[i]} nhân với ${10**(values.length-i-1)}.`));
      });
    }
  }
  const steps = [step(box ? grid(cols,rows,[]) : split,
    `Tách theo giá trị từng hàng: ${a} = ${cols.join(' + ')}${rows.length>1 ? ' và '+b+' = '+rows.join(' + ') : ''}. Nhân mỗi phần của số thứ nhất với từng phần của số thứ hai.`)];
  rows.forEach(y => cols.forEach(x => {
    const calc = `${x} × ${y} = ${x*y}`;
    const board = box ? grid(cols,rows,[...products.map(String),'{input}'])
      : split+'<br>'+x+' × '+y+' = {input}';
    drills.push(drill(box?'Điền ô':'Tích riêng '+(products.length+1),x*y,board,
      box?`Điền tích tại cột ${x}, dòng ${y}.`:`Nhân phần ${x} với phần ${y}.`,
      `Tính ${x} × ${y}. Có thể nhân các chữ số khác 0 trước rồi viết thêm các số 0 ở cuối.`));
    products.push(x*y);
    steps.push(step(box ? grid(cols,rows,products.map(String)) : split+'<br>'+highlight(calc),
      (box ? `Ô ở cột ${x}, dòng ${y}: ` : 'Tích riêng thứ '+products.length+': ') + calc + '.'));
  }));
  drills.push(drill('Cộng các tích',sum(products),
    (box?grid(cols,rows,products.map(String)):'')+'<div class="product-sum">'+products.join(' + ')+' = {input}</div>',
    'Cộng tất cả các tích riêng để tìm kết quả.','Cộng từng dòng rồi cộng các tổng lại. Mỗi tích chỉ tính một lần.'));
  steps.push(step(products.join(' + ')+' = '+highlight(sum(products)), 'Cộng tất cả các tích riêng, mỗi tích chỉ tính một lần.'));
  return steps;
}

function lattice([a,b],key,answer,drills) {
  const cols = digits(a), rows = digits(b), cells = [];
  const diagonals = Array.from({length:cols.length+rows.length},()=>[]);
  const board = () => grid(cols, rows, cells);
  const steps = [step(board(), 'Viết từng chữ số của thừa số thứ nhất ở trên và thừa số thứ hai bên trái. Mỗi ô chứa tích của hai chữ số tương ứng.')];
  rows.forEach((y,i) => cols.forEach((x,j) => {
    const index = cols.length+rows.length-2-i-j;
    const tens = Math.floor(x*y/10), ones = x*y%10;
    drills.push(drill('Nhân trong ô',x*y,grid(cols,rows,[...cells,'{input}']),
      `Tính ${x} × ${y}. Điền tích vào ô, bảng sẽ tách chục và đơn vị.`,
      `Lấy ${x} cộng lại ${y} lần. Với tích nhỏ hơn 10, góc chục sẽ ghi 0.`));
    diagonals[index].push(ones);
    diagonals[index+1].push(tens);
    cells.push(`<span class="diagonal"><span data-band="${index+1}">${tens}</span><span data-band="${index}">${ones}</span></span>`);
    steps.push(step(board(), `${x} × ${y} = ${x*y}. Ghi ${tens} ở góc trên trái (chục), ${ones} ở góc dưới phải (đơn vị).`));
  }));
  let carry = 0, written = '';
  diagonals.forEach((values,i) => {
    const previous = carry;
    if(previous) values.push(previous);
    const value = sum(values);
    carry = Math.floor(value/10);
    if(!value && i===diagonals.length-1) return;
    const band = board().replaceAll(`data-band="${i}"`, 'class="lit"');
    drills.push(drill('Đường chéo '+(i+1),value%10,band+'<div class="band-total">{input}'+written+'</div>',
      `Cộng các số màu vàng${previous?' và thêm '+previous+' đã nhớ':''}. Viết chữ số đơn vị của tổng.`,
      `Tính ${values.join(' + ')}. Ghi chữ số cuối vào bên trái kết quả đã có.`));
    written = value%10 + written;
    if(carry) drills.push(drill('Ghi nhớ',carry,band+'<div class="band-total">Nhớ {input}</div>',
      `Tổng đường chéo là ${value}. Cần nhớ mấy sang đường chéo tiếp theo?`,'Cứ 10 đơn vị đổi thành 1 chục.'));
    steps.push(step(board().replaceAll(`data-band="${i}"`, 'class="lit"') + highlight(written),
      `Đường chéo thứ ${i+1} tính từ góc dưới phải${previous ? ' (cộng thêm '+previous+' đã nhớ)' : ''}: ${values.join(' + ')} = ${value}. Viết ${value%10}${carry ? ', nhớ '+carry+' sang đường chéo sau' : ''}.`));
  });
  return steps;
}

const methods = {
  line: numberLine, column, repeat, multiply, lattice,
  expand: (nums,key,answer,drills) => expand(nums,false,drills),
  box: (nums,key,answer,drills) => expand(nums,true,drills)
};
