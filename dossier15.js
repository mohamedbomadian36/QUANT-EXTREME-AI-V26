'use strict';
/* MecanoData dossier15 (v15) — LOCAL ONLY, no network, nothing sent anywhere.
   1) Maintenance-due tracker (siyana): entries in localStorage key
      mecano_due15_v1. Intervals are GENERIC starting points, NOT OEM data —
      always verify in the official manual for the engine code.
   2) Vehicle dossier plain-text summary from local data (active vehicle,
      garage counts, measurements, user-verified values, due list).
      Customer phone numbers are never included.
   3) Full local backup export/import of mecano_* localStorage keys only.
      A backup may contain customer names/phones/plates/VINs — keep private.
   Pure helpers first (tested in Node by test-dossier15.mjs); DOM rendering
   is defensive (guarded localStorage, esc() on all user text). */
(function () {

var DUE_KEY = 'mecano_due15_v1';
var ACTIVE_VEHICLE_KEY = 'mecano_active_vehicle_v1';
var GARAGE_KEY = 'mecano_garage_v4';
var MEASUREMENTS_KEY = 'mecano_measurements';
var OEM_VALUES_KEY = 'mecano_oem_values';
var BACKUP_MAX_BYTES = 5 * 1024 * 1024;
var PRESET_NOTE = 'generic starting point — verify in official manual for engine code';

/* Generic editable starting points ONLY — not OEM intervals. intervalKm or
   intervalMonths may be null when the item is purely time- or km-based. */
var PRESETS = [
  { id: 'oil-filter',        item: 'Engine oil + filter',        intervalKm: 10000,  intervalMonths: 12, note: PRESET_NOTE },
  { id: 'air-filter',        item: 'Air filter',                 intervalKm: 30000,  intervalMonths: 24, note: PRESET_NOTE },
  { id: 'fuel-filter-diesel', item: 'Fuel filter (diesel)',      intervalKm: 30000,  intervalMonths: 24, note: PRESET_NOTE },
  { id: 'spark-plugs-petrol', item: 'Spark plugs (petrol)',      intervalKm: 30000,  intervalMonths: 48, note: PRESET_NOTE },
  { id: 'brake-fluid',       item: 'Brake fluid',                intervalKm: null,   intervalMonths: 24, note: PRESET_NOTE },
  { id: 'coolant',           item: 'Coolant',                    intervalKm: 60000,  intervalMonths: 60, note: PRESET_NOTE },
  { id: 'timing-belt',       item: 'Timing belt (+ water pump)', intervalKm: 120000, intervalMonths: 72, note: PRESET_NOTE },
  { id: 'gearbox-oil',       item: 'Gearbox oil',                intervalKm: 60000,  intervalMonths: 60, note: PRESET_NOTE },
  { id: 'apk-nl',            item: 'APK / inspection (NL)',      intervalKm: null,   intervalMonths: 12, note: PRESET_NOTE },
  { id: 'tyres-check',       item: 'Tyres check / rotation',     intervalKm: 10000,  intervalMonths: 6,  note: PRESET_NOTE }
];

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

/* Parse a km/month number. Accepts numbers and numeric strings, including
   Dutch thousand separators ("120.000", "120 000"). Returns null for
   NaN/Infinity/empty/junk. Sign is preserved; callers reject negatives. */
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

/* km value: >= 0 finite -> rounded int, otherwise null. */
function cleanKm(v) {
  var n = parseNum(v);
  if (n == null || n < 0) return null;
  return Math.round(n);
}

/* Interval value: must be > 0, otherwise null (no interval). */
function cleanInterval(v) {
  var n = parseNum(v);
  if (n == null || n <= 0) return null;
  return Math.round(n);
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

function daysInMonth(y, mo) { /* mo 1-12 */
  return [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1];
}
function isLeap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }

function pad2(n) { return (n < 10 ? '0' : '') + n; }

/* Add whole months to a YYYY-MM-DD date, clamping month-end
   (2025-01-31 + 1mo -> 2025-02-28; leap year -> 2024-02-29).
   Pure calendar math, no Date/TZ involved. Returns '' on bad input. */
function addMonths(iso, months) {
  var clean = cleanDate(iso);
  var n = parseNum(months);
  if (!clean || n == null) return '';
  n = Math.round(n);
  var y = +clean.slice(0, 4), mo = +clean.slice(5, 7), d = +clean.slice(8, 10);
  var total = (y * 12 + (mo - 1)) + n;
  var ny = Math.floor(total / 12);
  var nmo = total - ny * 12 + 1;
  var nd = Math.min(d, daysInMonth(ny, nmo));
  return ny + '-' + pad2(nmo) + '-' + pad2(nd);
}

/* Whole days from aISO to bISO (b - a), UTC so no TZ drift. Null if invalid. */
function diffDays(aISO, bISO) {
  var a = cleanDate(aISO), b = cleanDate(bISO);
  if (!a || !b) return null;
  var ams = Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10));
  var bms = Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10));
  return Math.round((bms - ams) / 86400000);
}

