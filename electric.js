'use strict';
/* MecanoData — Electric (EV/hybrid) + Mechanic Data.
   EVERY value here is GENERIC — NOT OEM. No manufacturer specification,
   diagram or text is copied and no model-specific spec is invented.
   Verify every torque, fluid, pressure and safety procedure in the
   official manual for the exact make/model/year/engine before work.
   HV: orange cables = high voltage. Qualified/trained personnel only,
   no probing. HV disconnect/isolation is model-specific — this file
   deliberately gives NO step-by-step HV disconnect procedure.
   Pure helpers are exported for Node tests; DOM runs only when called. */
(function () {

var GENERIC = 'GENERIC — NOT OEM';
var VERIFY = 'Verify in the official manual for the exact make, model, year and engine before work.';
var esc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
};
function num(v) { var n = Number(v); return isFinite(n) ? n : NaN; }
function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
function fmt(v, d) { return isFinite(v) ? Number(v).toFixed(d == null ? 2 : d) : '—'; }

/* ---------------- pure calculators / lookups ---------------- */

/* Hours to charge: batteryKwh * (to%-from%) / (chargerKw * efficiency).
   efficiency accepts 0.9 or 90. Returns NaN on invalid input. */
function chargeTime(batteryKwh, fromPct, toPct, chargerKw, efficiency) {
  var kwh = num(batteryKwh), from = num(fromPct), to = num(toPct),
      kw = num(chargerKw), eff = efficiency == null ? 1 : num(efficiency);
  if (eff > 1) eff = eff / 100;
  if (!(kwh > 0) || !(kw > 0) || !(eff > 0 && eff <= 1)) return NaN;
  if (!(from >= 0 && from <= 100) || !(to >= 0 && to <= 100) || to <= from) return NaN;
  return (kwh * (to - from) / 100) / (kw * eff);
}
/* Cost in EUR: energy drawn (kWh) x price (EUR/kWh). NaN if invalid. */
function chargeCost(kwh, pricePerKwh) {
  var e = num(kwh), p = num(pricePerKwh);
  if (!(e >= 0) || !(p >= 0)) return NaN;
  return e * p;
}
/* Standard tyre load index -> max load kg per tyre (generic industry table). */
var LOAD_INDEX = {70:335,71:345,72:355,73:365,74:375,75:387,76:400,77:412,78:425,79:437,80:450,81:462,82:475,83:487,84:500,85:515,86:530,87:545,88:560,89:580,90:600,91:615,92:630,93:650,94:670,95:690,96:710,97:730,98:750,99:775,100:800,101:825,102:850,103:875,104:900,105:925,106:950,107:975,108:1000,109:1030,110:1060,111:1090,112:1120,113:1150,114:1180,115:1215,116:1250,117:1285,118:1320,119:1360,120:1400};
function tyreLoadIndex(code) {
  var k = String(code == null ? '' : code).trim();
  return Object.prototype.hasOwnProperty.call(LOAD_INDEX, k) ? LOAD_INDEX[k] : null;
}
/* Standard tyre speed symbol -> max speed km/h. ZR means over 240. */
var SPEED_INDEX = {L:120,M:130,N:140,P:150,Q:160,R:170,S:180,T:190,U:200,H:210,V:240,W:270,Y:300,ZR:240};
function tyreSpeedIndex(symbol) {
  var k = String(symbol == null ? '' : symbol).trim().toUpperCase();
  return Object.prototype.hasOwnProperty.call(SPEED_INDEX, k) ? SPEED_INDEX[k] : null;
}
/* Generic AC pressure guide vs ambient temp (typical R134a-era chart shape;
   R1234yf / heat-pump systems differ — exact charge is by weight per label).
   Returns mid values + ranges in bar and psi; monotonic with temperature. */
var AC_POINTS = [ // [ambientC, lowPsiMid, highPsiMid]
  [10, 20, 110], [15, 25, 125], [20, 30, 145], [25, 38, 170],
  [30, 45, 205], [35, 52, 235], [40, 55, 260], [45, 58, 285]
];
function acPressureGuide(ambientC) {
  var t = num(ambientC);
  if (!isFinite(t)) return null;
  t = clamp(t, AC_POINTS[0][0], AC_POINTS[AC_POINTS.length - 1][0]);
  var lo = AC_POINTS[0], hi = AC_POINTS[AC_POINTS.length - 1], i;
  for (i = 0; i < AC_POINTS.length - 1; i++) {
    if (t >= AC_POINTS[i][0] && t <= AC_POINTS[i + 1][0]) { lo = AC_POINTS[i]; hi = AC_POINTS[i + 1]; break; }
  }
  var f = hi[0] === lo[0] ? 0 : (t - lo[0]) / (hi[0] - lo[0]);
  var lowPsi = lo[1] + (hi[1] - lo[1]) * f;
  var highPsi = lo[2] + (hi[2] - lo[2]) * f;
  var PSI_BAR = 14.5038;
  return {
    ambientC: t,
    lowPsi: lowPsi, highPsi: highPsi,
    lowBar: lowPsi / PSI_BAR, highBar: highPsi / PSI_BAR,
    lowPsiRange: [lowPsi - 5, lowPsi + 5],
    highPsiRange: [highPsi - 15, highPsi + 15],
    lowBarRange: [(lowPsi - 5) / PSI_BAR, (lowPsi + 5) / PSI_BAR],
    highBarRange: [(highPsi - 15) / PSI_BAR, (highPsi + 15) / PSI_BAR],
    note: GENERIC + ' guide only — charge by weight per the under-bonnet label / official manual.'
  };
}
/* Voltage drop (V) in a copper cable, round trip (feed + return):
   V = amps * 2 * lengthM * 0.0175 / mm2.  Accepts (amps,lengthM,mm2)
   or a single object {amps,lengthM,mm2}. NaN if invalid. */
function voltageDrop(amps, lengthM, mm2) {
  if (amps && typeof amps === 'object') { mm2 = amps.mm2; lengthM = amps.lengthM; amps = amps.amps; }
  var a = num(amps), l = num(lengthM), s = num(mm2);
  if (!(a >= 0) || !(l >= 0) || !(s > 0)) return NaN;
  return a * 2 * l * 0.0175 / s;
}
/* 12V lead-acid state of charge % from RESTING voltage (no load, rested
   after charging/driving). ~12.6V=100%, 12.4=75%, 12.2=50%, 12.0=25%. */
function batterySoc(volts) {
  var v = num(volts);
  if (!isFinite(v) || v <= 0) return NaN;
  return clamp((v - 11.8) / 0.8 * 100, 0, 100);
}
/* Internal helpers for the mechanic calculators (not exported). */
function tyreSize(widthMm, aspectPct, rimInch) {
  var w = num(widthMm), a = num(aspectPct), r = num(rimInch);
  if (!(w > 0) || !(a > 0) || !(r > 0)) return null;
  var sidewall = w * a / 100, diameter = r * 25.4 + 2 * sidewall;
  return { sidewallMm: sidewall, diameterMm: diameter, circumferenceMm: Math.PI * diameter };
}

/* ---------------- shared HTML bits ---------------- */
function banner(extra) {
  return '<p class="source">⚠️ <strong>' + GENERIC + '.</strong> ' + VERIFY + (extra ? ' ' + extra : '') + '</p>';
}
function card(title, keywords, body) {
  return '<div class="card" data-search="' + esc((title + ' ' + (keywords || '')).toLowerCase()) + '">' +
    '<h3>' + title + '</h3><span class="badge warnb">' + GENERIC + '</span>' + body + '</div>';
}
function table(head, rows) {
  return '<table><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
    rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') +
    '</tbody></table>';
}
function field(id, label, value, step) {
  return '<label for="' + id + '">' + label + '<input id="' + id + '" type="number" inputmode="decimal" step="' +
    (step || 'any') + '" value="' + esc(value) + '"></label>';
}
function val(el, id) { var n = el.querySelector('#' + id); return n ? Number(n.value) : NaN; }
function setOut(el, id, text) { var n = el.querySelector('#' + id); if (n) n.textContent = text; }
function on(el, id, evt, fn) { var n = el.querySelector('#' + id); if (n) n.addEventListener(evt, fn); }

/* Generic EV architecture diagram — original boxes/arrows, labelled. */
function evSvg() {
  var box = function (x, y, w, label, sub) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="46" rx="8" fill="#18222d" stroke="#33475c"/>' +
      '<text x="' + (x + w / 2) + '" y="' + (y + 20) + '" text-anchor="middle" font-size="12" font-weight="700">' + label + '</text>' +
      '<text x="' + (x + w / 2) + '" y="' + (y + 37) + '" text-anchor="middle" font-size="10" fill="#9db1c4">' + sub + '</text>';
  };
  var wire = function (x1, y1, x2, y2, colour, label, lx, ly) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + colour + '" stroke-width="3"/>' +
      (label ? '<text x="' + lx + '" y="' + ly + '" text-anchor="middle" font-size="10" fill="#ffcf7d">' + label + '</text>' : '');
  };
  return '<svg class="diagram-svg" viewBox="0 0 640 330" role="img" aria-label="Generic electric vehicle high-voltage system diagram, not OEM">' +
    '<text x="320" y="22" text-anchor="middle" font-size="13" font-weight="700">GENERIC EV SYSTEM — NOT OEM</text>' +
    box(20, 60, 150, 'Charge port', 'Type 2 / CCS2 / CHAdeMO') +
    box(245, 60, 150, 'On-board charger', 'OBC: AC → DC (HV)') +
    box(470, 60, 150, 'PDU / junction box', 'fuses · contactors*') +
    box(245, 150, 150, 'Traction battery', 'HV pack · BMS · contactors') +
    box(470, 150, 150, 'Inverter', 'DC → 3-phase AC') +
    box(470, 240, 150, 'E-motor', 'drive + regen braking') +
    box(245, 240, 150, 'DC-DC converter', 'HV → 12V system') +
    box(20, 240, 150, '12V battery', 'lights · ECUs · contactors') +
    box(20, 150, 150, 'Thermal loop', 'coolant · heat pump · A/C') +
    wire(170, 83, 245, 83, '#f97316', 'orange = HV', 207, 74) +
    wire(395, 83, 470, 83, '#f97316') +
    wire(545, 106, 420, 150, '#f97316') +
    wire(395, 173, 470, 173, '#f97316') +
    wire(545, 196, 545, 240, '#f97316') +
    wire(320, 196, 320, 240, '#f97316') +
    wire(245, 263, 170, 263, '#e5484d', '12V', 207, 254) +
    wire(170, 173, 245, 173, '#3b82f6', 'coolant', 207, 164) +
    '<text x="320" y="318" text-anchor="middle" font-size="10" fill="#9db1c4">*Layout varies by model. Orange cables = HV — do not probe. Qualified/trained only.</text></svg>';
}

