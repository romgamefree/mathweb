const $ = selector => document.querySelector(selector);
const lesson=$('#lesson'), dialog=$('dialog');
const requested=new URLSearchParams(location.search).get('topic');
const topic=Object.hasOwn(topics,requested)?requested:'multiplication';
const [title,ops]=topics[topic];
const methods=ops.flatMap(op=>books[op]);
const mixed=topic==='mixed', families=topic==='families';
const arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
const button=(id,label,primary=false)=>`<button id="${id}" class="${primary?'primary':''}">${label}</button>`;
const active=yes=>`aria-pressed="${yes}"`;
const option=(value,label,selected)=>`<option value="${value}" ${selected?'selected':''}>${label}</option>`;
const factsFor=op=>pools[op].map(([a,b])=>({op,a,b}));
const allFacts=ops.flatMap(factsFor);
const opNames={add:'Addition',sub:'Subtraction',multi:'Multiplication',div:'Division',sumFamily:'Addition & subtraction',productFamily:'Multiplication & division'};

// Keep the original multiplication keys. Only sums and products can flip.
const storageKey='toan-vui:fact-lab:v1';
function factId({op,a,b}){
  if(isReversible(op)&&a>b) [a,b]=[b,a];
  return (op==='multi'?'':op+':')+a+':'+b;
}
const stats={learned:{},review:{},recalled:{},practiced:{}};
function loadProgress(){
  try { Object.assign(stats,JSON.parse(localStorage.getItem(storageKey))); } catch {}
}
function save(){
  try { localStorage.setItem(storageKey,JSON.stringify(stats)); } catch {}
}
loadProgress();
window.addEventListener('storage',loadProgress);
window.addEventListener('pageshow',event=>{if(event.persisted){loadProgress();renderMenu();}});
function shuffled(items) {
  const copy=[...items];
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}

const featured={addition:'makeTen',subtraction:'backTen',division:'thinkMulti'};
const first=methods.find(s=>s.id===featured[topic])||methods[0];
let mode='learn', current=problem(first,first.example);
let round=[], index=0, stage=0, clean=true, wins=0, misses=[], finished=false;
let recallTime=0, recallTable='mixed', focused=false, working=null;
const solvedLine=({calc,answer})=>calc.includes('□')?calc.replace('□',answer):calc+' = '+answer;
function equation(p){
  return `<div class="equation">${format(p)} = <span>${answerOf(p)}
    <svg viewBox="0 0 80 12" aria-hidden="true"><path d="M3 8Q32 1 77 5M16 10Q42 6 67 9"/></svg>
    </span></div>`;
}
function reversal(from,to){
  return from.a===to.a?'':`<b>${format(from)} = ${format(to)}.</b> `;
}

function renderMenu(){
  const menu=$('#menu');
  document.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.mode===mode));
  menu.hidden=mode==='recall'||mode==='choose'||(mode==='practice'&&mixed&&!focused);
  $('.workspace').classList.toggle('mixed',menu.hidden);
  if(menu.hidden) return;
  const list=mixed?books[current.op]:methods;
  menu.innerHTML=(mixed?`<select id="operation" aria-label="Operation">${ops.map(op=>option(op,opNames[op],op===current.op)).join('')}</select>`:'<h2>Strategies</h2>')+
    '<div class="choices">'+list.map(s=>
      `<button data-id="${s.id}" ${active(s===current.s)}>
      <span style="background:${s.color}">${s.badge}</span>${s.name}
      ${stats.learned[s.id]?'<b aria-label="Practiced">✓</b>':''}</button>`).join('')+'</div>';
  const select=s=>{
    current=problem(s,s.example);
    if(mode==='learn') learn(); else startPractice(true);
  };
  if(mixed) $('#operation').onchange=e=>select(books[e.target.value][0]);
  menu.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
    const next=list.find(s=>s.id===btn.dataset.id);
    if(current.s!==next||finished) select(next);
  });
  $('.choices').scrollLeft=menu.querySelector('[aria-pressed=true]').offsetLeft-4;
}

