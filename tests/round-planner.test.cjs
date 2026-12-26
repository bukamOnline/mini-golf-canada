const {test}=require('node:test');
const assert=require('node:assert/strict');
const p=require('../assets/js/round-planner.js');
global.window={};
require('../assets/js/listings.js');
const list=window.MGC_LISTINGS;
const plan={date:'2027-01-09',time:'18:00',budget:80,ages:[35,35,8,12]};
const montreal='putting-edge-downtown-montreal-qc',halifax='halifax-putting-edge-halifax-ns',whitby='whitby-putting-edge-whitby-on';
const result=(id,params={})=>p.assess(id,{...plan,...params});
test('national inventory is unique, includes ten provinces and handles all three territories',()=>{
  const ids=new Set(list.map(i=>i.id));
  assert.equal(ids.size,list.length);
  for(const r of Object.values(p.rules)){
    assert.ok(ids.has(r.slug),r.slug);
    assert.match(r.checked,/^20\d\d-\d\d-\d\d$/);
    assert.match(r.source,/^https?:\/\//);
    if(r.hours) assert.equal(r.hours.length,7);
    for(const [d,w] of Object.entries(r.exceptions||{})){
      assert.equal(p.shift(d,0),d);
      assert.ok(w===null||w[0]<w[1]);
    }
  }
  for(const c of ['YT','NU','NT']) assert.equal(p.nearby(list,{province:c}).items.length,0);
  assert.equal(Object.keys(p.provinces).length,13);
  assert.equal(new Set(list.map(i=>i.province)).size,10);
  assert.equal(list.filter(i=>p.nearby(list,{province:i.id.slice(-2).toUpperCase()}).items.includes(i)).length,list.length);
  for(const i of list) assert.doesNotThrow(()=>p.localTime(p.zone(i.id)));
});
test('city, accented aliases, province disambiguation and radius stay geographically relevant',()=>{
  const find=(city,province='',radius=15)=>p.nearby(list,{city,province,radius});
  assert.ok(find('Montréal, QC').items.some(i=>i.id===montreal));
  assert.ok(find('Ottawa').items.some(i=>i.id==='nepean-putting-edge-nepean-on'));
  assert.ok(find('Vaughan').items.some(i=>i.id==='vaughan-putting-edge-woodbridge-on'));
  assert.ok(find('Québec').items.some(i=>i.city==='Québec City'));
  assert.ok(find('Richmond').error);
  assert.ok(find('Halifax','AB').error);
  assert.ok(find('No match').error);
  const bc=find('Richmond','BC').items;
  assert.ok(bc.length&&bc.every(i=>i.km<=15&&i.province==='British Columbia'));
  const at=p.nearby(list,{point:list[0],radius:15}).items;
  assert.equal(at[0].km,0);
  assert.ok(at.every((a,i)=>a.km<=15&&(!i||at[i-1].km<=a.km)));
  assert.equal(p.nearby(list,{area:'all'}).items.length,6);
});
test('tax-inclusive Quebec, NS HST, ON HST, GST, exact budget and unverified fees',()=>{
  assert.equal(result(montreal).total,7432);
  assert.equal(result(halifax,{budget:72.96}).bucket,'fit');
  assert.equal(result(halifax,{budget:72.95}).bucket,'outside');
  assert.equal(result(whitby).total,7232);
  assert.equal(result('golf-fanatics-calgary-ab').total,4179);
  assert.equal(result('good-guys-golf-fredericton-nb').total,2396);
  assert.equal(result('good-guys-golf-fredericton-nb').bucket,'check');
  assert.equal(result('mars-mini-golf-saskatoon-sk').total,4500);
  assert.equal(result('vibez-mini-golf-langley-bc',{ages:[4,5,14,15,64,65]}).total,7750);
  assert.equal(result('vibez-mini-golf-langley-bc').bucket,'check');
});
test('unknown ages and height bands never produce an eligible total',()=>{
  assert.equal(result('black-magic-blacklight-mini-golf-cavendish-pe').total,null);
  assert.equal(result('wizards-golf-niagara-falls-on',{ages:[2,20]}).total,null);
  assert.equal(result('the-bunker-kingston-on').total,null);
  assert.equal(result(whitby,{ages:[12,15]}).bucket,'check');
  assert.equal(result('par-tee-putt-vancouver-bc',{time:'17:59'}).bucket,'check');
  assert.equal(result('par-tee-putt-vancouver-bc',{time:'18:00'}).bucket,'outside');
  assert.equal(result('par-tee-putt-vancouver-bc',{time:'00:30'}).bucket,'outside');
});
test('separate ticket sales, last start, building hours and midnight spillover',()=>{
  assert.equal(result(montreal,{time:'23:00'}).bucket,'fit');
  assert.equal(result(montreal,{time:'23:01'}).state,'outside');
  assert.equal(result(whitby,{date:'2027-01-10',time:'00:00'}).serviceDate,'2027-01-09');
  assert.equal(result(whitby,{date:'2027-01-10',time:'00:01'}).state,'outside');
  assert.equal(result('the-bunker-kingston-on',{time:'20:01'}).state,'outside');
  assert.equal(result('the-bunker-kingston-on',{time:'20:00'}).last,null);
  assert.match(result('glow-mini-golf-winnipeg-mb').text,/Building hours/);
  assert.equal(result('glowzone-360-mississauga-on',{time:'00:30'}).state,'outside');
});
test('specific holiday overrides are branch-specific, expire, and never become weekly defaults',()=>{
  const xmas='2026-12-25';
  assert.equal(p.schedule('glowzone-360-mississauga-on',xmas).state,'hours');
  assert.equal(p.schedule('glowzone-360-brampton-on',xmas).state,'closed');
  assert.equal(p.schedule('west-coast-mini-putt-richmond-bc','2026-12-26').state,'closed');
  assert.equal(p.schedule('west-coast-mini-putt-richmond-bc','2027-12-26').state,'unknown');
  assert.equal(p.schedule(montreal,'2026-12-31','15:00').last,900);
  assert.equal(p.schedule(montreal,'2026-12-31','15:01').state,'outside');
  assert.equal(p.schedule(halifax,'2026-12-31','22:00').state,'start');
  assert.equal(p.schedule(whitby,'2027-02-15').state,'unknown');
  assert.equal(p.schedule(whitby,'2027-06-10').state,'unknown');
  assert.equal(result(whitby,{date:'2027-06-10'}).total,null);
});
test('seasonal closure end does not imply an opening, and missing records remain unknown',()=>{
  const id='pysanka-putt-putt-mini-golf-vegreville-ab';
  assert.equal(p.schedule(id,'2027-04-30').state,'season');
  assert.equal(p.schedule(id,'2027-05-01').state,'unknown');
  assert.equal(result('sir-admiral-john-s-adventure-golf-st-john-s-nl').total,null);
  assert.equal(p.schedule('missing','2027-01-01').state,'unknown');
  assert.equal(result('missing').bucket,'check');
});
test('same instant, different local date and passed starts, DST gap and half hour offset',()=>{
  const now=new Date('2027-01-10T03:30Z');
  assert.equal(p.localTime('America/St_Johns',now),'2027-01-10T00:00');
  assert.equal(p.localTime('America/Vancouver',now),'2027-01-09T19:30');
  assert.equal(p.assess(halifax,{...plan,time:'23:00'},now).bucket,'outside');
  assert.equal(p.assess(whitby,{...plan,time:'23:00'},now).bucket,'fit');
  assert.match(p.schedule(whitby,'2027-03-14','02:30').text,/Clock change/);
  assert.doesNotMatch(p.schedule('mars-mini-golf-saskatoon-sk','2027-03-14','02:30').text,/Clock change/);
});
test('invalid plans fail closed',()=>{
  for(const patch of [{time:'24:00'},{date:'2027-02-29'},{date:'2027-02-31'},{budget:-5},{ages:[]},{ages:[5.1]},{ages:[121]},{ages:Array(9).fill(12)}])
    assert.ok(!p.validPlan({...plan,...patch}));
});

test('Station 3 packages, fixed last start and a private-event closing stay separate',()=>{
  const id='station-3-saint-hubert-qc';
  assert.equal(result(id).total,6439);
  assert.equal(result(id,{ages:[18,19,20]}).total,4829);
  assert.equal(result(id,{ages:[18,19,20,21,22]}).total,7358);
  assert.equal(result(id,{ages:[18,2]}).total,null);
  assert.equal(result(id,{ages:[18]}).bucket,'check');
  assert.equal(result(id,{time:'21:15'}).bucket,'fit');
  assert.equal(result(id,{time:'21:16'}).bucket,'outside');
  assert.equal(result(id,{date:'2026-12-29',time:'15:59'}).last,null);
  assert.equal(result(id,{date:'2026-12-29',time:'16:00'}).bucket,'outside');
  assert.equal(result(id,{date:'2026-12-31'}).state,'unknown');
});

test('dated partial ticket records never supply attraction hours or unknown age bands',()=>{
  const id='dragon-s-tale-edmonton-ab';
  assert.equal(result(id,{ages:[3,10,11,55]}).total,6400);
  assert.equal(result(id,{ages:[2,19]}).total,null);
  assert.equal(result(id).bucket,'check');
  assert.equal(result(id,{date:'2027-03-15'}).total,null);
  assert.equal(result('bear-creek-park-train-mini-golf-surrey-bc').bucket,'check');
});
