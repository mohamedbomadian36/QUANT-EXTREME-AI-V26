'use strict';
/* MecanoData v4 — Garage tools. All customer/job/estimate data stays in
   this browser's localStorage (key mecano_garage_v4). Nothing is sent anywhere.
   Pure helpers are exported for Node tests; DOM init runs only in a browser. */
(function(){
const KEY='mecano_garage_v4';
const STATUSES=['todo','in-progress','waiting-parts','done','paid'];
const round2=n=>Math.round((Number(n)||0)*100)/100;
const num=(v,d)=>{const n=parseFloat(String(v??'').replace(',','.'));return Number.isFinite(n)?n:(d||0);};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const today=()=>new Date().toISOString().slice(0,10);

function emptyStore(){return {v:4,garage:{name:'',address:'',phone:'',email:'',vat:'',kvk:'',iban:'',rate:65,vatRate:21},cars:[],jobs:[],estimates:[],seq:{job:1,est:1}};}
function sanitizeStore(raw){
  const s=emptyStore(); if(!raw||typeof raw!=='object')return s;
  if(raw.garage&&typeof raw.garage==='object')Object.assign(s.garage,raw.garage);
  s.garage.rate=num(s.garage.rate,65); s.garage.vatRate=num(s.garage.vatRate,21);
  const arr=x=>Array.isArray(x)?x.filter(i=>i&&typeof i==='object'):[];
  s.cars=arr(raw.cars).map(c=>({id:String(c.id||uid()),customer:String(c.customer||''),phone:String(c.phone||''),plate:String(c.plate||'').toUpperCase(),make:String(c.make||''),model:String(c.model||''),year:String(c.year||''),vin:String(c.vin||'').toUpperCase(),km:String(c.km||''),notes:String(c.notes||''),created:c.created||today(),updated:c.updated||today()}));
  s.jobs=arr(raw.jobs).map(j=>({id:String(j.id||uid()),no:String(j.no||''),carId:String(j.carId||''),customer:String(j.customer||''),plate:String(j.plate||'').toUpperCase(),carLabel:String(j.carLabel||''),complaint:String(j.complaint||''),work:String(j.work||''),parts:String(j.parts||''),status:STATUSES.includes(j.status)?j.status:'todo',dateIn:String(j.dateIn||today()),dateOut:String(j.dateOut||''),km:String(j.km||''),notes:String(j.notes||''),created:j.created||today(),updated:j.updated||today()}));
  s.estimates=arr(raw.estimates).map(e=>({id:String(e.id||uid()),no:String(e.no||''),docType:e.docType==='invoice'?'invoice':'estimate',carId:String(e.carId||''),customer:String(e.customer||''),plate:String(e.plate||'').toUpperCase(),carLabel:String(e.carLabel||''),date:String(e.date||today()),validDays:Math.max(0,parseInt(e.validDays)||14),
    lines:arr(e.lines).map(l=>({desc:String(l.desc||''),qty:num(l.qty,1),price:num(l.price,0)})),
    labourHours:num(e.labourHours,0),labourRate:num(e.labourRate,65),discountPct:Math.min(100,Math.max(0,num(e.discountPct,0))),vatPct:Math.min(100,Math.max(0,num(e.vatPct,21))),notes:String(e.notes||''),created:e.created||today()}));
  if(raw.seq){s.seq.job=Math.max(1,parseInt(raw.seq.job)||1);s.seq.est=Math.max(1,parseInt(raw.seq.est)||1);}
  return s;
}
function calcTotals(e){
  const parts=round2((e.lines||[]).reduce((a,l)=>a+num(l.qty,0)*num(l.price,0),0));
  const labour=round2(num(e.labourHours,0)*num(e.labourRate,0));
  const subtotal=round2(parts+labour);
  const discount=round2(subtotal*Math.min(100,Math.max(0,num(e.discountPct,0)))/100);
  const exVat=round2(subtotal-discount);
  const vat=round2(exVat*Math.min(100,Math.max(0,num(e.vatPct,0)))/100);
  return {parts,labour,subtotal,discount,exVat,vat,incVat:round2(exVat+vat)};
}
const eur=n=>'€'+round2(n).toFixed(2);
function carLabel(c){return [c.year,c.make,c.model].filter(Boolean).join(' ')||c.plate||'Car';}
function partsLinks(query,car){
  const q=[String(query||'').trim(),String(car||'').trim()].filter(Boolean).join(' ');
  if(!q)return [];
  const enc=encodeURIComponent(q), g=site=>'https://www.google.com/search?q='+encodeURIComponent('site:'+site+' '+q);
  return [
    {name:'AUTODOC (Google site search)',url:g('autodoc.nl')},
    {name:'Winparts (Google site search)',url:g('winparts.nl')},
    {name:'Mister-Auto (Google site search)',url:g('mister-auto.nl')},
    {name:'Oscaro (Google site search)',url:g('oscaro.com')},
    {name:'eBay NL',url:'https://www.ebay.nl/sch/i.html?_nkw='+enc},
    {name:'bol.com',url:'https://www.bol.com/nl/nl/s/?searchtext='+enc},
    {name:'Amazon NL',url:'https://www.amazon.nl/s?k='+enc},
    {name:'Marktplaats',url:'https://www.marktplaats.nl/q/'+enc+'/'},
    {name:'Google (all shops)',url:'https://www.google.com/search?q='+enc+' auto onderdeel kopen'}
  ];
}
function estimateText(e,garage){
  const t=calcTotals(e),L=[];
  L.push((e.docType==='invoice'?'INVOICE':'ESTIMATE')+' '+(e.no||'')+' · '+(e.date||''));
  if(garage&&garage.name)L.push(garage.name);
  L.push('Customer: '+(e.customer||'-')+' · Car: '+(e.carLabel||'-')+' · Plate: '+(e.plate||'-'));
  (e.lines||[]).filter(l=>l.desc).forEach(l=>L.push('- '+l.desc+' ×'+l.qty+' = '+eur(num(l.qty)*num(l.price))));
  if(num(e.labourHours)>0)L.push('- Labour '+e.labourHours+'h × '+eur(e.labourRate)+' = '+eur(t.labour));
  if(t.discount)L.push('Discount: -'+eur(t.discount));
  L.push('Ex VAT: '+eur(t.exVat)+' · VAT '+e.vatPct+'%: '+eur(t.vat)+' · TOTAL incl VAT: '+eur(t.incVat));
  if(e.docType!=='invoice')L.push('Estimate only — final price after inspection / parts confirmation.');
  if(e.notes)L.push(e.notes);
  return L.join('\n');
}
const api={KEY,STATUSES,emptyStore,sanitizeStore,calcTotals,eur,carLabel,partsLinks,estimateText,round2,num};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return;}
if(typeof document==='undefined')return;
window.MecanoGarage=api;

/* ---------------- DOM ---------------- */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
if(!$('tab-garage'))return;
let store;
try{store=sanitizeStore(JSON.parse(localStorage.getItem(KEY)||'null'));}catch(e){store=emptyStore();}
function save(){try{localStorage.setItem(KEY,JSON.stringify(store));}catch(e){alert('Storage full / blocked — export a backup first.');}}
const val=id=>($(id)?$(id).value.trim():'');
const setVal=(id,v)=>{if($(id))$(id).value=v??'';};
function msg(id,text,ok){const el=$(id);if(el)el.innerHTML='<div class="card '+(ok===false?'err':'')+'">'+esc(text)+'</div>';}

/* garage profile */
function fillGarage(){const g=store.garage;['name','address','phone','email','vat','kvk','iban'].forEach(k=>setVal('gGarage_'+k,g[k]));setVal('gGarage_rate',g.rate);setVal('gGarage_vatRate',g.vatRate);}
$('garageProfileForm').onsubmit=e=>{e.preventDefault();
  ['name','address','phone','email','vat','kvk','iban'].forEach(k=>store.garage[k]=val('gGarage_'+k));
  store.garage.rate=num(val('gGarage_rate'),65);store.garage.vatRate=num(val('gGarage_vatRate'),21);
  save();msg('garageMsg','✅ Garage details saved on this device.');};

/* customer cars */
function carOptions(sel,selected){sel.innerHTML='<option value="">— no saved car —</option>'+store.cars.map(c=>'<option value="'+esc(c.id)+'"'+(c.id===selected?' selected':'')+'>'+esc(c.customer+' · '+carLabel(c)+' · '+c.plate)+'</option>').join('');}
function renderCars(){
  const q=val('gCarSearch').toLowerCase();
  const list=store.cars.filter(c=>!q||JSON.stringify(c).toLowerCase().includes(q));
  $('gCarsOut').innerHTML=list.length?list.map(c=>'<div class="card"><h3>'+esc(c.customer||'Customer')+' · '+esc(carLabel(c))+'</h3>'+
    '<span class="badge">'+esc(c.plate||'no plate')+'</span>'+(c.km?'<span class="badge">'+esc(c.km)+' km</span>':'')+(c.phone?'<span class="badge">📞 '+esc(c.phone)+'</span>':'')+(c.vin?'<span class="badge">VIN '+esc(c.vin)+'</span>':'')+
    (c.notes?'<p>'+esc(c.notes)+'</p>':'')+
    '<div class="btnrow"><button type="button" data-car-job="'+esc(c.id)+'">🧾 New job card</button><button type="button" data-car-est="'+esc(c.id)+'">💶 Estimate</button>'+
    (c.plate?'<button type="button" data-car-plate="'+esc(c.id)+'">🇳🇱 RDW check</button>':'')+
    '<button type="button" data-car-parts="'+esc(c.id)+'">🛒 Parts</button><button type="button" data-car-edit="'+esc(c.id)+'">✏️ Edit</button><button type="button" data-car-del="'+esc(c.id)+'">🗑️ Delete</button></div></div>').join('')
    :'<div class="card muted">No customer cars saved yet. Add the first one above — it stays on this device only.</div>';
  const on=(attr,fn)=>$('gCarsOut').querySelectorAll('['+attr+']').forEach(b=>b.onclick=()=>fn(store.cars.find(c=>c.id===b.getAttribute(attr))));
  on('data-car-edit',c=>{if(!c)return;setVal('gCarId',c.id);['customer','phone','plate','make','model','year','vin','km','notes'].forEach(k=>setVal('gCar_'+k,c[k]));$('gCarForm').scrollIntoView({behavior:'smooth'});});
  on('data-car-del',c=>{if(c&&confirm('Delete car of '+(c.customer||'')+' '+carLabel(c)+'? Job cards/estimates keep their text.')){store.cars=store.cars.filter(x=>x.id!==c.id);save();renderAll();}});
  on('data-car-job',c=>{if(c){prefillFromCar('job',c);$('gJobForm').scrollIntoView({behavior:'smooth'});}});
  on('data-car-est',c=>{if(c){prefillFromCar('est',c);$('gEstForm').scrollIntoView({behavior:'smooth'});}});
  on('data-car-parts',c=>{if(c){setVal('gPartsCar',carLabel(c));$('gPartsForm').scrollIntoView({behavior:'smooth'});}});
  on('data-car-plate',c=>{if(c&&c.plate){const p=document.getElementById('plate');if(p)p.value=c.plate;document.querySelector('[data-tab="plate"]').click();document.getElementById('plateForm').requestSubmit();}});
  carOptions($('gJobCar'),$('gJobCar').value);carOptions($('gEstCar'),$('gEstCar').value);
}
$('gCarSearch').oninput=renderCars;
$('gCarForm').onsubmit=e=>{e.preventDefault();
  const id=val('gCarId')||uid();
  const car=sanitizeStore({cars:[{id,customer:val('gCar_customer'),phone:val('gCar_phone'),plate:val('gCar_plate'),make:val('gCar_make'),model:val('gCar_model'),year:val('gCar_year'),vin:val('gCar_vin'),km:val('gCar_km'),notes:val('gCar_notes'),updated:today()}]}).cars[0];
  if(!car.customer&&!car.plate&&!car.make){msg('garageMsg','Fill at least customer, plate or make.',false);return;}
  const i=store.cars.findIndex(c=>c.id===id);if(i>=0)store.cars[i]=car;else store.cars.unshift(car);
  save();e.target.reset();setVal('gCarId','');renderAll();msg('garageMsg','✅ Car saved: '+car.customer+' · '+carLabel(car));};
$('gCarCancel').onclick=()=>{$('gCarForm').reset();setVal('gCarId','');};

function prefillFromCar(kind,c){
  if(kind==='job'){setVal('gJobCar',c.id);setVal('gJob_customer',c.customer);setVal('gJob_plate',c.plate);setVal('gJob_carLabel',carLabel(c));setVal('gJob_km',c.km);}
  else{setVal('gEstCar',c.id);setVal('gEst_customer',c.customer);setVal('gEst_plate',c.plate);setVal('gEst_carLabel',carLabel(c));}
}
$('gJobCar').onchange=()=>{const c=store.cars.find(x=>x.id===$('gJobCar').value);if(c)prefillFromCar('job',c);};
$('gEstCar').onchange=()=>{const c=store.cars.find(x=>x.id===$('gEstCar').value);if(c)prefillFromCar('est',c);};

/* job cards */
const STATUS_LABEL={todo:'📥 To do','in-progress':'🔧 In progress','waiting-parts':'⏳ Waiting parts',done:'✅ Done',paid:'💶 Paid'};
function renderJobs(){
  const f=$('gJobFilter').value;
  const list=store.jobs.filter(j=>!f||j.status===f);
  $('gJobsOut').innerHTML=list.length?list.map(j=>'<div class="card"><h3>'+esc(j.no)+' · '+esc(j.customer||'Customer')+' · '+esc(j.carLabel||j.plate)+'</h3>'+
    '<span class="badge">'+esc(STATUS_LABEL[j.status]||j.status)+'</span><span class="badge">'+esc(j.plate||'')+'</span><span class="badge">In: '+esc(j.dateIn)+'</span>'+(j.km?'<span class="badge">'+esc(j.km)+' km</span>':'')+
    (j.complaint?'<p><strong>Complaint:</strong> '+esc(j.complaint)+'</p>':'')+(j.work?'<p><strong>Work:</strong> '+esc(j.work)+'</p>':'')+(j.parts?'<p><strong>Parts:</strong> '+esc(j.parts)+'</p>':'')+(j.notes?'<p class="muted">'+esc(j.notes)+'</p>':'')+
    '<div class="btnrow"><button type="button" data-job-print="'+esc(j.id)+'">🖨️ Print / PDF</button><button type="button" data-job-est="'+esc(j.id)+'">💶 Make estimate</button><button type="button" data-job-edit="'+esc(j.id)+'">✏️ Edit</button><button type="button" data-job-del="'+esc(j.id)+'">🗑️ Delete</button></div></div>').join('')
    :'<div class="card muted">No job cards'+(f?' with this status':' yet')+'.</div>';
  const on=(attr,fn)=>$('gJobsOut').querySelectorAll('['+attr+']').forEach(b=>b.onclick=()=>fn(store.jobs.find(j=>j.id===b.getAttribute(attr))));
  on('data-job-del',j=>{if(j&&confirm('Delete job card '+j.no+'?')){store.jobs=store.jobs.filter(x=>x.id!==j.id);save();renderJobs();}});
  on('data-job-edit',j=>{if(!j)return;setVal('gJobId',j.id);setVal('gJobCar',j.carId);
    ['customer','plate','carLabel','complaint','work','parts','status','dateIn','dateOut','km','notes'].forEach(k=>setVal('gJob_'+k,j[k]));
    $('gJobForm').scrollIntoView({behavior:'smooth'});});
  on('data-job-print',j=>{if(j)printJob(j);});
  on('data-job-est',j=>{if(!j)return;setVal('gEstCar',j.carId);setVal('gEst_customer',j.customer);setVal('gEst_plate',j.plate);setVal('gEst_carLabel',j.carLabel);
    setLines([{desc:j.work||j.complaint||'Repair',qty:1,price:0}]);setVal('gEst_notes','Job card '+j.no+(j.parts?' · Parts: '+j.parts:''));recalc();
    $('gEstForm').scrollIntoView({behavior:'smooth'});msg('garageMsg','Estimate filled from job '+j.no+' — add prices, then Save / Print.');});
}
$('gJobFilter').onchange=renderJobs;
$('gJobForm').onsubmit=e=>{e.preventDefault();
  const id=val('gJobId')||uid();const old=store.jobs.find(j=>j.id===id);
  const job=sanitizeStore({jobs:[{id,no:old?old.no:'JOB-'+String(store.seq.job).padStart(4,'0'),carId:$('gJobCar').value,
    customer:val('gJob_customer'),plate:val('gJob_plate'),carLabel:val('gJob_carLabel'),complaint:val('gJob_complaint'),work:val('gJob_work'),parts:val('gJob_parts'),
    status:$('gJob_status').value,dateIn:val('gJob_dateIn')||today(),dateOut:val('gJob_dateOut'),km:val('gJob_km'),notes:val('gJob_notes'),updated:today()}]}).jobs[0];
  if(!job.customer&&!job.plate&&!job.carLabel){msg('garageMsg','Fill customer / plate / car first.',false);return;}
  if(old)store.jobs[store.jobs.indexOf(old)]=job;else{store.jobs.unshift(job);store.seq.job++;}
  save();e.target.reset();setVal('gJobId','');setVal('gJob_dateIn',today());renderJobs();msg('garageMsg','✅ Job card saved: '+job.no);};
$('gJobCancel').onclick=()=>{$('gJobForm').reset();setVal('gJobId','');setVal('gJob_dateIn',today());};

/* estimate / invoice */
function lineRow(l){return '<div class="line-row"><input class="gl-desc" aria-label="Part / work description" placeholder="Part / work description" value="'+esc(l.desc||'')+'">'+
  '<input class="gl-qty" type="number" inputmode="decimal" step="any" min="0" value="'+esc(l.qty??1)+'" aria-label="Qty">'+
  '<input class="gl-price" type="number" inputmode="decimal" step="any" min="0" value="'+esc(l.price??0)+'" aria-label="Unit price € ex VAT">'+
  '<button type="button" class="gl-del" aria-label="Remove line">✕</button></div>';}
function setLines(lines){$('gEstLines').innerHTML=(lines&&lines.length?lines:[{desc:'',qty:1,price:0}]).map(lineRow).join('');bindLines();}
function readLines(){return [...$('gEstLines').querySelectorAll('.line-row')].map(r=>({desc:r.querySelector('.gl-desc').value.trim(),qty:num(r.querySelector('.gl-qty').value,1),price:num(r.querySelector('.gl-price').value,0)}));}
function bindLines(){$('gEstLines').querySelectorAll('.gl-del').forEach(b=>b.onclick=()=>{b.closest('.line-row').remove();if(!$('gEstLines').children.length)setLines([]);recalc();});
  $('gEstLines').querySelectorAll('input').forEach(i=>i.oninput=recalc);}
$('gEstAddLine').onclick=()=>{$('gEstLines').insertAdjacentHTML('beforeend',lineRow({desc:'',qty:1,price:0}));bindLines();};
function currentEstimate(){
  const old=store.estimates.find(e=>e.id===val('gEstId'));
  return sanitizeStore({estimates:[{id:val('gEstId')||uid(),no:old?old.no:'',docType:$('gEst_docType').value,carId:$('gEstCar').value,
    customer:val('gEst_customer'),plate:val('gEst_plate'),carLabel:val('gEst_carLabel'),date:val('gEst_date')||today(),validDays:val('gEst_validDays'),
    lines:readLines(),labourHours:val('gEst_labourHours'),labourRate:val('gEst_labourRate'),discountPct:val('gEst_discountPct'),vatPct:val('gEst_vatPct'),notes:val('gEst_notes')}]}).estimates[0];
}
function recalc(){const e=currentEstimate(),t=calcTotals(e);
  $('gEstTotals').innerHTML='<table><tr><td>Parts ex VAT</td><td>'+eur(t.parts)+'</td></tr><tr><td>Labour ex VAT</td><td>'+eur(t.labour)+'</td></tr>'+
  (t.discount?'<tr><td>Discount '+e.discountPct+'%</td><td>-'+eur(t.discount)+'</td></tr>':'')+
  '<tr><td>Subtotal ex VAT</td><td>'+eur(t.exVat)+'</td></tr><tr><td>VAT '+e.vatPct+'%</td><td>'+eur(t.vat)+'</td></tr>'+
  '<tr><th>TOTAL incl VAT</th><th class="big">'+eur(t.incVat)+'</th></tr></table>';}
['gEst_labourHours','gEst_labourRate','gEst_discountPct','gEst_vatPct'].forEach(id=>$(id).oninput=recalc);
function renderEstimates(){
  $('gEstOut').innerHTML=store.estimates.length?store.estimates.map(e=>{const t=calcTotals(e);
    return '<div class="card"><h3>'+esc(e.no)+' · '+(e.docType==='invoice'?'Invoice':'Estimate')+' · '+esc(e.customer||'Customer')+'</h3>'+
    '<span class="badge">'+esc(e.carLabel||e.plate)+'</span><span class="badge">'+esc(e.date)+'</span><span class="badge good">'+eur(t.incVat)+' incl VAT</span>'+
    '<div class="btnrow"><button type="button" data-est-print="'+esc(e.id)+'">🖨️ Print / PDF</button><button type="button" data-est-load="'+esc(e.id)+'">✏️ Open</button><button type="button" data-est-copy="'+esc(e.id)+'">📋 Copy text</button><button type="button" data-est-del="'+esc(e.id)+'">🗑️ Delete</button></div></div>';}).join('')
    :'<div class="card muted">No saved estimates yet.</div>';
  const on=(attr,fn)=>$('gEstOut').querySelectorAll('['+attr+']').forEach(b=>b.onclick=()=>fn(store.estimates.find(e=>e.id===b.getAttribute(attr))));
  on('data-est-del',e=>{if(e&&confirm('Delete '+e.no+'?')){store.estimates=store.estimates.filter(x=>x.id!==e.id);save();renderEstimates();}});
  on('data-est-print',e=>{if(e)printEstimate(e);});
  on('data-est-copy',e=>{if(e&&navigator.clipboard)navigator.clipboard.writeText(estimateText(e,store.garage));msg('garageMsg','📋 Estimate text copied.');});
  on('data-est-load',e=>{if(!e)return;setVal('gEstId',e.id);setVal('gEstCar',e.carId);
    ['docType','customer','plate','carLabel','date','validDays','labourHours','labourRate','discountPct','vatPct','notes'].forEach(k=>setVal('gEst_'+k,e[k]));
    setLines(e.lines);recalc();$('gEstForm').scrollIntoView({behavior:'smooth'});});
}
$('gEstForm').onsubmit=e=>{e.preventDefault();const est=currentEstimate();
  if(!est.customer&&!est.plate&&!est.carLabel){msg('garageMsg','Fill customer / plate / car first.',false);return;}
  const old=store.estimates.find(x=>x.id===est.id);
  if(!est.no){est.no=(est.docType==='invoice'?'INV-':'EST-')+String(store.seq.est).padStart(4,'0');store.seq.est++;}
  if(old)store.estimates[store.estimates.indexOf(old)]=est;else store.estimates.unshift(est);
  setVal('gEstId',est.id);save();renderEstimates();msg('garageMsg','✅ Saved '+est.no+' · total '+eur(calcTotals(est).incVat)+' incl VAT');};
$('gEstNew').onclick=()=>{$('gEstForm').reset();setVal('gEstId','');setVal('gEst_date',today());setVal('gEst_labourRate',store.garage.rate);setVal('gEst_vatPct',store.garage.vatRate);setVal('gEst_validDays',14);setLines([]);recalc();};
$('gEstPrint').onclick=()=>{const e=currentEstimate();if(!e.no)e.no='(not saved)';printEstimate(e);};
$('gEstCopy').onclick=()=>{if(navigator.clipboard)navigator.clipboard.writeText(estimateText(currentEstimate(),store.garage));msg('garageMsg','📋 Estimate text copied.');};
$('gEstWhats').onclick=()=>{const e=currentEstimate();const car=store.cars.find(c=>c.id===e.carId);
  const phone=car?car.phone.replace(/[^0-9]/g,''):'';
  window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(estimateText(e,store.garage)),'_blank','noopener');};