function learn(original=current){
  mode='learn';
  finished=false;
  renderMenu();
  const {a,b,s,op}=current;
  const steps=s.steps(a,b);
  const factors=[...new Set(s.facts.map(([x])=>x))];
  const byRow=op==='multi'&&s.id!=='square';
  const examples=byRow?s.facts.filter(([x])=>x===a):s.facts;
  const prefix=factors.length===1?a+' ×':`<select id="factor" aria-label="First factor">${factors.map(x=>option(x,x+' ×',a===x)).join('')}</select>`;
  lesson.innerHTML=`
    <h2>${s.name}</h2>
    <p class="rule"><strong>When to use it:</strong> ${reversal(original,current)}${s.rule}</p>
    <div class="chalkboard">
      <div class="drawing">${draw(current)}</div>
      <div class="working">
        ${equation(current)}
        ${steps.map((step,i)=>`<div class="math-line"><small>${i+1}</small>${solvedLine(step)}</div>`).join('')}
      </div>
    </div>
    <div class="examples">
      ${op==='multi'?`<label>${byRow?prefix:'Square'}</label>
      <div class="numbers">${examples.map(([x,y],i)=>`<button data-example="${i}" aria-label="${x} times ${y}" ${active(b===y)}>${y}</button>`).join('')}</div>`
      :`<label for="example">Example</label><select id="example">${examples.map(([x,y],i)=>option(i,format({op,a:x,b:y}),a===x&&b===y)).join('')}</select>
        <span class="sample-note">${families?'One family, four facts':examples.length+' examples'}</span>`}
    </div>
    <div class="actions">${button('shuffle','New example')}${button('try','Practice this strategy '+arrow,true)}</div>`;
  const switchTo=(pair,selector)=>{
    current=problem(s,pair);
    learn();
    $(selector).focus({preventScroll:true});
  };
  if($('#factor')) $('#factor').onchange=e=>{
    const x=Number(e.target.value);
    switchTo(s.facts.find(([u,v])=>u===x&&v===b)||s.facts.find(([u])=>u===x),'#factor');
  };
  if($('#example')) $('#example').onchange=e=>switchTo(examples[e.target.value],'#example');
  document.querySelectorAll('[data-example]').forEach(btn=>btn.onclick=()=>{
    switchTo(examples[btn.dataset.example],'[data-example="'+btn.dataset.example+'"]');
  });
  $('#shuffle').onclick=()=>switchTo(shuffled(s.facts.filter(([x,y])=>x!==a||y!==b))[0],'#shuffle');
  $('#try').onclick=()=>startPractice(true);
}

// Draw from each operation in turn so even short mixed rounds include all four.
function sample(size,preferReview=false){
  const queues=shuffled(ops).map(op=>{
    let pool=factsFor(op);
    if(mode==='recall'&&recallTable!=='mixed'){
      const n=Number(recallTable);
      pool=pool.filter(p=>p.b===n||(isReversible(op)&&p.a===n));
    }
    const rank=p=>stats.review[factId(p)]?0:stats.recalled[factId(p)]?2:1;
    const items=shuffled(pool);
    return preferReview?items.sort((a,b)=>rank(a)-rank(b)):items;
  });
  const items=[];
  while(items.length<size&&queues.some(q=>q.length)){
    for(const q of queues){
      if(!q.length||items.length===size) continue;
      const p=q.shift();
      if(isReversible(p.op)&&Math.random()<.5) [p.a,p.b]=[p.b,p.a];
      items.push(p);
    }
  }
  return items;
}
function startPractice(single){
  mode='practice';
  focused=single;
  if(!single) return begin(sample(5));
  const {s,a,b}=current;
  const others=s.facts.filter(([x,y])=>x!==a||y!==b);
  begin([current,...shuffled(others).slice(0,4).map(pair=>problem(s,pair))]);
}
function start(next){
  mode=next;
  focused=false;
  if(mode==='learn') return learn();
  if(mode==='practice') return startPractice(!mixed);
  begin(mode==='recall'?sample(10,true):sample(5));
}
function begin(items){
  round=items;
  index=wins=recallTime=0;
  misses=[];
  finished=false;
  renderMenu();
  nextQuestion();
}
function nextQuestion(){
  stage=0;
  clean=true;
  if(index===round.length) return finish();
  const p=round[index];
  working=p.s?p:recommend(p);
  if(mode==='choose') choose(p); else ask();
}
function head(label){
  return `<div class="row"><h2>${label}</h2><b>Fact ${index+1} of ${round.length}</b></div>
    <progress max="${round.length}" value="${index}" aria-label="Round progress"></progress>`;
}