/* ---------------- Electric (EV / hybrid) ---------------- */
function renderElectric(el) {
  if (!el) return;
  var html = '<h2>⚡ Electric — EV &amp; hybrid data</h2>' + banner(
    'No model-specific battery, motor or charging spec is given here — check the exact car.') +

  '<div class="card" style="border:2px solid #f97316" data-search="hv high voltage safety orange cables">' +
  '<h3>🟠 HV SAFETY FIRST — read before touching an EV/hybrid</h3>' +
  '<span class="badge bad">HIGH VOLTAGE CAN KILL</span> <span class="badge warnb">' + GENERIC + '</span>' +
  '<ul>' +
  '<li><strong>Orange cables, orange connectors and HV warning labels = high voltage</strong> (traction battery, inverter, e-motor, OBC, DC-DC, electric A/C compressor, PTC heater). Treat every orange part as live until proven otherwise by a qualified person.</li>' +
  '<li><strong>Qualified/trained personnel only.</strong> HV work needs model-specific training, insulated tools/gloves rated for the voltage, and the official procedure. If you are not HV-qualified for that car: do not open, unplug or probe HV parts — refer it.</li>' +
  '<li><strong>No probing:</strong> never pierce, back-probe or put a normal multimeter/test lamp on HV circuits or orange cables. Never use a 12V test lamp on HV.</li>' +
  '<li><strong>Disconnect/isolation procedure is model-specific</strong> (service plug, wait time for capacitor discharge, absence-of-voltage test points all differ). This page gives generic principles only — <strong>follow the official manual for that exact car, step by step</strong>; do not improvise from another model.</li>' +
  '<li>Generic principles: assume HV is present even with the car “off” (contactors can close, capacitors hold charge); keep HV work area controlled and signed; no jewellery/metal watches; inspect insulated gloves before use; if an HV cable is damaged, crushed or burnt, or the car has crash/fire/water damage — stop, keep people away, follow emergency/official guidance.</li>' +
  '<li>A flat 12V battery can leave contactors unable to close, so an EV with a full traction battery can still be completely dead. Diagnose the 12V side first (see below) — that part is normal 12V work, still with HV awareness.</li>' +
  '</ul></div>' +

  card('🔋 HV system overview — what each part does', 'traction battery contactor inverter motor obc dc-dc pdu thermal bms',
    evSvg() +
    table(['Part', 'Generic function', 'Workshop notes (generic)'], [
      ['Traction battery + BMS', 'Stores HV energy; BMS watches cell voltage/temperature, balances cells, reports SoC/SoH', 'Sealed HV unit — no opening without HV qualification + official procedure'],
      ['Main contactors', 'HV relays inside/near pack; connect pack to car when “ready”, open on fault/crash', 'Click on start-up is normal on many cars; welded contactor = fault code, specialist job'],
      ['Inverter', 'Converts battery DC to 3-phase AC for the motor; reverse for regen', 'Orange cables in/out; cooled by thermal loop'],
      ['E-motor', 'Drives wheels; acts as generator in regen braking', 'Often combined with reduction gear + inverter (e-axle)'],
      ['On-board charger (OBC)', 'Converts AC mains (Type 2/Type 1) to DC for the battery', 'Sets the car’s max AC kW — a 22 kW wallbox cannot beat an 11 kW OBC'],
      ['DC-DC converter', 'Steps HV down to charge the 12V battery (replaces alternator)', '12V charging voltage is controlled; see 12V section'],
      ['PDU / junction box', 'Distributes HV to inverter, OBC, DC-DC, heater, A/C compressor; HV fuses', 'Model-specific layout — official manual only'],
      ['Thermal loop', 'Coolant circuit(s) + heat pump/A/C keep battery, motor, electronics in range', 'Coolant type/level per label; air locks and wrong coolant cause derating/faults']
    ])) +

  card('🔌 Charging connectors (generic)', 'type 2 ccs2 chademo type 1 plug connector mennekes',
    table(['Connector', 'Generic use', 'Notes'], [
      ['Type 2 (Mennekes)', 'AC charging, Europe standard; 1-phase or 3-phase', 'Also the top half of CCS2. Socket on car, plug on cable/wallbox'],
      ['CCS2 (Combo 2)', 'DC fast charging, Europe standard', 'Type 2 shape + 2 large DC pins below; DC goes straight to battery via contactors, bypassing OBC'],
      ['CHAdeMO', 'DC fast charging, older Japanese-standard cars', 'Separate round socket; fewer new chargers; max kW depends on car + charger'],
      ['Type 1 (J1772)', 'AC charging, older / US / some Asian cars in EU', '1-phase only; adaptors exist for AC — never improvise HV/DC adaptors']
    ]) +
    '<p class="muted">Actual max AC/DC kW is set by the car (OBC limit, battery temperature/SoC, BMS limit) and the charger — both must be checked for the exact car. Never force a connector; check pins for damage/corrosion and stop if the plug or cable is damaged or hot.</p>') +

  card('⚡ AC charging power — 1-phase vs 3-phase (generic maths)', 'ac charging kw 230v 16a 32a three phase wallbox',
    table(['Supply (generic)', 'Maths', 'Power'], [
      ['230 V · 16 A · 1-phase', '230 × 16', '≈ <strong>3.7 kW</strong>'],
      ['230 V · 32 A · 1-phase', '230 × 32', '≈ <strong>7.4 kW</strong>'],
      ['400 V · 16 A · 3-phase', '√3 × 400 × 16', '≈ <strong>11 kW</strong>'],
      ['400 V · 32 A · 3-phase', '√3 × 400 × 32', '≈ <strong>22 kW</strong>']
    ]) +
    '<p>Real charge power = lowest of: wallbox/cable limit, car OBC limit, and what the BMS accepts at that temperature/SoC. Losses in cable + OBC mean the battery receives less than the wallbox delivers (calculator efficiency, typically ~85–95% AC, generic).</p>') +

  card('📈 DC fast-charging curve — why it slows down (generic)', 'dc fast charge curve taper soc kw ccs',
    '<p>DC charging is <strong>not</strong> a constant kW. Generic shape: fastest at low SoC with a warm battery, then the BMS <strong>tapers</strong> power as SoC rises (often noticeably after ~50–80%, model-dependent) to protect the cells, and limits power when the battery is cold or hot.</p>' +
    '<ul><li>“10–80%” times are quoted because the last 20% can take as long as a big earlier chunk.</li>' +
    '<li>Cold battery (winter, short drive) = slower DC charging; preconditioning (if fitted) warms the pack before a fast charger.</li>' +
    '<li>Peak kW on the charger label ≠ what the car accepts. Compare average kW over the session, not the peak.</li>' +
    '<li>Frequent DC fast charging + high SoC + heat accelerate degradation (generic) — AC charging is gentler for daily use.</li></ul>') +

  '<div class="card" data-search="charge time calculator hours kwh"><h3>🧮 Charge-time calculator</h3>' +
  '<span class="badge warnb">' + GENERIC + ' estimate</span>' +
  '<div class="row">' + field('evKwh', 'Battery size (kWh, usable)', 58) + field('evFrom', 'From SoC (%)', 20) + field('evTo', 'To SoC (%)', 80) + '</div>' +
  '<div class="row">' + field('evKw', 'Charger power (kW)', 11) + field('evEff', 'Efficiency (%)', 90) + '</div>' +
  '<button type="button" class="primary" id="evTimeBtn">Calculate charge time</button>' +
  '<p class="big" id="evTimeOut" aria-live="polite"></p>' +
  '<p class="muted">Assumes constant power. Real DC sessions taper and cold batteries charge slower, so real time is usually longer. Usable kWh ≠ total kWh on some cars — use the figure for the exact car.</p></div>' +

  '<div class="card" data-search="charge cost calculator euro kwh price"><h3>💶 Charge-cost calculator</h3>' +
  '<span class="badge warnb">' + GENERIC + ' estimate</span>' +
  '<div class="row">' + field('evCostKwh', 'Energy charged (kWh)', 35) + field('evPrice', 'Price (€/kWh)', 0.35, '0.01') + '</div>' +
  '<button type="button" class="primary" id="evCostBtn">Calculate charge cost</button>' +
  '<p class="big" id="evCostOut" aria-live="polite"></p>' +
  '<p class="muted">Energy drawn from the wall/charger is higher than energy stored (losses). Public DC prices are usually per kWh and can include session/time fees — check the operator tariff.</p></div>' +

  card('🔋 12V system in an EV / hybrid (generic)', '12v battery dc-dc parasitic drain jump start auxiliary',
    '<ul>' +
    '<li>EVs/hybrids still have a <strong>12V auxiliary battery</strong> for ECUs, lights, locks and closing the HV contactors. No alternator: a <strong>DC-DC converter</strong> charges it from the HV pack when the car is “ready” (and on some cars periodically while parked/charging).</li>' +
    '<li>Generic DC-DC charging voltage is in the same broad region as an alternator system (roughly ~13.5–14.8 V when active) but it is ECU-controlled and <strong>varies by model, temperature and 12V battery type</strong> — a reading outside that region is a clue, not proof. Verify the exact spec/procedure in the official manual.</li>' +
    '<li><strong>Parasitic drain:</strong> same idea as a petrol car — after modules sleep, generic healthy drain is usually tens of mA (often quoted &lt;~50 mA, model-dependent). Measure on the 12V side only, with the car locked and asleep per the manual; waking modules (key nearby, app polling, telematics) gives false high readings. A weak 12V battery is a very common cause of “dead EV”, warning lights and no-start.</li>' +
    '<li><strong>Jump-start cautions (generic):</strong> only jump/boost the <strong>12V</strong> system, only at the jump points and by the procedure in the owner’s manual for that exact car — some EVs forbid using them to jump another car, and wrong connections can damage ECUs/DC-DC. Never connect anything to the HV battery. If unsure, do not jump it.</li>' +
    '<li>12V battery type matters (flooded/AGM/EFB/lithium auxiliary on some models) and replacement may need registration/coding — verify before fitting.</li></ul>') +

  card('❤️ Battery health — SoH, range loss, imbalance (generic)', 'soh state of health degradation range cell imbalance thermal storage soc',
    '<ul>' +
    '<li><strong>SoH (State of Health)</strong> = current usable capacity vs when new, as %. 90% SoH ≈ about 10% less usable energy than new (definition varies by maker). SoH is estimated by the BMS/scan tool — there is no universal DIY SoH test, and a single dashboard range figure is <strong>not</strong> SoH.</li>' +
    '<li><strong>Range-loss checks first (generic):</strong> tyre pressures/size, dragging brake, wheel alignment, roof load, cold weather/heating, short trips, driving speed, 12V faults, coolant/thermal faults, software/recall status, and charging only to a lower limit set in the car. Compare consumption (kWh/100 km) like-for-like before condemning the pack.</li>' +
    '<li><strong>Cell imbalance concept:</strong> the pack is many cells in series/parallel; usable capacity is limited by the weakest/highest/lowest cell group. Growing spread between min/max cell voltage (scan-tool data, HV-qualified interpretation) can cut range and charge speed even if total capacity looks OK. Balancing happens slowly, often near full charge on AC (model-dependent).</li>' +
    '<li><strong>Thermal management:</strong> liquid/air cooling + heating keep cells in a window; failed pump/fan/valve, low/wrong coolant or blocked radiator → derating, slow charging, faults. Fix thermal faults before judging the battery.</li>' +
    '<li><strong>Storage SoC (generic):</strong> for storage of weeks+, mid SoC (often roughly 40–60%) in a cool place is generally kinder than sitting at 100% or near 0% — but follow the owner’s manual for that car.</li>' +
    '<li><strong>Degradation factors (generic):</strong> calendar age, heat, time at high SoC, deep discharge, frequent DC fast charging, high charge/discharge rates. Degradation is normally gradual; sudden big drops suggest a fault, imbalance or measurement issue — scan first.</li></ul>') +

  card('🔀 Hybrid specifics (generic)', 'hybrid ecvt regen regenerative braking nimh li-ion engine motor',
    '<ul>' +
    '<li><strong>eCVT / power-split concept:</strong> on many full hybrids a planetary gear set blends engine + two motor/generators so engine speed is decoupled from road speed (no stepped gears, no belt CVT). Others use a stepped automatic with an integrated motor, or a dual-clutch hybrid — layout is model-specific.</li>' +
    '<li><strong>Regen braking:</strong> lifting off / light braking runs the motor as a generator, returning energy to the battery; friction brakes blend in for harder stops and low speed. Reduced regen when battery is full/cold is normal (generic). Brake feel/pedal complaints need the exact system procedure — some have brake-by-wire.</li>' +
    '<li><strong>Engine + motor:</strong> motor assists for torque and low-speed driving; engine may start/stop often and run at efficient load points. “Engine runs a lot / poor economy” checks: 12V health, hybrid battery cooling fan/filter (blocked fan is a classic generic cause), tyres, thermostat/coolant, fault codes.</li>' +
    '<li><strong>NiMH vs Li-ion (generic):</strong> older/many Toyota-style hybrids use NiMH packs (robust, lower energy density, different voltage behaviour); newer hybrids/PHEVs/EVs mostly Li-ion (higher density, stricter thermal/SoC control). Never mix chemistries or modules; pack repair/module swapping is HV-qualified work with model-specific procedure.</li>' +
    '<li>Hybrid HV voltage is still lethal even though the pack is smaller than an EV’s. Same orange-cable rules apply.</li></ul>') +

  '<div class="card" data-search="live sources rdw nhtsa epa eafo open charge map recalls"><h3>🌍 Live sources — check the exact car (free, no scraping)</h3>' +
  '<span class="badge good">Official / public sources</span>' +
  '<ul>' +
  '<li><a href="https://opendata.rdw.nl/" target="_blank" rel="noopener">RDW Open Data (NL)</a> — Dutch register datasets incl. vehicle/fuel (brandstof) data by plate. Use the Plate NL tab / RDW datasets; fuel type there shows e.g. Elektriciteit / hybride registration, not battery health.</li>' +
  '<li><a href="https://www.nhtsa.gov/recalls" target="_blank" rel="noopener">NHTSA recalls (US)</a> — recall lookup by VIN/make/model/year. API note: <span class="muted">api.nhtsa.gov/recalls/recallsByVehicle?make=&amp;model=&amp;modelYear=</span> (free, no key; US campaigns — EU cars also check manufacturer + EU Safety Gate).</li>' +
  '<li><a href="https://www.fueleconomy.gov/" target="_blank" rel="noopener">EPA fueleconomy.gov (US)</a> — EV range/consumption (MPGe, kWh/100 mi) for US models; EU WLTP figures differ.</li>' +
  '<li><a href="https://alternative-fuels-observatory.ec.europa.eu/" target="_blank" rel="noopener">EU Alternative Fuels Observatory (EAFO)</a> — EU charging infrastructure / fleet statistics and policy.</li>' +
  '<li><a href="https://openchargemap.org/site" target="_blank" rel="noopener">Open Charge Map</a> — public charge-point map, website free to browse. Note: its API needs a free API key — no key is used or stored here.</li>' +
  '</ul>' +
  '<div class="row"><label for="evMake">Make (for live NHTSA check)<input id="evMake" type="text" placeholder="Nissan" autocomplete="off"></label>' +
  '<label for="evModel">Model<input id="evModel" type="text" placeholder="Leaf" autocomplete="off"></label>' +
  '<label for="evYear">Year<input id="evYear" type="number" inputmode="numeric" placeholder="2019"></label></div>' +
  '<button type="button" class="primary" id="evLiveBtn">Try live NHTSA recall check (no key)</button>' +
  '<p id="evLiveOut" aria-live="polite"></p>' +
  '<p class="muted">Optional live fetch only — if offline or the service is down, the links above still work and no data is invented.</p></div>';

  el.innerHTML = html;
  if (!el.querySelector) return;

  on(el, 'evTimeBtn', 'click', function () {
    var h = chargeTime(val(el, 'evKwh'), val(el, 'evFrom'), val(el, 'evTo'), val(el, 'evKw'), val(el, 'evEff'));
    if (!isFinite(h)) { setOut(el, 'evTimeOut', 'Check inputs: To % must be higher than From %, kWh/kW/efficiency above 0.'); return; }
    var whole = Math.floor(h), mins = Math.round((h - whole) * 60);
    if (mins === 60) { whole += 1; mins = 0; }
    var kwhIn = val(el, 'evKwh') * (val(el, 'evTo') - val(el, 'evFrom')) / 100;
    setOut(el, 'evTimeOut', '≈ ' + fmt(h, 2) + ' h  (' + whole + ' h ' + mins + ' min) · ≈ ' + fmt(kwhIn, 1) + ' kWh into battery (generic estimate)');
  });
  on(el, 'evCostBtn', 'click', function () {
    var c = chargeCost(val(el, 'evCostKwh'), val(el, 'evPrice'));
    setOut(el, 'evCostOut', isFinite(c) ? '≈ €' + fmt(c, 2) + '  (generic estimate)' : 'Check inputs: kWh and €/kWh must be 0 or more.');
  });
  on(el, 'evLiveBtn', 'click', function () {
    var make = (el.querySelector('#evMake') || {}).value || '';
    var model = (el.querySelector('#evModel') || {}).value || '';
    var year = (el.querySelector('#evYear') || {}).value || '';
    if (!make.trim() || !model.trim() || !year.trim()) {
      setOut(el, 'evLiveOut', 'Fill Make, Model and Year first — or use the NHTSA link above.');
      return;
    }
    if (typeof fetch !== 'function') { setOut(el, 'evLiveOut', 'Live fetch not available here — use the NHTSA link above.'); return; }
    setOut(el, 'evLiveOut', 'Checking NHTSA live…');
    var url = 'https://api.nhtsa.gov/recalls/recallsByVehicle?make=' + encodeURIComponent(make.trim()) +
      '&model=' + encodeURIComponent(model.trim()) + '&modelYear=' + encodeURIComponent(year.trim());
    var ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 15000) : null;
    fetch(url, { signal: ctl ? ctl.signal : undefined }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (d) {
      var list = (d && (d.results || d.Results)) || [];
      var first = list.length ? ' First: ' + String(list[0].Component || list[0].component || 'see NHTSA') + '.' : '';
      setOut(el, 'evLiveOut', 'NHTSA (US): ' + list.length + ' recall campaign(s) for that make/model/year.' + first +
        ' Confirm by VIN with the manufacturer — EU cars also check EU Safety Gate.');
    }).then(function () { if (timer) clearTimeout(timer); }, function (e) { if (timer) clearTimeout(timer); throw e; })
    .catch(function (e) {
      setOut(el, 'evLiveOut', 'Live check failed (' + (e && e.name === 'AbortError' ? 'timed out 15s' : (e && e.message ? e.message : 'offline')) + ') — use the NHTSA link above. No data invented.');
    });
  });
}

