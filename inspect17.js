'use strict';
/* MecanoData inspect17 (v17) — LOCAL ONLY, no network, nothing sent anywhere.
   🔍 Vehicle inspection pre-check (APK/ITV-style, GENERIC).
   This is a generic workshop pre-check to find obvious faults before an
   official inspection. It is NOT OEM data and NOT the official APK (NL) /
   ITV (ES) criteria — limits, wording and pass/fail decisions differ per
   country and vehicle, and only the official inspection decides.
   State lives in localStorage key mecano_inspect17_v1 (this device only).
   Pure helpers first (tested in Node by test-inspect17.mjs); DOM rendering
   is defensive (guarded localStorage, esc() on all user text). */
(function () {

var INSPECT_KEY = 'mecano_inspect17_v1';
var STATUSES = ['ok', 'fail', 'na', 'unchecked'];
var SEVERITIES = ['danger', 'major', 'minor'];
var MAX_KM = 9999999;

/* ---------------- checklist data (GENERIC — NOT OEM) ----------------
   severity = how serious a FAIL on this item is in this generic pre-check:
   danger = do not drive until fixed; major = fix before inspection;
   minor = fix soon / may still be noted at inspection.
   darija = simple Moroccan Darija gloss (Arabic script) for Mohamed. */

var GROUPS = [
  { id: 'lights',       en: 'Lights',                    darija: 'الضواو' },
  { id: 'brakes',       en: 'Brakes',                    darija: 'الفرانات' },
  { id: 'tyres',        en: 'Tyres / wheels',            darija: 'البنوات والروايض' },
  { id: 'steering',     en: 'Steering / suspension',     darija: 'الديريكسيون والتعليق' },
  { id: 'exhaust',      en: 'Exhaust / emissions',       darija: 'الشكمان والدخان' },
  { id: 'fluids',       en: 'Fluids / leaks',            darija: 'الزيوت والتسربات' },
  { id: 'body',         en: 'Body / glass',              darija: 'الكاروسري والزجاج' },
  { id: 'belts',        en: 'Seatbelts / airbag warning', darija: 'السمطات والإيرباك' },
  { id: 'wipers',       en: 'Wipers / horn',             darija: 'المساحات والكلاكسون' },
  { id: 'underbody',    en: 'Underbody',                 darija: 'تحت الطوموبيل' }
];

function chk(id, group, en, darija, severity, hint) {
  return { id: id, group: group, en: en, darija: darija, severity: severity, hint: hint };
}

var CHECKS = [
  /* lights */
  chk('light-dipped', 'lights', 'Dipped beam (both sides)', 'الضو القصير من جوج جيهات', 'major',
    'Generic check: both lamps on, same colour/brightness, no flicker.'),
  chk('light-main', 'lights', 'Main beam + blue tell-tale', 'الضو الطويل والعلامة الزرقاء', 'major',
    'Generic check: main beam works both sides and the dashboard tell-tale lights up.'),
  chk('light-indicators', 'lights', 'Indicators + hazard lights', 'السينيالات والرباعي', 'major',
    'Generic check: all corners flash at normal speed; hazards work with ignition off where fitted.'),
  chk('light-brake', 'lights', 'Brake lights (incl. high-level)', 'ضواو الفران', 'major',
    'Generic check: press pedal, every brake lamp lights brightly and goes out on release.'),
  chk('light-rear-plate', 'lights', 'Rear lights + number-plate light', 'الضواو اللورانيين وضو البلاكة', 'minor',
    'Generic check: tail lights and plate light on with side lights.'),
  chk('light-fog-reverse', 'lights', 'Fog light(s) + reversing light', 'ضو الضباب وضو المارش أريير', 'minor',
    'Generic check: rear fog (and front if fitted) plus reverse light in reverse gear.'),
  chk('light-lenses-aim', 'lights', 'Headlamp lenses / aim / height adjuster', 'زجاج الضواو والتعديل ديالهم', 'major',
    'Generic check: lenses not cracked/cloudy, beam pattern roughly level on a wall, adjuster moves beam.'),

  /* brakes */
  chk('brake-pedal', 'brakes', 'Brake pedal feel / travel', 'إحساس بيدال الفران', 'danger',
    'Generic check: firm pedal, not spongy, does not slowly sink under steady pressure.'),
  chk('brake-road', 'brakes', 'Braking straight / no pulling or grinding', 'الفران كيوقف مستقيم بلا صوت', 'danger',
    'Generic check: safe road test — stops straight, no grinding, judder or pulling to one side.'),
  chk('brake-hand', 'brakes', 'Handbrake / parking brake holds', 'فران اليد كيشد', 'major',
    'Generic check: holds the car on a slope, lever/button travel reasonable, releases fully.'),
  chk('brake-discs-pads', 'brakes', 'Discs / pads visible wear', 'الديسكات والبلاكيطات', 'major',
    'Generic check: pad material left, discs not deeply scored/cracked — verify minimum thickness in the official manual.'),
  chk('brake-hoses', 'brakes', 'Brake hoses / pipes condition', 'تيوات الفران', 'danger',
    'Generic check: no cracks, bulges, chafing or wet leaks at hoses and metal pipes.'),
  chk('brake-fluid', 'brakes', 'Brake fluid level / leak', 'مستوى زيت الفران', 'danger',
    'Generic check: level between MIN/MAX; a low level means find the leak or worn pads — do not just top up.'),
  chk('brake-abs-warning', 'brakes', 'ABS / brake warning light goes out', 'علامة ABS كتطفى', 'major',
    'Generic check: warning lights come on with ignition, then go out after start and stay out.'),

  /* tyres / wheels */
  chk('tyre-tread', 'tyres', 'Tyre tread depth (all tyres)', 'عمق نقش البنوات', 'major',
    'Generic check: measure across the tread; legal minimum varies by country — verify the local rule, replace well before it.'),
  chk('tyre-sidewall', 'tyres', 'Sidewall cuts / bulges / exposed cord', 'جنب البنو مقطع ولا منفوخ', 'danger',
    'Generic check: no cuts, bulges, cracks or visible cord/fabric anywhere on the tyre.'),
  chk('tyre-pressure', 'tyres', 'Tyre pressures (incl. spare if fitted)', 'ضغط البنوات', 'minor',
    'Generic check: set to the door-sticker pressures for the load — generic values are not a substitute.'),
  chk('wheel-nuts', 'tyres', 'Wheel nuts / bolts tight', 'بولونات الروايض مشدودين', 'danger',
    'Generic check: every nut/bolt present and torqued — verify torque in the official manual for this car.'),
  chk('wheel-rims', 'tyres', 'Rims: cracks / heavy damage / balance feel', 'الجوانط ما مكسورينش', 'major',
    'Generic check: no cracks or big bends; no strong vibration at speed on the road test.'),
  chk('tyre-uneven', 'tyres', 'Uneven wear (alignment / suspension sign)', 'تآكل غير متساوي فالبنوات', 'minor',
    'Generic check: one-sided or feathered wear points to alignment or worn joints — find the cause.'),

  /* steering / suspension */
  chk('steer-play', 'steering', 'Steering free play / looseness', 'خلوص الديريكسيون', 'danger',
    'Generic check: small movements of the wheel move the road wheels; no clunks or big dead zone.'),
  chk('steer-assist', 'steering', 'Power steering: assistance / noise / leaks', 'الديريكسيون المعاونة', 'major',
    'Generic check: light and even both ways, no whining, fluid (if hydraulic) at level, no leaks.'),
  chk('steer-joints', 'steering', 'Ball joints / track-rod ends play', 'الروتيلات والبيالات', 'danger',
    'Generic check: lever/rock the wheel on a lift or jack — no play, boots intact, no knocking.'),
  chk('susp-shocks', 'steering', 'Shock absorbers: leaks / bounce test', 'الأمورتيسورات', 'major',
    'Generic check: no oil leaks; corner pushed down settles in about one bounce.'),
  chk('susp-springs', 'steering', 'Springs intact, car sits level', 'الروسورات والطوموبيل مستوية', 'major',
    'Generic check: no broken coils, car level side to side, no rubbing on tyres.'),
  chk('wheel-bearings', 'steering', 'Wheel bearings: noise / play', 'الرولمونات ديال الروايض', 'major',
    'Generic check: spin and rock each wheel — smooth and quiet, no play or rumbling.'),

  /* exhaust / emissions */
  chk('exhaust-leak', 'exhaust', 'Exhaust leak / blowing noise', 'تسرب فالشكمان', 'major',
    'Generic check: listen and feel (carefully, hot) at joints; no blowing, soot marks or fumes in the cabin.'),
  chk('exhaust-mounts', 'exhaust', 'Exhaust secure on its mounts', 'الشكمان مشدود مزيان', 'minor',
    'Generic check: rubbers intact, system does not knock or hang low.'),
  chk('emissions-smoke', 'exhaust', 'Exhaust smoke colour (warm engine)', 'لون دخان الشكمان', 'major',
    'Generic check: no persistent blue (oil), black (rich) or white (coolant) smoke once warm.'),
  chk('emissions-mil', 'exhaust', 'Engine / emissions warning light out', 'علامة الموتور كتطفى', 'major',
    'Generic check: MIL on with ignition, out after start; if it stays on, read fault codes before inspection.'),
  chk('emissions-idle', 'exhaust', 'Idle steady, no misfire feel', 'الرالونتي ثابت', 'minor',
    'Generic check: warm idle steady, no shaking/misfire; rough running usually means emissions trouble too.'),

  /* fluids / leaks */
  chk('fluid-oil', 'fluids', 'Engine oil level + obvious leaks', 'مستوى زيت الموتور والتسربات', 'major',
    'Generic check: level on dipstick between marks; no fresh drips under the engine.'),
  chk('fluid-coolant', 'fluids', 'Coolant level / hoses / leaks', 'ماء الرادياتور والتيوات', 'major',
    'Generic check: cold level between MIN/MAX, hoses not swollen/cracked, no pink/green crust or drips.'),
  chk('fluid-fuel-leak', 'fluids', 'Fuel leak / strong fuel smell', 'تسرب البنزين ولا المازوط', 'danger',
    'Generic check: any fuel leak or strong smell = do not drive until fixed; check lines, filter and tank area.'),
  chk('fluid-gearbox', 'fluids', 'Gearbox / driveshaft seal leaks', 'تسرب زيت البواطة', 'minor',
    'Generic check: casing and shaft seals dry or only slight misting; fresh drips need repair.'),
  chk('fluid-washer', 'fluids', 'Washer fluid filled', 'ماء المساحات عامر', 'minor',
    'Generic check: reservoir filled so washers can be tested at inspection.'),

  /* body / glass */
  chk('body-windscreen', 'body', 'Windscreen: cracks / chips in view', 'الزجاج الأمامي ما مكسورش', 'major',
    'Generic check: no cracks or big chips in the driver view / wiper sweep; rules vary — verify locally.'),
  chk('body-mirrors', 'body', 'Mirrors present, secure, glass intact', 'المرايات كاملين', 'major',
    'Generic check: both door mirrors (and interior) secure, adjustable, glass not cracked.'),
  chk('body-doors', 'body', 'Doors / bonnet / boot open, close, latch', 'البيبان والكابو كيتسدو', 'major',
    'Generic check: every door latches shut and opens from inside and outside; bonnet safety catch works.'),
  chk('body-sharp-rust', 'body', 'Sharp edges / serious body corrosion', 'حواف حادة ولا صدأ خطير', 'major',
    'Generic check: no sharp torn metal; sill/arch rust checked for structural weakness, not just surface.'),
  chk('body-bumpers', 'body', 'Bumpers / trim secure', 'البارشوك مشدود', 'minor',
    'Generic check: bumpers and trim firmly fixed, nothing loose that could fall off.'),
  chk('body-plates', 'body', 'Number plates secure + legible', 'البلاكات واضحين ومشدودين', 'minor',
    'Generic check: plates firmly fixed, characters clean and readable, correct plates for the car.'),

  /* seatbelts / airbag */
  chk('belt-webbing', 'belts', 'Seatbelts: webbing, buckle, retract', 'السمطات كيخدمو', 'danger',
    'Generic check: every belt pulls out, locks on a sharp tug, buckles click and release, webbing not cut/frayed.'),
  chk('belt-airbag-warning', 'belts', 'Airbag (SRS) warning light goes out', 'علامة الإيرباك كتطفى', 'major',
    'Generic check: SRS light on with ignition, then out; staying on means a fault to diagnose first.'),
  chk('belt-seats', 'belts', 'Seats secure, adjust + lock', 'الكراسى مشدودين', 'major',
    'Generic check: seats do not rock, sliders and recliners lock in position.'),
  chk('belt-headrests', 'belts', 'Headrests present where fitted', 'مساند الراس موجودين', 'minor',
    'Generic check: headrests present and lock at height where originally fitted.'),

  /* wipers / horn */
  chk('wiper-blades', 'wipers', 'Wipers clear the screen (all speeds)', 'المساحات كيمسحو مزيان', 'major',
    'Generic check: no smearing, judder or missed patches; intermittent and fast speeds work.'),
  chk('wiper-washers', 'wipers', 'Washers spray screen (and rear)', 'رشاش الماء كيخدم', 'minor',
    'Generic check: jets hit the screen, pump runs, rear washer works if fitted.'),
  chk('horn-works', 'wipers', 'Horn works', 'الكلاكسون كيخدم', 'major',
    'Generic check: clear single tone from the wheel button, works every press.'),
  chk('demister-works', 'wipers', 'Heater / demister blows warm', 'الشوفاج كيدفي وكيزيل الضباب', 'minor',
    'Generic check: fan speeds work and warm air reaches the windscreen.'),

  /* underbody */
  chk('under-corrosion', 'underbody', 'Structural corrosion (sills, floor, mounts)', 'صدأ خطير تحت الطوموبيل', 'danger',
    'Generic check: poke suspect areas — holes or crumbling metal at sills, floor, subframe or seatbelt mounts = danger.'),
  chk('under-pipes', 'underbody', 'Brake / fuel pipes corrosion underneath', 'تيوات الفران والوقود من تحت', 'danger',
    'Generic check: metal pipes not heavily corroded, clipped in place, no leaks.'),
  chk('under-subframe', 'underbody', 'Subframe / suspension mounts secure', 'البرسو والتعليق مشدودين', 'danger',
    'Generic check: mounting bolts present, bushes not torn out, no cracks around mounts.'),
  chk('under-cv-boots', 'underbody', 'CV / driveshaft boots intact', 'كاوتشو الكاردان سليم', 'major',
    'Generic check: boots not split, no grease flung around the wheel arch or gearbox.'),
  chk('under-leaks-shield', 'underbody', 'Undertrays / heat shields secure, no big drips', 'الغطاوات من تحت مشدودين', 'minor',
    'Generic check: trays and shields fixed, not dragging; no fresh puddle-forming leaks.')
];

var CHECK_BY_ID = {};
CHECKS.forEach(function (c) { CHECK_BY_ID[c.id] = c; });
var GROUP_BY_ID = {};
GROUPS.forEach(function (g) { GROUP_BY_ID[g.id] = g; });

/* ---------------- pure helpers ---------------- */

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

/* Single-line plain text: strip control chars/newlines, trim, cap length. */
function cleanText(v, max) {
  if (v == null) return '';
  var s = String(v).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
  max = max || 160;
  return s.length > max ? s.slice(0, max) : s;
}

/* Multi-line notes: keep line breaks, strip other controls, cap length. */
function cleanNotes(v, max) {
  if (v == null) return '';
  var s = String(v).replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]+/g, ' ')
    .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  max = max || 2000;
  return s.length > max ? s.slice(0, max) : s;
}