function todayLocalISO() {
  var d = new Date();
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

function genId() {
  return 'due-' + Date.now().toString(36) + '-' +
    Math.floor(Math.random() * 0xffffffff).toString(36);
}

/* ---------------- maintenance-due entries ---------------- */

/* Sanitise any junk into a clean entry:
   {id, car, item, lastDate, lastKm, intervalKm, intervalMonths, currentKm}
   Invalid/negative/NaN numbers -> null; invalid date -> ''. Never invents
   service history: missing values stay missing. */
function sanitizeDue(entry) {
  var e = (entry && typeof entry === 'object' && !Array.isArray(entry)) ? entry : {};
  var id = cleanText(e.id, 80);
  return {
    id: id || genId(),
    car: cleanText(e.car, 120),
    item: cleanText(e.item, 120),
    lastDate: cleanDate(e.lastDate),
    lastKm: cleanKm(e.lastKm),
    intervalKm: cleanInterval(e.intervalKm),
    intervalMonths: cleanInterval(e.intervalMonths),
    currentKm: cleanKm(e.currentKm)
  };
}

/* Next due point from last service + interval. Each side is null when it
   cannot be computed from what was entered — never guessed. */
function nextDue(entry) {
  var e = sanitizeDue(entry);
  return {
    nextKm: (e.lastKm != null && e.intervalKm != null) ? e.lastKm + e.intervalKm : null,
    nextDate: (e.lastDate && e.intervalMonths != null) ? addMonths(e.lastDate, e.intervalMonths) : null
  };
}

/* dueStatus(entry, todayISO) ->
   {state:'overdue'|'due-soon'|'ok'|'unknown', nextKm, nextDate, kmLeft,
    daysLeft, reason}
   overdue:  currentKm >= nextKm OR today >= nextDate
   due-soon: kmLeft <= 1000 OR daysLeft <= 30 (and not overdue)
   unknown:  no computable next, or next exists but nothing to compare
             against (e.g. next km known but current km missing)
   todayISO defaults to today (local) when omitted; an invalid todayISO
   makes the date side unassessable instead of guessing. */
function dueStatus(entry, todayISO) {
  var e = sanitizeDue(entry);
  var today = (todayISO == null || todayISO === '') ? todayLocalISO() : cleanDate(todayISO);
  var nx = nextDue(e);
  var kmLeft = (nx.nextKm != null && e.currentKm != null) ? nx.nextKm - e.currentKm : null;
  var daysLeft = (nx.nextDate && today) ? diffDays(today, nx.nextDate) : null;

  var state, reason;
  if (nx.nextKm == null && nx.nextDate == null) {
    state = 'unknown';
    reason = 'Missing last service + interval — cannot compute next due. ' +
      'Add last date/km and an interval (ma kaynach ma3loumat kafya).';
  } else if ((kmLeft != null && kmLeft <= 0) || (daysLeft != null && daysLeft <= 0)) {
    state = 'overdue';
    var parts = [];
    if (kmLeft != null && kmLeft <= 0) {
      parts.push(kmLeft === 0 ? 'at the due km (' + nx.nextKm + ' km)'
        : Math.abs(kmLeft) + ' km past due (' + nx.nextKm + ' km)');
    }
    if (daysLeft != null && daysLeft <= 0) {
      parts.push(daysLeft === 0 ? 'due today (' + nx.nextDate + ')'
        : Math.abs(daysLeft) + ' day(s) past due date (' + nx.nextDate + ')');
    }
    reason = 'Overdue: ' + parts.join('; ') + '.';
  } else if ((kmLeft != null && kmLeft <= 1000) || (daysLeft != null && daysLeft <= 30)) {
    state = 'due-soon';
    var soon = [];
    if (kmLeft != null && kmLeft <= 1000) soon.push(kmLeft + ' km left');
    if (daysLeft != null && daysLeft <= 30) soon.push(daysLeft + ' day(s) left');
    reason = 'Due soon: ' + soon.join('; ') + '.';
  } else if (kmLeft == null && daysLeft == null) {
    state = 'unknown';
    reason = nx.nextKm != null
      ? 'Next due is ' + nx.nextKm + ' km but current km is missing — add current km to assess.'
      : 'Next due date is ' + nx.nextDate + ' but today could not be read — cannot assess.';
  } else {
    state = 'ok';
    var okParts = [];
    if (kmLeft != null) okParts.push(kmLeft + ' km left');
    if (daysLeft != null) okParts.push(daysLeft + ' day(s) left');
    reason = 'OK: ' + okParts.join('; ') + '.';
  }
  return {
    state: state,
    nextKm: nx.nextKm,
    nextDate: nx.nextDate,
    kmLeft: kmLeft,
    daysLeft: daysLeft,
    reason: reason
  };
}

var STATE_RANK = { 'overdue': 0, 'due-soon': 1, 'ok': 2, 'unknown': 3 };

/* Sorted copy (input not mutated): overdue, due-soon, ok, unknown; within a
   state by smallest kmLeft (falling back to daysLeft when no km side), then
   smallest daysLeft, then car/item for a stable order. */
function sortDue(entries, todayISO) {
  var list = Array.isArray(entries) ? entries.slice() : [];
  var decorated = list.map(function (entry, i) {
    var st = dueStatus(entry, todayISO);
    return { entry: entry, st: st, i: i };
  });
  decorated.sort(function (a, b) {
    var r = STATE_RANK[a.st.state] - STATE_RANK[b.st.state];
    if (r) return r;
    var au = a.st.kmLeft != null ? a.st.kmLeft : (a.st.daysLeft != null ? a.st.daysLeft : Infinity);
    var bu = b.st.kmLeft != null ? b.st.kmLeft : (b.st.daysLeft != null ? b.st.daysLeft : Infinity);
    if (au !== bu) return au - bu;
    var ad = a.st.daysLeft != null ? a.st.daysLeft : Infinity;
    var bd = b.st.daysLeft != null ? b.st.daysLeft : Infinity;
    if (ad !== bd) return ad - bd;
    var ae = sanitizeDue(a.entry), be = sanitizeDue(b.entry);
    var ak = (ae.car + ' ' + ae.item).toLowerCase();
    var bk = (be.car + ' ' + be.item).toLowerCase();
    if (ak !== bk) return ak < bk ? -1 : 1;
    return a.i - b.i;
  });
  return decorated.map(function (d) { return d.entry; });
}

/* ---------------- full local backup ---------------- */

function isMecanoKey(k) {
  return typeof k === 'string' && k.indexOf('mecano_') === 0 && k.length > 7;
}

/* Collect only mecano_* keys with raw string values from a Storage-like
   object (length/key(i)/getItem) or a plain object. Non-string values are
   skipped (localStorage values are always strings). Never sends anywhere. */
function collectBackup(storageLike) {
  var entries = {};
  try {
    if (storageLike && typeof storageLike === 'object') {
      var keys = [];
      if (typeof storageLike.key === 'function' &&
          typeof storageLike.length === 'number') {
        for (var i = 0; i < storageLike.length; i++) {
          try { keys.push(storageLike.key(i)); } catch (e) { /* skip */ }
        }
      } else {
        keys = Object.keys(storageLike);
      }
      keys.forEach(function (k) {
        if (!isMecanoKey(k) || Object.prototype.hasOwnProperty.call(entries, k)) return;
        var v;
        try {
          v = (typeof storageLike.getItem === 'function')
            ? storageLike.getItem(k) : storageLike[k];
        } catch (e) { return; }
        if (typeof v === 'string') entries[k] = v;
      });
    }
  } catch (e) { /* return whatever was collected */ }
  return {
    app: 'MecanoData',
    kind: 'full-local-backup',
    version: 15,
    exportedAt: new Date().toISOString(),
    entries: entries
  };
}

function byteLength(s) {
  try {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(s).length;
  } catch (e) { /* fall through */ }
  return s.length;
}

/* validateBackup(obj) -> {ok, errors[], keys[]}
   Rejects: non-object, wrong app/kind, entries missing/not an object,
   non-mecano_ keys, non-string values, total size over 5 MB. */
function validateBackup(obj) {
  var errors = [];
  var keys = [];
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, errors: ['Backup is not an object.'], keys: [] };
  }
  if (obj.app !== 'MecanoData') errors.push('Wrong app: expected "MecanoData".');
  if (obj.kind !== 'full-local-backup') errors.push('Wrong kind: expected "full-local-backup".');
  var entries = obj.entries;
  if (!entries || typeof entries !== 'object' || Array.isArray(entries)) {
    errors.push('Missing or invalid "entries" object.');
    return { ok: false, errors: errors, keys: [] };
  }
  var total = 0;
  Object.keys(entries).forEach(function (k) {
    if (!isMecanoKey(k)) {
      errors.push('Key not allowed (only mecano_* keys): ' + cleanText(k, 80));
      return;
    }
    keys.push(k);
    var v = entries[k];
    if (typeof v !== 'string') {
      errors.push('Value for ' + k + ' is not a string.');
      return;
    }
    total += byteLength(k) + byteLength(v);
  });
  if (total > BACKUP_MAX_BYTES) {
    errors.push('Backup too large: ' + total + ' bytes (max ' + BACKUP_MAX_BYTES + ').');
  }
  keys.sort();
  return { ok: errors.length === 0, errors: errors, keys: keys };
}

