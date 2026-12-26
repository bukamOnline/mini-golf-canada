(function(){
"use strict";
if(typeof module!=='undefined') { module.exports=require('./round-planner.js');return; }
const form=document.getElementById('group-finder-form');
if(!form||!window.MGCPlanner) return;
const {nearby,matches,validPlan,assess,provinces,day,localTime,shift,node,link,badge}=window.MGCPlanner;
const out=document.getElementById('group-finder-results');
const list=window.MGC_LISTINGS||[];
const fields=form.elements;
const geo=form.querySelector('[data-locate]');
const summary=document.getElementById('group-summary');
const places=document.getElementById('group-cities');
const fmt=new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD'});
const money=c=>fmt.format(c/100);
const territory={NT:'Yellowknife',NU:'Iqaluit',YT:'Whitehorse'};
const code=Object.fromEntries(Object.entries(provinces).map(([k,v])=>[v,k]));
for(const [key,name] of Object.entries(provinces)) fields.province.add(new Option(name,key));
function suggestions(){
  const towns=new Set(list.map(i=>i.city+', '+code[i.province]));
  for(const town of ['Ottawa, ON','Vaughan, ON','Whitehorse, YT','Yellowknife, NT','Iqaluit, NU']) towns.add(town);
  places.replaceChildren(...[...towns].sort().filter(t=>!fields.province.value||t.endsWith(fields.province.value)).map(t=>new Option(t,t)));
}
suggestions();
const today=localTime('America/Toronto').slice(0,10);
const offset=(6-day(today)+7)%7;
fields.date.value=shift(today,offset|| (localTime('America/Toronto').slice(-5)>='18:00'?7:0));
let point=null,request=0;
function clearLocation(){
  point=null;
  request++;
  geo.textContent='Use my location';
  geo.disabled=false;
}
function card(item,v){
  const el=node('article',null,'plan-card plan-'+v.bucket);
  const title=node('h4');
  title.append(link('/courses/'+item.id+'/',v.name||item.name));
  el.append(title,node('p',item.city+', '+code[item.province]+(item.km!=null?' · '+item.km.toFixed(1)+' km':'')+
    (v.holes?' · '+v.holes+' holes':''),'plan-place'));
  const cost=v.total===null?'Group total unverified':money(v.total)+' for the group'+
    (v.tax==null?' at listed rates':v.tax===0?' including tax':' including estimated '+v.tax+'% '+(v.tax===5?'GST':v.tax===14.975?'GST and QST':'HST'));
  el.append(node('strong',cost),badge(v));
  if(v.note) el.append(node('p',v.note));
  if(v.total!==null&&v.tax>0) el.append(node('small',money(v.subtotal)+' before tax · '+money(v.total-v.subtotal)+' estimated tax'));
  if(v.excluded.length) el.append(node('p',v.excluded.join(' · '),'plan-conflict'));
  const checks=v.hold.filter(h=>h!==v.text&&h!=='Last start not published');
  if(checks.length) el.append(node('p',checks.join(' · ')));
  if(!v.source){
    const detail=item.visitDetails.find(d=>/age|admission|guest|season|ticket|book|access|height|supervis|hours/i.test(d.label))||item.visitDetails[0];
    if(detail){
      const p=node('p',detail.text+' ','profile-clue');
      p.append(link(detail.source,'Profile source · '+item.checked));
      el.append(p);
    }
  }
  if(item.availability&&!v.source) el.append(node('p',item.availability));
  return el;
}
function section(items,title,bucket){
  const group=node('section',null,'plan-list');
  group.append(node('h3',title+' ('+items.length+')'));
  let index=0;
  const more=node('button','Show more · '+title,'secondary');
  more.type='button';
  function show(focus){
    const slice=items.slice(index,index+5);
    const nodes=slice.map(({item,v})=>card(item,v));
    index+=slice.length;
    more.remove();
    group.append(...nodes);
    if(index<items.length) group.append(more);
    if(focus) nodes[0].querySelector('a').focus();
  }
  more.addEventListener('click',()=>show(true));
  if(items.length) show(false);
  else if(bucket==='fit') group.append(node('p','No fully documented match for this plan. Check the missing details below or change the date, time or budget.'));
  if(items.length||bucket==='fit') out.append(group);
}
function message(text){
  out.replaceChildren();
  summary.textContent=text;
}
function render(event){
  event?.preventDefault();
  if(!list.length) { message('The directory could not load. Refresh this page or browse the province pages below.');out.append(link('/provinces/','Browse by province'));return; }
  const data=Object.fromEntries(new FormData(form));
  const ages=data.ages.split(',').map(s=>/^\d{1,3}$/.test(s.trim())?Number(s):NaN);
  const plan={...data,budget:Number(data.budget),ages,point};
  message('');
  if(!validPlan(plan)){message('Enter a valid date, start time, budget and 1–8 whole ages from 0 to 120 separated by commas.');return;}
  const territoryCode=plan.province||Object.keys(territory).find(k=>plan.city.split(',')[0].trim().toLowerCase()===territory[k].toLowerCase());
  if(territory[territoryCode]){
    message('No confirmed playable course in our '+provinces[territoryCode]+' records. This does not rule out local options.');
    if(territoryCode==='YT') out.append(link('/courses/sergeant-greg-inc-whitehorse-yt/','Read the Whitehorse relocation notice'));
    return;
  }
  const {items,error}=nearby(list,plan);
  if(error||!items.length){message(error||'No course in this search area. Increase the radius, clear the city or select a different region.');return;}
  const now=new Date();
  const groups={fit:[],check:[],outside:[]};
  for(const item of items){
    const v=assess(item.id,plan,now);
    if(!matches(v,data.schedule)) continue;
    groups[v.bucket].push({item,v});
  }
  if(!Object.values(groups).some(g=>g.length)) {
    message('No course matched this schedule filter. Try All schedules to see unknowns and conflicts.');return;
  }
  for(const values of Object.values(groups)) values.sort((a,b)=>
    (a.item.km??0)-(b.item.km??0)||Number(!a.v.source)-Number(!b.v.source)||(a.v.total??Infinity)-(b.v.total??Infinity));
  summary.textContent=groups.fit.length+' fit published rules · '+groups.check.length+' need confirmation · '+groups.outside.length+
    ' outside plan. '+data.date+' at '+data.time+' local to each course. No live reservation check.';
  if(point||data.city.trim()) out.append(node('p','Straight-line distances from '+(point?'your approximate location':'the average location of listed courses in the selected city')+'. Check routes before travelling.'));
  section(groups.fit,'Fits published rules','fit');
  section(groups.check,'Check before visiting','check');
  section(groups.outside,'Outside this plan','outside');
  if(event) summary.focus();
}
form.addEventListener('input',e=>{
  const field=e.target.name;
  if(['province','city','area'].includes(field)){
    clearLocation();
    if(field!=='area') fields.area.value='';
    if(field==='area') fields.city.value='';
    if(field==='province'&&fields.province.value){
      const city=fields.city.value.split(',')[0].trim();
      fields.city.value=city&&nearby(list,{province:fields.province.value,city}).items?.length?city:'';
    }
    if(field==='area') fields.province.value='';
    suggestions();
  }
  message('Choose Find rounds to refresh the results for these details.');
});
geo.addEventListener('click',()=>{
  clearLocation();
  const token=request;
  const fail=()=>{
    if(token!==request) return;
    clearLocation();
    message('Location unavailable. Choose a city or province to search instead.');
  };
  if(!navigator.geolocation) return fail();
  geo.disabled=true;
  message('Checking your approximate location…');
  navigator.geolocation.getCurrentPosition(({coords})=>{
    if(request!==token) return;
    point={lat:coords.latitude,lng:coords.longitude};
    fields.area.value=fields.city.value=fields.province.value='';
    suggestions();
    geo.disabled=false;
    geo.textContent='Location in use · refresh';
    if(form.reportValidity()) render();
  },fail,{timeout:10000,maximumAge:120000});
});
form.addEventListener('submit',render);
form.querySelector('button[type=submit]').disabled=false;
render();
})();