/* Parse a km number. Accepts numbers and numeric strings, including
   Dutch thousand separators ("185.000", "185 000"). Null for junk. */
function parseNum(v) {
  if (typeof v === 'number') return isFinite(v) ? v : null;
  if (typeof v !== 'string') return null;
  var s = v.trim().replace(/\s+/g, '');
  if (!s) return null;
  if (/^-?\d{1,3}([.,]\d{3})+$/.test(s)) s = s.replace(/[.,]/g, '');
  else if (/^-?\d+,\d+$/.test(s)) s = s.replace(',', '.');
  var n = Number(s);
  return isFinite(n) ? n : null;
}

function cleanKm(v) {
  var n = parseNum(v);
  if (n == null || n < 0 || n > MAX_KM) return null;
  return Math.round(n);
}

function isLeap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
function daysInMonth(y, mo) {
  return [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1];
}

/* Strict YYYY-MM-DD that is a real calendar date, else ''. */
function cleanDate(v) {
  if (typeof v !== 'string') return '';
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v.trim());
  if (!m) return '';
  var y = +m[1], mo = +m[2], d = +m[3];
  if (mo < 1 || mo > 12 || d < 1 || d > daysInMonth(y, mo)) return '';
  return m[1] + '-' + m[2] + '-' + m[3];
}