/* ---------------- vehicle dossier text ---------------- */

function vehicleLabel(v) {
  if (!v) return '';
  if (typeof v === 'string') return cleanText(v, 160);
  if (typeof v !== 'object') return '';
  var label = [v.year, v.make, v.model, v.engine]
    .map(function (x) { return cleanText(x, 60); })
    .filter(Boolean).join(' ');
  return label || cleanText(v.plate, 40) || cleanText(v.vin, 40) || 'Vehicle';
}

function cleanCount(v) {
  var n = parseNum(v);
  return (n == null || n < 0) ? 0 : Math.floor(n);
}

var STATE_LABEL = {
  'overdue': 'OVERDUE', 'due-soon': 'DUE SOON', 'ok': 'OK', 'unknown': 'UNKNOWN'
};

/* dossierText(data) — pure plain-text summary.
   data: {vehicle, garageCounts:{cars,jobs,estimates}, measurements,
          oemValues, due:[entries, each optionally with .status or .state],
          generatedAt?, today?}
   Only known fields are picked, so customer phone numbers (or any other
   extra field) can never leak into the text. */
function dossierText(data) {
  var d = (data && typeof data === 'object') ? data : {};
  var lines = [];
  lines.push('MecanoData — Vehicle dossier');
  lines.push('Local workshop summary — not OEM data; verify specs in official manual.');
  if (d.generatedAt) lines.push('Generated: ' + cleanText(d.generatedAt, 60));
  lines.push('');

  var v = d.vehicle;
  lines.push('Vehicle: ' + (vehicleLabel(v) || 'not selected'));
  if (v && typeof v === 'object') {
    if (cleanText(v.plate, 40)) lines.push('Plate: ' + cleanText(v.plate, 40));
    if (cleanText(v.engine, 60)) lines.push('Engine: ' + cleanText(v.engine, 60));
    if (cleanText(v.vin, 40)) lines.push('VIN: ' + cleanText(v.vin, 40));
  }
  lines.push('');

  if (d.garageCounts && typeof d.garageCounts === 'object') {
    lines.push('Garage (local counts): ' +
      cleanCount(d.garageCounts.cars) + ' customer car(s), ' +
      cleanCount(d.garageCounts.jobs) + ' job(s), ' +
      cleanCount(d.garageCounts.estimates) + ' estimate(s)');
    lines.push('');
  }

  var due = Array.isArray(d.due) ? d.due : [];
  lines.push('Maintenance due (' + due.length + '):');
  if (!due.length) {
    lines.push('- none tracked');
  } else {
    due.forEach(function (raw) {
      var e = sanitizeDue(raw);
      var st = (raw && typeof raw === 'object' && raw.status &&
                typeof raw.status === 'object')
        ? raw.status
        : (raw && typeof raw === 'object' && STATE_LABEL[raw.state]
            ? { state: raw.state, nextKm: null, nextDate: null, kmLeft: null, daysLeft: null, reason: '' }
            : dueStatus(e, d.today));
      var bits = [];
      if (st.nextKm != null) bits.push('next ' + st.nextKm + ' km');
      if (st.nextDate) bits.push('next ' + st.nextDate);
      if (st.kmLeft != null) bits.push(st.kmLeft + ' km left');
      if (st.daysLeft != null) bits.push(st.daysLeft + ' day(s) left');
      lines.push('- [' + (STATE_LABEL[st.state] || 'UNKNOWN') + '] ' +
        (e.car || 'car?') + ' — ' + (e.item || 'item?') +
        (bits.length ? ': ' + bits.join(', ') : '') +
        (st.reason ? ' — ' + cleanText(st.reason, 200) : ''));
    });
  }
  lines.push('');

  var measurements = d.measurements;
  if (Array.isArray(measurements)) {
    lines.push('Measurements (' + measurements.length + '):');
    if (!measurements.length) lines.push('- none saved');
    measurements.slice(-30).forEach(function (m) {
      if (!m || typeof m !== 'object') return;
      lines.push('- ' + (cleanText(m.what, 80) || 'measurement') + ': ' +
        cleanText(m.value, 80) +
        (cleanText(m.when, 40) ? ' (' + cleanText(m.when, 40) + ')' : ''));
    });
    if (measurements.length > 30) {
      lines.push('- …and ' + (measurements.length - 30) + ' older (showing latest 30)');
    }
  } else if (measurements != null) {
    lines.push('Measurements: ' + cleanCount(measurements) + ' saved');
  }

  var oem = d.oemValues;
  if (Array.isArray(oem)) {
    lines.push('');
    lines.push('My verified values — user-entered, check the source (' + oem.length + '):');
    if (!oem.length) lines.push('- none saved');
    oem.slice(-30).forEach(function (x) {
      if (!x || typeof x !== 'object') return;
      lines.push('- ' + (cleanText(x.item, 100) || 'value') + ': ' +
        cleanText(x.value, 100) +
        (cleanText(x.source, 100) ? ' [source: ' + cleanText(x.source, 100) + ']' : ''));
    });
    if (oem.length > 30) {
      lines.push('- …and ' + (oem.length - 30) + ' older (showing latest 30)');
    }
  } else if (oem != null) {
    lines.push('My verified values: ' + cleanCount(oem) + ' saved');
  }

  lines.push('');
  lines.push('Generic intervals are starting points only — verify in the official manual for the engine code.');
  lines.push('Personal data stays on this device unless you share this file yourself.');
  return lines.join('\n');
}

