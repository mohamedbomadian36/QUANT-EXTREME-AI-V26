'use strict';
/* MecanoData tyres19 (v19) — LOCAL ONLY, no network, nothing sent anywhere.
   🛞 Tyres, wheels & TPMS pro generic guide (GENERIC — NOT OEM).
   Size reading, load/speed tables, DOT age, tread/wear diagnosis,
   rotation, pressure, TPMS, seasons, runflat, wheel-torque caution
   and spare types. Every value is GENERIC—VERIFY: exact size, load,
   speed rating, pressure, rotation, relearn and wheel torque only
   from the placard / official manual for the exact car.
   State lives in localStorage key mecano_tyres19_v1 (this device only).
   Pure helpers first (tested in Node by test-tyres19.mjs); DOM rendering
   is defensive (guarded localStorage, esc() on all user text). */
(function () {

var TYRES_KEY = 'mecano_tyres19_v1';
var GENERIC = 'GENERIC — NOT OEM';

/* ---------------- size reading: 205/55 R16 91V ---------------- */

function part(id, en, darija, note) {
  return { id: id, en: en, darija: darija, note: note };
}

var SIZE_PARTS = [
  part('size-example', 'Example size: 205/55 R16 91V',
    'مثال على مقاس العجلة 205/55 R16 91V',
    'GENERIC—VERIFY: read it as width 205 mm / aspect 55% / radial ' +
    'construction / 16 inch rim / load index 91 / speed symbol V. ' +
    'The approved sizes for the exact car are on the placard/manual ' +
    'and registration documents — not from this example.'),
  part('size-width', '205 — section width (mm)',
    '205 هي عرض العجلة بالمليمتر',
    'Nominal width of the tyre in millimetres (generic reading). ' +
    'Actual mounted width varies with rim width and maker.'),
  part('size-aspect', '55 — aspect ratio (%)',
    '55 هي نسبة ارتفاع الجانب على العرض',
    'Sidewall height as a percentage of width: here 55% of 205 mm ' +
    '= 112.8 mm per sidewall (generic calculation). It is a ratio, ' +
    'not a fixed height in mm.'),
  part('size-radial', 'R — radial construction',
    'حرف R كيعني البنية شعاعية',
    'R means radial construction (generic). ZR is a radial with a ' +
    'high-speed construction marking; D (diagonal) is not a normal ' +
    'modern passenger-car fitment — verify exact fitment.'),
  part('size-rim', '16 — rim diameter (inch)',
    '16 هي قطر الجانط بالبوصة',
    'Rim diameter in inches the bead is made for (generic reading). ' +
    'A 16-inch tyre only fits a 16-inch rim — never force a mismatch.'),
  part('size-load', '91 — load index',
    '91 هو مؤشر الحمل',
    'Coded maximum load per tyre at its specified pressure: 91 = ' +
    '615 kg per tyre in the generic table below. Never fit below ' +
    'the load index the car maker specifies for that axle.'),
  part('size-speed', 'V — speed symbol',
    'حرف V هو رمز السرعة القصوى',
    'Coded maximum speed capability: V = 240 km/h in the generic ' +
    'table below, under the maker conditions. Never fit below the ' +
    'speed symbol specified for the car (winter-tyre exceptions ' +
    'only where the manual/law allow, with a speed reminder).'),
  part('size-xl', 'XL / Reinforced / RF markings',
    'علامة XL كتعني عجلة مقواة',
    'XL (extra load) / Reinforced tyres reach their load index at ' +
    'higher pressure (generic). RF can mean runflat on some brands ' +
    '— read the full sidewall and maker data, do not guess from ' +
    'two letters.'),
  part('size-ms-3pmsf', 'M+S and 3PMSF markings',
    'علامات الثلج والشتاء على العجلة',
    'M+S is a maker marking with no standardised snow test behind ' +
    'it; the 3PMSF mountain/snowflake symbol means the tyre passed ' +
    'a standardised snow-grip test (generic). Where winter tyres ' +
    'are legally required, 3PMSF is normally what counts — ' +
    'GENERIC—VERIFY local law.')
];

/* ---------------- load index table (generic standard values) ---------------- */

var LOAD_TABLE = [
  [82, 475], [83, 487], [84, 500], [85, 515], [86, 530], [87, 545],
  [88, 560], [89, 580], [90, 600], [91, 615], [92, 630], [93, 650],
  [94, 670], [95, 690], [96, 710], [97, 730], [98, 750], [99, 775],
  [100, 800], [101, 825], [102, 850], [103, 875], [104, 900],
  [105, 925], [106, 950], [107, 975], [108, 1000], [109, 1030],
  [110, 1060]
];

var LOAD_INDEX = LOAD_TABLE.map(function (row) {
  return {
    id: 'load-' + row[0], li: row[0], kg: row[1],
    en: 'Load index ' + row[0] + ' = ' + row[1] + ' kg per tyre',
    darija: 'مؤشر الحمل ' + row[0] + ' كيساوي ' + row[1] + ' كيلو لكل عجلة'
  };
});

/* ---------------- speed symbols (generic standard values) ---------------- */

var SPEED_TABLE = [
  ['Q', 160], ['R', 170], ['S', 180], ['T', 190], ['U', 200],
  ['H', 210], ['V', 240], ['W', 270], ['Y', 300]
];

var SPEED_SYMBOLS = SPEED_TABLE.map(function (row) {
  return {
    id: 'speed-' + row[0].toLowerCase(), sym: row[0], kmh: row[1],
    en: 'Speed symbol ' + row[0] + ' = ' + row[1] + ' km/h',
    darija: 'رمز السرعة ' + row[0] + ' كيساوي ' + row[1] + ' كم في الساعة'
  };
});

/* ---------------- DOT, tread, pressure, torque, spare topics ---------------- */

var TOPICS = [
  part('topic-dot', 'DOT date code — week and year',
    'رمز تاريخ الصنع DOT فيه الأسبوع والسنة',
    'The last four digits of the DOT code are WWYY: week then year ' +
    '(generic reading). Example 2319 = week 23 of 2019. Three-digit ' +
    'codes are pre-2000 practice. Age guidance is generic: inspect ' +
    'closely for cracking/damage as tyres pass about 5–6 years, ' +
    'and many makers advise replacement by about 10 years from ' +
    'manufacture regardless of tread — GENERIC—VERIFY maker/manual; ' +
    'there is no single universal legal age limit. Storage, sun, ' +
    'heat and ozone age a tyre even unused.'),
  part('topic-tread-legal', 'Tread depth — 1.6 mm legal minimum (NL/EU)',
    'الحد القانوني لعمق النقشة 1.6 ملم',
    'GENERIC—VERIFY local law: NL/EU minimum tread depth is ' +
    '1.6 mm over the main grooves. Grip in the wet falls off well ' +
    'before that — generic workshop guidance is to plan replacement ' +
    'around 3 mm, earlier for winter tyres in snow. Measure in ' +
    'several grooves and several places around the tyre; the ' +
    'lowest reading counts.'),
  part('topic-wear-indicators', 'Tread wear indicators (TWI bars)',
    'علامات تآكل النقشة داخل الأخاديد',
    'Raised bars in the main grooves sit at about the 1.6 mm legal ' +
    'limit (generic): tread level with the bars = worn out. Find ' +
    'them via the TWI / triangle marks on the sidewall shoulder. ' +
    'Do not wait for the bars before planning replacement.'),
  part('topic-pressure-placard', 'Pressure — placard first, not the sidewall max',
    'الضغط الصحيح في ملصق الطوموبيل ماشي في العجلة',
    'Set pressure from the car placard (door shut / fuel flap) or ' +
    'manual for the fitted size and load — GENERIC—VERIFY. The ' +
    'maximum pressure moulded on the sidewall is a tyre limit, ' +
    'not the running pressure for the car.'),
  part('topic-pressure-cold', 'Measure pressure cold',
    'قيس الضغط والعجلة باردة',
    'Measure before driving, or after only a short slow drive ' +
    '(generic): driving heats the air and raises the reading. If ' +
    'you must add air warm, re-check cold next morning and correct. ' +
    'Use a gauge you trust; forecourt gauges are often inaccurate.'),
  part('topic-pressure-temp', 'Pressure changes with temperature',
    'الضغط كيتبدل مع الحرارة والبرد',
    'Generic rule of thumb: about 0.1 bar per 10 °C change. The ' +
    'calculator below uses an ideal-gas approximation (absolute ' +
    'pressure scales with absolute temperature) — GENERIC—VERIFY, ' +
    'always finish by setting the placard pressure cold.'),
  part('topic-pressure-load-speed', 'Load / speed pressure caution',
    'الحمل والسرعة كيحتاجو ضغط مناسب',
    'Full load and sustained high speed often need the higher ' +
    'placard pressure (generic) — use the placard row for the ' +
    'actual load. Under-inflation overheats the tyre and is a ' +
    'blowout risk; never exceed the sidewall maximum or rim limit.'),
  part('topic-torque', 'Wheel bolt/nut torque — exact Nm from manual only',
    'عزم شد براغي العجلة غير من الدليل الرسمي',
    'GENERIC—VERIFY: there is no safe universal wheel torque. ' +
    'Exact Nm, bolt type/seat, lubrication rule and re-torque ' +
    'interval only from the official manual for the exact car ' +
    '(see the Torque tab conceptually). Tighten in a star pattern ' +
    'in stages, wheel seated flat, threads clean; a torque wrench ' +
    'finishes the job — an impact gun alone does not.'),
  part('topic-balancing', 'Balancing and vibration',
    'توازن العجلة والاهتزاز في السرعة',
    'Generic: vibration at speed that changes with road speed ' +
    'often means balance, a bent rim, tyre damage or uneven wear. ' +
    'Steering-wheel shake points more to the front, seat/floor to ' +
    'the rear — orientation only, prove it on the car. Re-balance ' +
    'after tyre repair, rotation complaints or weight loss.'),
  part('topic-alignment', 'Alignment vs tyre wear',
    'ضبط الزوايا كيأثر على تآكل العجلات',
    'Generic: toe/camber errors eat tread fast and unevenly. New ' +
    'tyres on a car with bent/worn suspension or wrong alignment ' +
    'will wear the same way — fix the cause, then align to the ' +
    'manual values for the exact car.')
];

/* ---------------- uneven wear diagnosis ---------------- */

function wear(id, en, darija, cause, next) {
  return { id: id, en: en, darija: darija, cause: cause, next: next };
}

var WEAR_PATTERNS = [
  wear('wear-centre', 'Centre worn more than edges',
    'الوسط متآكل أكثر من الجوانب',
    'Likely over-inflation for the load, or a wide tyre on a ' +
    'narrow rim crowning the tread (generic).',
    'Check cold pressure against the placard for actual load; ' +
    'confirm rim width is approved for the size.'),
  wear('wear-both-edges', 'Both edges worn, centre healthier',
    'الجوانب بجوج متآكلين',
    'Likely under-inflation / overloading: the tyre rolls onto ' +
    'its shoulders and overheats (generic).',
    'Check cold pressure, load, slow leaks and valve/TPMS; ' +
    'inspect inside for run-underinflated damage before reuse.'),
  wear('wear-one-side', 'One side only (inner or outer shoulder)',
    'جهة وحدة متآكلة من الداخل ولا الخارج',
    'Likely camber/toe alignment error, worn/bent suspension, or ' +
    'repeated kerb/roundabout scrub on one corner (generic).',
    'Check suspension play and ride height, then alignment to ' +
    'manual values; inner-shoulder wear hides — turn the wheel ' +
    'and look.'),
  wear('wear-cupping', 'Cupping / scalloping (dips around tread)',
    'حفر صغيرة دايرة على النقشة',
    'Likely worn dampers, imbalance, loose/worn bearings or ' +
    'suspension joints letting the wheel bounce (generic).',
    'Test dampers, balance, bearing play and joints; rotating ' +
    'alone does not fix the cause and noise often stays.'),
  wear('wear-feathering', 'Feathering (saw-tooth tread blocks)',
    'النقشة ولات بحال المنشار',
    'Likely toe misalignment scrubbing blocks sideways — feel a ' +
    'sharp edge one way, smooth the other (generic).',
    'Check toe and steering/suspension play, then align; ' +
    'feathered tyres may stay noisy even after correction.'),
  wear('wear-flat-spot', 'Flat spot / one worn patch',
    'بلاصة وحدة مسطحة ومتآكلة',
    'Likely locked-wheel skid, long storage standing, brake ' +
    'drag/grab on that corner, or ABS fault (generic).',
    'Check that brake and ABS live data; a deep flat spot or ' +
    'exposed cord means replacement, not rotation.')
];

/* ---------------- rotation patterns (generic, manual first) ---------------- */

function rot(id, en, darija, note) {
  return { id: id, en: en, darija: darija, note: note };
}

var ROTATION = [
  rot('rotation-manual-first', 'Manual first — rotation is not universal',
    'الدليل هو الأول قبل تدوير العجلات',
    'GENERIC—VERIFY: some makers forbid rotation, some specify ' +
    'front-to-rear only, and TPMS relearn may be needed after. ' +
    'Interval and pattern only from the manual for the exact car; ' +
    'patterns below are generic orientation.'),
  rot('rotation-fwd', 'Front-wheel drive (generic pattern)',
    'تدوير العجلات في الدفع الأمامي',
    'Generic FWD idea: driven fronts wear fastest; a common ' +
    'pattern moves fronts straight back and crosses rears to the ' +
    'front. Only if the manual allows and tyres are not ' +
    'directional/staggered.'),
  rot('rotation-rwd', 'Rear-wheel drive (generic pattern)',
    'تدوير العجلات في الدفع الخلفي',
    'Generic RWD idea: driven rears wear fastest; a common ' +
    'pattern moves rears straight forward and crosses fronts to ' +
    'the rear. Only if the manual allows and tyres are not ' +
    'directional/staggered.'),
  rot('rotation-awd', 'All-wheel drive — tread depth matching',
    'الدفع الرباعي خاص العجلات يكونو متقاربين',
    'GENERIC—VERIFY: AWD/4WD systems can be damaged by large ' +
    'rolling-circumference differences between axles. Keep four ' +
    'matched tyres, rotate as the manual says, and measure tread ' +
    'depths before fitting one new tyre with three worn ones.'),
  rot('rotation-directional', 'Directional tyres — same side only',
    'العجلات الاتجاهية كتبقى في نفس الجهة',
    'Directional tread (rotation arrow on sidewall) must roll ' +
    'the marked way (generic): front-to-rear on the same side ' +
    'only, unless remounted on the rim. Asymmetric tyres have ' +
    'an OUTSIDE marking instead — mount that side out.'),
  rot('rotation-staggered', 'Staggered sizes — front/rear differ',
    'المقاسات مختلفة قدام وورا',
    'Different front/rear sizes cannot swap axles (generic): at ' +
    'most side-to-side if not directional and the manual allows. ' +
    'Never fit the wider rear size on the front to “rotate”.')
];

/* ---------------- TPMS ---------------- */

function tpms(id, en, darija, note) {
  return { id: id, en: en, darija: darija, note: note };
}

var TPMS = [
  tpms('tpms-direct', 'Direct TPMS — sensor in each wheel',
    'حساس ضغط مباشر داخل كل عجلة',
    'Generic: a pressure sensor/transmitter in each wheel (often ' +
    'on the valve) reports real pressure. Shows which tyre is low ' +
    'on many cars. Sensors are coded to the car; a flashing then ' +
    'steady warning often means system/sensor fault — verify in ' +
    'the manual.'),
  tpms('tpms-indirect', 'Indirect TPMS — via ABS wheel speeds',
    'نظام ضغط غير مباشر عبر حساسات ABS',
    'Generic: no pressure sensors; the car infers a soft tyre ' +
    'from wheel-speed differences. It cannot show real pressure, ' +
    'needs a reset/initialisation after pressure changes or ' +
    'rotation, and can miss all four going soft together.'),
  tpms('tpms-relearn', 'Relearn / reset after work (generic concepts)',
    'إعادة تعليم النظام بعد الخدمة',
    'GENERIC—VERIFY exact procedure: concepts are (1) set all ' +
    'pressures cold to placard, (2) start the reset/relearn in ' +
    'the menu or with a TPMS tool as the manual says, (3) drive ' +
    'as instructed until the lamp goes out / values appear. ' +
    'New sensor IDs may need programming/cloning with a tool.'),
  tpms('tpms-battery', 'Sensor battery life',
    'بطارية حساس الضغط عندها عمر محدود',
    'Generic: sealed sensor batteries typically last about ' +
    '5–10 years and are not replaceable — the sensor is renewed. ' +
    'A dead sensor gives a system fault, not a low-pressure ' +
    'warning; plan sensors with tyre changes on old cars.'),
  tpms('tpms-valve-rubber', 'Valve: rubber snap-in',
    'صمام مطاطي عادي',
    'Generic: pull-through rubber valve for non-TPMS wheels; ' +
    'renew with every tyre change as generic practice. Not a ' +
    'substitute for a TPMS sensor valve where one is specified.'),
  tpms('tpms-valve-metal', 'Valve: metal clamp-in / TPMS valve',
    'صمام معدني ديال حساس الضغط',
    'Generic: clamp-in metal valves and TPMS sensor valves need ' +
    'the correct service kit (seal, nut, core, cap) and the ' +
    'maker torque — overtightening cracks sensors, undertight ' +
    'leaks. Aluminium caps can seize on brass stems; use the ' +
    'specified cap type.'),
  tpms('tpms-service', 'Tyre-change TPMS service',
    'خدمة حساس الضغط عند تبديل العجلة',
    'Generic workshop care: note sensor position, break the bead ' +
    'away from the sensor, renew service-kit seals, check sensor ' +
    'ID/battery with a tool where available, and confirm the ' +
    'warning lamp is out after relearn before handover.')
];

/* ---------------- seasons / runflat / spares ---------------- */

function season(id, en, darija, note) {
  return { id: id, en: en, darija: darija, note: note };
}

var SEASONS = [
  season('season-summer', 'Summer tyres',
    'عجلات الصيف',
    'Generic: best warm/wet grip and steering feel; compound ' +
    'hardens and grip falls in cold/snow. Not a winter tyre even ' +
    'with deep tread.'),
  season('season-winter', 'Winter tyres (3PMSF)',
    'عجلات الشتاء بالثلج',
    'Generic: softer cold compound, many sipes, 3PMSF symbol for ' +
    'tested snow grip. Fit a full set of four; tread below about ' +
    '4 mm loses snow performance fast (generic guidance). Check ' +
    'speed-symbol rules and local winter law — GENERIC—VERIFY.'),
  season('season-allseason', 'All-season tyres',
    'عجلات جميع الفصول',
    'Generic compromise: many carry 3PMSF and are legal where ' +
    'winter tyres are required (verify local law), but peak ' +
    'summer and peak snow performance are below dedicated tyres. ' +
    'M+S alone is not the same as 3PMSF.'),
  season('season-runflat', 'Runflat tyres — cautions',
    'عجلات رن فلات خاصها الحذر',
    'GENERIC—VERIFY maker rules: runflats can drive deflated ' +
    'only a limited distance/speed, need TPMS working to warn ' +
    'the driver, usually need special rims/fitting care, and ' +
    'after running flat many makers require replacement — a ' +
    'runflat that looks fine outside can be destroyed inside. ' +
    'Do not mix runflat and normal tyres on an axle.'),
  season('spare-full', 'Spare: full-size',
    'عجلة احتياطية كاملة',
    'Generic: same size as road tyres; check its pressure and ' +
    'DOT age too — an old unused spare ages. If it joins rotation ' +
    'only as the manual allows.'),
  season('spare-space-saver', 'Spare: space-saver (temporary)',
    'عجلة احتياطية صغيرة مؤقتة',
    'Generic limits: reduced maximum speed and distance are ' +
    'printed on the wheel/tyre and in the manual (often about ' +
    '80 km/h) — GENERIC—VERIFY, obey the printed limit. Check ' +
    'pressure (often much higher than road tyres), bolt seat/' +
    'length, and never use two space-savers.'),
  season('spare-repair-kit', 'Spare: sealant + compressor repair kit',
    'عدة إصلاح الثقب بالسائل والكومبريسور',
    'Generic limits: only for small tread punctures, not sidewall ' +
    'damage, big cuts or a tyre driven flat. Sealant has an ' +
    'expiry date, can affect TPMS sensors, and the tyre still ' +
    'needs professional inspection/replacement after — drive ' +
    'gently and obey the kit speed/distance limits.')
];

/* ---------------- checklist ---------------- */

function check(id, en, darija) {
  return { id: id, en: en, darija: darija };
}

var CHECKS = [
  check('check-size', 'Size / load / speed match placard for all four',
    'المقاس والحمل والسرعة مطابقين للملصق'),
  check('check-pressure-cold', 'Cold pressures set to placard (incl. spare)',
    'الضغط مضبوط والعجلات باردين'),
  check('check-tread', 'Tread depth measured, lowest reading recorded',
    'عمق النقشة مقاس ومسجل'),
  check('check-dot', 'DOT age checked on all tyres incl. spare',
    'تاريخ DOT متشاف في كل العجلات'),
  check('check-wear', 'Wear pattern inspected (edges/centre/cupping)',
    'نمط التآكل متشاف'),
  check('check-damage', 'Sidewalls/beads checked: cuts, bulges, cracks',
    'الجوانب متشافة من القطع والانتفاخ'),
  check('check-valves', 'Valves/caps sound, no slow leak at stems',
    'الصمامات والأغطية سليمين'),
  check('check-tpms', 'TPMS lamp out after reset/relearn drive',
    'ضوء TPMS طافي بعد إعادة التعليم'),
  check('check-torque', 'Wheel torque to manual Nm, star pattern',
    'براغي العجلة مشدودة بعزم الدليل'),
  check('check-retorque', 'Re-torque reminder given where manual requires',
    'تذكير بإعادة الشد إذا طلب الدليل'),
  check('check-direction', 'Directional arrows / OUTSIDE marks correct',
    'أسهم الاتجاه وعلامة الخارج صحيحة'),
  check('check-spare-kit', 'Spare or repair kit present, in date, usable',
    'الاحتياطية ولا عدة الإصلاح موجودة وصالحة')
];

/* ---------------- safety ---------------- */

var SAFETY = [
  { id: 'safety-placard', darija: 'المقاس والضغط من ملصق الطوموبيل والدليل',
    en: 'Size, load index, speed symbol and pressure only from ' +
      'the placard / official manual for the exact car — this ' +
      'guide is GENERIC—VERIFY, not OEM.' },
  { id: 'safety-damage', darija: 'الانتفاخ ولا القطع في الجانب يعني التبديل',
    en: 'Bulge, deep cut, exposed cord or bead damage = replace ' +
      'the tyre; do not repair sidewall damage.' },
  { id: 'safety-underinflated', darija: 'المشي بضغط ناقص كيدمر العجلة من الداخل',
    en: 'A tyre driven badly under-inflated can be destroyed ' +
      'inside while looking fine outside — demount and inspect ' +
      'before reuse.' },
  { id: 'safety-torque', darija: 'عزم البراغي غير من الدليل الرسمي',
    en: 'Wheel torque exact Nm only from the official manual; ' +
      'finish with a torque wrench in a star pattern.' },
  { id: 'safety-axle-match', darija: 'ما تخلطش عجلات مختلفة في نفس المحور',
    en: 'Do not mix sizes, runflat with normal, or very different ' +
      'tread depths on one axle; AWD needs matched circumference.' },
  { id: 'safety-inflation', darija: 'النفخ خطير إذا كانت العجلة متضررة',
    en: 'Inflating a damaged tyre/rim can burst it — cage or ' +
      'stand clear, never exceed sidewall/rim maximum pressure.' }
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

var SPEED_BY_SYM = {};
SPEED_SYMBOLS.forEach(function (s) { SPEED_BY_SYM[s.sym] = s.kmh; });
var LOAD_BY_LI = {};
LOAD_INDEX.forEach(function (l) { LOAD_BY_LI[l.li] = l.kg; });

/* parseTyreSize(str) -> {width, aspect, rim, load, speed, construction}
   Accepts "205/55 R16 91V", "205/55R16", "205/55 ZR16 91 W",
   optional P/LT prefix and XL suffix. load/speed null when absent.
   Null for junk or implausible values. */
function parseTyreSize(str) {
  if (typeof str !== 'string') return null;
  var s = str.trim().toUpperCase().replace(/\s+/g, ' ');
  if (!s || s.length > 40) return null;
  var m = s.match(/^(?:P|LT)?\s*(\d{3})\/(\d{2})\s*(ZR|R|D|B)?\s*(\d{2}(?:\.\d)?)(?:\s*(\d{2,3})(?:\s*([A-Z]))?)?(?:\s*(XL|RF|REINFORCED))?$/);
  if (!m) return null;
  var width = Number(m[1]), aspect = Number(m[2]);
  var rim = Number(m[4]);
  var load = m[5] ? Number(m[5]) : null;
  var speed = m[6] || null;
  if (width < 125 || width > 395 || width % 5 !== 0) return null;
  if (aspect < 25 || aspect > 85 || aspect % 5 !== 0) return null;
  if (rim < 10 || rim > 24) return null;
  if (load !== null && (load < 60 || load > 130)) return null;
  if (speed !== null && !SPEED_BY_SYM[speed]) return null;
  return {
    width: width, aspect: aspect, rim: rim,
    load: load, speed: speed,
    construction: m[3] || 'R'
  };
}

function normalizeSize(size) {
  if (typeof size === 'string') return parseTyreSize(size);
  if (size && typeof size === 'object') {
    var w = parseNum(size.width), a = parseNum(size.aspect), r = parseNum(size.rim);
    if (w == null || a == null || r == null) return null;
    return parseTyreSize(w + '/' + a + 'R' + r +
      (size.load ? ' ' + size.load + (size.speed || '') : ''));
  }
  return null;
}

function formatSize(size) {
  var p = normalizeSize(size);
  if (!p) return '';
  return p.width + '/' + p.aspect + ' ' + p.construction + p.rim +
    (p.load ? ' ' + p.load + (p.speed || '') : '');
}

function sidewallMm(size) {
  var p = normalizeSize(size);
  if (!p) return null;
  return round1(p.width * p.aspect / 100);
}

function tyreDiameterMm(size) {
  var p = normalizeSize(size);
  if (!p) return null;
  return round1(p.rim * 25.4 + 2 * p.width * p.aspect / 100);
}

function circumferenceMm(size) {
  var d = tyreDiameterMm(size);
  if (d == null) return null;
  return round1(Math.PI * d);
}

function revsPerKm(size) {
  var c = circumferenceMm(size);
  if (c == null || c <= 0) return null;
  return round1(1000000 / c);
}

/* compareSizes(a, b): b fitted instead of a. Positive diffPct means
   b is taller: at the same indicated speed the car really goes
   faster, gearing gets longer, clearance shrinks. Generic math on
   nominal sizes only — real tyres vary by maker, load and wear. */
function compareSizes(a, b) {
  var pa = normalizeSize(a), pb = normalizeSize(b);
  if (!pa || !pb) return null;
  var da = tyreDiameterMm(pa), db = tyreDiameterMm(pb);
  var diffMm = round1(db - da);
  var diffPct = round2((db - da) / da * 100);
  var actual = round1(100 * db / da);
  var absPct = Math.abs(diffPct);
  var verdict = absPct <= 1.5 ? 'close'
    : absPct <= 3 ? 'caution' : 'large-change';
  var note = 'GENERIC—VERIFY: nominal-size math only. ' +
    (diffPct > 0
      ? 'Taller tyre: real speed is higher than indicated (about ' +
        actual + ' km/h real at 100 indicated), gearing longer, ' +
        'arch/steering clearance smaller.'
      : diffPct < 0
        ? 'Shorter tyre: real speed is lower than indicated (about ' +
          actual + ' km/h real at 100 indicated), gearing shorter, ' +
          'ground clearance smaller.'
        : 'Same nominal diameter: speedometer effect about zero.') +
    ' Approved sizes only from placard/manual/registration; ' +
    'load index and speed symbol must not drop below specification.';
  return {
    a: pa, b: pb,
    diameterAMm: da, diameterBMm: db,
    circumferenceAMm: circumferenceMm(pa),
    circumferenceBMm: circumferenceMm(pb),
    revsPerKmA: revsPerKm(pa), revsPerKmB: revsPerKm(pb),
    diffMm: diffMm, diffPct: diffPct,
    actualAtIndicated100: actual,
    speedoErrorPct: diffPct,
    verdict: verdict, note: note
  };
}

/* dotAge(dotCode, nowDate) -> {week, year, ageYears, code, guidance}
   Accepts "2319" or a full DOT string ending in the 4 digits.
   Rejects week 00 or >53 and future manufacture dates. */
function dotAge(dotCode, nowDate) {
  if (dotCode == null) return null;
  var s = String(dotCode).trim().toUpperCase();
  var m = /^\d{4}$/.test(s) ? s.match(/^(\d{2})(\d{2})$/)
    : (s.indexOf('DOT') !== -1
      ? s.match(/(?:^|\s)(\d{2})(\d{2})$/) : null);
  if (!m) return null;
  var week = Number(m[1]), yy = Number(m[2]);
  if (week < 1 || week > 53) return null;
  var year = 2000 + yy;
  var now = nowDate instanceof Date ? nowDate
    : (nowDate != null ? new Date(nowDate) : new Date());
  if (isNaN(now.getTime())) return null;
  var made = Date.UTC(year, 0, 1) + (week - 1) * 7 * 86400000;
  var ageMs = now.getTime() - made;
  if (ageMs < 0) return null;
  var ageYears = round1(ageMs / (365.25 * 86400000));
  var guidance = ageYears >= 10
    ? 'About 10+ years: many makers advise replacement regardless ' +
      'of tread (GENERIC—VERIFY maker/manual).'
    : ageYears >= 6
      ? 'Over about 6 years: close inspection for cracking/damage; ' +
        'plan replacement (GENERIC—VERIFY maker/manual).'
      : ageYears >= 5
        ? 'Over about 5 years: inspect closely every year ' +
          '(GENERIC—VERIFY maker/manual).'
        : 'Under about 5 years: normal inspection for damage, ' +
          'cracking and wear (GENERIC—VERIFY).';
  return {
    week: week, year: year, ageYears: ageYears,
    code: m[1] + m[2], guidance: guidance
  };
}

function loadIndexKg(li) {
  var n = parseNum(li);
  if (n == null || Math.floor(n) !== n) return null;
  return LOAD_BY_LI[n] != null ? LOAD_BY_LI[n] : null;
}

function speedSymbolKmh(sym) {
  if (typeof sym !== 'string') return null;
  var s = sym.trim().toUpperCase();
  return SPEED_BY_SYM[s] != null ? SPEED_BY_SYM[s] : null;
}

/* pressureTempCorrect(bar, fromC, toC)
   Ideal-gas approximation, GENERIC—VERIFY: absolute pressure
   (gauge + 1.013 bar) scales with absolute temperature (K).
   Answers: pressure set to `bar` at fromC reads what at toC?
   Always finish by setting placard pressure cold. */
function pressureTempCorrect(bar, fromC, toC) {
  var p = parseNum(bar), f = parseNum(fromC), t = parseNum(toC);
  if (p == null || f == null || t == null) return null;
  if (p < 0 || p > 10 || f < -50 || f > 80 || t < -50 || t > 80) return null;
  var abs = (p + 1.013) * (t + 273.15) / (f + 273.15);
  return round2(abs - 1.013);
}

/* treadVerdict(mm) — NL/EU legal minimum 1.6 mm (GENERIC—VERIFY
   local law); wet grip already poor near the limit. */
function treadVerdict(mm) {
  var n = parseNum(mm);
  if (n == null || n < 0 || n > 25) {
    return { code: 'unknown', label: '— enter tread depth in mm' };
  }
  if (n < 1.6) return { code: 'illegal',
    label: 'Below 1.6 mm — illegal in NL/EU, replace now ' +
      '(GENERIC—VERIFY local law)' };
  if (n < 3) return { code: 'warn',
    label: 'Legal but worn — wet grip poor, plan replacement soon ' +
      '(GENERIC—VERIFY)' };
  return { code: 'ok',
    label: 'Above 3 mm — serviceable tread, keep measuring ' +
      '(GENERIC—VERIFY)' };
}

/* ---------------- state (local only) ---------------- */

var CHECK_BY_ID = {};
CHECKS.forEach(function (c) { CHECK_BY_ID[c.id] = c; });

function emptyState() {
  return {
    version: 1, sizeA: '', sizeB: '', dot: '',
    pressureBar: null, fromC: null, toC: null, treadMm: null,
    checks: {}, notes: ''
  };
}

function cleanSize(v) {
  var p = typeof v === 'string' ? parseTyreSize(v) : null;
  return p ? formatSize(p) : '';
}

function cleanDot(v) {
  if (v == null) return '';
  var s = cleanText(v, 30).toUpperCase();
  var m = /^\d{4}$/.test(s) ? s.match(/^(\d{2})(\d{2})$/)
    : (s.indexOf('DOT') !== -1
      ? s.match(/(?:^|\s)(\d{2})(\d{2})$/) : null);
  if (!m) return '';
  var week = Number(m[1]);
  return (week >= 1 && week <= 53) ? m[1] + m[2] : '';
}

function cleanRange(v, lo, hi) {
  var n = parseNum(v);
  if (n == null || n < lo || n > hi) return null;
  return round2(n);
}

function sanitizeState(raw) {
  var out = emptyState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  out.sizeA = cleanSize(raw.sizeA);
  out.sizeB = cleanSize(raw.sizeB);
  out.dot = cleanDot(raw.dot);
  out.pressureBar = cleanRange(raw.pressureBar, 0, 10);
  out.fromC = cleanRange(raw.fromC, -50, 80);
  out.toC = cleanRange(raw.toC, -50, 80);
  out.treadMm = cleanRange(raw.treadMm, 0, 25);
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
  var cmp = compareSizes(s.sizeA, s.sizeB);
  var dot = dotAge(s.dot);
  var press = pressureTempCorrect(s.pressureBar, s.fromC, s.toC);
  var lines = [];
  lines.push('MecanoData — Tyres, wheels & TPMS (GENERIC—VERIFY — NOT OEM)');
  lines.push('Size, load, speed, pressure, rotation, relearn and ' +
    'wheel torque only from the placard / official manual for ' +
    'this exact car.');
  lines.push('');
  lines.push('Size A: ' + (s.sizeA || '—') +
    (s.sizeA ? ' (diameter ' + tyreDiameterMm(s.sizeA) + ' mm, ' +
      revsPerKm(s.sizeA) + ' rev/km)' : ''));
  lines.push('Size B: ' + (s.sizeB || '—') +
    (s.sizeB ? ' (diameter ' + tyreDiameterMm(s.sizeB) + ' mm, ' +
      revsPerKm(s.sizeB) + ' rev/km)' : ''));
  lines.push('Compare B vs A: ' + (cmp
    ? cmp.diffMm + ' mm (' + cmp.diffPct + '%), about ' +
      cmp.actualAtIndicated100 + ' km/h real at 100 indicated'
    : '— enter both sizes'));
  lines.push('DOT: ' + (dot
    ? dot.code + ' = week ' + dot.week + ' of ' + dot.year +
      ', about ' + dot.ageYears + ' years old. ' + dot.guidance
    : '— not entered'));
  lines.push('Pressure temp correction (generic ideal-gas): ' +
    (press == null ? '—'
      : s.pressureBar + ' bar at ' + s.fromC + ' °C reads about ' +
        press + ' bar at ' + s.toC + ' °C'));
  lines.push('Tread: ' + (s.treadMm == null ? '—' : s.treadMm + ' mm') +
    ' (' + treadVerdict(s.treadMm).label + ')');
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
  SIZE_PARTS.forEach(function (it) { push('size', it, it.en + ' ' + it.note); });
  LOAD_INDEX.forEach(function (it) { push('load', it); });
  SPEED_SYMBOLS.forEach(function (it) { push('speed', it); });
  TOPICS.forEach(function (it) { push('topic', it, it.en + ' ' + it.note); });
  WEAR_PATTERNS.forEach(function (it) {
    push('wear', it, it.en + ' ' + it.cause + ' ' + it.next);
  });
  ROTATION.forEach(function (it) { push('rotation', it, it.en + ' ' + it.note); });
  TPMS.forEach(function (it) { push('tpms', it, it.en + ' ' + it.note); });
  SEASONS.forEach(function (it) { push('season', it, it.en + ' ' + it.note); });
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
    var raw = lsRaw(TYRES_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(TYRES_KEY, JSON.stringify(sanitizeState(state)));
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
  return '<div class="card" data-tyres19-item="' + esc(it.id) + '">' +
    '<p><strong>' + esc(it.en) + '</strong></p>' + darijaHtml(it.darija) +
    bodyHtml + '</div>';
}

/* renderTyres19(el) — parent integrates the tab; defensive, local only. */
function renderTyres19(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var sizeHtml = SIZE_PARTS.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');

  var loadHtml = '<div class="row">' + LOAD_INDEX.map(function (it) {
    return '<span class="badge" data-tyres19-item="' + esc(it.id) +
      '" title="' + esc(it.darija) + '">' + it.li + ' = ' + it.kg +
      ' kg</span>';
  }).join('') + '</div><p class="muted">Kg per tyre at specified ' +
    'pressure (generic table). Never below the placard load index.</p>';

  var speedHtml = '<div class="row">' + SPEED_SYMBOLS.map(function (it) {
    return '<span class="badge" data-tyres19-item="' + esc(it.id) +
      '" title="' + esc(it.darija) + '">' + esc(it.sym) + ' = ' +
      it.kmh + ' km/h</span>';
  }).join('') + '</div><p class="muted">Maximum speed capability ' +
    'under maker conditions (generic table).</p>';

  var topicHtml = TOPICS.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');

  var wearHtml = WEAR_PATTERNS.map(function (it) {
    return cardHtml(it,
      '<p class="muted"><strong>Likely cause:</strong> ' + esc(it.cause) +
      '</p><p class="muted"><strong>Next check:</strong> ' +
      esc(it.next) + '</p>');
  }).join('');

  var rotationHtml = ROTATION.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');

  var tpmsHtml = TPMS.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');

  var seasonHtml = SEASONS.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');

  var checkHtml = CHECKS.map(function (it) {
    return '<div class="card" data-tyres19-item="' + esc(it.id) + '">' +
      '<label><input type="checkbox" data-tyres19-check="' + esc(it.id) +
      '"' + (state.checks[it.id] ? ' checked' : '') + '> <strong>' +
      esc(it.en) + '</strong></label>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (it) {
    return '<div class="card" data-tyres19-item="' + esc(it.id) + '">' +
      '<p>⚠️ ' + esc(it.en) + '</p>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  function textInput(field, label, value, ph) {
    return '<label>' + label + '<input type="text" maxlength="30" ' +
      'data-tyres19-field="' + field + '" value="' + esc(value) +
      '" placeholder="' + ph + '"></label>';
  }
  function numInput(field, label, value, ph) {
    return '<label>' + label +
      '<input type="number" inputmode="decimal" step="0.1" ' +
      'data-tyres19-field="' + field + '" value="' +
      esc(value == null ? '' : value) + '" placeholder="' + ph +
      '"></label>';
  }

  el.innerHTML =
    '<div class="card"><h3>🛞 Tyres, wheels &amp; TPMS</h3>' +
    '<p><span class="badge warnb">GENERIC—VERIFY — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Generic tyre guide only — not OEM data. ' +
    '<strong>Size, load, speed, pressure, rotation, TPMS relearn ' +
    'and wheel torque only from the placard / official manual ' +
    'for the exact car.</strong> Saved on this device only.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-tyres19-search placeholder="e.g. TPMS, cupping, ضغط">' +
    '</label>' +
    '<p class="muted" data-tyres19-msg role="status" ' +
    'aria-live="polite"></p></div>' +

    '<div class="card"><h3>🔢 Reading a tyre size</h3>' + sizeHtml + '</div>' +
    '<div class="card"><h3>🏋️ Load index (kg per tyre)</h3>' + loadHtml + '</div>' +
    '<div class="card"><h3>🏁 Speed symbols (km/h)</h3>' + speedHtml + '</div>' +

    '<div class="card"><h3>🧮 Calculators</h3>' +
    '<div class="row">' +
    textInput('sizeA', 'Size A (fitted now)', state.sizeA, '205/55 R16 91V') +
    textInput('sizeB', 'Size B (compare)', state.sizeB, '225/45 R17 94W') +
    '</div><p data-tyres19-compare-result></p>' +
    '<div class="row">' +
    textInput('dot', 'DOT last 4 digits (WWYY)', state.dot, '2319') +
    numInput('treadMm', 'Tread depth (mm)', state.treadMm, 'e.g. 3.2') +
    '</div><p data-tyres19-dot-result></p>' +
    '<p data-tyres19-tread-result></p>' +
    '<p class="muted">Pressure temperature correction uses an ' +
    'ideal-gas approximation — GENERIC—VERIFY; always set the ' +
    'placard pressure cold.</p><div class="row">' +
    numInput('pressureBar', 'Pressure (bar)', state.pressureBar, 'e.g. 2.5') +
    numInput('fromC', 'Set at (°C)', state.fromC, 'e.g. 20') +
    numInput('toC', 'Reads at (°C)', state.toC, 'e.g. 0') +
    '</div><p data-tyres19-pressure-result></p></div>' +

    '<div class="card"><h3>📏 DOT, tread, pressure &amp; torque</h3>' +
    topicHtml + '</div>' +
    '<div class="card"><h3>🩺 Uneven wear diagnosis</h3>' + wearHtml + '</div>' +
    '<div class="card"><h3>🔄 Rotation patterns</h3>' + rotationHtml + '</div>' +
    '<div class="card"><h3>📡 TPMS &amp; valves</h3>' + tpmsHtml + '</div>' +
    '<div class="card"><h3>❄️ Seasons, runflat &amp; spares</h3>' +
    seasonHtml + '</div>' +
    '<div class="card"><h3>✅ Checklist</h3>' +
    '<p class="muted">Tick what is done; ticks go into the copied ' +
    'summary.</p>' + checkHtml + '</div>' +
    '<div class="card"><h3>⚠️ Safety</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes<input type="text" maxlength="500" ' +
    'data-tyres19-field="notes" value="' + esc(state.notes) +
    '" placeholder="e.g. pressures found, tread per corner"></label>' +
    '<div class="btnrow">' +
    '<button type="button" data-tyres19-copy>Copy summary</button>' +
    '<button type="button" data-tyres19-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-tyres19-preview>' + esc(summaryText(state)) +
    '</pre></details></div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-tyres19-msg]'); if (m) m.textContent = t; }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function refreshResults() {
    var cmp = compareSizes(state.sizeA, state.sizeB);
    var cEl = q('[data-tyres19-compare-result]');
    if (cEl) cEl.textContent = cmp
      ? 'Compare: A Ø ' + cmp.diameterAMm + ' mm (' + cmp.revsPerKmA +
        ' rev/km) → B Ø ' + cmp.diameterBMm + ' mm (' + cmp.revsPerKmB +
        ' rev/km); difference ' + cmp.diffMm + ' mm (' + cmp.diffPct +
        '%). ' + cmp.note
      : 'Compare: — enter two valid sizes, e.g. 205/55 R16 91V';
    var dot = dotAge(state.dot);
    var dEl = q('[data-tyres19-dot-result]');
    if (dEl) dEl.textContent = dot
      ? 'DOT ' + dot.code + ': week ' + dot.week + ' of ' + dot.year +
        ', about ' + dot.ageYears + ' years old. ' + dot.guidance
      : 'DOT: — enter the last 4 digits (WWYY), e.g. 2319';
    var tEl = q('[data-tyres19-tread-result]');
    if (tEl) tEl.textContent = 'Tread: ' +
      (state.treadMm == null ? '—' : state.treadMm + ' mm') + ' — ' +
      treadVerdict(state.treadMm).label;
    var press = pressureTempCorrect(state.pressureBar, state.fromC, state.toC);
    var pEl = q('[data-tyres19-pressure-result]');
    if (pEl) pEl.textContent = press == null
      ? 'Pressure: — enter bar and both temperatures'
      : 'Pressure: ' + state.pressureBar + ' bar at ' + state.fromC +
        ' °C reads about ' + press + ' bar at ' + state.toC +
        ' °C (generic ideal-gas approximation).';
    var pre = q('[data-tyres19-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  Array.prototype.forEach.call(el.querySelectorAll('[data-tyres19-field]'),
    function (input) {
      input.addEventListener('input', function () {
        var field = input.getAttribute('data-tyres19-field');
        if (field === 'sizeA' || field === 'sizeB') {
          state[field] = cleanSize(input.value);
        } else if (field === 'dot') {
          state.dot = cleanDot(input.value);
        } else if (field === 'notes') {
          state.notes = cleanText(input.value, 500);
        } else if (field === 'pressureBar') {
          state.pressureBar = cleanRange(input.value, 0, 10);
        } else if (field === 'treadMm') {
          state.treadMm = cleanRange(input.value, 0, 25);
        } else {
          state[field] = cleanRange(input.value, -50, 80);
        }
        persist();
        refreshResults();
      });
    });

  Array.prototype.forEach.call(el.querySelectorAll('[data-tyres19-check]'),
    function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-tyres19-check');
        if (!CHECK_BY_ID[id]) return;
        if (box.checked) state.checks[id] = true;
        else delete state.checks[id];
        persist();
        refreshResults();
      });
    });

  var search = q('[data-tyres19-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(el.querySelectorAll('[data-tyres19-item]'),
      function (node) {
        var on = !!hits[node.getAttribute('data-tyres19-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80) ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-tyres19-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-tyres19-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderTyres19(el);
  });
}

var api = {
  renderTyres19: renderTyres19,
  SIZE_PARTS: SIZE_PARTS,
  LOAD_INDEX: LOAD_INDEX,
  SPEED_SYMBOLS: SPEED_SYMBOLS,
  TOPICS: TOPICS,
  WEAR_PATTERNS: WEAR_PATTERNS,
  ROTATION: ROTATION,
  TPMS: TPMS,
  SEASONS: SEASONS,
  CHECKS: CHECKS,
  SAFETY: SAFETY,
  TYRES_KEY: TYRES_KEY,
  GENERIC: GENERIC,
  parseTyreSize: parseTyreSize,
  formatSize: formatSize,
  sidewallMm: sidewallMm,
  tyreDiameterMm: tyreDiameterMm,
  circumferenceMm: circumferenceMm,
  revsPerKm: revsPerKm,
  compareSizes: compareSizes,
  dotAge: dotAge,
  loadIndexKg: loadIndexKg,
  speedSymbolKmh: speedSymbolKmh,
  pressureTempCorrect: pressureTempCorrect,
  treadVerdict: treadVerdict,
  sanitizeState: sanitizeState,
  searchItems: searchItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoTyres19 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