function methodChoices(p){
  const list=families?methods:books[p.op];
  // Sharing and grouping both work for any whole-number quotient. Their
  // smaller illustration sets are not a reason to mark either method wrong.
  const general=['share','group','divFamily','family','turn','thinkAdd','thinkMulti'];
  const others=list.filter(s=>s!==working.s);
  const alternatives=shuffled(others.filter(s=>match(s,p)&&!['turn','family','divFamily'].includes(s.id)));
  const distractors=shuffled(others.filter(s=>!general.includes(s.id)&&!match(s,p)));
  const choices=[working.s];
  if(alternatives.length) choices.push(alternatives[0]);
  return shuffled([...choices,...distractors.slice(0,3-choices.length)]);
}
function choose(p){
  const options=methodChoices(p);
  const prompt=families?'Which family can help you solve this?':'Which shortcut fits these numbers?';
  lesson.innerHTML=head('Choose a strategy')+`
    <p class="rule">${prompt} Pick a method, then work through it.</p>
    <div class="challenge">${format(p)} = <span>?</span></div>
    <div class="method-options">${options.map(s=>`<button data-method="${s.id}"><span style="background:${s.color}">${s.badge}</span>${s.name}</button>`).join('')}</div>
    <div class="prompt-line" role="status"></div>
    <div class="actions">${button('hint','Show hint')}${button('solve','Solve it '+arrow,true)}</div>`;
  $('#solve').hidden=true;
  $('#solve').onclick=ask;
  $('#hint').onclick=()=>{clean=false;$('.prompt-line').textContent=working.s.rule;};
  const buttons=lesson.querySelectorAll('[data-method]');
  buttons.forEach(btn=>btn.onclick=()=>{
    const selected=options.find(s=>s.id===btn.dataset.method);
    const use=match(selected,p);
    const status=$('.prompt-line');
    if(!use){
      clean=false;
      btn.disabled=true;
      status.className='prompt-line retry';
      status.textContent=selected.name+': '+selected.rule+' Look for a better fit.';
      return;
    }
    working=use;
    buttons.forEach(el=>el.disabled=el!==btn);
    btn.classList.add('right');
    status.className='prompt-line success';
    status.innerHTML='<b>Good choice!</b> '+reversal(p,working)+selected.rule;
    $('#hint').hidden=true;
    $('#solve').hidden=false;
    $('#solve').focus();
  });
}