function cleanStatus(v) {
  if (typeof v !== 'string') return 'unchecked';
  var s = v.trim().toLowerCase();
  if (s === 'ok' || s === 'pass' || s === 'passed' || s === 'good') return 'ok';
  if (s === 'fail' || s === 'failed' || s === 'bad') return 'fail';
  if (s === 'na' || s === 'n/a' || s === 'n.a.' || s === 'not-applicable') return 'na';
  return 'unchecked';
}

function emptyState() {
  return {
    version: 1, car: '', plate: '', km: null, date: '',
    items: {}, itemNotes: {}, notes: ''
  };
}

/* sanitizeState(raw) — junk in, clean state out, nothing invented.
   Accepts items as {id: status} map or [{id, status, note}] array.
   Unknown check ids and unknown statuses are dropped/reset; only
   non-'unchecked' statuses and non-empty item notes are kept. */
function sanitizeState(raw) {
  var out = emptyState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  out.car = cleanText(raw.car, 80);
  out.plate = cleanText(raw.plate, 20).toUpperCase();
  out.km = cleanKm(raw.km);
  out.date = cleanDate(raw.date);
  out.notes = cleanNotes(raw.notes, 2000);

  function put(id, status, note) {
    if (!CHECK_BY_ID[id]) return;
    var st = cleanStatus(status);
    if (st !== 'unchecked') out.items[id] = st;
    var n = cleanText(note, 200);
    if (n) out.itemNotes[id] = n;
  }

  var items = raw.items;
  if (Array.isArray(items)) {
    items.slice(0, 500).forEach(function (it) {
      if (it && typeof it === 'object') put(cleanText(it.id, 60), it.status, it.note);
    });
  } else if (items && typeof items === 'object') {
    Object.keys(items).slice(0, 500).forEach(function (id) {
      var v = items[id];
      if (v && typeof v === 'object') put(id, v.status, v.note);
      else put(id, v, null);
    });
  }

  var itemNotes = raw.itemNotes;
  if (itemNotes && typeof itemNotes === 'object' && !Array.isArray(itemNotes)) {
    Object.keys(itemNotes).slice(0, 500).forEach(function (id) {
      if (!CHECK_BY_ID[id]) return;
      var n = cleanText(itemNotes[id], 200);
      if (n) out.itemNotes[id] = n;
    });
  }
  return out;
}

