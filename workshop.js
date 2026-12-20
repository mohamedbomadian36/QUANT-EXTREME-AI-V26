'use strict';
/* MecanoData v5-v10 workshop layer: vehicle context, guided diagnostics,
   service, repair guides, inspection, measurements. Generic guidance only,
   never OEM data. Local only. */
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={
 get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return (v==null||typeof v!==typeof d||Array.isArray(v)!==Array.isArray(d))?d:v}catch(e){return d}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};
/* ---------- v5: active vehicle context ---------- */
let vehicle=store.get('mecano_active_vehicle_v1',null);
function vehicleLabel(v){if(!v)return'No vehicle selected';return [v.year,v.make,v.model,v.engine].filter(Boolean).join(' ')||v.plate||v.vin||'Vehicle';}
function renderVehicleBar(){
 const bar=$('vehicleBar');if(!bar)return;
 if(!vehicle){bar.innerHTML='<span>🚗 No vehicle selected — use Plate, VIN or Vehicle search, then set it here.</span>';return;}
 bar.innerHTML='<strong>🚗 '+esc(vehicleLabel(vehicle))+'</strong>'+(vehicle.plate?' · '+esc(vehicle.plate):'')+(vehicle.engine?'':' <span class="warn">· engine code not confirmed</span>')+' <button type="button" id="vehClear">✕ Clear</button>';
 $('vehClear').onclick=()=>{vehicle=null;store.set('mecano_active_vehicle_v1',null);renderVehicleBar();prefill();};
}
function setVehicle(v){vehicle={...v,updatedAt:Date.now()};store.set('mecano_active_vehicle_v1',vehicle);renderVehicleBar();prefill();toast('Active vehicle: '+vehicleLabel(vehicle));}
function prefill(){
 if(!vehicle)return;
 const set=(id,val)=>{const e=$(id);if(e&&val&&!e.value)e.value=val;};
 set('vMake',vehicle.make);set('vModel',vehicle.model);set('vYear',vehicle.year);
 set('plate',vehicle.plate);set('vin',vehicle.vin);
 set('oModel',vehicle.model);set('gPartsCar',vehicleLabel(vehicle));
 const ob=$('oBrand');if(ob&&vehicle.make){[...ob.options].forEach(o=>{if(o.text.toLowerCase()===String(vehicle.make).toLowerCase())ob.value=o.value;});}
 const tb=$('tBrand');if(tb&&vehicle.make){[...tb.options].forEach(o=>{if(o.text.toLowerCase()===String(vehicle.make).toLowerCase())tb.value=o.value;});}
}
function toast(msg){let t=$('toast');if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t);}t.setAttribute('role','status');t.setAttribute('aria-live','polite');t.textContent=msg;t.className='show';clearTimeout(t._h);t._h=setTimeout(()=>t.className='',2600);}
/* universal search intent */
function detectIntent(q){
 q=String(q||'').trim().toUpperCase();
 if(/^[PBCU][0-9]{4}$/.test(q))return'dtc';
 if(/^[A-HJ-NPR-Z0-9]{17}$/.test(q))return'vin';
 if(/^[A-Z0-9]{1,3}-?[A-Z0-9]{1,3}-?[A-Z0-9]{1,3}$/.test(q)&&/[0-9]/.test(q)&&q.replace(/-/g,'').length===6)return'plate';
 return'vehicle';
}
function goTab(name){const b=document.querySelector('[data-tab="'+name+'"]');if(b)b.click();}
function universalSearch(q){
 const kind=detectIntent(q);
 if(kind==='dtc'){$('dtcQ').value=q.toUpperCase();goTab('dtc');$('dtcForm').requestSubmit();}
 else if(kind==='vin'){$('vin').value=q.toUpperCase();goTab('vin');$('vinForm').requestSubmit();}
 else if(kind==='plate'){$('plate').value=q.toUpperCase();goTab('plate');$('plateForm').requestSubmit();}
 else{$('vQ').value=q;goTab('vehicle');$('vehicleForm').requestSubmit();}
}
/* ---------- v6: guided diagnostics ---------- */
const DIAG={
 'no-start':{title:'🔑 No-start / cranks or not',steps:[
  ['Does it crank?','No crank → battery, terminals, starter, immobiliser, clutch/neutral switch. Slow crank → battery/earth/starter. Normal crank no start → fuel, spark, compression, crank sensor.'],
  ['Battery voltage','Resting ~12.6V full. While cranking should stay >9.6V. Check terminals clean/tight, earth strap voltage drop <0.2V.'],
  ['Immobiliser / key','Try spare key. Immobiliser light flashing = key/antenna/ring fault. Scan for codes before parts.'],
  ['Fuel (petrol)','Listen for pump prime 2s. Check fuel pressure vs spec, injector pulse, spark with tester.'],
  ['Fuel (diesel)','Glow plugs, fuel filter/air ingress, rail pressure on scanner while cranking, injector leak-off.'],
  ['Sensors','Live RPM while cranking: 0 RPM = crank sensor/wiring. Cam/crank sync.'],
  ['Compression','If fuel+spark ok: compression / timing belt/chain check.']],
  warn:'Do not keep cranking >10s. Diesel high-pressure fuel can injure — never crack HP lines while cranking.'},
 'misfire':{title:'⚠️ Misfire / rough running',steps:[
  ['Read codes','Note cylinder(s). P0300 random vs P0301-4 specific. Freeze frame: cold/hot, load, RPM.'],
  ['Swap test','Swap coil/plug/injector to another cylinder. Fault moves = part. Stays = wiring/compression/air.'],
  ['Spark plugs','Gap, fouling, oil/coolant on plug, correct heat range.'],
  ['Air leaks','Intake hoses, PCV, brake booster hose, smoke test. Fuel trims: high + at idle improving with RPM = vacuum leak.'],
  ['Fuel','Injector balance/leak, fuel pressure under load, contaminated fuel.'],
  ['Compression / leak-down','Low compression: valves, rings, head gasket, timing.'],
  ['Exhaust','Blocked catalyst causes misfire under load + power loss. Back-pressure test.']],
  warn:'Driving with severe misfire destroys the catalyst. Fix before road test under load.'},
 'overheat':{title:'🌡️ Overheating',steps:[
  ['Safety first','Never open hot expansion cap. Let cool. Check coolant level cold.'],
  ['Leaks','Hoses, radiator, water pump weep hole, thermostat housing, heater matrix, cap seal. Pressure test cold.'],
  ['Fan operation','Fan should run with AC on and at ~95-105°C (varies). Check fuse/relay/module, temp sensor live data.'],
  ['Thermostat','Top hose stays cold while engine hot = thermostat stuck closed. Compare hose temps.'],
  ['Water pump / belt','Belt condition/tension, pump impeller, coolant circulation in expansion tank.'],
  ['Head gasket','Bubbles in tank, coolant loss no leak, white smoke, CO2 block test, misfire cold.'],
  ['Radiator flow','Cold spots = blocked core. Debris between condenser and radiator.']],
  warn:'Overheating warps heads. Stop and cool — do not drive on.'},
 'battery-drain':{title:'🔋 Battery drain / flat overnight',steps:[
  ['Charge + test battery','Fully charge, load/conductance test. A weak battery mimics drain.'],
  ['Charging voltage','13.8-14.6V running, check under load (lights, blower, heated screen).'],
  ['Parasitic draw','Lock car, wait 30-60 min sleep, meter in series on negative. Roughly <50mA normal.'],
  ['Fuse pull','Pull fuses one by one, watch drop. That circuit: radio, alarm, tracker, boot/glovebox light, module not sleeping.'],
  ['Alternator diode','Warm alternator on cold engine / AC ripple = diode leak.'],
  ['Recent work','New radio, dashcam hardwire, tow electrics, alarm — check first.']],
  warn:'Never crank with meter in series on amps range.'},
 'dpf':{title:'💨 DPF / diesel smoke & power loss',steps:[
  ['Read codes + live data','Soot load, ash load, differential pressure, exhaust temps, regen history, distance since regen.'],
  ['Why regen failed','Short trips, thermostat running cold, faulty temp/pressure sensor, EGR, boost leak, injector over-fuelling. Fix cause first.'],
  ['Basics','Oil level rising = fuel dilution — change oil. Correct low-ash oil spec. Air filter, boost hoses.'],
  ['Forced regen','Only if soot within safe limit and no faults blocking. Follow scanner procedure, outside, away from flammables.'],
  ['Ash vs soot','Ash cannot regen away — high ash = clean or replace DPF.'],
  ['After repair','Reset learned values only after real clean/replace. Road test + verify pressure drops.']],
  warn:'Never forced-regen a heavily loaded DPF — fire risk. Never delete DPF/EGR (illegal, APK/MOT fail).'},
 'abs':{title:'🛑 ABS / ESP light',steps:[
  ['Read codes','Which wheel/module. Note if speedo/cruise also affected.'],
  ['Live wheel speeds','Drive straight slowly: all 4 equal. One dropping out = sensor/ring/wiring.'],
  ['Sensor + ring','Air gap, cracked reluctor ring, rust jacking, damaged wiring at hub (flex point).'],
  ['Tyres','Mismatched sizes/wear can trigger ESP. Check pressures and sizes all round.'],
  ['Power/earth','Module feeds, fuses, earth voltage drop under load.'],
  ['Steering angle','After alignment/battery: calibrate steering angle sensor.']],
  warn:'ABS light = no ABS. Brakes still work conventionally but fix before APK/MOT.'},
 'ac':{title:'❄️ Air conditioning not cold',steps:[
  ['Basics','AC button, fan speeds, cabin filter, condenser blocked/damaged, belt.'],
  ['Compressor clutch','Engages? If not: pressure switch, fuse/relay, low refrigerant, ECU inhibit (overheat/fan fault).'],
  ['Pressures','Manifold gauges vs ambient temp chart. Low both sides = low charge/leak. High high-side = condenser fan/blockage.'],
  ['Leak test','UV dye / electronic detector. Common: condenser, seals, compressor shaft, service valves.'],
  ['Fans + blend doors','Radiator fan must run. Hot one side cold other = blend door / low charge.'],
  ['Recharge correctly','Recover, vacuum, recharge by weight to label spec + correct oil. Never top-up blindly.']],
  warn:'Refrigerant work needs certification in EU. Never vent refrigerant.'},
 'noise':{title:'🔊 Noise diagnosis',steps:[
  ['When?','Speed, RPM, gear, turning, braking, bumps, cold/hot. Road test and note exactly.'],
  ['Wheel bearing','Hum changes swerving left/right (loaded side louder). Jack up, spin, play check.'],
  ['Brakes','Squeal/grind on braking: pads, discs, backing plate, stone trapped.'],
  ['Suspension','Knock over bumps: drop links, ball joints, top mounts, ARB bushes. Lever test safely.'],
  ['Engine','Ticking top end, knock bottom end (load), belt squeal, tensioner/idler, exhaust blow. Stethoscope carefully.'],
  ['Driveline','CV click on full lock, propshaft/diff whine on load/coast, clutch release bearing (pedal in/out).']],
  warn:'Secure car on stands before going underneath. Never under a jack alone.'}
};
/* ---------- v7: service ---------- */
const SERVICE=[
 ['Engine oil + filter','10,000-20,000 km or 1 year (shorter: short trips, diesel DPF, turbo)','Correct approval spec matters more than viscosity alone. Warm engine, new sump washer, torque plug to spec, reset service indicator.'],
 ['Air filter','20,000-40,000 km','Check sooner in dusty use. Seal seated, clips closed.'],
 ['Cabin filter','15,000-30,000 km / yearly','Weak airflow or misting = check. Note airflow arrow direction.'],
 ['Fuel filter petrol','40,000-60,000 km (many in-tank lifetime)','Depressurise first. Check for leaks after.'],
 ['Fuel filter diesel','20,000-40,000 km','Prime/bleed correctly, check water drain. Air ingress = no-start.'],
 ['Spark plugs','30,000-60,000 km copper/nickel · 60,000-100,000+ iridium','Gap + torque to spec, no anti-seize unless specified.'],
 ['Brake fluid','Every 2 years','Hygroscopic. Test moisture. Bleed sequence per manual, keep reservoir topped.'],
 ['Coolant','5 years / long-life per spec','Never mix types blindly. Bleed air, check cap, test freeze protection.'],
 ['Timing belt','60,000-120,000 km / 5-10 years (model specific!)','Kit with tensioners + water pump if driven by belt. Age kills as much as km.'],
 ['Timing chain','No fixed interval — listen for rattle','Rattle cold start, cam/crank codes = inspect guides/tensioner/oil pressure.'],
 ['Gearbox oil manual','60,000-100,000 km (often "lifetime" — change anyway)','Correct spec, fill level plug procedure level car.'],
 ['Automatic / DSG','40,000-60,000 km typical DSG','Exact fluid + filter + level at specified temp + adaptation. Model procedure essential.'],
 ['Brake pads/discs','Inspect every service','Pads <3mm replace. Discs: min thickness stamped on disc. Clean hub, torque wheel bolts star pattern.'],
 ['Tyres','Rotate 10,000 km, check pressures monthly','Tread legal min 1.6mm NL/EU, replace ~3mm wet grip. Age >6-10 years inspect/replace.'],
 ['12V battery','Test yearly after 4 years','Resting 12.6V, charging 13.8-14.6V. Register/code new battery on many modern cars.'],
 ['AC service','Check yearly, regas only if needed','Leak-test, correct weight + oil, cabin filter, condenser clean.']
];
const INSPECT=['Lights all functions + aim','Horn, wipers, washers, screen damage','Tyres tread/age/pressure/damage, wheel torque','Brakes pads/discs/hoses/handbrake, fluid level','Steering/suspension play, boots, shocks leaks','Exhaust leaks/mounts, emissions smoke','Fluid leaks engine/gearbox/coolant/brake','Battery, belts, hoses, coolant strength','Seatbelts, airbag light, warning lights','Body corrosion structural, sharp edges','APK/MOT: emissions, brake test, play, lights are common fails'];
/* ---------- v9: generic repair guides ---------- */
const REPAIR={
 'brakes':{title:'🛑 Front brake pads & discs (generic)',steps:['Loosen wheel bolts on ground, jack + stands, remove wheel.','Check pad wear, disc thickness vs minimum stamped, caliper slide pins free, piston boot intact.','Push piston back slowly (open bleed nipple if ABS concern / dirty fluid), watch reservoir level.','Remove caliper, bracket, disc. Clean hub face flat — rust here = judder.','Fit new disc, bracket bolts torque to spec, new pads with shims/springs, correct grease on contact points only.','Caliper bolts torque to spec. Pump pedal firm BEFORE moving car.','Wheel bolts star pattern torque to spec. Bed in gently, test brakes low speed.'],warn:'Never hang caliper by hose. Brake cleaner, dust mask — never blow dust with air.'},
 'battery':{title:'🔋 Battery replacement (generic)',steps:['Ignition off, key out, wait modules sleep if specified. Note radio code/settings.','Negative terminal first off, then positive. Clean clamps/posts.','New battery correct size, Ah, CCA, type (AGM/EFB for start-stop). Clamp secure.','Positive first on, then negative. Terminals tight, no movement.','Code/register battery if car requires (scanner). Reset windows/clock/steering as needed.','Check charging 13.8-14.6V and parasitic draw if old battery died young.'],warn:'Short circuit melts tools/rings — no jewellery, insulated tools. Battery acid burns.'},
 'alternator':{title:'⚡ Alternator test & replace (generic)',steps:['Battery charged first. Belt condition/tension, pulley freewheel clutch check.','Voltage at battery running 13.8-14.6V, under load. Voltage drop B+ cable and earth <0.2V each.','AC ripple high / whine / warning light: diodes/regulator/brushes.','Disconnect battery negative. Belt off (photo routing), wiring, bolts, remove.','Compare pulley, plug, rating. Fit, torque, belt, wiring.','Test charge, warning light out, road test loads.'],warn:'Smart-charge systems vary voltage by design — check live data before condemning.'},
 'starter':{title:'🔑 Starter motor (generic)',steps:['Battery + terminals + earth first. Click/no crank vs slow crank diagnosis.','Check solenoid trigger wire voltage in crank position, main feed voltage drop.','Disconnect battery. Access from top/bottom per model, wiring photo.','Remove bolts, compare pinion/teeth/mounting. Fit, torque.','Reconnect, test starts, check charging.'],warn:'Starter is heavy, often above exhaust — cold engine, stands, eye protection.'},
 'cooling':{title:'🌡️ Thermostat / coolant (generic)',steps:['Cold engine only. Drain coolant into container, dispose correctly.','Replace thermostat + seal, jiggle pin up if fitted, housing torque even.','Refill correct coolant type/mixture slowly, bleed screws/heater hot.','Run to temp, fan cycles, top up cold, pressure/leak check.','Road test, recheck level cold next day.'],warn:'Hot coolant scalds. Never mix coolant types blindly.'},
 'clutch':{title:'⚙️ Clutch (generic overview)',steps:['Confirm diagnosis: slip (RPM rises, speed not), drag (gear crunch), judder, pedal hydraulics first.','Gearbox removal job: battery, starter, driveshafts, linkage, subframe per model. Support engine.','Replace clutch kit + release bearing, inspect flywheel (DMF play), rear main seal, input seal.','Align disc, torque pressure plate evenly in stages.','Bleed hydraulics, test bite point, gears, road test gentle bed-in.'],warn:'Gearbox heavy — transmission jack, stands, helper. DMF often must be replaced with clutch.'},
 'suspension':{title:'🛞 Shock / spring / drop link (generic)',steps:['Diagnose knock/leak/bounce. Replace shocks in axle pairs.','Jack + stands, wheel off, penetrating oil on seized bolts.','Spring compressor correct type, compress evenly — stored energy kills.','New top mount/bearing, bump stop, dust cover. Torque bolts at ride height where specified (bushes).','Wheel torque, alignment check after suspension work.'],warn:'Never undo top nut without spring compressed safely.'},
 'wheel-bearing':{title:'🛞 Wheel bearing (generic)',steps:['Confirm hum changes with load swerving, play/roughness jacked up.','Hub nut often single-use + high torque — new nut, correct procedure.','Press bearing squarely, support correct race. ABS ring/sensor orientation critical.','Torque hub nut exactly to spec (angle if specified), stake/lock.','Road test noise gone, ABS light out, wheel torque recheck.'],warn:'Wrong press support destroys new bearing instantly.'}
};
/* ---------- rendering ---------- */
function cards(obj,openId){
 return Object.entries(obj).map(([id,g])=>'<details class="card" '+(id===openId?'open':'')+'><summary>'+esc(g.title)+'</summary><ol>'+g.steps.map(s=>'<li><strong>'+esc(s[0])+':</strong> '+esc(s[1])+'</li>').join('')+'</ol>'+(g.warn?'<p class="warn">⚠️ '+esc(g.warn)+'</p>':'')+'<button type="button" data-diag-job="'+esc(id)+'">🧾 Add to job card notes</button></details>').join('');
}
function renderWorkshop(){
 const d=$('diagOut');if(d)d.innerHTML=cards(DIAG);
 const r=$('repairOut');if(r)r.innerHTML=cards(REPAIR);
 const s=$('serviceOut');if(s)s.innerHTML='<div class="card"><h3>Service intervals — generic guidance</h3><p class="warn">⚠️ Always confirm exact interval/spec for engine code in official data. Short trips / towing / dust = severe service, halve intervals.</p><table><tr><th>Item</th><th>Typical interval</th><th>Notes</th></tr>'+SERVICE.map(x=>'<tr><th>'+esc(x[0])+'</th><td>'+esc(x[1])+'</td><td>'+esc(x[2])+'</td></tr>').join('')+'</table></div>';
 const i=$('inspectOut');if(i){const saved=store.get('mecano_inspect',{});i.innerHTML='<div class="card"><h3>✅ Inspection / APK checklist</h3>'+INSPECT.map((x,n)=>'<label class="check"><input type="checkbox" data-inspect="'+n+'" '+(saved[n]?'checked':'')+'> '+esc(x)+'</label>').join('')+'<div class="btnrow"><button type="button" id="inspectClear">Clear checklist</button><button type="button" id="inspectPrint">🖨️ Print checklist</button></div></div>';
  i.querySelectorAll('[data-inspect]').forEach(c=>c.onchange=()=>{saved[c.dataset.inspect]=c.checked;store.set('mecano_inspect',saved);});
  $('inspectClear').onclick=()=>{store.set('mecano_inspect',{});renderWorkshop();};
  $('inspectPrint').onclick=()=>printSheet('Inspection checklist',INSPECT.map((x,n)=>(saved[n]?'☑ ':'☐ ')+x).join('\n'));}
 document.querySelectorAll('[data-diag-job]').forEach(b=>b.onclick=()=>{
  const g=DIAG[b.dataset.diagJob]||REPAIR[b.dataset.diagJob];if(!g)return;
  goTab('garage');const w=$('gJob_work');if(w){w.value=(w.value?w.value+'\n':'')+g.title+'\n'+g.steps.map(s=>'- '+s[0]+': '+s[1]).join('\n');}
  toast('Added to job card work notes');
 });
}
/* measurements log v8 */
function renderMeasurements(){
 const el=$('measureOut');if(!el)return;const list=store.get('mecano_measurements',[]).filter(m=>m&&typeof m==='object');
 el.innerHTML=list.length?list.slice().reverse().map((m,n)=>'<div class="card"><strong>'+esc(m.what)+'</strong> '+esc(m.value)+' <span class="muted">'+esc(m.when)+(vehicle?' · '+esc(vehicleLabel(vehicle)):'')+'</span> <button type="button" data-del-measure="'+(list.length-1-n)+'">Delete</button></div>').join(''):'<p class="muted">No measurements saved. Log battery V, compression, fuel pressure, temps…</p>';
 el.querySelectorAll('[data-del-measure]').forEach(b=>b.onclick=()=>{list.splice(+b.dataset.delMeasure,1);store.set('mecano_measurements',list);renderMeasurements();});
}
function printSheet(title,text){
 const p=$('printSheet');if(!p)return;
 p.innerHTML='<div class="sheet"><h1>🔧 MecanoData — '+esc(title)+'</h1><p class="small">'+esc(vehicleLabel(vehicle))+' · '+new Date().toLocaleString()+' · Generic guidance, verify in official manual.</p><pre style="white-space:pre-wrap;font-family:inherit">'+esc(text)+'</pre></div>';
 document.body.classList.add('printing');window.print();setTimeout(()=>document.body.classList.remove('printing'),800);
}
/* home dashboard v10 */
function renderHome(){
 const el=$('homeOut');if(!el)return;
 let garage={cars:[],jobs:[],estimates:[]};try{garage=JSON.parse(localStorage.getItem('mecano_garage_v4'))||garage;}catch(e){}
 const jobs=Array.isArray(garage.jobs)?garage.jobs:[];const count=s=>jobs.filter(j=>j&&j.status===s).length;
 el.innerHTML='<div class="grid2">'
 +'<div class="card"><h3>🚗 Active vehicle</h3><p class="big">'+esc(vehicleLabel(vehicle))+'</p><p class="muted">'+(vehicle?esc(vehicle.plate||'')+' '+esc(vehicle.engine||'engine code not confirmed'):'Identify by plate, VIN or search')+'</p></div>'
 +'<div class="card"><h3>🧰 Garage today</h3><p>📥 To do '+count('todo')+' · 🔧 In progress '+count('in-progress')+' · ⏳ Waiting parts '+count('waiting-parts')+' · ✅ Done '+count('done')+'</p><p class="muted">'+(Array.isArray(garage.cars)?garage.cars:[]).length+' customer cars · '+(Array.isArray(garage.estimates)?garage.estimates:[]).length+' estimates (local only)</p></div></div>'
 +'<div class="chips"><button type="button" data-home-go="plate">🇳🇱 Plate / APK</button><button type="button" data-home-go="dtc">⚠️ DTC</button><button type="button" data-home-go="diag">🩺 Guided diagnosis</button><button type="button" data-home-go="service">🧴 Service data</button><button type="button" data-home-go="repair">🔧 Repair guides</button><button type="button" data-home-go="garage">🧰 Job cards</button></div>'
 +'<div class="card"><h3>Data sources — live &amp; honest</h3><p>RDW NL register · NHTSA vPIC/recalls/complaints/safety · AutoTools catalogue/DTC/torque/oil/parts · EPA fuel. Generic guides are workshop knowledge, <strong>not OEM/Autodata/HaynesPro licensed data</strong> (no OEM wiring diagrams, labour times or procedures).</p></div>';
 el.querySelectorAll('[data-home-go]').forEach(b=>b.onclick=()=>goTab(b.dataset.homeGo));
}
document.addEventListener('DOMContentLoaded',()=>{
 renderVehicleBar();prefill();renderWorkshop();renderMeasurements();renderHome();
 const uf=$('universalForm');if(uf)uf.onsubmit=e=>{e.preventDefault();universalSearch($('universalQ').value);};
 const mf=$('measureForm');if(mf)mf.onsubmit=e=>{e.preventDefault();const list=store.get('mecano_measurements',[]);list.push({what:$('mWhat').value,value:$('mValue').value,when:new Date().toLocaleString()});store.set('mecano_measurements',list);mf.reset();renderMeasurements();toast('Measurement saved');};
 const sv=$('setVehicleForm');if(sv)sv.onsubmit=e=>{e.preventDefault();setVehicle({make:$('svMake').value,model:$('svModel').value,year:$('svYear').value,engine:$('svEngine').value,plate:$('svPlate').value.toUpperCase(),vin:$('svVin').value.toUpperCase()});renderHome();};
 document.querySelectorAll('#tabs button').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.tab==='home')renderHome();}));
});
window.MecanoWorkshop={setVehicle,detectIntent,DIAG,SERVICE,REPAIR};
})();
/* calculators appended v8 */
document.addEventListener('DOMContentLoaded',()=>{
 const el=document.getElementById('calcOut');if(!el)return;
 el.innerHTML=`<div class="card"><h3>🧮 Workshop calculators</h3>
 <label>Torque Nm <input id="cNm" type="number" inputmode="decimal" placeholder="110"></label><div id="cNmOut" class="out"></div>
 <label>Pressure bar <input id="cBar" type="number" inputmode="decimal" placeholder="2.4"></label><div id="cBarOut" class="out"></div>
 <label>Tyre size <input id="cTyre" placeholder="205/55R16"></label><div id="cTyreOut" class="out"></div></div>`;
 const upd=()=>{const nm=parseFloat(document.getElementById('cNm').value);document.getElementById('cNmOut').textContent=isFinite(nm)?nm+' Nm = '+(nm*0.7376).toFixed(1)+' lb-ft = '+(nm/9.80665).toFixed(2)+' kgf·m':'';
 const bar=parseFloat(document.getElementById('cBar').value);document.getElementById('cBarOut').textContent=isFinite(bar)?bar+' bar = '+(bar*14.5038).toFixed(1)+' psi = '+(bar*100).toFixed(0)+' kPa':'';
 const m=document.getElementById('cTyre').value.match(/(\d+)\/(\d+)R(\d+)/i);document.getElementById('cTyreOut').textContent=m?('Diameter '+((+m[3]*25.4+2*(+m[1]*+m[2]/100))/10).toFixed(1)+' cm · circumference '+((Math.PI*(+m[3]*25.4+2*(+m[1]*+m[2]/100)))/10).toFixed(1)+' cm'):'';};
 el.querySelectorAll('input').forEach(i=>i.oninput=upd);
});
/* service extras from design review */
document.addEventListener('DOMContentLoaded',()=>{
 const el=document.getElementById('serviceExtra');if(!el)return;
 const fluids=[['Engine oil 1.0-1.4 petrol','3.0-4.5 L'],['Engine oil 1.5-2.0','4.0-6.0 L'],['Engine oil 2.0-3.0','5.5-8.0 L'],['Coolant total','5-10 L'],['Manual gearbox','1.5-3.5 L'],['Auto drain-fill','3-6 L'],['Differential','0.8-2 L'],['Brake fluid','0.5-1 L'],['AdBlue tank','10-25 L']];
 const torque=[['M6 steel 8.8','9-11 Nm'],['M8','22-27 Nm'],['M10','43-53 Nm'],['M12','75-90 Nm'],['Wheel bolts typical','100-140 Nm — VERIFY OEM'],['Oil drain steel','25-40 Nm — verify sump material'],['Spark plug gasket seat','20-30 Nm — verify']];
 el.innerHTML='<div class="card"><h3>🛢️ Fluid capacities — GENERIC ranges</h3><p class="warn">Fill gradually, confirm level by dipstick/plug/marks. Not exact fill quantity.</p><table>'+fluids.map(f=>'<tr><th>'+f[0]+'</th><td>'+f[1]+'</td></tr>').join('')+'</table></div>'
 +'<div class="card"><h3>🔩 Generic torque — non-critical steel only</h3><p class="warn">Critical fasteners (head, crank, flywheel, hub, airbag, HV): OEM procedure only, never generic.</p><table>'+torque.map(f=>'<tr><th>'+f[0]+'</th><td>'+f[1]+'</td></tr>').join('')+'</table></div>'
 +'<div class="card"><h3>✅ My verified OEM values</h3><p class="muted">Save values YOU verified in official manual, with source. Stored local only.</p><form id="oemForm"><div class="row"><label>Item<input id="oemItem" placeholder="Wheel torque Golf CLHA"></label><label>Value<input id="oemValue" placeholder="120 Nm"></label><label>Source<input id="oemSource" placeholder="VW manual / handbook p."></label></div><button class="primary">Save verified value</button></form><div id="oemOut"></div></div>';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const render=()=>{let list=[];try{list=JSON.parse(localStorage.getItem('mecano_oem_values'));if(!Array.isArray(list))list=[]}catch(e){}
  list=list.filter(x=>x&&typeof x==='object');
  document.getElementById('oemOut').innerHTML=list.map((x,i)=>'<p><span class="badge good">USER-VERIFIED</span> <strong>'+esc(x.item)+'</strong>: '+esc(x.value)+' <span class="muted">'+esc(x.source)+' · '+esc(x.when)+'</span> <button type="button" data-oem-del="'+i+'">Delete</button></p>').join('');
  document.querySelectorAll('[data-oem-del]').forEach(b=>b.onclick=()=>{list.splice(+b.dataset.oemDel,1);try{localStorage.setItem('mecano_oem_values',JSON.stringify(list));}catch(e){}render();});};
 render();
 document.getElementById('oemForm').onsubmit=e=>{e.preventDefault();let list=[];try{list=JSON.parse(localStorage.getItem('mecano_oem_values'));if(!Array.isArray(list))list=[]}catch(err){}
  const clean=s=>s.replace(/[<>&"]/g,'');list.push({item:clean(document.getElementById('oemItem').value),value:clean(document.getElementById('oemValue').value),source:clean(document.getElementById('oemSource').value),when:new Date().toLocaleDateString()});
  try{localStorage.setItem('mecano_oem_values',JSON.stringify(list));}catch(e){}e.target.reset();render();};
});
/* EU recalls live CarsMultiverse */
document.addEventListener('DOMContentLoaded',()=>{
 const el=document.getElementById('euRecallOut');if(!el)return;
 const form=document.getElementById('euRecallForm');if(!form)return;
 form.onsubmit=async e=>{e.preventDefault();el.innerHTML='<div class="card">⏳ Loading recalls…</div>';
  const q=new URLSearchParams({make:document.getElementById('erMake').value,model:document.getElementById('erModel').value,year:document.getElementById('erYear').value});
  const esc2=s=>String(s??'').replace(/[<>&"]/g,'');
  const ctl=(typeof AbortController!=='undefined')?new AbortController():null;
  const timer=ctl?setTimeout(()=>ctl.abort(),15000):null;
  try{const r=await fetch('https://carsmultiverse.com/api/v1/vehicle?'+q,{signal:ctl?ctl.signal:undefined});if(!r.ok)throw new Error('HTTP '+r.status);const d=await r.json();
   let html='<div class="card"><h3>Recalls — CarsMultiverse (EU Safety Gate/RDW/DVSA/NHTSA registers)</h3><p class="muted">Campaign match ≠ this VIN unrepaired. Confirm by VIN with dealer.</p>';
   const walk=(o,depth)=>{if(depth>3||!o||typeof o!=='object')return'';let out='';
    if(Array.isArray(o))return o.slice(0,20).map(x=>walk(x,depth+1)).join('');
    if(o.campaign||o.component){out+='<p><strong>'+esc2(o.campaign||'')+' '+esc2(o.component||'')+'</strong><br>'+esc2(o.summary||o.consequence||'')+(o.remedy?'<br><em>Remedy: '+esc2(o.remedy)+'</em>':'')+'</p>';}
    for(const v of Object.values(o))out+=walk(v,depth+1);return out;};
   html+=walk(d,0)||'<p>No campaigns returned.</p>';el.innerHTML=html+'</div>';
  }catch(err){el.innerHTML='<div class="card err">❌ '+esc2(err&&err.name==='AbortError'?'Timed out (15s) — check connection':(err.message||err))+'</div>';}finally{if(timer)clearTimeout(timer);}};
});
