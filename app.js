'use strict';
const AT='https://autotools.brightcoding.dev';
const VPIC='https://vpic.nhtsa.dot.gov/api/vehicles';
const NHTSA='https://api.nhtsa.gov';
const RDW='https://opendata.rdw.nl/resource/m9d7-ebf2.json';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

document.querySelectorAll('#tabs button').forEach(b=>{b.setAttribute('role','tab');b.setAttribute('aria-controls','tab-'+b.dataset.tab);b.setAttribute('aria-selected',b.classList.contains('active')?'true':'false');});
document.querySelectorAll('.tab').forEach(x=>x.setAttribute('role','tabpanel'));
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('clickable')){e.preventDefault();e.target.click();}});
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('#tabs button').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-selected',x===b?'true':'false');});
  document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x.id==='tab-'+b.dataset.tab));
  const nav=$('tabs');try{nav.scrollTo({left:b.offsetLeft-(nav.clientWidth-b.offsetWidth)/2,behavior:'smooth'});}catch(e){}
  window.scrollTo({top:Math.max(0,nav.offsetTop-2)});
});

async function getJSON(url){
  const ctl=('AbortController' in window)?new AbortController():null;
  const timer=ctl?setTimeout(()=>ctl.abort(),15000):null;
  let r;try{r=await fetch(url,{headers:{Accept:'application/json'},signal:ctl?ctl.signal:undefined});}catch(e){if(timer)clearTimeout(timer);throw new Error(e&&e.name==='AbortError'?'Timed out (15s) — check connection':(e.message||e));}
  if(timer)clearTimeout(timer);
  if(!r.ok) throw new Error('HTTP '+r.status+' from '+new URL(url).hostname);
  return r.json();
}
function loading(el,msg){el.innerHTML='<div class="card">⏳ '+esc(msg||'Loading live data…')+'</div>';}
function fail(el,e){el.innerHTML='<div class="card err">❌ '+esc(e.message||e)+'<br><span class="muted">Check connection and try again. No data was invented.</span></div>';}
function kvTable(obj,skip){
  const rows=Object.entries(obj||{}).filter(([k,v])=>v!==null&&v!==''&&v!==undefined&&!(skip||[]).includes(k)&&typeof v!=='object');
  if(!rows.length) return '<p class="muted">No fields returned.</p>';
  return '<table>'+rows.map(([k,v])=>'<tr><th>'+esc(k)+'</th><td>'+esc(v)+'</td></tr>').join('')+'</table>';
}
function generic(v,depth){
  depth=depth||0;
  if(v===null||v===undefined||v==='') return '';
  if(Array.isArray(v)){
    if(!v.length) return '<span class="muted">—</span>';
    if(typeof v[0]!=='object') return '<ul>'+v.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
    return v.slice(0,30).map(x=>'<div class="card">'+generic(x,depth+1)+'</div>').join('')+(v.length>30?'<p class="muted">…and '+(v.length-30)+' more</p>':'');
  }
  if(typeof v==='object'){
    return Object.entries(v).filter(([,x])=>x!==null&&x!==''&&x!==undefined).map(([k,x])=>{
      if(typeof x==='object') return depth<3?'<details><summary>'+esc(k)+'</summary>'+generic(x,depth+1)+'</details>':'';
      return '<div><strong>'+esc(k)+':</strong> '+esc(x)+'</div>';
    }).join('');
  }
  return esc(v);
}

/* ---------- Vehicle search (AutoTools) ---------- */
$('vehicleForm').onsubmit=async e=>{
  e.preventDefault(); const out=$('vehicleOut'); loading(out,'Searching AutoTools vehicle catalogue…');
  const p=new URLSearchParams({per_page:'20'});
  if($('vQ').value.trim())p.set('q',$('vQ').value.trim());
  if($('vMake').value.trim())p.set('make',$('vMake').value.trim());
  if($('vModel').value.trim())p.set('model',$('vModel').value.trim());
  if($('vYear').value.trim())p.set('year',$('vYear').value.trim());
  try{
    const d=await getJSON(AT+'/api/vehicles/search?'+p);
    const list=d.data||[];const vMakeVal=$('vMake').value.trim();
    if(!list.length){out.innerHTML='<div class="card">No vehicles found in AutoTools catalogue for that search. Try fewer filters (e.g. “bmw 320d”).</div>';return;}
    saveRecent($('vQ').value.trim()||vMakeVal);
    out.innerHTML='<p class="muted">Source: AutoTools · '+(d.meta?.total??list.length)+' result(s). Tap a vehicle for engine / oil / maintenance sections if on record.</p>'+
      list.map(v=>'<div class="card clickable" role="button" tabindex="0" data-vid="'+esc((v.api_url||'').split('/').pop()||v.id)+'"><h3>'+esc([v.year,v.make,v.model,v.trim].filter(Boolean).join(' '))+'</h3>'+
        [v.engine_code||v.engine,v.fuel_type,v.body_type,v.transmission,v.power_hp?v.power_hp+' hp':''].filter(Boolean).map(x=>'<span class="badge">'+esc(x)+'</span>').join('')+
        '</div>').join('');
    out.querySelectorAll('[data-vid]').forEach(c=>c.onclick=()=>vehicleDetail(c.dataset.vid,out));
  }catch(err){fail(out,err);}
};
async function vehicleDetail(id,out){
  loading(out,'Loading vehicle report + maintenance/parts/oil/tires from AutoTools…');
  const secs=['engine','oil','maintenance','parts','tires','specifications','performance'];
  try{
    const [det,...secRes]=await Promise.allSettled([getJSON(AT+'/api/vehicles/'+encodeURIComponent(id)),...secs.map(x=>getJSON(AT+'/api/vehicles/'+encodeURIComponent(id)+'/'+x))]);
    let html='<div class="card"><p class="muted">Source: AutoTools · sections not on record are omitted, never estimated. Maintenance intervals: check basis label — generic guidance is not OEM.</p>';
    if(det.status==='fulfilled'){const r=det.value.data||det.value;html+='<h3>'+esc(r.vehicle?.title||'Vehicle')+'</h3>'+generic(r.vehicle||r.identification||{});}
    secs.forEach((name,i)=>{
      const res=secRes[i];if(res.status!=='fulfilled')return;const d=res.value;
      if(d.available===false||!d.data)return;
      html+='<details '+(name==='maintenance'||name==='oil'?'open':'')+'><summary>'+esc(d.data.title||name)+'</summary>'+generic(d.data.items||d.data)+'</details>';
    });
    out.innerHTML=html+'</div>';
  }catch(err){fail(out,err);}
}

