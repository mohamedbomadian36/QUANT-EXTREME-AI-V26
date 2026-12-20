'use strict';
/* MecanoData inject22 (v22) — LOCAL ONLY, no network, nothing sent anywhere.
   ⛽ Fuel & injection pro generic guide (GENERIC — NOT OEM).
   Petrol (tank, in-tank pump/PWM, filter, GDI high-pressure pump,
   rail, MPI vs GDI injectors, evap purge), diesel common rail
   (lift pump, filter/water separator, CP pump, rail pressure,
   piezo/solenoid injectors, leak-off, priming, misfuel), fuel
   contamination, injector testing concepts, fuel trims / rail
   pressure diagnosis logic, hard-start / cutting-out checklist
   and safety. Every value is GENERIC—VERIFY: fuel pressures,
   injector flow/coding, test limits, torques, seal parts and
   procedures only from the official manual for the exact car.
   This guide never invents an OEM specification — calculators
   only convert or compare numbers the user enters. Parent
   integration: tab id inject22, root element id inject22Root,
   window.MecanoInject22.renderInject22(rootEl). State lives in
   localStorage key mecano_inject22_v1 (this device only). Pure
   helpers first (tested in Node by test-inject22.mjs); DOM
   rendering is defensive (guarded localStorage, esc() on all
   user text). */
