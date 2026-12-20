'use strict';
/* MecanoData — Diagrams (wiring / hoses / parts / fuse box).
   EVERY diagram here is an original GENERIC TEMPLATE — NOT OEM.
   No manufacturer diagram or text is copied. Wire colours, pin numbers,
   fuse positions and hose routing vary by make, model, year and engine:
   always verify on the fuse-box lid, the owner's manual or the official
   workshop manual for the exact car before testing or replacing parts.
   Pure helpers are exported for Node tests; DOM runs only when called. */
(function(){

const GENERIC='GENERIC TEMPLATE — NOT OEM';
const VERIFY='Verify on the fuse-box lid / owner\u2019s manual / official manual for the exact make, model, year, engine and trim. Wire colours and pin numbers vary.';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* Standard blade-fuse amp colours (generic industry colour code). */
const AMP_COLOURS={'3':'#8b5cf6','5':'#d2a24c','7.5':'#8a5a2b','10':'#e5484d','15':'#3b82f6','20':'#eab308','25':'#e5e7eb','30':'#22c55e','40':'#f97316','50':'#dc2626','60':'#2563eb','80':'#f8fafc'};
const WIRE_COLOURS={red:'#e5484d',black:'#aeb9c4',brown:'#b07a45',yellow:'#eab308',green:'#22c55e',blue:'#4da3ff',orange:'#f97316',violet:'#a78bfa',white:'#f1f5f9',grey:'#8fa4b8',pink:'#f472b6'};

/* ---------------- diagram specs (data-driven) ----------------
   node: [label, col 0-3, row 0-2, sub?]   edge: [fromIdx, toIdx, label, colour]
   testPoint: [point, expected, tool] */
const dg=(id,title,category,system,nodes,edges,testPoints,checks,warnings,parts)=>({
  id,title,category,system,
  nodes:nodes.map(n=>({label:n[0],col:n[1],row:n[2],sub:n[3]||''})),
  edges:edges.map(e=>({from:e[0],to:e[1],label:e[2]||'',color:e[3]||'grey'})),
  testPoints:testPoints.map(t=>({point:t[0],expected:t[1],tool:t[2]})),
  checks,warnings:[GENERIC+'. '+VERIFY].concat(warnings),parts
});

const DIAGRAMS=[
/* ===== WIRING ===== */
dg('wire-starting-charging','Starting & charging circuit','wiring','Battery, starter, alternator, ignition switch (DIN 30/15/50/31)',
 [['Battery 12V',0,1,'+ post / − post'],['Main fuse / fusible link',1,0,'near battery'],['Ignition switch',2,0,'30 in · 15/50 out'],['Starter motor + solenoid',3,1,'terminal 50'],['Alternator B+',1,2,'charge output'],['Engine / body ground 31',2,2,'earth strap'],['Instrument cluster',3,0,'charge lamp']],
 [[0,1,'30 permanent +','red'],[1,2,'30 feed','red'],[2,3,'50 crank signal','yellow'],[0,3,'thick B+ cable','red'],[4,0,'B+ charging','red'],[0,5,'31 ground','black'],[5,3,'ground via engine','black'],[4,6,'D+/L lamp wire','blue']],
 [['Battery resting voltage','≈12.6V full, <12.2V discharged','Multimeter DC V'],['Cranking voltage at battery','stays above ≈9.6V while cranking','Multimeter min/max'],['Charging voltage at idle','≈13.8–14.6V (varies, smart charge differs)','Multimeter DC V'],['Voltage drop battery− to engine block, cranking','<0.3V','Multimeter DC V']],
 ['Clean and tighten battery posts and earth strap before condemning parts.','Check main fuse / fusible link continuity, not just visually.','If no crank: confirm 50 signal at solenoid while key/start button held.'],
 ['Disconnect battery negative before removing starter/alternator cables.','Never crank with a multimeter in series (amps range) in the battery lead.'],
 ['car battery','starter motor','alternator','earth strap','main fuse']),

dg('wire-alternator','Alternator connections','wiring','B+, D+/L, IG/S sense, regulator, pulley',
 [['Battery +',0,1,''],['Alternator B+',1,1,'thick cable, fused'],['Voltage regulator',2,1,'brushes inside'],['Charge warning lamp',3,0,'cluster'],['Ignition feed 15',2,0,'IG terminal (some)'],['Battery sense S',3,2,'some models'],['Alternator case ground',1,2,'via bracket/engine']],
 [[1,0,'B+ output','red'],[2,1,'regulates field','violet'],[3,2,'D+/L exciter','blue'],[4,2,'IG switched +','yellow'],[5,2,'S voltage sense','orange'],[6,0,'ground path','black']],
 [['B+ terminal to battery + (engine running, loads on)','voltage drop <0.3V','Multimeter DC V'],['D+/L wire, ignition on engine off','lamp on; voltage below battery V','Multimeter / test lamp'],['AC ripple at battery, engine running','low, typically <0.5V AC','Multimeter AC V / scope']],
 ['Check belt tension/condition and one-way pulley (if fitted) first.','A blown charge-lamp bulb can stop excitation on older systems.','Smart-charge systems are ECU controlled — voltage varies on purpose.'],
 ['B+ cable is live with battery connected — insulate tools, disconnect negative first.'],
 ['alternator','voltage regulator','alternator pulley','drive belt','charge lamp bulb']),

dg('wire-starter','Starter motor circuit','wiring','Solenoid terminal 50, relay, inhibitor switch',
 [['Battery +',0,1,''],['Ignition / start button',1,0,''],['Starter relay',2,0,'85/86 coil · 30/87'],['Park/neutral or clutch switch',1,2,'inhibitor'],['Solenoid terminal 50',3,1,'small wire'],['Starter motor',3,2,'thick B+ cable'],['Engine ground 31',2,2,'']],
 [[0,5,'thick B+ always live','red'],[1,2,'start request','yellow'],[3,2,'only P/N or clutch down','green'],[2,4,'87 → 50 signal','yellow'],[4,5,'solenoid pulls in','orange'],[6,5,'ground','black']],
 [['Terminal 50 while cranking requested','≈ battery voltage','Multimeter / test lamp'],['Thick B+ at starter','battery voltage at all times','Multimeter DC V'],['Voltage drop engine block to battery −, cranking','<0.3V','Multimeter DC V']],
 ['Click but no crank: check voltage drop on thick cables and earth.','No click: work back 50 → relay 87 → coil feed → inhibitor switch.','Bench-test only secured in a vice — starter torque can jump.'],
 ['Car in neutral / park, handbrake on, wheels chocked before cranking tests.'],
 ['starter motor','starter solenoid','starter relay','clutch switch','neutral safety switch']),

dg('wire-cooling-fan','Cooling fan relay circuit','wiring','ECU/thermoswitch control, relay 85/86/30/87, fan motor',
 [['Battery + / fuse',0,0,'fan fuse, often 30–40A'],['Fan relay',1,0,'30 in · 87 out'],['Fan motor',3,1,'+ and −'],['ECU or thermo switch',1,2,'switches coil ground'],['Ignition feed 15',0,2,'coil + 86'],['Ground 31',3,2,'fan earth'],['Resistor pack (2-speed)',2,1,'low speed']],
 [[0,1,'30 fused power','red'],[1,2,'87 → fan + (high)','orange'],[1,6,'87a/low via resistor','yellow'],[6,2,'low-speed feed','yellow'],[4,1,'86 coil +','green'],[3,1,'85 coil − switched','blue'],[2,5,'fan −','black']],
 [['Relay 30 terminal','battery voltage (fused)','Multimeter / test lamp'],['Relay 87 with fan commanded on','≈ battery voltage','Multimeter DC V'],['Fan current draw running','within fuse rating, steady (varies by fan)','Clamp meter']],
 ['Command fan with scan tool output test before replacing parts.','Check fan spins freely by hand (engine cold, ignition off).','Melted relay socket = high resistance / excess current, fix cause.'],
 ['Electric fans can start without warning, even after switch-off on some cars — keep hands clear.'],
 ['cooling fan motor','fan relay','fan resistor','thermo switch','blade fuse']),

dg('wire-fuel-pump','Fuel pump relay circuit','wiring','ECU prime/run control, inertia switch, pump in tank',
 [['Battery + / fuse',0,0,'pump fuse'],['Fuel pump relay',1,0,'30/87 power · 85/86 coil'],['ECU',1,2,'controls coil, prime 2s'],['Inertia cut-off switch',2,1,'some models'],['Fuel pump (in tank)',3,1,'+ feed'],['Ground 31',3,2,'pump earth'],['Ignition feed 15',0,2,'coil +']],
 [[0,1,'30 fused','red'],[1,3,'87 output','orange'],[3,4,'pump +','orange'],[6,1,'86 coil +','green'],[2,1,'85 coil − ECU','blue'],[4,5,'pump −','black']],
 [['Pump + feed, ignition on (prime)','battery voltage for ≈2 seconds','Multimeter / test lamp'],['Pump current running','steady, typically 4–8A (varies)','Clamp meter'],['Fuel pressure at rail','per engine spec — verify in manual','Fuel pressure gauge']],
 ['Listen for prime hum at tank before electrical tests.','Check relay by swapping with identical known-good relay.','Low voltage at pump under load = resistance in feed or earth.'],
 ['Fuel vapour + sparks = fire. No smoking, relieve pressure before opening lines.'],
 ['fuel pump','fuel pump relay','fuel filter','inertia switch']),

dg('wire-ignition-coil','Ignition coil (coil-on-plug)','wiring','12V feed, ground, ECU trigger, spark plug',
 [['Fuse / ignition feed 15',0,0,'coil supply'],['Ignition coil',2,1,'COP unit'],['ECU driver',1,2,'trigger signal'],['Spark plug',3,1,'in cylinder head'],['Ground 31',2,2,'coil earth(s)'],['Crank sensor',0,2,'ECU timing input']],
 [[0,1,'12V feed','red'],[2,1,'trigger / dwell','violet'],[1,3,'HT spark','orange'],[1,4,'ground','black'],[5,2,'rpm/position','green']],
 [['Coil supply pin, ignition on','≈ battery voltage','Multimeter DC V'],['Trigger pin while cranking','switching signal (scope pattern)','Oscilloscope'],['Coil primary resistance','per spec — verify in manual','Multimeter Ω']],
 ['Swap coil with another cylinder — does the misfire code move?','Check plug condition/gap before replacing coils in sets.','Oil or water in plug wells kills coils — fix the leak.'],
 ['HT voltage can give a serious shock; never hold a coil/plug lead while cranking.'],
 ['ignition coil','spark plug','coil connector','crankshaft sensor']),

dg('wire-headlights','Headlight circuit','wiring','Switch, relay/module, dip/main beam, ground',
 [['Battery + / fuses',0,0,'often L/R separate'],['Light switch',1,0,'side/dip'],['Dip/main stalk',1,2,'flash + main'],['Relay or body module',2,1,'switches load'],['Headlamp bulb / LED unit',3,0,'dip + main'],['Ground 31',3,2,'lamp earth'],['Tail / side lights 58',3,1,'']],
 [[0,3,'fused power 30','red'],[1,3,'dip request','yellow'],[2,3,'main/flash request','white'],[3,4,'dip 56b / main 56a','orange'],[3,6,'58 side lights','green'],[4,5,'earth','black']],
 [['Bulb feed pin, lights on','≈ battery voltage','Multimeter / test lamp'],['Earth pin to battery −, lights on','<0.2V drop','Multimeter DC V'],['Fuse both sides','voltage both sides = fuse OK','Test lamp']],
 ['Both sides out = switch/relay/feed; one side out = fuse/bulb/earth.','Check bulb connector for heat damage on halogen lamps.','LED/Xenon units are module controlled — scan for codes.'],
 ['Xenon ballasts produce very high voltage — do not probe HT side.','Never fit higher-wattage bulbs than the lamp is rated for.'],
 ['headlight bulb','headlight switch','light relay','headlamp unit']),

dg('wire-can-bus','CAN bus topology','wiring','CAN-H / CAN-L twisted pair, 120Ω terminators, modules',
 [['ECU (terminator 120Ω)',0,1,'end of bus'],['ABS module',1,0,''],['Instrument cluster',2,0,'gateway on some'],['Body module',2,2,''],['Diagnostic socket OBD',1,2,'pins 6 = H, 14 = L typical'],['Second terminator 120Ω',3,1,'other end of bus']],
 [[0,1,'CAN-H / CAN-L pair','orange'],[1,2,'twisted pair continues','orange'],[2,5,'to far terminator','violet'],[4,1,'diag access to bus','green'],[3,2,'stub to body module','blue']],
 [['Resistance CAN-H to CAN-L, battery disconnected','≈60Ω (two 120Ω in parallel)','Multimeter Ω'],['CAN-H voltage, bus active','≈2.5–3.5V','Multimeter / scope'],['CAN-L voltage, bus active','≈1.5–2.5V','Multimeter / scope']],
 ['≈120Ω = one terminator/open; ≈40Ω = extra terminator; 0Ω = H-L short.','Keep stubs short and pair twisted when repairing.','Scan all modules — one dead module often points to its power/earth.'],
 ['Disconnect battery before resistance tests. Never apply 12V to CAN lines.'],
 ['can bus repair wire','obd connector','terminating resistor','twisted pair cable']),

dg('wire-lambda','Lambda (oxygen) sensor','wiring','Heater circuit + signal, upstream sensor',
 [['Fuse / relay feed',0,0,'heater supply'],['Lambda sensor',2,1,'in exhaust, pre-cat'],['ECU',1,2,'reads signal'],['Ground 31',2,2,'heater + signal earth'],['Exhaust / catalyst',3,1,'sensor tip in gas flow']],
 [[0,1,'heater 12V','red'],[1,2,'signal 0.1–0.9V switching (narrowband)','green'],[2,1,'heater control (PWM, some)','blue'],[1,3,'earth','black']],
 [['Heater resistance (cold, unplugged)','typically 2–15Ω — verify spec','Multimeter Ω'],['Signal voltage, warm engine, closed loop','switching ≈0.1–0.9V (narrowband)','Scope / scan tool live data'],['Heater feed, engine running','≈ battery voltage','Multimeter DC V']],
 ['Check for exhaust leaks before the sensor — false lean readings.','Wideband (AFR) sensors test differently — identify type first.','Slow switching + high mileage = lazy sensor.'],
 ['Exhaust is burn-hot. Use correct slotted socket and penetrating oil.'],
 ['lambda sensor','oxygen sensor socket','exhaust gasket']),

dg('wire-abs-wheel','ABS wheel speed sensor','wiring','Active/passive sensor, tone ring, ABS module',
 [['ABS module',0,1,''],['Wheel speed sensor',2,1,'at hub'],['Tone / reluctor ring',3,1,'on hub or CV joint'],['Ignition feed (active type)',1,0,'some sensors'],['Ground / signal return',2,2,'']],
 [[0,1,'signal wire','green'],[1,2,'reads teeth/magnetic ring','orange'],[3,1,'supply (active)','red'],[1,4,'return','black'],[0,4,'module earth','black']],
 [['Live data wheel speeds, straight drive','all four equal','Scan tool'],['Passive sensor resistance','typically 800–2000Ω — verify spec','Multimeter Ω'],['Active sensor signal','switching current/voltage pulses','Scope']],
 ['Cracked/rusted tone ring causes drop-outs at low speed.','Check air gap and sensor seating; metal filings on tip.','Compare all four wheels before replacing the module.'],
 ['ABS faults affect braking assistance — road-test carefully after repair.'],
 ['abs sensor','wheel speed sensor','abs ring','wheel hub bearing']),

dg('wire-trailer','Trailer socket 7-pin / 13-pin','wiring','Standard pin functions — verify with tester, colours vary',
 [['Car loom / module',0,1,''],['Trailer socket',2,1,'7-pin 12N or 13-pin'],['Trailer plug',3,1,''],['Left indicator',3,0,'pin 1 (L) typical'],['Fog / reverse',3,2,'pin 2 fog (7) · pin 8 rev (13)'],['Earth 31',2,2,'pin 3 (7) · pins 3/11/13 (13)'],['Right indicator + brake + tail',1,0,'pins 4/6/5-7 typical']],
 [[0,1,'feeds per function','grey'],[1,2,'plug connection','orange'],[1,3,'indicator L','yellow'],[1,4,'fog/reverse','blue'],[1,5,'earth','black'],[6,1,'R ind / brake / tail','red']],
 [['Each pin vs earth with function on','≈ battery voltage on correct pin only','Test lamp / trailer tester'],['Earth pin to body','<0.2V drop under load','Multimeter DC V'],['13-pin permanent + (pin 9) / ignition + (pin 10)','12V present if wired for caravan','Multimeter DC V']],
 ['Use a trailer tester board — faster than a helper + trailer.','Corroded socket earth causes lamps glowing together.','CAN cars may need coding/module for trailer detection.'],
 ['Pin numbering differs 7 vs 13 pin — verify before rewiring.'],
 ['trailer socket 13 pin','trailer socket 7 pin','trailer plug','towbar wiring kit']),

dg('wire-ac-clutch','A/C compressor clutch circuit','wiring','Relay, pressure switch, ECU permission, clutch coil',
 [['Fuse / battery +',0,0,''],['A/C relay',1,0,'30/87 · 85/86'],['Pressure switch / sensor',1,2,'low/high pressure cut'],['ECU / climate module',0,2,'permission + fan'],['Compressor clutch coil',3,1,'magnetic clutch'],['Ground 31',3,2,''],['Cooling fan',2,2,'runs with A/C']],
 [[0,1,'30 fused','red'],[1,4,'87 → clutch +','orange'],[3,1,'85 coil control','blue'],[2,3,'pressure OK signal','green'],[4,5,'clutch earth','black'],[3,6,'fan command','violet']],
 [['Clutch feed, A/C on, engine running','≈ battery voltage (if pressure OK)','Multimeter DC V'],['Clutch coil resistance','typically 3–5Ω — verify spec','Multimeter Ω'],['Static refrigerant pressure','present, varies with temperature','Manifold gauges (certified)']],
 ['No feed + low pressure = leak/low gas, not an electrical fault.','Check clutch air gap if it slips when hot.','Diode across coil on some cars — test before condemning relay.'],
 ['Refrigerant work needs certification and recovery equipment — do not vent gas.'],
 ['ac compressor clutch','ac relay','pressure switch','ac compressor']),

/* ===== HOSES / TUBES ===== */
dg('hose-coolant','Coolant circuit','hoses','Engine, thermostat, radiator, heater, expansion tank',
 [['Engine block/head',0,1,'water pump driven'],['Thermostat',1,0,'opens ≈82–95°C typical'],['Radiator',3,1,'top hose in · bottom out'],['Expansion tank',2,0,'pressure cap'],['Heater matrix',1,2,'cabin heat'],['Cooling fan',3,2,'electric'],['Water pump',0,2,'belt or chain driven']],
 [[6,0,'circulates coolant','blue'],[0,1,'hot coolant out','red'],[1,2,'top hose to radiator','red'],[2,6,'bottom hose return','blue'],[0,4,'heater feed','orange'],[4,6,'heater return','violet'],[2,3,'bleed / overflow','grey'],[5,2,'airflow','green']],
 [['Top hose temperature, warm engine','hot once thermostat opens','IR thermometer'],['System pressure test','holds cap rating, no drop','Pressure tester'],['Coolant concentration','freeze protection per climate','Refractometer']],
 ['Bleed air correctly — airlocks cause overheating + no cabin heat.','Check cap seal and rating; wrong cap = boiling/coolant loss.','Oil in coolant or coolant in oil = stop, investigate head gasket/cooler.'],
 ['Never open a hot pressurised system — scalding risk. Let it cool.'],
 ['thermostat','radiator hose','water pump','expansion tank cap','coolant']),

dg('hose-turbo-boost','Turbo boost / intercooler hoses','hoses','Turbo compressor → intercooler → throttle / intake',
 [['Air filter + MAF',0,0,'clean air in'],['Turbo compressor',1,1,'boost pressure out'],['Boost hose (hot side)',2,0,''],['Intercooler',3,1,'cools charge air'],['Boost hose (cold side)',2,2,''],['Throttle / intake manifold',0,2,''],['MAP / boost sensor',1,2,'measures pressure']],
 [[0,1,'intake pipe','grey'],[1,2,'compressed air','red'],[2,3,'to intercooler','red'],[3,4,'cooled air','blue'],[4,5,'to engine','blue'],[5,6,'pressure signal','green']],
 [['Boost pressure live data vs specified','tracks target under load','Scan tool'],['Smoke test intake','no smoke escaping joints','Smoke machine'],['Hose condition','no splits, oil-softening or loose clamps','Visual / squeeze test']],
 ['Split boost hose = hiss, black smoke (diesel), limp mode.','Oil mist inside hoses is common; pools of oil = check turbo seals.','Use correct constant-tension / T-bolt clamps, not cheap jubilees.'],
 ['Boost hoses can blow off under pressure if clamps are loose — test seated.'],
 ['intercooler hose','turbo hose','hose clamp','intercooler','map sensor']),

dg('hose-vacuum-booster','Vacuum / brake booster hoses','hoses','Manifold/vacuum pump → non-return valve → servo',
 [['Intake manifold / vacuum pump',0,1,'vacuum source'],['Vacuum hose',1,1,'thick-wall'],['Non-return valve',2,1,'one-way, arrow to source'],['Brake booster (servo)',3,1,'assists pedal'],['Brake master cylinder',3,2,''],['Other vacuum users',1,2,'EGR / turbo actuator / flaps']],
 [[0,1,'vacuum','violet'],[1,2,'to valve','violet'],[2,3,'holds vacuum in servo','blue'],[3,4,'pushrod force','orange'],[0,5,'small vacuum lines','grey']],
 [['Vacuum at servo hose, engine idling','strong vacuum, typically >0.6 bar below atm. (petrol)','Vacuum gauge'],['Pedal test, engine off then start','pedal sinks slightly as vacuum builds','Foot test'],['Hold test, engine off 1 min','servo keeps vacuum reserve','Vacuum gauge']],
 ['Hard pedal = no vacuum: hose split, valve stuck, pump weak.','Hissing at pedal = servo diaphragm/valve leak.','Diesels use a vacuum pump — check its drive and oil feed.'],
 ['Brake assistance loss greatly increases stopping distance — do not road-test in traffic.'],
 ['brake booster','vacuum hose','non return valve','vacuum pump']),

dg('hose-fuel-evap','Fuel supply / return / EVAP','hoses','Tank, pump, filter, rail, purge valve, charcoal canister',
 [['Fuel tank',0,1,''],['In-tank pump + sender',1,1,''],['Fuel filter',2,0,'some in-tank only'],['Fuel rail / injectors',3,0,'pressure regulator'],['Return line',2,2,'to tank (if fitted)'],['Charcoal canister',1,2,'vapour store'],['Purge valve',3,2,'ECU controlled']],
 [[0,1,'pickup','grey'],[1,2,'supply line pressure','red'],[2,3,'filtered fuel','red'],[3,4,'excess return','blue'],[4,0,'back to tank','blue'],[0,5,'vapour line','violet'],[5,6,'purge to intake','green']],
 [['Fuel pressure at rail','per engine spec — verify in manual','Pressure gauge'],['Purge valve operation','clicks / duty cycle when commanded','Scan tool output test'],['Lines & unions','dry, no smell, no chafing','Visual + nose']],
 ['Relieve pressure before disconnecting — wrap union in cloth.','Replace single-use clips and O-rings on fuel lines.','EVAP leak codes: smoke test cap, canister and lines.'],
 ['Petrol vapour is explosive. No sparks, disconnect battery, ventilate.'],
 ['fuel filter','fuel pump','purge valve','charcoal canister','fuel hose']),

dg('hose-ac-refrigerant','A/C refrigerant loop','hoses','Compressor, condenser, expansion valve, evaporator',
 [['Compressor',0,1,'belt driven, clutch'],['Condenser',2,0,'front of radiator + fan'],['Receiver-drier / accumulator',3,0,'filter + moisture'],['Expansion valve / orifice',3,2,'pressure drop'],['Evaporator',1,2,'in dash, cools cabin air'],['Service ports H / L',2,1,'high & low side']],
 [[0,1,'hot high-pressure gas','red'],[1,2,'liquid refrigerant','orange'],[2,3,'to expansion valve','orange'],[3,4,'cold low-pressure mist','blue'],[4,0,'suction gas return','violet']],
 [['Static pressure both sides (equalised)','present, rises with ambient temp','Manifold gauges (certified)'],['Vent temperature, max cool','≈4–8°C typical healthy system','Thermometer'],['Leak check','no dye/UV traces, holds vacuum','UV lamp / nitrogen test']],
 ['Low gas = leak somewhere; find and fix, do not just top up.','Condenser blocked with debris = high pressure, poor cooling.','Replace drier whenever system opened for long.'],
 ['Refrigerant handling requires certification; never vent to atmosphere. Frostbite risk from liquid refrigerant.'],
 ['ac condenser','ac compressor','receiver drier','expansion valve','ac seal kit']),

dg('hose-pcv','PCV / crankcase breather','hoses','Crankcase vapour → oil separator → intake',
 [['Crankcase / rocker cover',0,1,'blow-by gas + oil mist'],['PCV valve / diaphragm',1,0,'metered one-way'],['Oil separator',2,1,'returns oil to sump'],['Intake manifold',3,1,'vacuum draws vapour'],['Fresh-air breather hose',1,2,'from intake pipe'],['Dipstick / oil cap seal',0,2,'must seal']],
 [[0,1,'vapour out','violet'],[1,2,'to separator','orange'],[2,3,'clean vapour to intake','green'],[2,0,'oil drain back','brown'],[4,0,'filtered fresh air in','blue']],
 [['Oil cap vacuum at idle','slight vacuum, cap sucked gently (varies)','Hand / vacuum gauge'],['Hoses condition','no splits, collapse or sludge blockage','Visual / squeeze'],['Oil consumption / leaks','excess crankcase pressure pushes seals','Visual']],
 ['Blocked PCV = oil leaks, rough idle, sludge.','Torn diaphragm = whistle, lean codes, high oil use.','Replace brittle plastic breather pipes as a set.'],
 ['Hot oil vapour — let engine cool before opening breather parts.'],
 ['pcv valve','oil separator','breather hose','rocker cover gasket']),

dg('hose-adblue','AdBlue / SCR system (diesel)','hoses','Tank, pump, injector, NOx sensors, SCR catalyst',
 [['AdBlue tank',0,1,'DEF, freezes ≈−11°C, heated'],['Pump + filter module',1,1,'pressure supply'],['Dosing line (heated)',2,0,'to injector'],['AdBlue injector',3,0,'sprays into exhaust'],['SCR catalyst',3,2,'NOx → N₂ + water'],['NOx sensors up/downstream',2,2,'measure conversion'],['DPF (upstream)',1,2,'soot filter']],
 [[0,1,'suction','blue'],[1,2,'pressurised DEF','blue'],[2,3,'dosing','violet'],[3,4,'spray + mix','orange'],[6,4,'exhaust flow','grey'],[5,4,'NOx feedback','green']],
 [['AdBlue level + quality','correct level, no contamination','Scan tool / refractometer'],['Pump pressure build-up','reaches spec on test — verify manual','Scan tool output test'],['Injector spray test','even cone, no dribble (bench, per manual)','Scan tool / visual']],
 ['Crystallised AdBlue blocks injector/lines — clean with warm water.','Never put diesel in AdBlue tank or AdBlue in diesel tank.','No-start countdown after empty — refill correct fluid only.'],
 ['AdBlue is corrosive to paint/metal — rinse spills with water. Exhaust parts burn-hot.'],
 ['adblue injector','adblue pump','nox sensor','adblue tank cap']),

/* ===== PARTS (exploded-style) ===== */
dg('parts-front-brake','Front brake assembly (exploded)','parts','Disc, pads, caliper, carrier, hub, hose',
 [['Wheel + bolts',0,0,'torque per manual'],['Brake disc',1,1,'vented typical'],['Brake pads',2,0,'inner + outer, wear sensor'],['Caliper + piston',3,1,'slides on pins'],['Caliper carrier',2,2,'bolted to knuckle'],['Wheel hub / bearing',1,2,'disc sits on flange'],['Brake hose',3,0,'flexible, to caliper'],['Guide pins + boots',3,2,'greased, free movement']],
 [[0,5,'clamps disc to hub','grey'],[5,1,'disc on flange','orange'],[2,1,'pads clamp disc faces','red'],[3,2,'piston pushes inner pad','violet'],[4,3,'caliper floats on pins','blue'],[6,3,'hydraulic pressure','green'],[7,3,'slide pins','yellow']],
 [['Disc thickness','above minimum stamped on disc','Micrometer'],['Pad thickness','replace ≈3mm or at sensor warning','Visual / gauge'],['Disc run-out','typically <0.05mm — verify spec','Dial gauge']],
 ['Clean hub flange — rust there causes judder.','Replace pads per axle, discs in pairs.','Pump pedal firm before moving the car after pad change.'],
 ['Support caliper — never hang it by the hose. Brake fluid strips paint and is hygroscopic.'],
 ['brake pads front','brake disc front','brake caliper','guide pin kit','brake hose']),

dg('parts-macpherson','MacPherson strut suspension','parts','Strut, spring, top mount, wishbone, hub, drop link',
 [['Top mount + bearing',1,0,'bolted to body turret'],['Coil spring',1,1,'compressed on strut'],['Damper / strut body',1,2,''],['Steering knuckle / hub',2,2,'clamped to strut'],['Lower wishbone',3,2,'ball joint + bushes'],['Anti-roll bar + drop link',3,0,''],['Track rod end',3,1,'steering'],['Subframe',2,0,'wishbone mounts']],
 [[0,1,'spring seat','orange'],[1,2,'spring around damper','violet'],[2,3,'clamp bolts (camber)','red'],[4,3,'ball joint','green'],[5,2,'drop link to strut','blue'],[6,3,'steers knuckle','yellow'],[7,4,'inner bushes','grey']],
 [['Damper leak / bounce test','no oil leak, settles in ≈1 bounce','Visual / push test'],['Spring condition','no broken coils, esp. ends','Visual'],['Wheel alignment after strut work','within spec','Alignment rig']],
 ['Mark camber bolt position before removal.','Broken spring ends hide in the seat — inspect with mirror.','Replace top mount bearing with strut if noisy/notchy.'],
 ['Coil springs store lethal energy — use proper compressors, never improvise.'],
 ['shock absorber front','coil spring','top mount bearing','drop link','wishbone']),

dg('parts-timing-belt','Timing belt drive','parts','Crank, cam(s), tensioner, idlers, water pump',
 [['Crankshaft sprocket',1,2,'timing mark'],['Timing belt',2,1,'teeth, direction marks'],['Camshaft sprocket(s)',2,0,'timing mark / locking pin'],['Tensioner pulley',3,1,'sets belt tension'],['Idler pulley(s)',3,2,'guide belt'],['Water pump',0,1,'often belt-driven'],['Auxiliary / injection pump sprocket',0,0,'diesel some']],
 [[0,1,'drives belt','red'],[1,2,'drives cam(s)','orange'],[3,1,'tension on belt','violet'],[4,1,'guides belt','blue'],[1,5,'drives pump','green'],[1,6,'drives aux pump','yellow']],
 [['Timing marks alignment','all marks/pins line up at TDC','Visual / locking kit'],['Belt condition','no cracks, fraying, oil contamination','Visual'],['Tensioner pointer','in window after 2 crank turns','Visual']],
 ['Replace belt + tensioner + idlers (+ pump) as a kit.','Turn engine 2 full turns by hand and re-check marks.','Oil/coolant leak onto belt = fix leak, replace belt.'],
 ['Interference engines: wrong timing bends valves. Lock crank/cam with correct tools.'],
 ['timing belt kit','water pump','tensioner pulley','crankshaft seal']),

dg('parts-clutch','Clutch assembly (exploded)','parts','Flywheel, disc, pressure plate, release bearing, hydraulics',
 [['Flywheel (DMF or solid)',0,1,'on crankshaft'],['Clutch disc',1,1,'friction plate, sprung hub'],['Pressure plate',2,1,'bolted to flywheel'],['Release bearing',3,1,'pushes diaphragm fingers'],['Gearbox input shaft',3,2,'splines into disc hub'],['Clutch master cylinder',0,0,'pedal hydraulics'],['Slave cylinder / CSC',2,2,'often concentric'],['Pilot bearing (some)',1,2,'in crank/flywheel']],
 [[0,1,'friction face','red'],[1,2,'clamped between','orange'],[2,0,'bolts + dowels','grey'],[3,2,'releases clamp','violet'],[4,1,'drives gearbox','green'],[5,6,'hydraulic line','blue'],[6,3,'moves bearing','yellow']],
 [['Clutch slip test','rpm rises without speed in high gear','Road test'],['Bite point / pedal feel','smooth, no judder or drag','Pedal test'],['DMF play','within spec — verify manual','Dial gauge / hand check']],
 ['Centre disc with alignment tool before tightening plate evenly.','Replace CSC/release bearing with clutch — labour is the cost.','Oil on disc = fix crank/gearbox seal, replace disc.'],
 ['Gearbox is heavy — use a transmission jack, never support by hand alone.'],
 ['clutch kit','dual mass flywheel','clutch slave cylinder','release bearing']),

dg('parts-exhaust-dpf','Exhaust & DPF system','parts','Manifold, turbo, DPF, sensors, silencers',
 [['Exhaust manifold',0,0,''],['Turbocharger',1,0,''],['DPF / catalyst',2,1,'soot filter + cat'],['Differential pressure sensor',2,0,'hoses to DPF in/out'],['Temperature sensors',3,0,'before/after DPF'],['Lambda / NOx sensor',1,2,''],['Middle + rear silencer',3,2,''],['Flexi pipe + mounts',0,2,'rubber hangers']],
 [[0,1,'exhaust gas','red'],[1,2,'to DPF','orange'],[3,2,'pressure difference','blue'],[4,2,'temp monitoring','violet'],[5,2,'gas sensing','green'],[2,6,'cleaned gas out','grey'],[7,2,'flex + hangers','yellow']],
 [['DPF differential pressure, idle','low, typically <10–20 mbar clean (varies)','Scan tool live data'],['Soot / ash load values','within limits, regen completes','Scan tool'],['Sensor hoses','not split, blocked or melted','Visual']],
 ['Failed regens often caused by thermostat, glow plugs or short trips.','Check pressure-sensor hoses before replacing DPF.','Ash cannot regen away — professional clean or replace.'],
 ['DPF regeneration exhaust exceeds 600°C — keep clear, no flammables nearby.'],
 ['dpf filter','differential pressure sensor','exhaust temperature sensor','exhaust mount']),

dg('parts-radiator-fan','Radiator / thermostat / fan module','parts','Radiator, fan shroud, hoses, thermostat housing',
 [['Radiator core',2,1,'aluminium/plastic tanks'],['Fan + shroud',3,1,'electric, 1–2 fans'],['Top hose',1,0,'from thermostat'],['Bottom hose',1,2,'to water pump'],['Thermostat housing',0,1,'thermostat inside'],['Expansion tank',3,0,'cap + level sensor'],['AC condenser (in front)',2,0,'shares airflow'],['Radiator mounts',2,2,'rubber bushes']],
 [[4,2,'hot coolant via top hose','red'],[0,2,'inlet','red'],[2,1,'bottom hose return','blue'],[1,2,'pulls air through core','green'],[5,2,'bleed + expansion','grey'],[6,2,'airflow path','violet'],[7,2,'isolates vibration','yellow']],
 [['Fan operation, AC on / temp high','fan runs, both speeds if fitted','Visual / scan tool'],['Radiator core condition','fins clear, no leaks at tank seams','Visual / pressure test'],['Thermostat opening','top hose heats suddenly at opening temp','IR thermometer']],
 ['Flush system when replacing radiator; correct coolant type.','Check fan resistor/module if only high speed works.','Bleed air fully after refill.'],
 ['Hot pressurised coolant scalds. Fans can start unexpectedly.'],
 ['radiator','cooling fan','thermostat housing','radiator hose','expansion tank']),

dg('parts-wheel-hub','Wheel hub & bearing','parts','Hub flange, bearing unit, knuckle, CV joint, ABS sensor',
 [['Wheel + bolts',0,0,''],['Brake disc',1,0,'on hub flange'],['Hub flange',1,1,'wheel studs/bolts'],['Wheel bearing unit',2,1,'pressed or bolt-on'],['Steering knuckle',3,1,'bearing housing'],['CV joint + driveshaft',3,2,'hub nut clamps bearing'],['ABS sensor',2,0,'reads encoder ring'],['Hub nut',0,2,'high torque, single-use often']],
 [[0,2,'bolted to flange','grey'],[1,2,'centred on flange','orange'],[2,3,'pressed into bearing','red'],[3,4,'in knuckle','violet'],[5,2,'splines + clamp','green'],[6,3,'speed signal','blue'],[7,5,'clamps assembly','yellow']],
 [['Bearing play, wheel rocked 12–6 o\u2019clock','no play, no roughness spinning','Hand test'],['Noise road test','hum changes when cornering loads side','Road test'],['Hub nut torque','per manual, new nut if specified','Torque wrench']],
 ['Press bearing by outer race into knuckle, inner race for hub.','Magnetic encoder ring side faces ABS sensor — check marking.','Torque hub nut with wheel on ground per procedure.'],
 ['Never drive with loose hub nut — bearing can separate.'],
 ['wheel bearing kit','wheel hub','hub nut','abs sensor','cv joint'])
];

/* ---------------- SVG generation ---------------- */
function wrapLabel(s,max){
  const words=String(s).split(/\s+/),lines=[];let cur='';
  for(const w of words){ if((cur+' '+w).trim().length>max&&cur){lines.push(cur);cur=w;} else cur=(cur+' '+w).trim(); }
  if(cur)lines.push(cur); return lines.slice(0,3);
}
function diagramSvg(d){
  const W=760,H=430,BW=164,BH=66;
  const pos=n=>({x:14+n.col*186,y:64+n.row*112});
  let s='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="'+esc(GENERIC+': '+d.title)+'" xmlns="http://www.w3.org/2000/svg" style="max-width:760px;height:auto;display:block;background:#101820;border:1px solid #27394c;border-radius:12px">';
  s+='<text x="14" y="26" fill="#e8eef4" font-size="17" font-weight="700" font-family="system-ui,sans-serif">'+esc(d.title)+'</text>';
  s+='<text x="14" y="46" fill="#ffcf7d" font-size="12" font-weight="700" font-family="system-ui,sans-serif">'+esc(GENERIC)+' · colours/pins vary — verify in manual</text>';
  for(const e of d.edges){
    const a=pos(d.nodes[e.from]),b=pos(d.nodes[e.to]);
    const x1=a.x+BW/2,y1=a.y+BH/2,x2=b.x+BW/2,y2=b.y+BH/2;
    const col=WIRE_COLOURS[e.color]||'#8fa4b8';
    s+='<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+col+'" stroke-width="3" stroke-linecap="round" opacity="0.9"/>';
    s+='<circle cx="'+x2+'" cy="'+y2+'" r="4" fill="'+col+'"/>';
    if(e.label){
      const mx=(x1+x2)/2,my=(y1+y2)/2-5;
      s+='<text x="'+mx+'" y="'+my+'" text-anchor="middle" fill="#dbe7f2" font-size="10.5" font-family="system-ui,sans-serif" style="paint-order:stroke" stroke="#101820" stroke-width="3.5">'+esc(e.label)+'</text>';
    }
  }
  d.nodes.forEach((n,i)=>{
    const p=pos(n),lines=wrapLabel(n.label,20);
    s+='<g><rect x="'+p.x+'" y="'+p.y+'" width="'+BW+'" height="'+BH+'" rx="10" fill="#1b2836" stroke="#3d5875" stroke-width="1.5"/>';
    s+='<circle cx="'+(p.x+13)+'" cy="'+(p.y+13)+'" r="8" fill="#1f7a3d"/><text x="'+(p.x+13)+'" y="'+(p.y+17)+'" text-anchor="middle" fill="#fff" font-size="10" font-weight="700" font-family="system-ui,sans-serif">'+(i+1)+'</text>';
    lines.forEach((ln,j)=>{s+='<text x="'+(p.x+BW/2)+'" y="'+(p.y+24+j*14)+'" text-anchor="middle" fill="#e8eef4" font-size="12.5" font-weight="600" font-family="system-ui,sans-serif">'+esc(ln)+'</text>';});
    if(n.sub)s+='<text x="'+(p.x+BW/2)+'" y="'+(p.y+BH-6)+'" text-anchor="middle" fill="#9db1c4" font-size="9.5" font-family="system-ui,sans-serif">'+esc(n.sub)+'</text>';
    s+='</g>';
  });
  s+='<text x="14" y="'+(H-10)+'" fill="#8fa4b8" font-size="10.5" font-family="system-ui,sans-serif">'+esc(d.system)+'</text></svg>';
  return s;
}
DIAGRAMS.forEach(d=>{d.svg=diagramSvg(d);});

/* ---------------- fuse-box templates (examples only) ---------------- */
function fuseSvg(t){
  const cols=t.cols,cellW=86,cellH=62,pad=14,head=58;
  const rows=Math.ceil(t.slots.length/cols);
  const W=pad*2+cols*cellW,H=head+rows*cellH+30;
  let s='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="'+esc(GENERIC+' fuse box layout: '+t.title)+'" xmlns="http://www.w3.org/2000/svg" style="max-width:'+W+'px;height:auto;display:block;background:#101820;border:1px solid #27394c;border-radius:12px">';
  s+='<text x="'+pad+'" y="24" fill="#e8eef4" font-size="15" font-weight="700" font-family="system-ui,sans-serif">'+esc(t.title)+'</text>';
  s+='<text x="'+pad+'" y="43" fill="#ffcf7d" font-size="11" font-weight="700" font-family="system-ui,sans-serif">'+esc(GENERIC)+' · assignments are EXAMPLES ONLY</text>';
  t.slots.forEach((sl,i)=>{
    const x=pad+(i%cols)*cellW,y=head+Math.floor(i/cols)*cellH;
    const isRelay=sl.type==='relay';
    const fill=isRelay?'#33475c':(AMP_COLOURS[String(sl.amps)]||'#8fa4b8');
    const dark=['25','80','20','5'].includes(String(sl.amps))&&!isRelay;
    s+='<g><rect x="'+(x+4)+'" y="'+(y+4)+'" width="'+(cellW-8)+'" height="'+(cellH-10)+'" rx="8" fill="'+fill+'" stroke="#0b0f14" stroke-width="1.5"/>';
    s+='<text x="'+(x+cellW/2)+'" y="'+(y+26)+'" text-anchor="middle" fill="'+(dark?'#1a2430':'#ffffff')+'" font-size="13" font-weight="800" font-family="system-ui,sans-serif">'+esc(sl.slot)+'</text>';
    s+='<text x="'+(x+cellW/2)+'" y="'+(y+43)+'" text-anchor="middle" fill="'+(dark?'#1a2430':'#ffffff')+'" font-size="10.5" font-family="system-ui,sans-serif">'+(isRelay?'RELAY':esc(sl.amps)+'A')+'</text></g>';
  });
  s+='<text x="'+pad+'" y="'+(H-8)+'" fill="#8fa4b8" font-size="10.5" font-family="system-ui,sans-serif">Verify every slot on the fuse-box lid / manual for the exact car.</text></svg>';
  return s;
}
const fs=(slot,type,amps,example)=>({slot,type,amps,example:example+' — EXAMPLE ONLY, verify'});
const FUSE_TEMPLATES=[
 {id:'fuse-engine-bay',title:'Engine-bay fuse & relay box',location:'engine bay',cols:4,
  description:'Typical under-bonnet box: standard blade fuses plus cube relays. Layout, slot count and assignments differ per car.',
  slots:[fs('F1','blade',15,'engine ECU'),fs('F2','blade',10,'injectors / coils'),fs('F3','blade',20,'fuel pump'),fs('F4','blade',30,'cooling fan'),
         fs('F5','blade',15,'headlights'),fs('F6','blade',10,'ABS module'),fs('F7','blade',7.5,'alternator sense'),fs('F8','blade',20,'A/C clutch + fan'),
         fs('F9','blade',15,'horn'),fs('F10','blade',10,'lambda heater'),fs('F11','blade',25,'wiper motor'),fs('F12','blade',5,'diagnostic socket'),
         fs('R1','relay',null,'fuel pump relay'),fs('R2','relay',null,'cooling fan relay'),fs('R3','relay',null,'starter relay'),fs('R4','relay',null,'A/C clutch relay')]},
 {id:'fuse-cabin',title:'Cabin / dash mini-blade box',location:'cabin/dash',cols:4,
  description:'Typical interior box (dash end, glovebox or under steering column): mini blade fuses for body electrics.',
  slots:[fs('F1','blade',10,'instrument cluster'),fs('F2','blade',15,'cigarette lighter / 12V socket'),fs('F3','blade',10,'radio / infotainment'),fs('F4','blade',20,'central locking'),
         fs('F5','blade',15,'interior lights'),fs('F6','blade',10,'brake lights'),fs('F7','blade',15,'rear wiper'),fs('F8','blade',20,'electric windows front'),
         fs('F9','blade',20,'electric windows rear'),fs('F10','blade',10,'airbag module'),fs('F11','blade',7.5,'mirror adjustment'),fs('F12','blade',15,'heated rear window'),
         fs('F13','blade',10,'washer pump'),fs('F14','blade',5,'OBD / gateway'),fs('F15','blade',15,'seat heating'),fs('F16','blade',10,'spare / accessory')]},
 {id:'fuse-battery-top',title:'Battery-top maxi-fuse box',location:'engine bay',cols:3,
  description:'High-current maxi fuses on or beside the battery for starter, alternator, EPS, glow plugs and main feeds.',
  slots:[fs('F1','maxi',80,'main vehicle feed'),fs('F2','maxi',60,'electric power steering'),fs('F3','maxi',50,'glow plug module (diesel)'),
         fs('F4','maxi',40,'cooling fan main'),fs('F5','maxi',60,'ABS pump motor'),fs('F6','maxi',40,'cabin fuse box feed'),
         fs('F7','blade',30,'starter solenoid feed'),fs('F8','blade',20,'alternator B+ sense'),fs('F9','blade',15,'battery sensor / IBS')]}
];
FUSE_TEMPLATES.forEach(t=>{t.svg=fuseSvg(t);});

/* ---------------- search-link builders (pure) ---------------- */
function fuseSearchLinks(make,model,year,location){
  const car=[make,model,year].map(x=>String(x??'').trim()).filter(Boolean).join(' ');
  const loc=String(location??'').trim();
  const base=(car?car+' ':'')+'fuse box diagram'+(loc?' '+loc:'');
  const g=q=>'https://www.google.com/search?q='+encodeURIComponent(q);
  const note='Verify exact year / engine / trim'+(car?' for '+car:' — add make & model for better results')+'.';
  return [
    {name:'Opinautos fuse box (Google site search)',url:g('site:opinautos.com '+base),note},
    {name:'Opinautos fuse box search (Google)',url:g('opinautos '+base),note},
    {name:'Fuse-box.info (Google site search)',url:g('site:fuse-box.info '+base),note},
    {name:'StartMyCar fuse box (Google site search)',url:g('site:startmycar.com '+base),note},
    {name:"Owner's manual fuse box (Google)",url:g((car?car+' ':'')+"owner's manual fuse box location pdf"),note}
  ];
}
function partsSearchLinks(part,carLabel){
  const q=[String(part??'').trim(),String(carLabel??'').trim()].filter(Boolean).join(' ');
  if(!String(part??'').trim())return [];
  const enc=encodeURIComponent(q);
  const g=site=>'https://www.google.com/search?q='+encodeURIComponent('site:'+site+' '+q);
  const note='Check fitment for exact year/engine before ordering.';
  return [
    {name:'AUTODOC (Google site search)',url:g('autodoc.nl'),note},
    {name:'Winparts (Google site search)',url:g('winparts.nl'),note},
    {name:'Mister-Auto (Google site search)',url:g('mister-auto.nl'),note},
    {name:'eBay NL',url:'https://www.ebay.nl/sch/i.html?_nkw='+enc,note},
    {name:'bol.com',url:'https://www.bol.com/nl/nl/s/?searchtext='+enc,note},
    {name:'Marktplaats',url:'https://www.marktplaats.nl/q/'+enc+'/',note}
  ];
}
function activeVehicle(){
  try{
    const raw=localStorage.getItem('mecano_active_vehicle_v1');
    if(!raw)return{label:'',make:'',model:'',year:''};
    try{
      const v=JSON.parse(raw);
      if(v&&typeof v==='object'){
        const label=String(v.label||v.carLabel||[v.year,v.make,v.model].filter(Boolean).join(' ')||'').trim();
        return{label,make:String(v.make||''),model:String(v.model||''),year:String(v.year||'')};
      }
    }catch(e){/* plain string */}
    return{label:String(raw).trim(),make:'',model:'',year:''};
  }catch(e){return{label:'',make:'',model:'',year:''};}
}

/* ---------------- UI ---------------- */
const CATEGORIES=[['all','All'],['wiring','Wiring'],['hoses','Hoses/Tubes'],['parts','Parts'],['fuse','Fuse box']];
function renderDiagrams(container){
  if(!container||typeof document==='undefined')return;
  const car=activeVehicle();
  let category='all',selectedId=DIAGRAMS[0].id,query='';
  container.innerHTML=
  '<style>.md-stage svg{width:100%}@media print{.md-noprint{display:none!important}}</style>'
  +'<div class="card" style="border-color:#713f12"><strong>⚠️ '+esc(GENERIC)+'</strong><br>'+esc(VERIFY)
  +' These are original generic templates for understanding a system — not a substitute for the official manual. Airbag &amp; HV (EV/hybrid orange cables): do not probe — specialist only.</div>'
  +'<div class="md-noprint"><label>Search diagrams<input class="md-search" type="search" placeholder="fan relay · coolant · brake · CAN…" autocomplete="off"></label>'
  +'<div class="chips md-chips" role="group" aria-label="Diagram category">'
  +CATEGORIES.map(c=>'<button type="button" data-cat="'+c[0]+'" aria-pressed="'+(c[0]==='all')+'">'+esc(c[1])+'</button>').join('')
  +'</div><label>Diagram<select class="md-select" aria-label="Choose diagram"></select></label>'
  +'<p class="muted md-count" aria-live="polite"></p></div>'
  +'<div class="md-diagram"></div>'
  +'<div class="md-fuse"></div>';
  const $=sel=>container.querySelector(sel);
  const select=$('.md-select'),stage=$('.md-diagram'),fuseBox=$('.md-fuse');

  function filtered(){
    const q=query.trim().toLowerCase();
    return DIAGRAMS.filter(d=>(category==='all'||d.category===category)
      &&(!q||(d.title+' '+d.system+' '+d.category+' '+d.parts.join(' ')).toLowerCase().includes(q)));
  }
  function drawStage(){
    const list=filtered();
    select.innerHTML=list.map(d=>'<option value="'+esc(d.id)+'">'+esc(d.title)+' ('+esc(d.category)+')</option>').join('')
      ||'<option value="">No diagram matches</option>';
    if(!list.some(d=>d.id===selectedId))selectedId=list.length?list[0].id:'';
    select.value=selectedId;
    $('.md-count').textContent=list.length+' generic diagram(s)'+(car.label?' · active vehicle: '+car.label:'');
    const showFuse=(category==='all'||category==='fuse');
    fuseBox.style.display=showFuse?'':'none';
    stage.style.display=(category==='fuse')?'none':'';
    select.closest('label').style.display=(category==='fuse')?'none':'';
    const d=DIAGRAMS.find(x=>x.id===selectedId);
    if(!d){stage.innerHTML='<div class="card">No diagram matches — clear the search.</div>';return;}
    stage.innerHTML=
      '<div class="card"><h3>'+esc(d.title)+'</h3><p class="source">'+esc(GENERIC)+' · '+esc(d.system)+'</p>'
      +'<div class="md-stage">'+d.svg+'</div>'
      +'<p class="muted">Wire colours shown are typical examples only: '
      +Object.keys(WIRE_COLOURS).map(k=>'<span class="badge"><span style="color:'+WIRE_COLOURS[k]+'">●</span> '+esc(k)+'</span>').join(' ')
      +'</p><button type="button" class="primary md-print md-noprint">🖨️ Print diagram</button></div>'
      +'<div class="card"><h3>Test points</h3><table><tr><th>Point</th><th>Expected (generic)</th><th>Tool</th></tr>'
      +d.testPoints.map(t=>'<tr><td>'+esc(t.point)+'</td><td>'+esc(t.expected)+'</td><td>'+esc(t.tool)+'</td></tr>').join('')
      +'</table></div>'
      +'<div class="card"><h3>Checks</h3><ol>'+d.checks.map(c=>'<li>'+esc(c)+'</li>').join('')+'</ol>'
      +'<h3>⚠️ Safety</h3><ul>'+d.warnings.map(w=>'<li class="warn">'+esc(w)+'</li>').join('')+'</ul></div>'
      +'<div class="card md-noprint"><h3>Find parts'+(car.label?' for '+esc(car.label):'')+'</h3>'
      +'<div class="chips">'+d.parts.map(p=>'<button type="button" class="md-part" data-part="'+esc(p)+'">🔎 '+esc(p)+'</button>').join('')+'</div>'
      +'<div class="md-partlinks" aria-live="polite"></div></div>';
    stage.querySelector('.md-print').addEventListener('click',()=>window.print());
    stage.querySelectorAll('.md-part').forEach(btn=>btn.addEventListener('click',()=>{
      const links=partsSearchLinks(btn.getAttribute('data-part'),car.label);
      stage.querySelector('.md-partlinks').innerHTML='<p><strong>'+esc(btn.getAttribute('data-part'))+'</strong>'
        +(car.label?' · '+esc(car.label):' · set an active vehicle for fitment search')+'</p><ul>'
        +links.map(l=>'<li><a href="'+esc(l.url)+'" target="_blank" rel="noopener">'+esc(l.name)+' ↗</a> <span class="muted">'+esc(l.note)+'</span></li>').join('')
        +'</ul>';
    }));
  }

  /* fuse section */
  const ampRows=Object.keys(AMP_COLOURS).map(a=>'<span class="badge"><span style="color:'+AMP_COLOURS[a]+'">■</span> '+esc(a)+'A</span>').join(' ');
  fuseBox.innerHTML=
    '<div class="card"><h3>⚡ Fuse box — generic templates + exact-car sources</h3>'
    +'<p class="source">'+esc(GENERIC)+'. Slot assignments below are EXAMPLES ONLY. '+esc(VERIFY)+'</p>'
    +'<div class="row"><label>Make<input class="md-fmake" placeholder="Volkswagen" value="'+esc(car.make)+'"></label>'
    +'<label>Model<input class="md-fmodel" placeholder="Golf" value="'+esc(car.model)+'"></label>'
    +'<label>Year<input class="md-fyear" inputmode="numeric" placeholder="2018" value="'+esc(car.year)+'"></label></div>'
    +'<label>Fuse box location<select class="md-floc"><option value="engine bay">Engine bay</option>'
    +'<option value="cabin dash">Cabin / dash</option><option value="boot trunk">Boot / trunk</option>'
    +'<option value="glovebox">Glovebox</option></select></label>'
    +'<button type="button" class="primary md-fsearch">🔎 Search exact fuse box sources</button>'
    +'<div class="md-flinks" aria-live="polite"></div>'
    +'<p class="muted">Blade fuse amp colours (standard): '+ampRows+'<br>Rule: replace with the SAME amp rating. A bigger fuse can melt the wire before it blows.</p></div>'
    +FUSE_TEMPLATES.map((t,i)=>'<details class="card"'+(i===0?' open':'')+'><summary><strong>'+esc(t.title)+'</strong> — '+esc(GENERIC)+'</summary>'
      +'<p class="muted">'+esc(t.description)+' Typical location: '+esc(t.location)+'.</p>'
      +'<div class="md-stage">'+t.svg+'</div>'
      +'<table><tr><th>Slot</th><th>Type</th><th>Amps</th><th>Assignment</th></tr>'
      +t.slots.map(sl=>'<tr><td><strong>'+esc(sl.slot)+'</strong></td><td>'+esc(sl.type)+'</td><td>'
        +(sl.amps?'<span style="color:'+esc(AMP_COLOURS[String(sl.amps)]||'#fff')+'">■</span> '+esc(sl.amps)+'A':'—')
        +'</td><td>'+esc(sl.example)+'</td></tr>').join('')
      +'</table></details>').join('');
  fuseBox.querySelector('.md-fsearch').addEventListener('click',()=>{
    const make=fuseBox.querySelector('.md-fmake').value,model=fuseBox.querySelector('.md-fmodel').value,
          year=fuseBox.querySelector('.md-fyear').value,loc=fuseBox.querySelector('.md-floc').value;
    const links=fuseSearchLinks(make,model,year,loc);
    const carTxt=[make,model,year].map(x=>x.trim()).filter(Boolean).join(' ');
    fuseBox.querySelector('.md-flinks').innerHTML='<p>Exact-car sources'+(carTxt?' for <strong>'+esc(carTxt)+'</strong>':'')
      +' — open and verify exact year/engine/trim before trusting any slot:</p><ul>'
      +links.map(l=>'<li><a href="'+esc(l.url)+'" target="_blank" rel="noopener">'+esc(l.name)+' ↗</a> <span class="muted">'+esc(l.note)+'</span></li>').join('')
      +'</ul>';
  });

  $('.md-search').addEventListener('input',e=>{query=e.target.value;if(category==='fuse')category='all',syncChips();drawStage();});
  function syncChips(){container.querySelectorAll('.md-chips button').forEach(b=>{
    const on=b.getAttribute('data-cat')===category;
    b.setAttribute('aria-pressed',String(on));b.classList.toggle('active',on);});}
  container.querySelectorAll('.md-chips button').forEach(b=>b.addEventListener('click',()=>{
    category=b.getAttribute('data-cat');syncChips();drawStage();
    if(category==='fuse')fuseBox.scrollIntoView({behavior:'smooth',block:'start'});
  }));
  select.addEventListener('change',()=>{selectedId=select.value;drawStage();});
  syncChips();drawStage();
}

const api={DIAGRAMS,FUSE_TEMPLATES,renderDiagrams,fuseSearchLinks,partsSearchLinks,diagramSvg,AMP_COLOURS,WIRE_COLOURS};
if(typeof module!=='undefined'&&module.exports){module.exports=api;}
if(typeof window!=='undefined'){window.MecanoDiagrams=api;}
})();