/* ---------- Recalls + complaints (NHTSA) ---------- */
async function recallsComplaints(make,model,year,out){
  loading(out,'Loading NHTSA recalls + complaints (US data, can be large)…');
  const q='make='+encodeURIComponent(make)+'&model='+encodeURIComponent(model)+'&modelYear='+encodeURIComponent(year);
  const [rec,com]=await Promise.allSettled([
    getJSON(NHTSA+'/recalls/recallsByVehicle?'+q),
    getJSON(NHTSA+'/complaints/complaintsByVehicle?'+q)
  ]);
  let html='<p class="muted">Source: NHTSA (US). Campaigns for this make/model/year — not proof this exact car is unrepaired. Confirm by VIN with the manufacturer / nhtsa.gov.</p>';
  if(rec.status==='fulfilled'){
    const list=rec.value.results||[];
    html+='<div class="card"><h3>🚨 Recalls: '+list.length+'</h3>'+(list.length?list.slice(0,20).map(r=>
      '<details><summary>'+esc(r.NHTSACampaignNumber)+' · '+esc(r.Component)+' · '+esc(r.ReportReceivedDate)+'</summary>'+
      '<p>'+esc(r.Summary)+'</p><p><strong>Risk:</strong> '+esc(r.Consequence)+'</p><p><strong>Remedy:</strong> '+esc(r.Remedy)+'</p></details>').join(''):'<p>None returned.</p>')+'</div>';
  }else html+='<div class="card err">Recalls failed: '+esc(rec.reason.message)+'</div>';
  if(com.status==='fulfilled'){
    const list=com.value.results||[];
    const byComp={};
    list.forEach(c=>String(c.components||'').split(',').forEach(x=>{x=x.trim();if(x)byComp[x]=(byComp[x]||0)+1;}));
    const top=Object.entries(byComp).sort((a,b)=>b[1]-a[1]).slice(0,10);
    html+='<div class="card"><h3>🗣️ Owner complaints: '+(com.value.count??list.length)+'</h3>'+
      (top.length?'<p><strong>Top components:</strong></p><table>'+top.map(([k,v])=>'<tr><td>'+esc(k)+'</td><td>'+v+'</td></tr>').join('')+'</table>':'')+
      list.slice(0,10).map(c=>'<details><summary>'+esc(c.dateComplaintFiled)+' · '+esc(c.components)+'</summary><p>'+esc(c.summary)+'</p></details>').join('')+'</div>';
  }else html+='<div class="card err">Complaints failed: '+esc(com.reason.message)+'</div>';
  try{html+=await safetyRatings(make,model,year);}catch(e){} out.innerHTML=html;
}
$('recallBtn').onclick=()=>{
  const make=$('vMake').value.trim(),model=$('vModel').value.trim(),year=$('vYear').value.trim(),out=$('vehicleOut');
  if(!make||!model||!year){out.innerHTML='<div class="card warn">Fill Make, Model and Year first (exact model spelling matters, e.g. Honda / Accord / 2003).</div>';return;}
  recallsComplaints(make,model,year,out).catch(e=>fail(out,e));
};

