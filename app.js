'use strict';
const AT='https://autotools.brightcoding.dev';
const VPIC='https://vpic.nhtsa.dot.gov/api/vehicles';
const NHTSA='https://api.nhtsa.gov';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('#tabs button').forEach(x=>x.classList.toggle('active',x===b));
  document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x.id==='tab-'+b.dataset.tab));
  window.scrollTo({top:0});
});

async function getJSON(url){
  const r=await fetch(url,{headers:{Accept:'application/json'}});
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
    const list=d.data||[];
    if(!list.length){out.innerHTML='<div class="card">No vehicles found in AutoTools catalogue for that search. Try fewer filters (e.g. “bmw 320d”).</div>';return;}
    out.innerHTML='<p class="muted">Source: AutoTools · '+(d.meta?.total??list.length)+' result(s). Tap a vehicle for engine / oil / maintenance sections if on record.</p>'+
      list.map(v=>'<div class="card clickable" data-vid="'+esc(v.id)+'"><h3>'+esc([v.year,v.make,v.model,v.trim].filter(Boolean).join(' '))+'</h3>'+
        [v.engine_code||v.engine,v.fuel_type,v.body_type,v.transmission,v.power_hp?v.power_hp+' hp':''].filter(Boolean).map(x=>'<span class="badge">'+esc(x)+'</span>').join('')+
        '</div>').join('');
    out.querySelectorAll('[data-vid]').forEach(c=>c.onclick=()=>vehicleDetail(c.dataset.vid,out));
  }catch(err){fail(out,err);}
};
async function vehicleDetail(id,out){
  loading(out,'Loading vehicle report from AutoTools…');
  try{
    const d=await getJSON(AT+'/api/vehicles/'+encodeURIComponent(id));
    const r=d.data||d;
    out.innerHTML='<div class="card"><h3>'+esc(r.vehicle?.title||'Vehicle')+'</h3><p class="muted">Source: AutoTools · sections with nothing on record are omitted, never estimated.</p>'+generic(r)+'</div>';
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
  out.innerHTML=html;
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
      list.map(c=>'<div class="card clickable" data-code="'+esc(c.code)+'"><h3>'+esc(c.code)+' — '+esc(c.meaning)+'</h3><span class="badge">'+esc(c.system||'')+'</span><p>'+esc(c.description||'')+'</p></div>').join('');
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

initTorque(); initOil();