/* ---------------- Mechanic Data (generic reference) ---------------- */
function loadSpeedTables() {
  var loads = Object.keys(LOAD_INDEX).map(function (k) { return [k, LOAD_INDEX[k] + ' kg']; });
  var speeds = Object.keys(SPEED_INDEX).map(function (k) {
    return [k, (k === 'ZR' ? '&gt;240' : SPEED_INDEX[k]) + ' km/h'];
  });
  // two-column layout via paired rows to keep the card short on mobile
  var pair = function (rows) {
    var out = [], i;
    for (i = 0; i < rows.length; i += 2) {
      out.push([rows[i][0], rows[i][1], rows[i + 1] ? rows[i + 1][0] : '', rows[i + 1] ? rows[i + 1][1] : '']);
    }
    return out;
  };
  return '<h4>Load index → max kg per tyre (generic industry table)</h4>' +
    table(['Index', 'Max load', 'Index', 'Max load'], pair(loads)) +
    '<h4>Speed symbol → max km/h (generic industry table)</h4>' +
    table(['Symbol', 'Max speed', 'Symbol', 'Max speed'], pair(speeds)) +
    '<p class="muted">Example sidewall 205/55 R16 91V = load index 91 (615 kg/tyre), speed V (240 km/h). Never fit lower load/speed rating than specified for the car.</p>';
}