/* ---------- VIN (NHTSA vPIC) ---------- */
$('vinForm').onsubmit=async e=>{
  e.preventDefault(); const out=$('vinOut');
  const vin=$('vin').value.trim().toUpperCase();
  if(!/^[A-HJ-NPR-Z0-9*]{11,17}$/.test(vin)){out.innerHTML='<div class="card warn">Enter a valid VIN (17 characters, no I/O/Q). Partial VINs with * also work.</div>';return;}
  loading(out,'Decoding VIN with NHTSA vPIC…');
  try{
    const d=await getJSON(VPIC+'/DecodeVinValues/'+encodeURIComponent(vin)+'?format=json');
    const r=(d.Results||[])[0]||{};
    const keep=['Make','Model','ModelYear','Series','Trim','BodyClass','VehicleType','EngineModel','DisplacementL','EngineCylinders','EngineHP','FuelTypePrimary','TransmissionStyle','DriveType','PlantCity','PlantCountry','Manufacturer','ErrorCode','ErrorText'];
    const picked={}; keep.forEach(k=>{if(r[k])picked[k]=r[k];});
    out.innerHTML='<div class="card"><h3>'+esc([r.ModelYear,r.Make,r.Model,r.Trim].filter(Boolean).join(' ')||'VIN result')+'</h3>'+
      '<p class="muted">Source: NHTSA vPIC'+(r.ErrorCode&&r.ErrorCode!=='0'?' · ⚠️ partial decode (ErrorCode '+esc(r.ErrorCode)+')':'')+'</p>'+kvTable(picked)+
      (r.Make&&r.Model&&r.ModelYear?'<button class="primary" id="vinRecalls">Recalls + complaints for this vehicle</button>':'')+'</div>';
    const b=$('vinRecalls'); if(b)b.onclick=()=>recallsComplaints(r.Make,r.Model,r.ModelYear,out).catch(err=>fail(out,err));
  }catch(err){fail(out,err);}
};

/* ---------- DTC (AutoTools) ---------- */
$('dtcForm').onsubmit=async e=>{
  e.preventDefault(); const out=$('dtcOut'); const q=$('dtcQ').value.trim();
  if(!q)return; loading(out,'Searching AutoTools OBD codes…');
  try{
    const list=await getJSON(AT+'/api/obd/search?q='+encodeURIComponent(q));
    if(!Array.isArray(list)||!list.length){out.innerHTML='<div class="card">No DTC found. Try an exact code like P0300.</div>';return;}
    out.innerHTML='<p class="muted">Source: AutoTools · tap a code for causes, symptoms, checks and tools.</p>'+
      list.map(c=>'<div class="card clickable" role="button" tabindex="0" data-code="'+esc(c.code)+'"><h3>'+esc(c.code)+' — '+esc(c.meaning)+'</h3><span class="badge">'+esc(c.system||'')+'</span><p>'+esc(c.description||'')+'</p></div>').join('');
    out.querySelectorAll('[data-code]').forEach(c=>c.onclick=async()=>{
      loading(out,'Loading '+c.dataset.code+'…');
      try{const d=await getJSON(AT+'/api/obd/'+encodeURIComponent(c.dataset.code));
        out.innerHTML='<div class="card"><h3>'+esc(d.code)+' — '+esc(d.meaning)+'</h3><p class="muted">Source: AutoTools</p>'+generic(d)+'</div>';
      }catch(err){fail(out,err);}
    });
  }catch(err){fail(out,err);}
};

/* ---------- Torque (AutoTools) ---------- */
async function initTorque(){
  try{const d=await getJSON(AT+'/api/torque-specs');
    (d.brands||[]).forEach(b=>$('tBrand').insertAdjacentHTML('beforeend','<option>'+esc(b)+'</option>'));
    (d.components||[]).forEach(c=>$('tComp').insertAdjacentHTML('beforeend','<option>'+esc(c)+'</option>'));
  }catch(e){/* selects stay usable empty */}
}
$('torqueForm').onsubmit=async e=>{
  e.preventDefault(); const out=$('torqueOut'); loading(out,'Loading torque specs from AutoTools…');
  const p=new URLSearchParams();
  if($('tBrand').value)p.set('brand',$('tBrand').value);
  if($('tComp').value)p.set('component',$('tComp').value);
  try{const d=await getJSON(AT+'/api/torque-specs?'+p);
    const specs=d.specs||[];
    out.innerHTML='<p class="muted">Source: AutoTools · '+specs.length+' spec(s). ⚠️ Verify in the official manual.</p>'+
      (specs.length?specs.slice(0,60).map(s=>'<div class="card">'+generic(s)+'</div>').join(''):'<div class="card">No specs for that filter.</div>');
  }catch(err){fail(out,err);}
};

/* ---------- Oil (AutoTools) ---------- */
async function initOil(){
  try{const brands=await getJSON(AT+'/api/oil-brands');
    (brands||[]).forEach(b=>$('oBrand').insertAdjacentHTML('beforeend','<option>'+esc(b)+'</option>'));
  }catch(e){}
}
$('oilForm').onsubmit=async e=>{
  e.preventDefault(); const out=$('oilOut'); loading(out,'Loading oil specs from AutoTools…');
  const p=new URLSearchParams();
  if($('oBrand').value)p.set('brand',$('oBrand').value);
  if($('oModel').value.trim())p.set('model',$('oModel').value.trim());
  try{const list=await getJSON(AT+'/api/oil-specs?'+p);
    out.innerHTML='<p class="muted">Source: AutoTools · ⚠️ verify for the exact engine code.</p>'+
      (Array.isArray(list)&&list.length?list.slice(0,40).map(s=>'<div class="card"><h3>'+esc(s.brand)+' '+esc(s.model)+' · '+esc(s.engine||'')+'</h3>'+kvTable(s,['id','created_at','updated_at'])+'</div>').join(''):'<div class="card">No oil specs for that filter.</div>');
  }catch(err){fail(out,err);}
};


