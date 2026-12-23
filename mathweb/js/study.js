const mixed = page === 'practice';
const main = $('main');
const title = mixed ? 'Luyện tập tổng hợp' : operations[page].name;
document.title = title + ' • Toán Vui';

// Stable IDs allow the same exercise to count once in either practice mode.
const exercises = Object.entries(operations).flatMap(([key,op]) =>
  op.topics.flatMap((topic,t) => topic.tasks.map((_,i) => ({key,t,i,id:exerciseId(key,t,i)}))));

function newRound() {
  const pool = exercises.slice();
  const take = key => {
    const matching = pool.filter(item => !key || item.key===key);
    const fresh = matching.filter(item => !solved.has(item.id));
    const choices = fresh.length ? fresh : matching;
    const item = choices[Math.floor(Math.random()*choices.length)];
    pool.splice(pool.indexOf(item),1);
    return item;
  };
  const items = Object.keys(operations).map(take);
  while(items.length<10) items.push(take());
  return Array.from({length:10}, () => items.splice(Math.floor(Math.random()*items.length),1)[0]);
}

let round = mixed ? newRound() : [];
let topicIndex = 0, question = 0, practicing = mixed;
let solution, currentStep, timer, correct, score = 0;
let delay = 4000;

function currentExercise() {
  return mixed ? round[question] : exercises.find(e => e.key===page && e.t===topicIndex && e.i===question);
}

function sidebar() {
  if(mixed) return `<aside><h3>10 câu ngẫu nhiên</h3>
    <p>Luyện cả bốn phép tính. Mỗi câu giải đúng được 1 điểm.</p>
    <strong id="score">Đã đúng: ${score} / 10</strong>
    <progress max="10" value="${score}"></progress></aside>`;
  return `<aside><h3>Các dạng bài</h3>${operations[page].topics.map((topic,i) =>
    `<button data-topic="${i}" aria-pressed="${topicIndex===i}">
      <span>${i+1}</span><strong>${topic.name}<small>${topic.example.join(' '+operations[page].symbol+' ')}</small></strong>
      <small>${countFor(page,i)}/${topic.tasks.length}</small></button>`
  ).join('')}</aside>`;
}

function lessonControls() {
  return `<div class="controls">
    <button id="prev" aria-label="Bước trước">${icon('back')}</button>
    <button id="next" class="primary">Bước tiếp ${icon('arrow')}</button>
    <button id="play"></button>
    <select id="speed" aria-label="Tốc độ tự phát">
      <option value="4000">Bình thường</option><option value="7500">Chậm</option>
    </select>
    <button id="all">Xem tất cả</button>
    ${topicIndex+1<operations[page].topics.length ? '<button id="next-topic" hidden>Ví dụ tiếp →</button>' : ''}
  </div>`;
}

function practiceControls(topic,nums) {
  const negative = solution.answer < 0 || topic.method === 'line';
  const fields = solution.fields || [['Đáp án',solution.answer]];
  const inputs = fields.map(([label,,decimal]) => `<label>${fields.length>1 ? label : ''}
    <input required aria-label="${label}" placeholder="${fields.length>1?'?':label}"
      inputmode="${decimal?'decimal':negative?'text':'numeric'}"
      pattern="${decimal?'[0-9]+([.,][0-9]+)?':'-?[0-9]+'}" maxlength="10" autocomplete="off"></label>`);
  return `<form id="work-form">
    ${topic.method==='column' ? scratchpad(nums) : ''}
    <div class="answers" ${solution.drills?'hidden':''}>${inputs.join('')}
    <button class="primary">Kiểm tra</button></div>
    <div id="feedback" role="status"></div>
    <div class="controls">
      ${solution.drills?'<button class="primary" id="check-step">Kiểm tra bước</button>':''}
      <button type="button" id="hint">Gợi ý từng bước</button>
      <button type="button" id="forward" class="primary" hidden>Bài tiếp ${icon('arrow')}</button>
    </div>
  </form>`;
}

