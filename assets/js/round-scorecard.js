(function(){
"use strict";
const root=document.querySelector('.js-scorecard-tool');
if(!root) return;
const $=selector=>root.querySelector(selector);
const setup=$('[data-setup]'),names=$('[name=players]'),length=$('[name=holes]'),limit=$('[name=limit]');
const result=$('[data-scorecard-result]'),live=$('[data-score-live]'),storage=$('[data-score-storage]');
const holeSelect=$('[data-hole]'),undo=$('[data-undo]'),board=$('[data-players]'),ranking=$('[data-ranking]');
const key='mgc.round.v1';
const validSetup=s=>s&&Array.isArray(s.names)&&s.names.length>0&&s.names.length<=8&&
  s.names.every(n=>typeof n==='string'&&n.trim()&&n.length<=32)&&[9,18,27,36].includes(s.holes)&&
  Number.isInteger(s.limit)&&s.limit>=2&&s.limit<=12;
function valid(s){
  if(!validSetup(s)) return false;
  const hole=h=>Number.isInteger(h)&&h>=0&&h<s.holes;
  const score=v=>Number.isInteger(v)&&v>=0&&v<=s.limit;
  return hole(s.hole)&&Array.isArray(s.scores)&&s.scores.length===s.holes&&
    s.scores.every(row=>Array.isArray(row)&&row.length===s.names.length&&row.every(score))&&
    Array.isArray(s.undo)&&s.undo.length<=300&&s.undo.every(op=>Array.isArray(op)&&op.length===3&&
      hole(op[0])&&Number.isInteger(op[1])&&op[1]>=0&&op[1]<s.names.length&&score(op[2]));
}
function el(tag,text,cls){
  const n=document.createElement(tag);
  if(text!=null)n.textContent=text;
  if(cls)n.className=cls;
  return n;
}
function button(text,label,action){
  const b=el('button',text);
  b.type='button'; b.setAttribute('aria-label',label); b.addEventListener('click',action);
  return b;
}
let round=null,rows=[],cells=[],footer=[],saved=null;
function save(){
  try{
    const data=round?JSON.stringify(round):null;
    if(localStorage.getItem(key)!==saved){
      storage.textContent='Another tab changed this round. Reload to use its version. Edits here are temporary.';
      return;
    }
    if(data) localStorage.setItem(key,data);
    else localStorage.removeItem(key);
    saved=data;
    storage.textContent=round?'Saved on this device. Reset clears this round.':'No saved round on this device.';
  }catch{
    storage.textContent='Browser storage unavailable. Changes may be lost on reload. Print to keep a copy.';
  }
}
function total(i,holes=round.scores){
  return holes.reduce((sum,row)=>sum+row[i],0);
}
function update(message){
  const {scores,hole,holes,names,limit}=round;
  const full=scores.filter(row=>row.every(Boolean));
  holeSelect.value=String(hole);
  $('[data-prev]').disabled=hole===0;
  $('[data-next]').disabled=hole===holes-1;
  $('[data-first-gap]').hidden=full.length===holes;
  $('[data-progress]').textContent=full.length===holes?'Round complete':full.length+' of '+holes+' holes complete';
  $('[data-limit]').textContent='Limit '+limit+' · Lower score wins';
  undo.disabled=!round.undo.length;
  const standings=[];
  rows.forEach((row,i)=>{
    const n=scores[hole][i];
    row.input.value=n||'';
    row.input.setAttribute('aria-label','Hole '+(hole+1)+' score for '+names[i]);
    row.minus.disabled=!n;
    row.plus.disabled=n===limit;
    row.total.textContent=total(i)+' total'+(n===limit?' · limit':'');
    footer[i].textContent=total(i)||'–';
    standings.push({name:names[i],player:i,sum:total(i,full)});
  });
  scores.forEach((row,h)=>row.forEach((v,i)=>{ cells[h][i].textContent=v||''; }));
  ranking.replaceChildren();
  $('.scorecard-table tfoot .final-places')?.remove();
  let places;
  if(full.length===holes){
    places=$('.scorecard-table tfoot').insertRow();
    places.className='final-places';
    places.append(el('th','Place'));
    names.forEach(()=>places.insertCell());
  }
  const title=full.length===holes?'Final standings':'Standings · '+full.length+' shared '+(full.length===1?'hole':'holes');
  ranking.append(el('h3',title));
  if(!full.length) ranking.append(el('p','Enter everyone’s score on a hole to include it in the standings.'));
  else{
    const list=el('ol');
    let place=1;
    standings.sort((a,b)=>a.sum-b.sum).forEach(({name,sum,player},i,all)=>{
      if(i&&sum!==all[i-1].sum) place=i+1;
      if(places) places.cells[player+1].textContent=place;
      const line=el('li');
      line.append(el('span',place+'. '+name),el('strong',sum));
      list.append(line);
    });
    ranking.append(list);
  }
  if(full.length&&full.length<holes) ranking.append(el('small','Standings count only holes everyone scored. Player totals include all strokes.'));
  live.textContent=message+(full.length===holes?' Round complete.':'');
}
function setScore(i,n){
  const h=round.hole,previous=round.scores[h][i];
  if(!Number.isInteger(n)||n<0||n>round.limit){
    rows[i].input.value=previous||'';
    live.textContent='Enter 1 to '+round.limit+' or clear the score.';
    return;
  }
  if(n===previous) return;
  round.undo.push([h,i,previous]);
  if(round.undo.length>300) round.undo.shift();
  round.scores[h][i]=n;
  update(round.names[i]+', hole '+(h+1)+', '+(n?n+' strokes':'unscored')+'.');
  save();
}
function go(h,focus=false){
  if(h<0||h>=round.holes) return;
  round.hole=h;
  update('Hole '+(h+1)+'.'); save();
  if(focus) holeSelect.focus();
}
function buildTable(){
  const table=$('.scorecard-table');
  table.replaceChildren();
  const caption=table.createCaption();
  caption.textContent='Mini golf · '+round.holes+' holes · '+round.limit+' stroke limit';
  const header=table.createTHead().insertRow();
  for(const label of ['Hole',...round.names]){
    const th=el('th',label); th.scope='col'; header.append(th);
  }
  const body=table.createTBody();
  cells=round.scores.map((row,h)=>{
    const tr=body.insertRow(),th=el('th');
    th.scope='row';
    th.append(button(h+1,'Go to hole '+(h+1),()=>go(h,true)),el('span',h+1,'paper-hole'));
    tr.append(th);
    return row.map(()=>tr.insertCell());
  });
  const tr=table.createTFoot().insertRow();
  tr.append(el('th','Total'));
  footer=round.names.map(()=>tr.insertCell());
}
function build(){
  names.value=round.names.join('\n'); length.value=round.holes; limit.value=round.limit;
  setup.open=false;
  result.hidden=false;
  $('[data-reset]').hidden=false;
  $('[data-scorecard-build]').textContent='Start a new round';
  holeSelect.replaceChildren(...round.scores.map((_,i)=>new Option('Hole '+(i+1),i)));
  board.replaceChildren();
  rows=round.names.map((name,i)=>{
    const row=el('div',null,'player-line'),label=el('div'),total=el('small');
    label.append(el('strong',name),total);
    const minus=button('−','Remove stroke for '+name,()=>setScore(i,round.scores[round.hole][i]-1));
    const plus=button('+','Add stroke for '+name,()=>setScore(i,round.scores[round.hole][i]+1));
    const input=el('input');
    input.type='number'; input.min='1'; input.max=String(round.limit); input.step='1'; input.inputMode='numeric'; input.placeholder='–';
    input.autocomplete='off';
    input.addEventListener('change',()=>setScore(i,input.validity.badInput?NaN:input.value===''?0:input.valueAsNumber));
    input.addEventListener('keydown',e=>{if(e.key==='Enter') input.blur();});
    input.addEventListener('focus',()=>input.select());
    row.append(label,minus,input,plus);
    board.append(row);
    return {minus,plus,input,total};
  });
  buildTable();
  update('Hole '+(round.hole+1)+'.');
}
$('[data-scorecard-build]').addEventListener('click',()=>{
  const s={names:names.value.split(/\n/).map(n=>n.trim()).filter(Boolean),holes:+length.value,limit:+limit.value,hole:0,undo:[]};
  if(!validSetup(s)){
    $('[data-score-error]').textContent='Use 1–8 names up to 32 characters each and a whole stroke limit from 2 to 12.';
    return;
  }
  $('[data-score-error]').textContent='';
  if(round&&!confirm('Replace the saved scorecard and all scores with a new round?')) return;
  s.scores=Array.from({length:s.holes},()=>s.names.map(()=>0));
  round=s;
  build(); save(); holeSelect.focus();
});
$('[data-reset]').addEventListener('click',()=>{
  if(!confirm('Clear all player names, scores and undo history on this device?'))return;
  if(saved!==null){
    try{
      if(localStorage.getItem(key)!==saved){
        storage.textContent='The saved round changed in another tab. Reload this page before resetting.';
        return;
      }
    }catch{ /* Still allow clearing the visible card. */ }
  }
  round=null;
  save();
  result.hidden=true;
  $('[data-reset]').hidden=true;
  $('[data-scorecard-build]').textContent='Build scorecard';
  names.value='';length.value='18';limit.value='6';
  board.replaceChildren(); ranking.replaceChildren(); $('.scorecard-table').replaceChildren();
  live.textContent=''; $('[data-score-error]').textContent='';
  rows=[]; cells=[]; footer=[];
  setup.open=true; names.focus();
});
$('[data-prev]').addEventListener('click',()=>go(round.hole-1));
$('[data-next]').addEventListener('click',()=>go(round.hole+1));
$('[data-first-gap]').addEventListener('click',()=>go(round.scores.findIndex(row=>row.includes(0)),true));
holeSelect.addEventListener('change',()=>go(+holeSelect.value));
undo.addEventListener('click',()=>{
  const [h,i,old]=round.undo.pop();
  round.hole=h;
  round.scores[h][i]=old;
  update('Undid the last change for '+round.names[i]+' on hole '+(h+1)+'.'); save();
});
$('[data-scorecard-print]').addEventListener('click',()=>window.print());
try{
  saved=localStorage.getItem(key);
  const stored=JSON.parse(saved);
  if(valid(stored)){
    round=stored; build();
    storage.textContent='Resumed on this device. Changes save automatically.';
  }else if(saved) storage.textContent='Saved round could not be read. Start a new card.';
}catch{ storage.textContent='Could not load a saved round. You can still play and print.'; }
})();