/* summarize(state) — counts + fail detail. Pure; sanitizes first. */
function summarize(raw) {
  var s = sanitizeState(raw);
  var sum = {
    total: CHECKS.length, ok: 0, fail: 0, na: 0, unchecked: 0,
    checked: 0, progressPct: 0,
    failDanger: 0, failMajor: 0, failMinor: 0, fails: []
  };
  CHECKS.forEach(function (c) {
    var st = s.items[c.id] || 'unchecked';
    sum[st]++;
    if (st === 'fail') {
      if (c.severity === 'danger') sum.failDanger++;
      else if (c.severity === 'major') sum.failMajor++;
      else sum.failMinor++;
      sum.fails.push({
        id: c.id, group: c.group, en: c.en, darija: c.darija,
        severity: c.severity, note: s.itemNotes[c.id] || ''
      });
    }
  });
  sum.checked = sum.ok + sum.fail + sum.na;
  sum.progressPct = sum.total ? Math.round((sum.checked / sum.total) * 100) : 0;
  return sum;
}

function isSummary(x) {
  return !!(x && typeof x === 'object' && !Array.isArray(x) &&
    typeof x.failDanger === 'number' && typeof x.unchecked === 'number' &&
    typeof x.total === 'number' && !x.items);
}

/* verdictFor(stateOrSummary) — generic guidance only, never a promise
   about the official result. Precedence: danger > major > incomplete
   (when only minor fails / nothing failed yet) > minor > ready. */