function scratchpad(nums) {
  const width = Math.max(String(solution.answer).length, ...nums.map(n=>String(n).length));
  const cells = label => Array.from({length:width},(_,i) =>
    `<input inputmode="numeric" maxlength="1" aria-label="${label} hàng ${places[width-i-1]}">`).join('');
  return `<details><summary>Đặt tính trên giấy nháp</summary><div class="scratch">
    <div>${cells(currentExercise().key==='sub' ? 'Mượn' : 'Nhớ')}</div>
    ${nums.map((n,i)=>`<div>${i===nums.length-1 ? operations[currentExercise().key].symbol : ''}${digits(n).map(d=>'<span>'+d+'</span>').join('')}</div>`).join('')}
    <div>${cells('Kết quả')}</div></div></details>`;
}

function render() {
  stop();
  const {key,t,i} = currentExercise();
  const op = operations[key], topic = op.topics[t];
  const nums = practicing ? topic.tasks[i] : topic.example;
  solution = solve(key, topic.method, nums);
  currentStep = practicing && !solution.drills ? -1 : 0;
  correct = false;
  main.style.setProperty('--color',op.color);
  const count = mixed ? round.length : topic.tasks.length;
  main.innerHTML = `
    <div class="crumb"><a href="index.html">${icon('back')} Trang chủ</a> / ${title}</div>
    <div class="study">
      ${sidebar()}
      <section>
        <div class="row study-title"><h1>${topic.name}</h1>
        ${mixed ? '' : `<div class="switch">
          <button id="learn" aria-pressed="${!practicing}">${icon('book')} Học</button>
          <button id="practice" aria-pressed="${practicing}">${icon('pen')} Bài tập</button></div>`}
        </div>
        ${methodGuide(key,topic)}
        <div class="board ${key==='div'?'division':''}">
            <div class="prompt">${practicing ? 'Bài '+(question+1)+' / '+count : 'Ví dụ'} <b>${solution.expression} = ?</b></div>
          <div id="visual"></div>
          <div id="caption" aria-live="polite"></div>
        </div>
        ${practicing ? practiceControls(topic,nums) : lessonControls()}
        <div id="breakdown"></div>
      </section>
    </div>`;
  bindTopics();
  bindMethodGuide(key,topic);
  if(practicing) bindPractice(count);
  else bindLesson();
  showStep();
}

function bindTopics() {
  if(mixed) return;
  const selected = $('aside [aria-pressed=true]');
  $('aside').scrollLeft = selected.offsetLeft - $('aside').offsetLeft - 8;
  document.querySelectorAll('[data-topic]').forEach(button => {
    button.onclick = () => {
      topicIndex = Number(button.dataset.topic);
      question = 0;
      render();
    };
  });
  $('#learn').onclick = () => { practicing = false; render(); };
  $('#practice').onclick = () => {
    if(practicing) return;
    practicing = true;
    render();
  };
}

function showStep() {
  if(practicing && solution.drills) {
    showDrill();
    return;
  }
  const active = solution.steps[currentStep];
  const lastStep = currentStep===solution.steps.length-1;
  $('.prompt b').hidden = (!active && !solution.setup) || (lastStep && !solution.fields);
  if(solution.fields) {
    const displayResult = lastStep ? solution.result : active?.partialResult;
    $('.prompt b').textContent = displayResult ? solution.expression+' = '+displayResult : solution.question;
  }
  const content = active ? active.board : solution.setup || solution.question || solution.expression + ' = <em>?</em>';
  $('#visual').innerHTML = '<div>' + content + '</div>';
  $('#caption').innerHTML = active
    ? `<strong>Bước ${currentStep+1} / ${solution.steps.length}</strong>${active.note}`
    : solution.instruction || 'Tự tính rồi nhập kết quả bên dưới.';
  if(practicing) return;
  const last = currentStep === solution.steps.length-1;
  $('#prev').disabled = currentStep === 0;
  $('#next').innerHTML = (last ? 'Làm bài tập' : 'Bước tiếp') + icon('arrow');
  if(last) stop();
  if($('#next-topic')) $('#next-topic').hidden = !last;
  $('#play').innerHTML = timer ? 'Tạm dừng' : last ? icon('replay')+' Xem lại' : icon('play')+' Tự phát';
}

