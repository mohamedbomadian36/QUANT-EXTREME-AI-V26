'use strict';
/* MecanoData All-Cars catalog — free live sources only, no keys.
   RDW (NL register, EU fleet) + NHTSA vPIC (US) + AutoTools (small detailed
   catalogue) + CarsMultiverse recalls + EPA fuel (US, when up).
   Catalog presence is NOT workshop/OEM data. */
(function(){
const AT='https://autotools.brightcoding.dev';
const VPIC='https://vpic.nhtsa.dot.gov/api/vehicles';
const RDW='https://opendata.rdw.nl/resource/m9d7-ebf2.json';
const EPA='https://www.fueleconomy.gov/ws/rest';
const CM='https://carsmultiverse.com/api/v1/vehicle';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim();
const ALIASES={VW:'VOLKSWAGEN','MERCEDES':'MERCEDES BENZ','MERCEDES BENZ':'MERCEDES BENZ','CITROEN':'CITROEN','SKODA':'SKODA','SEAT':'SEAT','CUPRA':'CUPRA','DS':'DS','ALFA':'ALFA ROMEO','LANDROVER':'LAND ROVER','RANGE ROVER':'LAND ROVER','MINI':'MINI','BMW':'BMW','MG':'MG','BYD':'BYD','TESLA':'TESLA'};
const canonMake=s=>{const n=norm(s);return ALIASES[n]||n;};
const title=s=>String(s||'').toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase()).replace(/\b(Bmw|Vw|Mg|Ds|Byd|Seat|Fiat|Opel|Audi|Kia|Mini)\b/g,m=>m.toUpperCase()==='SEAT'?'SEAT':m);
const soqlEsc=s=>String(s).replace(/'/g,"''");
function rdwWhere(extra){return "voertuigsoort='Personenauto'"+(extra?' AND '+extra:'');}
function rdwUrl(select,where,group,order,limit){
  const p=new URLSearchParams();p.set('$select',select);p.set('$where',where);
  if(group)p.set('$group',group);if(order)p.set('$order',order);p.set('$limit',String(limit||500));
  return RDW+'?'+p.toString();
}
async function getJSON(url){
  const ctl=(typeof AbortController!=='undefined')?new AbortController():null;
  const timer=ctl?setTimeout(()=>ctl.abort(),15000):null;
  try{const r=await fetch(url,{headers:{Accept:'application/json'},signal:ctl?ctl.signal:undefined});
    if(!r.ok)throw new Error('HTTP '+r.status+' '+new URL(url).hostname);
    return await r.json();
  }catch(e){throw new Error(e&&e.name==='AbortError'?'Timed out (15s) — check connection':(e.message||e));}
  finally{if(timer)clearTimeout(timer);}
}
function cacheGet(key,ttlMs){
  try{const raw=localStorage.getItem('mecano_cat_'+key);if(!raw)return null;
    const o=JSON.parse(raw);if(Date.now()-o.t>ttlMs)return null;return o.v;}catch(e){return null;}
}
function cacheSet(key,v){try{localStorage.setItem('mecano_cat_'+key,JSON.stringify({t:Date.now(),v}));}catch(e){}}
async function cached(key,ttlMs,fn){
  const hit=cacheGet(key,ttlMs);if(hit)return hit;
  const v=await fn();cacheSet(key,v);return v;
}
/* ---- source fetchers (each returns plain arrays, throws on failure) ---- */
async function rdwTotals(){
  const rows=await getJSON(rdwUrl('count(distinct handelsbenaming) as models,count(distinct merk) as makes,count(*) as cars',rdwWhere(),null,null,1));
  const r=rows[0]||{};return {makes:+r.makes||0,models:+r.models||0,cars:+r.cars||0};
}
async function rdwMakes(){
  return cached('rdw_makes',7*864e5,async()=>{
    const rows=await getJSON(rdwUrl('merk,count(*) as n',rdwWhere(),'merk','n DESC',5000));
    return rows.filter(r=>r.merk).map(r=>({name:title(r.merk),key:canonMake(r.merk),rdwName:r.merk,count:+r.n||0,source:'RDW'}));
  });
}
async function rdwModels(rdwName){
  return cached('rdw_models_'+norm(rdwName),864e5,async()=>{
    const rows=await getJSON(rdwUrl('handelsbenaming,count(*) as n,min(datum_eerste_toelating) as first,max(datum_eerste_toelating) as last',
      rdwWhere("merk='"+soqlEsc(rdwName)+"'"),'handelsbenaming','n DESC',1000));
    return rows.filter(r=>r.handelsbenaming).map(r=>({name:title(r.handelsbenaming),key:norm(r.handelsbenaming),count:+r.n||0,
      firstYear:String(r.first||'').slice(0,4),lastYear:String(r.last||'').slice(0,4),source:'RDW'}));
  });
}
async function rdwSearchModels(q){
  const term=soqlEsc(norm(q).replace(/ /g,'%'));
  const rows=await getJSON(rdwUrl('merk,handelsbenaming,count(*) as n,min(datum_eerste_toelating) as first,max(datum_eerste_toelating) as last',
    rdwWhere("upper(handelsbenaming) like '%"+term+"%'"),'merk,handelsbenaming','n DESC',60));
  return rows.map(r=>({make:title(r.merk),name:title(r.handelsbenaming),count:+r.n||0,
    firstYear:String(r.first||'').slice(0,4),lastYear:String(r.last||'').slice(0,4),source:'RDW'}));
}
async function vpicMakes(){
  return cached('vpic_makes',7*864e5,async()=>{
    const d=await getJSON(VPIC+'/GetMakesForVehicleType/car?format=json');
    return (d.Results||[]).map(r=>({name:title(r.MakeName),key:canonMake(r.MakeName),id:r.MakeId,source:'vPIC US'}));
  });
}
async function vpicModels(make,year){
  const url=year?VPIC+'/GetModelsForMakeYear/make/'+encodeURIComponent(make)+'/modelyear/'+encodeURIComponent(year)+'?format=json'
                :VPIC+'/GetModelsForMake/'+encodeURIComponent(make)+'?format=json';
  const d=await getJSON(url);
  /* name endpoints partial-match (Seat->Seattle): keep exact make only */
  return (d.Results||[]).filter(r=>canonMake(r.Make_Name)===canonMake(make))
    .map(r=>({name:r.Model_Name,key:norm(r.Model_Name),source:'vPIC US'}));
}
async function atMakes(){
  return cached('at_makes',7*864e5,async()=>{
    const d=await getJSON(AT+'/api/vehicles/options?step=makes');
    return (d.data||[]).map(r=>({name:r.label,key:canonMake(r.label),count:r.count||0,source:'AutoTools'}));
  });
}
async function atModels(make){
  const d=await getJSON(AT+'/api/vehicles/options?step=models&make='+encodeURIComponent(make));
  return (d.data||[]).map(r=>({name:r.label,key:norm(r.label),count:r.count||0,source:'AutoTools'}));
}
async function atSearch(q){
  const d=await getJSON(AT+'/api/vehicles/search?per_page=20&q='+encodeURIComponent(q));
  return {total:d.meta?.total??(d.data||[]).length,rows:(d.data||[]).map(v=>({make:v.make,name:v.model,year:v.year,trim:v.trim,engine:v.engine_code||v.engine,id:(v.api_url||'').split('/').pop()||v.id,source:'AutoTools detail'}))};
}
async function cmRecalls(make,model,year){
  const q=new URLSearchParams({make,model,year:String(year||'')});
  const d=await getJSON(CM+'?'+q);
  return {count:d.unitedStates?.count??0,campaigns:d.unitedStates?.campaigns||[],
    other:(d.otherRegisters||[]).filter(x=>x&&/^https?:\/\//.test(x.url||'')).map(x=>({title:x.title,url:x.url})),
    pages:(d.pages||[]).filter(x=>x&&/^https?:\/\//.test(x.url||'')).map(x=>({title:x.title,url:x.url})),source:d.source||'CarsMultiverse',license:d.license||''};
}
async function cmNlModels(){
  return cached('cm_nl_models',7*864e5,async()=>{
    const d=await getJSON('https://carsmultiverse.com/api/v1/nl-models');
    return Object.entries(d||{}).map(([slug,v])=>({slug,name:(v&&v[0])||slug,key:canonMake((v&&v[0])||slug),
      models:((v&&v[1])||[]).map(m=>({name:m[1],key:norm(m[1]),source:'CarsMultiverse NL'}))}));
  });
}
async function epaMakes(year){
  const d=await getJSON(EPA+'/vehicle/menu/make?year='+encodeURIComponent(year));
  const items=d.menuItem||[];return (Array.isArray(items)?items:[items]).map(i=>({name:i.text,key:canonMake(i.text),source:'EPA US'}));
}
/* ---- merging (pure, tested) ---- */
function mergeMakes(lists){
  const map=new Map();
  lists.flat().forEach(m=>{
    if(!m||!m.key)return;
    const cur=map.get(m.key)||{name:m.name,key:m.key,sources:[],count:0,rdwName:null};
    if(!cur.sources.includes(m.source))cur.sources.push(m.source);
    if(m.source==='RDW'){if((m.count||0)>=(cur._rdwBest||0)){cur._rdwBest=m.count||0;cur.rdwName=m.rdwName;cur.name=m.name;}cur.count+=(m.count||0);}
    map.set(m.key,cur);
  });
  return [...map.values()].map(({_rdwBest,...m})=>m).sort((a,b)=>(b.count-a.count)||a.name.localeCompare(b.name));
}
function mergeModels(lists){
  const map=new Map();
  lists.flat().forEach(m=>{
    if(!m||!m.key)return;
    const cur=map.get(m.key)||{name:m.name,key:m.key,sources:[],count:0,firstYear:'',lastYear:''};
    if(!cur.sources.includes(m.source))cur.sources.push(m.source);
    if(m.source==='RDW'){if((m.count||0)>=(cur._rdwBest||0)){cur._rdwBest=m.count||0;cur.name=m.name;}cur.count+=(m.count||0);if(m.firstYear&&(!cur.firstYear||m.firstYear<cur.firstYear))cur.firstYear=m.firstYear;if(m.lastYear&&m.lastYear>cur.lastYear)cur.lastYear=m.lastYear;}
    map.set(m.key,cur);
  });
  return [...map.values()].map(({_rdwBest,...m})=>m).sort((a,b)=>(b.count-a.count)||a.name.localeCompare(b.name));
}
const badges=sources=>sources.map(s=>'<span class="badge '+(s==='RDW'?'good':s.includes('US')?'warnb':'')+'">'+esc(s)+'</span>').join('');
const fmt=n=>Number(n||0).toLocaleString('en-GB');

/* ---- UI ---- */
function renderCatalog(el){
  if(!el)return;
  el.innerHTML=
  '<p class="source">All cars as far as <strong>free</strong> data allows — merged live: 🇳🇱 RDW register (EU fleet in NL) · 🇺🇸 NHTSA vPIC (US) · AutoTools detailed catalogue (small) · CarsMultiverse recalls · EPA fuel (US). '+
  'A model being listed here does <strong>not</strong> mean OEM workshop data exists for it — wiring/labour/procedures stay licensed. No source = no invention.</p>'+
  '<div id="catCoverage" class="card">⏳ Loading live coverage counts…</div>'+
  '<form id="catSearchForm"><label>🔎 Search any model (EU + US)<input id="catQ" placeholder="Golf · Clio · Octavia · Duster · Corolla · F-150" autocomplete="off" enterkeyhint="search"></label>'+
  '<button class="primary">Search all sources</button></form><div id="catSearchOut" class="out" aria-live="polite"></div>'+
  '<h3>🏭 Browse all makes</h3><label>Filter makes<input id="catMakeFilter" placeholder="type to filter — dacia, skoda, peugeot…" autocomplete="off"></label>'+
  '<div id="catMakes" class="out">⏳ Loading makes from RDW + vPIC + AutoTools…</div>'+
  '<div id="catModels" class="out"></div><div id="catDetail" class="out"></div>';
  const $=id=>el.querySelector('#'+id);
  let allMakes=[];
  /* coverage */
  (async()=>{
    const [tot,rdw,vp,at,cm]=await Promise.allSettled([rdwTotals(),rdwMakes(),vpicMakes(),atMakes(),cmNlModels()]);
    const ok=x=>x.status==='fulfilled'?x.value:null;
    const t=ok(tot);
    $('catCoverage').innerHTML='<h3>📊 Live coverage (fetched now)</h3><table>'+
      '<tr><th>🇳🇱 RDW personenauto register</th><td>'+(t?fmt(t.cars)+' cars · '+fmt(t.makes)+' makes · '+fmt(t.models)+' model variants':'unavailable')+'</td></tr>'+
      '<tr><th>🇺🇸 NHTSA vPIC car makes</th><td>'+(ok(vp)?fmt(ok(vp).length)+' makes (US market — Dacia/Skoda/SEAT absent)':'unavailable')+'</td></tr>'+
      '<tr><th>🔧 AutoTools makes list</th><td>'+(ok(at)?fmt(ok(at).length)+' makes listed, but detailed vehicle records are very few — check before trusting':'unavailable')+'</td></tr>'+
       '<tr><th>🌍 CarsMultiverse NL/EU</th><td>'+(ok(cm)?fmt(ok(cm).length)+' makes · '+fmt(ok(cm).reduce((a,m)=>a+((m&&m.models)||[]).length,0))+' recall-register models + recalls by make/model/year (confirm by VIN)':'unavailable')+'</td></tr></table>'+
      '<p class="muted">Merged make list below = RDW ∪ vPIC ∪ AutoTools, deduplicated. RDW count = cars registered in NL, a good proxy for the EU fleet — not world production.</p>';
    allMakes=mergeMakes([ok(rdw)||[],ok(vp)||[],ok(at)||[],(ok(cm)||[]).map(m=>({name:m.name,key:m.key,source:'CarsMultiverse NL'}))]);
    drawMakes('');
  })().catch(e=>{$('catCoverage').innerHTML='<div class="err">❌ '+esc(e.message)+'</div>';});
  function drawMakes(filter){
    const f=norm(filter);
    const list=allMakes.filter(m=>!f||m.key.includes(f)).slice(0,300);
    $('catMakes').innerHTML='<p class="muted">'+fmt(allMakes.length)+' merged makes'+(f?' · showing '+list.length+' matching':' · top '+list.length+' by NL registrations')+'. Tap a make for its models.</p>'+
      list.map(m=>'<button type="button" class="chipbtn" data-make="'+esc(m.key)+'">'+esc(m.name)+(m.count?' <span class="muted">('+fmt(m.count)+')</span>':'')+' '+badges(m.sources)+'</button>').join(' ');
    $('catMakes').querySelectorAll('[data-make]').forEach(b=>b.onclick=()=>showModels(allMakes.find(m=>m.key===b.dataset.make)));
  }
  $('catMakeFilter').oninput=e=>drawMakes(e.target.value);
  async function showModels(make){
    if(!make)return;
    const out=$('catModels');out.innerHTML='<div class="card">⏳ Loading models for '+esc(make.name)+' from RDW + vPIC + AutoTools…</div>';
    out.scrollIntoView({behavior:'smooth'});
    const [rdw,vp,at,cm]=await Promise.allSettled([
      make.rdwName?rdwModels(make.rdwName):Promise.resolve([]),
      vpicModels(make.name), atModels(make.name),
      cmNlModels().then(list=>{const hit=list.find(m=>m.key===make.key);return hit?hit.models:[];})]);
    const ok=x=>x.status==='fulfilled'?x.value:[];
    const models=mergeModels([ok(rdw),ok(vp),ok(at),ok(cm)]);
    const failed=[['RDW',rdw],['vPIC',vp],['AutoTools',at],['CarsMultiverse',cm]].filter(([,r])=>r.status==='rejected').map(([n])=>n);
    out.innerHTML='<div class="card"><h3>'+esc(make.name)+' — '+fmt(models.length)+' models</h3>'+
      '<p class="muted">Sources: RDW '+ok(rdw).length+' · vPIC US '+ok(vp).length+' · AutoTools '+ok(at).length+(failed.length?' · ⚠️ failed: '+failed.join(', '):'')+
      '. Years/counts are NL registrations (first–last), not production years.</p>'+
      '<label>Filter models<input id="catModelFilter" placeholder="golf, clio, octavia…" autocomplete="off"></label><div id="catModelList"></div></div>';
    const draw=f=>{
      const list=models.filter(m=>!norm(f)||m.key.includes(norm(f))).slice(0,400);
      out.querySelector('#catModelList').innerHTML=list.map(m=>
        '<button type="button" class="chipbtn" data-model="'+esc(m.name)+'">'+esc(m.name)+
        (m.count?' <span class="muted">'+fmt(m.count)+' NL'+(m.firstYear?' · '+esc(m.firstYear)+'–'+esc(m.lastYear):'')+'</span>':'')+' '+badges(m.sources)+'</button>').join(' ')||'<p class="muted">No models match.</p>';
      out.querySelectorAll('[data-model]').forEach(b=>b.onclick=()=>showDetail(make.name,b.dataset.model));
    };
    draw('');out.querySelector('#catModelFilter').oninput=e=>draw(e.target.value);
  }
  async function showDetail(make,model){
    const out=$('catDetail');
    out.innerHTML='<div class="card"><h3>'+esc(make)+' '+esc(model)+'</h3>'+
      '<div class="row"><label>Year<input id="catYear" inputmode="numeric" placeholder="2018"></label></div>'+
      '<div class="btnrow"><button type="button" id="catSetActive">🚗 Set active vehicle</button>'+
      '<button type="button" id="catRecalls">🌍 Recalls (CarsMultiverse)</button>'+
      '<button type="button" id="catAtDetail">🔧 AutoTools detail search</button>'+
      '<button type="button" id="catOil">🛢️ Oil</button><button type="button" id="catTorque">🔩 Torque</button>'+
      '<button type="button" id="catParts">🛒 Parts search</button></div><div id="catDetailOut"></div></div>';
    out.scrollIntoView({behavior:'smooth'});
    const year=()=>out.querySelector('#catYear').value.trim();
    const go=tab=>{const b=document.querySelector('[data-tab="'+tab+'"]');if(b)b.click();};
    out.querySelector('#catSetActive').onclick=()=>{
      if(window.MecanoWorkshop)window.MecanoWorkshop.setVehicle({make,model,year:year()});
    };
    out.querySelector('#catOil').onclick=()=>{go('oil');const b=document.getElementById('oBrand'),m=document.getElementById('oModel');
      if(m)m.value=model;if(b)[...b.options].forEach(o=>{if(norm(o.value)===canonMake(make))b.value=o.value;});
      const f=document.getElementById('oilForm');if(f)f.requestSubmit();};
    out.querySelector('#catTorque').onclick=()=>{go('torque');const b=document.getElementById('tBrand');
      if(b)[...b.options].forEach(o=>{if(norm(o.value)===canonMake(make))b.value=o.value;});
      const f=document.getElementById('torqueForm');if(f)f.requestSubmit();};
    out.querySelector('#catParts').onclick=()=>{go('garage');const q=document.getElementById('gPartsQ'),c=document.getElementById('gPartsCar');
      if(c)c.value=[year(),make,model].filter(Boolean).join(' ');if(q&&!q.value)q.value='remblokken voor';
      const f=document.getElementById('gPartsForm');if(f)f.requestSubmit();};
    out.querySelector('#catAtDetail').onclick=async()=>{
      const o=out.querySelector('#catDetailOut');o.innerHTML='<p>⏳ AutoTools…</p>';
      try{const r=await atSearch(make+' '+model);
        o.innerHTML='<p class="muted">AutoTools detailed records: '+esc(r.total)+' (catalogue is small — 0 is common for EU models, that is honest, not an error).</p>'+
          r.rows.map(v=>'<div class="card"><h3>'+esc([v.year,v.make,v.name,v.trim].filter(Boolean).join(' '))+'</h3><span class="badge">'+esc(v.engine||'')+'</span></div>').join('');
      }catch(e){o.innerHTML='<p class="err">❌ '+esc(e.message)+'</p>';}};
    out.querySelector('#catRecalls').onclick=async()=>{
      const o=out.querySelector('#catDetailOut');
      if(!year()){o.innerHTML='<p class="warn">Fill the year first — recalls are by make/model/year.</p>';return;}
      o.innerHTML='<p>⏳ CarsMultiverse recalls…</p>';
      try{const r=await cmRecalls(make,model,year());
        o.innerHTML='<p class="muted">Source: '+esc(r.source)+' · '+esc(r.license)+' · campaign match ≠ this VIN unrepaired, confirm by VIN.</p>'+
          '<p><strong>US campaigns: '+esc(r.count)+'</strong></p>'+
          r.campaigns.slice(0,10).map(c=>'<details><summary>'+esc(c.campaign||'')+' · '+esc(c.component||'')+'</summary><p>'+esc(c.summary||'')+'</p><p><strong>Remedy:</strong> '+esc(c.remedy||'')+'</p></details>').join('')+
          (r.other.length?'<p><strong>Other registers:</strong></p>'+r.other.map(x=>'<p><a href="'+esc(x.url)+'" target="_blank" rel="noopener">'+esc(x.title)+' ↗</a></p>').join(''):'')+
          (r.pages.length?r.pages.map(x=>'<p><a href="'+esc(x.url)+'" target="_blank" rel="noopener">'+esc(x.title)+' ↗</a></p>').join(''):'');
      }catch(e){o.innerHTML='<p class="err">❌ '+esc(e.message)+'</p>';}};
  }
  $('catSearchForm').onsubmit=async e=>{
    e.preventDefault();const q=$('catQ').value.trim();if(q.length<2)return;
    const out=$('catSearchOut');out.innerHTML='<div class="card">⏳ Searching RDW register + AutoTools…</div>';
    const [rdw,at]=await Promise.allSettled([rdwSearchModels(q),atSearch(q)]);
    let html='';
    if(rdw.status==='fulfilled'){
      html+='<div class="card"><h3>🇳🇱 RDW register matches: '+rdw.value.length+'</h3>'+
        (rdw.value.map(m=>'<button type="button" class="chipbtn" data-smake="'+esc(m.make)+'" data-smodel="'+esc(m.name)+'">'+esc(m.make)+' '+esc(m.name)+' <span class="muted">'+fmt(m.count)+' NL · '+esc(m.firstYear)+'–'+esc(m.lastYear)+'</span></button>').join(' ')||'<p class="muted">None in NL register.</p>')+'</div>';
    }else html+='<div class="card err">RDW failed: '+esc(rdw.reason.message)+'</div>';
    if(at.status==='fulfilled'){
      html+='<div class="card"><h3>🔧 AutoTools detailed: '+esc(at.value.total)+'</h3>'+
        (at.value.rows.map(v=>'<p>'+esc([v.year,v.make,v.name,v.trim,v.engine].filter(Boolean).join(' '))+'</p>').join('')||'<p class="muted">No detailed record — common for EU models.</p>')+'</div>';
    }else html+='<div class="card err">AutoTools failed: '+esc(at.reason.message)+'</div>';
    out.innerHTML=html;
    out.querySelectorAll('[data-smodel]').forEach(b=>b.onclick=()=>showDetail(b.dataset.smake,b.dataset.smodel));
  };
}
const api={norm,canonMake,title,mergeMakes,mergeModels,rdwUrl,rdwTotals,rdwMakes,rdwModels,rdwSearchModels,vpicMakes,vpicModels,atMakes,atModels,atSearch,cmRecalls,cmNlModels,epaMakes,renderCatalog};
if(typeof window!=='undefined')window.MecanoCatalog=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