/* printing (browser Print → Save as PDF) */
function garageHead(){const g=store.garage;return '<h1>'+esc(g.name||'Garage')+'</h1><p>'+[g.address,g.phone,g.email,g.vat?'VAT/BTW: '+g.vat:'',g.kvk?'KvK: '+g.kvk:''].filter(Boolean).map(esc).join(' · ')+'</p>';}
function printSheet(html){$('printSheet').innerHTML=html;document.body.classList.add('printing');
  const done=()=>document.body.classList.remove('printing');
  window.addEventListener('afterprint',done,{once:true});setTimeout(done,3000);window.print();}
function printEstimate(e){const t=calcTotals(e),g=store.garage;
  printSheet('<div class="sheet">'+garageHead()+'<h2>'+(e.docType==='invoice'?'INVOICE / Factuur':'ESTIMATE / Offerte')+' '+esc(e.no)+'</h2>'+
  '<p>Date: '+esc(e.date)+(e.docType!=='invoice'?' · Valid '+esc(e.validDays)+' days':'')+'<br>Customer: '+esc(e.customer||'-')+'<br>Car: '+esc(e.carLabel||'-')+' · Plate: '+esc(e.plate||'-')+'</p>'+
  '<table><tr><th>Description</th><th>Qty</th><th>Unit ex VAT</th><th>Total ex VAT</th></tr>'+
  e.lines.filter(l=>l.desc).map(l=>'<tr><td>'+esc(l.desc)+'</td><td>'+esc(l.qty)+'</td><td>'+eur(l.price)+'</td><td>'+eur(num(l.qty)*num(l.price))+'</td></tr>').join('')+
  (num(e.labourHours)>0?'<tr><td>Labour</td><td>'+esc(e.labourHours)+' h</td><td>'+eur(e.labourRate)+'</td><td>'+eur(t.labour)+'</td></tr>':'')+
  (t.discount?'<tr><td colspan="3">Discount '+esc(e.discountPct)+'%</td><td>-'+eur(t.discount)+'</td></tr>':'')+
  '<tr><td colspan="3">Subtotal ex VAT</td><td>'+eur(t.exVat)+'</td></tr><tr><td colspan="3">VAT/BTW '+esc(e.vatPct)+'%</td><td>'+eur(t.vat)+'</td></tr>'+
  '<tr><th colspan="3">TOTAL incl VAT</th><th>'+eur(t.incVat)+'</th></tr></table>'+
  (e.notes?'<p>'+esc(e.notes)+'</p>':'')+(g.iban?'<p>IBAN: '+esc(g.iban)+'</p>':'')+
  '<p class="small">'+(e.docType==='invoice'?'Please pay within the agreed term, quoting '+esc(e.no)+'.':'Estimate only — final price after inspection and parts confirmation. Extra work only after customer approval.')+'</p>'+
  '<p class="small">Generated with MecanoData (local). Check VAT/KvK details before official use.</p></div>');}
