function methodGuide(key,topic) {
  const tip = key==='div' ? divisionTips[topic.guide] : arithmeticCases[key].find(c=>c.topic===topic.guide).tip;
  return `<div class="method-tip">
    <p><strong>Khi nào dùng?</strong> ${tip}</p>
    <button id="choose-method" type="button">Thử chọn cách ${icon('arrow')}</button>
    <dialog id="method-dialog" aria-labelledby="method-title">
      <div class="row"><h2 id="method-title">Nên ${operations[key].name.slice(5)} thế nào?</h2>
        <button id="close-method" aria-label="Đóng">${icon('close')}</button></div>
      <details class="quick-guide">
        <summary>Mẹo chọn cách giải</summary>
        ${key!=='div' ? arithmeticAdvice[key].map(text=>'<p>'+text+'</p>').join('') : `
        <p><strong>1. Đề hỏi gì?</strong> Nếu chỉ hỏi tên các số, không cần tính lại. Nếu hỏi mỗi phần có bao nhiêu, hãy chia.</p>
        <p><strong>2. Tính thế nào?</strong> Muốn nhìn rõ các phần bằng nhau thì vẽ nhóm. Nhớ bảng nhân thì nhẩm ngược. Khó nhẩm thì đặt tính.</p>
        <p><strong>3. Dừng lúc nào?</strong> Hạ hết các chữ số. Nếu còn dư, hãy đọc lại đề: cần đếm đồ vật nguyên thì ghi số dư; cần chia hết một lượng có thể chia nhỏ thì chia tiếp theo yêu cầu của đề.</p>
        `}
      </details>
      <div id="method-case"></div>
    </dialog>
  </div>`;
}

function bindMethodGuide(key,topic) {
  const strategyCases = key==='div' ? divisionCases : arithmeticCases[key];
  const modal = $('#method-dialog');
  const start = Math.max(0,strategyCases.findIndex(c=>c.topic===topic.guide));
  let index = 0;
  function showCase() {
    const item = strategyCases[(start+index)%strategyCases.length];
    const last = index===strategyCases.length-1;
    $('#method-case').innerHTML = `
      <small>Tình huống ${index+1} / ${strategyCases.length}</small>
      <h3 tabindex="-1">${item.question}</h3>
      <div class="method-options">${item.choices.map(choice=>`<button>${choice}</button>`).join('')}</div>
      <div role="status" id="reason"></div>
      <div class="method-actions" hidden>
        <button id="method-done">${last?'Quay lại bài':'Tình huống tiếp '+icon('arrow')}</button>
      </div>`;
    const options = [...modal.querySelectorAll('.method-options button')];
    options.forEach((button,i) => {
      button.onclick = () => {
        const match = i===item.best;
        options.forEach((option,n) => {
          option.classList.toggle('recommended',n===item.best);
          option.setAttribute('aria-pressed',String(i===n));
        });
        $('#reason').innerHTML = '<strong>'+(match?'Đúng rồi! ':'Cách phù hợp hơn: '+item.choices[item.best]+'. ')+'</strong>'+item.why;
        $('.method-actions').hidden = false;
      };
    });
    $('#method-done').onclick = () => {
      if(last) modal.close();
      else { index++; showCase(); }
    };
    $('#method-case h3').focus();
  }
  $('#choose-method').onclick = () => {
    if(timer) { stop(); showStep(); }
    index = 0;
    $('.quick-guide').open = false;
    modal.showModal();
    showCase();
  };
  $('#close-method').onclick = () => modal.close();
}