(function () {

var INJECT_KEY = 'mecano_inject22_v1';
var TAB_ID = 'inject22';
var ROOT_ID = 'inject22Root';
var GENERIC = 'GENERIC — NOT OEM';

function part(id, en, darija, note) {
  return { id: id, en: en, darija: darija, note: note };
}

/* ---------------- petrol fuel system overview ---------------- */

var PETROL = [
  part('petrol-tank', 'Fuel tank, sender and vapour space concept',
    'خزان البنزين وحساس المستوى',
    'GENERIC—VERIFY: the tank stores fuel, the sender reports ' +
    'level to the gauge/ECU, and the vapour space above the fuel ' +
    'is managed by the evap system, not vented freely. A wrong ' +
    'gauge reading, fuel smell, or hiss at the cap points to ' +
    'sender, venting/evap or leak checks per manual — never ' +
    'judge actual fuel quantity by the gauge alone on a no-start.'),
  part('petrol-in-tank-pump', 'In-tank electric fuel pump (low-pressure supply)',
    'مضخة البنزين داخل الخزان',
    'GENERIC—VERIFY: on most petrol cars an electric pump in ' +
    'the tank (often inside a swirl-pot/module with sender and ' +
    'filter) supplies fuel forward and is cooled/lubricated by ' +
    'the fuel around it. Running very low repeatedly, dirt, or ' +
    'low voltage can shorten its life. Prime noise, current draw ' +
    'and delivered pressure/volume are tested only by the manual ' +
    'method and values for the exact car.'),
  part('petrol-pump-pwm', 'Pump control: relay on/off vs PWM demand control',
    'التحكم في المضخة بالريلاي ولا PWM',
    'GENERIC—VERIFY: older systems run the pump at full speed ' +
    'through a relay whenever the engine cranks/runs; many newer ' +
    'systems drive it with PWM (pulse-width modulation) through ' +
    'a pump control module, varying speed to hold a target ' +
    'low-side pressure and save energy/heat. A PWM pump can ' +
    'look "slow" at idle by design — check commanded vs actual ' +
    'and module power/ground before condemning the pump. Verify in the manual for the exact car.'),
  part('petrol-filter', 'Petrol fuel filter concept',
    'فلتر البنزين',
    'GENERIC—VERIFY: the filter protects pump, rail and ' +
    'injectors from tank dirt/rust. It may be an external ' +
    'in-line canister or inside the tank module with no separate ' +
    'service interval. A blocked filter typically starves the ' +
    'engine under load first. Replacement interval, flow ' +
    'direction and depressurising steps are manual-only.'),
  part('petrol-returnless', 'Return vs returnless layout and pressure regulation',
    'نظام برجوع ولا بلا رجوع',
    'GENERIC—VERIFY: return systems send excess fuel from a ' +
    'rail regulator back to the tank; returnless systems regulate ' +
    'in/near the tank module and have one feed line to the rail. ' +
    'Regulation may be mechanical, vacuum-referenced, or fully ' +
    'electronic with a pressure sensor. Identify the exact layout ' +
    'before testing — the same symptom means different things. Verify in the manual for the exact car.'),
  part('petrol-gdi-hp-pump', 'GDI high-pressure pump concept (cam-driven)',
    'مضخة الضغط العالي GDI',
    'GENERIC—VERIFY: direct-injection petrol (GDI/FSI/TSI-type ' +
    'concepts) adds a cam-driven high-pressure pump fed by the ' +
    'in-tank pump; it raises fuel to rail pressure far above the ' +
    'low side, controlled by a metering/quantity valve. A worn ' +
    'cam follower/lobe, low low-side supply, or metering fault ' +
    'shows as rail pressure failing under load. All pressures ' +
    'and follower inspection rules are manual-only.'),
  part('petrol-rail', 'Fuel rail and rail pressure sensor concept',
    'سكة الوقود وحساس الضغط',
    'GENERIC—VERIFY: the rail is a pressure reservoir feeding ' +
    'all injectors evenly; a rail pressure sensor lets the ECU ' +
    'compare desired vs actual pressure and control pump/' +
    'metering. Leaks at rail joints, a lying sensor, or air in ' +
    'the system disturb every cylinder at once. Never open a ' +
    'pressurised rail — depressurise by the manual procedure.'),
  part('petrol-mpi-vs-gdi', 'MPI vs GDI injectors: where the fuel is sprayed',
    'الفرق بين MPI و GDI',
    'GENERIC—VERIFY: MPI (port) injectors spray into the inlet ' +
    'port before the valve at comparatively low pressure; GDI ' +
    'injectors spray straight into the cylinder at much higher ' +
    'pressure with precise multiple pulses. GDI injectors, seals ' +
    'and removal tools are not interchangeable with MPI parts, ' +
    'and GDI tips face combustion deposits and heat. Exact ' +
    'pressures/flows are manual-only.'),
  part('petrol-evap-purge', 'Evap purge: charcoal canister and purge valve',
    'نظام بخار البنزين وصمام التطهير',
    'GENERIC—VERIFY: fuel vapour from the tank is stored in a ' +
    'charcoal canister and later drawn into the inlet through a ' +
    'purge valve when the ECU commands it. A purge valve stuck ' +
    'open can cause rich running, hard hot start after refuelling ' +
    'and rough idle; stuck closed or leaking hoses cause evap ' +
    'fault codes and fuel smell. Test by manual method only.'),
  part('petrol-low-fuel', 'Running on empty, pickup and cornering starvation',
    'السير بالخزان خاوي تقريبا',
    'GENERIC—VERIFY: with very low fuel, cornering/braking/ ' +
    'slopes can uncover the pickup so the pump draws air: ' +
    'cutting out that recovers on the flat, worse on bends, is ' +
    'a classic generic clue. Confirm real fuel quantity first ' +
    'on any cutting-out complaint — a lying gauge has fooled ' +
    'many diagnoses. Verify in the manual for the exact car.')
];

/* ---------------- diesel common rail overview ---------------- */

var DIESEL = [
  part('diesel-lift-pump', 'Diesel lift / supply pump concept',
    'مضخة التغذية في الديزل',
    'GENERIC—VERIFY: the low-pressure side must deliver clean, ' +
    'air-free diesel to the high-pressure pump. Depending on ' +
    'design that is an electric in-tank/in-line lift pump, a ' +
    'mechanical gear pump inside the CP pump, or both. Weak ' +
    'supply or air ingress starves the rail under load and ' +
    'causes long cranking. Supply pressure/volume tests and ' +
    'values are manual-only.'),
  part('diesel-filter-water', 'Diesel filter and water separator',
    'فلتر الديزل وفاصل الماء',
    'GENERIC—VERIFY: the diesel filter traps dirt and separates ' +
    'water, often with a drain and sometimes a water-in-fuel ' +
    'sensor/heater. Water or dirt reaching the CP pump and ' +
    'injectors can destroy them, because diesel also lubricates ' +
    'those parts. Drain/replace by the manual schedule and ' +
    'procedure, prime correctly afterwards, and investigate ' +
    'where any water came from.'),
  part('diesel-cp-pump', 'Common-rail high-pressure (CP) pump concept',
    'مضخة الضغط العالي CP',
    'GENERIC—VERIFY: the CP pump is engine-driven and raises ' +
    'diesel to very high rail pressure, metered by a quantity/' +
    'suction control valve under ECU command. It depends on ' +
    'clean diesel for lubrication: petrol contamination, water ' +
    'or running dry can cause rapid wear and metal debris ' +
    'through the whole system. Never crank endlessly on a dry/' +
    'air-filled system — prime per manual.'),
  part('diesel-rail-pressure', 'Rail pressure concept: desired vs actual',
    'ضغط السكة: المطلوب مقابل الحقيقي',
    'GENERIC—VERIFY: the ECU sets a desired rail pressure for ' +
    'speed/load/temperature and controls metering (and on some ' +
    'systems a rail pressure regulator) while a sensor reports ' +
    'actual. Diagnosis compares desired vs actual during ' +
    'cranking and under load: low actual points to supply, ' +
    'leak-off, metering or pump; the numbers themselves and ' +
    'test limits are manual-only for the exact engine.'),
  part('diesel-injectors-types', 'Piezo vs solenoid diesel injectors',
    'حاقنات بيزو ولا سولينويد',
    'GENERIC—VERIFY: solenoid injectors open by an electromagnet ' +
    'acting on a valve; piezo injectors use a crystal stack for ' +
    'very fast, precise multiple injections. They need different ' +
    'drive voltages/strategies and are not interchangeable. ' +
    'Electrical tests, coding and removal/seal procedures are ' +
    'manual-only — do not apply battery voltage to an injector ' +
    'to "test" it.'),
  part('diesel-leak-off', 'Injector return / leak-off concept',
    'رجوع الحاقنات leak-off',
    'GENERIC—VERIFY: a controlled amount of diesel returns from ' +
    'each injector to the tank via leak-off pipes; it lubricates/' +
    'cools and is part of how the injector works. One injector ' +
    'returning far more than the others can drop rail pressure, ' +
    'especially hot cranking. Comparison is relative between ' +
    'cylinders under identical conditions — absolute limits are ' +
    'manual-only.'),
  part('diesel-priming', 'Priming / bleeding air after filter change',
    'تعمير وطرد الهواء بعد تبديل الفلتر',
    'GENERIC—VERIFY: common-rail systems must be primed exactly ' +
    'as the maker states — hand primer, electric lift pump ' +
    'cycles, or diagnostic routine — because air prevents rail ' +
    'pressure building and dry cranking harms the CP pump. ' +
    'Never crack high-pressure unions to bleed a common-rail ' +
    'engine. If it will not prime, find the air leak/restriction ' +
    'instead of cranking the battery flat. Verify in the manual for the exact car.'),
  part('diesel-misfuel', 'Misfuelling warning: petrol in a diesel',
    'تحذير: البنزين في الديزل',
    'GENERIC—VERIFY: petrol in diesel removes lubrication and ' +
    'can wreck CP pump and injectors if the engine runs on it. ' +
    'If noticed before starting: do not start, do not even turn ' +
    'the ignition on if the lift pump primes, and arrange drain/' +
    'flush by a professional procedure. If already driven, stop ' +
    'safely and get specialist help — damage assessment is ' +
    'manual/maker guidance, not guesswork.'),
  part('diesel-metering-regulator', 'Metering unit and rail regulator roles',
    'وحدة القياس ومنظم ضغط السكة',
    'GENERIC—VERIFY: the metering/suction control valve on the ' +
    'CP pump controls how much fuel is pressurised; some systems ' +
    'also have a pressure regulator valve on the rail/pump that ' +
    'dumps excess to return. Either sticking, wiring faults, or ' +
    'debris can give low, high or unstable rail pressure. ' +
    'Identify which valves the exact engine has before testing. Verify in the manual for the exact car.'),
  part('diesel-return-cooling', 'Return fuel, cooler and tank temperature concept',
    'رجوع الوقود وتبريده',
    'GENERIC—VERIFY: return diesel from rail/injectors can be ' +
    'hot, so some systems cool it before the tank/filter. ' +
    'Blocked return lines raise back-pressure and can disturb ' +
    'injector operation and leak-off readings. Always confirm ' +
    'the return path is free before condemning injectors on a ' +
    'leak-off test. Verify in the manual for the exact car.')
];

/* ---------------- fuel quality / contamination ---------------- */

var CONTAMINATION = [
  part('contam-quality', 'Fuel quality and grade concept',
    'جودة ونوع الوقود',
    'GENERIC—VERIFY: use the fuel grade/specification the maker ' +
    'states for the exact engine (octane for petrol, cetane/' +
    'standard for diesel, ethanol/biodiesel limits). Wrong or ' +
    'stale fuel can cause knock, hard starting, deposits and ' +
    'seal problems. Keep receipts when a fault starts right ' +
    'after refuelling — it is evidence, not proof. Verify in the manual for the exact car.'),
  part('contam-water', 'Water in fuel: signs and sources',
    'الماء في الوقود',
    'GENERIC—VERIFY: water can enter via condensation, a bad ' +
    'filler seal, contaminated supply or a flooded vent. Signs ' +
    'include cutting out, rust in filter, water drained from ' +
    'the separator, and corrosion inside pumps/injectors. ' +
    'Draining the filter alone is not a cure if the tank holds ' +
    'water — the source and full clean-out follow manual/' +
    'specialist procedure.'),
  part('contam-petrol-in-diesel', 'Petrol in diesel: what to do (generic)',
    'البنزين تخلط مع الديزل: شنو تدير',
    'GENERIC—VERIFY: stop, do not start/drive, and do not prime ' +
    'the system. The tank and lines need draining and the ' +
    'filter renewing by a safe professional procedure; if the ' +
    'engine ran, pump/injector damage must be assessed before ' +
    'simply refilling. Never add oil or additives as a home ' +
    'fix unless the maker explicitly states it. Verify in the manual for the exact car.'),
  part('contam-diesel-in-petrol', 'Diesel in petrol: what to do (generic)',
    'الديزل تخلط مع البنزين: شنو تدير',
    'GENERIC—VERIFY: diesel in a petrol car usually causes ' +
    'smoking, misfire, fouling of plugs/injectors/catalyst and ' +
    'hard starting; it is generally less instantly destructive ' +
    'than petrol in diesel but still needs draining, filter/' +
    'plug inspection and correct fuel before driving. Do not ' +
    'try to "burn it off" through a catalyst/DPF-equipped car ' +
    'without maker/specialist guidance. Verify in the manual for the exact car.'),
  part('contam-dirt-rust', 'Dirt, rust and tank debris',
    'الوسخ والصدأ في الخزان',
    'GENERIC—VERIFY: rust flakes, dirt or sealant debris block ' +
    'pickups/filters and score pumps and injectors. Repeated ' +
    'blocked filters mean the tank/lines are the fault, not the ' +
    'filter. Inspect what the old filter caught, check filler ' +
    'neck/vent, and clean the system by manual procedure ' +
    'instead of fitting filter after filter.'),
  part('contam-diesel-bug', 'Diesel bug / microbial growth and stale fuel',
    'بكتيريا الديزل والوقود القديم',
    'GENERIC—VERIFY: microbes can grow at a diesel/water ' +
    'interface in stored fuel, forming slime that blocks ' +
    'filters; petrol also goes stale, losing volatility and ' +
    'forming gum. Vehicles stored long-term need fuel ' +
    'inspection, water removal and filter checks before ' +
    'blaming pumps/injectors. Treatment products only per ' +
    'maker guidance. Verify in the manual for the exact car.'),
  part('contam-sample', 'Taking a fuel sample safely (concept)',
    'أخذ عينة وقود بأمان',
    'GENERIC—VERIFY: a sample in a clean, approved, labelled ' +
    'container — taken by the manual method from filter drain/' +
    'sample point — can show water layers, dirt, wrong colour/' +
    'smell or separation. No smoking/sparks, eye protection, ' +
    'and dispose of contaminated fuel as hazardous waste through ' +
    'local rules, never down a drain.')
];

/* ---------------- injector testing concepts ---------------- */

var TESTING = [
  part('test-balance', 'Injector balance / contribution concept',
    'توازن مساهمة الحاقنات',
    'GENERIC—VERIFY: balance/contribution tests compare how ' +
    'much each cylinder contributes — by ECU correction values, ' +
    'rpm drop, or controlled injector cut where the diagnostic ' +
    'tool supports it. One cylinder far from the others is a ' +
    'clue, but compression, air leaks and wiring must be ruled ' +
    'out before condemning that injector. Limits are manual-only.'),
  part('test-leakoff-compare', 'Leak-off comparison: relative, not OEM values',
    'مقارنة leak-off بين الحاقنات',
    'GENERIC—VERIFY: measure return volume from each injector ' +
    'over the same time/conditions into identical graduated ' +
    'containers, following the manual hookup. Judge the spread ' +
    'between cylinders (the calculator here flags relative ' +
    'spread only); one injector returning much more or much ' +
    'less than the rest is suspect. Absolute pass/fail volumes ' +
    'are manual-only.'),
  part('test-spray-safety', 'Spray pattern testing and injection injury danger',
    'خطر رذاذ الحاقن على الجلد',
    'GENERIC—VERIFY: NEVER put a hand, finger or any body part ' +
    'in or near a fuel spray to feel it. High-pressure fuel can ' +
    'penetrate skin and cause a severe injection injury needing ' +
    'urgent hospital treatment, even from a pinhole leak. Spray ' +
    'pattern/flow testing belongs on proper bench equipment ' +
    'with guards — not improvised on the car. Verify in the manual for the exact car.'),
  part('test-coding', 'Injector coding / calibration concept',
    'ترميز الحاقنات في ECU',
    'GENERIC—VERIFY: many diesel (and some petrol) injectors ' +
    'carry a calibration code printed on the body that must be ' +
    'entered into the ECU for the correct cylinder position ' +
    'after replacement. Wrong/missing coding can cause rough ' +
    'running, smoke and correction faults. Record codes before ' +
    'removal and follow the manual/diagnostic procedure exactly.'),
  part('test-electrical', 'Injector electrical checks concept',
    'فحص كهرباء الحاقن',
    'GENERIC—VERIFY: check connector condition, power/ground, ' +
    'wiring continuity and ECU drive signal (scope/current clamp ' +
    'where trained) before replacing an injector. Resistance ' +
    'values and drive waveforms are maker-specific — a generic ' +
    'ohm reading alone does not pass or fail a piezo injector. ' +
    'Never probe airbag or high-voltage circuits by mistake. Verify in the manual for the exact car.'),
  part('test-seals-seat', 'Injector seals, copper washers and seat condition',
    'جوانات الحاقن ومقعده',
    'GENERIC—VERIFY: diesel injectors seal combustion with a ' +
    'copper washer/seal and clamp; a leaking seal gives chuffing, ' +
    'black carbon around the injector, hard starting and ' +
    'eventually a seized injector. Renew seals, clean the seat ' +
    'with correct tools, and torque/angle the clamp exactly per ' +
    'manual — reused washers and guessed torque cause repeat leaks.'),
  part('test-return-restriction', 'Check return restriction before condemning injectors',
    'تشاف رجوع الوقود قبل الحكم على الحاقن',
    'GENERIC—VERIFY: kinked/blocked leak-off pipes, a blocked ' +
    'return to tank, or test containers vented wrongly distort ' +
    'leak-off results and can damage seals. Prove the return ' +
    'path is free and the test rig is correct, then re-measure ' +
    'before ordering injectors. Verify in the manual for the exact car.'),
  part('test-bench', 'Bench testing vs on-car guessing',
    'اختبار الحاقن على البنش',
    'GENERIC—VERIFY: a proper injector bench measures delivery, ' +
    'leak-off, spray and response across pressures/pulses that ' +
    'cannot be replicated on the car. When on-car relative tests ' +
    'point to an injector but proof is needed before expensive ' +
    'replacement, bench testing by a specialist is the honest ' +
    'route — keep coding labels matched to each unit. Verify ' +
    'in the manual for the exact car.')
];

/* ---------------- diagnosis logic ---------------- */

var DIAGNOSIS = [
  part('diag-fuel-trims', 'Fuel trims STFT/LTFT: reading the direction',
    'تصحيحات الوقود STFT و LTFT',
    'GENERIC—VERIFY: short-term trim reacts now, long-term trim ' +
    'is learned. Positive total trim means the ECU is adding ' +
    'fuel (it sees lean: air leak, low fuel pressure/delivery, ' +
    'MAF under-reading, exhaust leak before sensor); negative ' +
    'means removing fuel (rich: leaking injector, purge stuck ' +
    'open, high pressure, MAF over-reading). Compare idle vs ' +
    'load — the pattern locates the fault family. Limits manual-only.'),
  part('diag-trim-patterns', 'Trim pattern: idle-only vs load-only faults',
    'نمط التصحيح: خمول ولا حمل',
    'GENERIC—VERIFY: lean trim worst at idle that improves with ' +
    'rpm suggests unmetered air (vacuum leak); lean trim that ' +
    'worsens under load suggests fuel delivery (pump, filter, ' +
    'pressure) or MAF capacity. Rich at idle only points more ' +
    'to purge/injector drip. Always confirm with pressure/' +
    'volume tests per manual before replacing parts.'),
  part('diag-rail-desired-actual', 'Rail pressure desired vs actual logic',
    'ضغط السكة المطلوب مقابل الحقيقي في التشخيص',
    'GENERIC—VERIFY: graph desired and actual together during ' +
    'the fault (crank, idle, snap load, road load). Actual ' +
    'lagging/falling under demand = supply, metering, leak-off ' +
    'or pump capacity; actual overshooting = regulator/metering/' +
    'sensor fault; both flat at a substitute value = sensor/' +
    'wiring/limp strategy. The deviation calculator here is ' +
    'relative only — target pressures are manual-only.'),
  part('diag-hard-start-fuel', 'Hard start: fuel-side checklist concept',
    'صعوبة التشغيل: جهة الوقود',
    'GENERIC—VERIFY: confirm real fuel quantity and grade, ' +
    'listen/measure prime, check for air ingress (diesel) or ' +
    'pressure loss after standing (petrol), filter condition, ' +
    'rail pressure while cranking vs desired, injector leak-off/' +
    'drip, purge stuck open (hot restart), and immobiliser/' +
    'crank signal before condemning pumps. Cold-only vs hot-only ' +
    'vs after-standing splits the fault tree. Verify in the manual for the exact car.'),
  part('diag-cutting-out', 'Cutting out: fuel-side checklist concept',
    'المحرك كيطفى: جهة الوقود',
    'GENERIC—VERIFY: note exactly when it cuts — bumps, bends, ' +
    'low fuel, hot, under load, at idle, after refuelling. Then ' +
    'check fuel quantity/pickup, pump power/ground under load, ' +
    'filter blockage, air leaks on diesel suction side, rail ' +
    'pressure logging during the cut, and tank venting. A cut ' +
    'with pressure collapsing is fuel; a cut with pressure held ' +
    'points to spark/ECU/power. Verify in the manual for the exact car.'),
  part('diag-misfire-fuel-spark', 'Misfire: separating fuel from spark/air/compression',
    'التقطيع: وقود ولا شرارة ولا هواء',
    'GENERIC—VERIFY: swap-test logic (plug/coil/injector between ' +
    'cylinders where the design allows) shows whether the misfire ' +
    'follows the part. Fuel trims, injector correction, plug ' +
    'reading and compression/leak-down complete the picture. ' +
    'Do not keep driving with a severe petrol misfire — unburnt ' +
    'fuel overheats the catalyst. Verify in the manual for the exact car.'),
  part('diag-low-supply', 'Low-pressure supply: pressure AND volume',
    'التغذية: الضغط والحجم بجوج',
    'GENERIC—VERIFY: a pump can show pressure at idle yet fail ' +
    'to deliver volume under load, and a restriction can pass a ' +
    'static test. Proper diagnosis measures pressure and ' +
    'delivered volume/flow by the manual method, plus voltage ' +
    'drop at the pump under load. Never dead-head a pump or ' +
    'open lines without the manual procedure and fire precautions.'),
  part('diag-smoke', 'Exhaust smoke colour as a fuel clue (generic)',
    'لون الدخان كدليل',
    'GENERIC—VERIFY: black smoke suggests excess fuel/lack of ' +
    'air (injector, boost, EGR, air filter on diesel; rich ' +
    'running on petrol); white smoke can be unburnt fuel (cold, ' +
    'timing, compression, injector) or coolant; blue is oil. ' +
    'Smoke is a clue family, never a single-part diagnosis — ' +
    'confirm with data, codes and mechanical tests. Verify in the manual for the exact car.')
];

/* ---------------- fault checklist ---------------- */

function fault(id, en, darija, cause, next) {
  return { id: id, en: en, darija: darija, cause: cause, next: next };
}

var FAULTS = [
  fault('fault-hard-start-cold', 'Hard start when cold / long crank',
    'صعوبة التشغيل بارد',
    'Likely glow system (diesel), low cranking rail pressure, ' +
    'air ingress, weak supply, injector leak-off, stale/wrong ' +
    'fuel, or low compression (generic).',
    'Check cranking speed/battery, glow operation, desired vs ' +
    'actual rail pressure while cranking, filter/water, air in ' +
    'supply, then leak-off comparison per manual.'),
  fault('fault-hard-start-hot', 'Hard start when hot',
    'صعوبة التشغيل سخون',
    'Likely injector leak-off worse hot, rail pressure loss, ' +
    'purge valve stuck open after refuelling (petrol), vapour/' +
    'heat soak, or a temperature sensor lying (generic).',
    'Log rail pressure and coolant/fuel temperature during hot ' +
    'crank, compare leak-off hot, test purge valve, and check ' +
    'for pressure loss after standing per manual.'),
  fault('fault-cutting-out', 'Cutting out while driving / at idle',
    'المحرك كيطفى في السير ولا الخمول',
    'Likely fuel starvation (low fuel/pickup, blocked filter, ' +
    'pump power loss), air ingress on diesel suction side, rail ' +
    'pressure collapse, or tank venting (generic).',
    'Record when it cuts, confirm real fuel level, log rail/' +
    'supply pressure through the event, voltage-drop pump feed, ' +
    'inspect filter and suction lines for air leaks.'),
  fault('fault-power-loss-load', 'Loss of power under load / limp mode',
    'نقص القوة تحت الحمل',
    'Likely fuel delivery capacity (filter, lift pump, metering), ' +
    'rail pressure falling under demand, injector limitation, ' +
    'or air/boost/EGR faults imitating fuel (generic).',
    'Road-log desired vs actual rail pressure and trims under ' +
    'load, check filter/supply volume, read codes, and rule out ' +
    'boost/air before replacing injection parts.'),
  fault('fault-misfire-rough', 'Misfire / rough idle / vibration',
    'تقطيع واهتزاز في الخمول',
    'Likely one injector weak/leaking, coding wrong, seal leak, ' +
    'spark/air/compression on petrol, or correction limits ' +
    'reached (generic).',
    'Read misfire counters/corrections, swap-test where allowed, ' +
    'check injector coding and seals, plugs/coils, compression; ' +
    'do not drive far with severe petrol misfire.'),
  fault('fault-black-smoke', 'Black smoke (diesel) / rich running',
    'دخان كحل',
    'Likely excess fuel or lack of air: injector dribble, boost ' +
    'leak, EGR, air filter, MAF/MAP error, wrong coding ' +
    '(generic).',
    'Check air path/boost/EGR first, then injector corrections, ' +
    'coding, leak-off and rail pressure control; confirm with ' +
    'data before injector replacement.'),
  fault('fault-white-smoke', 'White smoke / unburnt fuel smell',
    'دخان بيض وريحة وقود ما تحرقش',
    'Likely cold combustion, glow/compression/timing issues, ' +
    'injector spray fault, wrong fuel, or coolant entering a ' +
    'cylinder (generic).',
    'Note temperature dependence, check glow, compression, fuel ' +
    'sample/grade, coolant loss and injector balance; white ' +
    'smoke with coolant loss is not a fuel-only job.'),
  fault('fault-fuel-smell-leak', 'Fuel smell or visible fuel leak',
    'ريحة الوقود ولا تسريب باين',
    'Likely split hose, filter/rail/injector seal, tank/module ' +
    'seal, return pipe, or evap hose/canister fault (generic). ' +
    'Any pressurised leak is a fire/injection hazard.',
    'Do not drive with an active leak. Depressurise per manual, ' +
    'clean and trace with eye protection, renew seals/hoses with ' +
    'correct fuel-rated parts; never feel for leaks by hand.'),
  fault('fault-high-consumption', 'High fuel consumption',
    'استهلاك الوقود طالع بزاف',
    'Likely rich trims, leaking injector/purge, dragging brakes, ' +
    'tyre pressures, short trips, thermostat running cold, or ' +
    'a fuel leak (generic).',
    'Measure consumption properly (litres over km, calculator ' +
    'here), read trims/temperature, check for leaks/smell, ' +
    'brakes and pressures before blaming injectors.'),
  fault('fault-long-crank-standing', 'Long crank after standing overnight',
    'تشغيل طويل بعد الوقوف',
    'Likely pressure bleeding down (pump check valve, injector ' +
    'drip/leak-off, regulator), air entering diesel supply, or ' +
    'fuel draining back to tank (generic).',
    'Compare first-crank rail/supply pressure after standing vs ' +
    'immediate restart, inspect suction joints/filter seals for ' +
    'air, test pressure hold per manual.'),
  fault('fault-pinking', 'Pinking / knock under load (petrol)',
    'طقطقة المحرك تحت الحمل',
    'Likely wrong/low-octane or stale fuel, lean running, ' +
    'overheating, carbon deposits, or knock-sensor/control ' +
    'fault (generic).',
    'Confirm fuel grade and freshness, read trims/knock retard/' +
    'temperature, check cooling and fuel delivery under load; ' +
    'ease off load until cause is found.'),
  fault('fault-no-start-after-filter', 'No start after filter change / misfuelling',
    'ما بغاتش تشعل بعد الفلتر ولا غلط الوقود',
    'Likely air not primed, filter seal/connection air leak, ' +
    'wrong fuel, or contaminated fuel reaching the pump ' +
    '(generic).',
    'Stop cranking endlessly. Confirm fuel type/sample, re-prime ' +
    'exactly per manual, check filter seals/connections; if ' +
    'misfuelled, drain/flush professionally before running.')
];

/* ---------------- checklist (persisted) ---------------- */

function check(id, en, darija) {
  return { id: id, en: en, darija: darija };
}

var CHECKS = [
  check('check-fuel-quantity-grade', 'Real fuel quantity and grade confirmed',
    'كمية ونوع الوقود متأكدين'),
  check('check-codes-data', 'Fault codes + live data read (trims / rail desired vs actual)',
    'الأكواد والبيانات الحية مقريين'),
  check('check-filter-water', 'Filter condition checked, water drained/sample taken',
    'الفلتر متشاف والماء مصفى'),
  check('check-supply-pressure-volume', 'Low-side supply pressure AND volume per manual',
    'ضغط وحجم التغذية حسب الدليل'),
  check('check-pump-power-ground', 'Pump power/ground voltage-drop under load',
    'كهرباء المضخة متفحصة تحت الحمل'),
  check('check-air-ingress', 'Air ingress / suction leaks ruled out (diesel)',
    'دخول الهواء مستبعد'),
  check('check-leakoff-compared', 'Injector leak-off compared relatively, same conditions',
    'leak-off متقارن بنفس الشروط'),
  check('check-injector-coding', 'Injector codes recorded and entered per cylinder',
    'أكواد الحاقنات مسجلة ومدخلة'),
  check('check-seals-renewed', 'Injector seals/washers renewed, seats clean, torque per manual',
    'الجوانات جداد والعزم حسب الدليل'),
  check('check-depressurised', 'System depressurised per manual before opening',
    'الضغط مفرغ حسب الدليل قبل الفتح'),
  check('check-no-leaks', 'No leaks/smell after repair, return path free',
    'ما كاين تسريب ولا ريحة بعد الإصلاح'),
  check('check-road-test', 'Road test under load: pressure/trims hold, no cut/smoke',
    'تجربة الطريق تحت الحمل سليمة')
];

/* ---------------- safety ---------------- */

var SAFETY = [
  { id: 'safety-generic', darija: 'الضغوط والحدود غير من الدليل الرسمي',
    en: 'Fuel pressures, injector flow/coding, test limits, ' +
      'torques and procedures only from the official manual for ' +
      'the exact car — this guide is GENERIC—VERIFY, not OEM. ' +
      'Calculators only compare numbers you enter.' },
  { id: 'safety-injection-injury', darija: 'ما تحطش يدك في رذاذ الوقود أبدا',
    en: 'High-pressure fuel injection injury: NEVER put a hand ' +
      'or any body part in a fuel spray or feel for a pinhole ' +
      'leak. Fuel can penetrate skin and destroy tissue — seek ' +
      'urgent hospital treatment immediately and tell them it is ' +
      'a high-pressure injection injury.' },
  { id: 'safety-depressurise', darija: 'فرغ ضغط الوقود قبل ما تفتح',
    en: 'Depressurise the fuel system by the exact manual ' +
      'procedure before opening any line, rail, filter or ' +
      'injector, and treat every union as pressurised until ' +
      'proven otherwise. Common-rail pressure remains dangerous ' +
      'after switch-off.' },
  { id: 'safety-fire', darija: 'لا تدخين لا شرار حدا الوقود',
    en: 'No smoking, sparks, grinding or open flame near fuel ' +
      'work; petrol vapour is heavier than air and travels. ' +
      'Ventilate, keep a suitable extinguisher to hand, disconnect ' +
      'the battery only as the manual states, and clean spills ' +
      'immediately.' },
  { id: 'safety-eyes-skin', darija: 'احمي عينيك وجلدك من الوقود',
    en: 'Wear eye protection and fuel-resistant gloves; fuel in ' +
      'eyes or prolonged skin contact needs washing and medical ' +
      'advice if irritation persists. Never siphon fuel by mouth.' },
  { id: 'safety-misfuel', darija: 'غلطت في الوقود؟ ما تشعلش المحرك',
    en: 'Misfuelled? Do not start or prime the engine, especially ' +
      'petrol in a diesel. Arrange professional drain/flush and ' +
      'filter renewal; contaminated fuel is hazardous waste — ' +
      'dispose through local rules, never down drains.' },
  { id: 'safety-no-crack-unions', darija: 'ما تحلش وصلات الضغط العالي للتنفيس',
    en: 'Never crack high-pressure unions to bleed or test a ' +
      'common-rail/GDI system, and never apply battery voltage ' +
      'directly to piezo/solenoid injectors. Use diagnostic ' +
      'routines and manual test equipment only.' },
  { id: 'safety-do-not-drive', darija: 'تسريب وقود يعني ما تسوقش',
    en: 'Visible fuel leak, strong fuel smell in the cabin, ' +
      'severe misfire, or cutting out in traffic = do not drive ' +
      'until fixed. Tell the driver plainly and recover the car ' +
      'if needed.' }
];


/* ---------------- pure helpers ---------------- */

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function cleanText(v, max) {
  if (v == null) return '';
  var s = String(v).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
  max = max || 160;
  return s.length > max ? s.slice(0, max) : s;
}

function parseNum(v) {
  if (typeof v === 'number') return isFinite(v) ? v : null;
  if (typeof v !== 'string') return null;
  var s = v.trim().replace(/\s+/g, '');
  if (!s) return null;
  if (/^-?\d+,\d+$/.test(s)) s = s.replace(',', '.');
  var n = Number(s);
  return isFinite(n) ? n : null;
}

function round1(n) { return Math.round(n * 10) / 10; }
function round2(n) { return Math.round(n * 100) / 100; }

/* injectorFlowLbHr(hp, cylinders, bsfc, dutyPct?) -> required flow
   per injector in lb/hr: hp * BSFC / (cylinders * duty fraction).
   BSFC (lb/hp/hr) and duty are USER-ENTERED assumptions — this
   guide supplies no engine specification. Duty defaults to 80%
   only when omitted. Null for junk / out of range / non-integer
   cylinders. */
function injectorFlowLbHr(hp, cylinders, bsfc, dutyPct) {
  var h = parseNum(hp), c = parseNum(cylinders), b = parseNum(bsfc);
  var d = dutyPct === undefined ? 80 : parseNum(dutyPct);
  if (h == null || c == null || b == null || d == null) return null;
  if (h <= 0 || h > 3000) return null;
  if (c < 1 || c > 16 || Math.floor(c) !== c) return null;
  if (b < 0.2 || b > 1.5) return null;
  if (d < 10 || d > 100) return null;
  return round2((h * b) / (c * (d / 100)));
}

/* injectorFlowCcMin(hp, cylinders, bsfc, dutyPct?) -> cc/min per
   injector using the common petrol approximation
   1 lb/hr ≈ 10.5 cc/min (density-dependent, GENERIC—VERIFY
   against the injector maker flow sheet at the stated test
   pressure/fluid). Null on same rules as injectorFlowLbHr. */
function injectorFlowCcMin(hp, cylinders, bsfc, dutyPct) {
  var lb = injectorFlowLbHr(hp, cylinders, bsfc, dutyPct);
  if (lb == null) return null;
  return round1(lb * 10.5);
}

/* dutyCyclePct(pulseMs, rpm) -> injector duty % for a 4-stroke
   sequential injector (one injection per 2 revolutions):
   cycle time = 120000/rpm ms, duty = pulse*rpm/1200.
   Result may exceed 100 (physically impossible — injector
   would be held open); see dutyCycleVerdict for the flag.
   Batch-fire / multiple-injection strategies differ.
   Null for junk / zero / absurd values. */
function dutyCyclePct(pulseMs, rpm) {
  var p = parseNum(pulseMs), r = parseNum(rpm);
  if (p == null || r == null) return null;
  if (p <= 0 || p > 50 || r <= 0 || r > 15000) return null;
  return round1((p * r) / 1200);
}

function dutyCycleVerdict(pulseMs, rpm) {
  var pct = dutyCyclePct(pulseMs, rpm);
  if (pct == null) return null;
  var code = pct > 100 ? 'over' : (pct > 85 ? 'high' :
    (pct > 70 ? 'watch' : 'ok'));
  var label = code === 'over'
    ? 'Duty ' + pct + '% — over 100% is impossible; pulse/rpm ' +
      'entry or strategy assumption is wrong, or injector is far ' +
      'too small (GENERIC—VERIFY)'
    : code === 'high'
      ? 'Duty ' + pct + '% — very high generic flag; little ' +
        'headroom for transients/cold enrichment (GENERIC—VERIFY)'
      : code === 'watch'
        ? 'Duty ' + pct + '% — working hard, generic watch flag; ' +
          'confirm flow/pressure assumptions (GENERIC—VERIFY)'
        : 'Duty ' + pct + '% — within a generic comfortable range ' +
          'for the entered pulse/rpm (GENERIC—VERIFY)';
  return {
    pulseMs: round2(parseNum(pulseMs)), rpm: round1(parseNum(rpm)),
    pct: pct, clampedPct: Math.min(pct, 100),
    code: code, label: label, generic: GENERIC
  };
}

/* pulseMsForDuty(dutyPct, rpm) -> inverse of dutyCyclePct. */
function pulseMsForDuty(dutyPct, rpm) {
  var d = parseNum(dutyPct), r = parseNum(rpm);
  if (d == null || r == null) return null;
  if (d <= 0 || d > 100 || r <= 0 || r > 15000) return null;
  return round2((d * 1200) / r);
}

/* fuelConsumptionL100km(litres, km) -> L/100km from USER-ENTERED
   fuel used over distance. Null junk/zero/absurd. */
function fuelConsumptionL100km(litres, km) {
  var l = parseNum(litres), k = parseNum(km);
  if (l == null || k == null) return null;
  if (l <= 0 || l > 1000 || k <= 0 || k > 100000) return null;
  return round2((l / k) * 100);
}

/* rangeKm(tankLitres, consumptionL100) -> km on entered usable
   tank volume at entered consumption. Null junk/zero. */
function rangeKm(tankLitres, consumptionL100) {
  var t = parseNum(tankLitres), c = parseNum(consumptionL100);
  if (t == null || c == null) return null;
  if (t <= 0 || t > 1000 || c <= 0 || c > 100) return null;
  return round1((t / c) * 100);
}

/* costPer100km(consumptionL100, pricePerLitre) -> cost in the
   user's currency units. Null junk/negative. Zero price allowed. */
function costPer100km(consumptionL100, pricePerLitre) {
  var c = parseNum(consumptionL100), p = parseNum(pricePerLitre);
  if (c == null || p == null) return null;
  if (c <= 0 || c > 100 || p < 0 || p > 100) return null;
  return round2(c * p);
}

/* tripFuelLitres(km, consumptionL100) + tripCost(km, cons, price). */
function tripFuelLitres(km, consumptionL100) {
  var k = parseNum(km), c = parseNum(consumptionL100);
  if (k == null || c == null) return null;
  if (k <= 0 || k > 100000 || c <= 0 || c > 100) return null;
  return round2((k / 100) * c);
}

function tripCost(km, consumptionL100, pricePerLitre) {
  var litres = tripFuelLitres(km, consumptionL100);
  var p = parseNum(pricePerLitre);
  if (litres == null || p == null || p < 0 || p > 100) return null;
  return round2(litres * p);
}

/* leakOffSpreadVerdict(values) -> RELATIVE comparison of
   USER-MEASURED leak-off volumes (same units/time/conditions).
   spreadPct = (max-min)/mean*100. Generic relative bands only:
   <=10% 'even', <=25% 'check', >25% 'flag' — NOT OEM limits.
   Accepts an array of 2..12 non-negative numbers with mean > 0.
   Null for junk. */
function leakOffSpreadVerdict(values) {
  if (!Array.isArray(values)) return null;
  if (values.length < 2 || values.length > 12) return null;
  var nums = [];
  for (var i = 0; i < values.length; i++) {
    var v = parseNum(values[i]);
    if (v == null || v < 0 || v > 10000) return null;
    nums.push(v);
  }
  var sum = nums.reduce(function (a, b) { return a + b; }, 0);
  var mean = sum / nums.length;
  if (mean <= 0) return null;
  var min = Math.min.apply(null, nums);
  var max = Math.max.apply(null, nums);
  var spreadPct = round1(((max - min) / mean) * 100);
  var highestIndex = nums.indexOf(max) + 1;
  var lowestIndex = nums.indexOf(min) + 1;
  var code = spreadPct <= 10 ? 'even' :
    (spreadPct <= 25 ? 'check' : 'flag');
  var label = code === 'even'
    ? 'Leak-off spread ' + spreadPct + '% of mean (relative ' +
      'generic flag only) — cylinders return similar amounts; ' +
      'absolute limits are manual-only (GENERIC—VERIFY)'
    : code === 'check'
      ? 'Leak-off spread ' + spreadPct + '% of mean, highest ' +
        'cylinder ' + highestIndex + ' (relative generic flag) — ' +
        'repeat under identical conditions, check return ' +
        'restriction and coding (GENERIC—VERIFY)'
      : 'Leak-off spread ' + spreadPct + '% of mean, highest ' +
        'cylinder ' + highestIndex + ', lowest cylinder ' +
        lowestIndex + ' (relative generic flag) — investigate ' +
        'that injector/seal/return before parts; absolute limits ' +
        'manual-only (GENERIC—VERIFY)';
  return {
    values: nums.map(round2), count: nums.length,
    mean: round2(mean), min: round2(min), max: round2(max),
    spread: round2(max - min), spreadPct: spreadPct,
    highestIndex: highestIndex, lowestIndex: lowestIndex,
    code: code, label: label, generic: GENERIC
  };
}

function leakOffSpreadPct(values) {
  var v = leakOffSpreadVerdict(values);
  return v ? v.spreadPct : null;
}

/* pressureConvert(value, from, to) -> unit conversion only
   (bar, psi, kPa, MPa; case-insensitive). 1 bar = 100 kPa =
   0.1 MPa = 14.5037738 psi. This converts USER-ENTERED numbers;
   it supplies no system pressure specification. Null for junk,
   negative values, or unknown units. */
var PRESSURE_TO_BAR = { bar: 1, psi: 1 / 14.5037738, kpa: 0.01, mpa: 10 };

function pressureConvert(value, from, to) {
  var v = parseNum(value);
  if (v == null || v < 0 || v > 200000) return null;
  var f = PRESSURE_TO_BAR[String(from == null ? '' : from).toLowerCase()];
  var t = PRESSURE_TO_BAR[String(to == null ? '' : to).toLowerCase()];
  if (!f || !t) return null;
  return round2((v * f) / t);
}

function barToPsi(bar) { return pressureConvert(bar, 'bar', 'psi'); }
function psiToBar(psi) { return pressureConvert(psi, 'psi', 'bar'); }
function barToKpa(bar) { return pressureConvert(bar, 'bar', 'kPa'); }
function kpaToBar(kpa) { return pressureConvert(kpa, 'kPa', 'bar'); }
function barToMpa(bar) { return pressureConvert(bar, 'bar', 'MPa'); }
function mpaToBar(mpa) { return pressureConvert(mpa, 'MPa', 'bar'); }

/* fuelTrimVerdict(stftPct, ltftPct) -> total trim + generic flag.
   Positive total = ECU adding fuel (lean correction), negative =
   removing fuel (rich correction). Generic bands only:
   |total| <=5 'even', <=10 'check', >10 'flag'. NOT OEM limits. */
function fuelTrimVerdict(stftPct, ltftPct) {
  var s = parseNum(stftPct), l = parseNum(ltftPct);
  if (s == null || l == null) return null;
  if (s < -50 || s > 50 || l < -50 || l > 50) return null;
  var total = round1(s + l);
  var abs = Math.abs(total);
  var code = abs <= 5 ? 'even' : (abs <= 10 ? 'check' : 'flag');
  var direction = total > 0 ? 'lean-correction' :
    (total < 0 ? 'rich-correction' : 'neutral');
  var label = 'Total trim ' + total + '% (' + direction +
    ', generic flag only) — ' + (code === 'even'
      ? 'small correction; still read pattern idle vs load'
      : total > 0
        ? 'ECU adding fuel: check air leaks, fuel delivery/' +
          'pressure, MAF, exhaust leak before sensor'
        : 'ECU removing fuel: check leaking injector, purge ' +
          'stuck open, high pressure, MAF over-reading') +
    ' (GENERIC—VERIFY; limits manual-only)';
  return {
    stftPct: round1(s), ltftPct: round1(l), totalPct: total,
    code: code, direction: direction, label: label, generic: GENERIC
  };
}

/* railPressureDeviationVerdict(desiredBar, actualBar) -> relative
   deviation of USER-ENTERED desired/actual (any consistent unit
   works, named bar here). Generic bands: |dev| <=5% 'even',
   <=10% 'check', >10% 'flag'. Supplies no target pressure. */
function railPressureDeviationVerdict(desired, actual) {
  var d = parseNum(desired), a = parseNum(actual);
  if (d == null || a == null) return null;
  if (d <= 0 || d > 10000 || a < 0 || a > 10000) return null;
  var devPct = round1(((a - d) / d) * 100);
  var abs = Math.abs(devPct);
  var code = abs <= 5 ? 'even' : (abs <= 10 ? 'check' : 'flag');
  var label = 'Rail actual ' + (devPct > 0 ? '+' : '') + devPct +
    '% vs entered desired (relative generic flag only) — ' +
    (code === 'even'
      ? 'tracking entered desired closely in this snapshot; ' +
        'still graph it through the fault'
      : devPct < 0
        ? 'actual below desired: check supply, filter, air, ' +
          'metering, leak-off, pump capacity'
        : 'actual above desired: check regulator/metering, ' +
          'sensor and wiring') +
    ' (GENERIC—VERIFY; targets manual-only)';
  return {
    desired: round2(d), actual: round2(a), deviationPct: devPct,
    code: code, label: label, generic: GENERIC
  };
}

function railPressureDeviationPct(desired, actual) {
  var v = railPressureDeviationVerdict(desired, actual);
  return v ? v.deviationPct : null;
}

/* ---------------- state (local only) ---------------- */

var CHECK_BY_ID = {};
CHECKS.forEach(function (c) { CHECK_BY_ID[c.id] = c; });

var PRESSURE_UNITS = ['bar', 'psi', 'kPa', 'MPa'];

function emptyState() {
  return {
    version: 1,
    hp: null, cylinders: null, bsfc: null, dutyPct: null,
    pulseMs: null, rpm: null,
    litresUsed: null, kmDriven: null,
    tankLitres: null, consumptionL100: null, pricePerLitre: null,
    leak1: null, leak2: null, leak3: null, leak4: null,
    pressureValue: null, pressureUnit: 'bar',
    stftPct: null, ltftPct: null,
    railDesired: null, railActual: null,
    checks: {}, notes: ''
  };
}

function cleanRange(v, lo, hi) {
  var n = parseNum(v);
  if (n == null || n < lo || n > hi) return null;
  return round2(n);
}

function sanitizeState(raw) {
  var out = emptyState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  out.hp = cleanRange(raw.hp, 0, 3000);
  var cyl = parseNum(raw.cylinders);
  out.cylinders = (cyl == null || cyl < 1 || cyl > 16 ||
    Math.floor(cyl) !== cyl) ? null : cyl;
  out.bsfc = cleanRange(raw.bsfc, 0.2, 1.5);
  out.dutyPct = cleanRange(raw.dutyPct, 10, 100);
  out.pulseMs = cleanRange(raw.pulseMs, 0, 50);
  out.rpm = cleanRange(raw.rpm, 0, 15000);
  out.litresUsed = cleanRange(raw.litresUsed, 0, 1000);
  out.kmDriven = cleanRange(raw.kmDriven, 0, 100000);
  out.tankLitres = cleanRange(raw.tankLitres, 0, 1000);
  out.consumptionL100 = cleanRange(raw.consumptionL100, 0, 100);
  out.pricePerLitre = cleanRange(raw.pricePerLitre, 0, 100);
  out.leak1 = cleanRange(raw.leak1, 0, 10000);
  out.leak2 = cleanRange(raw.leak2, 0, 10000);
  out.leak3 = cleanRange(raw.leak3, 0, 10000);
  out.leak4 = cleanRange(raw.leak4, 0, 10000);
  out.pressureValue = cleanRange(raw.pressureValue, 0, 200000);
  out.pressureUnit = PRESSURE_UNITS.indexOf(raw.pressureUnit) !== -1
    ? raw.pressureUnit : 'bar';
  out.stftPct = cleanRange(raw.stftPct, -50, 50);
  out.ltftPct = cleanRange(raw.ltftPct, -50, 50);
  out.railDesired = cleanRange(raw.railDesired, 0, 10000);
  out.railActual = cleanRange(raw.railActual, 0, 10000);
  out.notes = cleanText(raw.notes, 500);
  var checks = raw.checks;
  if (Array.isArray(checks)) {
    checks.slice(0, 100).forEach(function (id) {
      var k = cleanText(id, 60);
      if (CHECK_BY_ID[k]) out.checks[k] = true;
    });
  } else if (checks && typeof checks === 'object') {
    Object.keys(checks).slice(0, 100).forEach(function (id) {
      if (CHECK_BY_ID[id] && checks[id]) out.checks[id] = true;
    });
  }
  return out;
}

function leakValues(state) {
  return [state.leak1, state.leak2, state.leak3, state.leak4]
    .filter(function (v) { return v != null; });
}

function summaryText(raw) {
  var s = sanitizeState(raw);
  var flowCc = injectorFlowCcMin(s.hp, s.cylinders, s.bsfc,
    s.dutyPct == null ? undefined : s.dutyPct);
  var flowLb = injectorFlowLbHr(s.hp, s.cylinders, s.bsfc,
    s.dutyPct == null ? undefined : s.dutyPct);
  var duty = dutyCycleVerdict(s.pulseMs, s.rpm);
  var cons = fuelConsumptionL100km(s.litresUsed, s.kmDriven);
  var effectiveCons = cons != null ? cons : s.consumptionL100;
  var range = rangeKm(s.tankLitres, effectiveCons);
  var cost100 = costPer100km(effectiveCons, s.pricePerLitre);
  var leak = leakOffSpreadVerdict(leakValues(s));
  var trim = fuelTrimVerdict(s.stftPct, s.ltftPct);
  var rail = railPressureDeviationVerdict(s.railDesired, s.railActual);
  var lines = [];
  lines.push('MecanoData — Fuel & injection (GENERIC—VERIFY — NOT OEM)');
  lines.push('Fuel pressures, injector flow/coding, test limits, ' +
    'torques and procedures only from the official manual for ' +
    'this exact car. Never put a hand in a fuel spray.');
  lines.push('');
  lines.push('Injector flow needed: ' + (flowCc == null
    ? '— enter hp, cylinders and your BSFC assumption'
    : flowCc + ' cc/min per injector (' + flowLb + ' lb/hr) for ' +
      s.hp + ' hp, ' + s.cylinders + ' cylinders, BSFC ' + s.bsfc +
      ', duty ' + (s.dutyPct == null ? 80 : s.dutyPct) +
      '% (GENERIC—VERIFY; 1 lb/hr ≈ 10.5 cc/min petrol approx)'));
  lines.push('Injector duty: ' + (duty == null
    ? '— enter pulse ms and rpm'
    : duty.label));
  lines.push('Consumption measured: ' + (cons == null
    ? '— enter litres used and km driven'
    : s.litresUsed + ' L over ' + s.kmDriven + ' km = ' + cons +
      ' L/100km (GENERIC—VERIFY)'));
  lines.push('Range / cost: ' + (range == null && cost100 == null
    ? '— enter tank litres, consumption and price per litre'
    : (range == null ? 'range —' : 'range ≈ ' + range + ' km on ' +
        s.tankLitres + ' L') + '; ' +
      (cost100 == null ? 'cost/100km —'
        : 'cost ' + cost100 + ' per 100 km') +
      ' at ' + effectiveCons + ' L/100km (GENERIC—VERIFY)'));
  lines.push('Leak-off comparison: ' + (leak == null
    ? '— enter at least 2 cylinder leak-off volumes (same ' +
      'time/conditions)'
    : leak.values.join(' / ') + ' — ' + leak.label));
  lines.push('Fuel trims: ' + (trim == null
    ? '— enter STFT and LTFT %' : trim.label));
  lines.push('Rail pressure: ' + (rail == null
    ? '— enter desired and actual from live data (manual targets)'
    : 'desired ' + rail.desired + ', actual ' + rail.actual +
      ' — ' + rail.label));
  if (s.pressureValue != null) {
    lines.push('Pressure conversion: ' + s.pressureValue + ' ' +
      s.pressureUnit + ' = ' +
      pressureConvert(s.pressureValue, s.pressureUnit, 'bar') +
      ' bar = ' +
      pressureConvert(s.pressureValue, s.pressureUnit, 'psi') +
      ' psi = ' +
      pressureConvert(s.pressureValue, s.pressureUnit, 'kPa') +
      ' kPa = ' +
      pressureConvert(s.pressureValue, s.pressureUnit, 'MPa') +
      ' MPa (conversion only, GENERIC—VERIFY)');
  }
  var ticked = CHECKS.filter(function (c) { return s.checks[c.id]; });
  lines.push('Checks ticked (' + ticked.length + '/' + CHECKS.length + '):');
  if (!ticked.length) lines.push('- none');
  ticked.forEach(function (c) { lines.push('- ' + c.en); });
  if (s.notes) lines.push('Notes: ' + s.notes);
  lines.push('');
  SAFETY.forEach(function (x) { lines.push('⚠️ ' + x.en); });
  return lines.join('\n');
}

/* ---------------- search (pure) ---------------- */

function allItems() {
  var out = [];
  function push(kind, it, text) {
    out.push({ id: it.id, kind: kind, en: it.en, darija: it.darija,
      text: text || it.en });
  }
  PETROL.forEach(function (it) { push('petrol', it, it.en + ' ' + it.note); });
  DIESEL.forEach(function (it) { push('diesel', it, it.en + ' ' + it.note); });
  CONTAMINATION.forEach(function (it) {
    push('contamination', it, it.en + ' ' + it.note);
  });
  TESTING.forEach(function (it) { push('testing', it, it.en + ' ' + it.note); });
  DIAGNOSIS.forEach(function (it) {
    push('diagnosis', it, it.en + ' ' + it.note);
  });
  FAULTS.forEach(function (it) {
    push('fault', it, it.en + ' ' + it.cause + ' ' + it.next);
  });
  CHECKS.forEach(function (it) { push('check', it); });
  SAFETY.forEach(function (it) { push('safety', it); });
  return out;
}

function searchItems(query) {
  var q = cleanText(query, 80).toLowerCase();
  var items = allItems();
  if (!q) return items;
  return items.filter(function (it) {
    return (it.en + ' ' + it.darija + ' ' + it.text).toLowerCase()
      .indexOf(q) !== -1;
  });
}

/* ---------------- localStorage (guarded) ---------------- */

function lsRaw(key) {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(key);
  } catch (e) { return null; }
}

function lsSet(key, value) {
  try {
    if (typeof localStorage === 'undefined') return false;
    localStorage.setItem(key, value);
    return true;
  } catch (e) { return false; }
}

function loadState() {
  try {
    var raw = lsRaw(INJECT_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(INJECT_KEY, JSON.stringify(sanitizeState(state)));
}


/* ---------------- UI ---------------- */

function copyText(text, done) {
  function fallback() {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var okCopy = false;
      try { okCopy = document.execCommand('copy'); } catch (e) { okCopy = false; }
      ta.remove();
      done(!!okCopy);
    } catch (e) { done(false); }
  }
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard &&
        typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(
        function () { done(true); }, function () { fallback(); });
    } else {
      fallback();
    }
  } catch (e) { fallback(); }
}