function printJob(j){
  printSheet('<div class="sheet">'+garageHead()+'<h2>JOB CARD / Werkorder '+esc(j.no)+'</h2>'+
  '<table><tr><th>Customer</th><td>'+esc(j.customer||'-')+'</td><th>Plate</th><td>'+esc(j.plate||'-')+'</td></tr>'+
  '<tr><th>Car</th><td>'+esc(j.carLabel||'-')+'</td><th>Km</th><td>'+esc(j.km||'-')+'</td></tr>'+
  '<tr><th>Date in</th><td>'+esc(j.dateIn)+'</td><th>Date out</th><td>'+esc(j.dateOut||'-')+'</td></tr>'+
  '<tr><th>Status</th><td colspan="3">'+esc(STATUS_LABEL[j.status]||j.status)+'</td></tr></table>'+
  '<h3>Customer complaint</h3><p>'+esc(j.complaint||'-')+'</p><h3>Work done / to do</h3><p>'+esc(j.work||'-')+'</p>'+
  '<h3>Parts</h3><p>'+esc(j.parts||'-')+'</p><h3>Notes</h3><p>'+esc(j.notes||'-')+'</p>'+
  '<p class="sig">Mechanic signature: ______________________ &nbsp;&nbsp; Customer signature: ______________________</p></div>');}