/* ---------- Recent searches ---------- */
function saveRecent(q){try{let r=JSON.parse(localStorage.getItem('mecano_recent')||'[]');r=[q,...r.filter(x=>x!==q)].slice(0,6);localStorage.setItem('mecano_recent',JSON.stringify(r));renderRecent();}catch(e){}}
function renderRecent(){try{const r=JSON.parse(localStorage.getItem('mecano_recent')||'[]');$('recent').innerHTML=r.length?'<span class="muted">Recent:</span> '+r.map(q=>'<button data-recent="'+esc(q)+'">'+esc(q)+'</button>').join(''):'';$('recent').querySelectorAll('[data-recent]').forEach(b=>b.onclick=()=>{$('vQ').value=b.dataset.recent;$('vehicleForm').requestSubmit();});}catch(e){}}
renderRecent();

/* ---------- Dutch plate RDW ---------- */
const RDW_LABELS={kenteken:'Plate',merk:'Make',handelsbenaming:'Model',voertuigsoort:'Type',inrichting:'Body',eerste_kleur:'Colour',vervaldatum_apk_dt:'APK expiry',wam_verzekerd:'Insured (WAM)',openstaande_terugroepactie_indicator:'Open recall',datum_eerste_toelating_dt:'First registration',aantal_cilinders:'Cylinders',cilinderinhoud:'Engine cc',massa_ledig_voertuig:'Empty mass kg',massa_rijklaar:'Ready mass kg',maximum_massa_trekken_ongeremd:'Tow unbraked kg',maximum_trekken_massa_geremd:'Tow braked kg',aantal_deuren:'Doors',aantal_zitplaatsen:'Seats',lengte:'Length cm',breedte:'Width cm',hoogte_voertuig:'Height cm',wielbasis:'Wheelbase cm',catalogusprijs:'Catalogue price €',tellerstandoordeel:'Odometer judgement',jaar_laatste_registratie_tellerstand:'Last odometer year',export_indicator:'Exported',taxi_indicator:'Taxi'};
$('plateForm').onsubmit=async e=>{
  e.preventDefault();const out=$('plateOut');const plate=$('plate').value.replace(/[^A-Za-z0-9]/g,'').toUpperCase();
  if(plate.length<4){out.innerHTML='<div class="card warn">Enter a Dutch plate, e.g. ZL-058-R</div>';return;}
  loading(out,'Checking RDW open data…');
  try{
    const list=await getJSON(RDW+'?kenteken='+encodeURIComponent(plate));
    if(!list.length){out.innerHTML='<div class="card">No RDW record for '+esc(plate)+'.</div>';return;}
    const r=list[0];const picked={};Object.entries(RDW_LABELS).forEach(([k,label])=>{if(r[k])picked[label]=String(r[k]).replace('T00:00:00.000','');});
    const apk=r.vervaldatum_apk_dt?new Date(r.vervaldatum_apk_dt):null;const days=apk?Math.round((apk-Date.now())/864e5):null;
    out.innerHTML='<div class="card"><h3 class="big">'+esc(r.merk||'')+' '+esc(r.handelsbenaming||'')+' · '+esc(r.kenteken)+'</h3>'+
    '<p class="muted">Source: RDW Open Data (NL)</p>'+
    (days!==null?'<span class="badge '+(days<0?'bad':days<60?'warnb':'good')+'">APK '+(days<0?'EXPIRED '+Math.abs(days)+'d ago':'in '+days+'d')+'</span>':'')+
    '<span class="badge '+(r.wam_verzekerd==='Ja'?'good':'bad')+'">Insurance: '+esc(r.wam_verzekerd||'?')+'</span>'+
    '<span class="badge '+(r.openstaande_terugroepactie_indicator==='Ja'?'bad':'good')+'">Open recall: '+esc(r.openstaande_terugroepactie_indicator||'?')+'</span>'+
    kvTable(picked)+'</div>';
  }catch(err){fail(out,err);}
};

/* ---------- Safety ratings (NHTSA) ---------- */
async function safetyRatings(make,model,year){
  const list=await getJSON(NHTSA+'/SafetyRatings/modelyear/'+encodeURIComponent(year)+'/make/'+encodeURIComponent(make)+'/model/'+encodeURIComponent(model));
  const results=list.Results||[];if(!results.length)return '<div class="card"><h3>⭐ Safety: no NHTSA rating found</h3></div>';
  let html='<div class="card"><h3>⭐ NHTSA safety ratings</h3>';
  for(const v of results.slice(0,3)){
    try{const d=await getJSON(NHTSA+'/SafetyRatings/VehicleId/'+v.VehicleId);const r=(d.Results||[])[0]||{};
      html+='<p><strong>'+esc(v.VehicleDescription)+'</strong><br>Overall: '+esc(r.OverallRating||'—')+' · Front: '+esc(r.OverallFrontCrashRating||'—')+' · Side: '+esc(r.OverallSideCrashRating||'—')+' · Rollover: '+esc(r.RolloverRating||'—')+'</p>';
    }catch(e){html+='<p>'+esc(v.VehicleDescription)+' — rating load failed</p>';}
  }
  return html+'</div>';
}

