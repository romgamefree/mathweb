// A pair [a,b] means a groups of b. The same steps power examples, practice and hints.
const range = (start,end) => Array.from({length:end-start+1},(_,i)=>start+i);
const table = a => range(1,10).map(b=>[a,b]);
const line = (calc,answer,tip) => ({calc,answer,tip});
const strategies = [
  {
    id:'double', badge:'×2', name:'Doubles', color:'#72baff', facts:table(2), example:[2,7],
    rule:'When you see a 2, add the other number to itself.',
    steps:(a,b)=>[
      line('1 × '+b,b,'How many dots are in the first group?'),
      line(b+' + '+b,2*b,'Add another group of the same size.')
    ]
  },
  {
    id:'five', badge:'×5', name:'Fives', color:'#71e3ae', facts:table(5), example:[5,6],
    rule:'Flip the factors to make rows of 5. Count by fives, like counting nickels. The last digit is always 0 or 5.',
    steps:(a,b)=>[
      line('5 × '+(b-1),5*(b-1),'Count by fives for all but the last row. Start at 0.'),
      line(5*(b-1)+' + 5',5*b,'Add one more five. Check the last digit.')
    ]
  },
  {
    id:'identity', badge:'0, 1', name:'Zeros & ones', color:'#ff9393',
    facts:[0,1].flatMap(a=>[[a,0],...table(a)]), example:[0,6],
    rule:'Multiply by 0 to get 0. Multiply by 1 to keep the other number the same.',
    steps:(a,b)=>[line(a+' × '+b,a*b,a?'There is one group of '+b+'. How many in all?':'There are no groups. How many dots do you have?')]
  },
  {
    id:'ten', badge:'×10', name:'Tens', color:'#ffe45a', facts:table(10), example:[10,6],
    rule:'Flip the factors to make rows of 10. Count ten dots for each row.',
    steps:(a,b)=>[line(b+(b===1?' ten':' tens'),10*b,'Write '+b+' and put a 0 to its right.')]
  },
  {
    id:'nine', badge:'×9', name:'Nines', color:'#c3a6ff', facts:table(9), example:[9,7],
    rule:'To multiply by 9, start with ten groups and take one group away.',
    steps:(a,b)=>[line('10 × '+b,10*b,'Find ten groups first.'),line(10*b+' − '+b,9*b,'Subtract one whole group of '+b+', not just 1.')]
  },
  {
    id:'square', badge:'n²', name:'Squares', color:'#ffb274', facts:range(1,10).map(n=>[n,n]), example:[6,6],
    rule:'When both factors match, the rows and columns make a square.',
    steps:(a,b)=>[line((a-1)+' × '+b,(a-1)*b,'Count all but the last row. Zero rows have zero dots.'),
      line((a-1)*b+' + '+b,a*b,'Add the last row to complete the square.')]
  },
  {
    id:'four', badge:'×4', name:'Double twice', color:'#72baff', facts:table(4), example:[4,7],
    rule:'For four groups, double the number first. Then double that answer.',
    steps:(a,b)=>[line(b+' + '+b,2*b,'Double '+b+' to get two groups.'),
      line(2*b+' + '+2*b,4*b,'Double the two groups to make four.')]
  },
  {
    id:'three', badge:'×3', name:'Double + one group', color:'#71e3ae', facts:table(3), example:[3,8],
    rule:'For three groups, find a double and add one more group.',
    steps:(a,b)=>[line('2 × '+b,2*b,'Start with two groups of '+b+'.'),
      line(2*b+' + '+b,3*b,'Add one more group of '+b+'.')]
  },
  {
    id:'half', badge:'6, 8', name:'Half, then double', color:'#ff9393', facts:[...table(6),...table(8)], example:[6,7],
    rule:'For an even number of groups, solve half the groups first. Then double the product.',
    steps:(a,b)=>[line(a+' ÷ 2',a/2,'Split the rows into two equal parts.'),
      line(a/2+' × '+b,a*b/2,'Count the dots in one half.'),
      line(a*b/2+' + '+a*b/2,a*b,'Put the two equal halves together.')]
  },
  {
    id:'seven', badge:'×7', name:'One more group', color:'#ffe45a', facts:table(7), example:[7,8],
    rule:'If you know the sixes, add one more equal group to get the sevens.',
    steps:(a,b)=>[line('6 × '+b,6*b,'Use the sixes. Double three groups if needed.'),
      line(6*b+' + '+b,7*b,'Add one more group of '+b+'.')]
  },
  {
    id:'family', badge:'× ÷', name:'Fact families', color:'#c3a6ff',
    facts:range(2,9).flatMap(a=>range(a+1,10).map(b=>[a,b])), example:[6,8],
    rule:'Two factors and one product make a family. Switch the factors, then use division to undo multiplication.',
    steps:(a,b)=>[line(a+' × '+b,a*b,'Count the rows and columns.'),
      line(b+' × '+a,a*b,'Switch the factors. Does the total change?'),
      line(a*b+' ÷ '+a,b,'Split the product into '+a+' equal groups.'),
      line(a*b+' ÷ '+b,a,'Now split the product into '+b+' equal groups.')]
  }
];

// Choose a familiar fact first, regardless of which factor was written first.
function strategyFor(a,b) {
  const small=Math.min(a,b), big=Math.max(a,b);
  if(small<2) return ['identity',small,big];
  if(small===big) return ['square',small,big];
  for(const [factor,id] of [[2,'double'],[10,'ten'],[5,'five'],[9,'nine'],[4,'four'],[3,'three'],[6,'half'],[7,'seven'],[8,'half']]) {
    if(factor===a || factor===b) return [id,factor,factor===a?b:a];
  }
}

// Point to the part of the picture that answers this step, not the result.
function pictureHint(id,a,b,stage) {
  switch(id) {
    case 'identity': return a ? 'Count the dots in the only row.' : 'There are no rows. How many dots can you count?';
    case 'ten': return 'Count by tens, once for each row. Start at 0.';
    case 'nine': return stage ? 'Leave out the crossed-out row. How many dots are left?' : 'Include the crossed-out row for now. Count ten rows of '+b+'.';
    case 'half': if(stage===0) return 'Count just the blue rows, not the individual dots.';
      break;
    case 'family': return [
      'Count by '+b+'s, once for each row.',
      'Imagine turning the picture sideways. The dots stay the same.',
      'Each row is one group. Count the dots in one row.',
      'Each column is one group. Count the dots in one column.'
    ][stage];
    case 'five':
    case 'square':
      if(!stage && (id==='five'?b:a)===1) return 'Cover the only row. How many dots are left?';
  }
  return stage===0 || (id==='half' && stage===1)
    ? 'Count just the blue dots. Save the green dots for the next step.'
    : 'Start with the blue total you found. Count on using the green dots.';
}
