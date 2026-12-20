'use strict';
/* MecanoData cool23 (v23) — LOCAL ONLY, no network, nothing sent.
   🌡️ Cooling & heating pro generic guide (GENERIC — NOT OEM).
   Radiator, thermostat, water pump, fan, heater matrix, coolant
   types and mixing warning, pressure cap, head-gasket tests
   (generic), overheating diagnosis and no-heat diagnosis.
   Every value is GENERIC—VERIFY: coolant specification, mix,
   cap rating, test pressure, thermostat/fan temperatures,
   bleeding procedure and torques only from the official manual
   for the exact car. This guide never invents an OEM
   specification — calculators only convert, interpolate a
   labelled generic freeze table, or compare numbers the user
   enters. Parent integration: tab id cool23, root element id
   cool23Root, window.MecanoCool23.renderCool23(rootEl). State
   lives in localStorage key mecano_cool23_v1 (this device
   only). Pure helpers first (tested in Node by
   test-cool23.mjs); DOM rendering is defensive (guarded
   localStorage, esc() on all user text). */
(function () {

var COOL_KEY = 'mecano_cool23_v1';
var TAB_ID = 'cool23';
var ROOT_ID = 'cool23Root';
var GENERIC = 'GENERIC — NOT OEM';

function part(id, en, darija, note) {
  return { id: id, en: en, darija: darija, note: note };
}

/* ---------------- cooling components ---------------- */

var COMPONENTS = [
  part('comp-radiator', 'Radiator: reject engine heat to air',
    'الرادياتور كيبرد الماء بالهواء',
    'GENERIC—VERIFY: hot coolant flows through thin tubes/fins ' +
    'while airflow (road speed or fan) carries heat away. ' +
    'Blocked fins, debris between condenser and radiator, ' +
    'internal scale/sludge, bent fins or missing ducting/shrouds ' +
    'all cut heat rejection. Cold patches across the core can ' +
    'mean blocked tubes; a uniformly hot core with overheating ' +
    'points more to airflow, circulation or excess heat load.'),
  part('comp-thermostat', 'Thermostat: temperature-controlled valve',
    'الترموستات كيفتح ويسد حسب الحرارة',
    'GENERIC—VERIFY: the thermostat stays shut (or restricts ' +
    'flow to the radiator) during warm-up, then opens gradually ' +
    'around its maker-rated temperature — it is not an on/off ' +
    'switch at one exact degree. Stuck shut overheats fast; ' +
    'stuck open gives slow warm-up, poor heater output and ' +
    'emissions/regen trouble. Some are map-controlled/electric; ' +
    'rating and housing seals only from the manual/parts data.'),
  part('comp-water-pump', 'Water pump: circulate the coolant',
    'مضخة الماء كتدور سائل التبريد',
    'GENERIC—VERIFY: belt-, chain-, gear- or electric-driven, ' +
    'the pump moves coolant through block, head, radiator and ' +
    'heater circuits. Bearing play/noise, seal weep from the ' +
    'tell-tale hole, eroded/loose impeller or a slipping drive ' +
    'can cut flow with little external leak. Timing-belt-driven ' +
    'pumps are often renewed with the belt kit per manual; ' +
    'never run the engine dry to "test" a pump.'),
  part('comp-fan', 'Radiator fan: airflow when road speed is low',
    'المروحة كتجيب الهواء للرادياتور',
    'GENERIC—VERIFY: electric fans (single/twin, staged or PWM) ' +
    'or a viscous-coupled engine fan provide airflow at idle ' +
    'and in traffic; at road speed ram air usually does the ' +
    'work. Faults include motor, relay/module, resistor/PWM ' +
    'control, fuse/feed/earth, temperature input and broken ' +
    'blades/shroud. A fan can start without warning on a hot ' +
    'car — hands, leads and clothing clear.'),
  part('comp-heater-matrix', 'Heater matrix (heater core): cabin heat',
    'رادياتور الشوفاج داخل الطوموبيل',
    'GENERIC—VERIFY: a small radiator inside the heater box; ' +
    'hot coolant through it warms cabin air. Blocked/sludged ' +
    'matrix gives weak heat (often one hose hot, return much ' +
    'cooler), a leaking matrix gives sweet smell, misting ' +
    'windows and damp footwell, and air locks after coolant ' +
    'work can stop flow through it. Access is often dashboard-' +
    'out — prove flow/air/blend faults before condemning it.'),
  part('comp-expansion-tank', 'Expansion / header tank and level marks',
    'قرعة الماء وعلامات المستوى',
    'GENERIC—VERIFY: the translucent tank gives coolant room ' +
    'to expand, separates air (degassing) and shows cold level ' +
    'between MIN/MAX marks. Level rises hot and falls cold — ' +
    'judge it cold on level ground unless the manual says ' +
    'otherwise. Cracks, a split neck or a cap that will not ' +
    'seal mimic bigger faults. Repeated topping-up is a leak/' +
    'loss to diagnose, not maintenance.'),
  part('comp-hoses-clamps', 'Hoses, pipes and clamps',
    'الخراطيم والأنابيب والمشابك',
    'GENERIC—VERIFY: moulded rubber hoses, hard plastic ' +
    'outlets/thermostat housings and metal pipes carry coolant ' +
    'under pressure and heat. Swelling, oil-softening, ' +
    'hardening, chafe, collapsed suction hose and crusty ' +
    'clamp joints are failure warnings. Spring clamps keep ' +
    'tension as rubber ages; overtight worm clamps cut hoses. ' +
    'Plastic necks snap — support the hose, do not lever.'),
  part('comp-temp-sensor', 'Coolant temperature sensor(s) and gauge',
    'حساس حرارة الماء والعداد',
    'GENERIC—VERIFY: one or more sensors feed ECU fuelling, ' +
    'fan control, thermostat strategy and the gauge/warning. ' +
    'Many gauges are damped and sit centred over a wide band, ' +
    'so live data beats the needle. A sensor reading cold on ' +
    'a hot engine (or hot stone-cold) is implausible: check ' +
    'wiring, earths, air pocket around the sensor and compare ' +
    'with an independent temperature measurement.'),
  part('comp-bypass-degas', 'Bypass circuit and degas/vent lines',
    'دائرة التجاوز وخطوط تنفيس الهواء',
    'GENERIC—VERIFY: with the thermostat shut, a bypass lets ' +
    'coolant circulate in the engine for even warm-up and ' +
    'heater feed; small degas lines bleed air/vapour back to ' +
    'the tank. Blocked degas hoses or a wrong/missing jiggle ' +
    'pin/vent in a thermostat can trap air, causing hot spots, ' +
    'erratic gauge and heater loss. Routing and bleed points ' +
    'are model-specific — manual diagram only.'),
  part('comp-oil-egr-cooler', 'Oil cooler / EGR cooler / charge cooler coolant side',
    'مبرد الزيت ومبرد EGR',
    'GENERIC—VERIFY: many engines pass coolant through an oil ' +
    'cooler, EGR cooler, turbo or charge-air cooler. Internal ' +
    'leaks there can mix oil and coolant, lose coolant with ' +
    'no drip, or push exhaust gas into the coolant (EGR ' +
    'cooler) and imitate head-gasket failure. Prove which ' +
    'cooler leaks (pressure/isolation tests per manual) before ' +
    'opening the engine.'),
  part('comp-electric-pump-map', 'Electric pump / map thermostat concept',
    'مضخة كهربائية وترموستات إلكتروني',
    'GENERIC—VERIFY: some engines vary pump speed or heat the ' +
    'thermostat element electrically to run hotter at light ' +
    'load and cooler under load, and may run the pump after ' +
    'switch-off. No flow with key on can be normal strategy, ' +
    'not a dead pump; equally a stored pump/thermostat fault ' +
    'can force fan-on/limp behaviour. Test by scan-tool ' +
    'actuation and maker procedure, not guesswork.')
];

/* ---------------- coolant types / mixing ---------------- */

var COOLANT = [
  part('cool-what-it-does', 'What coolant does besides not freezing',
    'سائل التبريد ماشي غير ضد التجمد',
    'GENERIC—VERIFY: coolant (antifreeze + water) also raises ' +
    'boiling margin under pressure, inhibits corrosion of mixed ' +
    'metals, lubricates pump seals and resists cavitation. ' +
    'Plain water alone corrodes, scales and freezes; neat ' +
    'concentrate alone transfers heat worse and can freeze ' +
    'sooner than a correct mix. The maker specification and ' +
    'mix ratio for the exact car decide — this guide sets none.'),
  part('cool-types', 'Coolant types: IAT, OAT, HOAT, Si-OAT (generic)',
    'أنواع سائل التبريد المختلفة',
    'GENERIC—VERIFY: older inorganic (IAT), organic-acid ' +
    '(OAT), hybrid (HOAT) and silicated hybrid (Si-OAT) ' +
    'inhibitor packages protect differently and suit different ' +
    'materials/service lives. Names and maker approvals (not ' +
    'colour) define suitability. Use only the specification ' +
    'the manual/handbook states for this exact engine; if ' +
    'unknown, identify what is in it before topping up.'),
  part('cool-colour-not-spec', 'Colour is not a specification',
    'اللون ماشي هو المواصفة',
    'GENERIC—VERIFY: pink, blue, green, yellow or purple dye ' +
    'varies by brand and market; the same colour can be ' +
    'different chemistry and the same chemistry different ' +
    'colours. Never choose or mix by colour alone. Read the ' +
    'product specification/approval on the container and ' +
    'match it to the handbook requirement, or flush and refill ' +
    'with a known correct product per manual.'),
  part('cool-mixing-warning', '⚠️ Mixing warning: incompatible coolants',
    'تحذير: ما تخلطش أنواع ما متوافقاش',
    'GENERIC—VERIFY: mixing incompatible inhibitor packages ' +
    'can drop protection, form sludge/gel, block the heater ' +
    'matrix and radiator, and accelerate corrosion — damage ' +
    'may appear weeks later, not instantly. Do not top up an ' +
    'unknown coolant with a different type. Safe paths: top ' +
    'up with the identical specified product, or drain, flush ' +
    'and refill completely with the correct specification.'),
  part('cool-concentrate-premix', 'Concentrate vs premix (ready-to-use)',
    'المركز مقابل الجاهز للاستعمال',
    'GENERIC—VERIFY: concentrate must be diluted to the maker ' +
    'ratio with suitable water; premix is already diluted and ' +
    'must not be diluted further or used to "strengthen" a ' +
    'system beyond its own ratio. The calculator below takes ' +
    'the strength YOU enter from the container (e.g. 100 for ' +
    'concentrate, 50 for a 50% premix) — check the label, ' +
    'because entering the wrong strength gives a wrong mix.'),
  part('cool-water-quality', 'Dilution water quality (distilled/deionised)',
    'الماء المقطر للخلط',
    'GENERIC—VERIFY: hard tap water adds minerals that scale ' +
    'radiator/heater passages and can upset inhibitors; many ' +
    'makers specify distilled/deionised water or water meeting ' +
    'stated limits. Emergency tap-water top-up beats running ' +
    'dry and overheating, but record it, then correct the mix ' +
    'and specification properly afterwards. Never use ' +
    'seawater, washer fluid or unknown fluids.'),
  part('cool-freeze-table', 'Freeze protection vs mix (generic table)',
    'الحماية من التجمد حسب الخليط',
    'GENERIC—VERIFY: for typical ethylene-glycol coolant, ' +
    'freeze point falls as mix strengthens to roughly 50–60%, ' +
    'then protection worsens again toward neat concentrate. ' +
    'The calculator interpolates a labelled generic table ' +
    '(0%≈0°C, 30%≈-15°C, 50%≈-37°C, 60%≈-52°C) from the mix ' +
    'YOU enter; product data for the actual coolant in the ' +
    'car overrides it, and propylene-glycol products differ.'),
  part('cool-boiling-corrosion', 'Boiling margin, corrosion and service life',
    'الغليان والصدأ وعمر سائل التبريد',
    'GENERIC—VERIFY: correct mix plus system pressure raises ' +
    'boiling point; weak/old coolant loses corrosion ' +
    'inhibitors even if freeze protection still tests fine, ' +
    'so colour, age and contamination matter as well as the ' +
    'freeze reading. Brown/rusty, oily, sludgy or fuel-smelling ' +
    'coolant is a symptom to diagnose. Change interval and ' +
    'flush method only from the manual for this car.'),
  part('cool-testing-mix', 'Testing mix: refractometer / hydrometer / strips',
    'قياس الخليط بالريفractومتر',
    'GENERIC—VERIFY: a refractometer (set for ethylene vs ' +
    'propylene glycol), hydrometer or test strip estimates ' +
    'concentration/freeze point from a cold sample; floating-' +
    'ball testers are rough only. Sample from the tank may ' +
    'not match the block after a top-up — circulate first. ' +
    'A good freeze reading does not prove correct type, ' +
    'inhibitor health or absence of combustion contamination.')
];

/* ---------------- pressure cap / system pressure ---------------- */

var PRESSURE = [
  part('press-why-pressurised', 'Why the system is pressurised',
    'علاش الدائرة فيها الضغط',
    'GENERIC—VERIFY: sealing the system lets pressure rise ' +
    'with temperature, which raises coolant boiling point and ' +
    'keeps liquid contact with hot metal. A system that cannot ' +
    'hold pressure boils earlier, pushes coolant out, draws ' +
    'air in on cool-down and can overheat with a full-looking ' +
    'tank. Cap rating and test pressure only from the manual ' +
    'or the cap marking for this exact car.'),
  part('press-cap-relief', 'Pressure cap: relief valve function',
    'غطاء الضغط وصمام التنفيس',
    'GENERIC—VERIFY: the cap spring/valve holds pressure up ' +
    'to its rated value, then vents excess to the overflow/' +
    'tank to protect hoses, radiator and heater matrix. A ' +
    'weak spring, perished seal or wrong-rating cap vents ' +
    'early (coolant loss, boiling); a stuck valve over-' +
    'pressurises (burst hose, tank or matrix). Match rating ' +
    'and neck type exactly — caps are not universal.'),
  part('press-cap-vacuum', 'Pressure cap: vacuum (return) valve',
    'صمام الرجوع في الغطاء',
    'GENERIC—VERIFY: as coolant cools and contracts, the ' +
    'small vacuum valve in the cap opens to draw coolant back ' +
    'from the overflow/tank instead of collapsing hoses or ' +
    'sucking air past seals. A stuck vacuum valve gives ' +
    'collapsed top hose cold, low radiator with full overflow, ' +
    'or air ingestion each cycle. Inspect both seals and ' +
    'valve movement; replace a doubtful cap with correct spec.'),
  part('press-expansion', 'Expansion: level hot vs cold',
    'تمدد الماء: المستوى سخون وبارد',
    'GENERIC—VERIFY: coolant expands as it heats, so tank ' +
    'level is higher hot than cold; overfilling cold leaves ' +
    'no expansion room and pushes coolant out, imitating a ' +
    'leak. Judge and set level cold between MIN/MAX unless ' +
    'the manual states a hot procedure. A level that keeps ' +
    'falling cold-to-cold is real loss: leak, cap venting or ' +
    'internal consumption — find where it goes.'),
  part('press-bleeding', 'Bleeding air / air locks after coolant work',
    'تنفيس الهواء بعد خدمة الماء',
    'GENERIC—VERIFY: trapped air blocks heater flow, parks ' +
    'around the thermostat/sensor, causes erratic temperature ' +
    'and local boiling. Bleed screws, raised tank, heater on ' +
    'hot, slow fill and vacuum-fill tools are all maker-' +
    'procedure dependent; some systems self-bleed, others ' +
    'will air-lock if filled fast. Follow the exact manual ' +
    'procedure, then recheck level cold after a full cycle.'),
  part('press-leaks-hot-cold', 'Leaks that show only hot, or only cold',
    'تسريب كيبان غير سخون ولا غير بارد',
    'GENERIC—VERIFY: pressure leaks weep hot and leave crusty ' +
    'dye tracks; some joints leak cold as rubber shrinks and ' +
    'seal when warm ("cold leak" puddle overnight). Water-' +
    'pump seals, plastic housings, hose clamps, radiator ' +
    'end-tanks and heater connections are common sites. ' +
    'Clean, dry, pressure-test cold and inspect hot with a ' +
    'mirror/UV dye method allowed for the coolant in use.'),
  part('press-hose-feel', 'Hose feel: pressure, collapse and pulsation',
    'ملمس الخرطيم: ضغط وانهيار',
    'GENERIC—VERIFY: a warm pressurised top hose firms up ' +
    'with temperature; rock-hard hoses very early from cold, ' +
    'before warm-up, can mean combustion gas pressurising the ' +
    'system. A suction hose collapsing at raised rpm suggests ' +
    'restriction or a soft hose. Judge against temperature ' +
    'and time, never open a hot pressurised cap to check, ' +
    'and confirm suspicions with proper tests below.'),
  part('press-never-open-hot', 'Never open a hot pressurised system',
    'ما تحلش الغطاء والماء سخون',
    'GENERIC—VERIFY: coolant under pressure can erupt as ' +
    'scalding liquid/steam the moment the cap seal breaks, ' +
    'even if the gauge looks calm. Let the engine cool until ' +
    'hoses are soft and the tank is safe to touch, cover the ' +
    'cap with a cloth, turn slowly to the first stop and let ' +
    'any hiss finish before removing. Burns from coolant are ' +
    'deep and slow to heal — patience is the tool.')
];

/* ---------------- tests incl. head gasket (generic) ---------------- */

var TESTS = [
  part('test-cold-level-visual', 'Cold level, condition and visual inspection',
    'المستوى بارد والفحص بالعين',
    'GENERIC—VERIFY: start cold, level ground: level between ' +
    'marks, coolant colour/clarity, oil film, rust/sludge, ' +
    'crust tracks at joints, hose condition, radiator fin ' +
    'blockage, fan/shroud/ducting completeness and belt/' +
    'tensioner state. Photograph the cold level and recheck ' +
    'cold-to-cold; many "mystery" losses are visible tracks ' +
    'once the engine bay is clean and dry.'),
  part('test-pressure-test', 'Cooling-system pressure test (generic)',
    'اختبار ضغط دائرة التبريد',
    'GENERIC—VERIFY: a hand pump on the tank/radiator neck ' +
    'pressurises the cold system so leaks show without heat ' +
    'or rotation. Use only the test pressure and hold time ' +
    'from the manual (never exceed cap rating to "find it ' +
    'faster" — heater matrix and plastic tanks burst). The ' +
    'calculator flags drop from numbers YOU enter; temperature ' +
    'change during the test also moves pressure.'),
  part('test-cap-tester', 'Pressure-cap tester concept',
    'جهاز اختبار غطاء الضغط',
    'GENERIC—VERIFY: the cap is fitted to an adapter and ' +
    'pumped to check it holds near its marked rating and ' +
    'vents above it, and that seals/valves behave. Compare ' +
    'only against the rating printed for this cap/manual — ' +
    'the calculator compares measured vs the rating YOU ' +
    'enter. A cap that vents early explains coolant loss and ' +
    'boiling with no visible leak; renew with exact spec.'),
  part('test-combustion-leak', 'Combustion-leak (block) test: CO2 fluid concept',
    'اختبار تسرب غاز الاحتراق للماء',
    'GENERIC—VERIFY: air from above the coolant is drawn ' +
    'through a reactive fluid; CO2 from combustion gas ' +
    'changes its colour (per kit instructions). It supports ' +
    'head-gasket/cracked-head/EGR-cooler gas leakage but can ' +
    'false-positive if coolant is sucked into the fluid or ' +
    'fumes contaminate the sample, and false-negative if the ' +
    'leak only opens hot/under load. Repeat carefully and ' +
    'confirm with other evidence before stripping.'),
  part('test-bubbles-exhaust', 'Bubbles, exhaust smell and pressurisation signs',
    'فقاعات ورائحة العادم في الماء',
    'GENERIC—VERIFY: a continuous stream of bubbles in the ' +
    'tank on a warm engine, exhaust smell in the tank, hoses ' +
    'rock-hard within a minute of cold start, or coolant ' +
    'pushed out under load all suggest combustion gas entering ' +
    'coolant. Occasional bubbles after filling are just ' +
    'bleeding air. Distinguish head gasket, cracked head/' +
    'block/liner and EGR cooler by isolation tests per manual.'),
  part('test-oil-coolant-mix', 'Oil/coolant mixing: mayonnaise and oil film',
    'خلط الزيت والماء: المايونيز',
    'GENERIC—VERIFY: emulsion under the oil cap can be mere ' +
    'condensation from short trips; emulsion on the dipstick, ' +
    'rising oil level, oil film/rainbow in the tank or ' +
    'coolant loss with milky oil is real mixing. Sources ' +
    'include head gasket, oil cooler, cracked head/block and ' +
    '(on some engines) water-pump/timing-case seals. Prove ' +
    'the path — an oil cooler is far cheaper than a head job.'),
  part('test-compression-leakdown', 'Compression / leak-down vs cooling tests',
    'اختبار الضغط مقابل اختبارات التبريد',
    'GENERIC—VERIFY: compression and cylinder leak-down test ' +
    'cylinder sealing; with the tank cap off (cold, safe) ' +
    'leak-down air bubbling into coolant localises a cylinder-' +
    'to-coolant breach. Normal compression does not clear a ' +
    'head gasket that leaks only coolant-to-oil or under ' +
    'boost/heat. Combine with pressure test, combustion-leak ' +
    'test, plug inspection (steam-cleaned plug) and history.'),
  part('test-thermostat-bench', 'Thermostat bench test concept',
    'اختبار الترموستات في الماء السخون',
    'GENERIC—VERIFY: suspended in heated water with a ' +
    'thermometer, a wax thermostat should begin opening near ' +
    'its stamped rating and open fully as temperature rises ' +
    'per maker data; it should close as water cools. The ' +
    'calculator compares observed vs the rating YOU enter. ' +
    'In-car evidence (hose/radiator warming pattern, live ' +
    'temperature) often condemns it first; renew seals/gasket.'),
  part('test-fan-actuation', 'Fan actuation and circuit test concept',
    'اختبار تشغيل المروحة والدارة',
    'GENERIC—VERIFY: scan-tool actuation, temperature-input ' +
    'simulation or maker wiring tests prove fan motor, relay/' +
    'module, resistor/PWM stages, feed and earth. Measure ' +
    'voltage at the motor under load and current draw vs the ' +
    'value YOU expect from manual/known-good; a fan that ' +
    'spins slowly with low voltage is a supply/earth fault, ' +
    'not necessarily a motor. Fans can start unexpectedly.'),
  part('test-temp-drop-ir', 'Temperature drop across radiator/heater (IR)',
    'فرق الحرارة عبر الرادياتور',
    'GENERIC—VERIFY: an infrared thermometer on inlet vs ' +
    'outlet hoses/tanks (same surface type, fully warm, ' +
    'thermostat open) shows whether heat is being rejected ' +
    'and coolant is flowing; scan the core for cold blocked ' +
    'patches. Shiny metal misreads IR — use hose/rubber or ' +
    'tape patches. The calculator flags the drop YOU enter; ' +
    'load, airflow and fan state must be stated with it.')
];

/* ---------------- overheating diagnosis ---------------- */

var OVERHEAT = [
  part('over-stop-first', 'Overheating: stop safely first, diagnose second',
    'السخونية الزايدة: وقف بأمان أولا',
    'GENERIC—VERIFY: temperature in the red, steam, coolant ' +
    'loss or warning lamp means stop safely, switch off (or ' +
    'idle only if the handbook says so and coolant remains), ' +
    'heater on hot can shed a little heat while stopping. ' +
    'Driving on warps heads, blows gaskets and seizes engines. ' +
    'Never open the cap hot; let it cool before any check ' +
    'that breaks the seal.'),
  part('over-pattern-traffic', 'Overheats in traffic, fine at road speed',
    'كيسخن في الازدحام وكيبرد في الطريق',
    'GENERIC—VERIFY: classic airflow pattern: fan not running/' +
    'slow, fan control/relay/module, blocked fins, missing ' +
    'shroud/ducting, or condenser/radiator debris mat. Ram air ' +
    'at speed masks it. Prove fan operation at temperature ' +
    'and with A/C demand, check both fan stages/PWM, and ' +
    'inspect the gap between condenser and radiator.'),
  part('over-pattern-load', 'Overheats under load / hills / towing',
    'كيسخن تحت الحمل وفي العقبات',
    'GENERIC—VERIFY: heat-rejection or circulation limit: ' +
    'partially blocked radiator, weak pump flow, thermostat ' +
    'not fully opening, slipping belt, collapsing suction ' +
    'hose, wrong/weak coolant, combustion gas displacing ' +
    'coolant, or excess engine heat (timing, mixture, EGR, ' +
    'blocked exhaust/DPF). It copes light because margin ' +
    'remains; test flow, drop across core and gas leakage.'),
  part('over-pattern-fast', 'Overheats within minutes from cold',
    'كيسخن بسرعة من البارد',
    'GENERIC—VERIFY: rapid climb with cold radiator/heater ' +
    'suggests no circulation: thermostat stuck shut, air lock, ' +
    'pump not turning/impeller failed, blocked passage or ' +
    'very low coolant. Top hose hot/engine hot with radiator ' +
    'cold localises flow failure. Do not keep running it to ' +
    '"see if it clears" — local boiling damages the head ' +
    'while the gauge still climbs.'),
  part('over-coolant-loss', 'Overheating with coolant loss',
    'سخونية مع نقصان الماء',
    'GENERIC—VERIFY: loss first, overheat second: external ' +
    'leak, cap venting early, hose/housing/radiator/heater ' +
    'leak, pump seal, or internal loss (head gasket, cooler, ' +
    'crack). Pressure-test cold, test the cap, inspect hot ' +
    'for tracks and check oil/exhaust for coolant. Topping up ' +
    'without finding the path guarantees a repeat, usually ' +
    'under load far from home.'),
  part('over-no-loss', 'Overheating with no coolant loss',
    'سخونية بلا نقصان الماء',
    'GENERIC—VERIFY: level correct cold-to-cold but hot ' +
    'running points to airflow (fan/fins/ducting), circulation ' +
    '(thermostat partial, pump flow, blockage, air lock), ' +
    'sensor/gauge lying, or excess heat load. Verify true ' +
    'temperature independently (live data vs IR vs hose ' +
    'pattern) before replacing parts; a lying sensor has ' +
    'condemned many good radiators.'),
  part('over-gauge-vs-real', 'Gauge says hot: prove real temperature',
    'العداد كيقول سخون: تأكد من الحرارة الحقيقية',
    'GENERIC—VERIFY: compare gauge, ECU live temperature, ' +
    'fan behaviour, hose temperatures and IR readings. Sensor ' +
    'drift, wiring resistance, poor earth, air pocket at the ' +
    'sensor or instrument fault can fake overheating; equally ' +
    'a damped gauge can hide real heat until late. Steam, ' +
    'boiling, coolant ejection and power loss are real ' +
    'regardless of what the needle claims.'),
  part('over-after-repair', 'Overheats after coolant/belt/head work',
    'سخونية بعد إصلاح التبريد',
    'GENERIC—VERIFY: suspect the work first: air lock/not ' +
    'bled per procedure, thermostat fitted backwards or wrong ' +
    'rating, belt routing/tension wrong, pump impeller/drive ' +
    'issue, hoses swapped, fan connector/relay disturbed, ' +
    'wrong coolant/mix, debris left blocking fins. Recheck ' +
    'level cold after a full heat cycle and re-bleed by the ' +
    'manual before condemning new parts.'),
  part('over-heat-load-engine', 'Excess heat from the engine itself',
    'حرارة زايدة من المحرك نفسه',
    'GENERIC—VERIFY: retarded/advanced timing, lean running, ' +
    'misfire, blocked exhaust/DPF, EGR faults, dragging ' +
    'brakes, wrong gear/towing overload and A/C condenser ' +
    'heat all add load the radiator must reject. If cooling ' +
    'hardware proves good, read codes/live data and check ' +
    'the engine is not simply making too much heat. Fixing ' +
    'only the radiator leaves the root cause cooking.')
];

/* ---------------- heating / no-heat diagnosis ---------------- */

var HEATING = [
  part('heat-how-it-works', 'How cabin heating works (coolant + air side)',
    'كيفاش كيخدم الشوفاج',
    'GENERIC—VERIFY: cabin heat needs three things: hot ' +
    'coolant, flow through the heater matrix, and air directed ' +
    'through it by blend/flap doors and blower. Diagnose in ' +
    'that order: engine truly warm? Both matrix hoses hot? ' +
    'Airflow and flap control correct? A cold engine cannot ' +
    'heat the cabin however good the matrix is.'),
  part('heat-engine-not-warm', 'No heat because engine never warms up',
    'ما كاينش الشوفاج حيت المحرك بارد',
    'GENERIC—VERIFY: thermostat stuck open/missing, fan ' +
    'running constantly, or sensor strategy holding temperature ' +
    'down gives lukewarm hoses, slow gauge rise and poor ' +
    'heater output, plus fuel/emissions/regen penalties. ' +
    'Prove warm-up curve in live data; do not blank the ' +
    'radiator with cardboard as a repair — fix thermostat/' +
    'fan control and verify temperature properly.'),
  part('heat-one-hose-cold', 'One heater hose hot, return cold: no flow',
    'خرطوم سخون والراجع بارد: ما كاينش جريان',
    'GENERIC—VERIFY: hot feed with cold return and weak cabin ' +
    'heat suggests blocked matrix, closed/stuck heater valve ' +
    '(where fitted), air lock, kinked hose or very low ' +
    'coolant. Compare hose temperatures fully warm with ' +
    'heater on hot and blower running. Gentle matrix flushing ' +
    'only by allowed methods/pressures — a fragile core ' +
    'bursts under mains pressure and floods the cabin.'),
  part('heat-both-hoses-hot', 'Both heater hoses hot but cabin air cold',
    'الخراطيم سخونين والهواء بارد',
    'GENERIC—VERIFY: coolant side is delivering; suspect air ' +
    'side: blend door/flap motor or linkage, control head/' +
    'coding, blocked cabin filter, blower/resistor fault, or ' +
    'air bypassing the matrix through a broken heater box. ' +
    'Listen for flap movement, scan HVAC faults and check ' +
    'air distribution changes with controls before touching ' +
    'coolant parts.'),
  part('heat-weak-at-idle', 'Heat weak at idle, better with rpm',
    'الشوفاج ضعيف في الرالانتي وكيتحسن مع الدورات',
    'GENERIC—VERIFY: flow-dependent heat: low coolant level, ' +
    'air in matrix, partially blocked matrix, weak pump flow ' +
    'or idle speed/strategy issue. Raising rpm increases pump ' +
    'flow and masks it. Check level cold, bleed correctly, ' +
    'compare hose temperatures idle vs raised rpm and ' +
    'investigate pump/matrix restriction.'),
  part('heat-one-side-cold', 'Heat one side only / uneven vents',
    'الشوفاج خدام غير من جهة وحدة',
    'GENERIC—VERIFY: dual-zone flap/motor faults, partially ' +
    'blocked matrix (flow path heats one half), duct ' +
    'disconnected or control/sensor faults can split vent ' +
    'temperatures. A matrix blocked in layers classically ' +
    'gives one warm side and one cold side with both hoses ' +
    'hot. Compare vent temperatures side to side and scan ' +
    'HVAC before deciding matrix vs flap.'),
  part('heat-sweet-smell-mist', 'Sweet smell, misting windows, damp footwell',
    'رائحة حلوة وضباب في الزجاج',
    'GENERIC—VERIFY: classic heater-matrix leak signs: ' +
    'sweet coolant odour with heater on, greasy mist film on ' +
    'windscreen, damp carpet/footwell and slow coolant loss. ' +
    'Pressure-test and inspect matrix connections/O-rings ' +
    'first — pipe seals leak more often than cores on some ' +
    'models. Coolant mist is unpleasant to breathe; fix it, ' +
    'do not just top up and wipe the screen.'),
  part('heat-valve-controls', 'Heater valve, blend door and controls concept',
    'صمام الشوفاج وباب الخلط والتحكم',
    'GENERIC—VERIFY: some cars meter coolant with a heater ' +
    'valve (cable/vacuum/electric), others flow coolant ' +
    'constantly and blend air. A valve stuck shut mimics a ' +
    'blocked matrix; stuck open gives heat that will not turn ' +
    'off and hurts A/C. Know which system this car has from ' +
    'the manual before testing; command vs actual movement ' +
    'and hose temperatures tell the story.')
];

/* ---------------- fault checklist ---------------- */

function fault(id, en, darija, cause, next) {
  return { id: id, en: en, darija: darija, cause: cause, next: next };
}

var FAULTS = [
  fault('fault-overheat-traffic', 'Overheats in traffic only',
    'كيسخن غير في الازدحام',
    'Likely fan/airflow failure: fan motor, relay/module/PWM, ' +
    'blocked fins, missing shroud/ducting (generic).',
    'Prove fan run at temperature and A/C demand, voltage/' +
    'current at motor, inspect condenser-radiator gap.'),
  fault('fault-overheat-load', 'Overheats under load / towing',
    'كيسخن تحت الحمل',
    'Likely heat-rejection/circulation limit or combustion ' +
    'gas displacing coolant; excess engine heat possible (generic).',
    'Radiator drop/core scan, thermostat opening, pump flow, ' +
    'pressure + combustion-leak tests, codes/live data.'),
  fault('fault-overheat-fast', 'Temperature climbs within minutes',
    'الحرارة كتطلع في دقائق',
    'Likely no circulation: thermostat stuck shut, air lock, ' +
    'pump drive/impeller, very low coolant (generic).',
    'Stop, cool, check level; hose/radiator temperature ' +
    'pattern, bleed per manual, prove thermostat/pump.'),
  fault('fault-coolant-loss', 'Coolant level keeps falling',
    'مستوى الماء كينقص ديما',
    'Likely external leak, cap venting, pump seal, heater ' +
    'matrix or internal loss to oil/exhaust (generic).',
    'Clean/dry, pressure-test cold, cap test, inspect hot ' +
    'tracks, check oil and exhaust evidence.'),
  fault('fault-no-heat', 'No cabin heat, engine warm',
    'ما كاينش الشوفاج والمحرك سخون',
    'Likely matrix blockage/air lock, heater valve or blend-' +
    'door/air-side fault (generic).',
    'Both matrix hose temperatures, level/bleed, valve/flap ' +
    'command vs actual, HVAC codes.'),
  fault('fault-slow-warmup', 'Slow warm-up, poor heater, gauge low',
    'التسخين بطيء والعداد نازل',
    'Likely thermostat stuck open/missing or fan running ' +
    'constantly; sensor lying cold possible (generic).',
    'Live-data warm-up curve vs hose temperatures, fan ' +
    'control check, thermostat bench/renew per manual.'),
  fault('fault-fan-never', 'Fan never runs, temperature climbs at idle',
    'المروحة ما كتخدمش أبدا',
    'Likely fuse/feed/earth, relay/module, motor, temperature ' +
    'input or control fault (generic).',
    'Actuate by scan tool, voltage/current at motor under ' +
    'load, wiring/earth voltage-drop tests per manual.'),
  fault('fault-fan-always', 'Fan runs constantly / from cold',
    'المروحة خدامة ديما من البارد',
    'Likely temperature sensor/input fault, relay/module ' +
    'stuck, A/C demand, or ECU fail-safe strategy (generic).',
    'Codes/live temperature plausibility stone-cold, A/C ' +
    'pressure demand, relay/module control tests.'),
  fault('fault-pressure-early', 'Hoses rock-hard soon after cold start',
    'الخراطيم قاصحين بسرعة من البارد',
    'Likely combustion gas pressurising coolant: head gasket, ' +
    'cracked head/liner or EGR cooler (generic).',
    'Combustion-leak test carefully, pressure behaviour, ' +
    'plug inspection, isolate EGR cooler per manual.'),
  fault('fault-oil-mixing', 'Oil/coolant mixing, mayonnaise, oil film',
    'خلط الزيت والماء',
    'Likely head gasket, oil cooler, cracked head/block or ' +
    'pump/timing-case seal path (generic).',
    'Dipstick vs cap-only emulsion, pressure tests, isolate ' +
    'oil cooler before stripping the engine.'),
  fault('fault-heater-leak', 'Sweet smell, misting screen, damp footwell',
    'رائحة حلوة وضباب ورطوبة',
    'Likely heater matrix or its pipe seals/O-rings leaking ' +
    'into the cabin (generic).',
    'Pressure-test, inspect matrix connections, confirm loss ' +
    'cold-to-cold; repair seals/core, dry the cabin.'),
  fault('fault-gauge-lying', 'Gauge hot but engine seems normal (or reverse)',
    'العداد كيكذب على الحرارة',
    'Likely sensor drift, wiring/earth resistance, air pocket ' +
    'at sensor or instrument fault (generic).',
    'Live data vs IR/hose pattern/fan behaviour stone-cold ' +
    'and fully warm; wiring tests per manual.')
];

/* ---------------- checklist ---------------- */

function check(id, en, darija) {
  return { id: id, en: en, darija: darija };
}

var CHECKS = [
  check('check-cold-level', 'Cold level + coolant condition recorded',
    'المستوى بارد وحالة الماء مسجلين'),
  check('check-spec-mix', 'Coolant specification + mix verified (not colour)',
    'مواصفة وخليط الماء متأكدين'),
  check('check-leaks-pressure', 'Pressure test + cap test done at manual values',
    'اختبار الضغط والغطاء سالاو'),
  check('check-hoses-clamps', 'Hoses, housings, clamps, tank inspected',
    'الخراطيم والمشابك والقرعة متفحصين'),
  check('check-radiator-airflow', 'Radiator fins, shroud, ducting clear/complete',
    'الرادياتور والهواء نقيين وكاملين'),
  check('check-fan', 'Fan stages/PWM, feed, earth, current proven',
    'المروحة والكهرباء ديالها سليمين'),
  check('check-thermostat', 'Thermostat opening/warm-up curve proven',
    'الترموستات والتسخين متأكدين'),
  check('check-pump-belt', 'Water pump + belt/drive/tension checked',
    'مضخة الماء والحزام متفحصين'),
  check('check-heater', 'Heater hoses, matrix flow, blend/valve checked',
    'الشوفاج والجريان متفحصين'),
  check('check-gas-mixing', 'Combustion-gas / oil-mixing evidence checked',
    'غاز الاحتراق وخلط الزيت متشافين'),
  check('check-bleed-level', 'Bled per manual, level rechecked cold',
    'تنفيس الهواء والمستوى بارد متعاودين'),
  check('check-road-test', 'Road test: temperature, heater, fan, loss',
    'تجربة الطريق: حرارة وشوفاج ومروحة')
];

/* ---------------- safety ---------------- */

var SAFETY = [
  { id: 'safety-generic', darija: 'المواصفات غير من الدليل الرسمي',
    en: 'Coolant specification/mix, cap rating, test pressure, ' +
      'thermostat/fan temperatures, bleeding procedure and ' +
      'torques only from the official manual for the exact ' +
      'car — this guide is GENERIC—VERIFY, not OEM.' },
  { id: 'safety-scald', darija: 'الماء السخون تحت الضغط كيحرق',
    en: 'Never open a hot pressurised cap or hose joint: ' +
      'scalding coolant/steam can erupt. Cool fully, cloth ' +
      'over cap, first stop, let hiss finish. Gloves and eye ' +
      'protection for coolant work.' },
  { id: 'safety-fan-start', darija: 'المروحة تقدر تبدا بلا تحذير',
    en: 'Electric fans can start without warning, including ' +
      'after switch-off. Hands, leads, clothing and hair ' +
      'clear of blades; disconnect/isolate per manual before ' +
      'working in the fan arc.' },
  { id: 'safety-overheat-stop', darija: 'وقف الطوموبيل إلا سخنت بزاف',
    en: 'Overheating with steam, red gauge or coolant loss: ' +
      'stop safely and switch off. Driving on warps heads, ' +
      'blows gaskets and can seize the engine — a tow is ' +
      'cheaper than an engine.' },
  { id: 'safety-coolant-toxic', darija: 'سائل التبريد سام، بعدو على الدراري والحيوانات',
    en: 'Ethylene-glycol coolant is toxic and sweet-tasting: ' +
      'keep from children/animals, clean spills, never store ' +
      'in drink bottles, and dispose of old coolant through ' +
      'proper hazardous-waste routes, never drains/soil.' },
  { id: 'safety-mixing', darija: 'ما تخلطش أنواع الماء بلا تأكد',
    en: 'Do not mix unknown/incompatible coolant types or ' +
      'choose by colour: sludge, blocked matrix/radiator and ' +
      'corrosion can follow. Identical specified product, or ' +
      'drain/flush/refill completely per manual.' },
  { id: 'safety-pressure-test', darija: 'ما تفوتش ضغط الاختبار ديال الدليل',
    en: 'Pressure-test only at the manual pressure/time; ' +
      'over-pressurising bursts heater matrix, plastic tanks ' +
      'and weak hoses. Release pressure before disconnecting ' +
      'test gear.' },
  { id: 'safety-road-test', darija: 'جرب في بلاصة آمنة بعد الخدمة',
    en: 'Road-test safely after cooling/heating work: ' +
      'temperature stability, heater output, fan cycling and ' +
      'cold level next day. Tell the driver plainly about ' +
      'any do-not-drive or top-up-and-return finding.' }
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

/* Generic ethylene-glycol freeze table, labelled generic:
   approximate freeze point by mix %. Product data for the
   actual coolant overrides it; propylene glycol differs, and
   protection worsens again above about 60% toward neat. */
var FREEZE_TABLE = [
  { pct: 0, freezeC: 0 }, { pct: 10, freezeC: -4 },
  { pct: 20, freezeC: -9 }, { pct: 30, freezeC: -15 },
  { pct: 40, freezeC: -24 }, { pct: 50, freezeC: -37 },
  { pct: 60, freezeC: -52 }
];

/* freezePointForMix(pct) -> interpolated generic freeze point
   in °C from the table above, mix % USER-ENTERED. Null junk,
   negative, or above 60 (table end; stronger is not better). */
function freezePointForMix(pct) {
  var p = parseNum(pct);
  if (p == null || p < 0 || p > 60) return null;
  for (var i = 1; i < FREEZE_TABLE.length; i++) {
    var a = FREEZE_TABLE[i - 1], b = FREEZE_TABLE[i];
    if (p <= b.pct) {
      var t = (p - a.pct) / (b.pct - a.pct);
      return round1(a.freezeC + t * (b.freezeC - a.freezeC));
    }
  }
  return FREEZE_TABLE[FREEZE_TABLE.length - 1].freezeC;
}

/* freezeVerdict(pct, coldestC) -> generic margin flag: how far
   the coldest expected temperature (USER-ENTERED) sits above
   the generic freeze point for the mix YOU enter. Maker mix
   specification still decides. Null junk/out of range. */
function freezeVerdict(pct, coldestC) {
  var p = parseNum(pct), cold = parseNum(coldestC);
  var freeze = freezePointForMix(p);
  if (freeze == null || cold == null || cold < -80 || cold > 60) return null;
  var margin = round1(cold - freeze);
  var code, label;
  if (margin >= 10) {
    code = 'protected-generic';
    label = 'Mix ' + round1(p) + '% generic freeze ≈ ' + freeze +
      '°C, coldest entered ' + round1(cold) + '°C, margin ' +
      margin + '°C — protected on the generic table; maker ' +
      'mix specification still decides (GENERIC—VERIFY)';
  } else if (margin >= 0) {
    code = 'marginal-generic';
    label = 'Mix ' + round1(p) + '% generic freeze ≈ ' + freeze +
      '°C, coldest entered ' + round1(cold) + '°C, margin only ' +
      margin + '°C — marginal on the generic table; correct ' +
      'the mix to maker specification (GENERIC—VERIFY)';
  } else {
    code = 'at-risk-generic';
    label = 'Mix ' + round1(p) + '% generic freeze ≈ ' + freeze +
      '°C is above coldest entered ' + round1(cold) + '°C ' +
      '(margin ' + margin + '°C) — freeze risk on the generic ' +
      'table; do not leave it, correct mix per manual ' +
      '(GENERIC—VERIFY)';
  }
  return { pct: round1(p), freezeC: freeze, coldestC: round1(cold),
    marginC: margin, code: code, label: label, generic: GENERIC };
}

/* coolantMixVolumes(totalL, targetPct, strengthPct) -> litres
   of product + water for a USER-ENTERED system volume, target
   mix % and product strength % from its container (100 =
   concentrate, 50 = 50% premix; omitted strength = 100).
   concentrateL = total * target / strength. Null junk, target
   above strength, or absurd values. */
function coolantMixVolumes(totalL, targetPct, strengthPct) {
  var total = parseNum(totalL), target = parseNum(targetPct);
  var strength = strengthPct === undefined ? 100 : parseNum(strengthPct);
  if (total == null || target == null || strength == null) return null;
  if (total <= 0 || total > 100 || target < 0 || target > 70 ||
      strength <= 0 || strength > 100 || target > strength) return null;
  var product = round2(total * target / strength);
  var water = round2(total - product);
  return {
    totalL: round2(total), targetPct: round1(target),
    strengthPct: round1(strength), productL: product, waterL: water,
    freezeC: freezePointForMix(target),
    label: 'For ' + round2(total) + ' L at ' + round1(target) +
      '% from ' + round1(strength) + '% product: ' + product +
      ' L product + ' + water + ' L suitable water (user ' +
      'inputs; generic freeze ≈ ' + freezePointForMix(target) +
      '°C) — maker specification/mix decides (GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* mixAfterTopUp(currentL, currentPct, addL, addPct) -> weighted
   mix after topping up, all USER-ENTERED. Shows dilution when
   water/premix is added to a stronger system and vice versa.
   Null junk/negative/absurd or empty total. */
function mixAfterTopUp(currentL, currentPct, addL, addPct) {
  var cv = parseNum(currentL), cp = parseNum(currentPct);
  var av = parseNum(addL), ap = parseNum(addPct);
  if (cv == null || cp == null || av == null || ap == null) return null;
  if (cv < 0 || cv > 100 || av < 0 || av > 100 ||
      cp < 0 || cp > 100 || ap < 0 || ap > 100 || cv + av <= 0) return null;
  var total = round2(cv + av);
  var pct = round1((cv * cp + av * ap) / (cv + av));
  return {
    totalL: total, pct: pct, freezeC: freezePointForMix(pct),
    label: round2(cv) + ' L at ' + round1(cp) + '% + ' +
      round2(av) + ' L at ' + round1(ap) + '% = ' + total +
      ' L at ≈' + pct + '% (generic freeze ≈ ' +
      freezePointForMix(pct) + '°C) — same specified product ' +
      'only, never mix types (GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* pressureConvert(value, from, to) -> pressure in another unit
   (bar, psi, kPa, MPa; case-insensitive). 1 bar = 100 kPa =
   0.1 MPa = 14.5037738 psi. Converts USER-ENTERED numbers; it
   supplies no cap/system pressure specification. Null junk,
   negative, or unknown units. */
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

/* capPressureVerdict(measuredBar, ratedBar) -> measured cap
   hold/vent pressure vs the rating YOU enter from cap/manual.
   Generic flag only; cap tester method per kit/manual.
   Null junk/zero/absurd. */
function capPressureVerdict(measuredBar, ratedBar) {
  var m = parseNum(measuredBar), r = parseNum(ratedBar);
  if (m == null || r == null || m < 0 || m > 10 || r <= 0 || r > 10) {
    return null;
  }
  var ratio = round3(m / r);
  var code, label;
  if (ratio < 0.9) {
    code = 'below-rated';
    label = 'Cap measured ' + round2(m) + ' bar vs your entered ' +
      'rating ' + round2(r) + ' bar (' + round1(ratio * 100) +
      '%) — vents/holds below rating, suspect weak spring/seal ' +
      'or wrong cap; renew exact spec (GENERIC—VERIFY)';
  } else if (ratio <= 1.05) {
    code = 'near-rated';
    label = 'Cap measured ' + round2(m) + ' bar vs your entered ' +
      'rating ' + round2(r) + ' bar (' + round1(ratio * 100) +
      '%) — near rating on this generic flag; seals/vacuum ' +
      'valve still to inspect (GENERIC—VERIFY)';
  } else {
    code = 'above-rated';
    label = 'Cap measured ' + round2(m) + ' bar vs your entered ' +
      'rating ' + round2(r) + ' bar (' + round1(ratio * 100) +
      '%) — above rating, suspect stuck valve/wrong cap; ' +
      'over-pressure risks hoses/matrix (GENERIC—VERIFY)';
  }
  return { measuredBar: round2(m), ratedBar: round2(r), ratio: ratio,
    pctOfRated: round1(ratio * 100), code: code, label: label,
    generic: GENERIC };
}

/* pressureTestVerdict(startBar, endBar, minutes) -> drop flag
   from USER-ENTERED cold pressure-test numbers. Maker test
   pressure/time decide; temperature change also moves
   pressure. Null junk/zero start/absurd. */
function pressureTestVerdict(startBar, endBar, minutes) {
  var s = parseNum(startBar), e = parseNum(endBar), t = parseNum(minutes);
  if (s == null || e == null || t == null) return null;
  if (s <= 0 || s > 10 || e < 0 || e > 10 || t <= 0 || t > 1440) return null;
  var drop = round2(s - e);
  var dropPct = round1((s - e) / s * 100);
  var perMin = round3((s - e) / t);
  var code, label;
  if (drop < 0) {
    code = 'pressure-rose';
    label = 'Pressure rose ' + round2(s) + ' → ' + round2(e) +
      ' bar in ' + round1(t) + ' min — warming/gauge/method ' +
      'effect suspected; repeat cold at manual pressure/time ' +
      '(GENERIC—VERIFY)';
  } else if (dropPct <= 2) {
    code = 'held-generic';
    label = 'Pressure ' + round2(s) + ' → ' + round2(e) + ' bar ' +
      'in ' + round1(t) + ' min (drop ' + dropPct + '%) — held ' +
      'on this generic flag; maker pressure/time still decide ' +
      '(GENERIC—VERIFY)';
  } else if (dropPct <= 10) {
    code = 'check-generic';
    label = 'Pressure ' + round2(s) + ' → ' + round2(e) + ' bar ' +
      'in ' + round1(t) + ' min (drop ' + dropPct + '%, ' +
      perMin + ' bar/min) — check joints/cap/tester seal and ' +
      'repeat cold (GENERIC—VERIFY)';
  } else {
    code = 'leak-suspect';
    label = 'Pressure ' + round2(s) + ' → ' + round2(e) + ' bar ' +
      'in ' + round1(t) + ' min (drop ' + dropPct + '%, ' +
      perMin + ' bar/min) — leak suspect; find it cold with ' +
      'inspection/dye method allowed (GENERIC—VERIFY)';
  }
  return { startBar: round2(s), endBar: round2(e), minutes: round1(t),
    dropBar: drop, dropPct: dropPct, dropPerMin: perMin,
    code: code, label: label, generic: GENERIC };
}

/* fanCurrentA(powerW, volts) -> amps = watts / volts, both
   USER-ENTERED (motor rating / measured supply). Null junk. */
function fanCurrentA(powerW, volts) {
  var p = parseNum(powerW), v = parseNum(volts);
  if (p == null || v == null || p <= 0 || p > 5000 || v <= 0 || v > 60) {
    return null;
  }
  return round2(p / v);
}

/* fanPowerW(volts, amps) -> watts = volts * amps. Null junk. */
function fanPowerW(volts, amps) {
  var v = parseNum(volts), a = parseNum(amps);
  if (v == null || a == null || v <= 0 || v > 60 || a <= 0 || a > 300) {
    return null;
  }
  return round1(v * a);
}

/* fanCurrentVerdict(measuredA, expectedA) -> measured fan
   current vs expected value YOU enter (manual/known-good/
   rating calculation). Generic flag only: stage/PWM state,
   voltage and blade load change current. Null junk. */
function fanCurrentVerdict(measuredA, expectedA) {
  var m = parseNum(measuredA), e = parseNum(expectedA);
  if (m == null || e == null || m < 0 || m > 300 || e <= 0 || e > 300) {
    return null;
  }
  var ratio = round3(m / e);
  var code, label;
  if (ratio < 0.8) {
    code = 'lower-than-expected';
    label = 'Fan current ' + round2(m) + ' A vs your expected ' +
      round2(e) + ' A (' + round1(ratio * 100) + '%) — lower: ' +
      'check supply voltage under load, earth, stage/PWM state ' +
      'and motor (GENERIC—VERIFY)';
  } else if (ratio <= 1.2) {
    code = 'near-expected';
    label = 'Fan current ' + round2(m) + ' A vs your expected ' +
      round2(e) + ' A (' + round1(ratio * 100) + '%) — near ' +
      'expected on this generic flag at stated stage/voltage ' +
      '(GENERIC—VERIFY)';
  } else {
    code = 'higher-than-expected';
    label = 'Fan current ' + round2(m) + ' A vs your expected ' +
      round2(e) + ' A (' + round1(ratio * 100) + '%) — higher: ' +
      'check stiff/seized motor, blade obstruction, wrong fan ' +
      'or shorted turns; fuse/wiring heat risk (GENERIC—VERIFY)';
  }
  return { measuredA: round2(m), expectedA: round2(e), ratio: ratio,
    pctOfExpected: round1(ratio * 100), code: code, label: label,
    generic: GENERIC };
}

/* tempConvert(value, from, to) -> °C/°F/K conversion (units
   'C', 'F', 'K', case-insensitive). Null junk/unknown units
   or below absolute zero. */
function tempConvert(value, from, to) {
  var v = parseNum(value);
  var f = String(from == null ? '' : from).toUpperCase();
  var t = String(to == null ? '' : to).toUpperCase();
  if (v == null || 'CFK'.indexOf(f) === -1 || f.length !== 1 ||
      'CFK'.indexOf(t) === -1 || t.length !== 1) return null;
  var c = f === 'C' ? v : f === 'F' ? (v - 32) * 5 / 9 : v - 273.15;
  if (c < -273.15 || c > 1000) return null;
  var out = t === 'C' ? c : t === 'F' ? c * 9 / 5 + 32 : c + 273.15;
  return round1(out);
}

/* heatEnergyKj(massKg, deltaTC, cpKjKgK) -> Q = m * cp * ΔT
   in kJ, all USER-ENTERED (cp from product data; water is
   about 4.18, glycol mixes lower — enter yours). Null junk. */
function heatEnergyKj(massKg, deltaTC, cpKjKgK) {
  var m = parseNum(massKg), d = parseNum(deltaTC), cp = parseNum(cpKjKgK);
  if (m == null || d == null || cp == null) return null;
  if (m <= 0 || m > 1000 || d < 0 || d > 300 || cp <= 0 || cp > 10) {
    return null;
  }
  return round1(m * cp * d);
}

/* heatPowerKw(flowLPerMin, deltaTC, cpKjKgK, densityKgPerL) ->
   heat carried by coolant flow: kW = flow * density / 60 *
   cp * ΔT. All USER-ENTERED. Null junk/absurd. */
function heatPowerKw(flowLPerMin, deltaTC, cpKjKgK, densityKgPerL) {
  var flow = parseNum(flowLPerMin), d = parseNum(deltaTC);
  var cp = parseNum(cpKjKgK), rho = parseNum(densityKgPerL);
  if (flow == null || d == null || cp == null || rho == null) return null;
  if (flow <= 0 || flow > 1000 || d < 0 || d > 300 ||
      cp <= 0 || cp > 10 || rho <= 0 || rho > 2) return null;
  var kw = round2(flow * rho / 60 * cp * d);
  return {
    flowLPerMin: round2(flow), deltaTC: round1(d),
    cpKjKgK: round2(cp), densityKgPerL: round2(rho), kw: kw,
    label: 'Heat carried ≈ ' + kw + ' kW at ' + round2(flow) +
      ' L/min, ΔT ' + round1(d) + '°C, cp ' + round2(cp) +
      ' kJ/kgK, density ' + round2(rho) + ' kg/L (user inputs, ' +
      'generic physics) (GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* radiatorDropVerdict(inC, outC) -> inlet-outlet drop flag for
   radiator or heater matrix from temperatures YOU enter.
   Load, airflow, fan and flow state must be stated; generic
   flag only, no maker drop specification implied. */
function radiatorDropVerdict(inC, outC) {
  var i = parseNum(inC), o = parseNum(outC);
  if (i == null || o == null || i < -50 || i > 200 || o < -50 || o > 200) {
    return null;
  }
  var drop = round1(i - o);
  var code, label;
  if (drop < 0) {
    code = 'reversed-suspect';
    label = 'Outlet hotter than inlet (' + round1(i) + ' → ' +
      round1(o) + '°C, drop ' + drop + '°C) — check hose ' +
      'identification, measurement points and flow direction ' +
      '(GENERIC—VERIFY)';
  } else if (drop < 3) {
    code = 'small-drop';
    label = 'Drop only ' + drop + '°C (' + round1(i) + ' → ' +
      round1(o) + '°C) — small-drop flag: low airflow, fan ' +
      'state, thermostat/flow or measurement points; state ' +
      'load and fan state (GENERIC—VERIFY)';
  } else if (drop <= 20) {
    code = 'drop-present';
    label = 'Drop ' + drop + '°C (' + round1(i) + ' → ' +
      round1(o) + '°C) — heat is being rejected/transferred ' +
      'on this generic flag; judge with load, airflow and ' +
      'flow stated (GENERIC—VERIFY)';
  } else {
    code = 'large-drop-check-flow';
    label = 'Drop ' + drop + '°C (' + round1(i) + ' → ' +
      round1(o) + '°C) — large-drop flag: check low flow/' +
      'blockage/air lock and measurement points before ' +
      'praising the radiator (GENERIC—VERIFY)';
  }
  return { inC: round1(i), outC: round1(o), dropC: drop, code: code,
    label: label, generic: GENERIC };
}

/* thermostatVerdict(observedOpenC, ratedC) -> observed start-
   to-open temperature vs rating YOU enter from stamp/manual.
   Generic flag only; full-open temperature is maker data. */
function thermostatVerdict(observedOpenC, ratedC) {
  var o = parseNum(observedOpenC), r = parseNum(ratedC);
  if (o == null || r == null || o < 0 || o > 200 || r <= 0 || r > 200) {
    return null;
  }
  var diff = round1(o - r);
  var code, label;
  if (Math.abs(diff) <= 3) {
    code = 'near-user-rating';
    label = 'Observed opening ' + round1(o) + '°C vs your ' +
      'entered rating ' + round1(r) + '°C (diff ' + diff +
      '°C) — near rating on this generic flag; full-open ' +
      'travel still to prove (GENERIC—VERIFY)';
  } else if (diff < -3) {
    code = 'opens-early-suspect';
    label = 'Observed opening ' + round1(o) + '°C vs your ' +
      'entered rating ' + round1(r) + '°C (diff ' + diff +
      '°C) — opens early/stuck open suspect: slow warm-up, ' +
      'poor heater (GENERIC—VERIFY)';
  } else {
    code = 'opens-late-suspect';
    label = 'Observed opening ' + round1(o) + '°C vs your ' +
      'entered rating ' + round1(r) + '°C (diff ' + diff +
      '°C) — opens late/sticking suspect: overheating risk, ' +
      'renew with seals per manual (GENERIC—VERIFY)';
  }
  return { observedOpenC: round1(o), ratedC: round1(r), diffC: diff,
    code: code, label: label, generic: GENERIC };
}

/* coolantTempVerdict(tempC) -> generic temperature flag only.
   Normal operating temperature, gauge damping, sensor place
   and fan strategy are maker-defined; this never replaces
   the manual or a red-gauge/steam stop decision. */
function coolantTempVerdict(tempC) {
  var t = parseNum(tempC);
  if (t == null || t < -50 || t > 200) return null;
  var code, label;
  if (t < 60) {
    code = 'cold-warming';
    label = 'Coolant ' + round1(t) + '°C — cold/warming generic ' +
      'flag; heater and emissions strategy may be limited ' +
      'until warm (GENERIC—VERIFY)';
  } else if (t < 75) {
    code = 'warming';
    label = 'Coolant ' + round1(t) + '°C — warming generic ' +
      'flag; thermostat may not be fully open yet, judge ' +
      'warm-up curve (GENERIC—VERIFY)';
  } else if (t <= 110) {
    code = 'warm-generic';
    label = 'Coolant ' + round1(t) + '°C — warm generic flag; ' +
      'maker operating temperature/fan strategy decide what ' +
      'is normal for this car (GENERIC—VERIFY)';
  } else if (t <= 118) {
    code = 'hot-check';
    label = 'Coolant ' + round1(t) + '°C — hot generic flag: ' +
      'check fan, airflow, circulation, level and true ' +
      'temperature now (GENERIC—VERIFY)';
  } else {
    code = 'overheating-stop';
    label = 'Coolant ' + round1(t) + '°C — overheating generic ' +
      'flag: stop safely, switch off, never open cap hot ' +
      '(GENERIC—VERIFY)';
  }
  return { tempC: round1(t), code: code, label: label, generic: GENERIC };
}

/* ---------------- state (local only) ---------------- */

var CHECK_BY_ID = {};
CHECKS.forEach(function (c) { CHECK_BY_ID[c.id] = c; });
var PRESSURE_UNITS = ['bar', 'psi', 'kPa', 'MPa'];
var TEMP_UNITS = ['C', 'F', 'K'];

function emptyState() {
  return {
    version: 1,
    systemVolumeL: null, targetMixPct: null, strengthPct: null,
    currentVolumeL: null, currentMixPct: null,
    addVolumeL: null, addMixPct: null, coldestC: null,
    pressureValue: null, pressureFrom: 'bar', pressureTo: 'psi',
    capMeasuredBar: null, capRatedBar: null,
    testStartBar: null, testEndBar: null, testMinutes: null,
    fanPowerW: null, fanVolts: null,
    fanMeasuredA: null, fanExpectedA: null,
    flowLPerMin: null, heatDeltaTC: null,
    cpKjKgK: null, densityKgPerL: null,
    massKg: null, tempValue: null, tempFrom: 'C', tempTo: 'F',
    radInC: null, radOutC: null,
    thermostatObservedC: null, thermostatRatedC: null,
    coolantTempC: null,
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
  out.systemVolumeL = cleanRange(raw.systemVolumeL, 0, 100);
  out.targetMixPct = cleanRange(raw.targetMixPct, 0, 70);
  out.strengthPct = cleanRange(raw.strengthPct, 0, 100);
  out.currentVolumeL = cleanRange(raw.currentVolumeL, 0, 100);
  out.currentMixPct = cleanRange(raw.currentMixPct, 0, 100);
  out.addVolumeL = cleanRange(raw.addVolumeL, 0, 100);
  out.addMixPct = cleanRange(raw.addMixPct, 0, 100);
  out.coldestC = cleanRange(raw.coldestC, -80, 60);
  out.pressureValue = cleanRange(raw.pressureValue, 0, 200000);
  var pf = cleanText(raw.pressureFrom, 10);
  var pt = cleanText(raw.pressureTo, 10);
  out.pressureFrom = PRESSURE_UNITS.indexOf(pf) !== -1 ? pf : 'bar';
  out.pressureTo = PRESSURE_UNITS.indexOf(pt) !== -1 ? pt : 'psi';
  out.capMeasuredBar = cleanRange(raw.capMeasuredBar, 0, 10);
  out.capRatedBar = cleanRange(raw.capRatedBar, 0, 10);
  out.testStartBar = cleanRange(raw.testStartBar, 0, 10);
  out.testEndBar = cleanRange(raw.testEndBar, 0, 10);
  out.testMinutes = cleanRange(raw.testMinutes, 0, 1440);
  out.fanPowerW = cleanRange(raw.fanPowerW, 0, 5000);
  out.fanVolts = cleanRange(raw.fanVolts, 0, 60);
  out.fanMeasuredA = cleanRange(raw.fanMeasuredA, 0, 300);
  out.fanExpectedA = cleanRange(raw.fanExpectedA, 0, 300);
  out.flowLPerMin = cleanRange(raw.flowLPerMin, 0, 1000);
  out.heatDeltaTC = cleanRange(raw.heatDeltaTC, 0, 300);
  out.cpKjKgK = cleanRange(raw.cpKjKgK, 0, 10);
  out.densityKgPerL = cleanRange(raw.densityKgPerL, 0, 2);
  out.massKg = cleanRange(raw.massKg, 0, 1000);
  out.tempValue = cleanRange(raw.tempValue, -300, 1000);
  var tf = cleanText(raw.tempFrom, 2).toUpperCase();
  var tt = cleanText(raw.tempTo, 2).toUpperCase();
  out.tempFrom = TEMP_UNITS.indexOf(tf) !== -1 ? tf : 'C';
  out.tempTo = TEMP_UNITS.indexOf(tt) !== -1 ? tt : 'F';
  out.radInC = cleanRange(raw.radInC, -50, 200);
  out.radOutC = cleanRange(raw.radOutC, -50, 200);
  out.thermostatObservedC = cleanRange(raw.thermostatObservedC, 0, 200);
  out.thermostatRatedC = cleanRange(raw.thermostatRatedC, 0, 200);
  out.coolantTempC = cleanRange(raw.coolantTempC, -50, 200);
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
  var mix = coolantMixVolumes(s.systemVolumeL, s.targetMixPct,
    s.strengthPct == null ? undefined : s.strengthPct);
  var top = mixAfterTopUp(s.currentVolumeL, s.currentMixPct,
    s.addVolumeL, s.addMixPct);
  var freeze = freezeVerdict(s.targetMixPct, s.coldestC);
  var press = pressureConvert(s.pressureValue, s.pressureFrom, s.pressureTo);
  var cap = capPressureVerdict(s.capMeasuredBar, s.capRatedBar);
  var ptest = pressureTestVerdict(s.testStartBar, s.testEndBar,
    s.testMinutes);
  var fanA = fanCurrentA(s.fanPowerW, s.fanVolts);
  var fanV = fanCurrentVerdict(s.fanMeasuredA, s.fanExpectedA);
  var heat = heatPowerKw(s.flowLPerMin, s.heatDeltaTC, s.cpKjKgK,
    s.densityKgPerL);
  var energy = heatEnergyKj(s.massKg, s.heatDeltaTC, s.cpKjKgK);
  var temp = tempConvert(s.tempValue, s.tempFrom, s.tempTo);
  var drop = radiatorDropVerdict(s.radInC, s.radOutC);
  var stat = thermostatVerdict(s.thermostatObservedC, s.thermostatRatedC);
  var ctemp = coolantTempVerdict(s.coolantTempC);
  var lines = [];
  lines.push('MecanoData — Cooling & heating (GENERIC—VERIFY — NOT OEM)');
  lines.push('Coolant specification/mix, cap rating, test ' +
    'pressure, thermostat/fan temperatures and bleeding ' +
    'procedure only from the official manual for this exact car.');
  lines.push('');
  lines.push('Coolant mix volumes: ' + (mix == null
    ? '— enter system volume, target mix % and product strength %'
    : mix.label));
  lines.push('Mix after top-up: ' + (top == null
    ? '— enter current volume/mix and added volume/mix' : top.label));
  lines.push('Freeze margin: ' + (freeze == null
    ? '— enter target mix % and coldest expected °C' : freeze.label));
  lines.push('Pressure conversion: ' + (press == null
    ? '— enter a pressure value and units'
    : s.pressureValue + ' ' + s.pressureFrom + ' = ' + press +
      ' ' + s.pressureTo + ' (conversion only, no specification)'));
  lines.push('Pressure cap: ' + (cap == null
    ? '— enter measured bar and rating from cap/manual' : cap.label));
  lines.push('Pressure test: ' + (ptest == null
    ? '— enter start/end bar and minutes' : ptest.label));
  lines.push('Fan current from power: ' + (fanA == null
    ? '— enter fan watts and volts'
    : s.fanPowerW + ' W / ' + s.fanVolts + ' V = ' + fanA +
      ' A (user inputs)'));
  lines.push('Fan current check: ' + (fanV == null
    ? '— enter measured and expected amps' : fanV.label));
  lines.push('Heat carried: ' + (heat == null
    ? '— enter flow L/min, ΔT, cp and density' : heat.label));
  lines.push('Heat energy: ' + (energy == null
    ? '— enter mass kg, ΔT and cp'
    : 'Q = ' + s.massKg + ' kg × ' + s.cpKjKgK + ' kJ/kgK × ' +
      s.heatDeltaTC + '°C = ' + energy + ' kJ (user inputs)'));
  lines.push('Temperature conversion: ' + (temp == null
    ? '— enter a temperature value and units'
    : s.tempValue + ' ' + s.tempFrom + ' = ' + temp + ' ' + s.tempTo));
  lines.push('Radiator/heater drop: ' + (drop == null
    ? '— enter inlet and outlet °C' : drop.label));
  lines.push('Thermostat: ' + (stat == null
    ? '— enter observed opening and rating from stamp/manual'
    : stat.label));
  lines.push('Coolant temperature flag: ' + (ctemp == null
    ? '— enter coolant °C' : ctemp.label));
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
  COMPONENTS.forEach(function (it) { push('component', it, it.en + ' ' + it.note); });
  COOLANT.forEach(function (it) { push('coolant', it, it.en + ' ' + it.note); });
  PRESSURE.forEach(function (it) { push('pressure', it, it.en + ' ' + it.note); });
  TESTS.forEach(function (it) { push('test', it, it.en + ' ' + it.note); });
  OVERHEAT.forEach(function (it) { push('overheat', it, it.en + ' ' + it.note); });
  HEATING.forEach(function (it) { push('heating', it, it.en + ' ' + it.note); });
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
    var raw = lsRaw(COOL_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(COOL_KEY, JSON.stringify(sanitizeState(state)));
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
  return '<div class="card" data-cool23-item="' + esc(it.id) + '">' +
    '<p><strong>' + esc(it.en) + '</strong></p>' + darijaHtml(it.darija) +
    bodyHtml + '</div>';
}

function noteCards(list) {
  return list.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');
}

/* renderCool23(el) — parent integrates tab cool23 /
   root cool23Root; defensive, local only. */
function renderCool23(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var faultHtml = FAULTS.map(function (it) {
    return cardHtml(it,
      '<p class="muted"><strong>Likely cause:</strong> ' + esc(it.cause) +
      '</p><p class="muted"><strong>Next check:</strong> ' + esc(it.next) +
      '</p>');
  }).join('');

  var checkHtml = CHECKS.map(function (it) {
    return '<div class="card" data-cool23-item="' + esc(it.id) + '">' +
      '<label><input type="checkbox" data-cool23-check="' + esc(it.id) +
      '"' + (state.checks[it.id] ? ' checked' : '') + '> <strong>' +
      esc(it.en) + '</strong></label>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (it) {
    return '<div class="card" data-cool23-item="' + esc(it.id) + '">' +
      '<p>⚠️ ' + esc(it.en) + '</p>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  function numInput(field, label, value, ph) {
    return '<label>' + label +
      '<input type="number" inputmode="decimal" step="0.1" ' +
      'data-cool23-field="' + field + '" value="' +
      esc(value == null ? '' : value) + '" placeholder="' + ph +
      '"></label>';
  }

  function unitSelect(field, units, value) {
    return '<select data-cool23-field="' + field + '">' +
      units.map(function (u) {
        return '<option value="' + esc(u) + '"' +
          (value === u ? ' selected' : '') + '>' + esc(u) + '</option>';
      }).join('') + '</select>';
  }

  el.innerHTML =
    '<div class="card"><h3>🌡️ Cooling &amp; heating</h3>' +
    '<p><span class="badge warnb">GENERIC—VERIFY — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Generic cooling/heating guide only — not ' +
    'OEM data. <strong>Coolant specification/mix, cap rating, ' +
    'test pressure, thermostat/fan temperatures and bleeding ' +
    'procedure only from the official manual for the exact ' +
    'car. Never open a hot pressurised cap; never mix coolant ' +
    'types by colour.</strong> Saved on this device only.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-cool23-search placeholder="e.g. thermostat, heater, الترموستات">' +
    '</label>' +
    '<p class="muted" data-cool23-msg role="status" ' +
    'aria-live="polite"></p></div>' +

    '<div class="card"><h3>🧮 Calculators</h3>' +
    '<p class="muted">Coolant mix: volume, target % and product ' +
    'strength % are entered by you from manual/container — ' +
    'generic freeze table only, maker specification decides.</p>' +
    '<div class="row">' +
    numInput('systemVolumeL', 'System volume (L)', state.systemVolumeL,
      'e.g. 6') +
    numInput('targetMixPct', 'Target mix (%)', state.targetMixPct,
      'from manual') +
    numInput('strengthPct', 'Product strength (%)', state.strengthPct,
      '100 concentrate / 50 premix') +
    numInput('coldestC', 'Coldest expected (°C)', state.coldestC,
      'e.g. -10') +
    '</div><p data-cool23-mix-result></p>' +
    '<p data-cool23-freeze-result></p>' +
    '<p class="muted">Mix after top-up (same specified product ' +
    'only — dilution shown).</p><div class="row">' +
    numInput('currentVolumeL', 'Current volume (L)',
      state.currentVolumeL, 'e.g. 5') +
    numInput('currentMixPct', 'Current mix (%)', state.currentMixPct,
      'e.g. 50') +
    numInput('addVolumeL', 'Added volume (L)', state.addVolumeL,
      'e.g. 1') +
    numInput('addMixPct', 'Added mix (%)', state.addMixPct,
      '0 = water') +
    '</div><p data-cool23-topup-result></p>' +
    '<p class="muted">Pressure conversion (no specification ' +
    'supplied) + cap vs your entered rating.</p><div class="row">' +
    numInput('pressureValue', 'Pressure value', state.pressureValue,
      'e.g. 1.4') +
    '<label>From' + unitSelect('pressureFrom', PRESSURE_UNITS,
      state.pressureFrom) + '</label>' +
    '<label>To' + unitSelect('pressureTo', PRESSURE_UNITS,
      state.pressureTo) + '</label>' +
    numInput('capMeasuredBar', 'Cap measured (bar)',
      state.capMeasuredBar, 'tester reading') +
    numInput('capRatedBar', 'Cap rating (bar, cap/manual)',
      state.capRatedBar, 'from cap/manual') +
    '</div><p data-cool23-pressure-result></p>' +
    '<p data-cool23-cap-result></p>' +
    '<p class="muted">Cold pressure-test drop — manual ' +
    'pressure/time decide.</p><div class="row">' +
    numInput('testStartBar', 'Start (bar)', state.testStartBar,
      'manual pressure') +
    numInput('testEndBar', 'End (bar)', state.testEndBar, 'after hold') +
    numInput('testMinutes', 'Hold (minutes)', state.testMinutes,
      'e.g. 10') +
    '</div><p data-cool23-ptest-result></p>' +
    '<p class="muted">Fan current: watts/volts you enter, and ' +
    'measured vs expected amps.</p><div class="row">' +
    numInput('fanPowerW', 'Fan power (W)', state.fanPowerW, 'rating') +
    numInput('fanVolts', 'Fan volts (V)', state.fanVolts, 'under load') +
    numInput('fanMeasuredA', 'Fan measured (A)', state.fanMeasuredA,
      'clamp meter') +
    numInput('fanExpectedA', 'Fan expected (A)', state.fanExpectedA,
      'manual/known-good') +
    '</div><p data-cool23-fan-result></p>' +
    '<p class="muted">Heat: flow, ΔT, cp and density entered by ' +
    'you (product data); mass for heat energy.</p><div class="row">' +
    numInput('flowLPerMin', 'Flow (L/min)', state.flowLPerMin,
      'entered/measured') +
    numInput('heatDeltaTC', 'ΔT (°C)', state.heatDeltaTC, 'in − out') +
    numInput('cpKjKgK', 'cp (kJ/kgK)', state.cpKjKgK, 'product data') +
    numInput('densityKgPerL', 'Density (kg/L)', state.densityKgPerL,
      'product data') +
    numInput('massKg', 'Mass (kg)', state.massKg, 'for Q = m·cp·ΔT') +
    '</div><p data-cool23-heat-result></p>' +
    '<p class="muted">Temperatures: conversion, radiator/heater ' +
    'drop, thermostat vs entered rating, coolant flag.</p>' +
    '<div class="row">' +
    numInput('tempValue', 'Temperature value', state.tempValue,
      'e.g. 90') +
    '<label>From' + unitSelect('tempFrom', TEMP_UNITS, state.tempFrom) +
    '</label>' +
    '<label>To' + unitSelect('tempTo', TEMP_UNITS, state.tempTo) +
    '</label>' +
    numInput('radInC', 'Inlet (°C)', state.radInC, 'hose/tank') +
    numInput('radOutC', 'Outlet (°C)', state.radOutC, 'hose/tank') +
    numInput('thermostatObservedC', 'Thermostat opens (°C)',
      state.thermostatObservedC, 'observed') +
    numInput('thermostatRatedC', 'Thermostat rating (°C)',
      state.thermostatRatedC, 'stamp/manual') +
    numInput('coolantTempC', 'Coolant temp (°C)', state.coolantTempC,
      'live data') +
    '</div><p data-cool23-temp-result></p>' +
    '<p data-cool23-drop-result></p>' +
    '<p data-cool23-stat-result></p></div>' +

    '<div class="card"><h3>🌡️ Cooling components</h3>' +
    noteCards(COMPONENTS) + '</div>' +
    '<div class="card"><h3>🧪 Coolant types &amp; mixing warning</h3>' +
    noteCards(COOLANT) + '</div>' +
    '<div class="card"><h3>🎛️ Pressure cap &amp; system pressure</h3>' +
    noteCards(PRESSURE) + '</div>' +
    '<div class="card"><h3>🔬 Tests incl. head gasket (generic)</h3>' +
    noteCards(TESTS) + '</div>' +
    '<div class="card"><h3>🔥 Overheating diagnosis</h3>' +
    noteCards(OVERHEAT) + '</div>' +
    '<div class="card"><h3>♨️ Heating / no-heat diagnosis</h3>' +
    noteCards(HEATING) + '</div>' +
    '<div class="card"><h3>🩺 Fault checklist</h3>' + faultHtml + '</div>' +
    '<div class="card"><h3>✅ Checklist</h3>' +
    '<p class="muted">Tick what is done; ticks go into the copied ' +
    'summary.</p>' + checkHtml + '</div>' +
    '<div class="card"><h3>⚠️ Safety</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes<input type="text" maxlength="500" ' +
    'data-cool23-field="notes" value="' + esc(state.notes) +
    '" placeholder="e.g. coolant spec, level cold, fan stage, codes"></label>' +
    '<div class="btnrow">' +
    '<button type="button" data-cool23-copy>Copy summary</button>' +
    '<button type="button" data-cool23-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-cool23-preview>' + esc(summaryText(state)) +
    '</pre></details></div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-cool23-msg]'); if (m) m.textContent = t; }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function setText(sel, text) {
    var node = q(sel);
    if (node) node.textContent = text;
  }
  function refreshResults() {
    var mix = coolantMixVolumes(state.systemVolumeL, state.targetMixPct,
      state.strengthPct == null ? undefined : state.strengthPct);
    setText('[data-cool23-mix-result]', 'Mix: ' + (mix == null
      ? '— enter system volume, target mix % and product strength %'
      : mix.label));
    var freeze = freezeVerdict(state.targetMixPct, state.coldestC);
    setText('[data-cool23-freeze-result]', 'Freeze: ' + (freeze == null
      ? '— enter target mix % and coldest expected °C' : freeze.label));
    var top = mixAfterTopUp(state.currentVolumeL, state.currentMixPct,
      state.addVolumeL, state.addMixPct);
    setText('[data-cool23-topup-result]', 'Top-up: ' + (top == null
      ? '— enter current volume/mix and added volume/mix' : top.label));
    var press = pressureConvert(state.pressureValue, state.pressureFrom,
      state.pressureTo);
    setText('[data-cool23-pressure-result]', 'Pressure: ' + (press == null
      ? '— enter a pressure value and units'
      : state.pressureValue + ' ' + state.pressureFrom + ' = ' + press +
        ' ' + state.pressureTo + ' (conversion only)'));
    var cap = capPressureVerdict(state.capMeasuredBar, state.capRatedBar);
    setText('[data-cool23-cap-result]', 'Cap: ' + (cap == null
      ? '— enter measured bar and rating from cap/manual' : cap.label));
    var ptest = pressureTestVerdict(state.testStartBar, state.testEndBar,
      state.testMinutes);
    setText('[data-cool23-ptest-result]', 'Pressure test: ' +
      (ptest == null ? '— enter start/end bar and minutes'
        : ptest.label));
    var fanA = fanCurrentA(state.fanPowerW, state.fanVolts);
    var fanV = fanCurrentVerdict(state.fanMeasuredA, state.fanExpectedA);
    setText('[data-cool23-fan-result]', 'Fan: ' + (fanA == null
      ? 'enter watts + volts for amps'
      : state.fanPowerW + ' W / ' + state.fanVolts + ' V = ' + fanA +
        ' A') + ' · ' + (fanV == null
      ? 'enter measured + expected amps' : fanV.label));
    var heat = heatPowerKw(state.flowLPerMin, state.heatDeltaTC,
      state.cpKjKgK, state.densityKgPerL);
    var energy = heatEnergyKj(state.massKg, state.heatDeltaTC,
      state.cpKjKgK);
    setText('[data-cool23-heat-result]', 'Heat: ' + (heat == null
      ? '— enter flow, ΔT, cp and density' : heat.label) + ' · ' +
      (energy == null ? 'enter mass, ΔT and cp for Q'
        : 'Q = ' + energy + ' kJ'));
    var temp = tempConvert(state.tempValue, state.tempFrom, state.tempTo);
    var ctemp = coolantTempVerdict(state.coolantTempC);
    setText('[data-cool23-temp-result]', 'Temperature: ' + (temp == null
      ? '— enter a temperature value and units'
      : state.tempValue + ' ' + state.tempFrom + ' = ' + temp + ' ' +
        state.tempTo) + ' · ' + (ctemp == null
      ? 'enter coolant °C for generic flag' : ctemp.label));
    var drop = radiatorDropVerdict(state.radInC, state.radOutC);
    setText('[data-cool23-drop-result]', 'Drop: ' + (drop == null
      ? '— enter inlet and outlet °C' : drop.label));
    var stat = thermostatVerdict(state.thermostatObservedC,
      state.thermostatRatedC);
    setText('[data-cool23-stat-result]', 'Thermostat: ' + (stat == null
      ? '— enter observed opening and rating from stamp/manual'
      : stat.label));
    var pre = q('[data-cool23-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  var RANGES = {
    systemVolumeL: [0, 100], targetMixPct: [0, 70], strengthPct: [0, 100],
    currentVolumeL: [0, 100], currentMixPct: [0, 100],
    addVolumeL: [0, 100], addMixPct: [0, 100], coldestC: [-80, 60],
    pressureValue: [0, 200000],
    capMeasuredBar: [0, 10], capRatedBar: [0, 10],
    testStartBar: [0, 10], testEndBar: [0, 10], testMinutes: [0, 1440],
    fanPowerW: [0, 5000], fanVolts: [0, 60],
    fanMeasuredA: [0, 300], fanExpectedA: [0, 300],
    flowLPerMin: [0, 1000], heatDeltaTC: [0, 300],
    cpKjKgK: [0, 10], densityKgPerL: [0, 2], massKg: [0, 1000],
    tempValue: [-300, 1000],
    radInC: [-50, 200], radOutC: [-50, 200],
    thermostatObservedC: [0, 200], thermostatRatedC: [0, 200],
    coolantTempC: [-50, 200]
  };
  Array.prototype.forEach.call(el.querySelectorAll('[data-cool23-field]'),
    function (input) {
      function apply() {
        var field = input.getAttribute('data-cool23-field');
        if (field === 'notes') {
          state.notes = cleanText(input.value, 500);
        } else if (field === 'pressureFrom' || field === 'pressureTo') {
          state[field] = PRESSURE_UNITS.indexOf(input.value) !== -1
            ? input.value : (field === 'pressureFrom' ? 'bar' : 'psi');
        } else if (field === 'tempFrom' || field === 'tempTo') {
          state[field] = TEMP_UNITS.indexOf(input.value) !== -1
            ? input.value : (field === 'tempFrom' ? 'C' : 'F');
        } else if (RANGES[field]) {
          state[field] = cleanRange(input.value, RANGES[field][0],
            RANGES[field][1]);
        } else {
          return;
        }
        persist();
        refreshResults();
      }
      input.addEventListener('input', apply);
      input.addEventListener('change', apply);
    });

  Array.prototype.forEach.call(el.querySelectorAll('[data-cool23-check]'),
    function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-cool23-check');
        if (!CHECK_BY_ID[id]) return;
        if (box.checked) state.checks[id] = true;
        else delete state.checks[id];
        persist();
        refreshResults();
      });
    });

  var search = q('[data-cool23-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(el.querySelectorAll('[data-cool23-item]'),
      function (node) {
        var on = !!hits[node.getAttribute('data-cool23-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80) ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-cool23-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-cool23-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderCool23(el);
  });
}

var api = {
  renderCool23: renderCool23,
  COMPONENTS: COMPONENTS,
  COOLANT: COOLANT,
  PRESSURE: PRESSURE,
  TESTS: TESTS,
  OVERHEAT: OVERHEAT,
  HEATING: HEATING,
  FAULTS: FAULTS,
  CHECKS: CHECKS,
  SAFETY: SAFETY,
  COOL_KEY: COOL_KEY,
  TAB_ID: TAB_ID,
  ROOT_ID: ROOT_ID,
  GENERIC: GENERIC,
  FREEZE_TABLE: FREEZE_TABLE,
  freezePointForMix: freezePointForMix,
  freezeVerdict: freezeVerdict,
  coolantMixVolumes: coolantMixVolumes,
  mixAfterTopUp: mixAfterTopUp,
  pressureConvert: pressureConvert,
  barToPsi: barToPsi,
  psiToBar: psiToBar,
  barToKpa: barToKpa,
  kpaToBar: kpaToBar,
  barToMpa: barToMpa,
  mpaToBar: mpaToBar,
  capPressureVerdict: capPressureVerdict,
  pressureTestVerdict: pressureTestVerdict,
  fanCurrentA: fanCurrentA,
  fanPowerW: fanPowerW,
  fanCurrentVerdict: fanCurrentVerdict,
  tempConvert: tempConvert,
  heatEnergyKj: heatEnergyKj,
  heatPowerKw: heatPowerKw,
  radiatorDropVerdict: radiatorDropVerdict,
  thermostatVerdict: thermostatVerdict,
  coolantTempVerdict: coolantTempVerdict,
  sanitizeState: sanitizeState,
  searchItems: searchItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoCool23 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