/* parts search links */
const PART_CHIPS=['remblokken voor','remschijven voor','oliefilter','luchtfilter','distributieriem set','koppeling set','dynamo','startmotor','accu','schokdemper','wiellager','gloeibougies'];
$('gPartChips').innerHTML=PART_CHIPS.map(p=>'<button type="button" data-partchip="'+esc(p)+'">'+esc(p)+'</button>').join('');
$('gPartChips').querySelectorAll('[data-partchip]').forEach(b=>b.onclick=()=>{setVal('gPartsQ',b.dataset.partchip);$('gPartsForm').requestSubmit();});
$('gPartsForm').onsubmit=e=>{e.preventDefault();
  const links=partsLinks(val('gPartsQ'),val('gPartsCar'));
  $('gPartsOut').innerHTML=links.length?'<div class="card"><h3>🛒 Search: '+esc([val('gPartsQ'),val('gPartsCar')].filter(Boolean).join(' · '))+'</h3>'+
    '<p class="muted">Links open the shop / a Google site-search in a new tab. ⚠️ Always verify fitment by engine code / OE number and plate on the shop site before ordering — MecanoData does not check stock or prices.</p>'+
    '<div class="btnrow">'+links.map(l=>'<a class="linkbtn" target="_blank" rel="noopener" href="'+esc(l.url)+'">'+esc(l.name)+' ↗</a>').join('')+'</div></div>'
    :'<div class="card warn">Type a part name or OE number first.</div>';};