function stop() {
  clearInterval(timer);
  timer = null;
}
function play() {
  timer = setInterval(() => { currentStep++; showStep(); },delay);
}
function bindLesson() {
  if($('#next-topic')) $('#next-topic').onclick = () => $('[data-topic="'+(topicIndex+1)+'"]').click();
  $('#prev').onclick = () => { stop(); currentStep--; showStep(); };
  $('#next').onclick = () => {
    stop();
    if(currentStep === solution.steps.length-1) $('#practice').click();
    else { currentStep++; showStep(); }
  };
  $('#play').onclick = () => {
    if(timer) stop();
    else {
      if(currentStep===solution.steps.length-1) currentStep=0;
      play();
    }
    showStep();
  };
  $('#speed').value = delay;
  $('#speed').onchange = event => {
    delay = Number(event.target.value);
    if(timer) { stop(); play(); }
  };
  let previousStep;
  $('#all').onclick = () => {
    stop();
    const open = !$('#breakdown').innerHTML;
    if(page==='div') {
      if(open) {
        previousStep = currentStep;
        currentStep = solution.steps.length-1;
      } else if(currentStep===solution.steps.length-1) currentStep = previousStep;
    }
    showStep();
    $('#breakdown').innerHTML = open ? '<h3>Lời giải chi tiết</h3><ol>' +
      solution.steps.map(s=>'<li>'+s.note+'</li>').join('') + '</ol><b>' +
      solution.expression+' = '+solution.result+'</b>' : '';
    $('#all').textContent = open ? 'Thu gọn' : 'Xem tất cả';
  };
}

function showDrill() {
  const task = solution.drills[currentStep];
  const total = solution.drills.length + Number(solution.needsSummary);
  $('.prompt b').textContent = correct ? solution.expression+' = '+solution.result : solution.question;
  const completed = solution.steps.at(solution.fields ? -1 : -2);
  $('#visual').innerHTML = '<div>'+(task?.board || completed.board)+'</div>';
  if(task && $('#work-cell').closest('.stack em') && Number(task.expected)>=10) {
    $('#work-cell').classList.add('two-digits');
  }
  $('#visual').onclick = task ? event => {
    const point = event.target.dataset.point;
    const input = $('#work-cell');
    if(point!==undefined) {
      input.value = point;
      $('#work-form').requestSubmit();
    } else input.focus();
  } : null;
  $('#caption').innerHTML = correct ? solution.steps.at(-1).note :
    `<strong>Bước ${currentStep+1} / ${total} · ${task?.name || 'Ghi kết quả'}</strong>`+
    (task?.prompt || solution.instruction);
  $('.answers').hidden = !!task || correct;
  $('.answers').querySelectorAll('input').forEach(input=>input.disabled = !!task || correct);
  $('#check-step').hidden = !task;
  $('#check-step').disabled = !task;
  $('#hint').hidden = correct;
  $('#hint').textContent = 'Gợi ý';
}

