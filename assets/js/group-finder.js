(() => {
const edge = {
  hours: [[600,1320],[720,1320],[720,1320],[720,1320],[720,1320],[720,1440],[600,1440]],
  exactLast: true, tax: true, price: () => 1600, toddlerMaxAge: 3, maxPerHole: 4, holes: 18,
  policy: "https://www.puttingedge.com/group-booking/",
  note: "Cashless; check the reservation calendar before visiting."
};
const glow = {
  hours: [[600,1380],[720,1260],[720,1260],[720,1260],[720,1260],[720,1470],[600,1470]],
  exactLast: false, tax: true, summerVaries: true, price: age => age <= 12 || age >= 55 ? 899 : 1099, holes: 18,
  note: "Golf-only tickets; call before a late visit because no last start is published."
};
const venues = [
  {...glow, area:"mississauga", name:"GlowZone 360 Mississauga", slug:"glowzone-360-mississauga-on", source:"https://glowzone360.com/mississauga/"},
  {...glow, area:"brampton", name:"GlowZone 360 Brampton", slug:"glowzone-360-brampton-on", source:"https://glowzone360.com/brampton/"},
  {...edge, area:"toronto", name:"Putting Edge Scarborough", slug:"scarborough-putting-edge-scarborough-on", source:"https://www.puttingedge.com/locations/scarborough/", exceptions:{"2026-12-14":[720,1080]}},
  {...edge, area:"vaughan", name:"Putting Edge Vaughan", slug:"vaughan-putting-edge-woodbridge-on", source:"https://www.puttingedge.com/locations/vaughan/"},
  {...edge, area:"whitby", name:"Putting Edge Whitby", slug:"whitby-putting-edge-whitby-on", source:"https://www.puttingedge.com/locations/whitby/"},
  {area:"toronto",name:"Par-Tee Putt Toronto",slug:"par-tee-putt-toronto-on",source:"https://www.parteeputt.com/toronto/book-now",
   hours:[[900,1380],[900,1380],[900,1380],[900,1380],[900,1380],[900,1500],[900,1500]],
   exactLast:false,tax:false,price:()=>1495,holes:9,adultAfter:1200,
   note:"Nine-hole rate. Bringing anyone under 19? Choose a start before 8 p.m. Don’t assume an unverified fee is included."}
];
function dayOf(s) { return new Date(s+"T12:00:00Z").getUTCDay(); }
function previous(s) { const d=new Date(s+"T12:00:00Z"); d.setUTCDate(d.getUTCDate()-1); return d.toISOString().slice(0,10); }
function windowFor(v,s) {return v.exceptions?.[s] ?? v.hours[dayOf(s)];}
function calculate({area,date,time,budget,ages}) {
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(date) || !Number.isFinite(dayOf(date)) ||
      !/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(time) || !Number.isFinite(budget) || budget<=0 ||
      !Array.isArray(ages) || !ages.length || ages.length>8 || ages.some(a=>!Number.isInteger(a)||a<0||a>120)) return [];
  const [h,m]=time.split(":").map(Number);
  const minute=h*60+m, limit=Math.round(budget*100);
  const isHoliday=s=>/-(12-24|12-25|12-26|12-31|01-01)$/.test(s);
  return venues.filter(v=>area==="all" || v.area===area).flatMap(v=>{
    let serviceDate=date, t=minute;
    let [open,close]=windowFor(v,serviceDate);
    if(t<open && t<120){
      const prior=previous(date), w=windowFor(v,prior);
      if(w[1]>=1440+minute) {serviceDate=prior; t+=1440; [open,close]=w;}
    }
    if(t<open || t>close || (t===close && !v.exactLast)) return [];
    if(v.adultAfter!==undefined && t>=v.adultAfter && ages.some(a=>a<19)) return [];
    const toddlers=v.toddlerMaxAge===undefined?0:ages.filter(age=>age<=v.toddlerMaxAge).length;
    const useToddlerEstimate=toddlers===1 && ages.some(age=>age>=18);
    const subtotal=toddlers && !useToddlerEstimate?null:ages.reduce((sum,age)=>
      sum+(useToddlerEstimate && age<=v.toddlerMaxAge?0:v.price(age)),0);
    const total=subtotal===null?null:(v.tax?Math.round(subtotal*113/100):subtotal);
    if(total!==null && total>limit) return [];
    const hold=[];
    if (isHoliday(date)||isHoliday(serviceDate)) hold.push("Holiday hours not confirmed");
    if(v.summerVaries && /-(06|07|08|09)-/.test(serviceDate)) hold.push("Verify the operator’s summer schedule");
    if (!v.exactLast) hold.push("Last start not published");
    if (useToddlerEstimate) hold.push("Estimate assumes one child age 3 or younger plays free with a paid admission, per Putting Edge’s FAQ; confirm with this branch");
    if (subtotal===null) hold.push("Putting Edge offers free play for an accompanied child age 3 or younger. Ask the branch how to price this group");
    if (v.maxPerHole && ages.length>v.maxPerHole) hold.push("Maximum four players per hole; split into smaller groups and ask for consecutive starts");
    if (!v.tax) hold.push("Tax or fees not verified");
    return [{...v,total,hold,close,changed:v.exceptions?.[serviceDate]!==undefined}];
  }).sort((a,b)=>(a.hold.length>0)-(b.hold.length>0)||(a.total??Infinity)-(b.total??Infinity)).slice(0,4);
}
if(typeof module!=="undefined") module.exports={calculate};
if(typeof document==="undefined") return;
const form=document.getElementById("group-finder-form");
if(!form) return;
const out=document.getElementById("group-finder-results");
const localDate=(d)=>{const parts=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"America/Toronto",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(d).map(p=>[p.type,p.value]));return parts.year+"-"+parts.month+"-"+parts.day;};
const today=localDate(new Date());
let next=new Date(today+"T12:00:00Z"); next.setUTCDate(next.getUTCDate()+(6-next.getUTCDay()+7)%7);
form.elements.namedItem("date").min=today;
form.elements.namedItem("date").value=next.toISOString().slice(0,10);
const fmt=new Intl.NumberFormat("en-CA",{style:"currency",currency:"CAD"});
const node=(tag,t)=>{const el=document.createElement(tag); el.textContent=t; return el;};
const link=(href,label)=>{const a=node("a",label); a.href=href; return a;};
function clock(close){const hour=Math.floor(close/60)%24;return (hour%12||12)+":"+String(close%60).padStart(2,"0")+(hour<12?" a.m.":" p.m.")+(close>=1440?" next day":"");}
function render(event){
  event?.preventDefault();
  const {area,date,time,budget,ages}=Object.fromEntries(new FormData(form));
  out.replaceChildren();
  const parts=ages.split(",").map(x=>x.trim());
  if(!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(date) || !time || Number(budget)<=0 ||
      !parts.length||parts.length>8||parts.some(x=>!/^\d{1,3}$/.test(x)||Number(x)>120)){
    out.append(node("p","Enter a date, start time, budget, and 1–8 ages separated by commas, such as 35, 35, 8, 12.")); return;
  }
  const results=calculate({area,date,time,budget:Number(budget),ages:parts.map(Number)});
  if(!results.length){
    const p=node("p","No option in this pilot fits those inputs using published rates and regular hours. Try an earlier time, another area or a higher budget, or ");
    p.append(link("/guides/gta-weekend-watch/","check the weekend guide"),".");out.append(p);return;
  }
  out.append(node("h3",results.length+" possible "+(results.length===1?"round":"rounds")));
  for (const v of results){
    const el=document.createElement("section");
    const h=node("h4","");h.append(link("/courses/"+v.slug+"/",v.name));el.append(h);
    const cost=v.total===null?"Group total unverified":fmt.format(v.total/100)+(v.tax?" with estimated HST":" at listed rates; verify tax/fees");
    el.append(node("p",v.holes+" holes · "+cost+" · "+(v.hold.length?"Check before relying on this":"Fits published price and start rule")));
    el.append(node("p",(v.changed?"Posted date exception: ":"")+(v.exactLast?"Published last start: ":"Venue closes: ")+clock(v.close)+". "+v.note));
    if(v.hold.length) el.append(node("p",v.hold.join(" · ")+"."));
    const p=node("p","");p.append(link(v.source,"Check official hours, tickets and reservations"));
    if(v.policy) p.append(" · ",link(v.policy,"Putting Edge admission and group rules"));
    el.append(p);
    out.append(el);
  }
  out.append(node("p","No live availability checked. Costs are per group for mini golf only; confirm checkout and special hours."));
}
form.addEventListener("submit",render);
form.querySelector("button[type=submit]").disabled=false;
render();
})();
