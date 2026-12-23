// Each method supplies exactly the pairs it teaches. The same pairs drive
// examples, guided questions and the choices in the strategy challenge.
const signs = {add:'+',sub:'−',multi:'×',div:'÷',sumFamily:'−',productFamily:'÷'};
const resultOf = {
  add:(a,b)=>a+b, sub:(a,b)=>a-b, multi:(a,b)=>a*b, div:(a,b)=>a/b
};
resultOf.sumFamily=resultOf.sub;
resultOf.productFamily=resultOf.div;
const palette=['#72baff','#71e3ae','#ff9393','#ffe45a','#c3a6ff','#ffb274'];
const sumPairs=range(0,20).flatMap(a=>range(0,20-a).map(b=>[a,b]));
const differences=range(0,20).flatMap(a=>range(0,a).map(b=>[a,b]));
const quotients=range(1,10).flatMap(b=>range(0,10).map(q=>[b*q,b]));
const addPairs=test=>sumPairs.filter(([a,b])=>test(a,b));
const subPairs=test=>differences.filter(([a,b])=>test(a,b));
const divPairs=test=>quotients.filter(([a,b])=>test(a,b,a/b));
const method=(id,badge,name,rule,example,facts,steps)=>({id,badge,name,rule,example,facts,steps});
const plus=(a,b,tip)=>line(a+' + '+b,a+b,tip);
const minus=(a,b,tip)=>line(a+' − '+b,a-b,tip);
const divide=(a,b,tip)=>line(a+' ÷ '+b,a/b,tip);
const times=(a,b,tip)=>line(a+' × '+b,a*b,tip);
const missingSum=(a,b)=>line(b+' + □ = '+a,a-b,'What do you add to '+b+' to reach '+a+'?');
const missingFactor=(a,b)=>line(b+' × □ = '+a,a/b,'Which number times '+b+' makes '+a+'?');

const additionMethods=[
  method('addZero','+0','Adding zero','When one number is zero, there is nothing to add. Keep the other number.',
    [7,0],addPairs((a,b)=>b===0),(a,b)=>[plus(a,b,'Start with '+a+'. Do you need to move?')]),
  method('countOn','+3','Count on','When adding 1, 2 or 3, start at the larger number and count forward.',
    [8,2],addPairs((a,b)=>b>=1&&b<=3&&a>=b),(a,b)=>range(0,b-1).map(i=>plus(a+i,1,'Move one step to the right.'))),
  method('doubles','+','Doubles','When the numbers match, make two equal rows and count by twos.',
    [6,6],addPairs((a,b)=>a===b&&a>0),(a,b)=>[plus(a,b,'Count one pair in each column.')]),
  method('nearDouble','+1','Near doubles','When the numbers are neighbors, double the smaller one, then add 1.',
    [6,7],addPairs((a,b)=>a>0&&b===a+1),(a,b)=>[plus(a,a,'Make two equal rows first.'),plus(a+a,1,'Include the extra dot.')]),
  method('friends','10','Friends of ten','When two parts fill a ten-frame exactly, remember them as a pair that makes 10.',
    [7,3],addPairs((a,b)=>a+b===10&&a*b>0),(a,b)=>[plus(a,b,'How many spaces are in a full frame?')]),
  method('makeTen','→10','Make ten','When a sum crosses 10, split the second number. Fill the first frame, then add what is left.',
    [8,5],addPairs((a,b)=>a>=5&&a<10&&b<=10&&a+b>10),(a,b)=>[
      line(a+' + □ = 10',10-a,'How many more dots fill the first frame?'),
      minus(b,10-a,'Take those dots from the second number.'),
      plus(10,b-(10-a),'Add the leftover dots to 10.')]),
  method('addNine','+9','Adding nine','When adding 9, add 10 instead. Take back the extra 1.',
    [6,9],addPairs((a,b)=>b===9&&a>0&&a<=10),(a,b)=>[plus(a,10,'Pretend you added 10.'),minus(a+10,1,'You added one too many.')]),
  method('turn','↔','Turn around','If the smaller number comes first, switch the numbers to start with the larger one. The sum stays the same.',
    [2,8],addPairs((a,b)=>a<b),(a,b)=>[plus(b,a,'Start at '+b+' and count on '+a+'.')]),
  method('tenPlus','10+','Keep the ten','When a number is 10 or more, set one ten aside. Add the ones and put the ten back.',
    [13,5],addPairs((a,b)=>a>=10&&b>0),(a,b)=>[
      minus(a,10,'Set one full frame aside.'),plus(a-10,b,'Combine the remaining ones.'),plus(10,a+b-10,'Put back the full ten.')]),
  method('twoParts','5+','Build on five','When neither part reaches 5, see whether you can fill a row of five. Count the extra dots.',
    [4,3],addPairs((a,b)=>a<=4&&b<=4&&a+b>=5),(a,b)=>[
      line(a+' + □ = 5',5-a,'Fill the top row.'),minus(b,5-a,'How many more dots are left?'),plus(5,a+b-5,'Add the extra dots.')])
];