function darijaHtml(d) {
  return '<p class="muted" dir="rtl" style="text-align:left">' +
    esc(d) + '</p>';
}

function cardHtml(it, bodyHtml) {
  return '<div class="card" data-inject22-item="' + esc(it.id) + '">' +
    '<p><strong>' + esc(it.en) + '</strong></p>' + darijaHtml(it.darija) +
    bodyHtml + '</div>';
}

function noteCards(list) {
  return list.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');
}

/* renderInject22(rootEl) — parent integrates tab inject22 with
   root element id inject22Root; defensive, local only. */
function renderInject22(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var faultHtml = FAULTS.map(function (it) {
    return cardHtml(it,
      '<p class="muted"><strong>Likely cause:</strong> ' + esc(it.cause) +
      '</p><p class="muted"><strong>Next check:</strong> ' + esc(it.next) +
      '</p>');
  }).join('');

  var checkHtml = CHECKS.map(function (it) {
    return '<div class="card" data-inject22-item="' + esc(it.id) + '">' +
      '<label><input type="checkbox" data-inject22-check="' + esc(it.id) +
      '"' + (state.checks[it.id] ? ' checked' : '') + '> <strong>' +
      esc(it.en) + '</strong></label>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (it) {
    return '<div class="card" data-inject22-item="' + esc(it.id) + '">' +
      '<p>⚠️ ' + esc(it.en) + '</p>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  function numInput(field, label, value, ph) {
    return '<label>' + label +
      '<input type="number" inputmode="decimal" step="any" ' +
      'data-inject22-field="' + field + '" value="' +
      esc(value == null ? '' : value) + '" placeholder="' + ph +
      '"></label>';
  }

  var unitOptions = PRESSURE_UNITS.map(function (u) {
    return '<option value="' + u + '"' +
      (state.pressureUnit === u ? ' selected' : '') + '>' + u +
      '</option>';
  }).join('');

  el.innerHTML =
    '<div class="card"><h3>⛽ Fuel &amp; injection</h3>' +
    '<p><span class="badge warnb">GENERIC—VERIFY — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Generic fuel/injection guide only — not OEM ' +
    'data. <strong>Fuel pressures, injector flow/coding, test ' +
    'limits, torques and procedures only from the official manual ' +
    'for the exact car. Never put a hand in a fuel spray — ' +
    'high-pressure injection injury.</strong> Saved on this ' +
    'device only.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-inject22-search placeholder="e.g. leak-off, purge, الحاقن">' +
    '</label>' +
    '<p class="muted" data-inject22-msg role="status" ' +
    'aria-live="polite"></p></div>' +

    '<div class="card"><h3>🧮 Calculators</h3>' +
    '<p class="muted">Injector flow needed — BSFC and duty are ' +
    'YOUR assumptions; 1 lb/hr ≈ 10.5 cc/min petrol approximation. ' +
    'Verify against the injector maker flow sheet.</p>' +
    '<div class="row">' +
    numInput('hp', 'Power (hp)', state.hp, 'e.g. 200') +
    numInput('cylinders', 'Cylinders', state.cylinders, 'e.g. 4') +
    numInput('bsfc', 'BSFC (lb/hp/hr, your value)', state.bsfc,
      'your assumption') +
    numInput('dutyPct', 'Max duty % (blank = 80)', state.dutyPct,
      'e.g. 80') +
    '</div><p data-inject22-flow-result></p>' +
    '<p class="muted">Injector duty from pulse width + rpm ' +
    '(4-stroke sequential concept).</p><div class="row">' +
    numInput('pulseMs', 'Pulse (ms)', state.pulseMs, 'e.g. 10') +
    numInput('rpm', 'Rpm', state.rpm, 'e.g. 6000') +
    '</div><p data-inject22-duty-result></p>' +
    '<p class="muted">Consumption, range and cost from YOUR ' +
    'measured litres/km.</p><div class="row">' +
    numInput('litresUsed', 'Litres used (L)', state.litresUsed,
      'e.g. 40') +
    numInput('kmDriven', 'Km driven', state.kmDriven, 'e.g. 500') +
    numInput('tankLitres', 'Usable tank (L)', state.tankLitres,
      'e.g. 50') +
    numInput('consumptionL100', 'Or consumption (L/100km)',
      state.consumptionL100, 'e.g. 8') +
    numInput('pricePerLitre', 'Price per litre', state.pricePerLitre,
      'e.g. 1.80') +
    '</div><p data-inject22-cons-result></p>' +
    '<p class="muted">Leak-off comparison — return volume per ' +
    'cylinder, same time/conditions, relative spread only ' +
    '(absolute limits manual-only).</p><div class="row">' +
    numInput('leak1', 'Cyl 1 leak-off', state.leak1, 'ml') +
    numInput('leak2', 'Cyl 2 leak-off', state.leak2, 'ml') +
    numInput('leak3', 'Cyl 3 leak-off', state.leak3, 'ml') +
    numInput('leak4', 'Cyl 4 leak-off', state.leak4, 'ml') +
    '</div><p data-inject22-leak-result></p>' +
    '<p class="muted">Fuel trims and rail desired vs actual — ' +
    'values from YOUR live data; targets manual-only.</p>' +
    '<div class="row">' +
    numInput('stftPct', 'STFT %', state.stftPct, 'e.g. 4') +
    numInput('ltftPct', 'LTFT %', state.ltftPct, 'e.g. 8') +
    numInput('railDesired', 'Rail desired (your unit)',
      state.railDesired, 'live data') +
    numInput('railActual', 'Rail actual (same unit)',
      state.railActual, 'live data') +
    '</div><p data-inject22-trim-result></p>' +
    '<p data-inject22-rail-result></p>' +
    '<p class="muted">Pressure unit conversion only — no system ' +
    'pressure is supplied here.</p><div class="row">' +
    numInput('pressureValue', 'Pressure value', state.pressureValue,
      'your value') +
    '<label>Unit<select data-inject22-unit>' + unitOptions +
    '</select></label>' +
    '</div><p data-inject22-pressure-result></p></div>' +

    '<div class="card"><h3>⛽ Petrol system: tank to injectors</h3>' +
    noteCards(PETROL) + '</div>' +
    '<div class="card"><h3>🛢️ Diesel common rail</h3>' +
    noteCards(DIESEL) + '</div>' +
    '<div class="card"><h3>🧪 Fuel quality &amp; contamination</h3>' +
    noteCards(CONTAMINATION) + '</div>' +
    '<div class="card"><h3>🔬 Injector testing concepts</h3>' +
    noteCards(TESTING) + '</div>' +
    '<div class="card"><h3>🩺 Diagnosis: trims, rail, hard start</h3>' +
    noteCards(DIAGNOSIS) + '</div>' +
    '<div class="card"><h3>🩺 Fault checklist</h3>' + faultHtml + '</div>' +
    '<div class="card"><h3>✅ Checklist</h3>' +
    '<p class="muted">Tick what is done; ticks go into the copied ' +
    'summary.</p>' + checkHtml + '</div>' +
    '<div class="card"><h3>⚠️ Safety</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes<input type="text" maxlength="500" ' +
    'data-inject22-field="notes" value="' + esc(state.notes) +
    '" placeholder="e.g. trims, rail desired/actual, leak-off ml"></label>' +
    '<div class="btnrow">' +
    '<button type="button" data-inject22-copy>Copy summary</button>' +
    '<button type="button" data-inject22-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-inject22-preview>' + esc(summaryText(state)) +
    '</pre></details></div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-inject22-msg]'); if (m) m.textContent = t; }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function refreshResults() {
    var flowCc = injectorFlowCcMin(state.hp, state.cylinders,
      state.bsfc, state.dutyPct == null ? undefined : state.dutyPct);
    var flowLb = injectorFlowLbHr(state.hp, state.cylinders,
      state.bsfc, state.dutyPct == null ? undefined : state.dutyPct);
    var fEl = q('[data-inject22-flow-result]');
    if (fEl) fEl.textContent = 'Injector flow: ' + (flowCc == null
      ? '— enter hp, cylinders and your BSFC'
      : flowCc + ' cc/min per injector (' + flowLb + ' lb/hr) at ' +
        (state.dutyPct == null ? 80 : state.dutyPct) +
        '% duty (GENERIC—VERIFY).');
    var duty = dutyCycleVerdict(state.pulseMs, state.rpm);
    var dEl = q('[data-inject22-duty-result]');
    if (dEl) dEl.textContent = 'Duty: ' + (duty == null
      ? '— enter pulse ms and rpm' : duty.label);
    var cons = fuelConsumptionL100km(state.litresUsed, state.kmDriven);
    var eff = cons != null ? cons : state.consumptionL100;
    var range = rangeKm(state.tankLitres, eff);
    var cost100 = costPer100km(eff, state.pricePerLitre);
    var cEl = q('[data-inject22-cons-result]');
    if (cEl) cEl.textContent =
      'Consumption: ' + (cons == null
        ? (eff == null ? '— enter litres + km, or L/100km'
          : eff + ' L/100km (entered)')
        : cons + ' L/100km (measured)') +
      ' · Range: ' + (range == null ? '— enter tank litres'
        : '≈ ' + range + ' km') +
      ' · Cost: ' + (cost100 == null ? '— enter price/litre'
        : cost100 + ' per 100 km') + ' (GENERIC—VERIFY).';
    var leak = leakOffSpreadVerdict(leakValues(state));
    var lEl = q('[data-inject22-leak-result]');
    if (lEl) lEl.textContent = 'Leak-off: ' + (leak == null
      ? '— enter at least 2 cylinder volumes' : leak.label);
    var trim = fuelTrimVerdict(state.stftPct, state.ltftPct);
    var tEl = q('[data-inject22-trim-result]');
    if (tEl) tEl.textContent = 'Fuel trims: ' + (trim == null
      ? '— enter STFT and LTFT %' : trim.label);
    var rail = railPressureDeviationVerdict(state.railDesired,
      state.railActual);
    var rEl = q('[data-inject22-rail-result]');
    if (rEl) rEl.textContent = 'Rail pressure: ' + (rail == null
      ? '— enter desired and actual from live data' : rail.label);
    var pEl = q('[data-inject22-pressure-result]');
    if (pEl) pEl.textContent = 'Pressure: ' +
      (state.pressureValue == null
        ? '— enter a value to convert'
        : state.pressureValue + ' ' + state.pressureUnit + ' = ' +
          pressureConvert(state.pressureValue, state.pressureUnit,
            'bar') + ' bar = ' +
          pressureConvert(state.pressureValue, state.pressureUnit,
            'psi') + ' psi = ' +
          pressureConvert(state.pressureValue, state.pressureUnit,
            'kPa') + ' kPa = ' +
          pressureConvert(state.pressureValue, state.pressureUnit,
            'MPa') + ' MPa (conversion only, GENERIC—VERIFY).');
    var pre = q('[data-inject22-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  var RANGES = {
    hp: [0, 3000], bsfc: [0.2, 1.5], dutyPct: [10, 100],
    pulseMs: [0, 50], rpm: [0, 15000],
    litresUsed: [0, 1000], kmDriven: [0, 100000],
    tankLitres: [0, 1000], consumptionL100: [0, 100],
    pricePerLitre: [0, 100],
    leak1: [0, 10000], leak2: [0, 10000],
    leak3: [0, 10000], leak4: [0, 10000],
    pressureValue: [0, 200000],
    stftPct: [-50, 50], ltftPct: [-50, 50],
    railDesired: [0, 10000], railActual: [0, 10000]
  };
  Array.prototype.forEach.call(el.querySelectorAll('[data-inject22-field]'),
    function (input) {
      input.addEventListener('input', function () {
        var field = input.getAttribute('data-inject22-field');
        if (field === 'notes') {
          state.notes = cleanText(input.value, 500);
        } else if (field === 'cylinders') {
          var c = parseNum(input.value);
          state.cylinders = (c == null || c < 1 || c > 16 ||
            Math.floor(c) !== c) ? null : c;
        } else if (RANGES[field]) {
          state[field] = cleanRange(input.value, RANGES[field][0],
            RANGES[field][1]);
        } else {
          return;
        }
        persist();
        refreshResults();
      });
    });

  var unitSel = q('[data-inject22-unit]');
  if (unitSel) unitSel.addEventListener('change', function () {
    if (PRESSURE_UNITS.indexOf(unitSel.value) !== -1) {
      state.pressureUnit = unitSel.value;
      persist();
      refreshResults();
    }
  });

  Array.prototype.forEach.call(el.querySelectorAll('[data-inject22-check]'),
    function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-inject22-check');
        if (!CHECK_BY_ID[id]) return;
        if (box.checked) state.checks[id] = true;
        else delete state.checks[id];
        persist();
        refreshResults();
      });
    });

  var search = q('[data-inject22-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(el.querySelectorAll('[data-inject22-item]'),
      function (node) {
        var on = !!hits[node.getAttribute('data-inject22-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80) ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-inject22-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-inject22-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderInject22(el);
  });
}

var api = {
  renderInject22: renderInject22,
  PETROL: PETROL,
  DIESEL: DIESEL,
  CONTAMINATION: CONTAMINATION,
  TESTING: TESTING,
  DIAGNOSIS: DIAGNOSIS,
  FAULTS: FAULTS,
  CHECKS: CHECKS,
  SAFETY: SAFETY,
  INJECT_KEY: INJECT_KEY,
  TAB_ID: TAB_ID,
  ROOT_ID: ROOT_ID,
  GENERIC: GENERIC,
  injectorFlowLbHr: injectorFlowLbHr,
  injectorFlowCcMin: injectorFlowCcMin,
  dutyCyclePct: dutyCyclePct,
  dutyCycleVerdict: dutyCycleVerdict,
  pulseMsForDuty: pulseMsForDuty,
  fuelConsumptionL100km: fuelConsumptionL100km,
  rangeKm: rangeKm,
  costPer100km: costPer100km,
  tripFuelLitres: tripFuelLitres,
  tripCost: tripCost,
  leakOffSpreadVerdict: leakOffSpreadVerdict,
  leakOffSpreadPct: leakOffSpreadPct,
  pressureConvert: pressureConvert,
  barToPsi: barToPsi,
  psiToBar: psiToBar,
  barToKpa: barToKpa,
  kpaToBar: kpaToBar,
  barToMpa: barToMpa,
  mpaToBar: mpaToBar,
  fuelTrimVerdict: fuelTrimVerdict,
  railPressureDeviationVerdict: railPressureDeviationVerdict,
  railPressureDeviationPct: railPressureDeviationPct,
  sanitizeState: sanitizeState,
  searchItems: searchItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoInject22 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
