'use strict';
/* MecanoData start23 (v23) — LOCAL ONLY, no network, nothing sent.
   🔋 Starting & charging generic guide (GENERIC — NOT OEM).
   Battery testing SoC/SoH, starter circuit voltage-drop,
   alternator output/ripple, parasitic drain, jump-start safety,
   smart charging / BMS concept, cables/grounds, 12-fault
   checklist. Every value is GENERIC—VERIFY: voltages, currents,
   drain limits, ripple limits, battery type/coding, torques and
   procedures only from the official manual for the exact car.
   This guide never invents an OEM specification — calculators
   only do arithmetic on numbers the user enters, with generic
   teaching bands labelled verify. Smart-charging/BMS cars may
   command voltages outside conventional bands by design.
   Parent integration: tab id start23, root element id
   start23Root, window.MecanoStart23.renderStart23(rootEl).
   State lives in localStorage key mecano_start23_v1 (this device
   only). Pure helpers first (tested in Node by
   test-start23.mjs); DOM rendering is defensive (guarded
   localStorage, esc() on all user text). */
(function () {

var START_KEY = 'mecano_start23_v1';
var TAB_ID = 'start23';
var ROOT_ID = 'start23Root';
var GENERIC = 'GENERIC — NOT OEM';

function part(id, en, darija, note) {
  return { id: id, en: en, darija: darija, note: note };
}

/* ---------------- battery testing SoC / SoH ---------------- */

var BATTERY = [
  part('batt-soc-vs-soh', 'SoC vs SoH: charge level vs health',
    'الشحن مقابل صحة البطارية',
    'GENERIC—VERIFY: state of charge (SoC) is how full the ' +
    'battery is now; state of health (SoH) is how much of its ' +
    'original capacity/cranking ability remains. A flat but ' +
    'healthy battery charges back up; a fully charged worn-out ' +
    'battery still fails a load/CCA test. Judge both, using the ' +
    'manual/tester method for the exact battery type.'),
  part('batt-resting-voltage', 'Resting voltage and surface charge',
    'جهد البطارية بعد الراحة',
    'GENERIC—VERIFY: resting (open-circuit) voltage only means ' +
    'something after surface charge from charging/driving has ' +
    'settled and loads are off/asleep, per the manual wait ' +
    'method. Measuring straight after a run or charge reads ' +
    'falsely high. Flooded, AGM, EFB and lithium batteries ' +
    'differ — never apply one voltage table to every type.'),
  part('batt-cca-load-test', 'CCA / conductance / load testing concept',
    'اختبار قدرة التشغيل CCA',
    'GENERIC—VERIFY: a conductance tester estimates cranking ' +
    'ability from internal resistance/conductance against the ' +
    'rating entered (CCA/EN/SAE standard matters); a load test ' +
    'draws a controlled heavy current and watches voltage. ' +
    'Enter the exact rating/standard from the battery label, ' +
    'charge first if the tester/manual requires it, and record ' +
    'temperature — cold batteries test weaker.'),
  part('batt-types', 'Flooded, EFB, AGM and lithium: fit the right type',
    'أنواع البطاريات: العادية وAGM وEFB',
    'GENERIC—VERIFY: stop-start and smart-charging cars often ' +
    'require EFB or AGM, and some use lithium auxiliary/start ' +
    'batteries with their own rules. Fitting a cheaper flooded ' +
    'battery where AGM/EFB is specified can cause short life, ' +
    'charging faults and stop-start failure. Type, capacity, ' +
    'CCA, terminal layout and hold-down come from the manual/' +
    'parts data for the exact car.'),
  part('batt-bms-coding', 'Battery registration / coding after replacement',
    'تسجيل البطارية الجديدة في النظام',
    'GENERIC—VERIFY: many BMS cars must be told a new battery ' +
    'was fitted (and its type/capacity) so charging strategy ' +
    'and ageing estimates reset. Skipping registration can ' +
    'overcharge the new battery or keep stop-start disabled. ' +
    'Whether coding is needed, and the exact diagnostic ' +
    'procedure, is manual-only for the exact car.'),
  part('batt-terminals', 'Terminals, clamps and corrosion',
    'أقطاب البطارية والصدأ',
    'GENERIC—VERIFY: a loose, stretched or corroded clamp adds ' +
    'resistance exactly where hundreds of cranking amps flow, ' +
    'so it can mimic a dead battery or starter. Clean posts/' +
    'clamps by the manual method, refit fully down, torque ' +
    'correctly without distorting lead posts, and protect as ' +
    'specified. White/green corrosion returning fast suggests ' +
    'venting/overcharge or a cracked post seal.'),
  part('batt-hold-down-vent', 'Hold-down, vent tube and battery location',
    'تثبيت البطارية وأنبوب التهوية',
    'GENERIC—VERIFY: the battery must be clamped so it cannot ' +
    'move, short its terminals, or crack its case; boot/cabin/' +
    'under-seat batteries often have a vent tube that must be ' +
    'connected to carry gas outside. A missing hold-down or ' +
    'disconnected vent is a safety fault, not a detail. Follow ' +
    'the manual for covers, insulation and routing.'),
  part('batt-temp-age', 'Temperature, age and short-trip effects',
    'الحرارة والعمر والمشاوير القصيرة',
    'GENERIC—VERIFY: cold thickens engine oil and slows ' +
    'battery chemistry, so a marginal battery fails on the ' +
    'first cold morning; heat accelerates ageing. Repeated ' +
    'short trips with heavy electrical loads can leave SoC ' +
    'chronically low and sulphate a lead-acid battery. Test ' +
    'before condemning, charge correctly, then retest — manual ' +
    'charger settings for the battery type.'),
  part('batt-sulphation', 'Sulphation, stratification and deep discharge',
    'الكبرتة والتفريغ العميق',
    'GENERIC—VERIFY: a lead-acid battery left discharged forms ' +
    'hard lead-sulphate crystals and loses capacity; deep ' +
    'discharge can also shed plate material. Some chargers ' +
    'have recovery modes, but a battery that will not hold ' +
    'charge/load after a correct full charge is finished. ' +
    'Never use unregulated high voltage to "revive" it — ' +
    'manual/charger-maker rules only.'),
  part('batt-aux-second', 'Auxiliary / second battery concept',
    'البطارية المساعدة الثانية',
    'GENERIC—VERIFY: some cars have a small auxiliary battery ' +
    'for stop-start, gear selector, brake hold or electronics ' +
    'backup, sometimes hidden in boot/footwell. Auxiliary-' +
    'battery warnings, stop-start faults or odd electrical ' +
    'messages may point there, not the main battery. Location, ' +
    'type and replacement/coding procedure are manual-only.')
];

/* ---------------- starter circuit + cables/grounds ---------------- */

var STARTER = [
  part('starter-circuit-map', 'Starter circuit map: heavy and control sides',
    'خريطة دائرة الديمارور',
    'GENERIC—VERIFY: the heavy side carries battery positive ' +
    'through a thick cable to the starter solenoid main ' +
    'terminal, through the motor, and back via engine/gearbox ' +
    'ground strap to battery negative. The control side is the ' +
    'key/button, relays, inhibitor/clutch switches, immobiliser ' +
    'and ECU permission that energise the solenoid. Diagnose ' +
    'which side failed before replacing parts; manual wiring ' +
    'diagram for the exact car.'),
  part('starter-voltage-drop', 'Voltage-drop testing under cranking load',
    'اختبار هبوط الجهد أثناء التشغيل',
    'GENERIC—VERIFY: voltage drop only shows while current ' +
    'flows, so measure each cable/connection segment while ' +
    'cranking (safely, per manual): battery post to clamp, ' +
    'clamp to starter terminal, engine block to battery ' +
    'negative post. The segment dropping the volts is the ' +
    'resistance. A continuity/ohm test on a thick cable proves ' +
    'almost nothing. Limits are manual-only.'),
  part('starter-solenoid', 'Solenoid: click, chatter and burnt contacts',
    'السولينويد: الطقطقة والاتصالات المحروقة',
    'GENERIC—VERIFY: the solenoid throws the pinion into the ' +
    'ring gear and closes heavy contacts to spin the motor. ' +
    'One solid click with no crank can be burnt contacts, a ' +
    'seized motor/engine, or voltage collapsing under load; ' +
    'rapid chatter usually means supply voltage falls as soon ' +
    'as load applies (battery/cable/ground). Prove supply at ' +
    'the starter under load per manual before condemning it.'),
  part('starter-motor-brushes', 'Starter motor, brushes and freewheel concept',
    'محرك الديمارور والفرش',
    'GENERIC—VERIFY: worn brushes/commutator, dry or worn ' +
    'bearings/bushes, a slipping overrunning clutch (motor ' +
    'spins, engine does not), or a jammed pinion all give ' +
    'different sounds. Slow cranking with good voltage at the ' +
    'starter and a free-turning engine points into the motor. ' +
    'Current-draw and bench tests follow the manual; never ' +
    'hammer a modern starter as a repair.'),
  part('starter-ring-gear', 'Pinion, ring gear and grinding noises',
    'ترس الديمارور والحلقة المسننة',
    'GENERIC—VERIFY: grinding/clashing on crank can be worn ' +
    'pinion or ring-gear teeth, wrong starter fitted, loose ' +
    'starter bolts, or low voltage making engagement lazy. ' +
    'Inspect teeth through the starter aperture per manual ' +
    'before fitting another starter onto a damaged ring gear. ' +
    'Metal debris in the bellhousing is evidence — record it.'),
  part('starter-cables', 'Battery/starter cables: size, length and damage',
    'كابلات البطارية والديمارور',
    'GENERIC—VERIFY: cable resistance rises with length and ' +
    'falls with cross-section area; internal corrosion under ' +
    'insulation, crushed strands, hot joints and cheap thin ' +
    'replacement cables all steal cranking volts and heat up. ' +
    'The cable calculator here is arithmetic only — replacement ' +
    'cable size, routing, insulation and terminal crimps follow ' +
    'the manual/parts data for the exact car.'),
  part('starter-grounds', 'Ground straps: engine, gearbox and body',
    'أسلاك الأرضي ديال المحرك والهيكل',
    'GENERIC—VERIFY: the starter returns its current through ' +
    'the engine/gearbox ground strap, so a corroded, loose, ' +
    'paint-insulated or missing strap causes slow/no crank, ' +
    'hot cables, and electronics hunting for other return paths ' +
    '(throttle cables, bearings, sensor grounds). Voltage-drop ' +
    'engine block to battery negative post while cranking; ' +
    'clean to bare metal and torque per manual.'),
  part('starter-inhibitor', 'Inhibitor, clutch switch and start permission',
    'مفتاح الأمان ومنع التشغيل',
    'GENERIC—VERIFY: automatics crank only in P/N, many ' +
    'manuals need clutch/brake pressed, and the ECU checks ' +
    'immobiliser, key, gear position and sometimes brake ' +
    'switch before allowing crank. No click at all with good ' +
    'battery voltage points to this permission chain — read ' +
    'live data for start request/permission per manual instead ' +
    'of bridging switches, which defeats safety interlocks.'),
  part('starter-heat-soak', 'Heat soak and hot slow-crank concept',
    'التشغيل البطيء والمحرك سخون',
    'GENERIC—VERIFY: a starter that cranks well cold but ' +
    'struggles hot may suffer heat-soaked solenoid/motor ' +
    'resistance, a missing heat shield, tight engine, or cable/' +
    'ground resistance rising with temperature. Compare ' +
    'voltage at the starter and drops cold vs hot under the ' +
    'same conditions, and refit heat shields — manual ' +
    'procedure, mind burn-hot exhaust parts nearby.')
];

/* ---------------- alternator, ripple, smart charging/BMS ---------------- */

var CHARGING = [
  part('charge-alternator-job', 'Alternator job: supply loads + recharge battery',
    'خدمة الألترناتور',
    'GENERIC—VERIFY: once running, the alternator should carry ' +
    'the car electrical loads and replace charge used in ' +
    'starting, under regulator/ECU control. Output capability ' +
    'depends on alternator rating, rpm, temperature and belt ' +
    'drive. Judge charging with voltage AND current/load ' +
    'context, not voltage alone — manual test conditions for ' +
    'the exact car.'),
  part('charge-belt-pulley', 'Belt, tensioner and overrunning pulley (OAP)',
    'الحزام وبكرة الألترناتور الحرة',
    'GENERIC—VERIFY: a slipping/worn belt, weak tensioner or ' +
    'seized overrunning alternator pulley (freewheel pulley) ' +
    'causes low output, noise, belt flutter and vibration, ' +
    'especially on diesels. Check belt condition/tension and ' +
    'pulley freewheel action by the manual method before ' +
    'condemning the alternator. Never run the engine with ' +
    'hands/tools near a moving belt.'),
  part('charge-output-test', 'Alternator output vs electrical load',
    'خرج الألترناتور مقابل الحمل الكهربائي',
    'GENERIC—VERIFY: switch on heavy loads (lights, heated ' +
    'screens/seats, blower, A/C) at the manual test rpm and ' +
    'watch whether system voltage holds and current (clamp ' +
    'meter) rises to meet demand. The headroom calculator here ' +
    'compares your entered alternator amps vs load amps only — ' +
    'rated output and pass values are manual/parts data.'),
  part('charge-ripple', 'Ripple: AC voltage from a faulty rectifier',
    'تموج الجهد من مقوم تالف',
    'GENERIC—VERIFY: the alternator makes AC, rectified to DC ' +
    'by diodes; a failed diode/stator phase leaves AC ripple ' +
    'on the DC supply, can whine through speakers, upset ' +
    'electronics, undercharge, and set odd faults. Measure AC ' +
    'millivolts or scope the output by the manual/tester ' +
    'method — ripple limits and connections are manual-only, ' +
    'the band here is a teaching flag only.'),
  part('charge-regulator-brushes', 'Regulator, brushes and slip rings',
    'منظم الجهد وفرش الألترناتور',
    'GENERIC—VERIFY: the regulator controls rotor field ' +
    'current to hold target voltage; worn brushes/slip rings ' +
    'make charging intermittent with vibration/rpm/temperature. ' +
    'Some regulators are ECU-controlled (LIN/BSS-type comms) ' +
    'and report faults. Identify the exact system in the ' +
    'manual before testing excitation/lamp circuits.'),
  part('charge-warning-lamp', 'Charge warning lamp / message concept',
    'لمبة تحذير الشحن',
    'GENERIC—VERIFY: the battery/charge lamp means the ' +
    'charging system reports a fault — it does not prove the ' +
    'battery itself is faulty. Lamp on while driving = stop ' +
    'safely soon, switch off heavy loads, and diagnose before ' +
    'the battery empties and the engine stops. Some systems ' +
    'need the lamp/excitation circuit working to start ' +
    'charging; manual wiring diagram decides.'),
  part('charge-smart-concept', 'Smart charging concept: voltage varies on purpose',
    'الشحن الذكي: الجهد كيتبدل بقصد',
    'GENERIC—VERIFY: smart-charging cars deliberately vary ' +
    'alternator voltage with SoC, temperature, load and driving ' +
    '(charge harder on overrun/braking, ease off under ' +
    'acceleration for economy/emissions). Seeing voltage move ' +
    'around, or sit lower than old fixed-regulator cars, can ' +
    'be normal strategy. Judge with BMS live data (SoC, target ' +
    'voltage, alternator command) per manual, not one reading.'),
  part('charge-bms-sensor', 'BMS current sensor on the battery terminal',
    'حساس تيار نظام إدارة البطارية BMS',
    'GENERIC—VERIFY: a current/temperature sensor at the ' +
    'battery terminal (often on the negative post) lets the ' +
    'BMS track charge in/out, SoC and SoH. Jump leads, chargers ' +
    'and accessory grounds connected on the wrong side of this ' +
    'sensor can bypass its measurement and confuse the system — ' +
    'connect exactly where the manual states for the exact car.'),
  part('charge-stop-start', 'Stop-start readiness and charging state',
    'الستوب ستارت وحالة الشحن',
    'GENERIC—VERIFY: stop-start only stops the engine when ' +
    'BMS SoC/SoH, temperature, loads and many other conditions ' +
    'allow; "stop-start unavailable" is often the system ' +
    'protecting a low/aged battery, not a fault itself. ' +
    'Replacing the battery with the wrong type or skipping ' +
    'registration keeps it disabled. Read BMS reasons/live ' +
    'data per manual before replacing parts.'),
  part('charge-overcharge', 'Overcharging: high voltage damage',
    'الشحن الزائد وخطورته',
    'GENERIC—VERIFY: sustained excessive charging voltage ' +
    'boils/vents a lead-acid battery, shortens bulb/electronics ' +
    'life, and can set multiple module faults. Causes include ' +
    'regulator/ECU control faults, poor voltage sensing ' +
    '(corroded sense/ground paths making the regulator think ' +
    'voltage is low), or wrong battery type/coding. Prove ' +
    'voltage at battery posts with a known-good meter and ' +
    'follow the manual — do not keep driving overcharging.')
];

/* ---------------- parasitic drain ---------------- */

var DRAIN = [
  part('drain-concept', 'Parasitic drain: what it is',
    'تسرب التيار والطوموبيل واقفة',
    'GENERIC—VERIFY: parasitic (key-off) drain is current ' +
    'still drawn after the car is locked and modules have gone ' +
    'to sleep. A small keep-alive draw for clocks, alarm and ' +
    'memory is normal; the allowed amount and sleep time are ' +
    'manual-only for the exact car. The time calculator here ' +
    'turns your entered drain into days of battery life — it ' +
    'supplies no allowed-drain specification.'),
  part('drain-sleep-wait', 'Wait for modules to sleep before measuring',
    'تسنى حتى تنعس الوحدات الإلكترونية',
    'GENERIC—VERIFY: after locking, modules, fans, pumps and ' +
    'telematics can stay awake for minutes or wake ' +
    'periodically; opening a door, bonnet switch, key fob ' +
    'nearby (keyless) or a charger can wake them again. Set up ' +
    'the meter, lock the car as the manual states, keep fobs ' +
    'away, and wait the full sleep period before judging drain.'),
  part('drain-measure-series', 'Measuring drain: series meter / clamp concept',
    'قياس تسرب التيار',
    'GENERIC—VERIFY: drain is measured with an ammeter in ' +
    'series with a battery lead (start on a high range, never ' +
    'crank or switch heavy loads through a handheld meter) or ' +
    'a suitable DC clamp meter zeroed correctly. Breaking the ' +
    'circuit can wake/reset modules and hide the fault — use ' +
    'the manual method (shunt/switch tricks) where specified, ' +
    'and mind radio codes/BMS relearn after disconnect.'),
  part('drain-fuse-drop', 'Fuse voltage-drop method to find the circuit',
    'طريقة هبوط الجهد على الفيوزات',
    'GENERIC—VERIFY: instead of pulling fuses (which wakes ' +
    'modules), measure millivolt drop across each fuse while ' +
    'the car sleeps; a fuse carrying current shows a small ' +
    'drop, converted to amps with the fuse-type chart for that ' +
    'fuse rating. Charts/method are tool/manual data — this ' +
    'guide supplies none. Then unplug loads on that circuit ' +
    'one at a time, waiting for re-sleep each time.'),
  part('drain-common-causes', 'Common drain culprits (generic list)',
    'أسباب شائعة لتسرب التيار',
    'GENERIC—VERIFY: glovebox/boot lamps staying on, stuck ' +
    'relays, aftermarket alarms/trackers/dashcams/radios, ' +
    'faulty alternator diodes, telematics/Bluetooth modules ' +
    'not sleeping, water in connectors, and a module kept ' +
    'awake by a faulty door/bonnet switch or network fault. ' +
    'Ask what was fitted/repaired recently — then prove the ' +
    'circuit with measurements, manual wiring diagram in hand.'),
  part('drain-battery-vs-drain', 'Flat battery: drain, charging, or battery itself?',
    'بطارية خاوية: تسرب ولا شحن ولا هي؟',
    'GENERIC—VERIFY: a battery flat after parking can be ' +
    'excess drain, undercharging on short trips, a worn-out ' +
    'battery with little reserve, or all three. Charge and ' +
    'test the battery (SoH), verify charging/BMS data, then ' +
    'measure sleep drain — in that order — before replacing ' +
    'anything. Record days parked and drain milliamps so the ' +
    'calculator maths matches the real complaint. Test limits ' +
    'and methods are manual-only for the exact car.'),
  part('drain-standby-limits', 'Long parking, storage and maintainer concept',
    'الوقوف الطويل وحافظ الشحن',
    'GENERIC—VERIFY: even a normal keep-alive drain empties a ' +
    'battery over long parking, faster in cold/heat and with ' +
    'an aged battery. For storage use the manual method: ' +
    'maintainer/charger correct for the battery type and BMS ' +
    'connection points, or disconnect procedure if specified. ' +
    'Never leave a lead-acid battery sitting discharged — ' +
    'sulphation permanently loses capacity.'),
  part('drain-network-awake', 'Network not sleeping / wake-up faults',
    'الشبكة ما كتنعسش',
    'GENERIC—VERIFY: on CAN/LIN cars one module, switch input ' +
    'or network fault can keep many modules awake, so drain ' +
    'is high but no single fuse tells the whole story. Scan ' +
    'for faults, check switch states and recent water damage/' +
    'accessory wiring, and follow the manual sleep-current/' +
    'network diagnosis. Pulling fuses randomly can create new ' +
    'faults and wake the car repeatedly.')
];

/* ---------------- jump-start + external charging safety ---------------- */

var JUMP = [
  part('jump-order-concept', 'Jump-start connection order concept',
    'ترتيب توصيل كابلات التشغيل المساعد',
    'GENERIC—VERIFY: the classic generic order is positive to ' +
    'flat battery positive, positive to donor positive, ' +
    'negative to donor negative, and the last negative to a ' +
    'solid engine/body ground point away from the flat battery ' +
    '— but the manual for the exact car (especially BMS/' +
    'auxiliary battery cars) overrides any generic order and ' +
    'may specify dedicated jump posts. Use those posts if fitted.'),
  part('jump-donor-match', 'Donor vehicle / jump pack matching',
    'مطابقة مصدر التشغيل المساعد',
    'GENERIC—VERIFY: donor voltage must match the car system ' +
    '(never jump a 12 V car from a 24 V truck system), cables/' +
    'pack must be rated for the engine (diesels need more), ' +
    'and vehicles must not touch body-to-body. A jump pack ' +
    'with reverse-polarity protection is safer than bare ' +
    'cables. Manual instructions for both vehicles decide.'),
  part('jump-sparks-gas', 'Sparks, hydrogen gas and eye protection',
    'الشرار وغاز الهيدروجين حدا البطارية',
    'GENERIC—VERIFY: charging/discharged lead-acid batteries ' +
    'can vent hydrogen; a spark at the terminal can ignite it ' +
    'and spray acid. That is why the last connection goes to ' +
    'a ground point away from the battery, faces stay back, ' +
    'and eye protection is worn. No smoking/flames, remove ' +
    'jewellery, and never lean over a battery being jumped/' +
    'charged. Manual safety instructions first.'),
  part('jump-reverse-polarity', 'Reverse polarity and short-circuit danger',
    'عكس الأقطاب وخطر القصر الكهربائي',
    'GENERIC—VERIFY: reversed jump leads or a spanner across ' +
    'terminals can melt cables, blow main fuses/fusible links, ' +
    'damage alternator diodes and modules, and injure you. ' +
    'Identify + and − by markings, not cable colour alone, ' +
    'connect one lead at a time, and keep loose ends from ' +
    'touching bodywork. If polarity was reversed, check main ' +
    'fuses/charging per manual before assuming all is well.'),
  part('jump-hybrid-ev', 'Hybrid / EV 12 V jump caution',
    'احذر مع الهجين والكهربائية 12 فولت',
    'GENERIC—VERIFY: hybrids/EVs still have a 12 V system, ' +
    'but jump points, donor rules (often never use them to ' +
    'jump another car), and wake-up procedures are maker-' +
    'specific, and orange high-voltage cables/components must ' +
    'never be touched for a 12 V jump. Only the manual ' +
    'procedure for the exact model — if in doubt, recover the ' +
    'car instead of experimenting.'),
  part('jump-after-start', 'After a jump start: charge, test, find the cause',
    'بعد التشغيل المساعد: اشحن وافحص',
    'GENERIC—VERIFY: a jump start is a rescue, not a repair. ' +
    'The battery needs a correct full charge and SoH test, ' +
    'charging/BMS data needs checking, and the reason it went ' +
    'flat (drain, short trips, age, lights left on) needs ' +
    'finding, or it will strand the driver again. Driving ' +
    'around briefly does not reliably refill a flat battery ' +
    'on smart-charging cars — manual guidance decides.'),
  part('jump-charger-safety', 'Battery charger / maintainer safety concept',
    'سلامة شاحن البطارية',
    'GENERIC—VERIFY: use a charger correct for the battery ' +
    'type (flooded/EFB/AGM/lithium settings differ), connect ' +
    'at the manual points so the BMS sensor sees the charge ' +
    'where required, ventilate, keep sparks/flames away, and ' +
    'never charge a frozen, swollen, cracked or leaking ' +
    'battery. Disconnect order and any battery-disconnect ' +
    'precautions follow the manual/charger instructions.')
];

/* ---------------- fault checklist (12) ---------------- */

function fault(id, en, darija, cause, next) {
  return { id: id, en: en, darija: darija, cause: cause, next: next };
}

var FAULTS = [
  fault('fault-no-crank-no-click', 'No crank, no click',
    'ما كيدور ما كاين طقطقة',
    'Likely start-permission chain (inhibitor/clutch/brake/' +
    'immobiliser/key), flat battery with voltage collapsing, ' +
    'main fuse/cable/ground failure, or solenoid control ' +
    'circuit open (generic).',
    'Check battery voltage at posts, dash/key messages, live ' +
    'data start request/permission, then voltage at solenoid ' +
    'control terminal while attempting crank per manual.'),
  fault('fault-single-click', 'Single click, no crank',
    'طقطقة وحدة وما كيدورش',
    'Likely solenoid engaging but heavy contacts burnt, ' +
    'starter motor seized/worn, engine seized/tight, or ' +
    'battery/cable/ground voltage collapsing under load ' +
    '(generic).',
    'Measure battery-post voltage and voltage at starter main ' +
    'terminal during the attempt; voltage-drop cables/grounds; ' +
    'confirm engine turns by hand per manual before condemning ' +
    'the starter.'),
  fault('fault-rapid-chatter', 'Rapid solenoid chatter / clicking',
    'طقطقة متكررة سريعة',
    'Likely supply voltage falling as soon as starter load ' +
    'applies: discharged/worn battery, corroded clamp, bad ' +
    'cable or ground strap (generic).',
    'Charge/test battery SoH, clean/torque clamps, voltage-' +
    'drop positive and ground paths while cranking; do not ' +
    'keep chattering it — contacts arc and burn.'),
  fault('fault-slow-crank', 'Slow / laboured cranking',
    'التشغيل ثقيل وبطيء',
    'Likely weak battery (low SoC/SoH, cold), high cable/' +
    'ground resistance, worn starter, wrong/thick oil, or a ' +
    'tight engine (generic).',
    'Record cranking voltage (min), voltage at starter, drops ' +
    'per segment, and battery test result; compare cold vs ' +
    'hot; check oil grade/level per manual.'),
  fault('fault-crank-no-start', 'Cranks normally, will not start',
    'كيدور مزيان وما كيشعلش',
    'Starter circuit is doing its job; likely fuel, spark/' +
    'glow, compression, crank signal, immobiliser or ECU ' +
    'power/ground faults (generic).',
    'Stop flattening the battery. Read codes/live data: rpm ' +
    'signal while cranking, fuel pressure/delivery, spark/glow, ' +
    'immobiliser status per manual.'),
  fault('fault-charge-lamp-on', 'Charge lamp / message on while driving',
    'لمبة الشحن شاعلة في السير',
    'Likely alternator/regulator/belt/pulley failure, broken ' +
    'charge cable/fuse, ECU/BMS control or sensing fault ' +
    '(generic).',
    'Switch off heavy loads, get safe, measure voltage at ' +
    'battery posts running vs off, inspect belt/pulley/cables, ' +
    'read charging/BMS faults per manual; do not drive until ' +
    'the battery empties.'),
  fault('fault-flat-after-parking', 'Battery flat after parking days',
    'البطارية كتخوا بعد الوقوف',
    'Likely parasitic drain (module not sleeping, lamp/relay/' +
    'accessory), worn battery with low reserve, or chronic ' +
    'undercharging from short trips (generic).',
    'Charge + SoH test, verify charging/BMS, then measure ' +
    'sleep drain after full sleep wait; compare days parked ' +
    'with calculator maths; find circuit by fuse-drop method.'),
  fault('fault-flat-after-short-trips', 'Flat / stop-start off on short trips',
    'كتخوا مع المشاوير القصيرة',
    'Likely energy balance negative: starts + loads exceed ' +
    'charge replaced, aged battery, smart-charging/BMS ' +
    'protecting SoC, or wrong battery type/coding (generic).',
    'Check BMS SoC/SoH live data, battery type/registration, ' +
    'charging command, and journey/load pattern; correct full ' +
    'charge per manual then retest.'),
  fault('fault-overcharge-signs', 'Overcharging signs / battery venting',
    'علامات الشحن الزائد',
    'Likely regulator/ECU control fault, poor voltage-sense/' +
    'ground path fooling the regulator, or wrong battery ' +
    'type/coding (generic).',
    'Measure running voltage at battery posts with a known-' +
    'good meter, inspect sense/ground wiring, read BMS/' +
    'alternator faults; do not keep driving — acid/venting ' +
    'and electronics damage risk.'),
  fault('fault-ripple-whine', 'Whine / ripple noise, odd module faults',
    'صفير كهربائي وأعطال غريبة',
    'Likely alternator rectifier diode/stator fault leaving ' +
    'AC ripple, poor grounds, or failing regulator (generic).',
    'Measure AC ripple/scope output by manual method, check ' +
    'alternator output under load and ground drops; prove ' +
    'before replacing alternator or modules.'),
  fault('fault-hot-slow-crank', 'Slow crank only when hot',
    'تشغيل ثقيل غير سخون',
    'Likely heat-soaked starter/solenoid, missing heat shield, ' +
    'cable/ground resistance rising hot, or tight hot engine ' +
    '(generic).',
    'Compare cranking voltage, starter-terminal voltage and ' +
    'segment drops cold vs hot; inspect shields/cable routing; ' +
    'mind burn-hot parts; manual tests decide.'),
  fault('fault-grinding-crank', 'Grinding / clashing on crank, or spin no-engage',
    'صرير في التشغيل ولا كيدور في الخاوي',
    'Likely worn pinion/ring-gear teeth, wrong/loose starter, ' +
    'slipping overrunning clutch, or low voltage lazy ' +
    'engagement (generic).',
    'Check battery/cable voltage under crank first, starter ' +
    'mounting/part correctness, then inspect pinion and ring ' +
    'gear teeth per manual before fitting parts.')
];

/* ---------------- checklist (persisted, 12) ---------------- */

function check(id, en, darija) {
  return { id: id, en: en, darija: darija };
}

var CHECKS = [
  check('check-battery-type-rating', 'Battery type/capacity/CCA rating recorded from label',
    'نوع البطارية وقدرتها مسجلين'),
  check('check-soc-soh', 'SoC and SoH tested (charged first if required)',
    'الشحن والصحة متفحصين'),
  check('check-terminals-clamps', 'Posts/clamps clean, fully down, torqued, protected',
    'الأقطاب نظيفة ومشدودة'),
  check('check-hold-down-vent', 'Hold-down secure, vent tube/covers refitted',
    'التثبيت والتهوية راكبين'),
  check('check-cranking-voltage', 'Cranking voltage (min) recorded',
    'جهد التشغيل مسجل'),
  check('check-voltage-drops', 'Positive + ground voltage drops measured under crank',
    'هبوط الجهد متقاس تحت الحمل'),
  check('check-charging-data', 'Charging voltage/current + BMS live data checked',
    'بيانات الشحن وBMS متشافة'),
  check('check-belt-pulley', 'Belt, tensioner and alternator pulley checked',
    'الحزام والبكرة متفحصين'),
  check('check-ripple', 'Ripple checked if noise/module faults present',
    'التموج متفحص إلا كان لازم'),
  check('check-sleep-drain', 'Sleep drain measured after full sleep wait',
    'تسرب التيار متقاس بعد النوم'),
  check('check-coding-registration', 'Battery registration/coding done if manual requires',
    'تسجيل البطارية مديور إلا كان لازم'),
  check('check-road-test', 'Restart + road test: crank, charge lamp, stop-start behaviour',
    'تجربة: تشغيل ولمبة الشحن والستوب ستارت')
];

/* ---------------- safety ---------------- */

var SAFETY = [
  { id: 'safety-generic', darija: 'الحدود والإجراءات غير من الدليل الرسمي',
    en: 'Voltages, currents, drain/ripple limits, battery ' +
      'type/coding, torques and procedures only from the ' +
      'official manual for the exact car — this guide is ' +
      'GENERIC—VERIFY, not OEM. Smart-charging/BMS cars may ' +
      'command voltages outside conventional bands by design.' },
  { id: 'safety-acid-gas', darija: 'حمض البطارية وغاز الهيدروجين خطر',
    en: 'Battery acid burns eyes/skin and charging batteries ' +
      'can vent explosive hydrogen: eye protection, no ' +
      'smoking/sparks/flames, ventilate, faces back, and wash ' +
      'acid contact with plenty of water and seek medical ' +
      'advice. Never lean over a battery being jumped/charged.' },
  { id: 'safety-short-circuit', darija: 'ما تقصرش أقطاب البطارية أبدا',
    en: 'Never short battery terminals or let tools/jewellery ' +
      'bridge positive to bodywork: cables melt, batteries can ' +
      'burst, and modules/alternator diodes die. Identify + ' +
      'and − by markings, remove jewellery, insulate loose ' +
      'leads, and follow the manual disconnect order.' },
  { id: 'safety-jump-order', darija: 'ترتيب كابلات المساعدة من الدليل',
    en: 'Jump-start only by the manual order/posts for the ' +
      'exact car (BMS and hybrid/EV rules differ), matching ' +
      'voltage (never 24 V into a 12 V car), last negative to ' +
      'a ground point away from the flat battery where the ' +
      'manual states it. Reverse polarity can destroy ' +
      'electronics.' },
  { id: 'safety-hybrid-ev-hv', darija: 'ما تقيسش كابلات الجهد العالي البرتقالية',
    en: 'Hybrid/EV: never touch orange high-voltage cables or ' +
      'components for a 12 V jump/charge. Use only the manual ' +
      '12 V jump points/procedure for the exact model, or ' +
      'recover the car — high voltage can kill.' },
  { id: 'safety-cranking-tests', darija: 'احذر أثناء قياس التشغيل',
    en: 'Cranking/voltage-drop tests: car in park/neutral, ' +
      'handbrake on, wheels chocked, leads clear of belts/fans/' +
      'hot exhaust, helper briefed, short crank bursts with ' +
      'cooling rests so the starter/cables do not overheat. ' +
      'Never crank through a handheld meter on amps range.' },
  { id: 'safety-damaged-battery', darija: 'بطارية منتفخة ولا مشققة ما تتشحنش',
    en: 'Never charge or jump a frozen, swollen, cracked, ' +
      'leaking or hot/smelling battery. Isolate it, protect ' +
      'eyes/skin, and replace/recycle it through proper ' +
      'channels — old batteries are hazardous waste, never ' +
      'household rubbish.' },
  { id: 'safety-do-not-drive', darija: 'لمبة الشحن شاعلة يعني وقف بأمان',
    en: 'Charge lamp on, overcharging/venting battery, burning ' +
      'cable smell, or repeated cutting out = stop safely and ' +
      'do not keep driving until diagnosed. Tell the driver ' +
      'plainly; a flat battery can stop the engine in traffic.' }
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
function round3(n) { return Math.round(n * 1000) / 1000; }
function round6(n) { return Math.round(n * 1000000) / 1000000; }

/* voltageDropVolts(amps, ohms) -> V = I x R for USER-ENTERED
   current and resistance. Arithmetic only; allowed drop for a
   circuit is manual-only. Null junk/negative/absurd. */
function voltageDropVolts(amps, ohms) {
  var a = parseNum(amps), r = parseNum(ohms);
  if (a == null || r == null) return null;
  if (a < 0 || a > 2000 || r < 0 || r > 10) return null;
  return round3(a * r);
}

/* resistanceFromVoltageDrop(dropVolts, amps) -> R = V / I, the
   resistance a measured drop implies at that current.
   Null junk/negative/zero amps/absurd. */
function resistanceFromVoltageDrop(dropVolts, amps) {
  var v = parseNum(dropVolts), a = parseNum(amps);
  if (v == null || a == null) return null;
  if (v < 0 || v > 30 || a <= 0 || a > 2000) return null;
  return round6(v / a);
}

/* voltageDropPct(dropVolts, systemVolts) -> drop as % of the
   USER-ENTERED system voltage. Null junk/zero/absurd. */
function voltageDropPct(dropVolts, systemVolts) {
  var v = parseNum(dropVolts), s = parseNum(systemVolts);
  if (v == null || s == null) return null;
  if (v < 0 || v > 30 || s <= 0 || s > 60) return null;
  return round2(v / s * 100);
}

/* voltageDropVerdict(dropVolts, userLimitVolts) -> comparison
   against a USER-ENTERED limit only (from the manual for that
   circuit). This guide supplies no allowed-drop specification. */
function voltageDropVerdict(dropVolts, userLimitVolts) {
  var v = parseNum(dropVolts), lim = parseNum(userLimitVolts);
  if (v == null || lim == null) return null;
  if (v < 0 || v > 30 || lim <= 0 || lim > 30) return null;
  var ratio = round3(v / lim);
  var code = v < lim ? 'under-user-limit'
    : (v === lim ? 'at-user-limit' : 'over-user-limit');
  var label = 'Voltage drop ' + v + ' V vs your entered limit ' +
    lim + ' V = ' + ratio + '× limit — ' +
    (code === 'under-user-limit' ? 'under that entered limit'
      : code === 'at-user-limit' ? 'exactly at that entered limit'
      : 'over that entered limit: that segment is stealing ' +
        'volts — clean/repair it') +
    '; allowed drop only from the manual for this circuit ' +
    '(GENERIC—VERIFY)';
  return {
    dropVolts: round3(v), userLimitVolts: round3(lim), ratio: ratio,
    pctOfLimit: round1(v / lim * 100),
    code: code, label: label, generic: GENERIC
  };
}

/* starterVoltageVolts(batteryVolts, positiveDrop, groundDrop)
   -> volts actually left at the starter: battery minus both
   drops, all USER-MEASURED while cranking. Null if entries
   imply a negative result (entry/measurement error). */
function starterVoltageVolts(batteryVolts, positiveDrop, groundDrop) {
  var b = parseNum(batteryVolts), p = parseNum(positiveDrop);
  var g = parseNum(groundDrop);
  if (b == null || p == null || g == null) return null;
  if (b <= 0 || b > 30 || p < 0 || p > 30 || g < 0 || g > 30) return null;
  var v = b - p - g;
  if (v < 0) return null;
  return round2(v);
}

/* Generic resistivity approximations at about 20 C, labelled
   generic: copper 0.0175, aluminium 0.0282 ohm·mm2/m. Real
   cable alloy, temperature and terminations change resistance;
   replacement cable size is manual/parts data. */
var CABLE_RHO = { copper: 0.0175, aluminium: 0.0282, aluminum: 0.0282 };

function cableRhoFor(material) {
  var m = cleanText(material, 20).toLowerCase();
  return Object.prototype.hasOwnProperty.call(CABLE_RHO, m)
    ? CABLE_RHO[m] : null;
}

/* cableResistanceOhms(lengthM, areaMm2, material) -> R = rho x
   L / A for ONE-WAY length entered. Double it for a same-size
   return path, or use cableVoltageDropVolts roundTrip.
   Null junk/zero/unknown material/absurd. */
function cableResistanceOhms(lengthM, areaMm2, material) {
  var l = parseNum(lengthM), a = parseNum(areaMm2);
  var rho = cableRhoFor(material);
  if (l == null || a == null || rho == null) return null;
  if (l <= 0 || l > 100 || a <= 0 || a > 1000) return null;
  return round6(rho * l / a);
}

/* cableVoltageDropVolts(amps, lengthM, areaMm2, material,
   roundTrip) -> I x R; roundTrip === true doubles the length
   (feed + same-size return). Terminations/corrosion add more.
   Null junk/unknown material/absurd. */
function cableVoltageDropVolts(amps, lengthM, areaMm2, material,
    roundTrip) {
  var a = parseNum(amps);
  var r = cableResistanceOhms(lengthM, areaMm2, material);
  if (a == null || r == null) return null;
  if (a < 0 || a > 2000) return null;
  return round3(a * r * (roundTrip === true ? 2 : 1));
}

/* parasiticDrainTime(capacityAh, drainMa, usablePct?) -> how
   long the USER-ENTERED drain takes to consume the usable
   share of the USER-ENTERED battery capacity. usablePct
   defaults to 50 only when omitted. Estimate only: real life
   depends on SoC/SoH, temperature, wake-ups and reserve
   needed to still crank. Null junk/zero/absurd. */
function parasiticDrainTime(capacityAh, drainMa, usablePct) {
  var cap = parseNum(capacityAh), ma = parseNum(drainMa);
  var use = usablePct === undefined ? 50 : parseNum(usablePct);
  if (cap == null || ma == null || use == null) return null;
  if (cap <= 0 || cap > 300 || ma <= 0 || ma > 5000 ||
      use <= 0 || use > 100) return null;
  var usableAh = cap * use / 100;
  var hours = usableAh / (ma / 1000);
  var days = round1(hours / 24);
  return {
    capacityAh: round2(cap), drainMa: round2(ma),
    usablePct: round2(use), usableAh: round2(usableAh),
    hours: round1(hours), days: days,
    label: 'At ' + ma + ' mA drain, ' + use + '% of ' + cap +
      ' Ah (' + round2(usableAh) + ' Ah) lasts ≈ ' +
      round1(hours) + ' hours ≈ ' + days + ' days (generic ' +
      'estimate from your inputs) — real cranking reserve is ' +
      'less, allowed drain is manual-only (GENERIC—VERIFY)',
    generic: GENERIC
  };
}

function parasiticDrainDays(capacityAh, drainMa, usablePct) {
  var v = parasiticDrainTime(capacityAh, drainMa, usablePct);
  return v ? v.days : null;
}

/* parasiticChargeAh(drainMa, hours) -> amp-hours consumed.
   Null junk/negative/absurd. */
function parasiticChargeAh(drainMa, hours) {
  var ma = parseNum(drainMa), h = parseNum(hours);
  if (ma == null || h == null) return null;
  if (ma < 0 || ma > 5000 || h < 0 || h > 100000) return null;
  return round2(ma / 1000 * h);
}

/* maxParasiticMa(capacityAh, days, usablePct?) -> drain budget
   in mA to survive the entered parked days on the usable
   share. Inverse of parasiticDrainTime. Null junk/absurd. */
function maxParasiticMa(capacityAh, days, usablePct) {
  var cap = parseNum(capacityAh), d = parseNum(days);
  var use = usablePct === undefined ? 50 : parseNum(usablePct);
  if (cap == null || d == null || use == null) return null;
  if (cap <= 0 || cap > 300 || d <= 0 || d > 3650 ||
      use <= 0 || use > 100) return null;
  return round1(cap * use / 100 / (d * 24) * 1000);
}

/* crankingVoltageVerdict(volts) -> generic teaching flag for
   minimum battery-post voltage while cranking. Engine size,
   temperature, oil, battery size/type and meter min/max
   capture all change the picture; maker criteria decide.
   Null junk/negative/absurd. */
function crankingVoltageVerdict(volts) {
  var v = parseNum(volts);
  if (v == null || v < 0 || v > 30) return null;
  var code, label;
  if (v >= 10) {
    code = 'higher-generic';
    label = 'Cranking voltage ' + round2(v) + ' V — higher ' +
      'generic band; still judge with temperature, engine and ' +
      'maker criteria (GENERIC—VERIFY)';
  } else if (v >= 9.6) {
    code = 'borderline-check';
    label = 'Cranking voltage ' + round2(v) + ' V — borderline ' +
      'generic band; check battery SoC/SoH, clamps and cable/' +
      'ground drops (GENERIC—VERIFY)';
  } else if (v >= 8) {
    code = 'low-suspect';
    label = 'Cranking voltage ' + round2(v) + ' V — low generic ' +
      'flag; suspect discharged/worn battery or high circuit ' +
      'resistance, prove segment by segment (GENERIC—VERIFY)';
  } else {
    code = 'very-low';
    label = 'Cranking voltage ' + round2(v) + ' V — very low ' +
      'generic flag; battery collapsing or severe resistance/' +
      'seizure suspect, stop cranking and diagnose ' +
      '(GENERIC—VERIFY)';
  }
  return { volts: round2(v), code: code, label: label, generic: GENERIC };
}

/* chargingVoltageVerdict(volts) -> generic teaching flag only.
   Smart-charging/BMS cars deliberately command voltages
   outside conventional bands; judge with BMS target/live data
   and manual test conditions, never this band alone. */
function chargingVoltageVerdict(volts) {
  var v = parseNum(volts);
  if (v == null || v < 0 || v > 30) return null;
  var code, label;
  if (v < 12.6) {
    code = 'low-check';
    label = 'Charging voltage ' + round2(v) + ' V — low generic ' +
      'flag while running; check belt/pulley, alternator ' +
      'output under load, cables/fuse and BMS command — smart ' +
      'strategy must be ruled out with live data (GENERIC—VERIFY)';
  } else if (v < 13.5) {
    code = 'smart-or-low-check';
    label = 'Charging voltage ' + round2(v) + ' V — below old ' +
      'fixed-regulator habits; can be smart-charging strategy ' +
      'or weak output, judge with BMS SoC/target and load test ' +
      '(GENERIC—VERIFY)';
  } else if (v <= 14.8) {
    code = 'conventional-range-generic';
    label = 'Charging voltage ' + round2(v) + ' V — conventional ' +
      'generic range; still confirm output current under load ' +
      'and BMS data, voltage alone is not a pass (GENERIC—VERIFY)';
  } else if (v <= 15.2) {
    code = 'high-check';
    label = 'Charging voltage ' + round2(v) + ' V — high generic ' +
      'flag; some smart/cold strategies command high briefly, ' +
      'but verify with BMS target and manual limits ' +
      '(GENERIC—VERIFY)';
  } else {
    code = 'very-high-check';
    label = 'Charging voltage ' + round2(v) + ' V — very high ' +
      'generic flag; overcharge suspect, stop and diagnose ' +
      'regulator/sensing/BMS before battery/electronics damage ' +
      '(GENERIC—VERIFY)';
  }
  return { volts: round2(v), code: code, label: label, generic: GENERIC };
}

/* restingSocEstimate(volts) -> rough SoC % from rested voltage
   for a generic flooded lead-acid battery ONLY, by linear
   interpolation between teaching points. AGM/EFB/lithium,
   temperature, acid stratification and surface charge differ;
   manual/tester method decides. Null junk/absurd. */
var SOC_POINTS = [
  [11.9, 0], [12.1, 25], [12.3, 50], [12.5, 75], [12.7, 100]
];

function restingSocEstimate(volts) {
  var v = parseNum(volts);
  if (v == null || v < 0 || v > 30) return null;
  var pct;
  if (v <= SOC_POINTS[0][0]) pct = 0;
  else if (v >= SOC_POINTS[SOC_POINTS.length - 1][0]) pct = 100;
  else {
    pct = 0;
    for (var i = 1; i < SOC_POINTS.length; i++) {
      if (v <= SOC_POINTS[i][0]) {
        var x0 = SOC_POINTS[i - 1][0], y0 = SOC_POINTS[i - 1][1];
        var x1 = SOC_POINTS[i][0], y1 = SOC_POINTS[i][1];
        pct = y0 + (v - x0) / (x1 - x0) * (y1 - y0);
        break;
      }
    }
  }
  pct = round1(pct);
  var code = pct >= 75 ? 'higher' : (pct >= 50 ? 'mid' :
    (pct >= 25 ? 'low' : 'discharged-suspect'));
  return {
    volts: round2(v), socPct: pct, code: code,
    label: 'Rested ' + round2(v) + ' V ≈ ' + pct + '% SoC ' +
      '(rough generic flooded lead-acid estimate only; AGM/' +
      'EFB/lithium, temperature and surface charge differ — ' +
      'manual/tester method decides, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

function restingSocPct(volts) {
  var v = restingSocEstimate(volts);
  return v ? v.socPct : null;
}

/* sohPct(measured, rated) -> measured as % of rated, same
   units/standard (e.g. tested CCA vs label CCA). Arithmetic
   only. Null junk/zero rated/absurd. */
function sohPct(measured, rated) {
  var m = parseNum(measured), r = parseNum(rated);
  if (m == null || r == null) return null;
  if (m < 0 || m > 3000 || r <= 0 || r > 3000) return null;
  return round1(m / r * 100);
}

/* sohVerdict(measured, rated) -> generic teaching flag on the
   SoH ratio. Tester standard, temperature and charge state
   matter; maker/tester criteria decide replacement. */
function sohVerdict(measured, rated) {
  var pct = sohPct(measured, rated);
  if (pct == null) return null;
  var code, label;
  if (pct >= 80) {
    code = 'higher-generic';
    label = 'SoH ≈ ' + pct + '% of entered rating — higher ' +
      'generic band; still judge with tester criteria, ' +
      'temperature and charge state (GENERIC—VERIFY)';
  } else if (pct >= 60) {
    code = 'reduced-check';
    label = 'SoH ≈ ' + pct + '% of entered rating — reduced ' +
      'generic band; charge correctly and retest, plan ' +
      'replacement by maker/tester criteria (GENERIC—VERIFY)';
  } else {
    code = 'low-suspect';
    label = 'SoH ≈ ' + pct + '% of entered rating — low generic ' +
      'flag; worn-out battery suspect after a correct full ' +
      'charge and retest (GENERIC—VERIFY)';
  }
  return {
    measured: round2(parseNum(measured)), rated: round2(parseNum(rated)),
    sohPct: pct, code: code, label: label, generic: GENERIC
  };
}

/* alternatorHeadroom(alternatorAmps, loadAmps) -> headroom and
   load % from USER-ENTERED rated/available alternator amps
   and total load amps. Real available output varies with rpm/
   temperature/BMS command; ratings are parts/manual data. */
function alternatorHeadroom(alternatorAmps, loadAmps) {
  var alt = parseNum(alternatorAmps), load = parseNum(loadAmps);
  if (alt == null || load == null) return null;
  if (alt <= 0 || alt > 1000 || load < 0 || load > 1000) return null;
  var head = round1(alt - load);
  var pct = round1(load / alt * 100);
  var code = pct > 100 ? 'over' : (pct > 85 ? 'tight' :
    (pct > 70 ? 'watch' : 'headroom'));
  var label = code === 'over'
    ? 'Load ' + load + ' A exceeds entered alternator ' + alt +
      ' A (' + pct + '%) — battery makes up the deficit and ' +
      'discharges (GENERIC—VERIFY; real output rpm/temp/BMS ' +
      'dependent)'
    : code === 'tight'
      ? 'Load ' + pct + '% of entered alternator amps, headroom ' +
        head + ' A — tight generic flag, little left to recharge ' +
        'battery (GENERIC—VERIFY)'
      : code === 'watch'
        ? 'Load ' + pct + '% of entered alternator amps, headroom ' +
          head + ' A — working hard, generic watch flag ' +
          '(GENERIC—VERIFY)'
        : 'Load ' + pct + '% of entered alternator amps, headroom ' +
          head + ' A — headroom remains on entered numbers ' +
          '(GENERIC—VERIFY; confirm output under load)';
  return {
    alternatorAmps: round2(alt), loadAmps: round2(load),
    headroomAmps: head, loadPct: pct,
    code: code, label: label, generic: GENERIC
  };
}

/* loadAmpsFromWatts(watts, volts) + electricalPowerWatts. */
function loadAmpsFromWatts(watts, volts) {
  var w = parseNum(watts), v = parseNum(volts);
  if (w == null || v == null) return null;
  if (w < 0 || w > 50000 || v <= 0 || v > 60) return null;
  return round2(w / v);
}

function electricalPowerWatts(volts, amps) {
  var v = parseNum(volts), a = parseNum(amps);
  if (v == null || a == null) return null;
  if (v < 0 || v > 60 || a < 0 || a > 2000) return null;
  return round1(v * a);
}

/* rippleVerdict(millivoltsAc) -> generic teaching flag for
   USER-MEASURED AC ripple. Meter/scope method, load and rpm
   change readings; limits are manual/tester-only. */
function rippleVerdict(millivoltsAc) {
  var mv = parseNum(millivoltsAc);
  if (mv == null || mv < 0 || mv > 10000) return null;
  var code, label;
  if (mv <= 50) {
    code = 'lower-generic';
    label = 'Ripple ' + round1(mv) + ' mV AC — lower generic ' +
      'band by your method; compare manual/tester limit and ' +
      'method (GENERIC—VERIFY)';
  } else if (mv <= 100) {
    code = 'check';
    label = 'Ripple ' + round1(mv) + ' mV AC — check generic ' +
      'band; repeat under load at manual conditions, inspect ' +
      'grounds/connections (GENERIC—VERIFY)';
  } else {
    code = 'high-suspect';
    label = 'Ripple ' + round1(mv) + ' mV AC — high generic ' +
      'flag; rectifier diode/stator fault suspect, prove by ' +
      'manual/tester method before replacing alternator ' +
      '(GENERIC—VERIFY)';
  }
  return {
    millivoltsAc: round1(mv), code: code, label: label,
    generic: GENERIC
  };
}

/* batteryChargeTimeHours(capacityAh, fromSocPct, toSocPct,
   chargerAmps, efficiencyPct?) -> rough hours to add the SoC
   share at entered charger amps. Efficiency defaults to 85
   only when omitted; real charging tapers and BMS/charger
   strategy decides. Null junk/absurd/to<=from. */
function batteryChargeTimeHours(capacityAh, fromSocPct, toSocPct,
    chargerAmps, efficiencyPct) {
  var cap = parseNum(capacityAh), from = parseNum(fromSocPct);
  var to = parseNum(toSocPct), amps = parseNum(chargerAmps);
  var eff = efficiencyPct === undefined ? 85 : parseNum(efficiencyPct);
  if (cap == null || from == null || to == null || amps == null ||
      eff == null) return null;
  if (cap <= 0 || cap > 300 || from < 0 || from > 100 ||
      to <= 0 || to > 100 || to <= from ||
      amps <= 0 || amps > 500 || eff <= 0 || eff > 100) return null;
  var ahNeeded = cap * (to - from) / 100;
  return round2(ahNeeded / (amps * eff / 100));
}

/* ---------------- state (local only) ---------------- */

var CHECK_BY_ID = {};
CHECKS.forEach(function (c) { CHECK_BY_ID[c.id] = c; });

var CABLE_MATERIALS = ['copper', 'aluminium'];

function emptyState() {
  return {
    version: 1,
    dropAmps: null, dropOhms: null, dropVolts: null,
    dropLimitVolts: null, systemVolts: null,
    batteryVolts: null, positiveDropVolts: null,
    groundDropVolts: null,
    cableLengthM: null, cableAreaMm2: null,
    cableMaterial: 'copper', cableRoundTrip: false,
    capacityAh: null, drainMa: null, usablePct: null,
    parkedDays: null, drainHours: null,
    crankingVolts: null, chargingVolts: null, restingVolts: null,
    measuredCca: null, ratedCca: null,
    alternatorAmps: null, loadAmps: null, loadWatts: null,
    rippleMv: null,
    chargeFromPct: null, chargeToPct: null, chargerAmps: null,
    checks: {}, notes: ''
  };
}

function cleanRange(v, lo, hi) {
  var n = parseNum(v);
  if (n == null || n < lo || n > hi) return null;
  return round3(n);
}

function sanitizeState(raw) {
  var out = emptyState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  out.dropAmps = cleanRange(raw.dropAmps, 0, 2000);
  out.dropOhms = cleanRange(raw.dropOhms, 0, 10);
  out.dropVolts = cleanRange(raw.dropVolts, 0, 30);
  out.dropLimitVolts = cleanRange(raw.dropLimitVolts, 0, 30);
  out.systemVolts = cleanRange(raw.systemVolts, 0, 60);
  out.batteryVolts = cleanRange(raw.batteryVolts, 0, 30);
  out.positiveDropVolts = cleanRange(raw.positiveDropVolts, 0, 30);
  out.groundDropVolts = cleanRange(raw.groundDropVolts, 0, 30);
  out.cableLengthM = cleanRange(raw.cableLengthM, 0, 100);
  out.cableAreaMm2 = cleanRange(raw.cableAreaMm2, 0, 1000);
  out.cableMaterial = CABLE_MATERIALS.indexOf(raw.cableMaterial) !== -1
    ? raw.cableMaterial : 'copper';
  out.cableRoundTrip = raw.cableRoundTrip === true;
  out.capacityAh = cleanRange(raw.capacityAh, 0, 300);
  out.drainMa = cleanRange(raw.drainMa, 0, 5000);
  out.usablePct = cleanRange(raw.usablePct, 0, 100);
  out.parkedDays = cleanRange(raw.parkedDays, 0, 3650);
  out.drainHours = cleanRange(raw.drainHours, 0, 100000);
  out.crankingVolts = cleanRange(raw.crankingVolts, 0, 30);
  out.chargingVolts = cleanRange(raw.chargingVolts, 0, 30);
  out.restingVolts = cleanRange(raw.restingVolts, 0, 30);
  out.measuredCca = cleanRange(raw.measuredCca, 0, 3000);
  out.ratedCca = cleanRange(raw.ratedCca, 0, 3000);
  out.alternatorAmps = cleanRange(raw.alternatorAmps, 0, 1000);
  out.loadAmps = cleanRange(raw.loadAmps, 0, 1000);
  out.loadWatts = cleanRange(raw.loadWatts, 0, 50000);
  out.rippleMv = cleanRange(raw.rippleMv, 0, 10000);
  out.chargeFromPct = cleanRange(raw.chargeFromPct, 0, 100);
  out.chargeToPct = cleanRange(raw.chargeToPct, 0, 100);
  out.chargerAmps = cleanRange(raw.chargerAmps, 0, 500);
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

function summaryText(raw) {
  var s = sanitizeState(raw);
  var dropCalc = voltageDropVolts(s.dropAmps, s.dropOhms);
  var dropVerdict = voltageDropVerdict(s.dropVolts, s.dropLimitVolts);
  var impliedR = resistanceFromVoltageDrop(s.dropVolts, s.dropAmps);
  var starterV = starterVoltageVolts(s.batteryVolts,
    s.positiveDropVolts, s.groundDropVolts);
  var cableR = cableResistanceOhms(s.cableLengthM, s.cableAreaMm2,
    s.cableMaterial);
  var cableDrop = cableVoltageDropVolts(s.dropAmps, s.cableLengthM,
    s.cableAreaMm2, s.cableMaterial, s.cableRoundTrip);
  var drain = parasiticDrainTime(s.capacityAh, s.drainMa,
    s.usablePct == null ? undefined : s.usablePct);
  var drainBudget = maxParasiticMa(s.capacityAh, s.parkedDays,
    s.usablePct == null ? undefined : s.usablePct);
  var crank = crankingVoltageVerdict(s.crankingVolts);
  var charging = chargingVoltageVerdict(s.chargingVolts);
  var soc = restingSocEstimate(s.restingVolts);
  var soh = sohVerdict(s.measuredCca, s.ratedCca);
  var effectiveLoad = s.loadAmps != null ? s.loadAmps
    : loadAmpsFromWatts(s.loadWatts, s.systemVolts);
  var headroom = alternatorHeadroom(s.alternatorAmps, effectiveLoad);
  var ripple = rippleVerdict(s.rippleMv);
  var chargeH = batteryChargeTimeHours(s.capacityAh,
    s.chargeFromPct, s.chargeToPct, s.chargerAmps);
  var lines = [];
  lines.push('MecanoData — Starting & charging (GENERIC—VERIFY — NOT OEM)');
  lines.push('Voltages, currents, drain/ripple limits, battery ' +
    'type/coding, torques and procedures only from the official ' +
    'manual for this exact car. Smart-charging/BMS voltage may ' +
    'vary by design. Never short terminals or jump by guesswork.');
  lines.push('');
  lines.push('Voltage drop (I×R): ' + (dropCalc == null
    ? '— enter amps and ohms'
    : s.dropAmps + ' A × ' + s.dropOhms + ' Ω = ' + dropCalc +
      ' V (GENERIC—VERIFY)'));
  lines.push('Measured drop vs your limit: ' + (dropVerdict == null
    ? '— enter measured drop V and your manual limit V'
    : dropVerdict.label));
  if (impliedR != null) {
    lines.push('Implied resistance from drop: ' + impliedR +
      ' Ω at ' + s.dropAmps + ' A (GENERIC—VERIFY)');
  }
  lines.push('Voltage left at starter: ' + (starterV == null
    ? '— enter battery V, positive drop V and ground drop V ' +
      'while cranking'
    : starterV + ' V (' + s.batteryVolts + ' − ' +
      s.positiveDropVolts + ' − ' + s.groundDropVolts +
      ') (GENERIC—VERIFY)'));
  lines.push('Cable resistance/drop: ' + (cableR == null
    ? '— enter cable length m, area mm² and material'
    : s.cableLengthM + ' m, ' + s.cableAreaMm2 + ' mm² ' +
      s.cableMaterial + ' = ' + cableR + ' Ω one-way' +
      (cableDrop == null ? ''
        : '; drop at ' + s.dropAmps + ' A = ' + cableDrop + ' V' +
          (s.cableRoundTrip ? ' (round trip)' : ' (one-way)')) +
      ' (generic resistivity, terminations add more, ' +
      'GENERIC—VERIFY)'));
  lines.push('Parasitic drain time: ' + (drain == null
    ? '— enter battery Ah and drain mA (usable % blank = 50)'
    : drain.label));
  if (drainBudget != null) {
    lines.push('Drain budget for ' + s.parkedDays + ' parked ' +
      'days: ≈ ' + drainBudget + ' mA on entered capacity/' +
      'usable share (generic estimate, allowed drain ' +
      'manual-only, GENERIC—VERIFY)');
  }
  lines.push('Cranking voltage: ' + (crank == null
    ? '— enter minimum volts while cranking' : crank.label));
  lines.push('Charging voltage: ' + (charging == null
    ? '— enter running volts at battery posts' : charging.label));
  lines.push('Resting SoC estimate: ' + (soc == null
    ? '— enter rested volts (flooded estimate only)' : soc.label));
  lines.push('Battery SoH: ' + (soh == null
    ? '— enter measured and rated CCA (same standard)'
    : soh.label));
  lines.push('Alternator vs load: ' + (headroom == null
    ? '— enter alternator amps and load amps (or load watts + ' +
      'system volts)'
    : headroom.label));
  lines.push('Ripple: ' + (ripple == null
    ? '— enter measured mV AC ripple' : ripple.label));
  if (chargeH != null) {
    lines.push('Charge time estimate: ≈ ' + chargeH + ' hours ' +
      'from ' + s.chargeFromPct + '% to ' + s.chargeToPct +
      '% at ' + s.chargerAmps + ' A on ' + s.capacityAh +
      ' Ah (85% efficiency assumption, tapering ignored, ' +
      'GENERIC—VERIFY)');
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
  BATTERY.forEach(function (it) { push('battery', it, it.en + ' ' + it.note); });
  STARTER.forEach(function (it) { push('starter', it, it.en + ' ' + it.note); });
  CHARGING.forEach(function (it) { push('charging', it, it.en + ' ' + it.note); });
  DRAIN.forEach(function (it) { push('drain', it, it.en + ' ' + it.note); });
  JUMP.forEach(function (it) { push('jump', it, it.en + ' ' + it.note); });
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
    var raw = lsRaw(START_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(START_KEY, JSON.stringify(sanitizeState(state)));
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
  return '<div class="card" data-start23-item="' + esc(it.id) + '">' +
    '<p><strong>' + esc(it.en) + '</strong></p>' + darijaHtml(it.darija) +
    bodyHtml + '</div>';
}

function noteCards(list) {
  return list.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');
}

/* renderStart23(rootEl) — parent integrates tab start23 with
   root element id start23Root; defensive, local only. */
function renderStart23(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var faultHtml = FAULTS.map(function (it) {
    return cardHtml(it,
      '<p class="muted"><strong>Likely cause:</strong> ' + esc(it.cause) +
      '</p><p class="muted"><strong>Next check:</strong> ' + esc(it.next) +
      '</p>');
  }).join('');

  var checkHtml = CHECKS.map(function (it) {
    return '<div class="card" data-start23-item="' + esc(it.id) + '">' +
      '<label><input type="checkbox" data-start23-check="' + esc(it.id) +
      '"' + (state.checks[it.id] ? ' checked' : '') + '> <strong>' +
      esc(it.en) + '</strong></label>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (it) {
    return '<div class="card" data-start23-item="' + esc(it.id) + '">' +
      '<p>⚠️ ' + esc(it.en) + '</p>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  function numInput(field, label, value, ph) {
    return '<label>' + label +
      '<input type="number" inputmode="decimal" step="any" ' +
      'data-start23-field="' + field + '" value="' +
      esc(value == null ? '' : value) + '" placeholder="' + ph +
      '"></label>';
  }

  var materialOptions = CABLE_MATERIALS.map(function (m) {
    return '<option value="' + m + '"' +
      (state.cableMaterial === m ? ' selected' : '') + '>' + m +
      '</option>';
  }).join('');

  el.innerHTML =
    '<div class="card"><h3>🔋 Starting &amp; charging</h3>' +
    '<p><span class="badge warnb">GENERIC—VERIFY — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Generic starting/charging guide only — not OEM ' +
    'data. <strong>Voltages, currents, drain/ripple limits, battery ' +
    'type/coding, torques and procedures only from the official manual ' +
    'for the exact car. Smart-charging/BMS voltage may vary by design. ' +
    'Never short terminals or jump by guesswork.</strong> Saved on this ' +
    'device only.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-start23-search placeholder="e.g. voltage drop, BMS, البطارية">' +
    '</label>' +
    '<p class="muted" data-start23-msg role="status" ' +
    'aria-live="polite"></p></div>' +

    '<div class="card"><h3>🧮 Calculators</h3>' +
    '<p class="muted">Voltage drop — V = I × R, measured drop vs YOUR ' +
    'manual limit, and volts left at the starter. Allowed drop is ' +
    'manual-only.</p>' +
    '<div class="row">' +
    numInput('dropAmps', 'Current (A)', state.dropAmps, 'e.g. 200') +
    numInput('dropOhms', 'Resistance (Ω)', state.dropOhms, 'e.g. 0.002') +
    numInput('dropVolts', 'Measured drop (V)', state.dropVolts, 'e.g. 0.4') +
    numInput('dropLimitVolts', 'Your limit (V, from manual)',
      state.dropLimitVolts, 'manual value') +
    numInput('batteryVolts', 'Battery V while cranking',
      state.batteryVolts, 'e.g. 10.2') +
    numInput('positiveDropVolts', 'Positive drop (V)',
      state.positiveDropVolts, 'e.g. 0.3') +
    numInput('groundDropVolts', 'Ground drop (V)',
      state.groundDropVolts, 'e.g. 0.2') +
    '</div><p data-start23-drop-result></p>' +
    '<p class="muted">Cable resistance — generic resistivity, one-way ' +
    'length; tick round trip for feed + same-size return. Terminations ' +
    'add more. Replacement size is manual/parts data.</p>' +
    '<div class="row">' +
    numInput('cableLengthM', 'Cable length (m, one-way)',
      state.cableLengthM, 'e.g. 2') +
    numInput('cableAreaMm2', 'Cable area (mm²)', state.cableAreaMm2,
      'e.g. 35') +
    '<label>Material<select data-start23-material>' + materialOptions +
    '</select></label>' +
    '<label><input type="checkbox" data-start23-roundtrip' +
    (state.cableRoundTrip ? ' checked' : '') +
    '> Round trip (feed + return)</label>' +
    '</div><p data-start23-cable-result></p>' +
    '<p class="muted">Parasitic drain time — your battery Ah and sleep ' +
    'drain mA; usable % blank = 50. Allowed drain is manual-only.</p>' +
    '<div class="row">' +
    numInput('capacityAh', 'Battery capacity (Ah)', state.capacityAh,
      'e.g. 70') +
    numInput('drainMa', 'Sleep drain (mA)', state.drainMa, 'e.g. 50') +
    numInput('usablePct', 'Usable % (blank = 50)', state.usablePct,
      'e.g. 50') +
    numInput('parkedDays', 'Parked days (budget)', state.parkedDays,
      'e.g. 14') +
    '</div><p data-start23-drain-result></p>' +
    '<p class="muted">Battery/charging verdicts — generic teaching ' +
    'bands only; smart charging/BMS and maker criteria decide.</p>' +
    '<div class="row">' +
    numInput('crankingVolts', 'Cranking V (min)', state.crankingVolts,
      'e.g. 9.8') +
    numInput('chargingVolts', 'Charging V (running)', state.chargingVolts,
      'e.g. 14.2') +
    numInput('restingVolts', 'Rested V (flooded SoC est.)',
      state.restingVolts, 'e.g. 12.4') +
    numInput('measuredCca', 'Measured CCA', state.measuredCca, 'tester') +
    numInput('ratedCca', 'Rated CCA (label)', state.ratedCca, 'label') +
    numInput('rippleMv', 'Ripple (mV AC)', state.rippleMv, 'e.g. 40') +
    '</div><p data-start23-batt-result></p>' +
    '<p class="muted">Alternator amps vs load — your entered rating ' +
    'and loads; real output varies with rpm/temperature/BMS.</p>' +
    '<div class="row">' +
    numInput('alternatorAmps', 'Alternator (A)', state.alternatorAmps,
      'e.g. 120') +
    numInput('loadAmps', 'Total load (A)', state.loadAmps, 'e.g. 90') +
    numInput('loadWatts', 'Or load (W)', state.loadWatts, 'e.g. 1260') +
    numInput('systemVolts', 'System V (for watts)', state.systemVolts,
      'e.g. 14') +
    '</div><p data-start23-alt-result></p>' +
    '<p class="muted">Charge time estimate — tapering ignored, 85% ' +
    'efficiency assumption.</p><div class="row">' +
    numInput('chargeFromPct', 'From SoC %', state.chargeFromPct, 'e.g. 50') +
    numInput('chargeToPct', 'To SoC %', state.chargeToPct, 'e.g. 100') +
    numInput('chargerAmps', 'Charger (A)', state.chargerAmps, 'e.g. 10') +
    '</div><p data-start23-charge-result></p></div>' +

    '<div class="card"><h3>🔋 Battery testing: SoC / SoH</h3>' +
    noteCards(BATTERY) + '</div>' +
    '<div class="card"><h3>🔑 Starter circuit, cables &amp; grounds</h3>' +
    noteCards(STARTER) + '</div>' +
    '<div class="card"><h3>⚡ Alternator, ripple, smart charging / BMS</h3>' +
    noteCards(CHARGING) + '</div>' +
    '<div class="card"><h3>🌙 Parasitic drain</h3>' +
    noteCards(DRAIN) + '</div>' +
    '<div class="card"><h3>🪫 Jump-start &amp; charger safety</h3>' +
    noteCards(JUMP) + '</div>' +
    '<div class="card"><h3>🩺 Fault checklist</h3>' + faultHtml + '</div>' +
    '<div class="card"><h3>✅ Checklist</h3>' +
    '<p class="muted">Tick what is done; ticks go into the copied ' +
    'summary.</p>' + checkHtml + '</div>' +
    '<div class="card"><h3>⚠️ Safety</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes<input type="text" maxlength="500" ' +
    'data-start23-field="notes" value="' + esc(state.notes) +
    '" placeholder="e.g. cranking V, drops, drain mA, BMS SoC"></label>' +
    '<div class="btnrow">' +
    '<button type="button" data-start23-copy>Copy summary</button>' +
    '<button type="button" data-start23-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-start23-preview>' + esc(summaryText(state)) +
    '</pre></details></div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-start23-msg]'); if (m) m.textContent = t; }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function refreshResults() {
    var dropCalc = voltageDropVolts(state.dropAmps, state.dropOhms);
    var dropVerdict = voltageDropVerdict(state.dropVolts,
      state.dropLimitVolts);
    var starterV = starterVoltageVolts(state.batteryVolts,
      state.positiveDropVolts, state.groundDropVolts);
    var dEl = q('[data-start23-drop-result]');
    if (dEl) dEl.textContent =
      'Drop I×R: ' + (dropCalc == null ? '— enter amps + ohms'
        : dropCalc + ' V') +
      ' · Measured vs your limit: ' + (dropVerdict == null
        ? '— enter measured drop + manual limit' : dropVerdict.label) +
      ' · At starter: ' + (starterV == null
        ? '— enter battery/positive/ground volts'
        : starterV + ' V') + ' (GENERIC—VERIFY).';
    var cableR = cableResistanceOhms(state.cableLengthM,
      state.cableAreaMm2, state.cableMaterial);
    var cableDrop = cableVoltageDropVolts(state.dropAmps,
      state.cableLengthM, state.cableAreaMm2, state.cableMaterial,
      state.cableRoundTrip);
    var cEl = q('[data-start23-cable-result]');
    if (cEl) cEl.textContent = 'Cable: ' + (cableR == null
      ? '— enter length + area'
      : cableR + ' Ω one-way' + (cableDrop == null
          ? ' (enter current A above for drop)'
          : ', drop ' + cableDrop + ' V at ' + state.dropAmps + ' A' +
            (state.cableRoundTrip ? ' round trip' : ' one-way')) +
        ' (GENERIC—VERIFY).');
    var drain = parasiticDrainTime(state.capacityAh, state.drainMa,
      state.usablePct == null ? undefined : state.usablePct);
    var budget = maxParasiticMa(state.capacityAh, state.parkedDays,
      state.usablePct == null ? undefined : state.usablePct);
    var pEl = q('[data-start23-drain-result]');
    if (pEl) pEl.textContent = 'Drain: ' + (drain == null
      ? '— enter battery Ah + drain mA' : drain.label) +
      (budget == null ? ''
        : ' Budget for ' + state.parkedDays + ' days ≈ ' + budget +
          ' mA (generic estimate).');
    var crank = crankingVoltageVerdict(state.crankingVolts);
    var charging = chargingVoltageVerdict(state.chargingVolts);
    var soc = restingSocEstimate(state.restingVolts);
    var soh = sohVerdict(state.measuredCca, state.ratedCca);
    var ripple = rippleVerdict(state.rippleMv);
    var bEl = q('[data-start23-batt-result]');
    if (bEl) bEl.textContent =
      'Cranking: ' + (crank == null ? '—' : crank.label) +
      ' Charging: ' + (charging == null ? '—' : charging.label) +
      ' SoC: ' + (soc == null ? '—' : soc.label) +
      ' SoH: ' + (soh == null ? '—' : soh.label) +
      ' Ripple: ' + (ripple == null ? '—' : ripple.label);
    var effLoad = state.loadAmps != null ? state.loadAmps
      : loadAmpsFromWatts(state.loadWatts, state.systemVolts);
    var head = alternatorHeadroom(state.alternatorAmps, effLoad);
    var aEl = q('[data-start23-alt-result]');
    if (aEl) aEl.textContent = 'Alternator vs load: ' + (head == null
      ? '— enter alternator A + load A (or watts + system V)'
      : head.label);
    var chargeH = batteryChargeTimeHours(state.capacityAh,
      state.chargeFromPct, state.chargeToPct, state.chargerAmps);
    var hEl = q('[data-start23-charge-result]');
    if (hEl) hEl.textContent = 'Charge time: ' + (chargeH == null
      ? '— enter battery Ah (above), from/to SoC % and charger A'
      : '≈ ' + chargeH + ' hours (85% efficiency assumption, ' +
        'GENERIC—VERIFY).');
    var pre = q('[data-start23-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  var RANGES = {
    dropAmps: [0, 2000], dropOhms: [0, 10], dropVolts: [0, 30],
    dropLimitVolts: [0, 30], systemVolts: [0, 60],
    batteryVolts: [0, 30], positiveDropVolts: [0, 30],
    groundDropVolts: [0, 30],
    cableLengthM: [0, 100], cableAreaMm2: [0, 1000],
    capacityAh: [0, 300], drainMa: [0, 5000], usablePct: [0, 100],
    parkedDays: [0, 3650],
    crankingVolts: [0, 30], chargingVolts: [0, 30],
    restingVolts: [0, 30], measuredCca: [0, 3000],
    ratedCca: [0, 3000], alternatorAmps: [0, 1000],
    loadAmps: [0, 1000], loadWatts: [0, 50000], rippleMv: [0, 10000],
    chargeFromPct: [0, 100], chargeToPct: [0, 100],
    chargerAmps: [0, 500]
  };
  Array.prototype.forEach.call(el.querySelectorAll('[data-start23-field]'),
    function (input) {
      input.addEventListener('input', function () {
        var field = input.getAttribute('data-start23-field');
        if (field === 'notes') {
          state.notes = cleanText(input.value, 500);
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

  var materialSel = q('[data-start23-material]');
  if (materialSel) materialSel.addEventListener('change', function () {
    if (CABLE_MATERIALS.indexOf(materialSel.value) !== -1) {
      state.cableMaterial = materialSel.value;
      persist();
      refreshResults();
    }
  });

  var roundTripBox = q('[data-start23-roundtrip]');
  if (roundTripBox) roundTripBox.addEventListener('change', function () {
    state.cableRoundTrip = !!roundTripBox.checked;
    persist();
    refreshResults();
  });

  Array.prototype.forEach.call(el.querySelectorAll('[data-start23-check]'),
    function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-start23-check');
        if (!CHECK_BY_ID[id]) return;
        if (box.checked) state.checks[id] = true;
        else delete state.checks[id];
        persist();
        refreshResults();
      });
    });

  var search = q('[data-start23-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(el.querySelectorAll('[data-start23-item]'),
      function (node) {
        var on = !!hits[node.getAttribute('data-start23-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80) ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-start23-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-start23-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderStart23(el);
  });
}

var api = {
  renderStart23: renderStart23,
  BATTERY: BATTERY,
  STARTER: STARTER,
  CHARGING: CHARGING,
  DRAIN: DRAIN,
  JUMP: JUMP,
  FAULTS: FAULTS,
  CHECKS: CHECKS,
  SAFETY: SAFETY,
  START_KEY: START_KEY,
  TAB_ID: TAB_ID,
  ROOT_ID: ROOT_ID,
  GENERIC: GENERIC,
  CABLE_RHO: CABLE_RHO,
  SOC_POINTS: SOC_POINTS,
  cableRhoFor: cableRhoFor,
  voltageDropVolts: voltageDropVolts,
  resistanceFromVoltageDrop: resistanceFromVoltageDrop,
  voltageDropPct: voltageDropPct,
  voltageDropVerdict: voltageDropVerdict,
  starterVoltageVolts: starterVoltageVolts,
  cableResistanceOhms: cableResistanceOhms,
  cableVoltageDropVolts: cableVoltageDropVolts,
  parasiticDrainTime: parasiticDrainTime,
  parasiticDrainDays: parasiticDrainDays,
  parasiticChargeAh: parasiticChargeAh,
  maxParasiticMa: maxParasiticMa,
  crankingVoltageVerdict: crankingVoltageVerdict,
  chargingVoltageVerdict: chargingVoltageVerdict,
  restingSocEstimate: restingSocEstimate,
  restingSocPct: restingSocPct,
  sohPct: sohPct,
  sohVerdict: sohVerdict,
  alternatorHeadroom: alternatorHeadroom,
  loadAmpsFromWatts: loadAmpsFromWatts,
  electricalPowerWatts: electricalPowerWatts,
  rippleVerdict: rippleVerdict,
  batteryChargeTimeHours: batteryChargeTimeHours,
  sanitizeState: sanitizeState,
  searchItems: searchItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoStart23 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