/* ---------- Learn / encyclopedia ---------- */
const LEARN=['alternator','starter-motor','battery','timing-belt','turbocharger','egr-valve','dpf','catalytic-converter','oxygen-sensor','maf-sensor','fuel-pump','water-pump','thermostat','clutch','brake-caliper','wheel-speed-sensor'];
$('learnChips').innerHTML=LEARN.map(x=>'<button data-learn="'+x+'">'+x.replace(/-/g,' ')+'</button>').join('');
$('learnChips').querySelectorAll('[data-learn]').forEach(b=>b.onclick=async()=>{
  const out=$('learnOut');loading(out,'Loading '+b.dataset.learn+'…');
  try{const d=await getJSON(AT+'/api/encyclopedia/'+b.dataset.learn);
    out.innerHTML='<div class="card"><h3>'+esc(d.title||b.dataset.learn)+'</h3><p class="muted">Source: AutoTools encyclopedia · '+esc(d.category||'')+'</p><p>'+esc(d.excerpt||'')+'</p>'+generic(d)+'</div>';
  }catch(err){fail(out,err);}
});
const DTC_COMMON=['P0300','P0420','P0171','P0401','P2002','P0299','P0011','P0700'];
$('dtcChips').innerHTML=DTC_COMMON.map(c=>'<button data-dtcchip="'+c+'">'+c+'</button>').join('');
$('dtcChips').querySelectorAll('[data-dtcchip]').forEach(b=>b.onclick=()=>{$('dtcQ').value=b.dataset.dtcchip;$('dtcForm').requestSubmit();});

initTorque(); initOil();


/* ---------- v3: EU, fuse/wiring, labour, EPA fuel, Darija UI ---------- */
const RDW_FUEL='https://opendata.rdw.nl/resource/8ys7-d773.json';
const RDW_AXLES='https://opendata.rdw.nl/resource/3huj-srit.json';
const RDW_BODY='https://opendata.rdw.nl/resource/vezc-m2t6.json';
const RDW_APK='https://opendata.rdw.nl/resource/sgfe-77wx.json';
const EPA='https://www.fueleconomy.gov/ws/rest';

/* EU popular models -> vehicle search */
const EU_MODELS=['Volkswagen Golf','Volkswagen Polo','Renault Clio','Renault Megane','Peugeot 208','Peugeot 308','Citroen C3','Ford Fiesta','Ford Focus','Opel Corsa','Opel Astra','Skoda Octavia','Skoda Fabia','Seat Leon','Seat Ibiza','Fiat Panda','Fiat 500','Toyota Yaris','Hyundai i30','Kia Ceed','Dacia Duster','Dacia Sandero','BMW 320d','Mercedes A-Class','Audi A3'];
$('euChips').innerHTML=EU_MODELS.map(m=>'<button data-eu="'+esc(m)+'">'+esc(m)+'</button>').join('');
$('euChips').querySelectorAll('[data-eu]').forEach(b=>b.onclick=()=>{
  $('vQ').value=b.dataset.eu;
  document.querySelector('[data-tab="vehicle"]').click();
  $('vehicleForm').requestSubmit();
});

/* Fuse colours (standard blade) */
const FUSES=[[2,'Grey'],[3,'Violet'],[4,'Pink'],[5,'Tan'],[7.5,'Brown'],[10,'Red'],[15,'Blue'],[20,'Yellow'],[25,'Clear/White'],[30,'Green'],[40,'Orange'],[50,'Red (maxi)'],[60,'Blue (maxi)'],[80,'Clear (maxi)'],[100,'Violet (maxi)']];
$('fuseTable').innerHTML='<table>'+FUSES.map(([a,c])=>'<tr><th>'+a+'A</th><td>'+esc(c)+'</td></tr>').join('')+'</table>';
function nextFuse(amps){const std=FUSES.map(f=>f[0]);return std.find(s=>s>=amps)||null;}
$('fuseCalc').onsubmit=e=>{e.preventDefault();
  const w=parseFloat($('fcW').value),v=parseFloat($('fcV').value)||12,out=$('fuseCalcOut');
  if(!w||w<=0){out.innerHTML='<div class="card warn">Enter load in watts.</div>';return;}
  const amps=w/v,rec=nextFuse(amps*1.25);
  out.innerHTML='<div class="card">Load current: <strong>'+amps.toFixed(1)+' A</strong> · with 25% margin: '+(amps*1.25).toFixed(1)+' A<br>Recommended standard fuse: <strong>'+(rec?rec+'A':'over 100A — split the circuit / specialist')+'</strong><br><span class="muted">Wire must be rated above the fuse. Generic guidance only.</span></div>';
};
$('dropCalc').onsubmit=e=>{e.preventDefault();
  const a=parseFloat($('dcA').value),l=parseFloat($('dcL').value),s=parseFloat($('dcS').value),out=$('dropOut');
  if(!a||!l||!s){out.innerHTML='<div class="card warn">Fill amps, length and wire size.</div>';return;}
  const drop=2*l*a*0.0175/s; /* copper rho, go+return */
  out.innerHTML='<div class="card">Voltage drop: <strong>'+drop.toFixed(2)+' V</strong> ('+(drop/12*100).toFixed(1)+'% of 12V)<br><span class="muted">Aim &lt;0.5V total on power feeds, &lt;0.2V on grounds/sensors. If higher, use thicker wire or clean grounds.</span></div>';
};

