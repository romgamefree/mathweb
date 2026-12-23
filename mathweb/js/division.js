// Each frame keeps the work already written on the board. Only the current
// operation is highlighted, so stepping backwards needs no inverse operations.
function solveDivision(method, [a,b]) {
  const symbol = operations.div.symbol;
  const expression = a + ' ' + symbol + ' ' + b;
  const whole = Math.floor(a/b), remainder = a%b;
  const decimal = method === 'decimal' || method === 'both';
  const integerResult = whole + (remainder ? ' dư ' + remainder : '');
  const result = decimal ? String(a/b).replace('.', ',') : integerResult;
  const answer = decimal ? a/b : whole;
  const fields = [];
  let instruction = 'Tính thương rồi nhập kết quả bên dưới.';
  let question = expression + ' = ?';

  if(method === 'terms') {
    question = expression + ' = ' + integerResult;
    instruction = 'Đọc phép chia và điền từng số vào đúng ô bên dưới.';
    fields.push(['Số bị chia',a], ['Số chia',b], ['Thương',whole], ['Số dư',remainder]);
  } else {
    if(remainder && method !== 'decimal') {
      fields.push(['Thương',whole], ['Số dư',remainder]);
      instruction = 'Nhập thương nguyên và số dư. Số dư phải nhỏ hơn số chia.';
    }
    if(decimal) {
      fields.push(['Thập phân',answer,true]);
      instruction = method === 'both'
        ? 'Viết thương nguyên, số dư và kết quả thập phân. Dùng dấu phẩy hoặc dấu chấm.'
        : 'Chia tiếp đến khi hết dư. Nhập số thập phân bằng dấu phẩy hoặc dấu chấm.';
    }
    if(!fields.length) fields.push(['Đáp án',answer]);
  }

  const drills = [];
  let steps;
  if(method === 'groups') steps = sharingSteps(a,b,whole,drills);
  else if(method === 'inverse') {
    steps = inverseSteps(a,b,whole,symbol);
    drills.push({
      name:'Tìm thừa số', expected:whole,
      board:`${b} × ${drillInput('Thừa số còn thiếu')} = ${a}`,
      prompt:`Nhân ${b} với số nào để được ${a}?`,
      hint:`Đếm thêm ${b} cho đến khi được ${a}. Số lần đếm chính là thương.`
    });
  }
  else if(method === 'terms') steps = termSteps(a,b,whole,remainder,drills);
  else steps = longDivision(a,b,decimal,drills);

  const proof = decimal ? b+' × '+result : b+' × '+whole+(remainder ? ' + '+remainder : '');
  const summary = method === 'both' ? integerResult+' hoặc '+result : result;
  steps.push(step(steps.at(-1).board, `Kiểm tra: ${proof} = ${a}. Vậy ${expression} = ${summary}.`));
  const needsSummary = ['divide','decimal','both'].includes(method);
  return { expression, question, answer, result:summary, fields, steps, instruction, drills, needsSummary };
}

function blankAt(cx,baseline,width,label,decimal=false) {
  return `<foreignObject x="${cx-width/2}" y="${baseline-34}" width="${width}" height="42">
    ${drillInput(label,decimal)}</foreignObject>`;
}
function practiceBoard(art,height) {
  return `<svg class="chalk" viewBox="0 0 540 ${height}">${art}</svg>`;
}

function chalk(content, height, label) {
  return `<svg class="chalk" viewBox="0 0 540 ${height}" role="img" aria-label="${label}">${content}</svg>`;
}
function chalkText(x,y,text,color='white',size=39) {
  return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}">${text}</text>`;
}
const mint = '#70e6ae', gold = '#ffe555', red = '#ff7777', blue = '#76baff';