/* backup export / import / erase */
$('gExport').onclick=()=>{const blob=new Blob([JSON.stringify(store,null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='mecanodata-garage-backup-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);};
$('gImportFile').onchange=e=>{const f=e.target.files[0];if(!f)return;
  f.text().then(t=>{const imported=sanitizeStore(JSON.parse(t));
    if(!confirm('Import backup? This replaces current garage data ('+imported.cars.length+' cars, '+imported.jobs.length+' jobs, '+imported.estimates.length+' estimates).'))return;
    store=imported;save();renderAll();msg('garageMsg','✅ Backup imported.');})
  .catch(()=>msg('garageMsg','Import failed — not a valid MecanoData backup JSON.',false));};
$('gErase').onclick=()=>{if(confirm('Erase ALL garage data on this device? Export a backup first!')&&confirm('Really erase cars, job cards and estimates?')){
  store=emptyStore();save();renderAll();msg('garageMsg','Garage data erased on this device.');}};

function renderAll(){fillGarage();renderCars();renderJobs();renderEstimates();}
setVal('gJob_dateIn',today());setVal('gEst_date',today());
setVal('gEst_labourRate',store.garage.rate);setVal('gEst_vatPct',store.garage.vatRate);setVal('gEst_validDays',14);
setLines([]);renderAll();recalc();
})();