function verdictFor(input) {
  var sum = isSummary(input) ? input : summarize(input);
  var v = {
    code: 'incomplete', label: '', message: '',
    total: sum.total, ok: sum.ok, fail: sum.fail, na: sum.na,
    unchecked: sum.unchecked, checked: sum.checked,
    progressPct: sum.progressPct,
    failDanger: sum.failDanger, failMajor: sum.failMajor, failMinor: sum.failMinor
  };
  var stillOpen = sum.unchecked > 0
    ? ' (' + sum.unchecked + ' item(s) still unchecked)' : '';
  if (sum.failDanger > 0) {
    v.code = 'danger';
    v.label = '🔴 DO NOT DRIVE — danger fail(s)';
    v.message = sum.failDanger + ' danger item(s) failed. Do not drive the car ' +
      'until fixed — repair first, then re-check' + stillOpen + '.';
  } else if (sum.failMajor > 0) {
    v.code = 'major';
    v.label = '🟠 Fix before inspection — major fail(s)';
    v.message = sum.failMajor + ' major item(s) failed. Fix these before the ' +
      'official APK/ITV, or expect a fail there' + stillOpen + '.';
  } else if (sum.unchecked > 0) {
    v.code = 'incomplete';
    v.label = '⚪ Incomplete — keep checking';
    v.message = sum.unchecked + ' of ' + sum.total + ' item(s) still unchecked' +
      (sum.failMinor > 0
        ? '; ' + sum.failMinor + ' minor fail(s) found so far' : '') +
      '. Finish the list before judging the car.';
  } else if (sum.failMinor > 0) {
    v.code = 'minor';
    v.label = '🟡 Minor fail(s) only';
    v.message = 'Only ' + sum.failMinor + ' minor item(s) failed in this generic ' +
      'pre-check. Fix them soon — the official inspection may still note them.';
  } else {
    v.code = 'ready';
    v.label = '🟢 No fails in this generic pre-check';
    v.message = 'Every item checked ok / n-a. This is not a pass guarantee — ' +
      'the official APK/ITV inspection decides.';
  }
  return v;
}