function sharingSteps(a,b,q,drills) {
  const frames = [];
  for(let n=0;n<=q;n++) {
    let art = chalkText(270,45,a,gold,48);
    const centers = Array.from({length:b},(_,i)=>270+(i-(b-1)/2)*Math.min(118,435/(b-1)));
    centers.forEach((x,i) => {
      const dx = (x-270)*0.83;
      art += `<g transform="translate(270 60) rotate(${-Math.atan2(dx,77)*180/Math.PI})">
        <path d="M0 0v${Math.hypot(dx,77)}l-8 -13m8 13 8 -13"/></g>
        <ellipse cx="${x}" cy="181" rx="42" ry="34" transform="rotate(${i%2?6:-6} ${x} 181)"/>`;
    });
    let groups = '';
    centers.forEach((x,i) => {
      if(n===0) {
        drills.push({
          name:'Chia đều', expected:q,
          board:practiceBoard(art+groups+blankAt(x,194,54,'Số xu của bạn thứ '+(i+1)),280),
          prompt:i===0 ? `Chia đều ${a} đồng xu cho ${b} bạn. Bạn đầu tiên nhận mấy đồng?`
            : `Còn ${a-i*q} đồng cho ${b-i} bạn. Bạn thứ ${i+1} nhận mấy đồng để các phần bằng nhau?`,
          hint:i===0 ? `Mỗi lượt chia hết ${b} đồng. Em chia được mấy lượt?` : 'Mỗi bạn nhận đúng bằng bạn đầu tiên.'
        });
        groups += chalkText(x,194,q,mint);
      }
    });
    art += centers.map(x=>chalkText(x,194,n||'?',n?mint:'white')).join('');
    const note = n===0 ? `Có ${a} đồng xu, chia đều cho ${b} bạn. Mỗi lượt tặng mỗi bạn một đồng. Mỗi bạn sẽ nhận được bao nhiêu?`
      : `Lượt ${n}: mỗi bạn có ${n} đồng. Đã chia ${b*n} đồng, còn ${a-b*n} đồng.`;
    if(n===q) art += chalkText(270,265,Array(b).fill(q).join(' + ')+' = '+a, mint,36);
    frames.push(step(chalk(art,280,note),note));
  }
  return frames;
}

function inverseSteps(a,b,q,symbol) {
  const frames = [step(`12 ${symbol} 4 = 3<br>`+highlight('4 × 3 = 12'),
    'Phép chia là phép tính ngược của phép nhân. Biết 4 nhóm, mỗi nhóm có 3 phần tử thì tổng là 12.')];
  const relation = b+' × ? = '+a;
  frames.push(step(relation, `Muốn tính ${a} ${symbol} ${b}, hãy tìm số nào nhân với ${b} thì được ${a}.`));
  for(let n=1;n<=q;n++) {
    const product = n*b;
    frames.push(step(`${b} × ${highlight(n)} = ${product}<br>${a} ${symbol} ${b} = ${n===q?highlight(q):'?'}`,
      n===q ? `Đúng bằng ${a}, vậy thương là ${q}.` : `${product} nhỏ hơn ${a}. Cộng thêm ${b} để thử nhóm tiếp theo.`));
  }
  return frames;
}

function termSteps(a,b,q,r,drills) {
  const terms = [
    [a, 'Số bị chia', 260,121, 'là số cần chia, viết bên trong dấu chia.'],
    [b, 'Số chia', 98,121, 'cho biết ta chia thành bao nhiêu phần bằng nhau, viết bên trái.'],
    [q, 'Thương', 260,50, 'cho biết mỗi phần nhận được bao nhiêu đơn vị nguyên, viết phía trên.'],
    [r, 'Số dư', 260,253, 'là phần còn lại sau khi chia, viết dưới cùng. Số dư luôn nhỏ hơn số chia.']
  ];
  return terms.map(([value,name,x,y,explain],i) => {
    let art = '<path d="M149 135 Q170 103 150 70 H350"/>';
    terms.slice(0,i+1).forEach(([,label,cx,cy],j) => {
      if(j<i) art += chalkText(cx,cy,terms[j][0],'white',46);
      const left = j===1;
      art += chalkText(left?82:449,left?165:cy-5,label,i===j?gold:mint,27);
    });
    if(i===3) art +=
      chalkText(244,186,'− '+q*b)+'<path d="M190 202h135"/>';
    drills.push({name,expected:value,board:practiceBoard(art+blankAt(x,y,70,name),275),
      prompt:`Điền ${name.toLowerCase()} vào ô trên bảng.`,hint:`${name} ${explain}`});
    art += chalkText(x,y,value,gold,46);
    const note = `${name} là ${value}. ${name} ${explain}`;
    return step(chalk(art,275,note),note);
  });
}

// Format an integer in units of 1/10^places without floating-point rounding.
function scaled(value, places) {
  const s = String(value).padStart(places+1,'0');
  return places ? s.slice(0,-places)+','+s.slice(-places) : s;
}