/* ---------------- localStorage (guarded) ---------------- */

function lsRaw(key) {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(key);
  } catch (e) { return null; }
}

function lsJSON(key, fallback) {
  try {
    var raw = lsRaw(key);
    if (raw == null) return fallback;
    var v = JSON.parse(raw);
    return (v == null) ? fallback : v;
  } catch (e) { return fallback; }
}

function lsSet(key, value) {
  try {
    if (typeof localStorage === 'undefined') return false;
    localStorage.setItem(key, value);
    return true;
  } catch (e) { return false; }
}

function loadDue() {
  var list = lsJSON(DUE_KEY, []);
  if (!Array.isArray(list)) return [];
  return list.map(sanitizeDue).filter(function (e) { return e.item || e.car; });
}

function saveDue(list) {
  return lsSet(DUE_KEY, JSON.stringify(list.map(sanitizeDue)));
}

function readLocalData() {
  var vehicle = lsJSON(ACTIVE_VEHICLE_KEY, null);
  if (!vehicle || typeof vehicle !== 'object' || Array.isArray(vehicle)) vehicle = null;
  var garage = lsJSON(GARAGE_KEY, null);
  if (!garage || typeof garage !== 'object' || Array.isArray(garage)) garage = {};
  var measurements = lsJSON(MEASUREMENTS_KEY, []);
  if (!Array.isArray(measurements)) measurements = [];
  var oemValues = lsJSON(OEM_VALUES_KEY, []);
  if (!Array.isArray(oemValues)) oemValues = [];
  return {
    vehicle: vehicle,
    garageCounts: {
      cars: Array.isArray(garage.cars) ? garage.cars.length : 0,
      jobs: Array.isArray(garage.jobs) ? garage.jobs.length : 0,
      estimates: Array.isArray(garage.estimates) ? garage.estimates.length : 0
    },
    measurements: measurements,
    oemValues: oemValues
  };
}

