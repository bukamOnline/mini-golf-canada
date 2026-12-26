const {test}=require('node:test');
const assert=require('node:assert/strict');
const {calculate}=require('../assets/js/group-finder.js');
const base={area:'all',date:'2026-12-12',time:'18:00',budget:60,ages:[35,35,8,12]};
test('family rates are age-aware and uncertain costs stay labeled',()=>{
 const r=calculate(base); assert.equal(r.find(v=>v.area==='mississauga').total,4515);
 assert.ok(r.find(v=>v.area==='mississauga').hold.includes('Last start not published'));
 assert.ok(r.find(v=>v.slug==='par-tee-putt-toronto-on').hold.includes('Tax or fees not verified'));
 assert.ok(!r.some(v=>v.name.startsWith('Putting Edge')));
});
test('Toronto age cutoff and Scarborough exception exclude mismatches',()=>{
 const r=calculate({...base,area:'toronto',time:'20:30',budget:100});
 assert.deepEqual(r.map(v=>v.slug),['scarborough-putting-edge-scarborough-on']);
 assert.equal(calculate({...base,area:'toronto',date:'2026-12-14',time:'18:01',budget:100}).some(v=>v.slug==='scarborough-putting-edge-scarborough-on'),false);
});
test('late starts cross date boundaries and holidays never look confirmed',()=>{
 assert.ok(calculate({...base,area:'mississauga',time:'00:15'}).length===1);
 assert.ok(calculate({...base,area:'mississauga',time:'00:31'}).length===0);
 assert.deepEqual(calculate({...base,area:'whitby',date:'2026-12-25',budget:100}),[]);
 assert.ok(calculate({...base,area:'whitby',date:'2027-02-15',budget:100})[0].hold.includes('Holiday hours not confirmed'));
});
test('Putting Edge includes one accompanied three-year-old as a conditional estimate',()=>{
 for(const area of ['vaughan','whitby','toronto']){
  const r=calculate({...base,area,budget:40,ages:[35,35,3]}).find(v=>v.maxPerHole);
  assert.equal(r.total,3616); assert.match(r.hold.join(' '),/age 3 or younger.*confirm/);
  assert.ok(!calculate({...base,area,budget:40,ages:[35,35,4]}).some(v=>v.maxPerHole));
  assert.equal(calculate({...base,area,budget:60,ages:[35,35,4]}).find(v=>v.maxPerHole).total,5424);
 }
 assert.equal(calculate({...base,area:'vaughan',budget:40,ages:[35,2,3]})[0].total,null);
 assert.equal(calculate({...base,area:'vaughan',budget:40,ages:[13,3]})[0].total,null);
});
test('Putting Edge explains the split only for groups larger than four',()=>{
 const find=ages=>calculate({...base,area:'whitby',budget:100,ages})[0];
 assert.ok(!find([35,35,8,12]).hold.some(h=>h.includes('split')));
 assert.equal(find([35,35,8,12,14]).total,9040);
 assert.match(find([35,35,8,12,14]).hold.join(' '),/split into smaller groups/);
});