function longDivision(a,b,decimal,drills) {
  const frames = [];
  const source = String(a);
  const point = source.length;
  // The decimal lessons use terminating quotients with at most three places.
  if(decimal && a*1000 % b !== 0) throw new RangeError('Chọn phép chia hết sau tối đa ba chữ số thập phân.');
  const x = col => 112 + col*34 + (col>=point ? 12 : 0);
  const quotientY = 39;
  const y = row => 92 + row*84;
  let work = '', quotient = '', rest = 0, row = 0, extra = 0;
  let table = '', top = '', arrows = '', tableHeight = 0;
  // A comma occupies the gap between two adjacent columns, never a digit cell.
  function number(value, end, baseline, color='white') {
    const chars = [...String(value)];
    let col = end;
    return chars.reverse().map(c => c===','
      ? chalkText(x(col)+22,baseline,c,color)
      : chalkText(x(col--),baseline,c,color)).join('');
  }
  function diagram(overlay) {
    const end = point-1+extra;
    const dividend = source + (extra ? ','+'0'.repeat(extra) : '');
    const bracket =
      `<path d="M77 103 Q94 82 79 58 L${x(end)+26} 57"/>` + chalkText(43,92,b);
    return bracket + number(dividend,end,92) + top + work + arrows + overlay;
  }
  function frame(note, overlay='') {
    const height = Math.max(290, y(row)+64, table ? tableHeight : 0);
    frames.push(step(chalk(diagram(overlay)+table,height,note),note));
  }
  function ask(name,expected,prompt,hint,overlay,cx,cy,width,decimalInput=false) {
    const art = diagram(overlay + blankAt(cx,cy,width,name,decimalInput));
    const offset = 130;
    const multiples = name==='Chia' ? Array.from({length:10},(_,i)=>b+' × '+i+' = '+b*i) : null;
    drills.push({name,expected,prompt,hint,multiples,
      board:practiceBoard(`<g transform="translate(${offset} 0)">${art}</g>`,Math.max(255,cy+40,y(row)+40))});
  }
  frame(
    `Viết số bị chia ${a} bên trong, số chia ${b} bên trái. Ta sẽ viết thương ở phía trên, lần lượt từ trái sang phải.`,
    chalkText(112+(point-1)*17,quotientY,'Thương',mint,29));

  for(let col=0;col<point || (decimal && rest);col++) {
    const d = Number(source[col] || 0);
    const value = rest*10+d;
    const q = Math.floor(value/b);
    const product = q*b;
    const baseline = y(row);
    if(!quotient && value<b && col<point-1) {
      rest = value;
      frame(`${value} nhỏ hơn ${b}, chưa đủ chia. Lấy thêm chữ số ${source[col+1]} bên phải để được ${value*10+Number(source[col+1])}.`,
        number(value,col,baseline,gold));
      continue;
    }

    table = '';
    if(col>=point) {
      extra++;
      if(extra===1) top += chalkText(x(point-1)+22,quotientY,',',mint);
      frame(extra===1
        ? `Còn dư ${rest}. Muốn chia tiếp, viết dấu phẩy ở thương và thêm một số 0 sau dấu phẩy ở số bị chia. ${a},0 vẫn bằng ${a}.`
        : `Vẫn còn dư ${scaled(rest,extra-1)}. Viết thêm một chữ số 0 bên phải phần thập phân để tiếp tục chia.`,
        number(scaled(rest,extra-1),col-1,baseline,red));
    }
    const unit = ['đơn vị','phần mười','phần trăm','phần nghìn'][extra];
    // Keep the written remainder in its column, including the 0 in 09.
    const rowText = row && !extra ? String(rest)+d : scaled(value,extra);
    const current = number(rowText,col,baseline,gold);
    if(row>0) {
      arrows += `<path stroke="${blue}" d="M${x(col)} 106 V${baseline-37}l-6 -10m6 10 6 -10"/>`;
      const note = extra
        ? `Hạ 0. ${scaled(value,extra)} bằng ${value} ${unit}. Ta tính ${value} chia ${b}.`
        : `Hạ ${d} bên phải số dư ${rest}, được ${value}. Tiếp tục tính ${value} chia ${b}.`;
      const prefix = number(rowText.slice(0,-1),col-1,baseline);
      ask(extra?'Hạ thêm 0':'Hạ số',d,
        'Hạ chữ số theo mũi tên. Chỉ điền chữ số còn thiếu vào ô vàng.',
        extra ? 'Hạ chữ số 0 vừa thêm ở phần thập phân.'
          : `Nhìn lên đầu mũi tên và chép chữ số ${d} xuống bên phải số dư ${rest}.`,
        prefix,x(col),baseline+3,32);
      frame(note,current);
    }

    // The next multiple is the first one too large; display it as a comparison.
    table = chalkText(414,28,'Bội của '+b,blue,23)+chalkText(507,28,'Lần',blue,23);
    const start = q===0 ? 0 : 1;
    tableHeight = 76+(q+1-start)*30;
    for(let n=start;n<=q+1;n++) {
      const cy = 62+(n-start)*30;
      table += chalkText(414,cy,b*n,n===q?gold:n>q?'#999':'white',28);
      table += chalkText(507,cy,n,n===q?gold:red,28);
      if(n===q) table += `<ellipse cx="414" cy="${cy-10}" rx="32" ry="16" stroke="${gold}" stroke-width="2"/>
        <path stroke="${red}" d="M451 ${cy-10}h33l-9-5m9 5-9 5"/>`;
    }
    frame(`Đếm thêm ${b} mỗi lần. ${b} × ${q} = ${product} không vượt quá ${value}, còn ${b} × ${q+1} = ${product+b} thì quá lớn. Chọn ${q}.`,current);
    const digitX = x(col);
    const place = extra ? unit : places[point-col-1];
    const take = !row && col>0 ? `${source.slice(0,col)} nhỏ hơn ${b}, lấy ${value}. ` : '';
    ask('Chia',q,`${take}${value} chia ${b} được mấy lần? Viết một chữ số vào hàng ${place} của thương.`,
      `Tìm chữ số lớn nhất sao cho ${b} nhân với chữ số đó không vượt quá ${value}.`,
      current,digitX,quotientY,32);
    quotient += q;
    top += chalkText(digitX,quotientY,q,mint);
    const productText = scaled(product,extra);
    const boxWidth = Math.max(48,productText.length*22+12);
    const rightEdge = x(col)+16;
    ask('Nhân lại',productText,`Tính ${b} × ${scaled(q,extra)}. Điền tích vào dòng trừ.`,
      extra ? `Tính ${b} × ${q}, rồi dịch dấu phẩy sang trái ${extra} chữ số.`
        : `Nhân số chia ${b} với chữ số ${q} vừa viết ở thương.`,
      (row?current:'')+chalkText(rightEdge-boxWidth-15,baseline+41,'−'),
      rightEdge-boxWidth/2,baseline+41,boxWidth,extra>0);
    work += number('−'+scaled(product,extra),col,baseline+41);
    const left = x(col-rowText.replace(',','').length+1)-19;
    work += `<path d="M${left} ${baseline+50}H${x(col)+19}"/>`;
    frame(`Viết ${q} vào hàng ${unit==='đơn vị' ? places[point-col-1] : unit} của thương. Nhân lại: ${b} × ${scaled(q,extra)} = ${scaled(product,extra)}. Viết tích thẳng cột bên dưới.`,row?current:'');
    if(row) work += number(rowText,col,baseline);
    row++;
    rest = value-product;
    const diff = scaled(rest,extra);
    const diffWidth = Math.max(48,diff.length*22+12);
    ask('Trừ',diff,`Tính ${scaled(value,extra)} − ${productText}. Còn lại bao nhiêu?`,
      extra ? 'Đặt các dấu phẩy thẳng cột rồi trừ từ phải sang trái.' : `Lấy ${value} trừ tích vừa tính. Số dư phải nhỏ hơn ${b}.`,
      '',rightEdge-diffWidth/2,y(row),diffWidth,extra>0);
    const finalColumn = col>=point-1;
    const subtraction = `${scaled(value,extra)} − ${scaled(product,extra)} = ${diff}.`;
    let conclusion = ' Tiếp theo, hạ chữ số kế bên.';
    if(finalColumn) {
      if(!rest) conclusion = ' Đã hạ hết các chữ số và không còn dư, nên phép chia kết thúc.';
      else if(extra) conclusion = ` Thương tạm là ${scaled(quotient,extra)}, còn dư ${diff}.`;
      else conclusion = ` Thương nguyên là ${quotient}, dư ${rest}. Số dư nhỏ hơn ${b}.`;
    }
    let overlay = number(rest ? diff : 0,col,y(row),rest?red:mint);
    if(finalColumn) {
      const first = x(col-quotient.length+1);
      overlay += `<rect x="${first-20}" y="${quotientY-36}" width="${digitX-first+40}" height="48" rx="6" stroke="${blue}"/>`;
      overlay += chalkText(x(col)+61,y(row)-4,'← dư',red,23);
    }
    frame(subtraction + conclusion,overlay);
    if(finalColumn && rest && !extra) frames.at(-1).partialResult = quotient+' dư '+rest;
  }
  return frames;
}