const subtractionMethods=[
  method('subZero','−0','Subtract zero','When you take away zero, the starting amount stays the same.',
    [8,0],subPairs((a,b)=>b===0),(a,b)=>[minus(a,b,'No dots are crossed out. How many remain?')]),
  method('takeAll','−n','Subtract all','When the two numbers match, take away everything you started with.',
    [8,8],subPairs((a,b)=>a===b&&a>0),(a,b)=>[minus(a,b,'Is anything left?')]),
  method('countBack','−3','Count back','When subtracting 1, 2 or 3, count back one step at a time.',
    [9,2],subPairs((a,b)=>b>=1&&b<=3&&a>b),(a,b)=>range(0,b-1).map(i=>minus(a-i,1,'Move one step to the left.'))),
  method('countUp','↑','Count up','When the numbers are close, count up from the smaller number. The number of jumps is the difference.',
    [15,13],subPairs((a,b)=>a>b&&a-b<=4&&b>0),(a,b)=>[
      ...range(b,a-1).map(n=>plus(n,1,'Jump forward one space from '+n+'.')),minus(a,b,'Count the jumps, not the starting point.')]),
  method('thinkAdd','+?','Think addition','When you know a related sum, use it to find the missing part. Subtraction undoes addition.',
    [13,8],subPairs((a,b)=>a>b&&b>0),(a,b)=>[missingSum(a,b),minus(a,b,'The missing part is the difference.')]),
  method('backTen','→10','Back to ten','If you need to take away more than the dots in the second frame, empty that frame first. Then subtract the rest from 10.',
    [13,5],subPairs((a,b)=>a>10&&a-b<10&&a>b),(a,b)=>[
      line(a+' − □ = 10',a-10,'How many dots must you remove to reach 10?'),minus(b,a-10,'How much is still left to take away?'),minus(10,b-(a-10),'Take the rest away from 10.')]),
  method('subNine','−9','Subtract nine','When subtracting 9 from 10 or more, subtract 10 first and put 1 back.',
    [16,9],subPairs((a,b)=>a>=10&&b===9),(a,b)=>[minus(a,10,'Take away a full ten.'),plus(a-10,1,'Put back the one extra dot you took away.')]),
  method('undoDouble','½','Related doubles','When the first number is double the second, removing one equal part leaves the other.',
    [14,7],subPairs((a,b)=>a===2*b&&b>0),(a,b)=>[plus(b,b,'Check that two equal parts make the whole.'),minus(a,b,'Take away one of the two parts.')])
];