/* reportText(state) — plain-text report for copy/download. No phone
   numbers are collected or included anywhere in this module. */
function reportText(raw) {
  var s = sanitizeState(raw);
  var sum = summarize(s);
  var v = verdictFor(sum);
  var lines = [];
  lines.push('MecanoData — vehicle inspection pre-check (GENERIC — NOT OEM)');
  lines.push('Generic pre-check only: not official APK/ITV criteria. ' +
    'The official inspection decides.');
  lines.push('');
  lines.push('Car: ' + (s.car || '—'));
  lines.push('Plate: ' + (s.plate || '—'));
  lines.push('Km: ' + (s.km == null ? '—' : s.km));
  lines.push('Date: ' + (s.date || '—'));
  lines.push('');
  lines.push('Verdict: ' + v.label);
  lines.push(v.message);
  lines.push('Progress: ' + sum.checked + '/' + sum.total + ' checked (' +
    sum.progressPct + '%) — ok ' + sum.ok + ', fail ' + sum.fail +
    ' (danger ' + sum.failDanger + ', major ' + sum.failMajor +
    ', minor ' + sum.failMinor + '), n/a ' + sum.na +
    ', unchecked ' + sum.unchecked);
  lines.push('');

  lines.push('Failed items (' + sum.fails.length + '):');
  if (!sum.fails.length) {
    lines.push('- none');
  } else {
    /* danger first, then major, then minor; checklist order inside */
    var order = { danger: 0, major: 1, minor: 2 };
    sum.fails.slice().sort(function (a, b) {
      return order[a.severity] - order[b.severity];
    }).forEach(function (f) {
      var g = GROUP_BY_ID[f.group];
      lines.push('- [' + f.severity.toUpperCase() + '] ' +
        (g ? g.en + ' — ' : '') + f.en +
        (f.note ? ' — note: ' + f.note : ''));
    });
  }
  lines.push('');

  var unchecked = CHECKS.filter(function (c) {
    return !s.items[c.id];
  });
  lines.push('Unchecked items (' + unchecked.length + '):');
  if (!unchecked.length) lines.push('- none, list complete');
  else unchecked.forEach(function (c) { lines.push('- ' + c.en); });

  if (s.notes) {
    lines.push('');
    lines.push('Notes:');
    lines.push(s.notes);
  }
  lines.push('');
  lines.push('Checked with MecanoData inspect17 (local, generic — verify ' +
    'limits and criteria with the official inspection rules).');
  return lines.join('\n');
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
    var raw = lsRaw(INSPECT_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(INSPECT_KEY, JSON.stringify(sanitizeState(state)));
}

function todayLocalISO() {
  var d = new Date();
  function p(n) { return (n < 10 ? '0' : '') + n; }
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

/* ---------------- UI ---------------- */

var SEV_BADGE = {
  danger: 'badge bad', major: 'badge warnb', minor: 'badge'
};
var SEV_LABEL = { danger: '🔴 danger', major: '🟠 major', minor: '🟡 minor' };
var STATUS_BTN = [
  { status: 'ok', label: '✅ OK', bg: '#1f7a3d' },
  { status: 'fail', label: '❌ FAIL', bg: '#7f1d1d' },
  { status: 'na', label: '➖ N/A', bg: '#713f12' }
];

function downloadText(filename, text) {
  try {
    var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) {} }, 1000);
    return true;
  } catch (e) { return false; }
}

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

/* renderInspect17(el) — parent integrates the tab; second arg is internal
   (status message + scroll position preserved across re-renders). */
