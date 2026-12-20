'use strict';
/* MecanoData ac18 (v18) — LOCAL ONLY, no network, nothing sent anywhere.
   ❄️ AC & climate generic data (GENERIC — NOT OEM).
   Refrigerants, manifold-gauge interpretation, superheat/subcooling
   calculators, leak detection and common-fault checks. Every value here
   is GENERIC—VERIFY: typical workshop ranges only, never a substitute
   for the official manual for the exact car. In particular there are
   NO charge weights in this module: charge weight only from the
   under-bonnet label or the official manual for this exact car.
   State lives in localStorage key mecano_ac18_v1 (this device only).
   Pure helpers first (tested in Node by test-ac18.mjs); DOM rendering
   is defensive (guarded localStorage, esc() on all user text). */
(function () {

var AC_KEY = 'mecano_ac18_v1';

/* ---------------- refrigerant data (GENERIC — NOT OEM) ----------------
   gwp = global-warming potential, CO2 = 1 (generic published values,
   exact figure depends on the assessment used — GENERIC—VERIFY).
   pressures = generic-typical running ranges on a warm day; they move
   a lot with ambient temperature, engine speed, fan and load.
   darija = simple Moroccan Darija gloss (Arabic script) for Mohamed. */

var REFRIGERANTS = [
  {
    id: 'r134a', name: 'R134a', darija: 'غاز الكليما القديم R134a',
    gwp: 1430, gwpText: 'GWP about 1430 (GENERIC—VERIFY)',
    pressures: 'Generic-typical running, warm day: low side about ' +
      '2.0–3.5 bar, high side about 12–18 bar (GENERIC—VERIFY — ' +
      'moves with ambient temperature, rpm, fan and load).',
    oil: 'Usually PAG oil (generic-typical; some systems POE). Exact ' +
      'oil type/viscosity and amount only from the label/manual — ' +
      'PAG absorbs moisture fast, keep the container sealed.',
    legal: 'F-gas in NL/EU: recovery, charging and leak repair only ' +
      'by certified persons/companies (NL: F-gassen/STEK ' +
      'certification); venting to air is illegal; keep records where ' +
      'required. Being phased down — price/availability tightening.',
    safety: 'Never mix refrigerants or top up an unknown gas. ' +
      'Frostbite risk from liquid; decomposition products are toxic ' +
      'near flame/very hot surfaces.'
  },
  {
    id: 'r1234yf', name: 'R1234yf', darija: 'غاز الكليما الجديد R1234yf',
    gwp: 1, gwpText: 'GWP below 1 to about 4 depending on assessment ' +
      '(GENERIC—VERIFY)',
    pressures: 'Generic-typical running, warm day: low side about ' +
      '2.0–3.5 bar, high side about 12–18 bar — close to R134a ' +
      '(GENERIC—VERIFY — moves with ambient, rpm, fan and load). ' +
      'Different service couplers from R134a on purpose.',
    oil: 'Usually PAG oil specified for R1234yf systems (generic-' +
      'typical, e.g. ND-type oils); exact oil only from the ' +
      'label/manual. Do not assume R134a oil is approved.',
    legal: 'F-gas rules in NL/EU still apply to handling: certified ' +
      'persons/companies, recovery equipment suitable for R1234yf, ' +
      'no venting. Standard in most new EU cars since about 2017 ' +
      '(GENERIC—VERIFY for the exact car).',
    safety: 'Mildly flammable (A2L): no ignition sources, ventilate, ' +
      'use equipment rated for R1234yf. Never mix refrigerants — ' +
      'R134a in an R1234yf car (or the reverse) is wrong and may be ' +
      'illegal; identify the gas before recovery if in doubt.'
  },
  {
    id: 'r744', name: 'R744 (CO2)', darija: 'غاز ثاني أكسيد الكربون R744',
    gwp: 1, gwpText: 'GWP = 1 (it is CO2 itself)',
    pressures: 'Much higher pressures than R134a/R1234yf: ' +
      'generic-typical low side roughly 30–50 bar, high side ' +
      'roughly 80–130 bar depending on conditions (GENERIC—VERIFY). ' +
      'Normal R134a/R1234yf manifold gauges and hoses are NOT rated ' +
      'for this — dedicated R744 equipment only.',
    oil: 'Special PAG/POE oil specified for R744 systems (generic-' +
      'typical); exact oil only from the label/manual — CO2 is ' +
      'miscible with oil differently, do not substitute.',
    legal: 'Not an F-gas (GWP 1), so F-gas certification is not the ' +
      'issue — but NL/EU workplace pressure-equipment and safety ' +
      'rules apply, and only trained persons with R744-rated ' +
      'equipment should open the system (GENERIC—VERIFY locally).',
    safety: 'Very high pressure: never mix refrigerants, never use ' +
      'R134a/R1234yf fittings or gauges, and CO2 can displace oxygen ' +
      'in a pit/closed space — ventilate. Frostbite risk on release.'
  }
];

/* ---------------- manifold gauge interpretation ----------------
   Generic-typical bands for R134a / R1234yf ONLY (warm day, AC max,
   engine running, fan working): low side normal about 2.0–3.5 bar,
   high side normal about 12–18 bar. Ambient temperature changes
   everything — GENERIC—VERIFY against the manual and conditions.
   R744 runs at far higher pressures: these rows do NOT apply. */

function gauge(id, low, high, darija, cause, next) {
  return { id: id, low: low, high: high, darija: darija,
    cause: cause, next: next };
}

var GAUGE_READINGS = [
  gauge('gauge-normal-normal', 'normal', 'normal',
    'الضغط عادي من جوج جيهات',
    'Likely healthy charge and airflow (generic). If cooling is ' +
      'still weak, look at blend door, cabin filter, evaporator ' +
      'icing or sensor/control faults instead of adding gas.',
    'Check vent temperature, superheat/subcooling below, fan and ' +
      'recirculation flap before touching the charge.'),
  gauge('gauge-low-low', 'low', 'low',
    'الضغط ناقص من جوج جيهات',
    'Likely undercharged — usually a leak — or a weak/worn ' +
      'compressor that cannot build pressure (generic).',
    'Recover and weigh the charge against the under-bonnet label, ' +
      'leak-test, repair, then recharge by weight. Do not just top up.'),
  gauge('gauge-low-normal', 'low', 'normal',
    'الضغط الواطي ناقص والعالي عادي',
    'Likely slight undercharge or a restriction starting at the ' +
      'expansion valve/orifice or drier (generic).',
    'Check superheat (often high), temperature drop across the ' +
      'drier/filter, and frost patterns on lines.'),
  gauge('gauge-low-high', 'low', 'high',
    'الضغط الواطي ناقص والعالي زايد',
    'Likely a restriction: blocked expansion valve/orifice, ' +
      'blocked receiver-drier, kinked line — or a condenser fan/' +
      'airflow problem pushing the high side up (generic).',
    'Feel for a sharp temperature drop at the restriction, check ' +
      'condenser airflow/fan first, then valve/drier. Do not add gas.'),
  gauge('gauge-normal-low', 'normal', 'low',
    'الضغط الواطي عادي والعالي ناقص',
    'Likely weak compressor pumping or very cool ambient/low load ' +
      'making the high side look low (generic).',
    'Repeat on a warm day at raised rpm with AC max; compare ' +
      'compressor current/clutch and discharge temperature.'),
  gauge('gauge-normal-high', 'normal', 'high',
    'الضغط الواطي عادي والعالي زايد',
    'Likely poor condenser cooling (fan, blocked fins, debris), ' +
      'overcharge, or air/non-condensables in the system (generic).',
    'Check fan operation and condenser face first; if airflow is ' +
      'good, recover/weigh charge and evacuate properly.'),
  gauge('gauge-high-low', 'high', 'low',
    'الضغط الواطي زايد والعالي ناقص',
    'Classic weak compressor: it cannot pull the low side down or ' +
      'push the high side up — pressures drift toward equal ' +
      '(generic). Also check the clutch is really driving it.',
    'Verify clutch engagement/belt, then compressor pumping test ' +
      'per manual before condemning it.'),
  gauge('gauge-high-normal', 'high', 'normal',
    'الضغط الواطي زايد والعالي عادي',
    'Likely expansion valve stuck open / overfeeding, or high ' +
      'heat load with a weak compressor starting to show (generic).',
    'Check superheat (often near zero = floodback risk), valve ' +
      'bulb/sensor position, and evaporator airflow.'),
  gauge('gauge-high-high', 'high', 'high',
    'الضغط زايد من جوج جيهات',
    'Likely overcharge, condenser airflow failure, air in the ' +
      'system, or simply extreme ambient heat (generic). High-' +
      'pressure cut-out may cycle the compressor.',
    'Fix airflow/fan first, shade/cool the condenser and re-read; ' +
      'then recover and weigh the charge against the label.'),
  gauge('gauge-static-equal', 'static', 'static',
    'الضغط متساوي والموتور طافي',
    'Engine off and settled: both sides equalise — normal. Static ' +
      'pressure mainly follows ambient temperature and only proves ' +
      'some refrigerant is present, not that the charge is correct ' +
      '(generic).',
    'Never judge charge weight from static pressure. Recover and ' +
      'weigh, or run the system and use superheat/subcooling.'),
  gauge('gauge-fluctuating', 'fluctuating', 'fluctuating',
    'الضغط كيطلع وكيهبط',
    'Needles swinging: moisture freezing at the expansion valve, ' +
      'air in the system, faulty valve, or clutch/fan cycling ' +
      '(generic).',
    'Watch clutch and fan while reading; if icing is suspected, ' +
      'recover, replace drier, deep vacuum, recharge by weight.')
];

/* ---------------- leak detection methods ---------------- */

function leak(id, en, darija, how, limits, safety) {
  return { id: id, en: en, darija: darija, how: how,
    limits: limits, safety: safety };
}

var LEAK_METHODS = [
  leak('leak-electronic', 'Electronic leak detector (sniffer)',
    'جهاز كشف التسرب الإلكتروني',
    'Slowly trace joints, hoses, condenser, compressor shaft seal ' +
      'and evaporator drain with a detector rated for the exact ' +
      'refrigerant; still air, probe below joints (most refrigerant ' +
      'vapours are heavier than air).',
    'Wind and workshop solvents/brake cleaner cause false alarms; ' +
      'a detector for R134a may not be rated for R1234yf or R744.',
    'No ignition sources with R1234yf; keep the probe out of ' +
      'liquid refrigerant. GENERIC—VERIFY detector rating.'),
  leak('leak-uv-dye', 'UV dye + UV lamp',
    'صبغة UV والمصباح البنفسجي',
    'Add dye approved for the refrigerant/oil, run the AC, then ' +
      'inspect with UV lamp and glasses: leaks glow at joints, ' +
      'hoses, condenser and the evaporator drain outlet.',
    'Slow leaks need days of driving; old dye from a previous ' +
      'repair can mislead — clean first and re-check. Dye in the ' +
      'wrong system/oil can cause warranty problems.',
    'Only dye approved for this refrigerant; eye protection with ' +
      'the UV lamp. GENERIC—VERIFY product approval.'),
  leak('leak-nitrogen', 'Dry nitrogen (OFN) pressure test',
    'اختبار الضغط بالنيتروجين الجاف',
    'Recover refrigerant first, then pressurise with dry ' +
      'oxygen-free nitrogen through a regulator, in steps, and ' +
      'watch for pressure drop / use leak spray on joints. A small ' +
      'refrigerant trace with a sniffer is a certified-person ' +
      'technique where allowed.',
    'Test pressure and hold time only from the manual/equipment ' +
      'maker — generic values can damage evaporators. Temperature ' +
      'change during the test fakes a pressure change.',
    'NEVER oxygen and never compressed air: oxygen + oil/refrigerant ' +
      'can explode, and shop air adds moisture. Regulator + relief, ' +
      'eye protection, secure the bottle.'),
  leak('leak-vacuum-decay', 'Vacuum decay test',
    'اختبار الفراغ',
    'After repair: evacuate deeply, isolate the pump, and watch ' +
      'whether vacuum holds. A rise means leak or moisture boiling ' +
      'off — repeat after a longer evacuation to separate the two.',
    'Vacuum pulls seals inward, so it can pass a joint that leaks ' +
      'under pressure; it does not find the leak location.',
    'Use a micron gauge where possible; replace the receiver-drier/' +
      'accumulator when the system was open (generic practice, ' +
      'verify manual).'),
  leak('leak-bubble', 'Leak-detection spray / bubbles',
    'رغوة كشف التسرب',
    'Spray approved leak fluid on pressurised joints, valves and ' +
      'service ports; growing bubbles mark the leak. Good ' +
      'confirmation after a sniffer points to an area.',
    'Only reaches visible joints; useless inside the evaporator ' +
      'case. Wipe off residue afterwards.',
    'Use fluid approved for AC work — soapy water can corrode and ' +
      'contaminate; keep it out of open ports.'),
  leak('leak-recover-weigh', 'Recover and weigh the charge',
    'استرجاع الغاز ووزنه',
    'Recover with certified equipment and weigh what came out ' +
      'against the under-bonnet label: a big shortfall confirms ' +
      'loss even when the leak point is not yet found.',
    'Needs the correct label value for this exact car — there is ' +
      'no generic charge weight. Oil removed with recovery must be ' +
      'accounted for per manual.',
    'Certified persons/equipment only for F-gas refrigerants in ' +
      'NL/EU; never vent refrigerant to air.')
];

/* ---------------- common faults checklist ---------------- */

function fault(id, en, darija, check) {
  return { id: id, en: en, darija: darija, check: check };
}

var FAULTS = [
  fault('fault-no-cold', 'No cold air at all', 'ما كاين حتى برودة',
    'Generic check: compressor clutch/variable compressor command, ' +
      'fuses/relay, pressure sensor reading, belt, and whether any ' +
      'refrigerant pressure exists. Low pressure cut-out usually ' +
      'means leak first, not a faulty switch.'),
  fault('fault-weak-cold', 'Weak cooling, slightly cool only',
    'البرودة ضعيفة',
    'Generic check: cabin filter, condenser airflow/fan, charge by ' +
      'weight, superheat/subcooling, blend door reaching full cold, ' +
      'recirculation flap.'),
  fault('fault-intermittent', 'Cold then warm, intermittent',
    'كيبرد وكيولي سخون',
    'Generic check: evaporator icing (then airflow drops), ' +
      'high-pressure cut-out cycling, clutch air gap/slip when hot, ' +
      'fan faults, moisture at the expansion valve.'),
  fault('fault-short-cycling', 'Compressor short-cycling (rapid on/off)',
    'الكومبريسور كيشتغل وكيطفي بسرعة',
    'Generic check: low charge, high-pressure cut-out from poor ' +
      'condenser cooling, faulty pressure switch/sensor, evaporator ' +
      'temperature sensor. Time the cycle and watch both gauges.'),
  fault('fault-compressor-noise', 'Compressor noise / rattle / grind',
    'صوت من الكومبريسور',
    'Generic check: belt and tensioner first, clutch bearing, ' +
      'mounting bolts, oil amount/type after previous repairs. ' +
      'Metal in the system means flush/replace parts per manual — ' +
      'a new compressor alone will die again.'),
  fault('fault-bad-smell', 'Musty smell from vents', 'ريحة خايبة من الفتحات',
    'Generic check: cabin filter, evaporator drain blocked, ' +
      'bacteria on evaporator. Clean/disinfect with approved ' +
      'product; a sweet smell can be coolant from the heater core.'),
  fault('fault-fogging', 'Windows fog up, poor demisting',
    'الزجاج كيتضبب',
    'Generic check: AC actually dehumidifying, recirculation stuck ' +
      'on, cabin filter wet/blocked, heater core leak (sweet smell, ' +
      'greasy film), drain blocked.'),
  fault('fault-one-side', 'One side cold, other side warm',
    'جهة باردة وجهة سخونة',
    'Generic check: dual-zone blend-door motors/linkage and ' +
      'temperature sensors first; on some cars low charge also ' +
      'shows as one side warmer — verify charge by weight.'),
  fault('fault-fan-not-running', 'Condenser/radiator fan not running',
    'المروحة ما كتخدمش',
    'Generic check: fan fuse/relay/module, fan motor, pressure ' +
      'sensor request signal, coolant temperature input. High side ' +
      'pressure climbs fast without the fan — do not keep running it.'),
  fault('fault-ice-lines', 'Ice on lines / evaporator freezing',
    'الثلج على التيوات',
    'Generic check: low airflow (cabin filter/blower), expansion ' +
      'valve overfeeding, evaporator temp sensor, low charge on ' +
      'some systems. Ice on the suction line points to floodback ' +
      'risk for the compressor.'),
  fault('fault-water-cabin', 'Water dripping into cabin / wet carpet',
    'الماء كيقطر داخل الطوموبيل',
    'Generic check: evaporator drain tube blocked or detached — ' +
      'condensate should drip under the car, not inside. Clear the ' +
      'drain gently; check for leaves in the scuttle.'),
  fault('fault-clutch-not-engaging', 'Clutch never engages / no command',
    'الكلاتش ما كيشتغلش',
    'Generic check: AC request in live data, pressure sensor value ' +
      'plausible, fuses/relay, clutch coil resistance and air gap, ' +
      'engine ECU inhibit reasons (overheat, full throttle, fault codes).'),
  fault('fault-high-pressure-cutout', 'Cuts out on high pressure',
    'كيطفي بسبب الضغط العالي',
    'Generic check: condenser blocked/fan dead, overcharge, air in ' +
      'system, wrong refrigerant or mixed gas. Fix airflow before ' +
      'condemning the pressure switch.')
];

/* ---------------- component notes ---------------- */

function comp(id, en, darija, note) {
  return { id: id, en: en, darija: darija, note: note };
}

var COMPONENTS = [
  comp('comp-cabin-filter', 'Cabin (pollen) filter', 'فلتر الهواء ديال الكابينة',
    'Generic note: a blocked cabin filter kills airflow and ' +
      'demisting and can ice the evaporator. Check it before ' +
      'blaming gas; mind the airflow arrow and sealing on refit. ' +
      'Interval only from the service schedule.'),
  comp('comp-condenser', 'Condenser', 'الرادياتور ديال الكليما (الكوندونسر)',
    'Generic note: front of the car, takes stone damage and ' +
      'corrosion; bent/blocked fins and a dead fan raise high-side ' +
      'pressure. Many condensers have an integrated drier/filter ' +
      'cartridge — verify for the exact car.'),
  comp('comp-evaporator', 'Evaporator', 'المبخر داخل الطابلو',
    'Generic note: hidden in the heater box; leaks show as smell, ' +
      'dye at the drain, or sniffer alarm at the vents/drain. ' +
      'Replacement is usually dashboard-out labour — prove the leak ' +
      'before quoting it.'),
  comp('comp-compressor', 'Compressor (clutch / variable displacement)',
    'الكومبريسور',
    'Generic note: many modern compressors have no clutch and are ' +
      'controlled by a solenoid — they turn whenever the engine ' +
      'runs. Oil type/amount and first-run procedure only from the ' +
      'manual; wrong oil kills compressors.'),
  comp('comp-expansion-valve', 'Expansion valve (TXV) / orifice tube',
    'صمام التمدد',
    'Generic note: TXV systems control superheat; orifice-tube ' +
      'systems use an accumulator and cycle the clutch. A blocked ' +
      'valve/orifice gives low-side-low, high-side-high readings ' +
      'and frost at the restriction.'),
  comp('comp-drier', 'Receiver-drier / accumulator', 'مجفف الغاز',
    'Generic note: absorbs moisture and filters debris. Generic ' +
      'practice: replace when the system has been open, after a ' +
      'compressor failure, or per manual — and cap lines immediately ' +
      'when open; desiccant saturates fast in damp air.'),
  comp('comp-hoses-seals', 'Hoses, pipes and O-ring seals',
    'التيوات والجوانات',
    'Generic note: oil misting at a crimp or joint often marks a ' +
      'slow leak. New O-rings of the correct material/size, ' +
      'lubricated with the correct oil; torque only from the manual. ' +
      'R1234yf and R744 seals/fittings are not interchangeable.'),
  comp('comp-pressure-sensor', 'Pressure sensor / switch',
    'حساس الضغط',
    'Generic note: the ECU inhibits the compressor on implausible ' +
      'pressure. Compare live-data pressure with manifold gauges ' +
      'before replacing; some sensors can be changed without ' +
      'recovering gas (Schrader underneath) — verify per manual.'),
  comp('comp-blower-blend', 'Blower motor + blend/recirc doors',
    'المروحة الداخلية وبوابات الهواء',
    'Generic note: weak airflow or wrong temperature distribution ' +
      'is often blower resistor/module, blocked filter, or a blend-' +
      'door motor — not refrigerant. Test every fan speed and door ' +
      'movement before opening the gas circuit.'),
  comp('comp-service-ports', 'Service ports / couplers',
    'منافذ الشحن',
    'Generic note: R134a, R1234yf and R744 couplers differ on ' +
      'purpose so gases cannot be mixed by accident. Caps keep dirt ' +
      'out and are a secondary seal — refit them; a leaking Schrader ' +
      'valve is a common slow leak.')
];

/* ---------------- safety lines (shown + copied) ---------------- */

var SAFETY = [
  { id: 'safety-never-mix', darija: 'ما تخلطش الغازات أبدا',
    en: 'Never mix refrigerants, and never top up an unknown gas — ' +
      'identify the refrigerant first.' },
  { id: 'safety-never-oxygen', darija: 'ما تستعملش الأوكسجين أبدا',
    en: 'Never oxygen and never compressed air for pressure ' +
      'testing — dry nitrogen (OFN) with a regulator only.' },
  { id: 'safety-fgas', darija: 'خاصك شهادة F-gas فهولندا وأوروبا',
    en: 'F-gas (NL/EU): R134a/R1234yf recovery, charging and leak ' +
      'repair only by certified persons/companies; never vent ' +
      'refrigerant to air.' },
  { id: 'safety-charge-weight', darija: 'وزن الغاز غير من الملصق ولا الدليل',
    en: 'Charge weight only from the under-bonnet label or the ' +
      'official manual for this exact car — this module gives no ' +
      'charge weights, never guess.' },
  { id: 'safety-ppe', darija: 'لبس النظارات والقفازات',
    en: 'Eye protection and gloves: liquid refrigerant causes ' +
      'frostbite; R1234yf is mildly flammable (A2L), R744 is very ' +
      'high pressure.' },
  { id: 'safety-verify', darija: 'تحقق دائما من الدليل الرسمي',
    en: 'All values here are GENERIC—VERIFY typical ranges, not ' +
      'OEM data; the official manual for the exact car decides.' }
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

/* Parse a number. Accepts numbers and numeric strings with dot or
   comma decimal ("12.5", "12,5"). Null for junk. */
function parseNum(v) {
  if (typeof v === 'number') return isFinite(v) ? v : null;
  if (typeof v !== 'string') return null;
  var s = v.trim().replace(/\s+/g, '');
  if (!s) return null;
  if (/^-?\d+,\d+$/.test(s)) s = s.replace(',', '.');
  var n = Number(s);
  return isFinite(n) ? n : null;
}

/* A plausible workshop temperature in °C, else null. */
function cleanTemp(v) {
  var n = parseNum(v);
  if (n == null || n < -80 || n > 200) return null;
  return Math.round(n * 10) / 10;
}

function round1(n) { return Math.round(n * 10) / 10; }

/* superheatK(suctionTempC, saturationTempC)
   Superheat = suction-line temperature − evaporating (saturation)
   temperature at the measured low-side pressure. Read the saturation
   temperature from the gauge P/T scale for the exact refrigerant.
   Returns kelvin (same size as °C difference), or null on junk. */
function superheatK(suctionTempC, saturationTempC) {
  var a = cleanTemp(suctionTempC), b = cleanTemp(saturationTempC);
  if (a == null || b == null) return null;
  return round1(a - b);
}

/* subcoolingK(saturationTempC, liquidLineTempC)
   Subcooling = condensing (saturation) temperature at the measured
   high-side pressure − liquid-line temperature. Returns kelvin,
   or null on junk. */
function subcoolingK(saturationTempC, liquidLineTempC) {
  var a = cleanTemp(saturationTempC), b = cleanTemp(liquidLineTempC);
  if (a == null || b == null) return null;
  return round1(a - b);
}

/* Generic-typical interpretation bands (GENERIC—VERIFY: correct
   superheat/subcooling depends on system type — TXV vs orifice —
   load and the manual; these bands only flag obvious problems). */
function superheatVerdict(k) {
  var n = parseNum(k);
  if (n == null) return { code: 'unknown', label: '— enter both temperatures' };
  if (n < 1) return { code: 'very-low',
    label: 'Very low / zero superheat — liquid floodback risk to ' +
      'the compressor (GENERIC—VERIFY)' };
  if (n < 3) return { code: 'low',
    label: 'Low superheat — valve overfeeding or low evaporator ' +
      'airflow/load (GENERIC—VERIFY)' };
  if (n <= 8) return { code: 'typical',
    label: 'Generic-typical superheat range for many TXV systems ' +
      '(GENERIC—VERIFY against the manual)' };
  if (n <= 12) return { code: 'high',
    label: 'High superheat — undercharge or restriction starving ' +
      'the evaporator (GENERIC—VERIFY)' };
  return { code: 'very-high',
    label: 'Very high superheat — strongly starved evaporator: ' +
      'undercharge/restriction likely (GENERIC—VERIFY)' };
}

function subcoolingVerdict(k) {
  var n = parseNum(k);
  if (n == null) return { code: 'unknown', label: '— enter both temperatures' };
  if (n < 1) return { code: 'very-low',
    label: 'Very low / zero subcooling — undercharge or flash gas ' +
      'in the liquid line likely (GENERIC—VERIFY)' };
  if (n < 3) return { code: 'low',
    label: 'Low subcooling — slight undercharge possible ' +
      '(GENERIC—VERIFY)' };
  if (n <= 8) return { code: 'typical',
    label: 'Generic-typical subcooling range for many systems ' +
      '(GENERIC—VERIFY against the manual)' };
  if (n <= 12) return { code: 'high',
    label: 'High subcooling — overcharge or restriction after the ' +
      'condenser possible (GENERIC—VERIFY)' };
  return { code: 'very-high',
    label: 'Very high subcooling — overcharge / blocked drier or ' +
      'valve likely; recover and weigh (GENERIC—VERIFY)' };
}

/* Generic-typical gauge bands, R134a/R1234yf only (bar). */
function lowBand(bar) {
  if (bar < 1.8) return 'low';
  if (bar <= 3.8) return 'normal';
  return 'high';
}
function highBand(bar) {
  if (bar < 10) return 'low';
  if (bar <= 19) return 'normal';
  return 'high';
}

/* interpretGauges(lowBar, highBar, refrigerantId)
   Maps running pressures to a GAUGE_READINGS row. R744 uses a far
   higher pressure scale, so it returns a refusal object instead of
   a wrong row. Null on junk input. GENERIC—VERIFY: ambient
   temperature, rpm, fan and load move these bands a lot. */
function interpretGauges(lowBar, highBar, refrigerantId) {
  var lo = parseNum(lowBar), hi = parseNum(highBar);
  if (lo == null || hi == null || lo < 0 || hi < 0) return null;
  if (refrigerantId === 'r744') {
    return { id: 'gauge-r744-scale', low: 'r744', high: 'r744',
      darija: 'ضغط R744 عالي بزاف، ماشي بحال لخرين',
      cause: 'R744 (CO2) runs at far higher pressures — the generic ' +
        'R134a/R1234yf bands do not apply.',
      next: 'Use R744-rated equipment and the official manual only.' };
  }
  if (lo > 60 || hi > 60) return null;
  var lb = lowBand(lo), hb = highBand(hi);
  for (var i = 0; i < GAUGE_READINGS.length; i++) {
    var g = GAUGE_READINGS[i];
    if (g.low === lb && g.high === hb) return g;
  }
  return null;
}

/* ---------------- state (local only) ---------------- */

var REFRIGERANT_BY_ID = {};
REFRIGERANTS.forEach(function (r) { REFRIGERANT_BY_ID[r.id] = r; });
var FAULT_BY_ID = {};
FAULTS.forEach(function (f) { FAULT_BY_ID[f.id] = f; });

function emptyState() {
  return {
    version: 1, refrigerant: '',
    suctionTemp: null, evapSatTemp: null,
    condSatTemp: null, liquidTemp: null,
    lowBar: null, highBar: null,
    faults: {}, notes: ''
  };
}

function cleanBar(v) {
  var n = parseNum(v);
  if (n == null || n < 0 || n > 60) return null;
  return round1(n);
}

/* sanitizeState(raw) — junk in, clean state out, nothing invented. */
function sanitizeState(raw) {
  var out = emptyState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  var ref = cleanText(raw.refrigerant, 20).toLowerCase();
  out.refrigerant = REFRIGERANT_BY_ID[ref] ? ref : '';
  out.suctionTemp = cleanTemp(raw.suctionTemp);
  out.evapSatTemp = cleanTemp(raw.evapSatTemp);
  out.condSatTemp = cleanTemp(raw.condSatTemp);
  out.liquidTemp = cleanTemp(raw.liquidTemp);
  out.lowBar = cleanBar(raw.lowBar);
  out.highBar = cleanBar(raw.highBar);
  out.notes = cleanText(raw.notes, 500);
  var faults = raw.faults;
  if (Array.isArray(faults)) {
    faults.slice(0, 100).forEach(function (id) {
      var k = cleanText(id, 60);
      if (FAULT_BY_ID[k]) out.faults[k] = true;
    });
  } else if (faults && typeof faults === 'object') {
    Object.keys(faults).slice(0, 100).forEach(function (id) {
      if (FAULT_BY_ID[id] && faults[id]) out.faults[id] = true;
    });
  }
  return out;
}

/* summaryText(state) — plain-text summary for copy. No charge
   weights, no phone numbers, nothing sent anywhere. */
function summaryText(raw) {
  var s = sanitizeState(raw);
  var sh = superheatK(s.suctionTemp, s.evapSatTemp);
  var sc = subcoolingK(s.condSatTemp, s.liquidTemp);
  var g = interpretGauges(s.lowBar, s.highBar, s.refrigerant);
  var lines = [];
  lines.push('MecanoData — AC & climate (GENERIC—VERIFY — NOT OEM)');
  lines.push('Generic typical values only. Charge weight only from ' +
    'the under-bonnet label or the official manual for this exact car.');
  lines.push('');
  lines.push('Refrigerant: ' +
    (s.refrigerant ? REFRIGERANT_BY_ID[s.refrigerant].name : '— not selected'));
  lines.push('Gauges (bar): low ' + (s.lowBar == null ? '—' : s.lowBar) +
    ' / high ' + (s.highBar == null ? '—' : s.highBar) +
    (g ? ' → low ' + g.low + ', high ' + g.high + ': ' + g.cause : ''));
  lines.push('Superheat: ' + (sh == null ? '—' : sh + ' K') +
    ' (' + superheatVerdict(sh).label + ')');
  lines.push('Subcooling: ' + (sc == null ? '—' : sc + ' K') +
    ' (' + subcoolingVerdict(sc).label + ')');
  var ticked = FAULTS.filter(function (f) { return s.faults[f.id]; });
  lines.push('Faults ticked (' + ticked.length + '):');
  if (!ticked.length) lines.push('- none');
  ticked.forEach(function (f) { lines.push('- ' + f.en); });
  if (s.notes) lines.push('Notes: ' + s.notes);
  lines.push('');
  SAFETY.forEach(function (x) { lines.push('⚠️ ' + x.en); });
  return lines.join('\n');
}

/* ---------------- search (pure) ---------------- */

function allItems() {
  var out = [];
  REFRIGERANTS.forEach(function (r) {
    out.push({ id: r.id, kind: 'refrigerant', en: r.name, darija: r.darija,
      text: r.name + ' ' + r.gwpText + ' ' + r.pressures + ' ' + r.oil +
        ' ' + r.legal + ' ' + r.safety });
  });
  GAUGE_READINGS.forEach(function (g) {
    out.push({ id: g.id, kind: 'gauge',
      en: 'Low ' + g.low + ' / high ' + g.high, darija: g.darija,
      text: g.low + ' ' + g.high + ' ' + g.cause + ' ' + g.next });
  });
  LEAK_METHODS.forEach(function (l) {
    out.push({ id: l.id, kind: 'leak', en: l.en, darija: l.darija,
      text: l.en + ' ' + l.how + ' ' + l.limits + ' ' + l.safety });
  });
  FAULTS.forEach(function (f) {
    out.push({ id: f.id, kind: 'fault', en: f.en, darija: f.darija,
      text: f.en + ' ' + f.check });
  });
  COMPONENTS.forEach(function (c) {
    out.push({ id: c.id, kind: 'component', en: c.en, darija: c.darija,
      text: c.en + ' ' + c.note });
  });
  SAFETY.forEach(function (x) {
    out.push({ id: x.id, kind: 'safety', en: x.en, darija: x.darija,
      text: x.en });
  });
  return out;
}

/* searchItems(query) — case-insensitive substring over EN + Darija +
   body text. Empty query returns everything. */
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
    var raw = lsRaw(AC_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(AC_KEY, JSON.stringify(sanitizeState(state)));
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

/* renderAc18(el) — parent integrates the tab (id ac18, container
   ac18Root); rendering is defensive and local only. */
function renderAc18(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var refHtml = REFRIGERANTS.map(function (r) {
    return '<div class="card" data-ac18-item="' + esc(r.id) + '">' +
      '<p><strong>' + esc(r.name) + '</strong> ' +
      '<span class="badge warnb">GENERIC—VERIFY</span></p>' +
      darijaHtml(r.darija) +
      '<p class="muted">' + esc(r.gwpText) + '</p>' +
      '<p class="muted"><strong>Pressures:</strong> ' + esc(r.pressures) + '</p>' +
      '<p class="muted"><strong>Oil:</strong> ' + esc(r.oil) + '</p>' +
      '<p class="muted"><strong>Legal (NL/EU):</strong> ' + esc(r.legal) + '</p>' +
      '<p class="muted"><strong>Safety:</strong> ' + esc(r.safety) + '</p>' +
      '</div>';
  }).join('');

  var gaugeHtml = GAUGE_READINGS.map(function (g) {
    return '<div class="card" data-ac18-item="' + esc(g.id) + '">' +
      '<p><strong>Low ' + esc(g.low) + ' / high ' + esc(g.high) +
      '</strong></p>' + darijaHtml(g.darija) +
      '<p class="muted"><strong>Likely cause:</strong> ' + esc(g.cause) + '</p>' +
      '<p class="muted"><strong>Next check:</strong> ' + esc(g.next) + '</p>' +
      '</div>';
  }).join('');

  var leakHtml = LEAK_METHODS.map(function (l) {
    return '<div class="card" data-ac18-item="' + esc(l.id) + '">' +
      '<p><strong>' + esc(l.en) + '</strong></p>' + darijaHtml(l.darija) +
      '<p class="muted">' + esc(l.how) + '</p>' +
      '<p class="muted"><strong>Limits:</strong> ' + esc(l.limits) + '</p>' +
      '<p class="muted"><strong>Safety:</strong> ' + esc(l.safety) + '</p>' +
      '</div>';
  }).join('');

  var faultHtml = FAULTS.map(function (f) {
    return '<div class="card" data-ac18-item="' + esc(f.id) + '">' +
      '<label><input type="checkbox" data-ac18-fault="' + esc(f.id) + '"' +
      (state.faults[f.id] ? ' checked' : '') + '> <strong>' +
      esc(f.en) + '</strong></label>' + darijaHtml(f.darija) +
      '<p class="muted">' + esc(f.check) + '</p></div>';
  }).join('');

  var compHtml = COMPONENTS.map(function (c) {
    return '<div class="card" data-ac18-item="' + esc(c.id) + '">' +
      '<p><strong>' + esc(c.en) + '</strong></p>' + darijaHtml(c.darija) +
      '<p class="muted">' + esc(c.note) + '</p></div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (x) {
    return '<div class="card" data-ac18-item="' + esc(x.id) + '">' +
      '<p>⚠️ ' + esc(x.en) + '</p>' + darijaHtml(x.darija) + '</div>';
  }).join('');

  function numInput(field, label, value, ph) {
    return '<label>' + label +
      '<input type="number" inputmode="decimal" step="0.1" ' +
      'data-ac18-field="' + field + '" value="' +
      esc(value == null ? '' : value) + '" placeholder="' + ph + '"></label>';
  }

  el.innerHTML =
    '<div class="card"><h3>❄️ AC &amp; climate</h3>' +
    '<p><span class="badge warnb">GENERIC—VERIFY — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Generic typical AC data only — not OEM data. ' +
    '<strong>Charge weight only from the under-bonnet label or the ' +
    'official manual for this exact car</strong>; no charge weights ' +
    'are given here. F-gas work in NL/EU is for certified ' +
    'persons/companies. Saved on this device only.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-ac18-search placeholder="e.g. nitrogen, condenser, تسرب">' +
    '</label>' +
    '<p class="muted" data-ac18-msg role="status" aria-live="polite"></p></div>' +

    '<div class="card"><h3>🧪 Refrigerants</h3>' + refHtml + '</div>' +

    '<div class="card"><h3>🎛️ Manifold gauges — what the needles mean</h3>' +
    '<p class="muted">Generic-typical bands for R134a/R1234yf only ' +
    '(warm day, AC max, fan working): low normal about 2.0–3.5 bar, ' +
    'high normal about 12–18 bar. Ambient temperature moves these a ' +
    'lot — GENERIC—VERIFY. R744 pressures are far higher; these ' +
    'rows do not apply to R744.</p>' + gaugeHtml + '</div>' +

    '<div class="card"><h3>🧮 Calculators</h3>' +
    '<label>Refrigerant<select data-ac18-field="refrigerant">' +
    '<option value="">— select —</option>' +
    REFRIGERANTS.map(function (r) {
      return '<option value="' + esc(r.id) + '"' +
        (state.refrigerant === r.id ? ' selected' : '') + '>' +
        esc(r.name) + '</option>';
    }).join('') + '</select></label>' +
    '<div class="row">' +
    numInput('lowBar', 'Low side (bar)', state.lowBar, 'e.g. 2.5') +
    numInput('highBar', 'High side (bar)', state.highBar, 'e.g. 15') +
    '</div>' +
    '<p data-ac18-gauge-result></p>' +
    '<p class="muted">Superheat = suction-line temp − evaporating ' +
    '(saturation) temp from the gauge P/T scale for this refrigerant. ' +
    'Subcooling = condensing (saturation) temp from the P/T scale − ' +
    'liquid-line temp.</p>' +
    '<div class="row">' +
    numInput('suctionTemp', 'Suction line temp (°C)', state.suctionTemp, 'e.g. 12') +
    numInput('evapSatTemp', 'Evaporating saturation temp (°C)', state.evapSatTemp, 'e.g. 5') +
    '</div>' +
    '<p data-ac18-sh-result></p>' +
    '<div class="row">' +
    numInput('condSatTemp', 'Condensing saturation temp (°C)', state.condSatTemp, 'e.g. 45') +
    numInput('liquidTemp', 'Liquid line temp (°C)', state.liquidTemp, 'e.g. 38') +
    '</div>' +
    '<p data-ac18-sc-result></p></div>' +

    '<div class="card"><h3>🔎 Leak detection</h3>' + leakHtml + '</div>' +
    '<div class="card"><h3>🩺 Common faults checklist</h3>' +
    '<p class="muted">Tick what the car does; ticks go into the ' +
    'copied summary.</p>' + faultHtml + '</div>' +
    '<div class="card"><h3>🧩 Components</h3>' + compHtml + '</div>' +
    '<div class="card"><h3>⚠️ Safety</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes<input type="text" maxlength="500" ' +
    'data-ac18-field="notes" value="' + esc(state.notes) +
    '" placeholder="e.g. vent temp, ambient temp"></label>' +
    '<div class="btnrow">' +
    '<button type="button" data-ac18-copy>Copy summary</button>' +
    '<button type="button" data-ac18-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-ac18-preview>' + esc(summaryText(state)) + '</pre></details>' +
    '</div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-ac18-msg]'); if (m) m.textContent = t; }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function refreshResults() {
    var sh = superheatK(state.suctionTemp, state.evapSatTemp);
    var sc = subcoolingK(state.condSatTemp, state.liquidTemp);
    var g = interpretGauges(state.lowBar, state.highBar, state.refrigerant);
    var shEl = q('[data-ac18-sh-result]');
    if (shEl) shEl.textContent = 'Superheat: ' +
      (sh == null ? '—' : sh + ' K') + ' — ' + superheatVerdict(sh).label;
    var scEl = q('[data-ac18-sc-result]');
    if (scEl) scEl.textContent = 'Subcooling: ' +
      (sc == null ? '—' : sc + ' K') + ' — ' + subcoolingVerdict(sc).label;
    var gEl = q('[data-ac18-gauge-result]');
    if (gEl) gEl.textContent = g
      ? 'Gauges: low ' + g.low + ' / high ' + g.high + ' — ' + g.cause
      : 'Gauges: — enter low and high pressure (bar)';
    var pre = q('[data-ac18-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  Array.prototype.forEach.call(el.querySelectorAll('[data-ac18-field]'),
    function (input) {
      input.addEventListener('input', function () {
        var field = input.getAttribute('data-ac18-field');
        if (field === 'refrigerant') {
          state.refrigerant = REFRIGERANT_BY_ID[input.value] ? input.value : '';
        } else if (field === 'notes') {
          state.notes = cleanText(input.value, 500);
        } else if (field === 'lowBar' || field === 'highBar') {
          state[field] = cleanBar(input.value);
        } else {
          state[field] = cleanTemp(input.value);
        }
        persist();
        refreshResults();
      });
      input.addEventListener('change', function () {
        /* selects fire change reliably; same handling as input */
        var field = input.getAttribute('data-ac18-field');
        if (field === 'refrigerant') {
          state.refrigerant = REFRIGERANT_BY_ID[input.value] ? input.value : '';
          persist();
          refreshResults();
        }
      });
    });

  Array.prototype.forEach.call(el.querySelectorAll('[data-ac18-fault]'),
    function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-ac18-fault');
        if (!FAULT_BY_ID[id]) return;
        if (box.checked) state.faults[id] = true;
        else delete state.faults[id];
        persist();
        refreshResults();
      });
    });

  var search = q('[data-ac18-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(el.querySelectorAll('[data-ac18-item]'),
      function (node) {
        var on = !!hits[node.getAttribute('data-ac18-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80)
      ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-ac18-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-ac18-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderAc18(el);
  });
}

var api = {
  renderAc18: renderAc18,
  REFRIGERANTS: REFRIGERANTS,
  GAUGE_READINGS: GAUGE_READINGS,
  LEAK_METHODS: LEAK_METHODS,
  FAULTS: FAULTS,
  COMPONENTS: COMPONENTS,
  SAFETY: SAFETY,
  AC_KEY: AC_KEY,
  sanitizeState: sanitizeState,
  superheatK: superheatK,
  subcoolingK: subcoolingK,
  superheatVerdict: superheatVerdict,
  subcoolingVerdict: subcoolingVerdict,
  interpretGauges: interpretGauges,
  searchItems: searchItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoAc18 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
