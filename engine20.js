'use strict';
/* MecanoData engine20 (v20) — LOCAL ONLY, no network, nothing sent anywhere.
   ⚙️ Engine mechanical generic pro guide (GENERIC — NOT OEM).
   Compression / leakdown, timing belt & chain, turbo, cooling,
   oil pressure and mechanical fault checklists. Every value here is
   GENERIC—VERIFY: compression specs, timing marks, torque, clearances,
   intervals and boost/oil-pressure targets only from the official
   manual for the exact engine code — never from this guide.
   State lives in localStorage key mecano_engine20_v1 (this device only).
   Pure helpers first (tested in Node by test-engine20.mjs); DOM rendering
   is defensive (guarded localStorage, esc() on all user text). */
(function () {

var ENGINE_KEY = 'mecano_engine20_v1';
var GENERIC = 'GENERIC — NOT OEM';

function part(id, en, darija, note) {
  return { id: id, en: en, darija: darija, note: note };
}

/* ---------------- compression test ---------------- */

var COMPRESSION = [
  part('comp-purpose', 'Compression test — what it proves',
    'اختبار الضغط كيبين حالة الأسطوانة',
    'GENERIC—VERIFY: cranking pressure per cylinder shows how well ' +
    'each cylinder seals (rings, valves, head gasket) under cranking ' +
    'conditions. It does not prove power, oil control or valve timing ' +
    'on its own, and one absolute number means little without the ' +
    'spec and test conditions for the exact engine code.'),
  part('comp-spec-manual', 'Compression spec — official manual only',
    'قيمة الضغط الصحيحة غير من الدليل الرسمي',
    'GENERIC—VERIFY: the specified cranking pressure, minimum limit, ' +
    'test temperature, cranking speed and throttle position only from ' +
    'the official manual for the exact engine code. Altitude, battery ' +
    'state, starter speed, gauge/hose volume, cam timing and ' +
    'Atkinson/Miller/VVT strategy all move the reading.'),
  part('comp-procedure', 'Generic procedure — warm, plugs out, throttle open',
    'الطريقة العامة: محرك سخون والشمعات محيدين',
    'GENERIC—VERIFY exact procedure in the manual: engine at working ' +
    'temperature unless the manual says otherwise, strong battery / ' +
    'charger support, fuel and ignition disabled safely, all spark ' +
    'plugs removed (petrol), throttle held open where the manual ' +
    'requires it, gauge sealed in the plug/injector/glow-plug hole, ' +
    'crank the same number of compression pulses per cylinder and ' +
    'record every cylinder. Keep dirt out of open holes.'),
  part('comp-disable', 'Disable fuel and ignition before cranking',
    'قطع البنزين والشرارة قبل ما تدور المحرك',
    'GENERIC—VERIFY: prevent starting, fuel washing the bores and ' +
    'sparks near fuel vapour using the manual method for the exact ' +
    'car (fuses/relays/connectors as specified). On direct-injection ' +
    'and hybrid cars follow the manual exactly — the engine may be ' +
    'cranked by the hybrid system, not a normal starter.'),
  part('comp-dry', 'Dry test first — record all cylinders',
    'الاختبار الجاف هو الأول وسجل كلشي',
    'GENERIC—VERIFY: the dry test is the baseline. Compare cylinders ' +
    'with each other under identical cranking conditions before ' +
    'judging against any spec. A single low cylinder, two adjacent ' +
    'low cylinders, or all cylinders low are three different stories ' +
    '(local seal fault, possible gasket between neighbours, or ' +
    'timing / test-condition / general wear).'),
  part('comp-wet', 'Wet test — a little oil in the low cylinder',
    'الاختبار الرطب بشوية زيت في الأسطوانة الضعيفة',
    'GENERIC—VERIFY: a small measured amount of engine oil through ' +
    'the plug hole temporarily helps the rings seal. A clear rise on ' +
    'the wet test points towards rings/bore; little or no rise points ' +
    'more towards valves, head gasket or a cracked/damaged part. ' +
    'Too much oil falsifies the reading and can hydraulic-lock — ' +
    'follow the manual quantity/method, and do not wet-test a diesel ' +
    'the petrol way (pre-ignition / runaway risk, manual only).'),
  part('comp-balance', 'Cylinder balance — spread between cylinders',
    'التوازن بين الأسطوانات أهم من رقم واحد',
    'GENERIC—VERIFY: workshop orientation only — cylinders within ' +
    'about 10% of the highest reading are usually called balanced, ' +
    'a bigger spread deserves investigation, and a very large spread ' +
    'is a real sealing fault. The calculator below uses that generic ' +
    'banding; the manual limit for the exact engine code wins. ' +
    'Relative spread is often more useful than the absolute number ' +
    'when test conditions are imperfect.'),
  part('comp-petrol-range', 'Petrol gauge range — generic orientation only',
    'ضغط البنزين تقريبا غير للتوجيه العام',
    'GENERIC—VERIFY: many healthy petrol engines crank somewhere ' +
    'roughly in the 9–14 bar region, but turbo, high-compression, ' +
    'Atkinson/Miller-cycle and VVT engines can sit well outside a ' +
    'naive expectation, and altitude/cranking speed shift it. Use ' +
    'this only to sanity-check the gauge — pass/fail only against ' +
    'the manual spec for the exact engine code.'),
  part('comp-diesel-range', 'Diesel gauge range — generic orientation only',
    'ضغط الديزل أعلى من البنزين تقريبا',
    'GENERIC—VERIFY: diesel cranking pressures are far higher than ' +
    'petrol — many sit roughly in the 20–35 bar region depending on ' +
    'compression ratio, glow system, cranking speed and gauge ' +
    'connection (glow-plug vs injector adapter). Use a diesel-rated ' +
    'gauge/adapter, follow the manual disabling procedure for fuel, ' +
    'and judge only against the manual spec for the exact engine.'),
  part('comp-all-low', 'All cylinders low — check test and timing first',
    'إلا كانو كلهم ناقصين شوف الطريقة والتوقيت',
    'GENERIC—VERIFY: before condemning the engine check battery / ' +
    'cranking speed, throttle position, gauge and hose, engine ' +
    'temperature, altitude, and valve timing (belt/chain a tooth ' +
    'out or VVT stuck lowers every cylinder). General ring/bore wear ' +
    'is possible on a high-mileage engine, but prove the test first.'),
  part('comp-adjacent-low', 'Two adjacent cylinders low — suspect gasket',
    'جوج أسطوانات حدا بعضهم ناقصين شك في الجوان',
    'GENERIC—VERIFY: two neighbouring cylinders low together is a ' +
    'classic head-gasket-between-cylinders pattern, but cracked head/' +
    'block or valve faults can mimic it. Confirm with leakdown ' +
    '(air heard in the neighbouring plug hole), cooling-system ' +
    'combustion-leak test and inspection — do not strip on one test.'),
  part('comp-safety-crank', 'Cranking safety — belts, fan, fuel, sparks',
    'الحذر ملي كتدور المحرك للاختبار',
    'GENERIC—VERIFY: hands, leads and clothing clear of belts and ' +
    'fans (electric fans can start with ignition on), no sparks near ' +
    'open plug holes/fuel, gearbox in neutral/park with brake on, ' +
    'and hybrid ready-state rules from the manual. A compression ' +
    'gauge hose must be rated for diesel pressures on a diesel.')
];

/* ---------------- leakdown test ---------------- */

var LEAKDOWN = [
  part('leak-purpose', 'Leakdown test — where is the air escaping?',
    'اختبار التسرب كيبين منين كيخرج الهواء',
    'GENERIC—VERIFY: regulated shop air is fed into a cylinder at ' +
    'top dead centre on the compression stroke (both valves closed) ' +
    'and the percentage lost is read on the tester. Unlike a ' +
    'compression test it localises the leak by listening — that is ' +
    'its real value. Exact pressure/procedure from the tester and ' +
    'manual instructions.'),
  part('leak-tdc', 'Piston at TDC compression stroke, engine held',
    'المكبس في الأعلى والصمامات مسدودين',
    'GENERIC—VERIFY: if the piston is not exactly at TDC the air ' +
    'pushes it down and turns the engine — hold the crank as the ' +
    'manual/tester instructions require, gearbox/brake secured, ' +
    'hands clear. On the wrong stroke the valves are open and the ' +
    'result is meaningless. Timing marks/procedure only from the ' +
    'manual for the exact engine code.'),
  part('leak-bands', 'Leakdown % — generic bands only',
    'نسبة التسرب غير توجيه عام',
    'GENERIC—VERIFY: workshop orientation only — up to about 10% is ' +
    'usually a well-sealing cylinder, about 10–20% worn but often ' +
    'serviceable, about 20–30% poor, over about 30% a serious leak. ' +
    'Tester design, input pressure, engine temperature and ring ' +
    'position move the number; compare cylinders on the same tester ' +
    'and judge against the manual where a spec exists.'),
  part('leak-intake', 'Air heard at intake / throttle — intake valve',
    'الهواء في المدخل كيعني صمام الدخول',
    'GENERIC—VERIFY: hissing back through the intake/throttle body ' +
    'points to the intake valve not sealing (burnt/bent valve, seat ' +
    'damage, carbon, tight clearance, timing). Confirm valve ' +
    'clearance/timing per manual before removing the head.'),
  part('leak-exhaust', 'Air heard at exhaust tailpipe — exhaust valve',
    'الهواء في العادم كيعني صمام الخروج',
    'GENERIC—VERIFY: hissing at the tailpipe points to the exhaust ' +
    'valve not sealing (burnt valve/seat is common). A stethoscope ' +
    'or hose helps separate exhaust hiss from normal ring leakage ' +
    'noise travelling through the engine.'),
  part('leak-crankcase', 'Air at oil filler / dipstick — rings or bore',
    'الهواء في علبة الزيت كيعني الحلقات ولا الأسطوانة',
    'GENERIC—VERIFY: strong air from the oil filler, dipstick tube ' +
    'or crankcase breather points past the rings (worn/broken/stuck ' +
    'rings, bore wear/scoring, cracked piston). Some ring leakage ' +
    'is normal — it is the amount and the comparison between ' +
    'cylinders that matter. A wet compression rise supports this.'),
  part('leak-coolant', 'Bubbles in coolant — head gasket / crack',
    'فقاعات في سائل التبريد كتعني جوان ولا شق',
    'GENERIC—VERIFY: bubbles or rising level in the expansion tank ' +
    'during leakdown points to combustion sealing into the cooling ' +
    'system (head gasket, cracked head/block). Only open/inspect a ' +
    'cold cooling system — hot coolant under pressure scalds. ' +
    'Confirm with a combustion-leak (chemical) test and pressure ' +
    'test before stripping.'),
  part('leak-neighbour', 'Air in neighbouring plug hole — gasket between',
    'الهواء في الأسطوانة المجاورة كيعني الجوان بيناتهم',
    'GENERIC—VERIFY: air escaping into the adjacent cylinder ' +
    '(heard/felt at its plug hole) points to the head gasket fire ' +
    'ring between the two cylinders, or a crack between them. This ' +
    'matches the two-adjacent-low compression pattern.'),
  part('leak-vs-compression', 'Compression vs leakdown — use both',
    'استعمل اختبار الضغط والتسرب بجوج',
    'GENERIC—VERIFY: compression is fast and shows cranking sealing ' +
    'and balance; leakdown is slower and shows where air escapes at ' +
    'TDC. A cylinder can pass one and fail the other (for example a ' +
    'valve that seals at TDC but not while cranking, or timing ' +
    'faults). Mechanical diagnosis is strongest with both plus ' +
    'symptoms, codes/live data and inspection.')
];

/* ---------------- timing belt / chain / VVT ---------------- */

var TIMING = [
  part('timing-belt-interval', 'Timing belt interval — exact km/years from manual',
    'تبديل حزام التوقيت غير من الدليل الرسمي',
    'GENERIC—VERIFY: belt life is set by the maker in kilometres ' +
    'and years, whichever comes first, and severe-use schedules can ' +
    'shorten it. There is no safe universal interval — exact values ' +
    'only from the manual/service schedule for the exact engine ' +
    'code. Unknown history on a newly bought car = treat as due.'),
  part('timing-interference', 'Interference engine — belt failure bends valves',
    'إلا تقطع الحزام الصمامات كيتعوجو',
    'GENERIC—VERIFY: on an interference engine the pistons and ' +
    'valves occupy the same space at different times, so a snapped ' +
    'or jumped belt/chain usually means bent valves and possibly ' +
    'piston/head damage. On a non-interference engine it may only ' +
    'stop. Which type the exact engine is comes from the manual — ' +
    'never assume, and never crank an engine with a failed belt ' +
    'to see what happens.'),
  part('timing-waterpump', 'Water pump driven by the belt — change together',
    'مضخة الماء مع الحزام كيتبدلو بجوج',
    'GENERIC—VERIFY: where the timing belt drives the water pump, ' +
    'the pump, tensioners and idlers are normally renewed with the ' +
    'belt because labour is already paid and a seized/leaking pump ' +
    'can destroy a new belt. Exact kit contents and procedure from ' +
    'the manual for the exact engine code.'),
  part('timing-marks', 'Timing marks and locking tools — manual only',
    'علامات التوقيت والأدوات غير من الدليل',
    'GENERIC—VERIFY: timing marks, locking pins/tools, tensioning ' +
    'procedure, bolt torque/angle and stretch-bolt rules only from ' +
    'the official manual for the exact engine code. Paint marks on ' +
    'the old belt are not a substitute for locking the engine ' +
    'correctly. After fitting, turn the engine by hand through two ' +
    'full revolutions and re-check marks before starting (generic ' +
    'good practice — manual procedure wins).'),
  part('timing-chain', 'Timing chain — no fixed interval, but it wears',
    'سلسلة التوقيت كتتآكل مع الوقت',
    'GENERIC—VERIFY: chains usually have no scheduled replacement ' +
    'interval, but chain stretch, worn guides and weak tensioners ' +
    'are real faults. Cold-start rattle for a few seconds, cam/' +
    'crank correlation codes and retarded cam timing on live data ' +
    'are clues. Oil quality/level and change interval strongly ' +
    'affect chain life — exact oil spec from the manual.'),
  part('timing-chain-rattle', 'Chain rattle — cold start vs constant',
    'صوت السلسلة في التشغيل البارد',
    'GENERIC—VERIFY: brief rattle until oil pressure builds points ' +
    'towards tensioner drain-down / chain stretch; constant rattle, ' +
    'rattle under load, or rattle with correlation codes is more ' +
    'serious — a jumped chain on an interference engine bends ' +
    'valves. Do not keep driving a rattling chain hoping it ' +
    'settles; measure cam timing per manual.'),
  part('timing-vvt', 'VVT / VANOS-type variable valve timing concept',
    'توقيت الصمامات المتغير كيخدم بالزيت',
    'GENERIC—VERIFY: cam phasers (VVT, VANOS-type and similar) ' +
    'advance/retard cam timing using engine oil pressure controlled ' +
    'by a solenoid. Low/dirty/wrong oil, blocked screens, a stuck ' +
    'solenoid or a worn phaser gives rattle, rough idle, low power ' +
    'and cam-position codes. Diagnose with live data (desired vs ' +
    'actual cam angle) and oil condition before replacing parts; ' +
    'exact tests/values from the manual.'),
  part('timing-jumped', 'Jumped timing symptoms — all cylinders affected',
    'إلا تزحزح التوقيت المحرك كامل كيتأثر',
    'GENERIC—VERIFY: one tooth out can give hard starting, low ' +
    'power, rough idle, low compression on all cylinders, backfire ' +
    'or intake/exhaust popping and cam/crank correlation codes. ' +
    'Prove timing mechanically with marks/locking tools per manual ' +
    '— a code alone does not prove the chain/belt has jumped ' +
    '(sensor, wiring and phaser faults mimic it).'),
  part('timing-belt-condition', 'Belt condition — cracks, oil, noise, tension',
    'حالة الحزام: تشققات وزيت وصوت',
    'GENERIC—VERIFY: cracked/glazed teeth, fraying, oil or coolant ' +
    'contamination, whine from over-tension or flap from under-' +
    'tension all mean renew the kit and fix the leak/cause. A belt ' +
    'that looks fine can still be past its age limit — history and ' +
    'schedule beat appearance.')
];

/* ---------------- turbo ---------------- */

var TURBO = [
  part('turbo-shaft-play', 'Shaft play check — radial and axial feel',
    'فحص لعب محور التوربو باليد',
    'GENERIC—VERIFY: engine off and cold, intake pipe removed: the ' +
    'compressor wheel should spin freely with no scraping; a small ' +
    'amount of radial (side) movement is normal on journal-bearing ' +
    'turbos because it floats on oil, while clear axial (in-out) ' +
    'movement, wheel-to-housing contact marks or stiff/noisy ' +
    'spinning are fault signs. Exact play limits only from the ' +
    'turbo maker/manual — feel alone does not pass/fail a turbo.'),
  part('turbo-oil-feed', 'Oil feed and return — the turbo lives on oil',
    'زيت التوربو خاصو يوصل ويرجع بحرية',
    'GENERIC—VERIFY: restricted oil feed (sludge, kinked/blocked ' +
    'pipe, wrong oil, long intervals) starves the bearings; a ' +
    'blocked/kinked return or high crankcase pressure pushes oil ' +
    'past the seals into intake/exhaust. When a turbo fails, find ' +
    'and fix the oil cause or the new turbo dies the same way. ' +
    'Exact oil spec/priming procedure from the manual.'),
  part('turbo-boost-leak', 'Boost leak — smoke test the intake tract',
    'تسرب الضغط كيتبين باختبار الدخان',
    'GENERIC—VERIFY: split hoses, loose clamps, cracked intercooler ' +
    'end tanks and leaking seals lose boost and can give black ' +
    'smoke (diesel), low power, whistle/hiss under load and ' +
    'underboost codes. A low-pressure smoke test of the intake ' +
    'tract finds leaks without guessing; pressure limits and ' +
    'procedure per tester/manual — do not over-pressurise.'),
  part('turbo-actuator', 'Wastegate / VGT actuator — movement and control',
    'صمام التحكم في ضغط التوربو',
    'GENERIC—VERIFY: wastegate (petrol/many diesel) or variable-' +
    'geometry vanes (VGT/VNT diesel) control boost. Stuck vanes ' +
    '(carbon), seized linkage, split vacuum hose, faulty solenoid ' +
    'or position sensor give overboost, underboost or limp mode. ' +
    'Check free movement and commanded vs actual boost on live ' +
    'data; exact actuator tests/calibration from the manual — ' +
    'never adjust rod length by guess.'),
  part('turbo-intercooler', 'Intercooler — leaks, blockage, oil pooling',
    'مبرد الهواء: تسرب ولا انسداد ولا زيت',
    'GENERIC—VERIFY: the intercooler cools compressed air; leaks ' +
    'lose boost, external blockage (dirt/leaves) raises intake ' +
    'temperature and loses power, and a lot of pooled oil inside ' +
    'points to turbo seal / crankcase ventilation problems. A thin ' +
    'oil film in pipes is common (see next entry).'),
  part('turbo-oil-intake', 'Oil in intake — normal film vs real fault',
    'زيت في مدخل الهواء: عادي ولا عطل',
    'GENERIC—VERIFY: a light oil film in intake pipes is normal on ' +
    'many engines (crankcase ventilation vapour). Pooled oil, oil ' +
    'consumption, blue smoke, oil at the compressor inlet with ' +
    'shaft play, or oil pushed out of hose joints is a fault: ' +
    'check crankcase ventilation/PCV, oil return, crankcase ' +
    'pressure and turbo seals before condemning the turbo alone.'),
  part('turbo-boost-spec', 'Boost target — live data and manual only',
    'ضغط التوربو الصحيح غير من الدليل والبيانات',
    'GENERIC—VERIFY: there is no universal boost number — target ' +
    'boost depends on engine, load, rpm, altitude and temperature, ' +
    'and the ECU controls it. Compare desired vs actual boost on ' +
    'live data and use the converter below only for units ' +
    '(bar/psi/kPa). Gauge vs absolute pressure matters: many ' +
    'sensors read absolute (atmospheric included).'),
  part('turbo-whistle', 'Turbo noises — whistle, siren, grinding',
    'أصوات التوربو: صفير ولا طحن',
    'GENERIC—VERIFY: a soft whistle under load can be normal; a ' +
    'loud siren, dentist-drill or grinding noise, or noise that ' +
    'changed suddenly, points to wheel damage, bearing wear or a ' +
    'boost leak. Inspect the compressor wheel for foreign-object ' +
    'damage and check the air filter/intake for the source.')
];

/* ---------------- cooling ---------------- */

var COOLING = [
  part('cool-cap', 'Pressure cap — it raises the boiling point',
    'غطاء الضغط كيرفع درجة الغليان',
    'GENERIC—VERIFY: the cap holds the system at its rated pressure ' +
    'so coolant boils later; a weak cap gives coolant loss, boiling ' +
    'and overheating with no visible leak. Test/replace with the ' +
    'exact rating from the manual/cap marking — never fit a higher-' +
    'pressure cap to hide a fault, and never open a hot cap.'),
  part('cool-thermostat', 'Thermostat — stuck open vs stuck closed',
    'الترموستات: عالق مفتوح ولا مسدود',
    'GENERIC—VERIFY: stuck closed (or opening late) overheats, ' +
    'often with a cold radiator hose; stuck open over-cools, slow ' +
    'warm-up, poor heater and higher consumption/emissions. Opening ' +
    'temperature and test procedure only from the manual for the ' +
    'exact engine; many modern thermostats are ECU-controlled.'),
  part('cool-waterpump', 'Water pump — leak, bearing, impeller',
    'مضخة الماء: تسرب ولا لعب ولا ريش مكسرة',
    'GENERIC—VERIFY: weep-hole coolant traces, bearing play/noise ' +
    'and eroded/slipping impellers (no circulation despite a turning ' +
    'pulley) are the classic faults. No flow = overheating with a ' +
    'cold radiator. If belt-driven, renew with the timing kit ' +
    '(see timing section).'),
  part('cool-fan', 'Radiator fan stages — low/high speed and control',
    'مروحة الرادياتور بسرعاتها المختلفة',
    'GENERIC—VERIFY: electric fans run in stages/speeds controlled ' +
    'by coolant temperature, air-conditioning pressure and ECU ' +
    'strategy; a dead low speed, resistor/module fault or wrong ' +
    'temperature signal overheats in traffic but may be fine at ' +
    'speed. Fans can start with ignition on and after switch-off — ' +
    'hands clear. Exact switching temperatures from the manual.'),
  part('cool-combustion-leak', 'Head-gasket combustion leak tester concept',
    'اختبار غازات الاحتراق في سائل التبريد',
    'GENERIC—VERIFY: a chemical (block) tester draws air from above ' +
    'the coolant through a fluid that changes colour if combustion ' +
    'gas (CO2) is present — evidence of head-gasket/crack sealing ' +
    'failure into the cooling system. Follow the tester instructions, ' +
    'test on a warm engine with the system handled safely, and ' +
    'confirm before stripping: a negative test does not fully ' +
    'exclude a gasket fault that only leaks under load.'),
  part('cool-overheat-checklist', 'Overheating checklist — level, flow, fan, gas',
    'قائمة فحص السخونية الزائدة',
    'GENERIC—VERIFY: stop safely and do not open a hot system. ' +
    'Then check cold: coolant level and leaks (pressure test), cap ' +
    'rating/seal, thermostat opening, radiator flow/blockage inside ' +
    'and out, fan operation/stages, water-pump circulation, air ' +
    'locks after work, combustion-gas test, and whether overheating ' +
    'is in traffic (fan/airflow) or under load at speed (flow/' +
    'radiator/head gasket). Temperature gauge/sensor lies are ' +
    'possible — verify with live data/infrared as appropriate.'),
  part('cool-coolant-type', 'Coolant type and mixture — manual only',
    'نوع سائل التبريد غير من الدليل',
    'GENERIC—VERIFY: coolant specification, colour/chemistry and ' +
    'mix ratio only from the manual for the exact car; mixing ' +
    'incompatible types can gel and block the system. Plain water ' +
    'is an emergency get-home measure, not a fill — no corrosion ' +
    'or frost protection.'),
  part('cool-airlock', 'Air locks after cooling work',
    'الهواء المحبوس بعد خدمة التبريد',
    'GENERIC—VERIFY: trapped air gives overheating, cold heater and ' +
    'a level that drops after the first drives. Bleed exactly per ' +
    'manual (bleed screws, vacuum filling or scan-tool procedure on ' +
    'many modern cars) and re-check level cold after a full heat ' +
    'cycle.')
];

/* ---------------- oil pressure ---------------- */

var OIL = [
  part('oil-warning-stop', 'Oil pressure warning light = stop the engine',
    'ضوء ضغط الزيت يعني وقف المحرك',
    'GENERIC—VERIFY: the red oil light is pressure, not level. If ' +
    'it comes on while driving: stop safely, switch off, then check ' +
    'level and leaks. Driving on with no pressure destroys bearings ' +
    'in a very short time. A flicker at hot idle is also a real ' +
    'warning until proven otherwise.'),
  part('oil-gauge-test', 'Mechanical gauge test — prove real pressure',
    'قياس ضغط الزيت بعداد ميكانيكي',
    'GENERIC—VERIFY: screw a calibrated mechanical gauge into the ' +
    'oil-pressure switch port (adapter/thread per manual) and read ' +
    'hot idle and raised-rpm pressure against the manual spec for ' +
    'the exact engine code, at the specified oil temperature/grade. ' +
    'This separates a faulty switch/wiring from real low pressure. ' +
    'There is no safe universal bar figure.'),
  part('oil-pickup', 'Pickup strainer — sludge blocks the sump pickup',
    'مصفاة سحب الزيت كتسد بالوسخ',
    'GENERIC—VERIFY: sludge, sealant excess, carbon or debris on ' +
    'the sump pickup strainer starves the pump — pressure may be ' +
    'fine cold and collapse hot/at rpm, or the light flickers after ' +
    'a service disturbs deposits. Long oil intervals and wrong oil ' +
    'are usual causes; inspect the sump/pickup rather than only ' +
    'changing the switch.'),
  part('oil-bearing-wear', 'Bearing wear — pressure falls when hot',
    'تآكل المحامل كينقص الضغط والمحرك سخون',
    'GENERIC—VERIFY: worn main/big-end bearings leak pressure ' +
    'internally, worst at hot idle with thin oil, often with a deep ' +
    'knock under load. Prove with a mechanical gauge, inspect oil ' +
    'and filter for metal, and measure clearances per manual if ' +
    'stripping — thicker oil hiding the light is not a repair.'),
  part('oil-level-grade', 'Oil level, grade and dilution',
    'مستوى الزيت ونوعه وتخفيفه بالوقود',
    'GENERIC—VERIFY: low level, wrong viscosity, fuel dilution ' +
    '(short trips, DPF regeneration faults, leaking injectors) and ' +
    'overdue oil all lower real pressure and protection. Exact ' +
    'grade/spec and level-check procedure (temperature, wait time, ' +
    'dipstick vs electronic) from the manual. Rising level with ' +
    'fuel smell is a fault, not a bonus.'),
  part('oil-switch', 'Pressure switch and wiring faults',
    'حساس ضغط الزيت والأسلاك',
    'GENERIC—VERIFY: a leaking/faulty switch or chafed wiring can ' +
    'light the lamp with healthy pressure — but that is only proven ' +
    'by a mechanical gauge reading in spec, never assumed. Oil in ' +
    'the switch connector is a classic clue. Switch pressure rating ' +
    'only from the manual/parts data for the exact engine.'),
  part('oil-pump', 'Oil pump and relief valve',
    'مضخة الزيت وصمام تخفيف الضغط',
    'GENERIC—VERIFY: worn pump, stuck-open relief valve (low ' +
    'pressure) or stuck-closed relief (excess pressure, filter/seal ' +
    'problems) are possible but less common than pickup/bearing/' +
    'oil-condition causes. Diagnose by gauge first; pump clearances ' +
    'and relief spec only from the manual.')
];

/* ---------------- mechanical fault checklist ---------------- */

var FAULTS = [
  part('fault-misfire-mechanical', 'Misfire — mechanical causes',
    'تقطيع المحرك لأسباب ميكانيكية',
    'GENERIC—VERIFY: after ignition/fuel basics, mechanical misfire ' +
    'causes include low compression (valve, rings, gasket), tight/' +
    'burnt valve clearance, broken valve spring, worn cam lobe, ' +
    'jumped timing and a leaking intake gasket on one cylinder. ' +
    'Swap-test ignition/fuel parts between cylinders first; if the ' +
    'misfire stays on the cylinder, compression + leakdown decide.'),
  part('fault-low-power', 'Low power — air, fuel, exhaust, timing, compression',
    'ضعف القوة: هواء ولا وقود ولا توقيت',
    'GENERIC—VERIFY: work in order — fault codes/live data (desired ' +
    'vs actual boost, fuel pressure, cam timing), air filter and ' +
    'boost leaks, exhaust/DPF/catalyst blockage (back-pressure), ' +
    'fuel supply, valve timing, then compression/leakdown. A ' +
    'mechanical engine with correct compression can still be ' +
    'strangled by a blocked exhaust or boost leak.'),
  part('fault-smoke-blue', 'Blue smoke — oil burning',
    'الدخان الأزرق يعني حرق الزيت',
    'GENERIC—VERIFY: blue/blue-grey smoke is oil: valve stem seals ' +
    '(puff after idle/overrun), rings/bore (under load, with ' +
    'blow-by), turbo seals, or crankcase ventilation pushing oil ' +
    'into the intake. Timing of the smoke plus oil consumption ' +
    'rate, plug condition and compression/leakdown separate them.'),
  part('fault-smoke-black', 'Black smoke — too much fuel / too little air',
    'الدخان الأسود يعني وقود زايد ولا هواء ناقص',
    'GENERIC—VERIFY: black smoke is rich running / incomplete ' +
    'combustion: boost leak, blocked air filter, faulty injector, ' +
    'wrong air-mass reading, EGR or fuel-pressure faults (diesel ' +
    'especially). On a DPF diesel, visible black smoke also means ' +
    'the filter is missing, cracked or bypassed — fix the cause, ' +
    'not only the smoke.'),
  part('fault-smoke-white', 'White smoke — coolant or unburnt fuel',
    'الدخان الأبيض: ماء التبريد ولا وقود ما تحرقش',
    'GENERIC—VERIFY: dense white smoke that smells sweet and ' +
    'persists when warm points to coolant entering a cylinder ' +
    '(head gasket/crack) with coolant loss. White/grey smoke on a ' +
    'cold diesel with rough running can be unburnt fuel (glow ' +
    'plugs, injector, low compression). Normal condensation vapour ' +
    'on a cold morning clears as the exhaust warms.'),
  part('fault-knocking', 'Knocking / pinking — detonation vs mechanical knock',
    'الطقطقة: احتراق خاطئ ولا لعب ميكانيكي',
    'GENERIC—VERIFY: pinking/detonation is a light metallic rattle ' +
    'under load (fuel quality, carbon, overheating, timing/knock-' +
    'sensor faults) and the ECU usually retards timing for it. A ' +
    'deep heavy knock that follows rpm/load is mechanical (big-end ' +
    'bearing, piston slap when cold, dual-mass flywheel at idle). ' +
    'Do not keep loading an engine that knocks until the type is ' +
    'identified.'),
  part('fault-oil-consumption', 'Oil consumption — measure, then localise',
    'استهلاك الزيت: قيس أولا ثم قلب على السبب',
    'GENERIC—VERIFY: measure consumption over a known distance with ' +
    'correct level procedure; maker limits vary widely and only the ' +
    'manual figure counts. Then separate external leaks, valve stem ' +
    'seals, rings/bore, turbo seals and crankcase ventilation ' +
    '(smoke timing, plugs, intake oil, blow-by, leakdown).'),
  part('fault-coolant-loss', 'Coolant loss with no visible leak',
    'نقص سائل التبريد بلا تسرب باين',
    'GENERIC—VERIFY: pressure-test cold and hot, check cap seal/' +
    'rating, heater matrix (wet carpet, sweet smell), water-pump ' +
    'weep hole, EGR cooler and oil-cooler paths where fitted, then ' +
    'combustion-gas test and leakdown bubbles for head-gasket/' +
    'crack. Coolant in oil (emulsion) or oil in coolant points to ' +
    'gasket/cooler — exact layout from the manual.'),
  part('fault-blowby', 'Blow-by and crankcase pressure',
    'ضغط علبة المحرك والغازات المتسربة',
    'GENERIC—VERIFY: strong pulsing vapour/pressure at the oil ' +
    'filler, oil pushed from seals/dipstick and a breather full of ' +
    'oil point to ring/bore sealing loss or blocked crankcase ' +
    'ventilation. Compare with compression wet test and leakdown ' +
    'crankcase listening before condemning rings alone.'),
  part('fault-no-start-mechanical', 'Cranks but will not start — mechanical side',
    'المحرك كيدور وما كيبداش لأسباب ميكانيكية',
    'GENERIC—VERIFY: uneven/fast cranking rhythm suggests lost ' +
    'compression on one or more cylinders; slow cranking suggests ' +
    'battery/starter/mechanical drag. Check timing marks, ' +
    'compression balance and, on diesel, cranking speed and glow/' +
    'fuel basics per manual before replacing sensors. A snapped ' +
    'belt must be ruled out before repeated cranking.')
];

/* ---------------- checklist ---------------- */

var CHECKS = [
  part('check-history', 'Service history, belt/chain age and oil condition checked',
    'تاريخ الصيانة وعمر الحزام وحالة الزيت متشافين',
    'GENERIC—VERIFY: intervals and oil spec only from the manual/' +
    'service schedule for the exact engine code.'),
  part('check-codes-live', 'Fault codes and live data read (boost, cam timing, temps)',
    'الأخطاء والبيانات الحية مقروءة',
    'GENERIC—VERIFY: desired vs actual values judged against manual ' +
    'data for the exact engine code.'),
  part('check-compression', 'Compression recorded for every cylinder (dry, then wet if low)',
    'الضغط مسجل لكل أسطوانة',
    'GENERIC—VERIFY: spec and procedure only from the official ' +
    'manual for the exact engine code.'),
  part('check-leakdown', 'Leakdown done on low cylinders, listening points noted',
    'اختبار التسرب مديور ونقاط الاستماع مسجلة',
    'GENERIC—VERIFY: generic bands only; manual spec wins where it ' +
    'exists.'),
  part('check-timing', 'Timing marks / locking tools verified per manual',
    'علامات التوقيت متأكدة من الدليل',
    'GENERIC—VERIFY: marks, tools, torque and angle only from the ' +
    'manual for the exact engine code.'),
  part('check-turbo', 'Turbo shaft, oil feed/return and boost tract inspected',
    'التوربو والزيت ومسار الضغط متشافين',
    'GENERIC—VERIFY: play limits and boost target only from maker/' +
    'manual data.'),
  part('check-cooling', 'Cooling pressure test, cap, thermostat, pump and fan checked',
    'نظام التبريد متشاف كامل',
    'GENERIC—VERIFY: cap rating and switching temperatures only ' +
    'from the manual.'),
  part('check-oil-pressure', 'Oil pressure proven with mechanical gauge if light on',
    'ضغط الزيت متأكد بعداد ميكانيكي',
    'GENERIC—VERIFY: hot idle / raised-rpm spec only from the manual ' +
    'for the exact engine code.'),
  part('check-smoke-fluids', 'Smoke colour, oil/coolant consumption measured',
    'لون الدخان واستهلاك الزيت والماء مقاسين',
    'GENERIC—VERIFY: consumption limits only from the manual.'),
  part('check-road-test', 'Road test: power, noises, temperature, warning lights',
    'تجربة في الطريق: قوة وصوت وحرارة وأضواء',
    'GENERIC—VERIFY: do not road-test with oil-pressure warning, ' +
    'overheating or a rattling timing chain.')
];

/* ---------------- safety ---------------- */

var SAFETY = [
  part('safety-manual-specs', 'Specs only from the official manual for the exact engine code',
    'القيم الصحيحة غير من الدليل الرسمي للمحرك',
    'GENERIC—VERIFY: compression specs, timing marks, torque/angle, ' +
    'clearances, intervals, boost and oil-pressure targets only ' +
    'from the official manual for the exact engine code — this ' +
    'guide is GENERIC — NOT OEM.'),
  part('safety-hot-coolant', 'Hot coolant is under pressure — never open hot',
    'سائل التبريد السخون تحت الضغط ما تحلوش',
    'GENERIC—VERIFY: opening a hot cap/system can erupt scalding ' +
    'coolant. Let it cool, release pressure slowly exactly as the ' +
    'manual says, and keep face/hands away.'),
  part('safety-rotating', 'Rotating parts — belts, pulleys, fans',
    'الأجزاء الدوارة: أحزمة وبكرات ومراوح',
    'GENERIC—VERIFY: hands, hair, clothing, leads and tools clear ' +
    'of belts/pulleys; electric fans can start with ignition on or ' +
    'after switch-off. Never reach into a running engine bay.'),
  part('safety-interference', 'Timing mistakes destroy interference engines',
    'غلطة التوقيت كتدمر المحرك',
    'GENERIC—VERIFY: wrong timing, a jumped belt/chain or cranking ' +
    'with a failed belt can bend valves and damage pistons/head on ' +
    'an interference engine. Lock and mark per manual, turn by hand ' +
    'first, and re-check before starting.'),
  part('safety-hybrid-hv', 'Hybrid / EV note — engine may start itself, HV danger',
    'الهجين يقدر يبدا بوحدو وكاين خطر الكهرباء العالية',
    'GENERIC—VERIFY: a hybrid engine can start without warning in ' +
    'ready mode, and high-voltage systems are lethal. Follow the ' +
    'manual isolation/ready-state procedure and only work on HV ' +
    'with proper training, tools and PPE — otherwise do not touch.'),
  part('safety-oil-light', 'Oil pressure light on = stop, do not drive on',
    'ضوء الزيت شاعل يعني وقف ما تكملش',
    'GENERIC—VERIFY: stop safely and switch off; prove pressure ' +
    'with a mechanical gauge against the manual spec before ' +
    'running the engine again.'),
  part('safety-fuel-sparks', 'Fuel vapour and sparks — disable correctly',
    'بخار الوقود والشرارة خطر',
    'GENERIC—VERIFY: disable fuel/ignition by the manual method ' +
    'before compression cranking; no sparks, smoking or open flame ' +
    'near open plug holes or fuel lines.')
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

function inRange(n, lo, hi) { return n != null && n >= lo && n <= hi; }

/* displacementCc(boreMm, strokeMm, cylinders)
   Swept volume: pi/4 * bore^2 * stroke * cylinders, mm3 -> cc.
   Null for junk/implausible input, never throws. */
function displacementCc(boreMm, strokeMm, cylinders) {
  var b = parseNum(boreMm), s = parseNum(strokeMm), c = parseNum(cylinders);
  if (!inRange(b, 30, 200) || !inRange(s, 30, 250)) return null;
  if (c == null || Math.floor(c) !== c || c < 1 || c > 16) return null;
  return round1(Math.PI / 4 * b * b * s * c / 1000);
}

/* sweptPerCylinderCc(boreMm, strokeMm) — one cylinder, for CR math. */
function sweptPerCylinderCc(boreMm, strokeMm) {
  return displacementCc(boreMm, strokeMm, 1);
}

/* compressionRatio(sweptCc, clearanceCc)
   (swept + clearance) / clearance, per cylinder. Null for junk. */
function compressionRatio(sweptCc, clearanceCc) {
  var sw = parseNum(sweptCc), cl = parseNum(clearanceCc);
  if (!inRange(sw, 10, 3000) || !inRange(cl, 2, 1000)) return null;
  var r = (sw + cl) / cl;
  if (!isFinite(r) || r <= 1 || r > 35) return null;
  return round2(r);
}

/* clearanceCc(sweptCc, ratio) — inverse: swept / (ratio - 1). */
function clearanceCc(sweptCc, ratio) {
  var sw = parseNum(sweptCc), r = parseNum(ratio);
  if (!inRange(sw, 10, 3000) || r == null || r <= 1 || r > 35) return null;
  return round1(sw / (r - 1));
}

/* meanPistonSpeedMs(strokeMm, rpm) — 2 * stroke * rpm / 60, m/s. */
function meanPistonSpeedMs(strokeMm, rpm) {
  var s = parseNum(strokeMm), r = parseNum(rpm);
  if (!inRange(s, 30, 250) || !inRange(r, 0, 20000)) return null;
  return round2(2 * (s / 1000) * r / 60);
}

/* boostConvert(value, fromUnit, toUnit) — units bar | psi | kPa.
   1 bar = 100 kPa = 14.5038 psi (exact conversion constants).
   Unit conversion only: boost target itself is manual/live-data.
   Null for junk/unknown unit, never throws. */
var BOOST_TO_BAR = { bar: 1, psi: 1 / 14.503773773, kpa: 0.01 };

function cleanBoostUnit(u) {
  if (typeof u !== 'string') return null;
  var s = u.trim().toLowerCase();
  return BOOST_TO_BAR[s] != null ? s : null;
}

function boostConvert(value, fromUnit, toUnit) {
  var v = parseNum(value);
  var f = cleanBoostUnit(fromUnit), t = cleanBoostUnit(toUnit);
  if (v == null || !f || !t) return null;
  var bar = v * BOOST_TO_BAR[f];
  if (!isFinite(bar) || Math.abs(bar) > 20) return null;
  return round3(bar / BOOST_TO_BAR[t]);
}

/* boostConvertAll(value, unit) -> {bar, psi, kPa} or null. */
function boostConvertAll(value, unit) {
  var bar = boostConvert(value, unit, 'bar');
  if (bar == null) return null;
  return {
    bar: bar,
    psi: boostConvert(value, unit, 'psi'),
    kPa: boostConvert(value, unit, 'kpa')
  };
}

/* leakdownVerdict(pct) — GENERIC bands only (see leak-bands).
   Invalid input -> {code:'unknown'}, never throws. */
function leakdownVerdict(pct) {
  var n = parseNum(pct);
  if (n == null || n < 0 || n > 100) {
    return { code: 'unknown', pct: null,
      label: '— enter leakdown % (GENERIC—VERIFY bands only)' };
  }
  if (n <= 10) return { code: 'good', pct: round1(n),
    label: 'Up to about 10% — well-sealing cylinder, generic band ' +
      '(GENERIC—VERIFY; tester/manual wins)' };
  if (n <= 20) return { code: 'worn', pct: round1(n),
    label: 'About 10–20% — worn but often serviceable, generic ' +
      'band (GENERIC—VERIFY; compare cylinders, listen for source)' };
  if (n <= 30) return { code: 'poor', pct: round1(n),
    label: 'About 20–30% — poor sealing, generic band ' +
      '(GENERIC—VERIFY; localise the leak before stripping)' };
  return { code: 'bad', pct: round1(n),
    label: 'Over about 30% — serious leak, generic band ' +
      '(GENERIC—VERIFY; localise intake/exhaust/crankcase/coolant)' };
}

/* parseCompressionValues(text) -> array of bar numbers or null.
   Accepts "12.5, 12, 11.8 12.2" (comma decimal needs ; or space
   separation, e.g. "12,5; 12,0"). 2..16 values, each 0< v <=60. */
function parseCompressionValues(text) {
  if (Array.isArray(text)) {
    var arr = text.map(parseNum);
    return validCompressionValues(arr) ? arr : null;
  }
  if (typeof text !== 'string') return null;
  var s = text.trim();
  if (!s || s.length > 200) return null;
  /* Decimal comma only with ; or space separation ("12,5; 12,0" /
     "12,5 12,0"); comma separation means decimal point ("12.5, 12"). */
  var parts = /;/.test(s) ? s.split(';')
    : /\s/.test(s) && /\d,\d/.test(s) && !/,\s/.test(s)
      ? s.split(/\s+/)
      : /,/.test(s) ? s.split(',') : s.split(/\s+/);
  var vals = parts.map(function (p) { return parseNum(p.trim()); });
  return validCompressionValues(vals) ? vals : null;
}

function validCompressionValues(vals) {
  if (!Array.isArray(vals) || vals.length < 2 || vals.length > 16) return false;
  return vals.every(function (v) { return v != null && v > 0 && v <= 60; });
}

/* compressionSpreadPct(values) -> {spreadPct, max, min, mean, count,
   verdict, note} or null. Spread = (max-min)/max*100. GENERIC
   balance banding only (see comp-balance); manual limit wins. */
function compressionSpreadPct(values) {
  var vals = parseCompressionValues(values);
  if (!vals) return null;
  var max = Math.max.apply(null, vals);
  var min = Math.min.apply(null, vals);
  var mean = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
  var spread = round1((max - min) / max * 100);
  var verdict = spread <= 10 ? 'balanced'
    : spread <= 20 ? 'uneven' : 'serious-imbalance';
  var note = 'GENERIC—VERIFY: spread ' + spread + '% of the highest ' +
    'cylinder. Generic orientation: within about 10% balanced, ' +
    'over that investigate, very large spread is a real sealing ' +
    'fault. Manual limit for the exact engine code wins; identical ' +
    'cranking conditions matter.';
  return {
    spreadPct: spread, max: round2(max), min: round2(min),
    mean: round2(mean), count: vals.length,
    verdict: verdict, note: note
  };
}

/* ---------------- state (local only) ---------------- */

var CHECK_BY_ID = {};
CHECKS.forEach(function (c) { CHECK_BY_ID[c.id] = c; });

function emptyState() {
  return {
    version: 1, boreMm: null, strokeMm: null, cylinders: null,
    clearanceCc: null, rpm: null, boostValue: null, boostUnit: 'bar',
    leakdownPct: null, compressionText: '', checks: {}, notes: ''
  };
}

function cleanRange(v, lo, hi) {
  var n = parseNum(v);
  if (n == null || n < lo || n > hi) return null;
  return round2(n);
}

function cleanCylinders(v) {
  var n = parseNum(v);
  if (n == null || Math.floor(n) !== n || n < 1 || n > 16) return null;
  return n;
}

function cleanCompressionText(v) {
  var vals = parseCompressionValues(v);
  return vals ? vals.join(', ') : '';
}

function sanitizeState(raw) {
  var out = emptyState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  out.boreMm = cleanRange(raw.boreMm, 30, 200);
  out.strokeMm = cleanRange(raw.strokeMm, 30, 250);
  out.cylinders = cleanCylinders(raw.cylinders);
  out.clearanceCc = cleanRange(raw.clearanceCc, 2, 1000);
  out.rpm = cleanRange(raw.rpm, 0, 20000);
  out.boostValue = cleanRange(raw.boostValue, -300, 300);
  out.boostUnit = cleanBoostUnit(raw.boostUnit) || 'bar';
  if (out.boostValue != null &&
      boostConvert(out.boostValue, out.boostUnit, 'bar') == null) {
    out.boostValue = null;
  }
  out.leakdownPct = cleanRange(raw.leakdownPct, 0, 100);
  out.compressionText = cleanCompressionText(raw.compressionText);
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
  var disp = displacementCc(s.boreMm, s.strokeMm, s.cylinders);
  var swept = sweptPerCylinderCc(s.boreMm, s.strokeMm);
  var cr = (swept != null && s.clearanceCc != null)
    ? compressionRatio(swept, s.clearanceCc) : null;
  var mps = meanPistonSpeedMs(s.strokeMm, s.rpm);
  var boost = s.boostValue == null ? null
    : boostConvertAll(s.boostValue, s.boostUnit);
  var leak = leakdownVerdict(s.leakdownPct);
  var spread = s.compressionText
    ? compressionSpreadPct(s.compressionText) : null;
  var lines = [];
  lines.push('MecanoData — Engine mechanical (GENERIC—VERIFY — NOT OEM)');
  lines.push('Compression specs, timing marks, torque, clearances, ' +
    'intervals, boost and oil-pressure targets only from the ' +
    'official manual for the exact engine code.');
  lines.push('');
  lines.push('Bore x stroke x cylinders: ' +
    (s.boreMm == null ? '—' : s.boreMm + ' mm') + ' x ' +
    (s.strokeMm == null ? '—' : s.strokeMm + ' mm') + ' x ' +
    (s.cylinders == null ? '—' : s.cylinders));
  lines.push('Displacement: ' + (disp == null ? '—'
    : disp + ' cc (' + round2(disp / 1000) + ' L), swept per ' +
      'cylinder ' + swept + ' cc'));
  lines.push('Compression ratio (geometric, from entered clearance ' +
    (s.clearanceCc == null ? '—' : s.clearanceCc + ' cc') + '): ' +
    (cr == null ? '—' : cr + ' : 1'));
  lines.push('Mean piston speed: ' + (mps == null ? '—'
    : mps + ' m/s at ' + s.rpm + ' rpm'));
  lines.push('Boost conversion (units only, target from manual/' +
    'live data): ' + (boost == null ? '—'
      : boost.bar + ' bar = ' + boost.psi + ' psi = ' + boost.kPa + ' kPa'));
  lines.push('Leakdown: ' + (s.leakdownPct == null ? '—'
    : s.leakdownPct + '%') + ' — ' + leak.label);
  lines.push('Compression values (bar): ' + (s.compressionText || '—'));
  lines.push('Compression spread: ' + (spread == null ? '—'
    : spread.spreadPct + '% (' + spread.verdict + ', max ' +
      spread.max + ', min ' + spread.min + ', mean ' + spread.mean +
      ' bar). ' + spread.note));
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
  function push(kind, it) {
    out.push({ id: it.id, kind: kind, en: it.en, darija: it.darija,
      text: it.en + ' ' + it.note });
  }
  COMPRESSION.forEach(function (it) { push('compression', it); });
  LEAKDOWN.forEach(function (it) { push('leakdown', it); });
  TIMING.forEach(function (it) { push('timing', it); });
  TURBO.forEach(function (it) { push('turbo', it); });
  COOLING.forEach(function (it) { push('cooling', it); });
  OIL.forEach(function (it) { push('oil', it); });
  FAULTS.forEach(function (it) { push('fault', it); });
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
    var raw = lsRaw(ENGINE_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(ENGINE_KEY, JSON.stringify(sanitizeState(state)));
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
  return '<div class="card" data-engine20-item="' + esc(it.id) + '">' +
    '<p><strong>' + esc(it.en) + '</strong></p>' + darijaHtml(it.darija) +
    bodyHtml + '</div>';
}

function sectionHtml(items) {
  return items.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');
}

/* renderEngine20(root) — parent integrates the tab; defensive, local only. */
function renderEngine20(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var checkHtml = CHECKS.map(function (it) {
    return '<div class="card" data-engine20-item="' + esc(it.id) + '">' +
      '<label><input type="checkbox" data-engine20-check="' + esc(it.id) +
      '"' + (state.checks[it.id] ? ' checked' : '') + '> <strong>' +
      esc(it.en) + '</strong></label>' + darijaHtml(it.darija) +
      '<p class="muted">' + esc(it.note) + '</p></div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (it) {
    return '<div class="card" data-engine20-item="' + esc(it.id) + '">' +
      '<p>⚠️ <strong>' + esc(it.en) + '</strong></p>' +
      darijaHtml(it.darija) +
      '<p class="muted">' + esc(it.note) + '</p></div>';
  }).join('');

  function numInput(field, label, value, ph) {
    return '<label>' + label +
      '<input type="number" inputmode="decimal" step="any" ' +
      'data-engine20-field="' + field + '" value="' +
      esc(value == null ? '' : value) + '" placeholder="' + ph +
      '"></label>';
  }

  el.innerHTML =
    '<div class="card"><h3>⚙️ Engine mechanical</h3>' +
    '<p><span class="badge warnb">GENERIC—VERIFY — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Generic engine guide only — not OEM data. ' +
    '<strong>Compression specs, timing marks, torque, clearances, ' +
    'intervals, boost and oil-pressure targets only from the ' +
    'official manual for the exact engine code.</strong> ' +
    'Saved on this device only.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-engine20-search placeholder="e.g. leakdown, turbo, جوان">' +
    '</label>' +
    '<p class="muted" data-engine20-msg role="status" ' +
    'aria-live="polite"></p></div>' +

    '<div class="card"><h3>🧮 Calculators</h3>' +
    '<p class="muted">Real math on the numbers you enter — ' +
    'GENERIC—VERIFY: bore/stroke/clearance for the exact engine ' +
    'code come from the manual, and geometric compression ratio ' +
    'is not cranking pressure.</p><div class="row">' +
    numInput('boreMm', 'Bore (mm)', state.boreMm, 'e.g. 86') +
    numInput('strokeMm', 'Stroke (mm)', state.strokeMm, 'e.g. 86') +
    numInput('cylinders', 'Cylinders', state.cylinders, 'e.g. 4') +
    numInput('clearanceCc', 'Clearance volume / cyl (cc)',
      state.clearanceCc, 'e.g. 50') +
    numInput('rpm', 'RPM (piston speed)', state.rpm, 'e.g. 6000') +
    '</div><p data-engine20-disp-result></p>' +
    '<p data-engine20-cr-result></p>' +
    '<p data-engine20-mps-result></p>' +
    '<div class="row">' +
    numInput('boostValue', 'Boost value (units only)',
      state.boostValue, 'e.g. 1.5') +
    '<label>Boost unit<select data-engine20-field="boostUnit">' +
    ['bar', 'psi', 'kpa'].map(function (u) {
      return '<option value="' + u + '"' +
        (state.boostUnit === u ? ' selected' : '') + '>' +
        (u === 'kpa' ? 'kPa' : u) + '</option>';
    }).join('') + '</select></label>' +
    numInput('leakdownPct', 'Leakdown (%)', state.leakdownPct, 'e.g. 15') +
    '</div><p data-engine20-boost-result></p>' +
    '<p data-engine20-leak-result></p>' +
    '<label>Compression per cylinder (bar, comma separated)' +
    '<input type="text" maxlength="200" ' +
    'data-engine20-field="compressionText" value="' +
    esc(state.compressionText) +
    '" placeholder="e.g. 12.5, 12, 11.8, 12.2"></label>' +
    '<p data-engine20-spread-result></p></div>' +

    '<div class="card"><h3>🔩 Compression test</h3>' +
    sectionHtml(COMPRESSION) + '</div>' +
    '<div class="card"><h3>💨 Leakdown test</h3>' +
    sectionHtml(LEAKDOWN) + '</div>' +
    '<div class="card"><h3>⛓️ Timing belt, chain &amp; VVT</h3>' +
    sectionHtml(TIMING) + '</div>' +
    '<div class="card"><h3>🌀 Turbo</h3>' +
    sectionHtml(TURBO) + '</div>' +
    '<div class="card"><h3>🌡️ Cooling</h3>' +
    sectionHtml(COOLING) + '</div>' +
    '<div class="card"><h3>🛢️ Oil pressure</h3>' +
    sectionHtml(OIL) + '</div>' +
    '<div class="card"><h3>🩺 Mechanical fault checklist</h3>' +
    sectionHtml(FAULTS) + '</div>' +
    '<div class="card"><h3>✅ Checklist</h3>' +
    '<p class="muted">Tick what is done; ticks go into the copied ' +
    'summary.</p>' + checkHtml + '</div>' +
    '<div class="card"><h3>⚠️ Safety</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes<input type="text" maxlength="500" ' +
    'data-engine20-field="notes" value="' + esc(state.notes) +
    '" placeholder="e.g. cyl 3 low dry, rises wet"></label>' +
    '<div class="btnrow">' +
    '<button type="button" data-engine20-copy>Copy summary</button>' +
    '<button type="button" data-engine20-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-engine20-preview>' + esc(summaryText(state)) +
    '</pre></details></div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-engine20-msg]'); if (m) m.textContent = t; }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function refreshResults() {
    var disp = displacementCc(state.boreMm, state.strokeMm, state.cylinders);
    var swept = sweptPerCylinderCc(state.boreMm, state.strokeMm);
    var dEl = q('[data-engine20-disp-result]');
    if (dEl) dEl.textContent = disp == null
      ? 'Displacement: — enter bore, stroke and cylinders'
      : 'Displacement: ' + disp + ' cc (' + round2(disp / 1000) +
        ' L), swept per cylinder ' + swept + ' cc.';
    var cr = (swept != null && state.clearanceCc != null)
      ? compressionRatio(swept, state.clearanceCc) : null;
    var cEl = q('[data-engine20-cr-result]');
    if (cEl) cEl.textContent = cr == null
      ? 'Compression ratio: — enter bore, stroke and clearance cc'
      : 'Geometric compression ratio: ' + cr + ' : 1 ' +
        '(not cranking pressure — GENERIC—VERIFY).';
    var mps = meanPistonSpeedMs(state.strokeMm, state.rpm);
    var mEl = q('[data-engine20-mps-result]');
    if (mEl) mEl.textContent = mps == null
      ? 'Mean piston speed: — enter stroke and rpm'
      : 'Mean piston speed: ' + mps + ' m/s at ' + state.rpm + ' rpm.';
    var boost = state.boostValue == null ? null
      : boostConvertAll(state.boostValue, state.boostUnit);
    var bEl = q('[data-engine20-boost-result]');
    if (bEl) bEl.textContent = boost == null
      ? 'Boost: — enter a value (unit conversion only)'
      : 'Boost: ' + boost.bar + ' bar = ' + boost.psi + ' psi = ' +
        boost.kPa + ' kPa (target from manual/live data).';
    var lEl = q('[data-engine20-leak-result]');
    if (lEl) lEl.textContent = 'Leakdown: ' +
      (state.leakdownPct == null ? '—' : state.leakdownPct + '%') +
      ' — ' + leakdownVerdict(state.leakdownPct).label;
    var spread = state.compressionText
      ? compressionSpreadPct(state.compressionText) : null;
    var sEl = q('[data-engine20-spread-result]');
    if (sEl) sEl.textContent = spread == null
      ? 'Compression spread: — enter at least two cylinder values in bar'
      : 'Compression spread: ' + spread.spreadPct + '% (' +
        spread.verdict + ', max ' + spread.max + ', min ' + spread.min +
        ', mean ' + spread.mean + ' bar). ' + spread.note;
    var pre = q('[data-engine20-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  Array.prototype.forEach.call(el.querySelectorAll('[data-engine20-field]'),
    function (input) {
      input.addEventListener('input', function () {
        var field = input.getAttribute('data-engine20-field');
        if (field === 'notes') {
          state.notes = cleanText(input.value, 500);
        } else if (field === 'boostUnit') {
          state.boostUnit = cleanBoostUnit(input.value) || 'bar';
          if (state.boostValue != null &&
              boostConvert(state.boostValue, state.boostUnit, 'bar') == null) {
            state.boostValue = null;
          }
        } else if (field === 'compressionText') {
          /* Keep raw typing usable; only valid lists are persisted
             (sanitizeState re-validates on save). */
          state.compressionText = cleanText(input.value, 200);
        } else if (field === 'cylinders') {
          state.cylinders = cleanCylinders(input.value);
        } else if (field === 'boreMm') {
          state.boreMm = cleanRange(input.value, 30, 200);
        } else if (field === 'strokeMm') {
          state.strokeMm = cleanRange(input.value, 30, 250);
        } else if (field === 'clearanceCc') {
          state.clearanceCc = cleanRange(input.value, 2, 1000);
        } else if (field === 'rpm') {
          state.rpm = cleanRange(input.value, 0, 20000);
        } else if (field === 'boostValue') {
          state.boostValue = cleanRange(input.value, -300, 300);
          if (state.boostValue != null &&
              boostConvert(state.boostValue, state.boostUnit, 'bar') == null) {
            state.boostValue = null;
          }
        } else if (field === 'leakdownPct') {
          state.leakdownPct = cleanRange(input.value, 0, 100);
        }
        persist();
        refreshResults();
      });
    });

  Array.prototype.forEach.call(el.querySelectorAll('[data-engine20-check]'),
    function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-engine20-check');
        if (!CHECK_BY_ID[id]) return;
        if (box.checked) state.checks[id] = true;
        else delete state.checks[id];
        persist();
        refreshResults();
      });
    });

  var search = q('[data-engine20-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(el.querySelectorAll('[data-engine20-item]'),
      function (node) {
        var on = !!hits[node.getAttribute('data-engine20-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80) ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-engine20-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-engine20-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderEngine20(el);
  });
}

var api = {
  renderEngine20: renderEngine20,
  COMPRESSION: COMPRESSION,
  LEAKDOWN: LEAKDOWN,
  TIMING: TIMING,
  TURBO: TURBO,
  COOLING: COOLING,
  OIL: OIL,
  FAULTS: FAULTS,
  CHECKS: CHECKS,
  SAFETY: SAFETY,
  ENGINE_KEY: ENGINE_KEY,
  GENERIC: GENERIC,
  displacementCc: displacementCc,
  sweptPerCylinderCc: sweptPerCylinderCc,
  compressionRatio: compressionRatio,
  clearanceCc: clearanceCc,
  meanPistonSpeedMs: meanPistonSpeedMs,
  boostConvert: boostConvert,
  boostConvertAll: boostConvertAll,
  leakdownVerdict: leakdownVerdict,
  parseCompressionValues: parseCompressionValues,
  compressionSpreadPct: compressionSpreadPct,
  sanitizeState: sanitizeState,
  searchItems: searchItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoEngine20 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