function recallOptions(){
  const op=ops[0];
  const table=ops.length===1? `<select id="recall-table" aria-label="Choose facts to practice">
    <option value="mixed">Mixed facts</option>${range(op==='div'?1:0,['add','sub'].includes(op)?20:10).map(n=>
    option(n,signs[op]+' '+n+' facts',recallTable===String(n))).join('')}</select>`:'';
  return `<div class="rule recall-options">${table}Try it from memory. Use a hint if you need one.</div>`;
}
function hintFor(task){
  const {s,op,a,b}=working;
  if(mode==='recall'){
    const first=s.steps(a,b)[0];
    return s.name+': '+s.rule+' Start with '+(first.calc.includes('□')?first.calc:first.calc+' = ?')+'.';
  }
  if(op==='multi') return pictureHint(s.id,a,b,stage);
  if(task.calc.includes('□')) return 'Look for the number that makes both sides equal. '+s.rule;
  if(op.endsWith('Family')) return 'Use the three numbers on the triangle. '+s.rule;
  if(op==='div'&&s.id.startsWith('halve')) return 'Count the blue dots only. The green group has just as many.';
  if(op==='div'&&s.id==='split') return ['Count only the five blue groups.','Count the green dots.','Count the green groups.','Count all the groups.'][stage];
  if(op==='div') return s.id==='share'?'Count the dots in just one row.':s.id==='group'?'Count the outlined groups, not the dots.':s.rule;
  if(['countUp','countOn','countBack'].includes(s.id)) return 'Follow the arrows from the blue dot. '+s.rule;
  if(['doubles','nearDouble','undoDouble'].includes(s.id)) return 'Pair the top and bottom dots in each column. '+s.rule;
  return s.rule+' Each full row in a ten-frame holds five dots.';
}
function ask(){
  const quick=mode==='recall', p=round[index];
  const {s,a,b}=working;
  const steps=quick?[line(format(p),answerOf(p),'')]:s.steps(a,b);
  const task=steps[stage];
  const inputHTML='<input required aria-label="Answer" inputmode="numeric" autocomplete="off" maxlength="3" pattern="[0-9]+" placeholder="?">';
  const question=task.calc.includes('□')?task.calc.replace('□',inputHTML):task.calc+' = '+inputHTML;
  lesson.innerHTML=head(quick?'Quick Recall':s.name)+
    (quick?recallOptions():`<p class="rule">${reversal(p,working)}${s.rule}</p>`)+`
    <form class="chalkboard ${quick?'quick':''}">
      ${quick?'':`<div class="drawing">${draw(working,stage,true)}</div>`}
      <div class="working">
        ${quick?(families?`<div class="goal">${p.b} ${p.op==='sumFamily'?'+':'×'} ? = ${p.a}</div>`:''):`<div class="goal">Solve ${format(p)}</div>`}
        ${steps.slice(0,stage).map(t=>`<div class="math-line">${solvedLine(t)}</div>`).join('')}
        <label class="problem">${question}</label>
      </div>
    </form>
    <div class="prompt-line" role="status">${quick?'':`Step ${stage+1} of ${steps.length} · ${task.tip}`}</div>
    <div class="actions">${button('hint','Show hint')}${button('check','Check answer '+arrow,true)}</div>`;
  const input=$('input'), status=$('.prompt-line');
  if($('#recall-table')) $('#recall-table').onchange=e=>{
    recallTable=e.target.value;
    begin(sample(10,true));
  };
  const started=performance.now();
  let hinted=false;
  $('#hint').onclick=()=>{
    clean=false;
    status.className='prompt-line';
    status.textContent=hinted?solvedLine(task):hintFor(task);
    if(hinted) $('#hint').hidden=true;
    hinted=true;
    $('#hint').textContent='Show answer';
    input.focus();
  };
  $('#check').onclick=()=>$('form').requestSubmit();
  $('form').onsubmit=event=>{
    event.preventDefault();
    if(input.readOnly) return;
    if(Number(input.value)!==task.answer){
      clean=false;
      status.textContent=quick?'Not quite. Try again or use a hint.':'Try again. '+task.tip;
      status.className='prompt-line retry';
      input.select();
      return;
    }
    if(stage+1<steps.length){stage++;ask();return;}
    input.readOnly=true;
    const id=factId(p);
    if(!quick) stats.practiced[id]=true;
    if(clean){
      wins++;
      if(quick){
        recallTime+=performance.now()-started;
        stats.recalled[id]=true;
        delete stats.review[id];
      }
    }else{
      misses.push(p);
      stats.review[id]=true;
      delete stats.recalled[id];
    }
    save();
    $('#lesson progress').value=index+1;
    status.className='prompt-line success';
    status.textContent='Correct! '+format(p)+' = '+answerOf(p)+'.';
    $('#hint').hidden=true;
    const next=$('#check');
    next.innerHTML=(index+1===round.length?'See results':'Next fact')+' '+arrow;
    next.onclick=()=>{index++;nextQuestion();};
    next.focus();
  };
  if(!initialLoad){
    input.focus({preventScroll:true});
    input.scrollIntoView({block:'nearest'});
  }
}

function finish(){
  finished=true;
  if(mode==='practice'&&focused){stats.learned[current.s.id]=true;save();renderMenu();}
  lesson.innerHTML=`<div class="finish-panel">
    <h2>Round complete!</h2>
    <div class="result">${wins} / ${round.length}</div>
    <p>Correct on the first try without hints</p>
    ${mode==='recall'&&wins?`<p>Average time for those facts: ${(recallTime/wins/1000).toFixed(1)} seconds</p>`:''}
    ${misses.length?`<h3>Try these again</h3><p>${misses.map(format).join(' &nbsp; · &nbsp; ')}</p>`:'<p>Every fact on the first try. Nice work!</p>'}
    <div class="actions">${button('learn-more','Back to Learn')}${button('again',misses.length?'Retry missed facts':'Another round',true)}</div></div>`;
  $('#again').onclick=()=>misses.length?begin(misses.slice()):focused?startPractice(true):start(mode);
  $('#learn-more').onclick=()=>learn();
  $('#again').focus();
}