function bindPractice(count) {
  const inputs = [...document.querySelectorAll('.answers input')];
  let hintShown = false;
  const last = question === count-1;
  if(last) $('#forward').textContent = 'Xem kết quả';
  document.querySelectorAll('.scratch div:last-child input').forEach(cell => {
    cell.oninput = () => {
      inputs[0].value = [...document.querySelectorAll('.scratch div:last-child input')].map(c=>c.value).join('');
    };
  });
  $('#hint').onclick = () => {
    if(solution.drills) {
      const task = solution.drills[currentStep];
      const hint = task?.hint || (solution.fields.length===3
        ? 'Thương nguyên là phần trước dấu phẩy. Số dư nguyên là kết quả lần trừ đầu tiên, trước khi hạ thêm 0. Sau đó đọc toàn bộ thương thập phân.'
        : 'Đọc thương trên bảng. Nếu bài yêu cầu số dư, xem dòng cuối cùng.');
      $('#feedback').className = 'tip';
      $('#feedback').textContent = hintShown && task ? 'Ô này cần điền '+task.expected+'. '+hint : hint;
      if(task?.multiples && !hintShown) {
        $('#feedback').insertAdjacentHTML('beforeend','<div class="hint-table">'+
          task.multiples.map(item=>'<span>'+item+'</span>').join('')+'</div>');
      }
      hintShown = true;
      if(task) $('#hint').textContent = 'Xem đáp án bước này';
      $('#work-cell')?.focus();
      return;
    }
    currentStep++;
    showStep();
    $('#hint').disabled = currentStep===solution.steps.length-1;
  };
  $('form').onsubmit = event => {
    event.preventDefault();
    if(correct) return;
    const task = solution.drills?.[currentStep];
    const feedback = $('#feedback');
    if(task) {
      const input = $('#work-cell');
      const value = input.value.trim().replace(',','.').replace('−','-');
      if(!/^-?[0-9]+(?:\.[0-9]+)?$/.test(value) || Number(value)!==Number(String(task.expected).replace(',','.'))) {
        feedback.className = 'error';
        feedback.textContent = value ? 'Chưa đúng. '+task.hint : 'Điền số vào ô màu vàng trên bảng nhé.';
        input.focus();
        input.select();
        return;
      }
      currentStep++;
      hintShown = false;
      if(currentStep<solution.drills.length || solution.needsSummary) {
        showDrill();
        feedback.className = 'ok';
        feedback.textContent = 'Đúng rồi! '+task.name+': '+task.expected+'.';
        ($('#work-cell') || inputs[0]).focus();
        return;
      }
    } else {
      const fields = solution.fields || [['Đáp án',solution.answer]];
      const incorrect = fields.findIndex(([,expected],i) =>
        Number(inputs[i].value.replace(',','.')) !== expected);
      if(incorrect!==-1) {
        feedback.className = 'error';
        feedback.textContent = fields[incorrect][0]+' chưa đúng. Em thử tính lại hoặc xem gợi ý nhé!';
        inputs[incorrect].select();
        return;
      }
    }
    correct = true;
    if(solution.drills) showDrill();
    feedback.textContent = 'Chính xác! '+solution.expression+' = '+solution.result;
    feedback.className = 'ok';
    markSolved(currentExercise().id);
    score++;
    $('aside').outerHTML = sidebar();
    bindTopics();
    $('form button.primary').disabled = true;
    $('form details')?.remove();
    inputs.forEach(input=>input.readOnly=true);
    $('#forward').hidden = false;
    $('#forward').focus();
  };
  $('#forward').onclick = () => {
    if(last) finish(count);
    else { question++; render(); ($('#work-cell') || $('.answers input')).focus(); }
  };
}

function finish(count) {
  main.innerHTML = `<section class="finish">${icon('trophy')}
    <h1>Hoàn thành ${mixed ? 'lượt luyện tập' : operations[page].topics[topicIndex].name.toLowerCase()}!</h1>
    <p>Em đã giải đúng ${mixed ? score : count} / ${count} bài.</p>
    <button id="again">Luyện lại</button>
    ${!mixed && topicIndex+1<operations[page].topics.length
      ? '<button id="more" class="primary">Học dạng tiếp theo</button>'
      : '<a class="btn primary" href="index.html">Về trang chủ</a>'}</section>`;
  $('#again').onclick = () => {
    if(mixed) round = newRound();
    score = question = 0;
    render();
  };
  if($('#more')) $('#more').onclick = () => {
    topicIndex++;
    practicing = false;
    question = 0;
    render();
  };
}
render();
