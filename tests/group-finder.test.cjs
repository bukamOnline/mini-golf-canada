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
 assert.ok(calculate({...base,area:'whitby',date:'2026-12-25',budget:100})[0].hold.includes('Holiday hours not confirmed'));
});