function openModal(title,html){
  $('#modal-title').textContent=title;
  $('#modal-content').innerHTML=html;
  if(!dialog.open) dialog.showModal();
}
function openChart(op=ops[0]){
  const solving=mode!=='learn'&&!finished&&!$('input')?.readOnly;
  if(solving) clean=false;
  const selector=ops.length===1?'':`<select id="chart-op" aria-label="Chart">${ops.map(o=>option(o,opNames[o],o===op)).join('')}</select>`;
  const cells=[];
  function cell(a,b){
    const p={op,a,b};
    const known=stats.recalled[factId(p)];
    const label=format(p)+' = '+answerOf(p);
    cells.push(p);
    return `<button data-pair="${cells.length-1}" class="${known?'known':''}" aria-label="${label}${known?', recalled':''}">${op==='multi'?answerOf(p):label}</button>`;
  }
  let chart;
  if(op==='multi'){
    const nums=range(0,10);
    const labels=nums.map(n=>'<b>'+n+'</b>').join('');
    chart='<div class="fact-chart"><b>×</b>'+labels+nums.map(a=>'<b>'+a+'</b>'+nums.map(b=>cell(a,b)).join('')).join('')+'</div>';
  }else{
    const groups=new Map();
    for(const [a,b] of pools[op]){
      const group=op==='div'?b:a;
      if(!groups.has(group)) groups.set(group,[]);
      groups.get(group).push(cell(a,b));
    }
    chart=[...groups].map(([n,items])=>`<div class="chart-row"><b>${op==='div'?'÷ '+n:n+' '+signs[op]}</b><div>${items.join('')}</div></div>`).join('');
  }
  openModal('Fact chart',`${selector}<p>${solving?'Using the chart counts as a hint. ':''}Pick a fact to learn a strategy. Green means you recalled it without a hint.</p>${chart}`);
  if($('#chart-op')) $('#chart-op').onchange=e=>openChart(e.target.value);
  dialog.querySelectorAll('[data-pair]').forEach(btn=>btn.onclick=()=>{
    const p=cells[btn.dataset.pair];
    current=recommend(p);
    dialog.close();
    learn(p);
    lesson.scrollIntoView({block:'nearest'});
  });
}
function openProgress(){
  const review=allFacts.filter(p=>stats.review[factId(p)]);
  const learned=methods.filter(s=>stats.learned[s.id]).length;
  const practiced=allFacts.filter(p=>stats.practiced[factId(p)]).length;
  const known=allFacts.filter(p=>stats.recalled[factId(p)]).length;
  openModal('My progress',`
    <p>${title} · Saved in this browser. ${ops.some(isReversible)?'Flipped addition or multiplication facts count once.':''}</p>
    <div class="row"><b>Strategy rounds completed</b><b>${learned} / ${methods.length}</b></div>
    <progress max="${methods.length}" value="${learned}" aria-label="Strategy rounds completed"></progress>
    <div class="row"><b>Facts practiced with steps</b><b>${practiced} / ${allFacts.length}</b></div>
    <progress max="${allFacts.length}" value="${practiced}" aria-label="Facts practiced with steps"></progress>
    <div class="row"><b>Facts recalled</b><b>${known} / ${allFacts.length}</b></div>
    <progress max="${allFacts.length}" value="${known}" aria-label="Facts recalled"></progress>
    <p>Get a fact right on your first try in Quick Recall without a hint to mark it green.</p>
    ${review.length?`<h3>Ready to review</h3><p>${review.map(format).join(' · ')}</p>${button('review','Review these facts',true)}`:''}`);
  if($('#review')) $('#review').onclick=()=>{
    dialog.close();
    mode='recall';
    focused=false;
    recallTable='mixed';
    begin(shuffled(review));
  };
}
document.title=title+' • Toán Vui';
renderNavigation('facts',topic);
$('h1').textContent=title;
$('#close').onclick=()=>dialog.close();
$('#progress').onclick=openProgress;
$('#chart').onclick=()=>openChart(current.op);
document.querySelectorAll('[data-mode]').forEach(btn=>btn.onclick=()=>{
  if(mode===btn.dataset.mode&&!finished&&!(mixed&&focused)) return;
  start(btn.dataset.mode);
});
let initialLoad=true;
start(mixed?'practice':'learn');
initialLoad=false;
