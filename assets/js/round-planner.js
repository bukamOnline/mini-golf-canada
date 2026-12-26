// Evidence is keyed by the directory's canonical course ID. Times are local wall
// minutes, Sunday first. null means explicitly closed, undefined means unknown.
(function () {
"use strict";
const checked = '2026-12-26';
const rules = {};
const week = (sun,weekday,fri,sat) => [sun,weekday,weekday,weekday,weekday,fri,sat];
function dates(...groups) {
  const result = {};
  for (const [days,hours] of groups) for (const day of days) {
    result[day < 10 ? '2027-01-0'+day : '2026-12-'+day] = hours;
  }
  return result;
}
function add(slug,source,fields) {
  rules[slug]={slug,source,checked,...fields};
}
for (const [id,branch,name] of [
  ['scarborough-putting-edge-scarborough-on','scarborough','Scarborough'],
  ['whitby-putting-edge-whitby-on','whitby','Whitby'],
  ['vaughan-putting-edge-woodbridge-on','vaughan','Vaughan'],
  ['nepean-putting-edge-nepean-on','ottawa','Ottawa'],
  ['kitchener-putting-edge-kitchener-on','kitchener','Kitchener'],
  ['halifax-putting-edge-halifax-ns','halifax','Halifax'],
  ['putting-edge-downtown-montreal-qc','centre-ville','Centre-Ville'],
  ['putting-edge-spheretech-saint-laurent-qc','spheretech','Spheretech'],
  ['putting-edge-centropolis-laval-qc','centropolis','Centropolis']
]) {
  const qc=id.endsWith('-qc'), downtown=branch==='centre-ville', laval=branch==='centropolis';
  const area={scarborough:'toronto',vaughan:'vaughan',whitby:'whitby'}[branch];
  const exceptions=qc ? dates(
    [[19,26,2],[600,1440]],[[20,27],[660,downtown?1380:1260]],
    [[21,22,23,28,29,30],[660,downtown?1440:1320]],[[24,31],[660,960]],
    [[25],null],[[1],[660,1440]],[[3],[660,downtown?1380:1140]]
  ) : dates([[21,22,23,27,28,29,30],[600,1380]],[[24],[600,960]],[[25],null],
    [[26,1,2],[600,1440]],[[31,3],[600,1320]]);
  if(branch==='scarborough') exceptions['2026-12-14']=[720,1080];
  const hours=qc ? week([660,downtown?1380:1140],[900,downtown?1380:1320],[900,1440],[600,1440]) :
    week([600,1320],[720,1320],[720,1440],[600,1440]);
  if(qc) hours[4]=[900,downtown?1440:laval?1380:1320];
  add(id,'https://www.puttingedge.com/locations/'+branch+'/',{
    name:'Putting Edge '+name,area,hours,exceptions,lastOffset:qc?60:0,holes:18,
    tax:qc ? 0 : branch==='halifax'?14:13,rate:()=>qc?1858:1600,maxPerHole:4,toddler:true,
    policy:'https://www.puttingedge.com/group-booking/',
    note:(qc?'$18.58 each including the online fee. ':'$16 each before HST. ')+
      'Cashless. Count everyone entering the course, including non-players. Check the booking calendar.'
  });
}
for(const area of ['brampton','mississauga']){
  const east=area==='mississauga';
  add('glowzone-360-'+area+'-on','https://glowzone360.com/'+area+'/',{
    name:'GlowZone 360 '+(east?'Mississauga':'Brampton'),area,holes:18,hours:week([600,1380],[720,1260],[720,1470],[600,1470]),
    exceptions:dates([[24,31],[600,east?1260:1140]],[[25],east?[600,1470]:null],
      [[1],[600,1470]],[east?[26]:[],[600,1470]],[east?[27]:[],[600,1380]]),
    tax:13,rate:a=>a<=12||a>=55?899:1099,
    note:'Golf only. Ages 12 and under or 55+ pay $8.99, others $10.99 before HST.'
  });
}
add('par-tee-putt-toronto-on','https://www.parteeputt.com/toronto/home',{
  name:'Par-Tee Putt Toronto',policy:'https://www.parteeputt.com/toronto/new-faq', area:'toronto',holes:9,
  hours:week([900,1380],[900,1380],[900,1500],[900,1500]),
  adultAfter:()=>1200,rate:()=>1495,note:'$14.95 for nine holes. Ages 19+ from 8 p.m. Check event restrictions.'
});
add('par-tee-putt-vancouver-bc','https://parteeputt.com/vancouver/',{
  policy:'https://parteeputt.com/vancouver/faq',holes:18,
  hours:[[720,1440],[1020,1320],[1020,1440],[1020,1500],[1020,1500],[900,1560],[720,1560]],
  adultAfter:d=>d>=5?1080:1200,rate:a=>a<19?null:2495,
  note:'$24.95 for 18 holes. Minors need a guardian. Ages 19+ from 6 p.m. Friday and Saturday, 8 p.m. otherwise. Bring two pieces of ID. Confirm youth offers.'
});
add('bar-laitier-mini-golf-fluo-s-amuse-quebec-city-qc','https://www.fluosamuse.com/',{
  holes:18,hours:week([600,1320],[720,1320],[720,1320],[600,1320]),
  exceptions:dates([[25,1],null],[[26],[600,1320]]),tax:0,rate:a=>a<=12||a>=65?1100:1500,
  note:'One round costs $11 through age 12 or from age 65, otherwise $15.'
});
add('the-bunker-kingston-on','https://www.bgcsoutheast.ca/parties-events/the-bunker/',{
  hours:week([600,1200],[720,1200],[720,1260],[600,1260]),saleOffset:60,holes:18,
  rate:a=>a>=19?1000:null,note:'$10 adult golf ticket. Verify youth categories and tax. Ticket sales end an hour before closing.'
});
add('mars-mini-golf-saskatoon-sk','https://www.marsminigolf.ca/',{
  holes:18,hours:week([660,1260],[660,1260],[660,1320],[660,1320]),
  rate:a=>a>=65?1200:a<=12?1250:1400,family:true,
  note:'Unlimited play. General $14, through age 12 $12.50, 65+ $12. Family pass $45 for two adults and two children 12 or younger. Spectators extra.'
});
add('good-guys-golf-fredericton-nb','https://www.goodguysgolf.ca/',{
  holes:9,hours:[[720,1320],null,[720,1320],[720,1320],[720,1320],[720,1440],[720,1440]],
  rate:a=>a<13?499:699,note:'$4.99 under 13, $6.99 otherwise.'
});
add('glow-mini-golf-winnipeg-mb','https://www.u-puttz.ca/contact/',{
  building:true,hours:week([660,1320],[840,1320],[840,1440],[660,1440]),
  exceptions:dates([[21,22,23,28,29,30,31],[720,1380]],[[24,25],null],[[1],[780,1260]]),
  note:'Confirm golf admission separately from attraction bundles.'
});
add('monster-mini-golf-calgary-calgary-ab','https://monsterminigolf.com/locations/ca/al/calgary/',{
  hours:week([600,1200],[720,1260],[720,1380],[600,1380]),
  note:'Check Little Monster versus Big Monster eligibility before pricing this group.'
});
add('golf-fanatics-calgary-ab','https://golffanatics.ca/mini-golf/',{
  rate:()=>995,tax:5,note:'All ages $9.95 plus GST for unlimited walk-in play. Confirm operating season and hours.'
});
add('speeders-calgary-chinook-calgary-ab','https://speeders.ca/chinook/experiences/',{
  holes:12,rate:()=>1200,note:'$12 per player. Confirm any age or supervision requirements.'
});
add('scandia-golf-games-kelowna-bc','https://www.scandiagolfandgames.com/mini-golf/',{
  policy:'https://www.scandiagolfandgames.com/location-hours/',building:true,
  hours:week([600,1380],[600,1380],[600,1440],[570,1440]),
  rate:a=>a<3?0:a<18||a>=65?1400:1800,
  note:'Indoor course. Under 3 free, ages 3–17 and 65+ $14, other adults $18. Spring break and summer hours differ.'
});
add('vibez-mini-golf-langley-bc','https://www.vibezminigolf.com/pricing',{
  holes:18,rate:a=>a<=4?0:a<=14||a>=65?1350:1850,tax:0,
  note:'Through age 4 free, ages 5–14 and 65+ $13.50, others $18.50. The final start varies from 15 to 30 minutes before closing. Check the current week.'
});
add('central-city-fun-park-surrey-bc','https://www.centralcityfunpark.com/hours-directions',{
  building:true,exceptions:dates([[21,22,23,27,28,29,30,31,3],[660,1320]],[[26,1,2],[660,1440]],[[24],[660,960]],[[25],null]),
  note:'Check the game card and credit requirements for mini golf.'
});
add('west-coast-mini-putt-richmond-bc','https://www.westcoastminiputt.com/',{
  exceptions:dates([[26],null]),note:'Hours depend on paid reservations.'
});
add('black-magic-blacklight-mini-golf-cavendish-pe','https://www.maritimefun.com/cavendishbeachadventurezone/black-magic-black-light-mini-golf/',{
  note:'Use height instead of age. Under 36 inches free, 36–57 inches $9.78, taller $11.74 plus tax.'
});
add('sandspit-miniature-golf-new-glasgow-pe','https://www.maritimefun.com/sandspit/',{
  note:'Children 11 or younger require someone aged 16 or older. Check park admission and golf access.',guardian:true
});
add('station-3-saint-hubert-qc','https://www.minigolfstation3.com/informations',{
  policy:'https://www.minigolfstation3.com/tarifs',holes:18,hours:Array(7).fill([660,1320]),
  exceptions:dates([[24,25,1],null],[[26,2],[780,1320]],[[29],[660,960]]),
  lastOffset:45,maxPerHole:4,tax:14.975,rate:a=>a<3?null:1600,
  packages:{3:4200,4:5600,5:6400},minOnline:2,
  note:'Ages 3+ pay $16 before tax. Golf packages for three, four and five cost $42, $56 and $64. Online bookings require two players. Bring clean, dry shoes.'
});
add('evergreen-golf-centre-lethbridge-ab','https://evergreen.golf/',{
  policy:'https://evergreen.golf/mini-putt/',holes:18,hours:week([540,1140],[540,1200],[540,1200],[540,1140]),
  exceptions:dates([[25],null]),saleOffset:60,rate:a=>a<=3?null:a<=6?850:a<=12?1150:a<=17||a>=60?1350:1450,
  note:'Walk up, weather permitting. Single tickets for ages 4–6, 7–12, students 13–17, adults and 60+. Check the $43 family offer, student eligibility and free admission through age 3 with a paying adult.'
});
for(const [id,branch] of [['professor-wem-s-adventure-golf-edmonton-ab','professor-wems-adventure-golf'],['dragon-s-tale-edmonton-ab','dragons-tale']]){
  add(id,'https://www.wem.ca/play/attractions/'+branch+'/',{
    holes:18,policy:'https://www.wem.ca/play/attractions/'+branch+'/tickets',rateChecked:'2026-12-09',
    rate:a=>a<3?(branch==='dragons-tale'?null:0):a<=10?1400:a>=55?1700:1900,
    note:'Last tee time is 30 minutes before the attraction closes. Ages 3–10 need a chaperone and pay $14, general $19, ages 55+ save $2. Recheck the attraction calendar and ticket table.'
  });
}
add('zone-15-laser-tag-mini-putt-realite-virtuelle-simulateurs-de-course-laval-qc','https://centrerecreatifzone15.ca/en/mini-putt-laval/',{
  checked:'2026-12-09',holes:18,rate:()=>1400,note:'Golf only, $14 per round. Ask about the 13-hole reduced-mobility route and ticket terms.'
});
add('steele-creek-adventure-golf-calgary-ab','https://sites.google.com/view/harvesthillsgolfcentre/mini-putt?authuser=0',{
  checked:'2026-12-07',rate:a=>a<=6?500:a<=17?1000:1200,note:'Up to age 6 $5, ages 7–17 $10, adults $12. Confirm snowfall and outdoor course conditions.'
});
add('bear-creek-park-train-mini-golf-surrey-bc','https://www.bctrains.com/mini-golf',{
  checked:'2026-12-07',rate:()=>700,note:'Golf only, $7 per person. Everyone entering must pay and play. Conflicting tax and cutoff details require confirmation.'
});
add('ovg-putt-lounge-kelowna-bc','https://www.ovgkelowna.com/',{
  checked:'2026-10-28',through:'2027-02-28',notice:'The winter simulator replaces the summer putt lounge.'
});
add('heartland-forest-miniputt-niagara-falls-on','https://heartlandforest.org/event/playground-closed-dates/',{
  notice:'Mini-putt closed for the season. Check next opening with the park.'
});
// End of evidence is never an inferred opening date. Vague notices remain unknown.
for(const [id,source,through,note] of [
  ['pysanka-putt-putt-mini-golf-vegreville-ab','https://vegreville.com/pysanka-putt-putt','2027-04-30','Closed until May 2027.'],
  ['drive-u-krazy-mini-golf-new-glasgow-pe','https://www.cymbria.ca/minigolf/','2027-05-31','Golf returns in June 2027. Campground dates differ.'],
  ['aventure-granby-saint-alphonse-de-granby-qc','http://www.aventuregranby.com/','2027-02-28','Mini-putt closed for winter. Mobile activities differ.'],
  ['grand-prix-amusements-springfield-mb','http://grandprixamusements.ca/','2027-02-28','Closed until spring 2027.'],
  ['le-rigolfeur-saint-jerome-qc','http://rigolfeur.com/st-j%C3%A9r%C3%B4me.php','2027-02-28','Closed until spring 2027. The in-season last start is 30 minutes before closing.'],
  ['fun-putt-sherbrooke-qc','https://multigolf.ca/','2027-02-28','Closed until spring 2027.'],
  ['t-o-mirabel-mirabel-qc','https://t-omirabel.com/terrasse/','2027-02-28','Rooftop course closed until spring. Indoor simulator hours do not apply.'],
  ['mini-putt-valleyfield-salaberry-de-valleyfield-qc','https://miniputtvalleyfield.ca/mini-golf/','2027-03-31','Outside the April–October season. Check weather and the half-hour last-start rule in season.'],
  ['putting-zoo-st-thomas-on','https://puttingzoo.ca/faqs','2027-04-30','Outside the May–November season. Last sale is an hour before closing in season.'],
  ['winsport-mini-golf-calgary-ab','https://www.winsport.ca/explore-winsport/current-activities/mini-golf/',null,'Closed for the season. No exact 2027 date confirmed.'],
  ['maurie-s-mini-putt-ice-cream-miramichi-nb','http://www.mauries.ca/mini-putt.html','2027-03-31','Closed until April 2027.'],
  ['brock-golf-course-thorold-on','https://www.brockgolf.com/','2027-02-28','Winter closure. Check for reopening news.'],
  ['centreville-amusement-park-toronto-on','https://centreisland.ca/plan-your-visit/','2027-02-28','Closed until spring 2027.'],
  ['within-range-golf-centres-inc-burlington-on','https://www.withinrange.ca/','2027-02-28','Closed until spring 2027.'],
  ['10-and-10-mini-putt-and-driving-range-mono-on','https://www.10and10.ca/10and10puttandrange',null,'Seasonal closure posted without a firm reopening date.'],
  ['raceway-funpark-prince-george-bc','https://racewayfunpark.com/',null,'Seasonal closure posted without a firm reopening date.'],
  ['au-19e-mini-golf-terrasse-quebec-city-qc','https://minigolfau19e.ca/infos',null,'Seasonal closure posted without a firm reopening date.']
]) add(id,source,{through,notice:note});

add('wizards-golf-niagara-falls-on','https://www.cliftonhill.com/attractions/wizards-golf-glow-dark-mini-putt',{
  holes:18,hours:week([600,1500],[660,1440],[660,1500],[600,1500]),
  rate:a=>a<3?null:a<=12?699:1099,tax:13,note:'Ages 3–12 pay $6.99, adults $10.99 plus HST. Non-golfers pay separately.'
});
add('vicsquare-minigolf-regina-sk','https://vicsquare.ca/tenantinfo/vicsquare-minigolf/',{
  holes:18,hours:week([660,1260],[660,1260],[660,1320],[660,1320]),note:'Use the mini golf hours. The mall closes earlier.'
});
add('fleetway-london-on','https://fleetwayfun.com/facilities/mini-golf/',{
  holes:18,hours:week([660,1380],[570,1380],[570,1500],[600,1500]),
  timeRate:true,rate:(age,s)=>day(s.serviceDate)===0&&s.t>=1020?1160:1375,
  note:'Walk-in only. $13.75 per person, or $11.60 from 5 p.m. Sunday.'
});
add('railway-1856-ultimate-mini-golf-st-thomas-on','http://www.railway1856minigolf.ca/',{
  holes:18,rate:a=>a<5?null:a<=12?750:a>=60?925:1100,tax:13,
  note:'Ages 5–12 pay $7.50, 60+ $9.25, other adults $11 plus HST. Ask about specials for six or more.'
});
add('hornbrook-hollow-s-funhouse-grande-prairie-ab','http://www.hornbrookhollow.com/',{
  holes:18,rate:a=>a<=8?1150:a>=65?1000:1400,tax:5,
  note:'Single tickets before GST. Through age 8 $11.50, 65+ $10, others $14. Ask about the $47.75 family ticket. Parents must complete waivers for minors.'
});
add('sir-admiral-john-s-adventure-golf-st-john-s-nl','http://www.siradmiraljohns.com/page/corporate-event-location-fun-kids-nl',{
  note:'The rates page refers to the 2024 season. Check weather, season and current terms directly.'
});
const provinces={'AB':'Alberta','BC':'British Columbia','MB':'Manitoba','NB':'New Brunswick','NL':'Newfoundland and Labrador',
  'NS':'Nova Scotia','NT':'Northwest Territories','NU':'Nunavut','ON':'Ontario','PE':'Prince Edward Island','QC':'Quebec','SK':'Saskatchewan','YT':'Yukon'};
const zones={ab:'Edmonton',bc:'Vancouver',mb:'Winnipeg',nb:'Moncton',nl:'St_Johns',ns:'Halifax',on:'Toronto',pe:'Halifax',qc:'Toronto',sk:'Regina'};
function zone(id) {
  if(/-(windermere|cranbrook)-bc$/.test(id)) return 'America/Edmonton';
  if(id.endsWith('-creston-bc')) return 'America/Creston';
  const place=zones[id.slice(-2)];
  return place?'America/'+place:'';
}
const formatters=new Map();
function localTime(zone,instant=new Date()){
  if(!formatters.has(zone)) formatters.set(zone,new Intl.DateTimeFormat('en-CA',{
    timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hourCycle:'h23',hour:'2-digit',minute:'2-digit'
  }));
  const p=Object.fromEntries(formatters.get(zone).formatToParts(instant).map(x=>[x.type,x.value]));
  return p.year+'-'+p.month+'-'+p.day+'T'+p.hour+':'+p.minute;
}
const day=d=>new Date(d+'T12:00:00Z').getUTCDay();
const shift=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
const validDate=d=>/^20\d\d-\d\d-\d\d$/.test(d)&&Number.isFinite(day(d))&&shift(d,0)===d;
const validTime=t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t);
const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
const clock=m=> (Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0')+
  (m%1440<720?' a.m.':' p.m.')+(m>=1440?' next day':'');
function holiday(d) {
  // Conservative Canadian holiday/observance windows. No default hours on these dates.
  const md=d.slice(5), wd=day(d), n=Number(d.slice(8)), month=Number(d.slice(5,7));
  if(/^(01-01|06-24|07-01|09-30|11-11|12-24|12-25|12-26|12-31)$/.test(md)) return true;
  if(wd===1 && ((month===2&&n>=15&&n<=21)||(month===5&&n>=18&&n<=24)||
     ([8,9].includes(month)&&n<=7)||(month===10&&n>=8&&n<=14))) return true;
  if(wd===1||wd===2) for(const offset of [-1,-2]){
    const prior=shift(d,offset);
    if([0,6].includes(day(prior))&&/-(01-01|06-24|07-01|09-30|11-11|12-25|12-26)$/.test(prior)) return true;
  }
  return ['2026-04-03','2026-04-05','2026-04-06','2027-03-26','2027-03-28','2027-03-29'].includes(d);
}
function service(r,d) {
  if(Object.hasOwn(r.exceptions||{},d)) return {hours:r.exceptions[d],changed:true};
  if(r.through&&d>=r.checked&&d<=r.through) return {season:true};
  if(r.notice&&d>=r.checked&&!r.through&&d<=shift(r.checked,60)) return {warning:r.notice,notice:true};
  if(!r.hours) return {};
  if(r.slug==='station-3-saint-hubert-qc'&&d==='2026-12-31') return {warning:'Holiday date unclear. Confirm with Station 3'};
  if(r.slug.startsWith('glowzone-')&&d>='2026-12-21'&&d<='2027-01-03') return {warning:'Check the branch’s holiday calendar'};
  if(holiday(d)) return {warning:'Holiday hours not confirmed'};
  if(d>shift(r.checked,90)||d<shift(r.checked,-30)) return {warning:'Outside the schedule review period'};
  if(r.slug.startsWith('scandia-')&&d.slice(5,7)==='03') return {warning:'Check spring break hours'};
  return {hours:r.hours[day(d)]};
}
function schedule(id,d,time=''){
  const r=rules[id]||{},tz=zone(id);
  const base={id,tz,date:d,source:r.source,checked:r.checked,state:'unknown',text:'Hours unknown for this date'};
  if(!validDate(d)||time&&!validTime(time)) return {...base,text:'Check date and time'};
  // The spring clock change skips the 02:00 hour in participating zones.
  if(time.startsWith('02:')&&d.slice(5,7)==='03'&&day(d)===0&&Number(d.slice(8))>=8&&Number(d.slice(8))<=14&&tz){
    const noon=new Date(d+'T12:00Z'),before=new Date(d+'T00:00Z');
    if((minutes(localTime(tz,noon).slice(11))-minutes(localTime(tz,before).slice(11))+1440)%1440>720)
      return {...base,text:'Clock change. Choose a different local time'};
  }
  let s=service(r,d),t=time?minutes(time):null,serviceDate=d;
  if(t!==null&&t<=120){
    const prior=shift(d,-1),p=service(r,prior);
    if(p.hours && (p.hours[1]>1440+t || (p.hours[1]===1440+t&&r.lastOffset===0))){
      s=p; serviceDate=prior; t+=1440;
    }else if(p.warning && r.hours?.[day(prior)]?.[1]>=1440+t){
      return {...base,text:p.warning+' for the previous evening'};
    }
  }
  const result={...base,changed:!!s.changed,serviceDate,t};
  if(s.season) return {...result,state:'season',text:'Seasonal closure. '+r.notice};
  if(s.hours===null) return {...result,state:'closed',text:s.changed?'Closed on this date':'Closed on this weekday'};
  if(!s.hours) return {...result,notice:s.notice,text:s.warning||base.text};
  const [open,close]=s.hours;
  // Station 3 publishes a fixed 21:15 cutoff. It cannot be extrapolated to its private-event early close.
  const shortDay=id==='station-3-saint-hubert-qc'&&serviceDate==='2026-12-29';
  const last=r.lastOffset!=null&&!shortDay?close-r.lastOffset:null;
  const sale=r.saleOffset!=null?close-r.saleOffset:null;
  const text=(serviceDate===d?'':'From '+serviceDate+' · ')+(r.building?'Building hours ':'Hours ')+clock(open)+' – '+clock(close)+
    (last!==null?' · Last start '+clock(last):(sale!==null?' · Last sale '+clock(sale):'')+' · Last start unknown');
  const outside=t!==null&&(t<open||t>close||t===close&&last!==close||last!==null&&t>last||sale!==null&&t>sale);
  return {...result,open,close,last,sale,state:outside?'outside':last===null?'hours':'start',
    text:(outside?(sale!==null&&t>sale&&t<close?'Past ticket sales. ':last!==null&&t>last&&t<=close?'After last start. ':'Outside hours. '):'')+text};
}
function validPlan({date,time,budget,ages}){
  return validDate(date)&&validTime(time)&&Number.isFinite(budget)&&budget>=0&&budget<=100000&&
    Array.isArray(ages)&&ages.length>=1&&ages.length<=8&&ages.every(a=>Number.isInteger(a)&&a>=0&&a<=120);
}
function assess(id,{date,time,budget,ages},now) {
  const r=rules[id]||{slug:id},s=schedule(id,date,time);
  const hold=[],excluded=[];
  if(['closed','season','outside'].includes(s.state)) excluded.push('Schedule conflict');
  if(s.state==='unknown') hold.push(s.text);
  if(id==='hornbrook-hollow-s-funhouse-grande-prairie-ab'&&ages.some(a=>a<18)) hold.push('Confirm parent waivers');
  if(s.state==='hours') hold.push('Last start not published');
  if(now&&s.tz&&date+'T'+time<localTime(s.tz,now)) excluded.push('Start has passed at this course');
  if(r.adultAfter && ages.some(a=>a<19)){
    if((s.t??minutes(time))>=r.adultAfter(day(s.serviceDate||date))) excluded.push('19+ at this time');
    else hold.push('Confirm guardian rules and finish before the 19+ cutoff');
  }
  if(r.guardian&&ages.some(a=>a<=11)&&!ages.some(a=>a>=16)) hold.push('Confirm a companion aged 16+');
  if(r.maxPerHole&&ages.length>r.maxPerHole) hold.push('Maximum four players per hole. Please split into smaller groups and ask for consecutive starts');
  if(r.minOnline&&ages.length<r.minOnline) hold.push('Check walk-in admission for a solo round');
  if((r.toddler||r.minOnline)&&!ages.some(a=>a>=18)) hold.push('Check supervision for an all-youth group');
  let total=null,subtotal=null;
  const rateDate=r.rateChecked||r.checked;
  if(r.rate&&(!r.timeRate||s.state==='hours')&&date>=shift(rateDate,-30)&&date<=shift(rateDate,90)){
    const tickets=ages.map(a=>r.rate(a,s));
    if(tickets.every(t=>t!==null)) subtotal=tickets.reduce((sum,t)=>sum+t,0);
    if(subtotal!==null&&r.packages){
      if(ages.length>5) subtotal=null;
      else subtotal=r.packages[ages.length]??subtotal;
    }
    if(r.toddler||r.family){
      const kids=ages.filter(a=>a<=(r.family?2:3)).length;
      const adults=ages.filter(a=>a>=18).length;
      if(kids===1&&adults){
        subtotal-=r.rate(0);
        hold.push('Estimate assumes one accompanied child age '+(r.family?2:3)+' or younger plays free with paid admission. Please confirm');
      }else if(kids) subtotal=null;
      if(r.family&&subtotal!==null&&ages.length===4&&adults===2&&ages.filter(a=>a<=12).length===2) subtotal=Math.min(4500,subtotal);
    }
    if(subtotal!==null){
      total=Math.round(subtotal*(100000+Math.round((r.tax||0)*1000))/100000);
      if(r.tax==null) hold.push('Tax or fees not verified');
      if(total>Math.round(budget*100)) {
        if(id==='hornbrook-hollow-s-funhouse-grande-prairie-ab'&&ages.length===4||
           id==='evergreen-golf-centre-lethbridge-ab'&&ages.length===4||
           id==='railway-1856-ultimate-mini-golf-st-thomas-on'&&ages.length>=6)
          hold.push('Individual rates exceed your budget. Check the group offer');
        else excluded.push('Over budget at these rates');
      }
    }
  }
  if(total===null) hold.push('Verify age eligibility, group price and fees');
  return {...r,...s,hold,excluded,total,subtotal,bucket:excluded.length?'outside':hold.length?'check':'fit'};
}
// Keep the original GTA calculation interface for callers using area shortcuts.
function calculate(plan){
  if(!validPlan(plan)) return [];
  return Object.values(rules).filter(r=>r.area&&(plan.area==='all'||plan.area===r.area))
    .map(r=>assess(r.slug,plan)).filter(r=>!r.excluded.length)
    .sort((a,b)=>!!a.hold.length-!!b.hold.length||(a.total??Infinity)-(b.total??Infinity)).slice(0,4);
}
const normalize=s=>s.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const aliases={ottawa:['nepean','kanata','gloucester','navan','carp'],vaughan:['woodbridge'],toronto:['toronto','scarborough','etobicoke'],quebec:['quebeccity']};
function distance(a,b){
  const rad=Math.PI/180;
  const v=Math.sin((a.lat-b.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((a.lng-b.lng)*rad/2)**2;
  return 12742*Math.asin(Math.sqrt(Math.min(v,1)));
}
function nearby(list,{city='',province='',area='',radius=50,point=null}){
  let [query,region]=city.split(',').map(normalize);
  if(region){
    const code=Object.keys(provinces).find(c=>normalize(c)===region||normalize(provinces[c])===region);
    if(!code||province&&province!==code) return {error:'Choose the matching province or territory for this city.'};
    province=code;
  }
  const pool=province?list.filter(i=>i.province===provinces[province]):list;
  if(!point&&!query&&area) return {items:pool.filter(i=>rules[i.id]?.area&&(area==='all'||rules[i.id].area===area))};
  if(!point&&!query) return {items:pool};
  if(!point){
    const names=Object.hasOwn(aliases,query)?aliases[query]:[query];
    const local=pool.filter(i=>names.includes(normalize(i.city)));
    if(!local.length) return {error:'No matching city in the directory. Pick a suggestion, clear the city to browse a province, or try your location.'};
    if(new Set(local.map(i=>i.province)).size>1) return {error:'More than one province has this city. Choose a province to narrow the search.'};
    point={lat:0,lng:0};
    for(const i of local){ point.lat+=i.lat/local.length; point.lng+=i.lng/local.length; }
  }
  return {items:pool.map(i=>({...i,km:distance(point,i)})).filter(i=>i.km<=radius).sort((a,b)=>a.km-b.km)};
}
function matches(s,filter){
  if(!filter||filter===s.state) return true;
  if(filter==='published') return s.state==='start'||s.state==='hours';
  if(filter==='exception') return !!s.changed;
  if(filter==='season') return !!s.notice;
  return false;
}
function node(tag,text,cls){
  const el=document.createElement(tag);
  if(text!=null) el.textContent=text;
  if(cls) el.className=cls;
  return el;
}
function link(href,label){const a=node('a',label); a.href=href; return a;}
function badge(s){
  const div=node('div',null,'visit-note visit-'+s.state);
  div.append(node('strong',(s.changed?'Dated exception · ':'')+s.text));
  div.append(node('small',s.date+' · '+(s.tz||'Course local time').replaceAll('_',' ')));
  if(s.source){
    const line=node('small');
    line.append(link(s.source,'Operator · checked '+s.checked));
    const r=rules[s.id];
    if(r.policy) line.append(' · ',link(r.policy,r.rateChecked?'Tickets checked '+r.rateChecked:'Prices and policies'));
    div.append(line);
  }
  return div;
}
function controls(form){
  const group=node('fieldset',null,'visit-controls');
  group.innerHTML='<legend>Plan a visit</legend><div class="visit-inputs">'+
    '<label>Date at course<input type="date" name="visitDate" min="2020-01-01" max="2099-12-31"></label>'+
    '<label>Start (optional)<input type="time" name="visitTime" disabled></label>'+
    '<label>Schedule<select name="visitStatus" disabled><option value="">All schedules</option>'+
    '<option value="published">Within posted hours</option><option value="start">With final tee time</option>'+
    '<option value="season">Seasonal notices</option><option value="closed">Closed on date</option>'+
    '<option value="outside">Outside start window</option><option value="exception">Dated exceptions</option>'+
    '<option value="unknown">Hours unknown</option></select></label></div>'+
    '<small>Choose a date to filter in each course’s local time. Posted hours can be building hours. No live tee times. <a href="/tools/group-finder/">Check group costs</a></small>';
  const anchor=form.querySelector('.location-button,[data-directory-status]');
  form.insertBefore(group,anchor);
  const {visitDate,visitTime,visitStatus}=form.elements;
  const sync=()=>{
    visitTime.disabled=visitStatus.disabled=!visitDate.value;
    if(!visitDate.value){ visitTime.value=''; visitStatus.value=''; }
    visitStatus.querySelector('[value=outside]').disabled=!visitTime.value;
    if(!visitTime.value&&visitStatus.value==='outside') visitStatus.value='';
  };
  if(location.pathname.includes('/search/')){
    const params=new URLSearchParams(location.search);
    for(const field of [visitDate,visitTime,visitStatus]) field.value=params.get(field.name)||'';
  }
  for(const field of [visitDate,visitTime]) for(const event of ['input','change']) field.addEventListener(event,sync);
  form.addEventListener('reset',()=>setTimeout(sync,0));
  sync();
  return id=>{
    if(!visitDate.value) return null;
    const s=schedule(id,visitDate.value,visitTime.value);
    return matches(s,visitStatus.value)?s:false;
  };
}
const api={schedule,assess,validPlan,calculate,rules,provinces,nearby,zone,localTime,day,shift,controls,badge,node,link,matches};
if(typeof module!=='undefined') module.exports=api;
if(typeof window!=='undefined') window.MGCPlanner=api;
})();