function renderInspect17(el, keep) {
  if (!el || typeof document === 'undefined') return;
  keep = keep || {};
  var state = loadState();
  if (!state.date) state.date = todayLocalISO();
  var sum = summarize(state);
  var v = verdictFor(sum);
  var verdictBadge = v.code === 'danger' ? 'badge bad'
    : (v.code === 'major' || v.code === 'minor') ? 'badge warnb'
    : v.code === 'ready' ? 'badge good' : 'badge';

  var groupsHtml = GROUPS.map(function (g) {
    var items = CHECKS.filter(function (c) { return c.group === g.id; });
    var gFail = items.filter(function (c) { return state.items[c.id] === 'fail'; }).length;
    var gDone = items.filter(function (c) { return !!state.items[c.id]; }).length;
    var itemsHtml = items.map(function (c) {
      var st = state.items[c.id] || 'unchecked';
      var btns = STATUS_BTN.map(function (b) {
        var active = st === b.status;
        return '<button type="button" data-i17-status="' + esc(c.id) + ':' + b.status + '"' +
          ' aria-pressed="' + (active ? 'true' : 'false') + '"' +
          (active
            ? ' style="background:' + b.bg + ';border-color:' + b.bg +
              ';color:#fff;font-weight:700"'
            : '') +
          '>' + b.label + '</button>';
      }).join('');
      var noteHtml = st === 'fail'
        ? '<label>Note (what is wrong?)<input type="text" maxlength="200" ' +
          'data-i17-note="' + esc(c.id) + '" value="' +
          esc(state.itemNotes[c.id] || '') +
          '" placeholder="e.g. left bulb dead"></label>'
        : '';
      return '<div class="card">' +
        '<p><strong>' + esc(c.en) + '</strong> ' +
        '<span class="' + SEV_BADGE[c.severity] + '">' + esc(SEV_LABEL[c.severity]) + '</span></p>' +
        '<p class="muted" dir="rtl" style="text-align:left">' + esc(c.darija) + '</p>' +
        '<p class="muted">' + esc(c.hint) + '</p>' +
        '<div class="btnrow" role="group" aria-label="' + esc(c.en) + '">' + btns + '</div>' +
        noteHtml +
        '</div>';
    }).join('');
    return '<details class="card" open><summary>' + esc(g.en) + ' · ' + esc(g.darija) +
      ' — ' + gDone + '/' + items.length +
      (gFail ? ' · ❌ ' + gFail + ' fail' : '') +
      '</summary>' + itemsHtml + '</details>';
  }).join('');

  el.innerHTML =
    '<div class="card"><h3>🔍 Vehicle inspection pre-check (APK / ITV)</h3>' +
    '<p><span class="badge warnb">GENERIC — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Generic pre-check to find obvious faults before the official ' +
    'inspection. This is <strong>not</strong> the official APK/ITV criteria and ' +
    'not a pass guarantee — the official inspection decides. Saved automatically ' +
    'on this device only; nothing is sent anywhere.</p>' +
    '<p><span class="' + verdictBadge + '">' + esc(v.label) + '</span></p>' +
    '<p>' + esc(v.message) + '</p>' +
    '<p>Progress: <strong>' + sum.checked + '/' + sum.total + ' (' + sum.progressPct +
    '%)</strong> · ✅ ' + sum.ok + ' ok · ❌ ' + sum.fail + ' fail (🔴 ' + sum.failDanger +
    ' · 🟠 ' + sum.failMajor + ' · 🟡 ' + sum.failMinor + ') · ➖ ' + sum.na +
    ' n/a · ⚪ ' + sum.unchecked + ' unchecked</p>' +
    '<div style="background:#24384d;border-radius:999px;height:12px;overflow:hidden" ' +
    'role="progressbar" aria-valuenow="' + sum.progressPct + '" aria-valuemin="0" aria-valuemax="100">' +
    '<div style="background:#1f7a3d;height:12px;width:' + sum.progressPct + '%"></div></div>' +
    '<p class="muted" data-i17-msg role="status" aria-live="polite">' +
    esc(keep.msg || '') + '</p></div>' +

    '<div class="card"><h3>🚗 Car</h3>' +
    '<div class="row">' +
    '<label>Car<input type="text" maxlength="80" data-i17-field="car" value="' +
      esc(state.car) + '" placeholder="e.g. VW Golf 7 1.6 TDI"></label>' +
    '<label>Plate<input type="text" maxlength="20" data-i17-field="plate" value="' +
      esc(state.plate) + '" placeholder="e.g. AB-123-C" autocapitalize="characters"></label>' +
    '<label>Km<input type="number" inputmode="numeric" min="0" step="1" data-i17-field="km" value="' +
      esc(state.km == null ? '' : state.km) + '" placeholder="e.g. 185000"></label>' +
    '<label>Date<input type="date" data-i17-field="date" value="' +
      esc(state.date) + '"></label>' +
    '</div>' +
    '<label>Notes<textarea rows="3" maxlength="2000" data-i17-field="notes" ' +
    'placeholder="General notes for this inspection…">' + esc(state.notes) +
    '</textarea></label></div>' +

    groupsHtml +

    '<div class="card"><h3>📋 Report</h3>' +
    '<div class="btnrow">' +
    '<button type="button" data-i17-copy>Copy report</button>' +
    '<button type="button" data-i17-download>Download .txt</button>' +
    '<button type="button" data-i17-reset>Reset / new inspection</button>' +
    '</div>' +
    '<details><summary>Preview report</summary>' +
    '<pre data-i17-preview>' + esc(reportText(state)) + '</pre></details>' +
    '<p class="muted">Tip: tap the same OK / FAIL / N/A button again to clear it ' +
    'back to unchecked. Print via Download .txt, or copy the report into any app.</p>' +
    '</div>';

  if (typeof keep.scrollY === 'number' && typeof window !== 'undefined') {
    try { window.scrollTo(0, keep.scrollY); } catch (e) {}
  }

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-i17-msg]'); if (m) m.textContent = t; }
  function persist() {
    var okSave = saveState(state);
    if (!okSave) msg('⚠️ Could not save on this device (storage full/blocked).');
    return okSave;
  }
  function refreshPreview() {
    var pre = q('[data-i17-preview]');
    if (pre) pre.textContent = reportText(state);
  }
  function rerender(m) {
    var y = 0;
    try { y = window.scrollY || 0; } catch (e) {}
    renderInspect17(el, { msg: m || '', scrollY: y });
  }

  /* car / plate / km / date / notes: save as you type, no re-render */
  Array.prototype.forEach.call(el.querySelectorAll('[data-i17-field]'), function (input) {
    input.addEventListener('input', function () {
      var field = input.getAttribute('data-i17-field');
      if (field === 'km') state.km = cleanKm(input.value);
      else if (field === 'date') state.date = cleanDate(input.value);
      else if (field === 'notes') state.notes = cleanNotes(input.value, 2000);
      else if (field === 'plate') state.plate = cleanText(input.value, 20).toUpperCase();
      else if (field === 'car') state.car = cleanText(input.value, 80);
      persist();
      refreshPreview();
    });
  });

  /* per-failed-item notes: save as you type, no re-render */
  Array.prototype.forEach.call(el.querySelectorAll('[data-i17-note]'), function (input) {
    input.addEventListener('input', function () {
      var id = input.getAttribute('data-i17-note');
      if (!CHECK_BY_ID[id]) return;
      var n = cleanText(input.value, 200);
      if (n) state.itemNotes[id] = n;
      else delete state.itemNotes[id];
      persist();
      refreshPreview();
    });
  });

  /* OK / FAIL / N/A tap buttons; tapping the active one clears it */
  Array.prototype.forEach.call(el.querySelectorAll('[data-i17-status]'), function (btn) {
    btn.addEventListener('click', function () {
      var parts = String(btn.getAttribute('data-i17-status') || '').split(':');
      var id = parts[0], status = cleanStatus(parts[1]);
      if (!CHECK_BY_ID[id] || status === 'unchecked') return;
      if (state.items[id] === status) delete state.items[id];
      else state.items[id] = status;
      persist();
      rerender('');
    });
  });

  var copyBtn = q('[data-i17-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(reportText(state), function (okCopy) {
      msg(okCopy ? 'Report copied.' : 'Copy failed — open Preview and copy manually.');
    });
  });

  var dlBtn = q('[data-i17-download]');
  if (dlBtn) dlBtn.addEventListener('click', function () {
    var name = 'mecano-inspection-' +
      (state.plate ? state.plate.replace(/[^A-Za-z0-9-]+/g, '') + '-' : '') +
      (state.date || todayLocalISO()) + '.txt';
    msg(downloadText(name, reportText(state))
      ? 'Report downloaded (' + name + ').'
      : 'Download failed in this browser — use Copy report instead.');
  });

  var resetBtn = q('[data-i17-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    var proceed = true;
    try {
      if (typeof confirm === 'function') {
        proceed = confirm('Reset this inspection? Car, plate and all ' +
          'OK/FAIL marks on this device will be cleared.');
      }
    } catch (e) { proceed = false; }
    if (!proceed) { msg('Reset cancelled. Nothing was changed.'); return; }
    state = emptyState();
    state.date = todayLocalISO();
    persist();
    rerender('Inspection reset — new empty checklist.');
  });
}

var api = {
  renderInspect17: renderInspect17,
  CHECKS: CHECKS,
  GROUPS: GROUPS,
  STATUSES: STATUSES,
  SEVERITIES: SEVERITIES,
  INSPECT_KEY: INSPECT_KEY,
  sanitizeState: sanitizeState,
  summarize: summarize,
  verdictFor: verdictFor,
  reportText: reportText
};
if (typeof window !== 'undefined') window.MecanoInspect17 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
