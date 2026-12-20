'use strict';
/* MecanoData — Fitment reference: bulbs, batteries, wipers, filters,
   wheels (PCD/ET) + workshop calculators.
   EVERY value here is GENERIC — NOT OEM. No manufacturer specification,
   diagram or text is copied and NO model-specific fitment is invented:
   a bulb code, battery size code or wiper length below never means
   "this fits your car". Verify exact fitment in the official manual /
   parts catalogue by VIN / engine code, and measure the old part.
   Pure helpers are exported for Node tests; DOM runs only in render. */
(function () {

var GENERIC = 'GENERIC — NOT OEM';
var VERIFY = 'Verify exact fitment in the official manual / parts catalogue by VIN and engine code, and measure the old part before ordering.';
var esc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
};
function num(v) { var n = Number(v); return isFinite(n) ? n : NaN; }
function fmt(v, d) { return isFinite(v) ? Number(v).toFixed(d == null ? 2 : d) : '—'; }

/* ---------------- reference data (generic industry codes) ----------------
   Bulb codes/bases/wattages are the standard generic bulb designations
   printed on bulbs and packaging — they identify the BULB, not which car
   it fits. Typical use is orientation only; the same code can be dip on
   one car and main beam on another. */
var BULBS = [
  { id: 'bulb-h1', category: 'bulb', code: 'H1', watts: '55 W', base: 'P14.5s (single spade)', use: 'Main beam, dip or fog (varies by car)', notes: 'Single filament. Do not touch halogen glass with bare fingers — skin oil creates a hot spot. Check the earth tag/clip is tight.' },
  { id: 'bulb-h3', category: 'bulb', code: 'H3', watts: '55 W', base: 'PK22s (wire lead)', use: 'Fog lamp or main beam (varies by car)', notes: 'Single filament with a short flying lead. Route the lead so it cannot chafe or short on the lamp body.' },
  { id: 'bulb-h4', category: 'bulb', code: 'H4', watts: '60/55 W', base: 'P43t (3 spades)', use: 'Dip + main beam in one bulb', notes: 'Twin filament. If dip works but main does not (or the reverse), test both filaments and the stalk/relay feed before condemning wiring.' },
  { id: 'bulb-h7', category: 'bulb', code: 'H7', watts: '55 W', base: 'PX26d (2 spades)', use: 'Dip or main beam (varies by car)', notes: 'Single filament, very common. Connector heat damage / melted plug is a classic cause of repeat failure — inspect the plug, do not just swap the bulb.' },
  { id: 'bulb-h11', category: 'bulb', code: 'H11', watts: '55 W', base: 'PGJ19-2 (right-angle plug)', use: 'Fog lamp or dip beam (varies by car)', notes: 'Sealed right-angle connector. H8/H9/H11 look similar but differ in wattage/keying — fit the exact code, never force the plug.' },
  { id: 'bulb-hb3', category: 'bulb', code: 'HB3 / 9005', watts: '60 W', base: 'P20d (right-angle plug)', use: 'Main beam (typical)', notes: 'HB3 = 9005 designation. Twist-lock into the lamp; check the O-ring seal is present or the lamp will mist up.' },
  { id: 'bulb-hb4', category: 'bulb', code: 'HB4 / 9006', watts: '51 W', base: 'P22d (right-angle plug)', use: 'Dip beam (typical)', notes: 'HB4 = 9006 designation. Looks close to HB3/9005 but keying and wattage differ — they are not interchangeable.' },
  { id: 'bulb-w5w', category: 'bulb', code: 'W5W / T10', watts: '5 W', base: 'W2.1x9.5d (wedge, capless)', use: 'Sidelight, number plate, interior, side repeater', notes: 'Wedge base, T10 is the same fitment family. On CAN-bus cars a wrong/LED replacement can trigger bulb-out warnings.' },
  { id: 'bulb-p21w', category: 'bulb', code: 'P21W', watts: '21 W', base: 'BA15s (bayonet, pins level)', use: 'Brake, reverse or rear fog (single filament)', notes: 'Clear glass. Bayonet pins are opposite each other — compare with PY21W below before forcing it in.' },
  { id: 'bulb-py21w', category: 'bulb', code: 'PY21W', watts: '21 W', base: 'BAU15s (bayonet, pins offset)', use: 'Amber indicator', notes: 'Amber glass/coating, bayonet pins are OFFSET (not level) so it cannot swap with P21W. Faded amber coating = white indicator = test fail.' },
  { id: 'bulb-p21-5w', category: 'bulb', code: 'P21/5W', watts: '21/5 W', base: 'BAY15d (bayonet, pins offset in height)', use: 'Tail + brake in one bulb', notes: 'Twin filament. Fitting a single-filament P21W here (or the reverse) causes tail/brake faults and can back-feed other circuits.' },
  { id: 'bulb-r5w', category: 'bulb', code: 'R5W', watts: '5 W', base: 'BA15s (bayonet)', use: 'Tail light, sidelight (older cars)', notes: 'Same base as P21W but 5 W — wattage matters: a 21 W bulb in a 5 W holder overheats the lamp.' },
  { id: 'bulb-c5w', category: 'bulb', code: 'C5W festoon', watts: '5 W', base: 'SV8.5 festoon (pointed ends)', use: 'Interior, boot, number plate', notes: 'Festoon = tube with pointed ends. Common lengths approx. 31 / 36 / 39 / 41 mm — MEASURE the old bulb end to end, length is the fitment.' },
  { id: 'bulb-c10w', category: 'bulb', code: 'C10W festoon', watts: '10 W', base: 'SV8.5 festoon (pointed ends)', use: 'Interior / boot (brighter festoon)', notes: 'Same festoon family as C5W, higher wattage and often longer. Measure length and match wattage to the holder rating.' },
  { id: 'bulb-d1s', category: 'bulb', code: 'D1S', watts: '35 W xenon', base: 'PK32d-2 (igniter built into bulb)', use: 'Xenon dip/main, projector lamp (typical)', notes: 'HV IGNITER WARNING: xenon igniters produce very high voltage pulses. Never probe the igniter/ballast output, never run a xenon bulb outside its lamp, power off and follow the manual. S = projector type.' },
  { id: 'bulb-d2s', category: 'bulb', code: 'D2S', watts: '35 W xenon', base: 'P32d-2 (separate igniter/ballast)', use: 'Xenon dip/main, projector lamp (typical)', notes: 'HV WARNING as D1S. Pink/purple colour shift or flicker usually means end of bulb life; swap sides to separate bulb vs ballast faults. S = projector type.' },
  { id: 'bulb-d3s', category: 'bulb', code: 'D3S', watts: '35 W xenon (mercury-free)', base: 'PK32d-5 (igniter built into bulb)', use: 'Xenon dip/main, projector lamp (typical)', notes: 'HV WARNING as D1S. Mercury-free generation with different keying/voltage from D1S — D1S and D3S are NOT interchangeable even though they look alike.' },
  { id: 'bulb-d4s', category: 'bulb', code: 'D4S', watts: '35 W xenon (mercury-free)', base: 'P32d-5 (separate igniter/ballast)', use: 'Xenon dip/main, projector lamp (typical)', notes: 'HV WARNING as D1S. Mercury-free partner of D2S with different keying — fit the exact D-code printed on the old bulb/lamp.' }
];

/* Battery case sizes: EN "L" codes are generic case-size families.
   Dimensions are approximate examples of the family, NOT a guarantee —
   makers vary height/ledge within a code. Measure tray, clamp and
   cable reach; check terminal layout and post size on the old battery. */
var BATTERY_SIZES = [
  { id: 'bat-l0', category: 'battery', code: 'EN L0 (example)', watts: 'case ≈ 175×175×190 mm (L×W×H)', base: 'small-car case family', use: 'Small petrol cars (typical)', notes: 'Example dimensions only. Small case = small Ah/CCA — never downsize below the specified Ah/CCA for the car.' },
  { id: 'bat-l1', category: 'battery', code: 'EN L1 (example)', watts: 'case ≈ 207×175×190 mm', base: 'compact case family', use: 'Compact petrol cars (typical)', notes: 'Example dimensions only. Check hold-down ledge type and terminal layout before ordering.' },
  { id: 'bat-l2', category: 'battery', code: 'EN L2 / UK 027 (examples)', watts: 'case ≈ 242×175×190 mm', base: 'mid case family; UK code 027 is a similar-size example', use: 'Mid-size petrol / small diesel (typical)', notes: 'UK numeric codes (027, 096…) are a different coding system from EN L-codes; similar size does not prove same terminals, ledge or Ah/CCA. Compare every dimension.' },
  { id: 'bat-l3', category: 'battery', code: 'EN L3 / UK 096 (examples)', watts: 'case ≈ 278×175×190 mm', base: 'larger case family; UK code 096 is a similar-size example', use: 'Larger petrol / diesel, start-stop (typical)', notes: 'Very common start-stop size family — technology (AGM/EFB) matters as much as size, see battery technology card.' },
  { id: 'bat-l4', category: 'battery', code: 'EN L4 (example)', watts: 'case ≈ 315×175×190 mm', base: 'long case family', use: 'Large diesel / high electrical load (typical)', notes: 'Check cable length and clamp position — a longer case can foul covers, fuse boxes or the bonnet.' },
  { id: 'bat-l5', category: 'battery', code: 'EN L5 (example)', watts: 'case ≈ 353×175×190 mm', base: 'extra-long case family', use: 'Large cars / vans (typical)', notes: 'Heavy battery: lifting handles, secure clamp and vent tube (if fitted) all matter. Verify venting — some batteries vent to outside the cabin/boot.' },
  { id: 'bat-l6', category: 'battery', code: 'EN L6 (example)', watts: 'case ≈ 394×175×190 mm', base: 'longest common car case family', use: 'Large vans / high-demand cars (typical)', notes: 'Example only. If the tray was built for a shorter case, a longer battery may not clamp safely — never leave a battery loose.' },
  { id: 'bat-layout', category: 'battery', code: 'Terminal layout 0 / 1', watts: 'layout 0 = + post on the right, layout 1 = + post on the left', base: 'judged looking at the battery with the posts nearest you', use: 'Getting cable reach and polarity right', notes: 'Wrong layout = cables too short or reversed polarity. Reversed jump/fit can destroy ECUs and alternator diodes. Always match the + marking, never cable colour alone.' },
  { id: 'bat-posts', category: 'battery', code: 'Terminal post types', watts: 'standard tapered post vs small (Japanese-type) post', base: 'measure post diameter; + post is slightly larger than −', use: 'Clamp fit', notes: 'Small-post batteries need the correct clamps/adaptors — a loose clamp that "feels tight" causes no-start and charging faults. Clean, fully seated, no movement when twisted by hand.' },
  { id: 'bat-holddown', category: 'battery', code: 'Hold-down / clamp', watts: 'bottom ledge clamp (common) or top frame / strap', base: 'ledge profile varies by case (e.g. B13-type ledges)', use: 'Keeping the battery fixed in a crash and over bumps', notes: 'Match ledge and clamp type to the tray. A battery that can move will chafe cables, crack its case and can short on the bonnet.' }
];

var WIPERS = [
  { id: 'wip-jhook', category: 'wiper', code: 'J-hook (hook arm)', watts: 'common hook widths ≈ 9×3 mm and 9×4 mm', base: 'U-shaped hook on the arm end', use: 'Most common attachment (generic)', notes: 'Measure hook width — 9×3 and 9×4 adaptors are not the same. Blade must click/lock; tug-test before driving.' },
  { id: 'wip-pinch', category: 'wiper', code: 'Pinch tab', watts: 'tab squeezed to release', base: 'flat arm end with side tabs', use: 'Many European cars (generic)', notes: 'Squeeze both tabs and slide. Forcing it breaks the adaptor; replacement blades often include several adaptors — use the one that locks positively.' },
  { id: 'wip-sidepin', category: 'wiper', code: 'Side pin', watts: 'pin through the side of the blade', base: 'pin on arm, hole in blade bracket', use: 'Older / some rear wipers (generic)', notes: 'Pin diameter matters. Check the retaining clip/spring is present or the blade can leave the arm at speed.' },
  { id: 'wip-bayonet', category: 'wiper', code: 'Bayonet', watts: 'flat blade pushed into arm slot', base: 'bayonet-style flat connector', use: 'Older cars (generic)', notes: 'Push until the latch engages. Worn bayonet slots rattle and can release — inspect the arm end, not only the blade.' },
  { id: 'wip-pushbutton', category: 'wiper', code: 'Push-button / top-lock', watts: 'button on top of the connector', base: 'arm end locks over the blade from above', use: 'Modern flat-blade cars (generic)', notes: 'Several near-identical top-lock variants exist with different widths — compare the old connector side by side, do not guess by photo.' },
  { id: 'wip-measure', category: 'wiper', code: 'Measuring a wiper blade', watts: 'length in mm (and inches on packaging)', base: 'measure rubber tip to tip of the OLD blade', use: 'Driver, passenger and rear are often three different lengths', notes: 'Too long = hits pillar/trim or other blade; too short = unwiped band in the driver view (test fail). Note spoiler/aero side and any offset. Some cars need a service/park position to lift arms — verify in the manual, never force an arm against the bonnet.' },
  { id: 'wip-flat', category: 'wiper', code: 'Flat (beam) vs conventional', watts: 'flat = one-piece curved beam; conventional = framed with claws', base: 'attachment must still match the arm', use: 'Same length does not mean same fitment', notes: 'A flat blade on an arm designed for framed (or the reverse) can sit at the wrong angle and judder/smear. Match attachment + length + curvature family.' }
];

var FILTERS = [
  { id: 'fil-engine', category: 'filter', code: 'Engine air filter', watts: 'measure L × W × thickness of the old filter', base: 'flat panel, round, or cylindrical shapes exist', use: 'Engine intake air', notes: 'Shape note: filters that look alike differ by millimetres and seal profile. Measure all three dimensions and the seal; a poor seal lets unfiltered air (and grit) into the engine. Do not guess by looks.' },
  { id: 'fil-cabin', category: 'filter', code: 'Cabin / pollen filter', watts: 'measure L × W × thickness; note rigid vs flexible frame', base: 'panel behind glovebox / under scuttle (varies)', use: 'Cabin ventilation air', notes: 'Note the airflow arrow direction and whether it is plain or activated-carbon type. A filter folded in wrong or fitted backwards restricts airflow and mists the screen. Measure — do not guess.' },
  { id: 'fil-measure', category: 'filter', code: 'Measuring any filter', watts: 'L × W × thickness + seal type + any locating tabs', base: 'photograph old vs new side by side before fitting', use: 'Avoiding wrong-part returns and air leaks', notes: 'If the new filter needs force, it is probably wrong. Check housing clips/seal seat fully; trapped leaves in the housing mimic a blocked filter.' }
];

/* Combined searchable reference list. */
var REFERENCE = BULBS.concat(BATTERY_SIZES, WIPERS, FILTERS);

/* ---------------- pure calculators ---------------- */

/* Wheel offset (ET) change. ET = distance in mm from wheel centreline
   to mounting face; LOWER ET pushes the wheel OUT.
   centrelineShiftMm > 0 = wheel centre moves outward.
   outerPokeChangeMm > 0 = outer lip moves outward (more poke).
   innerClearanceChangeMm > 0 = more room to suspension/brakes.
   Widths in inches, optional (default: unchanged). Null if invalid. */
function etChange(oldEt, newEt, oldWidthIn, newWidthIn) {
  var o = num(oldEt), n = num(newEt);
  var ow = oldWidthIn == null ? null : num(oldWidthIn);
  var nw = newWidthIn == null ? ow : num(newWidthIn);
  if (!isFinite(o) || !isFinite(n)) return null;
  if (ow != null && !(ow > 0)) return null;
  if (nw != null && !(nw > 0)) return null;
  var shift = o - n;
  var halfWidthChange = (ow != null && nw != null) ? (nw - ow) * 25.4 / 2 : 0;
  return {
    centrelineShiftMm: shift,
    outerPokeChangeMm: shift + halfWidthChange,
    innerClearanceChangeMm: shift - halfWidthChange,
    trackChangeMm: shift * 2
  };
}

/* PCD from measuring between ADJACENT stud holes (centre to centre):
   chord = PCD * sin(pi / studs), so PCD = adjacent / sin(pi / studs).
   For 4-stud that is adjacent * sqrt(2); measuring across opposite
   holes on 4-stud gives PCD directly. Returns mm, NaN if invalid. */
function pcdFromAdjacent(studs, adjacentMm) {
  var s = num(studs), a = num(adjacentMm);
  if (!(s >= 3) || Math.floor(s) !== s || !(a > 0)) return NaN;
  return a / Math.sin(Math.PI / s);
}

/* Hours a battery can supply a steady load.
   usable accepts 0.5 or 50 (percent of Ah you are willing to use;
   ~50% is a generic planning figure for lead-acid, deep discharge
   shortens life). Returns {hours, days, usableAh} or null. */
function batteryDrainTime(ah, loadAmps, usable) {
  var cap = num(ah), load = num(loadAmps);
  var u = usable == null ? 0.5 : num(usable);
  if (u > 1) u = u / 100;
  if (!(cap > 0) || !(load > 0) || !(u > 0 && u <= 1)) return null;
  var hours = cap * u / load;
  return { hours: hours, days: hours / 24, usableAh: cap * u };
}

var FUSE_SIZES = [3, 5, 7.5, 10, 15, 20, 25, 30, 40];
/* Bulb current + fuse HINT. amps = watts * count / volts.
   fuseHintA = smallest standard blade fuse at least 25% above the
   steady current (generic planning margin), or null if beyond list.
   This is a hint for checking an existing circuit — NEVER uprate a
   fuse beyond the wire/lamp rating to stop it blowing. Null if invalid. */
function bulbAmps(watts, volts, count) {
  var w = num(watts), v = volts == null ? 12 : num(volts), c = count == null ? 1 : num(count);
  if (!(w > 0) || !(v > 0) || !(c > 0) || Math.floor(c) !== c) return null;
  var amps = w * c / v;
  var hint = null, i;
  for (i = 0; i < FUSE_SIZES.length; i++) {
    if (FUSE_SIZES[i] >= amps * 1.25) { hint = FUSE_SIZES[i]; break; }
  }
  return { amps: amps, totalWatts: w * c, volts: v, count: c, fuseHintA: hint };
}

/* Torque-wrench extension (crowfoot / adaptor) correction.
   With an extension of length E in line with the wrench (angle 0),
   the bolt sees MORE torque than the wrench setting:
     setNm = desiredNm * L / (L + E * cos(angle))
   L = wrench effective length (drive centre to handle load point),
   E = extension length (drive centre to bolt centre),
   angle = degrees between extension and wrench axis (90 = no change).
   Returns {setNm, factor, effectiveLengthMm} or null if invalid. */
function torqueExtension(desiredNm, wrenchLengthMm, extensionMm, angleDeg) {
  var t = num(desiredNm), L = num(wrenchLengthMm), E = num(extensionMm);
  var a = angleDeg == null ? 0 : num(angleDeg);
  if (!(t > 0) || !(L > 0) || !(E >= 0) || !isFinite(a)) return null;
  var eff = L + E * Math.cos(a * Math.PI / 180);
  if (!(eff > 0)) return null;
  return { setNm: t * L / eff, factor: L / eff, effectiveLengthMm: eff };
}

/* Search/filter reference entries by free text and/or category.
   Empty query returns all entries in the category (or all). */
function searchFitment(query, category) {
  var q = String(query == null ? '' : query).trim().toLowerCase();
  var cat = String(category == null ? '' : category).trim().toLowerCase();
  return REFERENCE.filter(function (e) {
    if (cat && cat !== 'all' && e.category !== cat) return false;
    if (!q) return true;
    var hay = (e.code + ' ' + e.category + ' ' + e.watts + ' ' + e.base + ' ' + e.use + ' ' + e.notes).toLowerCase();
    return q.split(/\s+/).every(function (word) { return hay.indexOf(word) !== -1; });
  });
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
  return '<table><thead><tr>' + head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
    rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') +
    '</tbody></table>';
}
function entryTable(entries) {
  return table(['Code', 'Rating / size', 'Base / type', 'Typical use (generic)', 'Test / fitting notes'],
    entries.map(function (e) { return [e.code, e.watts, e.base, e.use, e.notes]; }));
}
function field(id, label, value, step) {
  return '<label for="' + id + '">' + esc(label) + '<input id="' + id + '" type="number" inputmode="decimal" step="' +
    (step || 'any') + '" value="' + esc(value) + '"></label>';
}
function val(el, id) { var n = el.querySelector('#' + id); return n ? Number(n.value) : NaN; }
function setOut(el, id, text) { var n = el.querySelector('#' + id); if (n) n.textContent = text; }
function on(el, id, evt, fn) { var n = el.querySelector('#' + id); if (n) n.addEventListener(evt, fn); }

/* ---------------- render ---------------- */
function renderFitment(el) {
  if (!el) return;
  var html = '<h2>🔩 Fitment — bulbs, batteries, wipers, wheels</h2>' + banner(
    'A code below identifies a part family, never that it fits a specific car.') +

  '<div class="card"><label for="fitSearch">🔎 Search reference (e.g. H7, festoon, AGM, J-hook, layout)' +
  '<input id="fitSearch" type="search" placeholder="Type to search…" autocomplete="off" enterkeyhint="search"></label>' +
  '<label for="fitCategory">Category<select id="fitCategory">' +
  '<option value="all">All categories</option><option value="bulb">Bulbs</option>' +
  '<option value="battery">Batteries</option><option value="wiper">Wipers</option>' +
  '<option value="filter">Filters</option></select></label>' +
  '<p class="muted" id="fitCount" aria-live="polite"></p><div id="fitResults"></div></div>' +

  card('💡 Bulb types reference (generic codes)', 'bulb h1 h3 h4 h7 h11 hb3 hb4 9005 9006 w5w t10 p21w py21w r5w c5w festoon xenon d1s d2s d3s d4s',
    entryTable(BULBS) +
    '<p class="warn">⚠️ Xenon (D1S/D2S/D3S/D4S): the igniter/ballast makes very high voltage pulses — never probe its output, never run a xenon bulb outside its lamp, switch off and follow the manual. Pink/flickering xenon usually = bulb at end of life; swapping sides separates bulb from ballast.</p>' +
    '<p class="warn">⚠️ LED retrofit bulbs in halogen lamps (NL/EU): a lamp is type-approved as a unit with its original bulb type. An LED retrofit can change the beam pattern, dazzle others, trigger bulb-out warnings and fail APK/inspection or be illegal on the road unless the lamp + bulb combination is approved for that use. Resistor "CAN-bus cancellers" get hot. Verify current RDW/APK rules and approval markings before fitting — this page does not approve any retrofit.</p>' +
    '<ul><li>Never fit a higher-wattage bulb than the lamp/holder is rated for — melted reflectors and plugs follow.</li>' +
    '<li>One side out: swap bulbs side to side. Fault moves = bulb; fault stays = feed, earth, connector or module. Measure voltage drop on feed AND earth with the lamp on.</li>' +
    '<li>Both sides out together is rarely two bulbs — check fuse, switch/stalk, relay/module and shared earth first.</li></ul>') +

  card('🔋 Battery reference — sizes, terminals, technology (generic)', 'battery en l1 l2 l3 027 096 terminal layout hold-down agm efb flooded start-stop cca ah reserve capacity date code charging bms coding',
    entryTable(BATTERY_SIZES) +
    '<h4>Technology: flooded vs EFB vs AGM (generic)</h4>' +
    table(['Type', 'Generic character', 'Start-stop note'], [
      ['Flooded (wet)', 'Standard lead-acid, lowest cost', 'Generally NOT for start-stop unless the car specifies it — deep cycling kills it early'],
      ['EFB (enhanced flooded)', 'Stronger flooded design for cycling', 'For entry start-stop systems that specify EFB; do not downgrade an AGM car to EFB'],
      ['AGM (absorbent glass mat)', 'Sealed, high cycle life, low internal resistance', 'For higher-demand start-stop / recuperation systems that specify AGM; needs AGM-capable charging profile']
    ]) +
    '<p>Rule of thumb (verify): fit the same technology or better only where the maker allows it — never downgrade. Wrong type = short life, start-stop disabled, charging faults.</p>' +
    '<h4>Reading the label (generic)</h4><ul>' +
    '<li><strong>Ah (amp-hours)</strong> = capacity, usually quoted at the 20-hour rate (C20): a 70 Ah battery ideally gives 3.5 A for 20 h. Bigger Ah is not automatically better if it does not fit/clamp or the charging system is coded for a smaller battery.</li>' +
    '<li><strong>CCA (cold cranking amps)</strong> = cranking power when cold. EN, SAE and DIN CCA figures are measured differently and are NOT directly interchangeable — compare like with like, same standard letter.</li>' +
    '<li><strong>Reserve capacity (RC)</strong> = minutes the battery can supply 25 A before falling to 10.5 V (generic definition). Useful for "how long with lights on, engine off" thinking — see drain calculator.</li>' +
    '<li><strong>Date code:</strong> makers stamp production date in their own formats (week/year, coded letters, top-label or case stamp) — there is no universal decoder. If age matters, use the maker\'s own key or the seller\'s invoice; do not invent a decode. A "new" battery that sat discharged for months is already aged.</li>' +
    '<li><strong>Charging voltage (generic):</strong> many 12 V systems charge around 13.8–14.6 V with the engine running; smart-charge/BMS cars deliberately vary voltage, so one reading proves little. Bench chargers: use the correct mode for AGM/EFB/flooded and follow charger + battery instructions; charge in a ventilated place (hydrogen gas), no sparks, acid burns — eye protection.</li>' +
    '<li><strong>Coding / registration (BMS):</strong> many modern cars must be told a new battery was fitted (capacity, technology, sometimes serial) so the battery management resets its ageing model — labelled <strong>verify</strong>: check the manual/scan tool for the exact car. Skipping required registration can cause over/undercharging and early failure of the new battery.</li></ul>') +

  card('🌧️ Wiper attachments + filters — measure, do not guess', 'wiper j-hook pinch tab side pin bayonet push button top lock measure length cabin filter engine air filter shape',
    entryTable(WIPERS) + entryTable(FILTERS) +
    '<p class="muted">Wiper test notes (generic): judder/smear after fitting = wrong attachment angle, bent arm, contaminated screen or worn arm spring — not always a bad blade. Clean the screen and rubber edge, check arm pivot play, and confirm the blade parks without hitting trim.</p>') +

  card('🛞 Wheels — PCD and offset (ET) explained (generic)', 'wheel pcd bolt pattern offset et centre bore spigot hub',
    '<ul>' +
    '<li><strong>PCD (pitch circle diameter)</strong> = diameter of the circle through the stud/bolt hole centres, written e.g. 5×112 (5 holes on 112 mm) as a FORMAT example only. PCD, hole count, centre bore and bolt seat type (conical vs spherical vs flat) must ALL match — "close" PCD wheels must never be forced on.</li>' +
    '<li><strong>Measuring PCD:</strong> 4-stud — measure centre-to-centre across opposite holes = PCD directly. 5-stud — measure centre-to-centre between two ADJACENT holes and use the calculator below (or a PCD gauge). Measuring hole edges instead of centres is the classic error.</li>' +
    '<li><strong>ET / offset</strong> = mm from wheel centreline to mounting face, stamped on the wheel (e.g. ET45 format example). Lower ET = wheel sits further OUT; higher ET = further IN. Changing ET changes track, steering feel, bearing load and clearance to arch and suspension — verify allowed sizes for the exact car, plus load rating and tyre size legality.</li>' +
    '<li><strong>Centre bore:</strong> the wheel should locate on the hub spigot; spigot rings adapt a larger bore, but a smaller bore will not fit. Bolts/nuts centre the wheel only if the design says so — verify.</li></ul>') +

  '<div class="card" data-search="calculator wheel offset et change poke clearance pcd"><h3>🧮 Wheel ET change + PCD from adjacent holes</h3>' +
  '<span class="badge warnb">' + GENERIC + ' geometry</span>' +
  '<div class="row">' + field('fitEtOld', 'Old ET (mm)', 45, '1') + field('fitEtNew', 'New ET (mm)', 35, '1') + '</div>' +
  '<div class="row">' + field('fitWOld', 'Old width (inch)', 7, '0.5') + field('fitWNew', 'New width (inch)', 7.5, '0.5') + '</div>' +
  '<button type="button" class="primary" id="fitEtBtn">Calculate ET change</button>' +
  '<p class="big" id="fitEtOut" aria-live="polite"></p>' +
  '<div class="row">' + field('fitStuds', 'Stud count', 5, '1') + field('fitAdj', 'Adjacent hole centres (mm)', 65.8, '0.1') + '</div>' +
  '<button type="button" class="primary" id="fitPcdBtn">Calculate PCD</button>' +
  '<p class="big" id="fitPcdOut" aria-live="polite"></p>' +
  '<p class="muted">Geometry only — it does not prove clearance at full lock/bump, brake clearance, or that the size is allowed for the car. Test-fit and verify.</p></div>' +

  '<div class="card" data-search="calculator battery drain time ah load amps hours"><h3>🧮 Battery drain time from Ah + load</h3>' +
  '<span class="badge warnb">' + GENERIC + ' estimate</span>' +
  '<div class="row">' + field('fitAh', 'Battery capacity (Ah)', 70) + field('fitLoad', 'Load (A)', 5, '0.1') +
  field('fitUsable', 'Usable capacity (%)', 50, '1') + '</div>' +
  '<button type="button" class="primary" id="fitDrainBtn">Calculate drain time</button>' +
  '<p class="big" id="fitDrainOut" aria-live="polite"></p>' +
  '<p class="muted">Example: 70 Ah at 5 A using 50% = 7 h. Real batteries give less when old, cold, or heavily loaded, and deep discharge shortens lead-acid life — a car that must still start needs far more reserve than this maths suggests.</p></div>' +

  '<div class="card" data-search="calculator bulb wattage amps fuse hint"><h3>🧮 Bulb wattage → amps + fuse hint</h3>' +
  '<span class="badge warnb">' + GENERIC + ' hint only</span>' +
  '<div class="row">' + field('fitWatts', 'Bulb watts (each)', 55) + field('fitVolts', 'Volts', 12, '0.1') +
  field('fitBulbCount', 'Bulb count', 2, '1') + '</div>' +
  '<button type="button" class="primary" id="fitBulbBtn">Calculate amps / fuse hint</button>' +
  '<p class="big" id="fitBulbOut" aria-live="polite"></p>' +
  '<p class="warn">⚠️ Fuse hint = smallest standard fuse ≥25% above steady current, for CHECKING a circuit only. Never uprate / fit a bigger fuse than the wire/lamp rating to stop blowing — find the short/overload instead.</p></div>' +

  '<div class="card" data-search="calculator torque wrench extension crowfoot correction"><h3>🧮 Torque-wrench extension correction</h3>' +
  '<span class="badge warnb">' + GENERIC + ' maths</span>' +
  '<p>With a crowfoot/extension in line, the bolt gets MORE torque than the wrench shows — set the wrench LOWER: set = desired × L ÷ (L + E·cos angle).</p>' +
  '<div class="row">' + field('fitTorque', 'Desired torque (Nm)', 100) + field('fitWrenchL', 'Wrench length L (mm)', 400, '1') + '</div>' +
  '<div class="row">' + field('fitExtE', 'Extension length E (mm)', 50, '1') + field('fitAngle', 'Angle (° , 0 = in line, 90 = sideways)', 0, '1') + '</div>' +
  '<button type="button" class="primary" id="fitTorqueBtn">Calculate wrench setting</button>' +
  '<p class="big" id="fitTorqueOut" aria-live="polite"></p>' +
  '<p class="muted">L = drive centre to where your hand loads the handle; E = drive centre to bolt centre. At 90° no correction is needed. The desired torque itself must come from the manual for that exact bolt — this calculator never supplies it.</p></div>';

  el.innerHTML = html;
  if (!el.querySelector) return;

  var renderResults = function () {
    var q = (el.querySelector('#fitSearch') || {}).value || '';
    var cat = (el.querySelector('#fitCategory') || {}).value || 'all';
    var hits = searchFitment(q, cat);
    var box = el.querySelector('#fitResults');
    if (box) {
      box.innerHTML = hits.length
        ? entryTable(hits)
        : '<p class="muted">No reference entries match — try a bulb code (H7), a size (L3), or clear the search.</p>';
    }
    setOut(el, 'fitCount', hits.length + ' of ' + REFERENCE.length + ' reference entries shown. All ' + GENERIC + ' — ' + VERIFY);
  };
  renderResults();
  on(el, 'fitSearch', 'input', renderResults);
  on(el, 'fitCategory', 'change', renderResults);

  on(el, 'fitEtBtn', 'click', function () {
    var r = etChange(val(el, 'fitEtOld'), val(el, 'fitEtNew'), val(el, 'fitWOld'), val(el, 'fitWNew'));
    if (!r) { setOut(el, 'fitEtOut', 'Check ET and width inputs.'); return; }
    var dir = function (v, outWord, inWord) {
      return fmt(Math.abs(v), 1) + ' mm ' + (v > 0 ? outWord : v < 0 ? inWord : '(no change)');
    };
    setOut(el, 'fitEtOut', 'Centreline moves ' + dir(r.centrelineShiftMm, 'out', 'in') +
      ' · outer lip ' + dir(r.outerPokeChangeMm, 'further out (more poke)', 'further in') +
      ' · inner clearance ' + (r.innerClearanceChangeMm >= 0 ? '+' : '') + fmt(r.innerClearanceChangeMm, 1) +
      ' mm · track ' + (r.trackChangeMm >= 0 ? '+' : '') + fmt(r.trackChangeMm, 1) + ' mm (geometry only, verify clearance/legality)');
  });
  on(el, 'fitPcdBtn', 'click', function () {
    var p = pcdFromAdjacent(val(el, 'fitStuds'), val(el, 'fitAdj'));
    setOut(el, 'fitPcdOut', isFinite(p)
      ? 'PCD ≈ ' + fmt(p, 1) + ' mm (' + val(el, 'fitStuds') + '×' + fmt(p, 1) + ' format) — confirm with a gauge/catalogue, centre bore and bolt seat must also match'
      : 'Enter stud count (3+) and adjacent centre-to-centre distance in mm.');
  });
  on(el, 'fitDrainBtn', 'click', function () {
    var r = batteryDrainTime(val(el, 'fitAh'), val(el, 'fitLoad'), val(el, 'fitUsable'));
    if (!r) { setOut(el, 'fitDrainOut', 'Check Ah, load (A) and usable % inputs.'); return; }
    setOut(el, 'fitDrainOut', '≈ ' + fmt(r.hours, 1) + ' h (' + fmt(r.days, 2) + ' days) using ' +
      fmt(r.usableAh, 1) + ' Ah — generic estimate, less when old/cold/heavily loaded');
  });
  on(el, 'fitBulbBtn', 'click', function () {
    var r = bulbAmps(val(el, 'fitWatts'), val(el, 'fitVolts'), val(el, 'fitBulbCount'));
    if (!r) { setOut(el, 'fitBulbOut', 'Check watts, volts and bulb count.'); return; }
    setOut(el, 'fitBulbOut', fmt(r.totalWatts, 0) + ' W total at ' + fmt(r.volts, 1) + ' V ≈ ' + fmt(r.amps, 2) + ' A' +
      (r.fuseHintA ? ' · fuse hint ' + r.fuseHintA + ' A (check only — never uprate beyond wire/lamp rating)' : ' · beyond standard blade-fuse hint range — check circuit design'));
  });
  on(el, 'fitTorqueBtn', 'click', function () {
    var r = torqueExtension(val(el, 'fitTorque'), val(el, 'fitWrenchL'), val(el, 'fitExtE'), val(el, 'fitAngle'));
    if (!r) { setOut(el, 'fitTorqueOut', 'Check torque, wrench length L, extension E and angle.'); return; }
    setOut(el, 'fitTorqueOut', 'Set wrench to ≈ ' + fmt(r.setNm, 1) + ' Nm to get ' + fmt(val(el, 'fitTorque'), 1) +
      ' Nm at the bolt (factor ' + fmt(r.factor, 3) + ', effective length ' + fmt(r.effectiveLengthMm, 0) + ' mm)');
  });
}

/* ---------------- exports ---------------- */
var api = {
  renderFitment: renderFitment,
  searchFitment: searchFitment,
  etChange: etChange,
  pcdFromAdjacent: pcdFromAdjacent,
  batteryDrainTime: batteryDrainTime,
  bulbAmps: bulbAmps,
  torqueExtension: torqueExtension,
  BULBS: BULBS,
  BATTERY_SIZES: BATTERY_SIZES,
  WIPERS: WIPERS,
  FILTERS: FILTERS,
  REFERENCE: REFERENCE
};
if (typeof window !== 'undefined') window.MecanoFitment = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