function renderMechanicData(el) {
  if (!el) return;
  var html = '<h2>🛠️ Mechanic Data — generic reference</h2>' + banner(
    'Ranges below are workshop orientation only — exact capacities, specs and torques come from the official manual / labels on the car.') +
  '<div class="card"><label for="mdSearch">🔎 Filter cards by keyword (e.g. coolant, compression, tyre, AC)' +
  '<input id="mdSearch" type="search" placeholder="Type to filter…" autocomplete="off" enterkeyhint="search"></label>' +
  '<p class="muted" id="mdCount" aria-live="polite"></p></div>' +

  card('🧴 Fluids &amp; capacities — generic ranges only', 'oil coolant brake fluid atf cvt dct capacity litres fluid',
    table(['Fluid', 'Generic range (orientation)', 'Warning'], [
      ['Engine oil', 'many passenger cars ~3–6 L with filter; small engines less, large/V engines more', 'Exact capacity + approval per engine code; overfill damages DPF/catalyst/seals'],
      ['Coolant', 'often ~5–10 L total system', 'Type + mix ratio per label/manual; see coolant card'],
      ['Brake fluid', 'reservoir ~0.3–0.6 L; full flush often ~0.5–1 L', 'DOT spec per cap/manual; hygroscopic — sealed container only'],
      ['Manual gearbox oil', 'often ~1.5–2.5 L', 'Exact spec (GL-4 vs GL-5 matters for synchros)'],
      ['Automatic / CVT / DCT', 'varies widely; partial drain ≠ total capacity', 'Exact fluid + level procedure/temperature per manual — see below'],
      ['Power steering (hydraulic)', 'often ~0.7–1.2 L', 'ATF vs CHF-type fluids are NOT interchangeable'],
      ['Screenwash', 'often ~2–5 L', 'Winter mix ratio for frost protection']
    ]) +
    '<p class="warn">⚠️ Never quote a capacity from this table to fill a car — dipstick/level plug/level procedure on the exact car decides.</p>') +

  card('🛢️ Engine oil approvals — ACEA / API explained (generic)', 'acea api oil approval c3 a3 b4 sn sp viscosity 5w30',
    '<ul>' +
    '<li><strong>Viscosity</strong> (e.g. 5W-30) is only thickness behaviour — it is <strong>not</strong> the approval. Same viscosity, wrong approval can damage DPF/turbo/timing chain.</li>' +
    '<li><strong>ACEA</strong> (Europe): A/B = petrol/diesel without aftertreatment focus (A3/B4 = high-HTHS, longer drain type); C = catalyst/DPF-compatible low/mid-SAPS (C2/C3/C4/C5/C6 differ in HTHS/SAPS — not interchangeable); E = heavy-duty truck.</li>' +
    '<li><strong>API</strong> (US): S = petrol (newer letter = newer spec, e.g. SP after SN), C = diesel (e.g. CK-4). ILSAC GF-6 etc. adds fuel-economy/LSPI requirements for some petrol engines.</li>' +
    '<li><strong>Manufacturer approvals</strong> (the maker’s own code on the bottle/manual) outrank generic ACEA/API where specified. Match approval + viscosity + change interval for the exact engine code; “meets/exceeds” claims ≠ formal approval — check wording.</li></ul>') +

  card('🌡️ Coolant types &amp; colours — do not mix (generic)', 'coolant antifreeze oat iat hoat colour mix g12 g13',
    '<ul>' +
    '<li>Families (generic): <strong>IAT</strong> (older inorganic, often green/blue), <strong>OAT</strong> (organic acid, often pink/red/orange), <strong>HOAT / Si-OAT / P-OAT</strong> hybrids. <strong>Colour is not a reliable spec</strong> — makers dye similar chemistry differently and different chemistry similarly.</li>' +
    '<li><strong class="warn">Do not mix types</strong> unless the product/manual explicitly allows it: mixing can gel, precipitate, lose corrosion protection and block heater cores/radiators.</li>' +
    '<li>Top up only with the specified type at the specified mix (often ~50% with demineralised water, generic — label decides). Unknown coolant in the car = drain, flush, refill with specified type rather than guessing by colour.</li>' +
    '<li>EV/hybrid thermal loops may use specific low-conductivity coolant — never substitute by colour.</li></ul>') +

  card('🛑 Brake fluid DOT 3 / 4 / 5.1 — and why DOT 5 is different', 'brake fluid dot3 dot4 dot5.1 dot5 silicone boiling',
    table(['Fluid', 'Generic dry boiling point*', 'Notes'], [
      ['DOT 3', '~205 °C', 'Glycol-based; older systems'],
      ['DOT 4', '~230 °C', 'Glycol-based; most modern cars (incl. DOT 4 LV variants for ESP/ABS)'],
      ['DOT 5.1', '~260 °C', 'Glycol-based despite the name; higher boiling point'],
      ['DOT 5', '~260 °C', '<strong>Silicone-based — do NOT mix with DOT 3/4/5.1</strong> and do not use in ABS/ESP systems unless the maker specifies it']
    ]) +
    '<p class="muted">*Generic minimums; wet boiling points are much lower — brake fluid absorbs water, hence time-based replacement (often ~2 years, manual decides). Use exactly the spec on the reservoir cap/manual; higher DOT number ≠ automatically allowed.</p>') +

  card('⚙️ ATF / CVT / DCT fluids — exact spec or damage (generic)', 'atf cvt dct automatic transmission fluid spec',
    '<p class="warn">⚠️ There is no universal automatic-transmission fluid. ATF, CVT fluid and DCT fluid are different products, and within each family specs differ by gearbox.</p>' +
    '<ul><li>Wrong fluid can cause shudder, slip, overheating and clutch/belt damage quickly.</li>' +
    '<li>“Lifetime fill” still ages; level is often set at a specified fluid temperature with a level plug/scan-tool procedure — generic drain-and-measure-the-old-volume is risky if it was already low/leaking.</li>' +
    '<li>Identify gearbox code, use fluid meeting that exact spec, follow filter/pan and adaptation/reset procedure in the manual.</li></ul>') +

  card('🛞 Tyre pressures + load / speed index (generic)', 'tyre tire pressure bar psi load index speed index sidewall',
    '<p>Correct pressure is on the <strong>door jamb / fuel flap label or manual</strong> for the exact tyre size and load — not the max pressure moulded on the sidewall. Generic orientation only: many passenger cars run roughly <strong>2.0–2.6 bar</strong> cold, higher at the rear when loaded; vans/EVs/SUVs often higher. Check cold, monthly and before long trips; under-inflation overheats and wears shoulders, over-inflation wears the centre and reduces grip.</p>' +
    loadSpeedTables() +
    '<div class="row">' + field('mdLoadIdx', 'Load index lookup (e.g. 91)', 91, '1') +
    '<label for="mdSpeedIdx">Speed symbol lookup (e.g. H)<input id="mdSpeedIdx" type="text" value="H" maxlength="2" autocomplete="off"></label></div>' +
    '<button type="button" class="primary" id="mdTyreBtn">Look up load / speed</button>' +
    '<p class="big" id="mdTyreOut" aria-live="polite"></p>') +

  card('⛽ Fuel pressure — generic ranges + diesel rail danger', 'fuel pressure petrol direct injection diesel rail bar',
    table(['System', 'Generic orientation', 'Notes'], [
      ['Petrol port injection', 'rail often ~2.5–4 bar', 'Regulator/filter arrangement varies; residual pressure check matters'],
      ['Petrol direct injection (GDI)', 'low side ~4–6 bar; high side tens to ~200+ bar', 'High side is dangerous — depressurise per manual before opening'],
      ['Diesel low-pressure side', 'feed often ~0.5–6 bar depending on system', 'Air in fuel / lift pump / filter first on no-start'],
      ['Diesel common rail', 'idle hundreds of bar; full load ~1,600–2,500 bar (generic region)', '<strong class="warn">Never crack open high-pressure diesel lines to “check spray” — injection injury can kill / lose a finger. Scan-tool rail pressure + leak-off tests per manual only.</strong>']
    ]) +
    '<p class="muted">Exact pressures, test points and depressurisation are model-specific. Relieve pressure and control ignition sources before opening any fuel line.</p>') +

  card('📏 Compression &amp; leakdown — generic interpretation', 'compression test leakdown cylinder bar psi petrol diesel',
    '<ul>' +
    '<li>Generic cranking compression orientation: petrol often ~10–14 bar, diesel often ~25–35 bar — <strong>exact spec, altitude, cranking speed, throttle position, engine temperature and gauge all shift readings</strong>. The spread between cylinders (often quoted within ~10%, generic) is frequently more telling than one absolute number.</li>' +
    '<li>Test warm (if manual says), battery strong, plugs/injectors disabled per procedure, throttle open on petrol where specified. Low cylinder → wet test (small oil amount): rises = rings/bore; stays low = valves/head gasket/timing.</li>' +
    '<li><strong>Leakdown</strong> (generic): ~&lt;10% good, ~10–20% worn/watch, &gt;20–30% investigate — listen where air escapes: intake = inlet valve, exhaust = exhaust valve, oil filler/crankcase = rings, coolant bubbles = head gasket/crack, neighbouring plug hole = gasket between cylinders. Percentages depend on tester orifice — compare cylinders on the same tester.</li></ul>') +

  card('🌀 Vacuum gauge readings — generic patterns (petrol, idle)', 'vacuum gauge manifold inhg idle needle',
    table(['Needle behaviour (generic)', 'Often points to'], [
      ['Steady ~17–21 inHg at warm idle (sea level)', 'Generally healthy sealing/timing — exact value varies by engine/altitude'],
      ['Low but steady', 'Late valve/ignition timing, vacuum leak, worn rings, altitude'],
      ['Rhythmic drop / flick', 'One cylinder valve/sealing problem, misfire'],
      ['Slow drift down at raised rpm', 'Exhaust restriction (blocked catalyst/DPF-type behaviour on petrol)'],
      ['Rapid vibration', 'Valve guides/springs, ignition misfire (generic patterns — confirm with scan/scope)']
    ]) +
    '<p class="muted">Turbo/diesel engines do not show the same manifold vacuum — do not apply this table there.</p>') +

  '<div class="card" data-search="ac air conditioning pressure ambient temperature r134a r1234yf gauge"><h3>❄️ A/C pressure vs ambient temperature — generic guide</h3>' +
  '<span class="badge warnb">' + GENERIC + ' guide</span>' +
  '<p>Orientation for a running system at fast idle with fans on (generic R134a-era chart shape). <strong>Charge is by weight</strong> per the under-bonnet label — pressures alone do not set the charge, and R1234yf/heat-pump/EV systems differ. Refrigerant work needs certification/recovery equipment where required; never vent refrigerant.</p>' +
  '<div class="row">' + field('mdAcTemp', 'Ambient temperature (°C)', 25) + '</div>' +
  '<button type="button" class="primary" id="mdAcBtn">Show generic A/C pressures</button>' +
  '<p class="big" id="mdAcOut" aria-live="polite"></p>' +
  table(['Ambient', 'Low side (generic)', 'High side (generic)'],
    [15, 20, 25, 30, 35, 40].map(function (t) {
      var g = acPressureGuide(t);
      return [t + ' °C', fmt(g.lowBarRange[0], 1) + '–' + fmt(g.lowBarRange[1], 1) + ' bar (' + Math.round(g.lowPsiRange[0]) + '–' + Math.round(g.lowPsiRange[1]) + ' psi)',
        fmt(g.highBarRange[0], 1) + '–' + fmt(g.highBarRange[1], 1) + ' bar (' + Math.round(g.highPsiRange[0]) + '–' + Math.round(g.highPsiRange[1]) + ' psi)'];
    })) + '</div>' +

  card('💨 Boost pressure (generic)', 'boost turbo pressure bar map overboost underboost',
    '<p>Generic orientation: many stock turbo petrol/diesel passenger cars run roughly <strong>0.5–1.5 bar gauge</strong> boost (i.e. above atmospheric; MAP absolute reads ~1 bar higher), small/high-output engines can exceed that. Exact target depends on rpm/load/temperature and is ECU-controlled — compare <strong>requested vs actual</strong> MAP on live data rather than one peak number. Underboost: leaks (smoke test), turbo actuator/vanes, vacuum/control, MAF, exhaust/DPF restriction. Overboost: sticking vanes/wastegate, control/sensor faults — do not keep driving hard on overboost.</p>') +

  card('⚡ Electrical — battery SoC, voltage drop, drain, fuse/relay/DIN', 'battery soc voltage drop parasitic drain starter alternator fuse relay din 72552',
    '<h4>12V resting voltage → state of charge (generic, rested, no load)</h4>' +
    table(['Resting voltage', 'Approx. SoC'], [
      ['12.6 V+', '~100%'], ['12.4 V', '~75%'], ['12.2 V', '~50%'], ['12.0 V', '~25%'], ['≤11.8 V', '~0% / discharged']
    ]) +
    '<ul>' +
    '<li>Charging (alternator/DC-DC active) generic region ~13.8–14.6 V on many cars; smart-charge systems vary voltage on purpose — judge with fault codes + battery sensor data, not one reading.</li>' +
    '<li><strong>Voltage-drop limits (generic, under load):</strong> starter main cables/earth aim &lt;~0.3–0.5 V total per side while cranking; charging B+ to battery &lt;~0.3 V; sensor grounds &lt;~0.1–0.2 V. Measure drop across the cable/connection itself while it carries current — resistance checks on a dead circuit miss bad connections.</li>' +
    '<li><strong>Parasitic drain (generic):</strong> after modules sleep, often tens of mA (&lt;~50 mA commonly quoted, model-dependent). Lock car, wait for sleep per manual, measure in series on 12V side or with clamp + fuse voltage-drop method; pull fuses only with a plan (wakes modules).</li>' +
    '<li><strong>Fuse/relay/DIN:</strong> blade-fuse colours = amp rating (replace same rating only); standard relay 85/86 coil, 30 feed, 87 output, 87a rest contact; DIN 72552: 30 permanent +, 15 ignition +, 31 ground, 50 starter signal, 58 lights. Full generic diagrams, fuse templates and test points: see the <strong>Diagrams/Fuse tab</strong> in this app.</li></ul>') +

  card('🛑 Brakes, suspension &amp; alignment (generic)', 'brake disc pad thickness suspension alignment toe camber caster wheel torque',
    '<ul>' +
    '<li><strong>Disc/pad wear:</strong> minimum disc thickness is <strong>stamped on the disc</strong> (MIN TH) and/or in the manual — measure with a micrometer away from the lip, both faces, several points; below min = replace (usually axle pair). Pads: replace before friction material reaches backing/wear sensor; generic workshop minimum is often ~2–3 mm friction material, but maker limit decides. Check uneven wear for seized caliper/sliders, and disc runout/thickness variation for judder.</li>' +
    '<li><strong>Toe</strong> = wheels pointing in/out viewed from above (tyre wear + straight-line stability). <strong>Camber</strong> = top of wheel leaning in/out viewed from front (cornering grip, shoulder wear). <strong>Caster</strong> = steering-axis tilt viewed from side (self-centring, straight-line feel). All three: exact values/tolerances + ride height + load condition per manual/alignment database for that car; worn joints/bushes must be fixed before aligning.</li>' +
    '<li><strong>Wheel torque:</strong> <span class="warn">generic numbers are dangerous here</span> — steel vs alloy, bolt vs nut, thread size and maker spec all differ (many cars roughly 100–140 Nm, some well outside). Use the exact spec, clean dry threads unless manual says lubricate, star pattern, calibrated wrench, re-check per manual/workshop policy.</li></ul>') +

  card('🔥 Engine — plugs, glow plugs, timing, DPF/EGR/AdBlue (generic)', 'spark plug gap glow plug resistance timing belt chain dpf egr adblue',
    '<ul>' +
    '<li><strong>Spark plug gap:</strong> generic region ~0.6–1.1 mm depending on ignition/plug type; many modern plugs are pre-gapped and fine-wire electrodes must not be bent/filed. Exact plug type + gap + torque per engine — wrong heat range/gap causes misfire and catalyst damage.</li>' +
    '<li><strong>Glow plug resistance:</strong> generic cold resistance often roughly ~0.5–2 Ω for common metal types (ceramic/pressure-sensor types differ) — compare all plugs on the same engine and current draw; exact spec per manual. Seized glow plugs snap: penetrating oil, warm engine, torque-limited removal per procedure.</li>' +
    '<li><strong>Timing belt vs chain:</strong> belt = scheduled replacement (interval by km <em>and</em> years, incl. tensioners/idlers and often water pump); chain = no fixed interval on many engines but stretch/guides/tensioner wear with oil quality/level — rattle on cold start + correlation codes need prompt checks. Either way: locking tools + exact procedure; interference engines bend valves if timing jumps.</li>' +
    '<li><strong>DPF:</strong> traps soot, regenerates by burning it off (needs temperature, correct oil, working sensors/thermostat); ash is permanent and eventually needs cleaning/replacement. Short-trip use, wrong oil, boost/EGR faults cause blocking — fix the cause, not just forced regens.</li>' +
    '<li><strong>EGR:</strong> recirculates exhaust to cut NOx; sticking/carbon causes rough idle, smoke, limp mode. <strong>AdBlue/SCR:</strong> urea solution injected to cut NOx; never put AdBlue in fuel (or fuel in AdBlue), keep it clean/fresh, crystallisation and NOx-sensor faults are common generic causes of countdown/no-start warnings — exact procedure per manual.</li></ul>') +

  '<div class="card" data-search="calculator voltage drop cable amps length mm2"><h3>🧮 Voltage-drop calculator (copper cable, round trip)</h3>' +
  '<span class="badge warnb">' + GENERIC + '</span>' +
  '<div class="row">' + field('mdVdA', 'Current (A)', 20) + field('mdVdL', 'One-way length (m)', 3) + field('mdVdS', 'Wire size (mm²)', 2.5) + '</div>' +
  '<button type="button" class="primary" id="mdVdBtn">Calculate voltage drop</button>' +
  '<p class="big" id="mdVdOut" aria-live="polite"></p>' +
  '<p class="muted">Generic aim: &lt;0.5 V total on power feeds, &lt;0.2 V on grounds/sensors. Fuse must protect the wire — bigger wire, not bigger fuse.</p></div>' +

  '<div class="card" data-search="calculator battery soc resting voltage"><h3>🧮 Battery SoC from resting voltage</h3>' +
  '<span class="badge warnb">' + GENERIC + '</span>' +
  '<div class="row">' + field('mdSocV', 'Resting voltage (V, no load, rested)', 12.4, '0.01') + '</div>' +
  '<button type="button" class="primary" id="mdSocBtn">Calculate battery SoC</button>' +
  '<p class="big" id="mdSocOut" aria-live="polite"></p>' +
  '<p class="muted">Surface charge after driving/charging reads high — rest the battery (or apply brief load, then rest) before judging. A load/conductance test decides health, not voltage alone.</p></div>' +

  '<div class="card" data-search="calculator tyre size diameter circumference speedometer error"><h3>🧮 Tyre size — diameter, circumference, speedo error</h3>' +
  '<span class="badge warnb">' + GENERIC + '</span>' +
  '<div class="row">' + field('mdTyW1', 'Old width (mm)', 205) + field('mdTyA1', 'Old aspect (%)', 55) + field('mdTyR1', 'Old rim (inch)', 16) + '</div>' +
  '<div class="row">' + field('mdTyW2', 'New width (mm)', 225) + field('mdTyA2', 'New aspect (%)', 45) + field('mdTyR2', 'New rim (inch)', 17) + '</div>' +
  '<button type="button" class="primary" id="mdTySizeBtn">Compare tyre sizes</button>' +
  '<p class="big" id="mdTySizeOut" aria-live="polite"></p>' +
  '<p class="muted">Bigger circumference = speedometer reads lower than true speed. Check clearance, load/speed rating, gearing and legal/insurance rules before changing size.</p></div>' +

  '<div class="card" data-search="calculator torque converter nm lb-ft pressure bar psi kpa"><h3>🧮 Torque &amp; pressure converters</h3>' +
  '<span class="badge warnb">' + GENERIC + '</span>' +
  '<div class="row">' + field('mdNm', 'Torque (Nm)', 110) + field('mdBar', 'Pressure (bar)', 2.3, '0.1') + '</div>' +
  '<button type="button" class="primary" id="mdConvBtn">Convert Nm ↔ lb-ft · bar ↔ psi/kPa</button>' +
  '<p class="big" id="mdConvOut" aria-live="polite"></p>' +
  '<p class="muted">1 Nm = 0.7376 lb-ft · 1 lb-ft = 1.3558 Nm · 1 bar = 14.504 psi = 100 kPa. Conversion never replaces the exact torque spec for the bolt.</p></div>';

  el.innerHTML = html;
  if (!el.querySelector) return;

  var cards = Array.prototype.slice.call(el.querySelectorAll('[data-search]'));
  var updateCount = function (shown) {
    setOut(el, 'mdCount', shown + ' of ' + cards.length + ' cards shown. All values ' + GENERIC + ' — ' + VERIFY);
  };
  updateCount(cards.length);
  on(el, 'mdSearch', 'input', function (ev) {
    var q = String(ev.target.value || '').trim().toLowerCase();
    var shown = 0;
    cards.forEach(function (c) {
      var hit = !q || (c.getAttribute('data-search') || '').indexOf(q) !== -1 ||
        (c.textContent || '').toLowerCase().indexOf(q) !== -1;
      c.style.display = hit ? '' : 'none';
      if (hit) shown++;
    });
    updateCount(shown); // count via textContent only — user input is never injected as HTML
  });

  on(el, 'mdTyreBtn', 'click', function () {
    var kg = tyreLoadIndex(val(el, 'mdLoadIdx'));
    var sym = (el.querySelector('#mdSpeedIdx') || {}).value || '';
    var kmh = tyreSpeedIndex(sym);
    setOut(el, 'mdTyreOut',
      'Load index ' + (isFinite(val(el, 'mdLoadIdx')) ? val(el, 'mdLoadIdx') : '?') + ' = ' + (kg ? kg + ' kg/tyre' : 'unknown index') +
      ' · Speed ' + String(sym).toUpperCase() + ' = ' + (kmh ? (String(sym).trim().toUpperCase() === 'ZR' ? '>240' : kmh) + ' km/h' : 'unknown symbol'));
  });
  on(el, 'mdAcBtn', 'click', function () {
    var g = acPressureGuide(val(el, 'mdAcTemp'));
    if (!g) { setOut(el, 'mdAcOut', 'Enter ambient temperature in °C.'); return; }
    setOut(el, 'mdAcOut', 'At ' + fmt(g.ambientC, 0) + ' °C generic: low ≈ ' + fmt(g.lowBar, 1) + ' bar (' + Math.round(g.lowPsi) +
      ' psi), high ≈ ' + fmt(g.highBar, 1) + ' bar (' + Math.round(g.highPsi) + ' psi). Charge by weight per label.');
  });
  on(el, 'mdVdBtn', 'click', function () {
    var d = voltageDrop(val(el, 'mdVdA'), val(el, 'mdVdL'), val(el, 'mdVdS'));
    setOut(el, 'mdVdOut', isFinite(d)
      ? 'Voltage drop ≈ ' + fmt(d, 2) + ' V (' + fmt(d / 12 * 100, 1) + '% of 12 V)'
      : 'Check inputs: amps/length 0 or more, wire size above 0.');
  });
  on(el, 'mdSocBtn', 'click', function () {
    var s = batterySoc(val(el, 'mdSocV'));
    setOut(el, 'mdSocOut', isFinite(s) ? '≈ ' + fmt(s, 0) + '% charged (generic resting-voltage estimate)' : 'Enter resting voltage, e.g. 12.4');
  });
  on(el, 'mdTySizeBtn', 'click', function () {
    var a = tyreSize(val(el, 'mdTyW1'), val(el, 'mdTyA1'), val(el, 'mdTyR1'));
    var b = tyreSize(val(el, 'mdTyW2'), val(el, 'mdTyA2'), val(el, 'mdTyR2'));
    if (!a || !b) { setOut(el, 'mdTySizeOut', 'Check tyre size inputs (width / aspect / rim).'); return; }
    var err = (b.circumferenceMm / a.circumferenceMm - 1) * 100;
    setOut(el, 'mdTySizeOut',
      'Old Ø ' + fmt(a.diameterMm, 0) + ' mm, circumference ' + fmt(a.circumferenceMm, 0) + ' mm · ' +
      'New Ø ' + fmt(b.diameterMm, 0) + ' mm, circumference ' + fmt(b.circumferenceMm, 0) + ' mm · ' +
      'Difference ' + (err >= 0 ? '+' : '') + fmt(err, 1) + '% — at a true 100 km/h speedo reads ≈ ' + fmt(100 / (1 + err / 100), 1) + ' km/h');
  });
  on(el, 'mdConvBtn', 'click', function () {
    var nm = val(el, 'mdNm'), bar = val(el, 'mdBar');
    if (!isFinite(nm) && !isFinite(bar)) { setOut(el, 'mdConvOut', 'Enter Nm and/or bar.'); return; }
    var parts = [];
    if (isFinite(nm)) parts.push(fmt(nm, 1) + ' Nm = ' + fmt(nm * 0.737562, 1) + ' lb-ft');
    if (isFinite(bar)) parts.push(fmt(bar, 2) + ' bar = ' + fmt(bar * 14.5038, 1) + ' psi = ' + fmt(bar * 100, 0) + ' kPa');
    setOut(el, 'mdConvOut', parts.join(' · '));
  });
}

/* ---------------- exports ---------------- */
var api = {
  renderElectric: renderElectric,
  renderMechanicData: renderMechanicData,
  chargeTime: chargeTime,
  chargeCost: chargeCost,
  tyreLoadIndex: tyreLoadIndex,
  tyreSpeedIndex: tyreSpeedIndex,
  acPressureGuide: acPressureGuide,
  voltageDrop: voltageDrop,
  batterySoc: batterySoc
};
if (typeof window !== 'undefined') window.MecanoElectric = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