/* Labour estimator (generic ranges, hours) */
const JOBS=[
 ['Diagnostic / fault finding',0.5,1.5],['Oil + filter service',0.5,1],['Full service (oil, filters, plugs check)',1,2.5],
 ['Front brake pads',0.7,1.5],['Front discs + pads',1,2],['Rear pads (electric handbrake)',1,2],
 ['Battery replace + coding',0.3,0.8],['Alternator',1,3],['Starter motor',1,3],
 ['Clutch kit (gearbox out)',4,8],['Timing belt kit + water pump',3,6],['Timing chain (engine dependent)',6,14],
 ['Water pump',1.5,4],['Thermostat',1,3],['Radiator',1.5,4],
 ['Suspension arm / wishbone (one side)',0.8,2],['Shock absorber (one side)',0.8,2],['Wheel bearing (one side)',1,2.5],
 ['CV joint / driveshaft (one side)',1,2.5],['Exhaust section',0.8,2],['DPF clean / replace',2,5],
 ['EGR valve',1,3.5],['Turbocharger',3,8],['Injector (one, diesel)',1,3],['Glow plugs (set, if none seized)',1,3],
 ['AC regas + leak check',0.7,1.5],['AC compressor',2,5],['Fuel pump (in tank)',1.5,4],['Head gasket',8,20]
];
$('labJob').innerHTML=JOBS.map((j,i)=>'<option value="'+i+'">'+esc(j[0])+' ('+j[1]+'–'+j[2]+'h)</option>').join('');
function labourEstimate(jobIdx,diff,rate,parts,vat,qty){
  const j=JOBS[jobIdx];const hMin=j[1]*diff*qty,hMax=j[2]*diff*qty;
  const exMin=hMin*rate+parts,exMax=hMax*rate+parts;
  return {job:j[0],hMin,hMax,exMin,exMax,incMin:exMin*(1+vat/100),incMax:exMax*(1+vat/100)};
}
$('labourForm').onsubmit=e=>{e.preventDefault();
  const r=labourEstimate(+$('labJob').value,parseFloat($('labDiff').value),parseFloat($('labRate').value)||0,parseFloat($('labParts').value)||0,parseFloat($('labVat').value)||0,Math.max(1,parseInt($('labQty').value)||1));
  const eur=n=>'€'+n.toFixed(2);
  $('labourOut').innerHTML='<div class="card"><h3>'+esc(r.job)+'</h3>'+
  '<p>Time: <strong>'+r.hMin.toFixed(1)+'–'+r.hMax.toFixed(1)+' h</strong> (generic range × difficulty)</p>'+
  '<p>Labour + parts ex-VAT: <strong>'+eur(r.exMin)+' – '+eur(r.exMax)+'</strong><br>incl. VAT: <strong>'+eur(r.incMin)+' – '+eur(r.incMax)+'</strong></p>'+
  '<p class="muted">Generic estimate only — not OEM labour time. Confirm on the exact car; seized bolts/rust can double it.</p>'+
  '<button type="button" id="labCopy">📋 Copy quote text</button></div>';
  $('labCopy').onclick=()=>{const t=r.job+': '+r.hMin.toFixed(1)+'-'+r.hMax.toFixed(1)+'h, total incl VAT '+eur(r.incMin)+'-'+eur(r.incMax)+' (generic estimate, final price after inspection)';
    if(navigator.clipboard)navigator.clipboard.writeText(t);$('labCopy').textContent='✅ Copied';};
};

/* EPA FuelEconomy cascading menus */
async function epaMenu(path){const d=await getJSON(EPA+path);const items=d.menuItem||[];return Array.isArray(items)?items:[items];}
function fillSelect(el,items,placeholder){el.innerHTML='<option value="">'+esc(placeholder)+'</option>'+items.map(i=>'<option value="'+esc(i.value)+'">'+esc(i.text)+'</option>').join('');}
async function initFuel(){
  try{fillSelect($('fYear'),await epaMenu('/vehicle/menu/year'),'Select year');}
  catch(e){$('fuelOut').innerHTML='<div class="card err">EPA fuel service unavailable right now ('+esc(e.message)+'). Try again later — no data invented.</div>';}
}
$('fYear').onchange=async()=>{if(!$('fYear').value)return;try{fillSelect($('fMake'),await epaMenu('/vehicle/menu/make?year='+$('fYear').value),'Select make');}catch(e){fail($('fuelOut'),e);}};
$('fMake').onchange=async()=>{if(!$('fMake').value)return;try{fillSelect($('fModel'),await epaMenu('/vehicle/menu/model?year='+$('fYear').value+'&make='+encodeURIComponent($('fMake').value)),'Select model');}catch(e){fail($('fuelOut'),e);}};
$('fModel').onchange=async()=>{if(!$('fModel').value)return;try{fillSelect($('fOpt'),await epaMenu('/vehicle/menu/options?year='+$('fYear').value+'&make='+encodeURIComponent($('fMake').value)+'&model='+encodeURIComponent($('fModel').value)),'Select version');}catch(e){fail($('fuelOut'),e);}};
const mpgToL100=mpg=>mpg>0?(235.214583/mpg):null;
$('fuelForm').onsubmit=async e=>{e.preventDefault();const out=$('fuelOut');
  if(!$('fOpt').value){out.innerHTML='<div class="card warn">Select year → make → model → version first.</div>';return;}
  loading(out,'Loading EPA fuel data…');
  try{const v=await getJSON(EPA+'/vehicle/'+encodeURIComponent($('fOpt').value));
    const row=(label,mpg)=>mpg?'<tr><th>'+label+'</th><td>'+esc(mpg)+' mpg · '+mpgToL100(parseFloat(mpg)).toFixed(1)+' L/100km</td></tr>':'';
    out.innerHTML='<div class="card"><h3>'+esc([v.year,v.make,v.model].filter(Boolean).join(' '))+'</h3><p class="muted">Source: EPA fueleconomy.gov · '+esc(v.trany||'')+' · '+esc(v.drive||'')+' · '+esc(v.fuelType||v.fuelType1||'')+'</p><table>'+
    row('City',v.city08)+row('Highway',v.highway08)+row('Combined',v.comb08)+
    (v.co2TailpipeGpm?'<tr><th>CO2</th><td>'+esc(v.co2TailpipeGpm)+' g/mile</td></tr>':'')+
    (v.fuelCost08?'<tr><th>Annual fuel cost (US)</th><td>$'+esc(v.fuelCost08)+'</td></tr>':'')+
    (v.range?'<tr><th>Range</th><td>'+esc(v.range)+' mi</td></tr>':'')+'</table></div>';
  }catch(err){fail(out,err);}
};
initFuel();

