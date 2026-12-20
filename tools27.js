'use strict';
/* MecanoData tools27 (v27) — LOCAL ONLY, no network, nothing sent.
   🧰 Tools & measurement generic guide (GENERIC — NOT OEM).
   Torque wrenches, multimeters, measurement instruments, engine
   testers, workshop equipment and PPE concepts, plus a 12-item
   fault/mistake checklist. Every value is GENERIC—VERIFY: exact
   torque, pressure, clearance, test limits, tool settings and
   procedures only from the official manual for the exact car and
   the tool maker's instructions. No OEM values are given
   and none are invented — calculators only do arithmetic/unit
   conversion on numbers the user enters. Never probe SRS/airbag
   circuits. HV orange cables: specialist only.
   Parent integration: tab id tools27, root element id tools27Root,
   window.MecanoTools27.renderTools27(rootEl).
   State lives in localStorage key mecano_tools27_v1 (this device
   only). Pure helpers first (tested in Node by test-tools27.mjs);
   DOM rendering is defensive (guarded localStorage, esc() on all
   user text). */
(function () {

var TOOLS_KEY = 'mecano_tools27_v1';
var TAB_ID = 'tools27';
var ROOT_ID = 'tools27Root';
var GENERIC = 'GENERIC — NOT OEM';
/* Exact/standard unit conversion constants (not vehicle specs). */
var LBFT_PER_NM = 0.7375621492772656; /* 1 Nm in lb-ft */
var NM_PER_LBFT = 1.3558179483314004; /* 1 lb-ft in Nm */
var NM_PER_KGFM = 9.80665;            /* 1 kgf·m in Nm (standard g) */
var PSI_PER_BAR = 14.503773773022954; /* 1 bar in psi */
var MM_PER_INCH = 25.4;               /* exact */

function part(id, en, darija, note) {
  return { id: id, en: en, darija: darija, ar: darija, note: note };
}

/* ---------------- torque & fastening ---------------- */

var TORQUE = [
  part('torque-wrench-types', 'Torque wrench types: beam, click, digital, break-over',
    'أنواع مفاتيح العزم',
    'GENERIC—VERIFY: beam/deflecting wrenches show torque on a ' +
    'scale, click wrenches signal at a preset value, digital ' +
    'wrenches display and can record peak/angle, and break-over ' +
    'wrenches fold at the set torque. Range matters: a wrench is ' +
    'conceptually most trustworthy inside its maker-stated range, ' +
    'so pick the size for the manual torque instead of forcing ' +
    'one wrench to do everything.'),
  part('torque-click-vs-digital', 'Click vs digital torque wrench',
    'مفتاح العزم بالطقطقة ولا الرقمي',
    'GENERIC—VERIFY: a click wrench is simple and needs no ' +
    'battery but the click can be missed in noise/gloves and it ' +
    'must be pulled smoothly until the first click, then stop. ' +
    'A digital wrench shows the value approaching the target and ' +
    'may do torque-plus-angle, but needs batteries, correct units ' +
    'and maker calibration. Either way the manual value and ' +
    'sequence for the exact fastener decide.'),
  part('torque-calibration-storage', 'Torque wrench calibration and storage',
    'معايرة مفتاح العزم وتخزينه',
    'GENERIC—VERIFY: store a click wrench in its case at the ' +
    'setting the tool maker directs (often the lowest scale ' +
    'value, never wound below it), keep it clean/dry, and treat ' +
    'a dropped or overloaded wrench as uncalibrated until ' +
    'checked. Calibration interval and accuracy class are tool-' +
    'maker/lab data; the calibration-due calculator only adds ' +
    'YOUR entered months to YOUR entered date; the manual torque ' +
    'still governs the job.'),
  part('torque-extension-crowfoot', 'Extensions and crowfoot correction concept',
    'التمديد ومفتاح الغراب والعزم',
    'GENERIC—VERIFY: a straight socket extension along the drive ' +
    'axis conceptually does not change torque, but a crowfoot or ' +
    'adapter that lengthens the lever in line with the wrench ' +
    'does: set torque = desired × L/(L+E), where L is wrench ' +
    'effective length and E the added in-line length. At 90° the ' +
    'added length conceptually does not change the lever. Exact ' +
    'lengths are tool-maker data; desired torque is manual data.'),
  part('torque-sequence-angle', 'Torque sequence, stages and torque-plus-angle',
    'ترتيب الشد والمراحل والزاوية',
    'GENERIC—VERIFY: multi-bolt joints conceptually are tightened ' +
    'in the manual sequence (often centre-out/cross pattern) in ' +
    'stages so the gasket/face seats evenly, and torque-plus-angle ' +
    'adds a specified turn after a seating torque to control ' +
    'clamp load on stretch fasteners. Never invent a sequence, ' +
    'stage or angle, and never reuse a fastener the manual says ' +
    'to replace.'),
  part('torque-thread-condition', 'Thread condition and lubrication change clamp load',
    'حالة الخيط والتزييت وقوة الشد',
    'GENERIC—VERIFY: the same wrench torque conceptually produces ' +
    'different clamp load if threads are dry, oiled, rusty, ' +
    'damaged or coated, because most torque is consumed by ' +
    'friction. Clean and prepare threads exactly as the manual ' +
    'states for that fastener; adding oil, anti-seize or ' +
    'threadlocker the manual does not call for can over-clamp or ' +
    'under-clamp the joint.'),
  part('torque-impact-sticks', 'Impact wrench vs torque sticks',
    'مفتاح الصدمات وعصي العزم',
    'GENERIC—VERIFY: an impact wrench is for removal and running ' +
    'fasteners down, not final torque; torque sticks conceptually ' +
    'flex to limit impact torque to an approximate value, but air ' +
    'pressure, gun strength and socket mass change the result. ' +
    'Final tightening is by hand with a calibrated torque wrench ' +
    'to the manual value, in the manual sequence — especially ' +
    'wheel fasteners.'),
  part('torque-sockets-fit', 'Sockets, fit and pulling technique',
    'المقابس والملاءمة وطريقة الشد',
    'GENERIC—VERIFY: use the correct-size, fully seated socket ' +
    '(six-point where the manual/fastener needs grip), support ' +
    'the extension so it stays square, and pull smoothly at the ' +
    'grip point without jerking or pushing past the click. A ' +
    'wobble/Universal joint at an angle, a worn socket or a ' +
    'side-loaded extension makes the applied torque unreliable ' +
    'whatever the wrench displays.')
];

/* ---------------- electrical test tools ---------------- */

var ELECTRICAL = [
  part('elec-multimeter-cat-fuse', 'Multimeter CAT ratings, leads and fuse',
    'تصنيف CAT للميلتيميتر والفيوز',
    'GENERIC—VERIFY: the CAT rating and voltage rating on meter ' +
    'and leads conceptually describe the transient-energy ' +
    'environment they are built to survive; use only a meter/lead ' +
    'set rated for the circuit, inspect lead insulation, keep ' +
    'fingers behind guards, and check the current-range fuse ' +
    'before trusting an amps reading. A blown meter fuse reads ' +
    'zero amps on a live circuit. Manual and meter-maker limits ' +
    'govern; HV work is specialist only.'),
  part('elec-test-light-led', 'Test light vs LED / logic probe',
    'مصباح الاختبار مقابل LED',
    'GENERIC—VERIFY: an incandescent test light draws real current, ' +
    'which can prove a feed can carry load but can also overload ' +
    'or disturb sensitive electronic circuits; an LED/logic probe ' +
    'draws little current and shows presence/polarity but can ' +
    'glow on a feed too weak to run the load. Choose per the ' +
    'manual test for that circuit, and never use either on SRS ' +
    'or HV circuits.'),
  part('elec-clamp-meter', 'Clamp meter: AC vs DC, one conductor only',
    'مقياس المشبك: AC و DC',
    'GENERIC—VERIFY: a clamp meter conceptually reads the magnetic ' +
    'field around ONE conductor, so clamping feed and return ' +
    'together cancels to near zero. AC clamps and DC (Hall) ' +
    'clamps are different tools; DC clamps need zeroing away from ' +
    'the conductor and drift with position/temperature. Centre ' +
    'the wire, note direction, and compare only with manual ' +
    'values for the exact circuit.'),
  part('elec-oscilloscope-basics', 'Oscilloscope basics (cross-ref CAN guide)',
    'أساسيات الأوسيلوسكوب',
    'GENERIC—VERIFY: a scope shows voltage against time, so it ' +
    'proves waveform shape, dropouts and timing that a multimeter ' +
    'average hides; set volts/div, time/div, trigger and coupling ' +
    'for the signal, and ground only to a proven ground or use ' +
    'differential/isolated automotive methods. See the can26 ' +
    'guide for CAN waveform concepts; expected patterns are ' +
    'manual data.'),
  part('elec-scan-tool-types', 'Scan tools: generic OBD vs manufacturer-level',
    'أجهزة التشخيص: OBD عام ولا خاص بالمصنع',
    'GENERIC—VERIFY: a generic OBD reader conceptually covers ' +
    'emissions-standard codes and some live data, while ' +
    'manufacturer-level tools reach body/chassis modules, ' +
    'actuations, adaptations and coding the manual procedure may ' +
    'require. A code is a starting point, not a parts verdict: ' +
    'record codes/freeze-frame, then test power, ground and ' +
    'signal per manual before replacing anything.'),
  part('elec-battery-conductance', 'Battery conductance tester concept',
    'جهاز اختبار البطارية بالتوصيل',
    'GENERIC—VERIFY: a conductance tester conceptually estimates ' +
    'battery health from internal conductance against the rating ' +
    'you enter (CCA/Ah from the battery label), but a discharged ' +
    'battery, dirty terminals or wrong entered rating mislead it. ' +
    'Charge and test per battery/manual instructions, clean and ' +
    'tighten terminals first, and confirm charging-system voltage ' +
    'separately before condemning the battery.'),
  part('elec-meter-resolution-burden', 'Meter resolution, accuracy and burden voltage',
    'دقة الميلتيميتر وجهد العبء',
    'GENERIC—VERIFY: resolution is the smallest step the display ' +
    'can show on a range (range ÷ counts — the calculator does ' +
    'that arithmetic), accuracy is the maker tolerance on top of ' +
    'it, and burden voltage is the drop the meter itself adds in ' +
    'series on current ranges (V = I × R). Small-signal and ' +
    'parasitic-drain readings need the right range and the meter-' +
    'maker specifications, not just more digits; manual test ' +
    'values decide pass/fail.'),
  part('elec-backprobing', 'Backprobing and terminal care',
    'القياس من ظهر الفيشة',
    'GENERIC—VERIFY: backprobe with the correct slim probe beside ' +
    'the wire seal, never force a meter tip into a terminal ' +
    'front and spread it, and never pierce insulation unless the ' +
    'manual allows it and the hole is sealed after. Spread, ' +
    'backed-out or corroded terminals cause intermittents a ' +
    'continuity beep misses; terminal tools and replacements are ' +
    'manual/parts data.'),
  part('elec-voltage-drop-vs-continuity', 'Voltage-drop testing vs continuity beep',
    'قياس هبوط الجهد مقابل صفارة الاستمرارية',
    'GENERIC—VERIFY: continuity conceptually proves a path exists ' +
    'at milliamps, while voltage-drop testing under real load ' +
    'proves the feed/ground can carry working current — one ' +
    'strand of wire beeps fine and still drops volts under load. ' +
    'Measure drop across each section with the circuit operating ' +
    'per manual; allowed drop is manual data.'),
  part('elec-power-probe-caution', 'Powered test probes: apply power with caution',
    'مجسات التغذية: الحذر عند إعطاء الكهرباء',
    'GENERIC—VERIFY: a powered probe that can feed battery voltage ' +
    'or ground into a circuit conceptually can run a motor or ' +
    'lamp off-car, but feeding the wrong wire can destroy a ' +
    'module output or blow fuses/harness. Only power a circuit ' +
    'the manual diagram proves is a simple load, current-limited ' +
    'and fused, and never on SRS, HV or module signal wires.')
];

/* ---------------- measurement instruments ---------------- */

var MEASUREMENT = [
  part('meas-dial-indicator-runout', 'Dial indicator and runout measurement',
    'مؤشر القياس وانحراف الدوران',
    'GENERIC—VERIFY: a dial indicator conceptually reads small ' +
    'movement of a plunger against a rigid magnetic/stand mount; ' +
    'for runout, preload the plunger, zero it, rotate the part ' +
    'slowly one full turn and read total indicated movement. ' +
    'Mount flex, a dirty face or bearing play mixed into the ' +
    'reading lies. Runout limits and setup are manual data.'),
  part('meas-micrometer', 'Micrometer: zero, feel and temperature',
    'الميكرومتر: الصفر والإحساس والحرارة',
    'GENERIC—VERIFY: check a micrometer zero/standard before use, ' +
    'close it with the ratchet for consistent feel, read sleeve ' +
    'plus thimble carefully, and remember part and tool ' +
    'temperature change the size. Measure journals/pins in ' +
    'several planes to find taper/ovality. Wear limits and ' +
    'measuring temperature are manual data.'),
  part('meas-caliper', 'Caliper (vernier/digital): jaws and zero',
    'الفرجار: الفكوك والصفر',
    'GENERIC—VERIFY: clean and close caliper jaws to check zero, ' +
    'measure with light consistent pressure square to the part, ' +
    'and use inside/outside/depth faces for what they are made ' +
    'for. Digital calipers drift with a weak battery and ' +
    'resolution is not accuracy. For critical fits the manual ' +
    'may require a micrometer instead — follow the manual.'),
  part('meas-feeler-gauges', 'Feeler gauges: drag, stacking and units',
    'مقاييس السمك: الإحساس والوحدات',
    'GENERIC—VERIFY: a feeler blade conceptually should slide ' +
    'with slight even drag; forcing a thick blade or stacking ' +
    'many thin blades changes the feel and the gap. Keep blades ' +
    'clean, flat and unbent, and mind units — the calculator ' +
    'converts inch/mm exactly (25.4 mm per inch). The clearance ' +
    'value itself is manual data for the exact engine/part.'),
  part('meas-bore-gauge', 'Bore gauge and cylinder measurement',
    'مقياس التجويف وقياس الأسطوانة',
    'GENERIC—VERIFY: a dial bore gauge conceptually is set to a ' +
    'known size with a micrometer/ring, then rocked gently in ' +
    'the bore to find the true diameter; measure at several ' +
    'heights and directions for taper and ovality. Temperature, ' +
    'setting error and technique dominate the result. Bore ' +
    'limits and honing decisions are manual data.'),
  part('meas-refractometer', 'Refractometer: coolant and AdBlue concept',
    'مقياس الانكسار: سائل التبريد',
    'GENERIC—VERIFY: a refractometer conceptually reads freeze ' +
    'protection/concentration from how a drop bends light, but ' +
    'the scale must match the fluid (coolant type, AdBlue, ' +
    'washer fluid scales differ) and the prism must be clean and ' +
    'calibrated with distilled water per tool-maker instructions. ' +
    'Required concentration is manual/fluid-maker data.'),
  part('meas-brake-fluid-tester', 'Brake fluid tester: moisture concept',
    'جهاز اختبار سائل الفرامل',
    'GENERIC—VERIFY: brake fluid absorbs water over time, which ' +
    'lowers boiling point; electronic testers estimate moisture ' +
    'and boiling-point testers heat a sample, and cheap pens can ' +
    'disagree with both. Sample from the reservoir (and note ' +
    'caliper fluid can be worse), keep fluid off paint/skin, and ' +
    'follow manual fluid type and change interval.'),
  part('meas-vacuum-pressure-gauge', 'Vacuum / pressure gauge basics',
    'مقياس الفراغ والضغط',
    'GENERIC—VERIFY: a vacuum/pressure gauge conceptually shows ' +
    'manifold vacuum behaviour, fuel/cooling/boost pressure ' +
    'depending on its range and connections, but the wrong range ' +
    'or a leaking hose ruins the reading. Use the manual ' +
    'connection point, range and expected values; relieve fuel/' +
    'cooling pressure by the manual procedure before opening ' +
    'anything.'),
  part('meas-ir-thermometer', 'Infrared thermometer and emissivity',
    'مقياس الحرارة بالأشعة تحت الحمراء',
    'GENERIC—VERIFY: an IR thermometer reads surface radiation, ' +
    'so shiny metal, distance/spot size and emissivity setting ' +
    'conceptually shift the number a lot; it compares hot/cold ' +
    'spots (radiator, brakes, misfiring cylinder exhaust) better ' +
    'than it proves an exact temperature. Confirm critical ' +
    'temperatures by the manual method/sensor data.'),
  part('meas-straightedge-flatness', 'Straightedge and flatness checks',
    'المسطرة المعدنية واستواء السطح',
    'GENERIC—VERIFY: a precision straightedge with feeler blades ' +
    'conceptually checks head/block/manifold flatness along the ' +
    'manual-specified directions, on a clean surface, without ' +
    'pressing the edge down. A ruler or worn edge is not a ' +
    'straightedge. Flatness limits, machining allowance and ' +
    'gasket choice are manual data.')
];

/* ---------------- engine / diagnostic testers ---------------- */

var ENGINE = [
  part('eng-compression-tester', 'Compression tester: conditions matter',
    'جهاز قياس ضغط الأسطوانات',
    'GENERIC—VERIFY: cranking compression conceptually depends on ' +
    'battery/cranking speed, throttle position, engine ' +
    'temperature, all plugs out or not, and disabling fuel/' +
    'ignition exactly per manual. Screw the gauge in squarely, ' +
    'crank the same number of pulses per cylinder, and compare ' +
    'cylinders plus the manual specification — one low cylinder ' +
    'and all-low readings mean different things.'),
  part('eng-leakdown-tester', 'Leakdown tester: TDC and listening points',
    'جهاز اختبار التسرب',
    'GENERIC—VERIFY: a leakdown tester feeds regulated air into a ' +
    'cylinder at top dead centre on the compression stroke and ' +
    'shows percentage loss; where air escapes (intake, exhaust, ' +
    'crankcase, coolant, adjacent plug hole) points to the ' +
    'leaking path. The piston must not be pushed off TDC — ' +
    'secure the engine per manual. Acceptable leakage is manual/' +
    'tool-maker data.'),
  part('eng-smoke-machine', 'Smoke machine: intake/EVAP leak hunting',
    'جهاز الدخان لكشف التسرب',
    'GENERIC—VERIFY: a smoke machine conceptually fills a sealed ' +
    'intake or EVAP system with visible vapour at low regulated ' +
    'pressure so leaks show as smoke trails. Use only the ' +
    'pressure/fluid the tool maker and manual allow for that ' +
    'system, seal openings properly, and never smoke-test a fuel ' +
    'tank/line in a way the manual forbids.'),
  part('eng-uv-dye', 'UV dye and lamp leak detection',
    'صبغة UV وكشف التسرب',
    'GENERIC—VERIFY: UV dye conceptually is added to a fluid ' +
    '(oil, coolant, A/C refrigerant oil) and glows under a UV ' +
    'lamp at the leak point after running/circulation. The dye ' +
    'must be approved for that fluid/system, old residue must be ' +
    'cleaned first or everything glows, and A/C work follows ' +
    'manual/refrigerant rules. Eye protection with UV lamps.'),
  part('eng-borescope', 'Borescope inspection concept',
    'المنظار الداخلي',
    'GENERIC—VERIFY: a borescope conceptually lets you see piston ' +
    'crowns, valves, cylinder walls or inside housings through a ' +
    'plug/inspection hole, but a small image, oil on the lens ' +
    'and no scale make judgement easy to get wrong. Keep the ' +
    'probe clean, do not force it past valves, and confirm ' +
    'suspected damage by manual measurement before teardown.'),
  part('eng-stethoscope', 'Mechanic stethoscope and noise location',
    'سماعة الميكانيكي وتحديد الصوت',
    'GENERIC—VERIFY: a stethoscope/probe conceptually carries ' +
    'bearing, injector, valve-train or accessory noise to your ' +
    'ears so you can compare locations, but sound travels ' +
    'through castings and the loudest point is not always the ' +
    'source. Keep probe, leads and clothing clear of belts/fans; ' +
    'confirm by manual tests before replacing parts.'),
  part('eng-cooling-pressure-tester', 'Cooling-system pressure tester',
    'جهاز ضغط نظام التبريد',
    'GENERIC—VERIFY: a cooling pressure tester conceptually ' +
    'pressurises the cold system through a cap adapter to the ' +
    'manual/cap-rated pressure so leaks and pressure loss show ' +
    'without running the engine. Never open a hot pressurised ' +
    'system, never exceed the cap/manual pressure, and test the ' +
    'cap itself — a weak cap mimics overheating faults.'),
  part('eng-fuel-pressure-gauge', 'Fuel pressure gauge: safety first',
    'مقياس ضغط الوقود',
    'GENERIC—VERIFY: fuel pressure/flow testing conceptually ' +
    'separates pump, filter, regulator and injector faults, but ' +
    'petrol/diesel under pressure is a fire and injection-injury ' +
    'hazard. Relieve pressure and connect only by the manual ' +
    'procedure with rated hoses/fittings, no ignition sources, ' +
    'and compare with manual pressure/flow values.'),
  part('eng-exhaust-backpressure', 'Exhaust backpressure concept',
    'ضغط العادم الخلفي',
    'GENERIC—VERIFY: excessive exhaust backpressure conceptually ' +
    'strangles engine breathing (blocked catalyst/DPF/muffler) ' +
    'and can be measured at a manual-specified port with a ' +
    'low-pressure gauge, watching temperature and thread care ' +
    'on sensor ports. Expected values and DPF procedures are ' +
    'manual data; a melted/blocked unit has a root cause to find.'),
  part('eng-timing-light', 'Timing light concept (where applicable)',
    'مصباح ضبط التوقيت',
    'GENERIC—VERIFY: a timing light conceptually flashes with ' +
    'each ignition event so timing marks appear frozen, letting ' +
    'you compare base timing with the manual specification on ' +
    'engines where that adjustment/check applies. Many modern ' +
    'engines have no adjustable timing — the scan tool/manual ' +
    'procedure governs. Keep leads clear of belts and fans.')
];

/* ---------------- workshop equipment ---------------- */

var WORKSHOP = [
  part('shop-lift-stands-jack', 'Lift, axle stands and jack safety',
    'الرافعة وحوامل المحور والسلامة',
    'GENERIC—VERIFY: a jack lifts, stands support — never work ' +
    'under a vehicle held only by a jack. Use rated lift/stands ' +
    'on the manual lifting/support points, on level solid ' +
    'ground, wheels chocked, stands locked and shaken-tested ' +
    'before going under, and lower in the manual order. Rated ' +
    'capacity must exceed the load with margin (tool-maker data).'),
  part('shop-spring-compressor', 'Spring compressor danger',
    'خطر ضاغط النابض',
    'GENERIC—VERIFY: a compressed suspension spring stores enough ' +
    'energy to kill; use the correct compressor type for the ' +
    'strut/spring, seat hooks/clamps fully per tool-maker ' +
    'instructions, compress evenly, keep your body out of the ' +
    'spring axis, and never use damaged, improvised or ' +
    'mismatched compressors. Manual strut procedure governs.'),
  part('shop-press', 'Workshop press: support and alignment',
    'المكبس: الدعم والمحاذاة',
    'GENERIC—VERIFY: a press conceptually multiplies force ' +
    'quietly until something slips or shatters; support the work ' +
    'squarely on proper plates, press on the correct race/face ' +
    'per manual (never through bearing balls), use eye ' +
    'protection and a guard, and stop if force rises abnormally ' +
    'instead of adding more.'),
  part('shop-pullers', 'Pullers: jaw, bearing and hub pullers',
    'السحابات: الفكوك والمحامل',
    'GENERIC—VERIFY: the right puller conceptually pulls squarely ' +
    'on the strong part of a bearing/hub/pulley; jaws on a thin ' +
    'lip, a cocked puller or hammering under load breaks parts ' +
    'and sends pieces flying. Protect shaft threads, keep puller ' +
    'legs evenly seated, apply steady force and follow manual ' +
    'removal method for that component.'),
  part('shop-helicoil-thread-repair', 'Thread repair: helicoil / insert concept',
    'إصلاح الخيط بالهيليكويل',
    'GENERIC—VERIFY: a wire thread insert conceptually restores a ' +
    'stripped hole by drilling/tapping oversize and winding in a ' +
    'coil that recreates the original thread size; drill, tap, ' +
    'depth, tang removal and resulting torque are insert-maker ' +
    'and manual data. Critical/structural threads may require ' +
    'manual-approved repair or part replacement — not every hole ' +
    'may be inserted.'),
  part('shop-tap-die', 'Tap and die: chasing vs cutting threads',
    'أدوات قطع وتنظيف الخيوط',
    'GENERIC—VERIFY: a thread chaser/restorer conceptually cleans ' +
    'and reforms damaged threads without removing much metal, ' +
    'while a cutting tap/die removes metal and can weaken a hole ' +
    'if used just for cleaning. Match exact pitch/size, start ' +
    'square, use cutting fluid where the tool maker directs, ' +
    'back off to break chips, and verify with the correct bolt ' +
    'by hand. Thread size/pitch are manual/parts data.'),
  part('shop-air-tools-psi', 'Air tools, regulator pressure (bar/psi)',
    'أدوات الهواء وضغط المنظم',
    'GENERIC—VERIFY: air tools conceptually are rated at a ' +
    'tool-maker inlet pressure with a specified hose size; too ' +
    'much pressure overspeeds grinders/impacts and too little ' +
    'starves them, and a long thin hose drops pressure under ' +
    'flow. Set the regulator to the tool-maker value, drain the ' +
    'tank, use rated hoses/fittings and eye protection. The ' +
    'calculator converts bar/psi/kPa only; manual pressures ' +
    'govern vehicle systems.'),
  part('shop-calibration-intervals', 'Calibration intervals concept',
    'فترات المعايرة',
    'GENERIC—VERIFY: torque wrenches, pressure gauges, testers ' +
    'and measuring tools conceptually drift with use, drops and ' +
    'time, so each needs a maker/lab calibration interval, a ' +
    'record of last/next dates and removal from service when ' +
    'overdue or damaged. The calculator adds YOUR entered months ' +
    'and flags overdue against YOUR entered date; the interval ' +
    'itself is tool-maker/quality-system data, and manual values ' +
    'still govern the job.'),
  part('shop-storage-shadow-board', 'Tool storage and shadow board',
    'تخزين الأدوات ولوحة الظل',
    'GENERIC—VERIFY: a shadow board / foam-cut drawer ' +
    'conceptually makes a missing tool obvious at a glance, ' +
    'which prevents tools left in engine bays and time lost ' +
    'hunting. Clean and dry tools before storage, store torque ' +
    'and measuring tools in their cases, and check the board at ' +
    'job end as part of the manual/workshop handover routine.'),
  part('shop-ppe', 'PPE: eyes, ears, hands, lungs, feet',
    'معدات الحماية الشخصية',
    'GENERIC—VERIFY: match PPE to the task — eye protection for ' +
    'press/puller/grinding/air work, gloves for sharp/hot/' +
    'chemical work (but never loose gloves near rotating ' +
    'machinery), hearing protection for impact/air tools, ' +
    'respirator/mask for dust and fumes per safety data, and ' +
    'safety footwear in the workshop. PPE is the last line, not ' +
    'a substitute for guards and manual procedures.')
];

/* ---------------- fault / mistake checklist (12) ---------------- */

function fault(id, en, darija, cause, next) {
  return { id: id, en: en, darija: darija, ar: darija,
    cause: cause, next: next };
}

var FAULTS = [
  fault('fault-torque-uncalibrated', 'Torque wrench dropped / calibration overdue',
    'مفتاح العزم طاح ولا المعايرة فاتت',
    'Likely inaccurate torque: drop, overload, wrong storage ' +
    'setting or expired calibration (generic).',
    'Remove from service until checked/calibrated per tool maker; ' +
    're-torque critical fasteners already done with it per ' +
    'manual, and record last/next calibration dates.'),
  fault('fault-wrong-torque-unit', 'Wrong torque unit (Nm vs lb-ft vs kgf·m)',
    'غلط في وحدة العزم',
    'Likely unit mix-up between manual, wrench scale and ' +
    'conversion, under/over-tightening by a large factor ' +
    '(generic).',
    'Stop, convert with the calculator, set the wrench unit to ' +
    'match the manual value, and re-check every fastener done ' +
    'with the wrong setting per manual.'),
  fault('fault-crowfoot-uncorrected', 'Crowfoot/adapter used without correction',
    'مفتاح الغراب بلا تصحيح العزم',
    'Likely over-torque: in-line adapter lengthened the lever ' +
    'but wrench set to the full desired torque (generic).',
    'Recalculate set torque = desired × L/(L+E) with maker ' +
    'lengths, loosen and re-torque the joint per manual ' +
    'sequence; consider 90° adapter position if manual allows.'),
  fault('fault-impact-final-torque', 'Final tightening done with impact wrench',
    'الشد النهائي بمفتاح الصدمات',
    'Likely uneven/unknown clamp load, stretched or loose ' +
    'fasteners, warped brake disc/face (generic).',
    'Loosen and hand-torque in manual sequence/stages with a ' +
    'calibrated wrench; inspect fasteners/threads for stretch ' +
    'or damage and replace per manual.'),
  fault('fault-meter-jack-fuse', 'Meter in wrong jack / blown current fuse / wrong CAT',
    'الميلتيميتر في بلاصة غلاطة ولا الفيوز محروق',
    'Likely zero/false readings or meter damage: leads in amps ' +
    'jack for voltage, blown fuse, underrated leads (generic).',
    'Stop and re-check jack, range, fuse and CAT/voltage rating ' +
    'against the circuit and meter-maker instructions before ' +
    'trusting any reading; replace fuse only with maker type.'),
  fault('fault-test-light-sensitive', 'Test light used on sensitive electronic circuit',
    'مصباح الاختبار في دائرة حساسة',
    'Likely overloaded module output or disturbed signal from ' +
    'test-light current draw (generic).',
    'Use LED/logic probe, multimeter or scope as the manual test ' +
    'specifies for that circuit; check for new codes/damage and ' +
    'never test SRS/HV circuits this way.'),
  fault('fault-clamp-both-wires', 'Clamp meter around both feed and return',
    'مشبك القياس على السلكين بجوج',
    'Likely near-zero reading because feed and return fields ' +
    'cancel, or DC clamp not zeroed (generic).',
    'Clamp ONE conductor only, centre it, zero a DC clamp away ' +
    'from the wire, note direction, and compare with manual ' +
    'values.'),
  fault('fault-compression-conditions', 'Compression test under wrong conditions',
    'اختبار الضغط في ظروف غلاطة',
    'Likely false low/uneven results: weak battery, throttle ' +
    'closed, plugs left in, fuel/ignition not disabled per ' +
    'manual, unequal cranking (generic).',
    'Repeat exactly per manual conditions, same cranking pulses ' +
    'per cylinder, gauge sealed squarely; only then compare ' +
    'cylinders and manual specification.'),
  fault('fault-leakdown-not-tdc', 'Leakdown test not at TDC compression',
    'اختبار التسرب ماشي في النقطة الميتة',
    'Likely air escaping past open valves or piston pushed down ' +
    'by air pressure, giving false high leakage (generic).',
    'Set cylinder to TDC compression stroke and secure the ' +
    'engine per manual, regulate pressure per tool maker, then ' +
    'listen at intake/exhaust/crankcase/coolant for the path.'),
  fault('fault-micrometer-zero-temp', 'Micrometer/caliper not zeroed, hot part measured',
    'الميكرومتر ماشي مصفر والقطعة سخونة',
    'Likely size error from zero drift, dirty anvils/jaws, ' +
    'excess force or thermal expansion (generic).',
    'Clean, zero/check against a standard, use ratchet feel, ' +
    'let part and tool reach manual measuring temperature, and ' +
    're-measure in several planes.'),
  fault('fault-jack-only-support', 'Vehicle supported by jack only',
    'السيارة محمولة غير بالرافعة',
    'Likely crush risk: jack seal/valve failure, vehicle ' +
    'rolling or slipping off the saddle (generic).',
    'Stop work, lower or add rated axle stands on manual ' +
    'support points on level ground, chock wheels, shake-test ' +
    'stability before anyone goes under.'),
  fault('fault-spring-compressor-misuse', 'Spring compressor mismatched / poorly seated',
    'ضاغط النابض ماشي مناسب ولا مركب غلاط',
    'Likely stored-energy release: hooks slipping, uneven ' +
    'compression, wrong compressor for the spring (generic).',
    'Stop, keep out of the spring axis, release/re-seat only per ' +
    'tool-maker instructions with the correct compressor, or ' +
    'hand the strut to a properly equipped specialist.')
];

/* ---------------- checklist (persisted, 12) ---------------- */

function check(id, en, darija) {
  return { id: id, en: en, darija: darija, ar: darija };
}

var CHECKS = [
  check('check-manual-spec', 'Manual specification/procedure obtained for this job',
    'مواصفات وإجراء الدليل موجودين'),
  check('check-tool-calibrated', 'Torque/measuring tool in calibration, not dropped',
    'الأداة معايرة وما طاحتش'),
  check('check-unit-range', 'Correct unit and range set (Nm/lb-ft, bar/psi, mm/inch)',
    'الوحدة والمجال صحيحين'),
  check('check-meter-leads-fuse', 'Meter leads, CAT rating and current fuse checked',
    'أسلاك الميلتيميتر و CAT والفيوز متفحصين'),
  check('check-zero-instruments', 'Instruments zeroed/standard-checked before measuring',
    'الأدوات مصفرة قبل القياس'),
  check('check-ppe', 'PPE matched to task (eyes/ears/hands/lungs/feet)',
    'الحماية مناسبة للخدمة'),
  check('check-vehicle-supported', 'Vehicle on rated stands/lift points, wheels chocked',
    'السيارة على حوامل معتمدة والعجلات محجوزة'),
  check('check-test-conditions', 'Test conditions recorded (temp, battery, throttle, pressure)',
    'ظروف الاختبار مسجلة'),
  check('check-torque-sequence', 'Torque sequence/stages/angle followed per manual',
    'ترتيب ومراحل الشد حسب الدليل'),
  check('check-final-hand-torque', 'Final torque by hand wrench, not impact gun',
    'الشد النهائي باليد ماشي بالصدمات'),
  check('check-tools-stored', 'Tools cleaned, stored in cases, torque wrench at storage setting',
    'الأدوات نظيفة ومخزنة'),
  check('check-shadow-board', 'Shadow board/drawer checked — no tool missing or left in bay',
    'لوحة الأدوات متفحصة وما ناقص والو')
];

/* ---------------- safety ---------------- */

var SAFETY = [
  { id: 'safety-generic', darija: 'المواصفات غير من الدليل الرسمي',
    ar: 'المواصفات غير من الدليل الرسمي',
    en: 'Torque, pressures, clearances, test limits and ' +
      'procedures only from the official manual for the exact ' +
      'car and the tool maker instructions — this guide is ' +
      'GENERIC—VERIFY, not OEM, and invents no specification.' },
  { id: 'safety-stands', darija: 'ما تخدمش تحت سيارة محمولة غير بالرافعة',
    ar: 'ما تخدمش تحت سيارة محمولة غير بالرافعة',
    en: 'Never work under a vehicle held only by a jack: rated ' +
      'axle stands or lift on manual support points, level ' +
      'ground, wheels chocked, stability shake-tested first.' },
  { id: 'safety-spring', darija: 'النابض المضغوط يقدر يقتل',
    ar: 'النابض المضغوط يقدر يقتل',
    en: 'Compressed springs store lethal energy: correct ' +
      'compressor, fully seated hooks, even compression, body ' +
      'out of the spring axis, no improvised compressors.' },
  { id: 'safety-press-puller', darija: 'المكبس والسحابات: طاقة مخزنة',
    ar: 'المكبس والسحابات: طاقة مخزنة',
    en: 'Press and puller work: square support, press on the ' +
      'correct face per manual, eye protection and guard, stop ' +
      'if force rises abnormally — parts can shatter or fly.' },
  { id: 'safety-ppe', darija: 'حماية العينين والأذنين واليدين',
    ar: 'حماية العينين والأذنين واليدين',
    en: 'PPE matched to task: eyes for press/puller/grinding/' +
      'air, ears for impact tools, respirator for dust/fumes, ' +
      'no loose gloves near rotating machinery.' },
  { id: 'safety-electrical-hv-srs', darija: 'الكهرباء العالية والوسائد: متخصص فقط',
    ar: 'الكهرباء العالية والوسائد: متخصص فقط',
    en: 'SRS airbags and HV orange cables: specialist only, ' +
      'never probe, power or test them with meter, test light ' +
      'or powered probe. Meter/lead CAT rating must suit the ' +
      'circuit being measured.' },
  { id: 'safety-fuel-cooling-pressure', darija: 'ضغط الوقود والتبريد: فرغ الضغط أولا',
    ar: 'ضغط الوقود والتبريد: فرغ الضغط أولا',
    en: 'Fuel and cooling systems: relieve pressure and connect ' +
      'gauges only by the manual procedure; never open a hot ' +
      'pressurised cooling system or exceed cap/manual test ' +
      'pressure.' },
  { id: 'safety-air-tools', darija: 'أدوات الهواء: الضغط والخراطيم المعتمدة',
    ar: 'أدوات الهواء: الضغط والخراطيم المعتمدة',
    en: 'Air tools at tool-maker inlet pressure only, rated ' +
      'hoses/fittings, tank drained, eye protection; never ' +
      'point an air jet at skin, eyes or another person.' }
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

function round2(n) { return Math.round(n * 100) / 100; }
function round3(n) { return Math.round(n * 1000) / 1000; }
function round4(n) { return Math.round(n * 10000) / 10000; }
function round6(n) { return Math.round(n * 1000000) / 1000000; }

/* torqueConvert(value, unit) -> same torque in Nm, lb-ft and
   kgf·m. unit: 'Nm' | 'lbft' | 'kgfm' (aliases accepted).
   Exact unit arithmetic only; the required torque for a
   fastener is manual data. Null junk/negative/absurd/unit. */
function torqueConvert(value, unit) {
  var v = parseNum(value);
  if (v == null || v < 0 || v > 100000) return null;
  var u = cleanText(unit, 12).toLowerCase().replace(/[\s._-]/g, '');
  var nm;
  if (u === 'nm' || u === 'n·m' || u === 'newtonmetre' ||
      u === 'newtonmeter') nm = v;
  else if (u === 'lbft' || u === 'lbf·ft' || u === 'ftlb' ||
      u === 'poundfoot') nm = v * NM_PER_LBFT;
  else if (u === 'kgfm' || u === 'kgm' || u === 'kilogrammetre' ||
      u === 'kilogrammeter') nm = v * NM_PER_KGFM;
  else return null;
  var outNm = round3(nm);
  var outLbFt = round3(nm * LBFT_PER_NM);
  var outKgfM = round3(nm / NM_PER_KGFM);
  return {
    inputValue: round3(v), inputUnit: u,
    nm: outNm, lbFt: outLbFt, kgfM: outKgfM,
    label: 'Torque conversion: your entered ' + round3(v) + ' ' +
      u + ' = ' + outNm + ' Nm = ' + outLbFt + ' lb-ft = ' +
      outKgfM + ' kgf·m (unit arithmetic only; required torque ' +
      'is manual data, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* crowfootCorrection(desiredNm, wrenchLength, extensionLength)
   -> wrench set torque = desired × L/(L+E) for an in-line
   crowfoot/adapter. Lengths in any same unit (mm/cm/in).
   Effective lengths are tool-maker data; desired torque is
   manual data. Null junk/zero wrench/negative/absurd. */
function crowfootCorrection(desiredNm, wrenchLength, extensionLength) {
  var d = parseNum(desiredNm), L = parseNum(wrenchLength);
  var E = parseNum(extensionLength);
  if (d == null || L == null || E == null) return null;
  if (d < 0 || d > 100000 || L <= 0 || L > 100000 ||
      E < 0 || E > 100000) return null;
  var set = round3(d * L / (L + E));
  var factor = round4(L / (L + E));
  return {
    desiredNm: round3(d), wrenchLength: round3(L),
    extensionLength: round3(E), factor: factor, setNm: set,
    setLbFt: round3(set * LBFT_PER_NM),
    label: 'Crowfoot correction: set wrench to desired ' +
      round3(d) + ' Nm × L/(L+E) = ' + round3(d) + ' × ' +
      round3(L) + '/(' + round3(L) + '+' + round3(E) + ') = ' +
      set + ' Nm (' + round3(set * LBFT_PER_NM) + ' lb-ft) ' +
      'for an in-line adapter (lengths from tool maker, desired ' +
      'torque from manual, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* pressureConvert(value, unit) -> bar, psi and kPa.
   unit: 'bar' | 'psi' | 'kpa'. Air-tool/tyre/test pressures
   themselves are tool-maker/manual data. Null junk/absurd. */
function pressureConvert(value, unit) {
  var v = parseNum(value);
  if (v == null || v < 0 || v > 100000) return null;
  var u = cleanText(unit, 12).toLowerCase().replace(/[\s._-]/g, '');
  var bar;
  if (u === 'bar') bar = v;
  else if (u === 'psi') bar = v / PSI_PER_BAR;
  else if (u === 'kpa') bar = v / 100;
  else return null;
  var outBar = round4(bar);
  var outPsi = round3(bar * PSI_PER_BAR);
  var outKpa = round2(bar * 100);
  return {
    inputValue: round3(v), inputUnit: u,
    bar: outBar, psi: outPsi, kPa: outKpa,
    label: 'Pressure conversion: your entered ' + round3(v) +
      ' ' + u + ' = ' + outBar + ' bar = ' + outPsi + ' psi = ' +
      outKpa + ' kPa (unit arithmetic only; correct pressure ' +
      'is tool-maker/manual data, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* feelerConvert(value, unit) -> mm and inch (25.4 exact).
   unit: 'mm' | 'inch' (aliases in/thou accepted; thou = 0.001").
   Clearance value itself is manual data. Null junk/absurd. */
function feelerConvert(value, unit) {
  var v = parseNum(value);
  if (v == null || v < 0 || v > 10000) return null;
  var u = cleanText(unit, 12).toLowerCase().replace(/[\s._-]/g, '');
  var mm;
  if (u === 'mm') mm = v;
  else if (u === 'inch' || u === 'in' || u === 'inches') mm = v * MM_PER_INCH;
  else if (u === 'thou' || u === 'mil') mm = v * MM_PER_INCH / 1000;
  else return null;
  var outMm = round4(mm);
  var outInch = round6(mm / MM_PER_INCH);
  var outThou = round3(mm / MM_PER_INCH * 1000);
  return {
    inputValue: round4(v), inputUnit: u,
    mm: outMm, inch: outInch, thou: outThou,
    label: 'Feeler conversion: your entered ' + round4(v) + ' ' +
      u + ' = ' + outMm + ' mm = ' + outInch + ' inch (' +
      outThou + ' thou) (25.4 mm/inch exact; clearance value ' +
      'is manual data, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* voltageDivider(vinVolts, r1Ohms, r2Ohms) -> Vout at the
   junction of R1 (top) and R2 (to ground): Vin*R2/(R1+R2),
   plus divider current. USER-ENTERED values for test setup
   arithmetic; sensor/module values are manual data.
   Null junk/zero total/absurd. */
function voltageDivider(vinVolts, r1Ohms, r2Ohms) {
  var v = parseNum(vinVolts), r1 = parseNum(r1Ohms);
  var r2 = parseNum(r2Ohms);
  if (v == null || r1 == null || r2 == null) return null;
  if (v < -60 || v > 60 || r1 < 0 || r1 > 10000000 ||
      r2 < 0 || r2 > 10000000 || (r1 + r2) <= 0) return null;
  var vout = round3(v * r2 / (r1 + r2));
  var ratio = round4(r2 / (r1 + r2));
  var ma = round3(v / (r1 + r2) * 1000);
  return {
    vinVolts: round3(v), r1Ohms: round3(r1), r2Ohms: round3(r2),
    voutVolts: vout, ratio: ratio, currentMilliAmps: ma,
    label: 'Voltage divider: your entered ' + round3(v) + ' V ' +
      'across R1 ' + round3(r1) + ' Ω + R2 ' + round3(r2) +
      ' Ω gives Vout = Vin×R2/(R1+R2) = ' + vout + ' V ' +
      '(ratio ' + ratio + ', divider current ' + ma + ' mA; ' +
      'correct values are manual data, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* multimeterResolution(rangeValue, counts) -> smallest display
   step = range / counts, in the range unit and milli-units.
   Accuracy is separate maker data. Null junk/zero/absurd. */
function multimeterResolution(rangeValue, counts) {
  var r = parseNum(rangeValue), c = parseNum(counts);
  if (r == null || c == null) return null;
  if (r <= 0 || r > 1000000 || c <= 0 || c > 10000000 ||
      c !== Math.round(c)) return null;
  var step = r / c;
  return {
    rangeValue: round4(r), counts: c,
    resolution: round6(step),
    resolutionMilli: round4(step * 1000),
    label: 'Meter resolution: your entered range ' + round4(r) +
      ' ÷ ' + c + ' counts = ' + round6(step) + ' per last ' +
      'digit (' + round4(step * 1000) + ' milli-units) ' +
      '(resolution only — accuracy is meter-maker data, ' +
      'GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* burdenVoltage(amps, burdenOhms) -> V = I × R drop the meter/
   shunt adds in series, in V and mV. Burden resistance is
   meter-maker data. Null junk/negative/absurd. */
function burdenVoltage(amps, burdenOhms) {
  var a = parseNum(amps), r = parseNum(burdenOhms);
  if (a == null || r == null) return null;
  if (a < 0 || a > 1000 || r < 0 || r > 100000) return null;
  var v = a * r;
  return {
    amps: round4(a), burdenOhms: round4(r),
    volts: round6(v), milliVolts: round3(v * 1000),
    label: 'Burden voltage: your entered ' + round4(a) + ' A × ' +
      round4(r) + ' Ω burden = ' + round6(v) + ' V (' +
      round3(v * 1000) + ' mV) dropped in the meter/shunt ' +
      '(burden value is meter-maker data, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* ---- dates for calibration due (pure, UTC, YYYY-MM-DD) ---- */

function parseDateISO(s) {
  if (typeof s !== 'string') return null;
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) return null;
  var y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  var dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 ||
      dt.getUTCDate() !== d) return null;
  return dt;
}

function formatDateISO(dt) {
  function p(n) { return (n < 10 ? '0' : '') + n; }
  return dt.getUTCFullYear() + '-' + p(dt.getUTCMonth() + 1) +
    '-' + p(dt.getUTCDate());
}

/* addMonthsISO(dateISO, months) -> date + whole months,
   clamping to month end (31 Jan + 1 month -> 28/29 Feb).
   Null junk/absurd. */
function addMonthsISO(dateISO, months) {
  var dt = parseDateISO(dateISO);
  var mo = parseNum(months);
  if (dt == null || mo == null) return null;
  if (mo !== Math.round(mo) || mo < 0 || mo > 600) return null;
  var y = dt.getUTCFullYear();
  var m = dt.getUTCMonth() + mo;
  y += Math.floor(m / 12);
  m = ((m % 12) + 12) % 12;
  var lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  var d = Math.min(dt.getUTCDate(), lastDay);
  return formatDateISO(new Date(Date.UTC(y, m, d)));
}

/* calibrationDue(lastDateISO, intervalMonths, todayISO)
   -> due date, days remaining vs today (defaults to the real
   today when omitted), overdue verdict. Interval is tool-
   maker/quality data entered by the user. Null junk/absurd. */
function calibrationDue(lastDateISO, intervalMonths, todayISO) {
  var due = addMonthsISO(lastDateISO, intervalMonths);
  if (due == null) return null;
  var todayStr = (todayISO == null || todayISO === '')
    ? formatDateISO(new Date()) : todayISO;
  var today = parseDateISO(todayStr);
  var dueDt = parseDateISO(due);
  if (today == null || dueDt == null) return null;
  var days = Math.round((dueDt.getTime() - today.getTime()) / 86400000);
  var overdue = days < 0;
  var verdict = overdue
    ? 'OVERDUE by ' + Math.abs(days) + ' day(s) — remove from ' +
      'service until calibrated per tool maker'
    : (days === 0
      ? 'due TODAY — calibrate before further critical use'
      : 'in date, ' + days + ' day(s) remaining');
  return {
    lastDate: formatDateISO(parseDateISO(lastDateISO)),
    intervalMonths: parseNum(intervalMonths),
    dueDate: due, today: formatDateISO(today),
    daysRemaining: days, overdue: overdue, verdict: verdict,
    label: 'Calibration due: last ' +
      formatDateISO(parseDateISO(lastDateISO)) + ' + your entered ' +
      parseNum(intervalMonths) + ' month(s) = due ' + due +
      '; vs ' + formatDateISO(today) + ': ' + verdict +
      ' (interval is tool-maker/quality data, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* ---------------- state (local only) ---------------- */

var CHECK_BY_ID = {};
CHECKS.forEach(function (c) { CHECK_BY_ID[c.id] = c; });

var TORQUE_UNITS = { nm: true, lbft: true, kgfm: true };
var PRESSURE_UNITS = { bar: true, psi: true, kpa: true };
var FEELER_UNITS = { mm: true, inch: true, thou: true };

function emptyState() {
  return {
    version: 1,
    torqueValue: null, torqueUnit: 'nm',
    crowDesiredNm: null, crowWrenchLength: null,
    crowExtensionLength: null,
    pressureValue: null, pressureUnit: 'bar',
    feelerValue: null, feelerUnit: 'mm',
    dividerVin: null, dividerR1: null, dividerR2: null,
    meterRange: null, meterCounts: null,
    burdenAmps: null, burdenOhms: null,
    calLastDate: '', calMonths: null, calToday: '',
    checks: {}, notes: ''
  };
}

function cleanRange(v, lo, hi) {
  var n = parseNum(v);
  if (n == null || n < lo || n > hi) return null;
  return round4(n);
}

function cleanUnit(v, allowed, fallback) {
  var u = cleanText(v, 12).toLowerCase().replace(/[\s._-]/g, '');
  return allowed[u] ? u : fallback;
}

function cleanDate(v) {
  var s = cleanText(v, 10);
  return parseDateISO(s) == null ? '' : s;
}

function sanitizeState(raw) {
  var out = emptyState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  out.torqueValue = cleanRange(raw.torqueValue, 0, 100000);
  out.torqueUnit = cleanUnit(raw.torqueUnit, TORQUE_UNITS, 'nm');
  out.crowDesiredNm = cleanRange(raw.crowDesiredNm, 0, 100000);
  out.crowWrenchLength = cleanRange(raw.crowWrenchLength, 0, 100000);
  out.crowExtensionLength = cleanRange(raw.crowExtensionLength, 0, 100000);
  out.pressureValue = cleanRange(raw.pressureValue, 0, 100000);
  out.pressureUnit = cleanUnit(raw.pressureUnit, PRESSURE_UNITS, 'bar');
  out.feelerValue = cleanRange(raw.feelerValue, 0, 10000);
  out.feelerUnit = cleanUnit(raw.feelerUnit, FEELER_UNITS, 'mm');
  out.dividerVin = cleanRange(raw.dividerVin, -60, 60);
  out.dividerR1 = cleanRange(raw.dividerR1, 0, 10000000);
  out.dividerR2 = cleanRange(raw.dividerR2, 0, 10000000);
  out.meterRange = cleanRange(raw.meterRange, 0, 1000000);
  out.meterCounts = cleanRange(raw.meterCounts, 0, 10000000);
  out.burdenAmps = cleanRange(raw.burdenAmps, 0, 1000);
  out.burdenOhms = cleanRange(raw.burdenOhms, 0, 100000);
  out.calLastDate = cleanDate(raw.calLastDate);
  out.calMonths = cleanRange(raw.calMonths, 0, 600);
  out.calToday = cleanDate(raw.calToday);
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
  var torque = torqueConvert(s.torqueValue, s.torqueUnit);
  var crow = crowfootCorrection(s.crowDesiredNm,
    s.crowWrenchLength, s.crowExtensionLength);
  var pressure = pressureConvert(s.pressureValue, s.pressureUnit);
  var feeler = feelerConvert(s.feelerValue, s.feelerUnit);
  var divider = voltageDivider(s.dividerVin, s.dividerR1,
    s.dividerR2);
  var resolution = multimeterResolution(s.meterRange, s.meterCounts);
  var burden = burdenVoltage(s.burdenAmps, s.burdenOhms);
  var cal = s.calLastDate
    ? calibrationDue(s.calLastDate, s.calMonths,
        s.calToday || null)
    : null;
  var lines = [];
  lines.push('MecanoData — Tools & measurement ' +
    '(GENERIC—VERIFY — NOT OEM)');
  lines.push('Torque, pressures, clearances, test limits and ' +
    'procedures only from the official manual for this exact ' +
    'car and the tool maker instructions; no OEM values ' +
    'are given. Never probe SRS/airbag circuits. HV orange ' +
    'cables: specialist only. Never work under a vehicle held ' +
    'only by a jack.');
  lines.push('');
  lines.push('Torque: ' + (torque == null
    ? '— enter torque value + unit (required torque from manual)'
    : torque.label));
  lines.push('Crowfoot: ' + (crow == null
    ? '— enter desired Nm, wrench length L and extension E'
    : crow.label));
  lines.push('Pressure: ' + (pressure == null
    ? '— enter pressure value + unit (correct pressure from ' +
      'tool maker/manual)'
    : pressure.label));
  lines.push('Feeler: ' + (feeler == null
    ? '— enter feeler value + unit (clearance from manual)'
    : feeler.label));
  lines.push('Voltage divider: ' + (divider == null
    ? '— enter Vin, R1 and R2'
    : divider.label));
  lines.push('Meter resolution: ' + (resolution == null
    ? '— enter meter range + counts'
    : resolution.label));
  lines.push('Burden voltage: ' + (burden == null
    ? '— enter amps + burden ohms (meter-maker data)'
    : burden.label));
  lines.push('Calibration: ' + (cal == null
    ? '— enter last calibration date + interval months ' +
      '(tool-maker/quality data)'
    : cal.label));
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
    out.push({ id: it.id, kind: kind, en: it.en,
      darija: it.darija, ar: it.ar, text: text || it.en });
  }
  TORQUE.forEach(function (it) { push('torque', it, it.en + ' ' + it.note); });
  ELECTRICAL.forEach(function (it) {
    push('electrical', it, it.en + ' ' + it.note);
  });
  MEASUREMENT.forEach(function (it) {
    push('measurement', it, it.en + ' ' + it.note);
  });
  ENGINE.forEach(function (it) { push('engine', it, it.en + ' ' + it.note); });
  WORKSHOP.forEach(function (it) {
    push('workshop', it, it.en + ' ' + it.note);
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
    var raw = lsRaw(TOOLS_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(TOOLS_KEY, JSON.stringify(sanitizeState(state)));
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
  return '<div class="card" data-tools27-item="' + esc(it.id) + '">' +
    '<p><strong>' + esc(it.en) + '</strong></p>' + darijaHtml(it.darija) +
    bodyHtml + '</div>';
}

function noteCards(list) {
  return list.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');
}

/* renderTools27(rootEl) — parent integrates tab tools27 with
   root element id tools27Root; defensive, local only. */
function renderTools27(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var faultHtml = FAULTS.map(function (it) {
    return cardHtml(it,
      '<p class="muted"><strong>Likely cause:</strong> ' + esc(it.cause) +
      '</p><p class="muted"><strong>Next check:</strong> ' + esc(it.next) +
      '</p>');
  }).join('');

  var checkHtml = CHECKS.map(function (it) {
    return '<div class="card" data-tools27-item="' + esc(it.id) + '">' +
      '<label><input type="checkbox" data-tools27-check="' + esc(it.id) +
      '"' + (state.checks[it.id] ? ' checked' : '') + '> <strong>' +
      esc(it.en) + '</strong></label>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (it) {
    return '<div class="card" data-tools27-item="' + esc(it.id) + '">' +
      '<p>⚠️ ' + esc(it.en) + '</p>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  function numInput(field, label, value, ph) {
    return '<label>' + label +
      '<input type="number" inputmode="decimal" step="any" ' +
      'data-tools27-field="' + field + '" value="' +
      esc(value == null ? '' : value) + '" placeholder="' + ph +
      '"></label>';
  }

  function unitSelect(field, label, value, options) {
    var opts = options.map(function (o) {
      return '<option value="' + o[0] + '"' +
        (value === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
    }).join('');
    return '<label>' + label +
      '<select data-tools27-field="' + field + '">' + opts +
      '</select></label>';
  }

  function dateInput(field, label, value) {
    return '<label>' + label +
      '<input type="date" data-tools27-field="' + field +
      '" value="' + esc(value || '') + '"></label>';
  }

  el.innerHTML =
    '<div class="card"><h3>🧰 Tools &amp; measurement (generic)</h3>' +
    '<p><span class="badge warnb">GENERIC—VERIFY — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Generic tool guide only — not OEM data. ' +
    '<strong>Torque, pressures, clearances, test limits and ' +
    'procedures only from the official manual for the exact car ' +
    'and the tool maker instructions. Never probe SRS/airbag ' +
    'circuits. HV orange cables: specialist only. Never work ' +
    'under a vehicle held only by a jack.</strong> Saved on this ' +
    'device only.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-tools27-search placeholder="e.g. torque, clamp, العزم">' +
    '</label>' +
    '<p class="muted" data-tools27-msg role="status" ' +
    'aria-live="polite"></p></div>' +

    '<div class="card"><h3>🧮 Calculators</h3>' +
    '<p class="muted">Torque conversion Nm / lb-ft / kgf·m — ' +
    'unit arithmetic on your entered value; required torque is ' +
    'manual data.</p>' +
    '<div class="row">' +
    numInput('torqueValue', 'Torque value', state.torqueValue,
      'e.g. 100') +
    unitSelect('torqueUnit', 'Unit', state.torqueUnit,
      [['nm', 'Nm'], ['lbft', 'lb-ft'], ['kgfm', 'kgf·m']]) +
    '</div><p data-tools27-torque-result></p>' +
    '<p class="muted">Crowfoot correction — set = desired × ' +
    'L/(L+E) for an in-line adapter; lengths from tool maker, ' +
    'desired torque from manual.</p>' +
    '<div class="row">' +
    numInput('crowDesiredNm', 'Desired torque (Nm)',
      state.crowDesiredNm, 'manual value') +
    numInput('crowWrenchLength', 'Wrench length L',
      state.crowWrenchLength, 'e.g. 400') +
    numInput('crowExtensionLength', 'Extension E (same unit)',
      state.crowExtensionLength, 'e.g. 50') +
    '</div><p data-tools27-crow-result></p>' +
    '<p class="muted">Air pressure bar / psi / kPa — correct ' +
    'pressure is tool-maker/manual data.</p>' +
    '<div class="row">' +
    numInput('pressureValue', 'Pressure value',
      state.pressureValue, 'e.g. 6.2') +
    unitSelect('pressureUnit', 'Unit', state.pressureUnit,
      [['bar', 'bar'], ['psi', 'psi'], ['kpa', 'kPa']]) +
    '</div><p data-tools27-pressure-result></p>' +
    '<p class="muted">Feeler gauge inch / mm / thou — clearance ' +
    'value is manual data.</p>' +
    '<div class="row">' +
    numInput('feelerValue', 'Feeler value', state.feelerValue,
      'e.g. 0.25') +
    unitSelect('feelerUnit', 'Unit', state.feelerUnit,
      [['mm', 'mm'], ['inch', 'inch'], ['thou', 'thou']]) +
    '</div><p data-tools27-feeler-result></p>' +
    '<p class="muted">Voltage divider for test setups — Vout = ' +
    'Vin×R2/(R1+R2) on your entered volts/ohms; correct values ' +
    'are manual data.</p>' +
    '<div class="row">' +
    numInput('dividerVin', 'Vin (V)', state.dividerVin, 'e.g. 5') +
    numInput('dividerR1', 'R1 top (Ω)', state.dividerR1, 'e.g. 1000') +
    numInput('dividerR2', 'R2 to ground (Ω)', state.dividerR2,
      'e.g. 1000') +
    '</div><p data-tools27-divider-result></p>' +
    '<p class="muted">Multimeter resolution (range ÷ counts) and ' +
    'burden voltage (amps × burden ohms, meter-maker data).</p>' +
    '<div class="row">' +
    numInput('meterRange', 'Meter range', state.meterRange,
      'e.g. 600') +
    numInput('meterCounts', 'Counts', state.meterCounts,
      'e.g. 6000') +
    numInput('burdenAmps', 'Burden amps (A)', state.burdenAmps,
      'e.g. 0.2') +
    numInput('burdenOhms', 'Burden ohms (Ω)', state.burdenOhms,
      'maker data') +
    '</div><p data-tools27-meter-result></p>' +
    '<p class="muted">Calibration due — last date + your entered ' +
    'interval months; overdue verdict vs today (or your entered ' +
    'check date). Interval is tool-maker/quality data.</p>' +
    '<div class="row">' +
    dateInput('calLastDate', 'Last calibration', state.calLastDate) +
    numInput('calMonths', 'Interval (months)', state.calMonths,
      'e.g. 12') +
    dateInput('calToday', 'Check date (optional)', state.calToday) +
    '</div><p data-tools27-cal-result></p></div>' +

    '<div class="card"><h3>🔩 Torque &amp; fastening</h3>' +
    noteCards(TORQUE) + '</div>' +
    '<div class="card"><h3>🔌 Electrical test tools</h3>' +
    noteCards(ELECTRICAL) + '</div>' +
    '<div class="card"><h3>📏 Measurement instruments</h3>' +
    noteCards(MEASUREMENT) + '</div>' +
    '<div class="card"><h3>🩺 Engine &amp; diagnostic testers</h3>' +
    noteCards(ENGINE) + '</div>' +
    '<div class="card"><h3>🏭 Workshop equipment &amp; PPE</h3>' +
    noteCards(WORKSHOP) + '</div>' +
    '<div class="card"><h3>⚠️ Fault / mistake checklist</h3>' +
    faultHtml + '</div>' +
    '<div class="card"><h3>✅ Checklist</h3>' +
    '<p class="muted">Tick what is done; ticks go into the copied ' +
    'summary.</p>' + checkHtml + '</div>' +
    '<div class="card"><h3>⚠️ Safety</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes<input type="text" maxlength="500" ' +
    'data-tools27-field="notes" value="' + esc(state.notes) +
    '" placeholder="e.g. tool, calibration date, job"></label>' +
    '<div class="btnrow">' +
    '<button type="button" data-tools27-copy>Copy summary</button>' +
    '<button type="button" data-tools27-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-tools27-preview>' + esc(summaryText(state)) +
    '</pre></details></div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-tools27-msg]'); if (m) m.textContent = t; }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function refreshResults() {
    var torque = torqueConvert(state.torqueValue, state.torqueUnit);
    var tEl = q('[data-tools27-torque-result]');
    if (tEl) tEl.textContent = 'Torque: ' + (torque == null
      ? '— enter torque value (GENERIC—VERIFY).' : torque.label);
    var crow = crowfootCorrection(state.crowDesiredNm,
      state.crowWrenchLength, state.crowExtensionLength);
    var cEl = q('[data-tools27-crow-result]');
    if (cEl) cEl.textContent = 'Crowfoot: ' + (crow == null
      ? '— enter desired Nm + L + E (GENERIC—VERIFY).' : crow.label);
    var pressure = pressureConvert(state.pressureValue,
      state.pressureUnit);
    var pEl = q('[data-tools27-pressure-result]');
    if (pEl) pEl.textContent = 'Pressure: ' + (pressure == null
      ? '— enter pressure value (GENERIC—VERIFY).' : pressure.label);
    var feeler = feelerConvert(state.feelerValue, state.feelerUnit);
    var fEl = q('[data-tools27-feeler-result]');
    if (fEl) fEl.textContent = 'Feeler: ' + (feeler == null
      ? '— enter feeler value (GENERIC—VERIFY).' : feeler.label);
    var divider = voltageDivider(state.dividerVin, state.dividerR1,
      state.dividerR2);
    var dEl = q('[data-tools27-divider-result]');
    if (dEl) dEl.textContent = 'Divider: ' + (divider == null
      ? '— enter Vin, R1 and R2 (GENERIC—VERIFY).' : divider.label);
    var resolution = multimeterResolution(state.meterRange,
      state.meterCounts);
    var burden = burdenVoltage(state.burdenAmps, state.burdenOhms);
    var mEl = q('[data-tools27-meter-result]');
    if (mEl) mEl.textContent =
      'Resolution: ' + (resolution == null
        ? '— enter range + counts.' : resolution.label) +
      ' Burden: ' + (burden == null
        ? '— enter amps + burden ohms.' : burden.label);
    var cal = state.calLastDate
      ? calibrationDue(state.calLastDate, state.calMonths,
          state.calToday || null)
      : null;
    var calEl = q('[data-tools27-cal-result]');
    if (calEl) calEl.textContent = 'Calibration: ' + (cal == null
      ? '— enter last date + interval months (GENERIC—VERIFY).'
      : cal.label);
    var pre = q('[data-tools27-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  var RANGES = {
    torqueValue: [0, 100000], crowDesiredNm: [0, 100000],
    crowWrenchLength: [0, 100000], crowExtensionLength: [0, 100000],
    pressureValue: [0, 100000], feelerValue: [0, 10000],
    dividerVin: [-60, 60], dividerR1: [0, 10000000],
    dividerR2: [0, 10000000],
    meterRange: [0, 1000000], meterCounts: [0, 10000000],
    burdenAmps: [0, 1000], burdenOhms: [0, 100000],
    calMonths: [0, 600]
  };
  var UNITS = {
    torqueUnit: [TORQUE_UNITS, 'nm'],
    pressureUnit: [PRESSURE_UNITS, 'bar'],
    feelerUnit: [FEELER_UNITS, 'mm']
  };
  Array.prototype.forEach.call(
    el.querySelectorAll('[data-tools27-field]'),
    function (input) {
      function onChange() {
        var field = input.getAttribute('data-tools27-field');
        if (field === 'notes') {
          state.notes = cleanText(input.value, 500);
        } else if (UNITS[field]) {
          state[field] = cleanUnit(input.value, UNITS[field][0],
            UNITS[field][1]);
        } else if (field === 'calLastDate' || field === 'calToday') {
          state[field] = cleanDate(input.value);
        } else if (RANGES[field]) {
          state[field] = cleanRange(input.value, RANGES[field][0],
            RANGES[field][1]);
        } else {
          return;
        }
        persist();
        refreshResults();
      }
      input.addEventListener('input', onChange);
      input.addEventListener('change', onChange);
    });

  Array.prototype.forEach.call(
    el.querySelectorAll('[data-tools27-check]'),
    function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-tools27-check');
        if (!CHECK_BY_ID[id]) return;
        if (box.checked) state.checks[id] = true;
        else delete state.checks[id];
        persist();
        refreshResults();
      });
    });

  var search = q('[data-tools27-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(
      el.querySelectorAll('[data-tools27-item]'),
      function (node) {
        var on = !!hits[node.getAttribute('data-tools27-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80) ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-tools27-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-tools27-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderTools27(el);
  });
}

var api = {
  renderTools27: renderTools27,
  TORQUE: TORQUE,
  ELECTRICAL: ELECTRICAL,
  MEASUREMENT: MEASUREMENT,
  ENGINE: ENGINE,
  WORKSHOP: WORKSHOP,
  FAULTS: FAULTS,
  CHECKS: CHECKS,
  SAFETY: SAFETY,
  TOOLS_KEY: TOOLS_KEY,
  TAB_ID: TAB_ID,
  ROOT_ID: ROOT_ID,
  GENERIC: GENERIC,
  torqueConvert: torqueConvert,
  crowfootCorrection: crowfootCorrection,
  pressureConvert: pressureConvert,
  feelerConvert: feelerConvert,
  voltageDivider: voltageDivider,
  multimeterResolution: multimeterResolution,
  burdenVoltage: burdenVoltage,
  addMonthsISO: addMonthsISO,
  calibrationDue: calibrationDue,
  sanitizeState: sanitizeState,
  searchItems: searchItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoTools27 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
