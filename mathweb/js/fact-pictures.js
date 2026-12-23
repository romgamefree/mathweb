// A split array illustrates the helper fact without changing the number of dots.
function arrayPicture(id,a,b) {
  const flip = ['five','ten'].includes(id);
  const cols=flip?a:b, rows=flip?b:a;
  const split = {double:1,three:2,four:2,half:a/2,seven:6,nine:9,square:a-1,five:b-1}[id] ?? rows;
  const total = rows + Number(id==='nine');
  const gap = split>0 && split<total ? 22 : 0;
  const size = Math.min(40,304/Math.max(1,cols),(240-gap)/Math.max(1,total));
  const left=(360-cols*size)/2, top=(290-total*size-gap)/2;
  let art='';
  if(!rows || !cols) {
    art = '<ellipse cx="180" cy="144" rx="105" ry="76" stroke="#72baff" stroke-dasharray="8 8"/><text x="180" y="154">No dots</text>';
  } else {
    for(const [start,end,color] of [[0,split,'#76baff'],[split,total,id==='nine'?'#ff8888':'#70e6ae']]) {
      if(end<=start) continue;
      const y=top+start*size+(start?gap:0);
      const h=(end-start)*size, w=cols*size;
      art+=`<rect x="${left-6}" y="${y-6}" width="${w+12}" height="${h+12}" rx="${Math.min(23,size*.62)}" stroke="${color}" stroke-width="2.4"/>`;
      for(let r=0;r<end-start;r++) for(let c=0;c<cols;c++) {
        const cx=left+(c+.5)*size,cy=y+(r+.5)*size;
        art+=`<circle cx="${cx}" cy="${cy}" r="${size*.31}" fill="${color}"/>`;
        if(id==='nine' && start) art+=`<path d="M${cx-size*.34} ${cy+size*.34}l${size*.68} ${-size*.68}" stroke="#fff" stroke-width="2.8"/>`;
      }
    }
  }
  const desc = !rows||!cols ? 'No dots' : rows+' rows of '+cols+(id==='nine'?', with one extra row crossed out':'');
  return `<svg class="array" viewBox="0 0 360 290" role="img" aria-label="${desc}">${art}</svg>`;
}

const blue='#76baff',green='#70e6ae',red='#ff8888',yellow='#ffea44';
const picture=(desc,art)=>`<svg class="array" viewBox="0 0 360 290" role="img" aria-label="${desc}">${art}</svg>`;
const dot=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const caption=(x,y,label,color='white',size=26)=>`<text x="${x}" y="${y}" style="fill:${color};font-size:${size}px">${label}</text>`;

function frames({op,a,b,s}) {
  const adding=op==='add', total=adding?a+b:a;
  const isDouble=['nearDouble','doubles','undoDouble'].includes(s.id);
  const cols=isDouble?Math.max(a-(adding?0:b),b):5;
  const size=Math.min(49,310/cols);
  const count=isDouble||total<=10?1:2;
  const left=180-size*cols/2;
  const top=145-size*count-10*(count-1);
  let art='';
  for(let i=0;i<cols*2*count;i++){
    const x=left+i%cols*size, y=top+Math.floor(i/cols)*size+Math.floor(i/(cols*2))*20;
    art+=`<rect x="${x}" y="${y}" width="${size}" height="${size}" stroke="#82878e" stroke-width="1.6"/>`;
    // Near doubles have one empty spot at the end of the shorter row.
    const n=s.id==='nearDouble'&&i>=cols?i-1:i;
    if((s.id==='nearDouble'&&i===cols-1)||n>=total) continue;
    const crossed=!adding&&n>=a-b;
    art+=dot(x+size/2,y+size/2,size*.31,adding&&n>=a?green:blue);
    if(crossed) art+=`<path d="M${x+5} ${y+size-5}l${size-10} ${10-size}" stroke="${red}" stroke-width="4"/>`;
  }
  return picture(adding?a+' blue and '+b+' green dots':a+' dots with '+b+' crossed out',art);
}

function jumps({a,b,s}) {
  const back=s.id==='countBack', up=s.id==='countUp';
  const start=up?b:a, end=up?a:back?a-b:a+b;
  const min=Math.min(start,end), n=Math.abs(start-end);
  const dx=268/n;
  let art='<path d="M18 160H342" stroke="white" stroke-width="3"/>';
  for(let i=0;i<=n;i++){
    const x=46+dx*i;
    art+=dot(x,160,7,min+i===start?blue:green)+caption(x,205,min+i);
    if(i===n) continue;
    const target=back?x:x+dx, dir=back?-1:1;
    art+=`<path d="M${back?x+dx:x} 145q${dx*dir/2} -100 ${dx*dir} 0l${-dir*13} -9m${dir*13} 9v-16" stroke="${green}" stroke-width="3"/>`;
    art+=caption(x+dx/2,74,back?'−1':'+1',green);
  }
  return picture('Count from '+start+' to '+end+' in steps of one.',art);
}

function groups({a,b,s},stage){
  const halving=s.id.startsWith('halve');
  const sharing=s.id==='share'||halving;
  const rows=halving?2:sharing?b:a/b;
  const cols=halving?a/2**(stage+1):sharing?a/b:b;
  if(!a) return picture('No dots',caption(180,150,'No dots to share',blue));
  const across=Math.min(cols,10), lines=Math.ceil(cols/across);
  const unit=Math.min(42,290/across,(254-rows*7)/(rows*lines));
  const width=across*unit,height=unit*lines+7;
  let art='';
  for(let i=0;i<rows;i++){
    const y=145+(i-rows/2)*height;
    const color=(s.id==='split'?i>=5:i%2===1)?green:blue;
    art+=`<rect x="${174-width/2}" y="${y+2}" width="${width+12}" height="${height-4}" stroke="${color}" stroke-width="1.8" rx="10"/>`;
    for(let j=0;j<cols;j++){
      art+=dot(180-width/2+unit*(j%across+.5),y+3.5+unit*(Math.floor(j/across)+.5),unit*.32,color);
    }
  }
  return picture(rows+' groups of '+cols,art);
}

function triangle(p,hide) {
  const sum=p.op==='sumFamily';
  let art='<path d="M180 53L65 232H295Z" stroke="#c4c8cc" stroke-width="3"/>';
  for(const [x,y,n,c] of [[180,53,p.a,yellow],[65,232,p.b,blue],[295,232,hide?'?':answerOf(p),green]]){
    art+=dot(x,y,43,'#080809')+`<circle cx="${x}" cy="${y}" r="40" stroke="${c}" stroke-width="3"/>`+caption(x,y+14,n,c,43);
  }
  return picture(sum?'Part, part and whole':'Two factors and a product',art+caption(180,172,sum?'+  −':'×  ÷','white',36));
}

function draw(p,stage=0,practice=false){
  if(p.op==='multi') return arrayPicture(p.s.id,p.a,p.b);
  if(p.op==='div') return groups(p,stage);
  if(p.op.endsWith('Family')) return triangle(p,practice&&stage===0);
  if(['countUp','countBack','countOn'].includes(p.s.id)) return jumps(p);
  return frames(p);
}