/* ---------------- UI ---------------- */

var BADGE = {
  'overdue': '🔴 overdue',
  'due-soon': '🟠 due soon',
  'ok': '🟢 ok',
  'unknown': '⚪ unknown'
};

function downloadText(filename, text, type) {
  try {
    var blob = new Blob([text], { type: type || 'text/plain;charset=utf-8' });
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

function numOrDash(v, suffix) {
  return v == null ? '—' : v + (suffix || '');
}

/* renderDossier15(el) — parent integrates the tab; second arg is internal
   (preserved form values + status message across re-renders). */
function renderDossier15(el, keep) {
  if (!el || typeof document === 'undefined') return;
  keep = keep || {};
  var today = todayLocalISO();
  var local = readLocalData();
  var due = loadDue();
  var sorted = sortDue(due, today);
  var withStatus = sorted.map(function (e) {
    return Object.assign({}, e, { status: dueStatus(e, today) });
  });
  var counts = { 'overdue': 0, 'due-soon': 0, 'ok': 0, 'unknown': 0 };
  withStatus.forEach(function (e) { counts[e.status.state]++; });

  var activeLabel = vehicleLabel(local.vehicle);
  var prefillCar = keep.car != null ? keep.car
    : (activeLabel
        ? activeLabel + (local.vehicle && local.vehicle.plate &&
            activeLabel.indexOf(local.vehicle.plate) === -1
            ? ' · ' + local.vehicle.plate : '')
        : '');

  var dossier = dossierText({
    vehicle: local.vehicle,
    garageCounts: local.garageCounts,
    measurements: local.measurements,
    oemValues: local.oemValues,
    due: withStatus,
    generatedAt: today,
    today: today
  });

  var presetOptions = PRESETS.map(function (p) {
    return '<option value="' + esc(p.id) + '">' + esc(p.item) +
      ' — generic ' + numOrDash(p.intervalKm, ' km') + ' / ' +
      numOrDash(p.intervalMonths, ' mo') + '</option>';
  }).join('') + '<option value="__custom">Custom item…</option>';

  var listHtml = withStatus.length ? withStatus.map(function (e) {
    var st = e.status;
    return '<div class="card">' +
      '<p><span class="badge">' + esc(BADGE[st.state]) + '</span> <strong>' +
        esc(e.car || 'car?') + ' — ' + esc(e.item || 'item?') + '</strong></p>' +
      '<p class="muted">Next: ' + esc(numOrDash(st.nextKm, ' km')) + ' · ' +
        esc(st.nextDate || '—') + ' · ' + esc(numOrDash(st.kmLeft, ' km left')) +
        ' · ' + esc(numOrDash(st.daysLeft, ' day(s) left')) + '</p>' +
      '<p class="muted">Last: ' + esc(e.lastDate || '—') + ' · ' +
        esc(numOrDash(e.lastKm, ' km')) + ' · interval ' +
        esc(numOrDash(e.intervalKm, ' km')) + ' / ' +
        esc(numOrDash(e.intervalMonths, ' mo')) + ' · current ' +
        esc(numOrDash(e.currentKm, ' km')) + '</p>' +
      '<p>' + esc(st.reason) + '</p>' +
      '<div class="row">' +
        '<label>Current km now<input type="number" inputmode="numeric" min="0" step="1" ' +
          'data-d15-km="' + esc(e.id) + '" value="' +
          esc(e.currentKm == null ? '' : e.currentKm) + '" placeholder="e.g. 185000"></label>' +
      '</div>' +
      '<div class="btnrow">' +
        '<button type="button" data-d15-update-km="' + esc(e.id) + '">Update km</button>' +
        '<button type="button" data-d15-done="' + esc(e.id) + '">✅ Mark done (salit)</button>' +
        '<button type="button" data-d15-delete="' + esc(e.id) + '">Delete (hiyed)</button>' +
      '</div></div>';
  }).join('') : '<p class="muted">No maintenance tracked yet. Add the first one above ' +
    '(zid awal siyana lfo9).</p>';

  el.innerHTML =
    '<div class="card"><h3>🗂️ Dossier &amp; maintenance due (siyana)</h3>' +
    '<p><span class="badge warnb">GENERIC — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Intervals are generic starting points — verify in the official ' +
    'manual for the engine code. Everything here stays on this device; nothing is sent anywhere.</p>' +
    '<p>Active vehicle: <strong>' + esc(activeLabel || 'not selected') + '</strong>' +
    (local.vehicle && local.vehicle.plate ? ' · ' + esc(local.vehicle.plate) : '') + '</p>' +
    '<p class="muted">Garage: ' + local.garageCounts.cars + ' car(s) · ' +
    local.garageCounts.jobs + ' job(s) · ' + local.garageCounts.estimates +
    ' estimate(s) · ' + local.measurements.length + ' measurement(s) · ' +
    local.oemValues.length + ' verified value(s)</p>' +
    '<p>🔴 ' + counts.overdue + ' overdue · 🟠 ' + counts['due-soon'] +
    ' due soon · 🟢 ' + counts.ok + ' ok · ⚪ ' + counts.unknown + ' unknown</p>' +
    '<p class="muted" data-d15-msg role="status" aria-live="polite">' +
    esc(keep.message || '') + '</p></div>' +

    '<div class="card"><h3>➕ Add maintenance (zid siyana)</h3>' +
    '<form data-d15-form>' +
    '<label>Car (label / plate)<input data-d15-car value="' + esc(prefillCar) +
      '" placeholder="Golf 7 1.6 TDI · AB-123-C" autocomplete="off"></label>' +
    '<label>Item<select data-d15-preset>' + presetOptions + '</select></label>' +
    '<p class="muted">Preset intervals: ' + esc(PRESET_NOTE) + '. Edit them below.</p>' +
    '<label>Custom item (only if Custom selected)<input data-d15-custom ' +
      'placeholder="e.g. DSG oil" autocomplete="off" disabled></label>' +
    '<div class="row">' +
    '<label>Last done date<input type="date" data-d15-last-date></label>' +
    '<label>Last done km<input type="number" inputmode="numeric" min="0" step="1" ' +
      'data-d15-last-km placeholder="e.g. 175000"></label>' +
    '<label>Current km<input type="number" inputmode="numeric" min="0" step="1" ' +
      'data-d15-current-km value="' + esc(keep.currentKm == null ? '' : keep.currentKm) +
      '" placeholder="e.g. 185000"></label>' +
    '</div><div class="row">' +
    '<label>Interval km<input type="number" inputmode="numeric" min="0" step="1" ' +
      'data-d15-interval-km></label>' +
    '<label>Interval months<input type="number" inputmode="numeric" min="0" step="1" ' +
      'data-d15-interval-months></label>' +
    '</div>' +
    '<button type="submit" class="primary">Add to tracker</button>' +
    '</form></div>' +

    '<div data-d15-list>' + listHtml + '</div>' +

    '<div class="card"><h3>📄 Vehicle dossier (text)</h3>' +
    '<p class="muted">Plain-text summary of the active vehicle, garage counts, due list, ' +
    'measurements and your verified values. Customer phone numbers are not included.</p>' +
    '<div class="btnrow">' +
    '<button type="button" data-d15-copy>Copy dossier</button>' +
    '<button type="button" data-d15-download>Download .txt</button>' +
    '</div>' +
    '<details><summary>Preview dossier</summary>' +
    '<pre style="white-space:pre-wrap;overflow-wrap:anywhere">' + esc(dossier) + '</pre></details>' +
    '</div>' +

    '<div class="card"><h3>💾 Full local backup (mecano_* only)</h3>' +
    '<p class="warn">⚠️ A backup may contain customer names, phone numbers, plates and VINs. ' +
    'Keep the file private (khaliha private) — do not share it. It is never sent anywhere by the app.</p>' +
    '<div class="btnrow">' +
    '<button type="button" data-d15-export>Export backup JSON</button>' +
    '<label class="linkbtn" style="min-height:44px">Import backup JSON' +
    '<input type="file" accept=".json,application/json" data-d15-import ' +
    'style="position:absolute;opacity:0;width:1px;height:1px"></label>' +
    '</div>' +
    '<p class="muted" data-d15-backup-msg role="status" aria-live="polite"></p>' +
    '</div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(text) {
    var m = q('[data-d15-msg]');
    if (m) m.textContent = text;
  }
  function rerender(message, keepForm) {
    renderDossier15(el, {
      message: message || '',
      car: keepForm ? q('[data-d15-car]').value : keep.car,
      currentKm: keepForm ? q('[data-d15-current-km]').value : keep.currentKm
    });
  }

  /* preset -> fill editable interval fields */
  var presetSel = q('[data-d15-preset]');
  var customInput = q('[data-d15-custom]');
  function applyPreset() {
    var p = null;
    for (var i = 0; i < PRESETS.length; i++) {
      if (PRESETS[i].id === presetSel.value) { p = PRESETS[i]; break; }
    }
    customInput.disabled = !!p;
    if (p) {
      q('[data-d15-interval-km]').value = p.intervalKm == null ? '' : p.intervalKm;
      q('[data-d15-interval-months]').value = p.intervalMonths == null ? '' : p.intervalMonths;
    }
  }
  if (presetSel) {
    presetSel.addEventListener('change', applyPreset);
    applyPreset();
  }

  var form = q('[data-d15-form]');
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var preset = null;
    for (var i = 0; i < PRESETS.length; i++) {
      if (PRESETS[i].id === presetSel.value) { preset = PRESETS[i]; break; }
    }
    var entry = sanitizeDue({
      car: q('[data-d15-car]').value,
      item: preset ? preset.item : customInput.value,
      lastDate: q('[data-d15-last-date]').value,
      lastKm: q('[data-d15-last-km]').value,
      intervalKm: q('[data-d15-interval-km]').value,
      intervalMonths: q('[data-d15-interval-months]').value,
      currentKm: q('[data-d15-current-km]').value
    });
    if (!entry.item) { msg('Choose an item or type a custom item first.'); return; }
    if (!entry.car) { msg('Add a car label / plate first.'); return; }
    var list = loadDue();
    list.push(entry);
    if (!saveDue(list)) { msg('Could not save — local storage is full or blocked.'); return; }
    rerender('Added: ' + entry.car + ' — ' + entry.item + ' (' +
      dueStatus(entry, todayLocalISO()).state + ').', true);
  });

  function findEntry(id) {
    var list = loadDue();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return { list: list, index: i };
    return { list: list, index: -1 };
  }

  el.querySelectorAll('[data-d15-done]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var found = findEntry(btn.getAttribute('data-d15-done'));
      if (found.index < 0) { rerender('Entry not found — list refreshed.'); return; }
      var e = found.list[found.index];
      e.lastDate = todayLocalISO();
      if (e.currentKm != null) e.lastKm = e.currentKm;
      found.list[found.index] = sanitizeDue(e);
      if (!saveDue(found.list)) { msg('Could not save — local storage is full or blocked.'); return; }
      rerender('Marked done today: ' + e.car + ' — ' + e.item + '.', true);
    });
  });

  el.querySelectorAll('[data-d15-delete]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var found = findEntry(btn.getAttribute('data-d15-delete'));
      if (found.index < 0) { rerender('Entry not found — list refreshed.'); return; }
      var e = found.list[found.index];
      try {
        if (typeof confirm === 'function' &&
            !confirm('Delete "' + e.car + ' — ' + e.item + '" from the tracker?')) return;
      } catch (err) { /* proceed without confirm */ }
      found.list.splice(found.index, 1);
      if (!saveDue(found.list)) { msg('Could not save — local storage is full or blocked.'); return; }
      rerender('Deleted: ' + e.car + ' — ' + e.item + '.', true);
    });
  });

  el.querySelectorAll('[data-d15-update-km]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-d15-update-km');
      var input = null;
      el.querySelectorAll('[data-d15-km]').forEach(function (inp) {
        if (inp.getAttribute('data-d15-km') === id) input = inp;
      });
      var found = findEntry(id);
      if (found.index < 0 || !input) { rerender('Entry not found — list refreshed.'); return; }
      var km = cleanKm(input.value);
      if (km == null) { msg('Type a valid current km (0 or more) first.'); return; }
      found.list[found.index].currentKm = km;
      found.list[found.index] = sanitizeDue(found.list[found.index]);
      if (!saveDue(found.list)) { msg('Could not save — local storage is full or blocked.'); return; }
      var e = found.list[found.index];
      rerender('Current km updated: ' + e.car + ' — ' + e.item + ' (' +
        dueStatus(e, todayLocalISO()).state + ').', true);
    });
  });

  var copyBtn = q('[data-d15-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(dossier, function (okCopy) {
      msg(okCopy ? 'Dossier copied.' : 'Copy failed — open Preview and copy manually.');
    });
  });

  var dlBtn = q('[data-d15-download]');
  if (dlBtn) dlBtn.addEventListener('click', function () {
    var okDl = downloadText('mecano-dossier-' + todayLocalISO() + '.txt', dossier);
    msg(okDl ? 'Dossier .txt downloaded.' : 'Download failed in this browser.');
  });

  var exportBtn = q('[data-d15-export]');
  if (exportBtn) exportBtn.addEventListener('click', function () {
    var backup = collectBackup(typeof localStorage !== 'undefined' ? localStorage : null);
    var n = Object.keys(backup.entries).length;
    var okDl = downloadText(
      'mecano-backup-' + todayLocalISO() + '.json',
      JSON.stringify(backup, null, 2),
      'application/json;charset=utf-8');
    var bm = q('[data-d15-backup-msg]');
    if (bm) bm.textContent = okDl
      ? 'Backup exported (' + n + ' mecano_* key(s)). Keep it private — it may contain customer data.'
      : 'Export failed in this browser.';
  });

  var importInput = q('[data-d15-import]');
  if (importInput) importInput.addEventListener('change', function () {
    var file = importInput.files && importInput.files[0];
    var bm = q('[data-d15-backup-msg]');
    function say(t) { if (bm) bm.textContent = t; }
    if (!file) return;
    function handle(text) {
      var obj;
      try { obj = JSON.parse(text); }
      catch (e) { say('Import failed: file is not valid JSON. Nothing was changed.'); return; }
      var v = validateBackup(obj);
      if (!v.ok) {
        say('Import rejected: ' + v.errors.join(' ') + ' Nothing was changed.');
        return;
      }
      if (!v.keys.length) { say('Backup contains no mecano_* keys — nothing to import.'); return; }
      var proceed = true;
      try {
        if (typeof confirm === 'function') {
          proceed = confirm('Import ' + v.keys.length + ' mecano_* key(s)? ' +
            'This overwrites current local MecanoData data with the backup values.');
        }
      } catch (e) { proceed = false; }
      if (!proceed) { say('Import cancelled. Nothing was changed.'); return; }
      var written = 0, failed = 0;
      v.keys.forEach(function (k) {
        if (lsSet(k, obj.entries[k])) written++; else failed++;
      });
      say('Imported ' + written + ' key(s)' +
        (failed ? ' (' + failed + ' failed — storage full/blocked)' : '') +
        '. Reload the page to see the restored data.');
      msg('Backup imported — please reload the page.');
    }
    try {
      if (typeof file.text === 'function') {
        file.text().then(handle, function () {
          say('Import failed: could not read the file. Nothing was changed.');
        });
      } else if (typeof FileReader !== 'undefined') {
        var reader = new FileReader();
        reader.onload = function () { handle(String(reader.result || '')); };
        reader.onerror = function () {
          say('Import failed: could not read the file. Nothing was changed.');
        };
        reader.readAsText(file);
      } else {
        say('Import is not supported in this browser.');
      }
    } catch (e) {
      say('Import failed: could not read the file. Nothing was changed.');
    }
    importInput.value = '';
  });
}

var api = {
  renderDossier15: renderDossier15,
  dueStatus: dueStatus,
  nextDue: nextDue,
  sanitizeDue: sanitizeDue,
  sortDue: sortDue,
  PRESETS: PRESETS,
  collectBackup: collectBackup,
  validateBackup: validateBackup,
  dossierText: dossierText
};
if (typeof window !== 'undefined') window.MecanoDossier15 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