/* RDW extra datasets appended to plate result */
const _plateSubmit=$('plateForm').onsubmit;
$('plateForm').onsubmit=async e=>{
  await _plateSubmit(e);
  const plate=$('plate').value.replace(/[^A-Za-z0-9]/g,'').toUpperCase();const out=$('plateOut');
  if(plate.length<4||!out.querySelector('.card'))return;
  const sets=[['Fuel / CO2 / power (RDW)',RDW_FUEL],['Axles (RDW)',RDW_AXLES],['Body (RDW)',RDW_BODY],['APK reports (RDW)',RDW_APK]];
  const res=await Promise.allSettled(sets.map(([,u])=>getJSON(u+'?kenteken='+encodeURIComponent(plate))));
  let html='';
  res.forEach((r,i)=>{if(r.status!=='fulfilled'||!Array.isArray(r.value)||!r.value.length)return;
    html+='<details><summary>'+esc(sets[i][0])+' · '+r.value.length+' row(s)</summary>'+r.value.slice(0,5).map(row=>kvTable(row,['kenteken'])).join('<hr>')+'</details>';});
  if(html)out.insertAdjacentHTML('beforeend','<div class="card"><h3>🇳🇱 RDW extra data</h3>'+html+'</div>');
};

/* ---------- Darija / Arabic UI ---------- */
const I18N_AR={
 euTitle:'السيارات والبيانات الأوروبية',euSource:'موديلات أوروبية من AutoTools · سجل RDW الهولندي فيه الوقود/CO2 والمحاور وتقارير APK · استدعاءات EU Safety Gate. ما كايناش بيانات OEM للأسلاك/الوقت — مرخصة.',
 euPopular:'موديلات أوروبية مشهورة — ضغط باش تقلب',euGate:'تنبيهات رسمية أوروبية للمنتجات الخطيرة ومنها السيارات. ما كايناش API عمومية موثقة، قلب في الموقع الرسمي — وأكد أي استدعاء بـVIN عند الوكيل.',
 euVinTitle:'VIN الأوروبي — شنو كتقول الحروف الأولى',euVin:'الحروف 1–3 = البلد والمصنع، مثلا WVW/WAU/WBA ألمانيا، VF1/VF3 فرنسا، ZFA إيطاليا، VS6/VSS إسبانيا، TMB التشيك، SAL بريطانيا. فك VIN الأوروبي كامل خاصو المصنع.',
 fuseTitle:'الفيوزات والريلاي والأسلاك — دليل عام',fuseSource:'معلومات عامة للورشة، ماشي مخطط أسلاك ديال موديل معين. شوف ديما غطاء علبة الفيوزات. ⚠️ Airbag والكابلات البرتقالية HV: ما تقيسش — خاص مختص.',
 fuseColours:'ألوان الفيوزات (ستاندار)',fuseRule:'القاعدة: بدّل بنفس الأمبير. فيوز أكبر يقدر يدوب السلك قبل ما يتحرق. إلا تحرق عاود، قلب على الكور سيركوي.',
 relayTitle:'أطراف الريلاي (4/5 بينات)',r85:'الملف − (ماس / تحكم ECU)',r86:'الملف + (مفتاح / كونتاكت)',r30:'دخول الكهرباء (باتري، بفيوز)',r87:'خروج للحمل (الريلاي خدام)',r87a:'خروج في الراحة (الريلاي طافي)',
 dinTitle:'أرقام DIN 72552 (عام)',fuseCalcTitle:'حساب حجم الفيوز',loadW:'الحمل (واط)',volts:'فولت',calc:'حسب',
 dropTitle:'حساب هبوط الفولت (سلك نحاس)',amps:'أمبير',lengthM:'طول السلك في اتجاه واحد (م)',wireMm:'السلك (مم²)',
 parasiticTitle:'اختبار تسرب الباتري (عام)',p1:'شارجي الباتري، سكر السيارة، تسنى 30–60 دقيقة حتى ينعسو الموديلات.',
 p2:'الملتيمتر على 10A DC في السلسلة مع الكابل السالب. العادي: تقريبا أقل من 50mA.',p3:'إلا كان عالي، حيد الفيوزات وحدة بوحدة وشوف الهبوط — ديك الدائرة هي المشبوهة.',p4:'ما تديماريش المحرك والملتيمتر في السلسلة.',
 labourTitle:'تقدير وقت الخدمة (عام)',labourSource:'تقديرات عامة من تجربة الورشات — ماشي أوقات OEM/Autodata. الوقت الحقيقي كيتبدل حسب الموديل والمحرك والصدا والوصول. عطي للزبون مجال، ماشي وعد.',
 job:'الخدمة',difficulty:'الصعوبة',rate:'ثمن الساعة €',parts:'البياسات €',vat:'TVA %',qty:'العدد',estimate:'قدّر',
 fuelTitle:'استهلاك الوقود — EPA (أمريكا)',fuelSource:'المصدر: fueleconomy.gov (EPA/DOE، مجاني). موديلات أمريكية؛ MPG محولة لـL/100km. أرقام WLTP الأوروبية مختلفة.',
 year:'السنة',make:'الماركة',model:'الموديل',version:'النسخة / المحرك',getFuel:'جيب بيانات الوقود'
};
const NAV_AR={catalog:'🌍 جميع السيارات',diagrams:'🧩 مخططات/فيوز',electric:'⚡ كهرباء/EV',mechanic:'📐 بيانات الميكانيك',home:'🏠 الرئيسية',diag:'🩺 تشخيص',service:'🧴 صيانة',repair:'🔧 إصلاح',vehicle:'🚗 سيارة',plate:'🇳🇱 بلاكة NL',vin:'🔢 VIN',dtc:'⚠️ أكواد DTC',torque:'🔩 العزم',oil:'🛢️ الزيت',learn:'📚 البياسات',eu:'🇪🇺 أوروبا',fuse:'⚡ فيوز/أسلاك',labour:'⏱️ الوقت',fuel:'⛽ الوقود',garage:'🧰 الورشة',pids:'📟 بيانات حية PIDs',sources2:'🆕 مصادر 2',dtcoffline:'📴 أكواد بلا إنترنت',fitment:'💡 لمبات/بطارية',nearby:'📍 قريب مني',diag14:'🩺 تشخيص v14',sources3:'🆕 APK ومصادر',dossier15:'🗂️ ملف السيارة والصيانة',pwa16:'📱 التطبيق بلا إنترنت',inspect17:'🔍 فحص السيارة APK',wave17:'📈 الأوسيلوسكوب',ac18:'❄️ الكليما',adas18:'🎯 كاليبراسيون ADAS',keys19:'🔑 المفاتيح والترميز',tyres19:'🛞 العجلات وTPMS',brakes20:'🛑 الفرامل وABS',engine20:'⚙️ ميكانيك المحرك',trans21:'🔩 علبة السرعة واللومبرياج',susp21:'🌀 التعليق والتوجيه',exhaust22:'💨 العادم والتلوث',inject22:'⛽ الوقود والحقن',cool23:'🌡️ التبريد والتسخين',start23:'🔋 التشغيل والشحن',lights24:'💡 الضو والرؤية',oils24:'🛢️ الزيوت والسوائل',body25:'🚪 الكاروسري والبيبان والزجاج',comfort25:'🪟 الراحة وكهرباء الكاروسري',can26:'🔌 شبكة CAN/LIN',safety26:'🛡️ السلامة والوسائد الهوائية',tow27:'🚚 الجر والمقطورة والحمولة',tools27:'🧰 الأدوات والقياس',buy28:'🔍 شراء سيارة مستعملة',parts28:'🧩 تعريف البياسات والطلب'};
const NAV_EN={};document.querySelectorAll('#tabs button').forEach(b=>NAV_EN[b.dataset.tab]=b.textContent);
const I18N_EN={};document.querySelectorAll('[data-i18n]').forEach(el=>I18N_EN[el.dataset.i18n]=el.innerHTML);
function setLang(lang){
  const ar=lang==='ar';
  document.documentElement.lang=ar?'ar':'en';document.documentElement.dir=ar?'rtl':'ltr';
  document.querySelectorAll('[data-i18n]').forEach(el=>{const k=el.dataset.i18n;el.innerHTML=ar?(I18N_AR[k]||I18N_EN[k]):I18N_EN[k];});
  document.querySelectorAll('#tabs button').forEach(b=>b.textContent=ar?(NAV_AR[b.dataset.tab]||NAV_EN[b.dataset.tab]):NAV_EN[b.dataset.tab]);
  document.querySelectorAll('[data-lang]').forEach(b=>{b.classList.toggle('active',b.dataset.lang===lang);b.setAttribute('aria-pressed',b.dataset.lang===lang?'true':'false');});
  try{localStorage.setItem('mecano_lang',lang);}catch(e){}
}
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>setLang(b.dataset.lang));
try{setLang(localStorage.getItem('mecano_lang')||'en');}catch(e){setLang('en');}