function halve(a,b) {
  const steps=[];
  for(let n=b;n>1;n/=2){
    steps.push(divide(a,2,'Split '+a+' into two equal parts. Keep just one part.'));
    a/=2;
  }
  return steps;
}
const divisionMethods=[
  method('share','÷','Equal sharing','When the number of groups is known, deal one dot to each group at a time. Count the dots in one group.',
    [12,4],divPairs((a,b,q)=>b>=2&&q<=6),(a,b)=>[divide(a,b,'Share '+a+' dots equally among '+b+' groups. How many in one group?')]),
  method('group','▥','Equal groups','When you know the size of each group, make groups of that size. Count the groups.',
    [20,5],divPairs((a,b,q)=>b>=2&&q>=2),(a,b)=>[divide(a,b,'Circle '+b+' dots at a time. How many circles do you need?')]),
  method('thinkMulti','×?','Think multiplication','When you know the times table, turn division into a missing-factor question.',
    [42,6],quotients,(a,b)=>[missingFactor(a,b),divide(a,b,'Use the missing factor as the quotient.')]),
  ...[2,4,8].map((n,i)=>method('halve'+n,'÷'+n,['Halving','Half twice','Half three times'][i],
    ['To divide by 2, split into two equal parts and keep one.','Since 4 = 2 × 2, halve the number, then halve the result.','Since 8 = 2 × 2 × 2, halve the number three times.'][i],
    [n*(i?6:9),n],divPairs((a,b)=>b===n),halve)),
  method('split','5+','Break apart','For more than five groups, take out five easy groups first. Divide what is left and add the two counts.',
    [56,7],divPairs((a,b,q)=>q>5&&b>1),(a,b)=>[
      times(5,b,'Find the size of five groups.'),minus(a,b*5,'Set those five groups aside.'),
      divide(a-b*5,b,'Count the groups still left.'),plus(5,a/b-5,'Combine both group counts.')]),
  method('divFamily','× ÷','Fact families','Use a known product to check a quotient. Switch the factors and write the two related division facts.',
    [42,7],divPairs((a,b,q)=>q>1&&b>1&&b!==q),(a,b)=>[
      missingFactor(a,b),times(a/b,b,'Switch the factors.'),divide(a,a/b,'Undo the multiplication.'),divide(a,b,'Now divide by the other factor.')])
];

const familyMethods=[
  method('sumLink','+ −','Addition & subtraction','Use addition and subtraction for parts of a whole. Join two parts, switch them, then take each part away.',
    [8,3],subPairs((a,b)=>a-b>b&&b>0&&a-b<=10),(a,b)=>[
      missingSum(a,b),plus(a-b,b,'Switch the two parts.'),minus(a,a-b,'Take the larger part away.'),minus(a,b,'Take the smaller part away instead.')]),
  method('productLink','× ÷','Multiplication & division','Use multiplication and division for equal groups. Switch the factors, then divide the product by each factor.',
    [42,6],divPairs((a,b,q)=>b>=2&&b<q),(a,b)=>[
      missingFactor(a,b),times(a/b,b,'Switch the factors.'),divide(a,a/b,'Find the other factor.'),divide(a,b,'Divide by the first factor.')])
];

const books={add:additionMethods,sub:subtractionMethods,multi:strategies,div:divisionMethods,
  sumFamily:[familyMethods[0]],productFamily:[familyMethods[1]]};
for(const [op,list] of Object.entries(books)) list.forEach((s,i)=>{
  s.op=op;
  s.color ??= palette[i%palette.length];
});
const topics={
  addition:['Addition Facts',['add']],
  subtraction:['Subtraction Facts',['sub']],
  multiplication:['Multiplication Facts',['multi']],
  division:['Division Facts',['div']],
  families:['Fact Families',['sumFamily','productFamily']],
  mixed:['Mixed Practice',['add','sub','multi','div']]
};
const priorities={
  add:['addZero','friends','doubles','nearDouble','addNine','countOn','tenPlus','makeTen','twoParts','turn'],
  sub:['subZero','takeAll','undoDouble','countBack','countUp','subNine','backTen','thinkAdd'],
  div:['halve2','halve4','halve8','split','share','group','thinkMulti']
};
const isReversible=op=>op==='add'||op==='multi';
const format=({op,a,b})=>a+' '+signs[op]+' '+b;
const answerOf=({op,a,b})=>resultOf[op](a,b);
const problem=(s,[a,b])=>({op:s.op,a,b,s});
function match(s,{op,a,b}) {
  if(s.op!==op) return;
  if(s.facts.some(([x,y])=>x===a&&y===b)) return problem(s,[a,b]);
  if(isReversible(op)&&s.facts.some(([x,y])=>x===b&&y===a)) return problem(s,[b,a]);
}
function recommend(p) {
  const {op,a,b}=p;
  if(op==='multi'){
    const [id,x,y]=strategyFor(a,b);
    return problem(strategies.find(s=>s.id===id),[x,y]);
  }
  const list=books[op];
  if(!priorities[op]) return match(list[0],p);
  for(const id of priorities[op]){
    const found=match(list.find(s=>s.id===id),p);
    if(found) return found;
  }
}
const pools={
  add:sumPairs.filter(([a,b])=>a>=b),
  sub:differences,
  multi:range(0,10).flatMap(a=>range(a,10).map(b=>[a,b])),
  div:quotients,
  sumFamily:familyMethods[0].facts,productFamily:familyMethods[1].facts
};
