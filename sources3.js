'use strict';
/* MecanoData — Sources 3: more NEW free legal data (v14, local only).
   Verified live 2026-12-20 with curl/python + Origin: https://example.github.io
   RULE (same as sources2.js): a source gets a live fetch button ONLY if it
   returned HTTP 200 + Access-Control-Allow-Origin usable from a browser,
   with no API key. Everything else is an official external link labelled
   with WHY (key required, no CORS, empty reply, maintenance page).
   Verified live here: RDW APK defects/expiry/defect-codes/recognised
   companies (opendata.rdw.nl, CORS *), CBS motor-vehicle fleet 82472NED
   (CORS *), Frankfurter ECB reference rates (CORS *; MAD not in ECB list),
   Nager.Date public holidays NL/ES/MA/FR/DE/BE (CORS *), PDOK NL location
   server (CORS *), Open-Meteo forecast (CORS *).
   Failed re-tests 2026-12-20: Spain MITECO fuel REST (empty reply, curl 52),
   UK DVSA vehicle-recalls service (connection closed; data.gov.uk copy has
   no CORS and 0 resources), EU Safety Gate (403 "Invalid CORS request"),
   Canada recalls (HTML, no CORS), Open Charge Map (403 key required),
   fueleconomy.gov (maintenance HTML, no CORS), ECB eurofxref XML direct
   (200 but no CORS — Frankfurter mirror of ECB rates is used instead).
   No OEM/HaynesPro/Autodata/Opinautos content, no scraping, no invented
   data: every card names its source and its limits. Generic workshop
   remarks are labelled generic and are never presented as OEM data.
   Pure helpers are exported for Node tests; DOM runs only when called. */
(function () {

var esc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
};
function num(v) { var n = Number(v); return isFinite(n) ? n : NaN; }
function normalizePlate(p) {
  return String(p == null ? '' : p).toUpperCase().replace(/[^A-Z0-9]/g, '');
}
/* RDW dates arrive as YYYYMMDD strings. Invalid -> ''. */
function fmtYmd(v) {
  var s = String(v == null ? '' : v).replace(/[^0-9]/g, '');
  if (!/^\d{8}$/.test(s)) return '';
  var y = +s.slice(0, 4), m = +s.slice(4, 6), d = +s.slice(6, 8);
  if (m < 1 || m > 12 || d < 1 || d > 31) return '';
  return y + '-' + s.slice(4, 6) + '-' + s.slice(6, 8);
}
function ymdOf(date) {
  var d = date instanceof Date ? date : new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') +
    '-' + String(d.getDate()).padStart(2, '0');
}
/* Whole days from today (local) until a YYYYMMDD / YYYY-MM-DD date. */
function daysUntil(v, today) {
  var iso = fmtYmd(v) || (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : '');
  if (!iso) return NaN;
  var t = today instanceof Date ? today : new Date();
  var a = Date.UTC(t.getFullYear(), t.getMonth(), t.getDate());
  var b = Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
  return Math.round((b - a) / 864e5);
}
function sqlLike(s) {
  return String(s == null ? '' : s).replace(/[%_]/g, ' ').replace(/'/g, "''").trim();
}

/* ---------- RDW APK: expiry + defects found + defect-code dictionary ---- */
/* vkij-7mwc Keuringen: per plate, expiry of last APK performed.
   a34c-vvps Geconstateerde Gebreken: defects found at inspection, per plate.
   hx2c-gt7k Gebreken: defect code -> Dutch description + article number. */
function rdwApkExpiryUrl(plate) {
  return 'https://opendata.rdw.nl/resource/vkij-7mwc.json?$limit=5&kenteken=' +
    encodeURIComponent(normalizePlate(plate));
}
function rdwDefectsUrl(plate) {
  return 'https://opendata.rdw.nl/resource/a34c-vvps.json?$limit=100&kenteken=' +
    encodeURIComponent(normalizePlate(plate)) +
    '&$order=' + encodeURIComponent('meld_datum_door_keuringsinstantie DESC,meld_tijd_door_keuringsinstantie DESC');
}
function rdwDefectCodesUrl(codes) {
  var clean = [];
  (codes || []).forEach(function (c) {
    var s = String(c == null ? '' : c).replace(/[^0-9]/g, '');
    if (s && clean.indexOf(s) < 0) clean.push(s);
  });
  var where = "gebrek_identificatie in('" + clean.slice(0, 60).join("','") + "')";
  return 'https://opendata.rdw.nl/resource/hx2c-gt7k.json?$limit=200&$where=' +
    encodeURIComponent(where);
}
/* Search the defect dictionary: digits = exact code (zero-padded to 3),
   text = Dutch description contains (e.g. "remschijf", "richtingaanwijzer"). */
function rdwDefectSearchUrl(query) {
  var q = String(query == null ? '' : query).trim();
  if (/^\d{1,3}$/.test(q)) {
    return 'https://opendata.rdw.nl/resource/hx2c-gt7k.json?$limit=20&gebrek_identificatie=' +
      encodeURIComponent(q.padStart(3, '0'));
  }
  var where = "upper(gebrek_omschrijving) like '%" + sqlLike(q).toUpperCase() + "%'";
  return 'https://opendata.rdw.nl/resource/hx2c-gt7k.json?$limit=30&$order=' +
    encodeURIComponent('gebrek_identificatie ASC,ingangsdatum_gebrek DESC') +
    '&$where=' + encodeURIComponent(where);
}
/* A code can have several versions over time: keep the newest ingangsdatum. */
function latestCodeVersions(rows) {
  var by = {};
  (rows || []).forEach(function (r) {
    if (!r || r.gebrek_identificatie == null) return;
    var code = String(r.gebrek_identificatie);
    if (!by[code] || String(r.ingangsdatum_gebrek || '') > String(by[code].ingangsdatum_gebrek || '')) {
      by[code] = r;
    }
  });
  return by;
}
/* Group per-plate defect rows into inspections (date+time+type), newest
   first, resolving code descriptions from the dictionary rows. Pure. */
function parseDefectHistory(rows, codeRows) {
  var dict = latestCodeVersions(codeRows);
  var groups = {}, order = [];
  (rows || []).forEach(function (r) {
    if (!r || !r.meld_datum_door_keuringsinstantie) return;
    var key = [r.meld_datum_door_keuringsinstantie, r.meld_tijd_door_keuringsinstantie || '',
      r.soort_erkenning_keuringsinstantie || ''].join('|');
    if (!groups[key]) {
      groups[key] = {
        date: fmtYmd(r.meld_datum_door_keuringsinstantie),
        time: String(r.meld_tijd_door_keuringsinstantie || ''),
        type: String(r.soort_erkenning_omschrijving || r.soort_erkenning_keuringsinstantie || ''),
        defects: []
      };
      order.push(key);
    }
    var code = String(r.gebrek_identificatie || '');
    var d = dict[code] || {};
    groups[key].defects.push({
      code: code,
      description: String(d.gebrek_omschrijving || ''),
      article: String(d.gebrek_artikel_nummer || ''),
      count: num(r.aantal_gebreken_geconstateerd)
    });
  });
  var inspections = order.map(function (k) { return groups[k]; }).sort(function (a, b) {
    return (b.date + b.time).localeCompare(a.date + a.time);
  });
  return {
    inspections: inspections,
    totalRows: (rows || []).length,
    latestDate: inspections.length ? inspections[0].date : ''
  };
}

/* ---------- RDW recognised companies (erkende bedrijven) ---------------- */
/* 5k74-3jha companies, nmwb-dqkz their recognitions (e.g. APK Lichte
   voertuigen). Recognised != recommended; list also holds non-garages
   (photographers etc.), so always check the recognitions of a company. */
function rdwCompaniesUrl(city, name) {
  var where = "upper(plaats) like '%" + sqlLike(city).toUpperCase() + "%'";
  if (name && String(name).trim()) {
    where += " and upper(naam_bedrijf) like '%" + sqlLike(name).toUpperCase() + "%'";
  }
  return 'https://opendata.rdw.nl/resource/5k74-3jha.json?$limit=25&$order=' +
    encodeURIComponent('naam_bedrijf ASC') + '&$where=' + encodeURIComponent(where);
}
function rdwRecognitionsUrl(volgnummer) {
  return 'https://opendata.rdw.nl/resource/nmwb-dqkz.json?$limit=30&volgnummer=' +
    encodeURIComponent(String(volgnummer == null ? '' : volgnummer).replace(/[^0-9]/g, ''));
}
function parseCompany(r) {
  r = r || {};
  var postcode = [r.postcode_numeriek, r.postcode_alfanumeriek].filter(Boolean).join(' ');
  var street = [r.straat, r.huisnummer, r.huisnummer_toevoeging].filter(Boolean).join(' ');
  return {
    volgnummer: String(r.volgnummer || ''),
    name: String(r.gevelnaam || r.naam_bedrijf || ''),
    legalName: String(r.naam_bedrijf || ''),
    address: [street, postcode, r.plaats].filter(Boolean).join(', ')
  };
}

/* ---------- CBS NL motor-vehicle fleet (82472NED, unit x 1 000) --------- */
function cbsFleetUrl(fromYear) {
  var y = Math.min(2100, Math.max(1927, num(fromYear) || 2020));
  return 'https://opendata.cbs.nl/ODataApi/odata/82472NED/TypedDataSet?$format=json&$filter=' +
    encodeURIComponent("Perioden ge '" + y + "JJ00'");
}
function parseCbsFleet(json) {
  var rows = (json && json.value) || [];
  return rows.map(function (r) {
    var year = parseInt(String(r.Perioden || '').slice(0, 4), 10);
    function k(v) { var n = num(v); return isFinite(n) ? Math.round(n * 1000) : NaN; }
    return {
      year: year,
      total: k(r.TotaalMotorvoertuigen_1),
      passengerCars: k(r.Personenauto_2),
      motorcycles: k(r.Motorfiets_3),
      vans: k(r.Bestelauto_5),
      trucks: k(r.VrachtautoExclTrekkerVoorOplegger_6),
      buses: k(r.Bus_9)
    };
  }).filter(function (r) { return isFinite(r.year); })
    .sort(function (a, b) { return a.year - b.year; });
}

/* ---------- ECB reference rates via Frankfurter (parts buying) ---------- */
/* ECB publishes no MAD rate, so MAD is honestly absent. Rates are daily
   reference rates, not a bank/exchange-office price. */
var FX_CURRENCIES = ['USD', 'GBP', 'CHF', 'PLN', 'TRY'];
function frankfurterUrl() {
  return 'https://api.frankfurter.dev/v1/latest?base=EUR&symbols=' + FX_CURRENCIES.join(',');
}
function convertEur(amountEur, rate) {
  if (amountEur == null || amountEur === '' || rate == null || rate === '') return NaN;
  var a = num(amountEur), r = num(rate);
  return (isFinite(a) && isFinite(r)) ? a * r : NaN;
}
function parseRates(json, amountEur) {
  var rates = (json && json.rates) || {};
  return {
    base: String((json && json.base) || 'EUR'),
    date: String((json && json.date) || ''),
    rows: FX_CURRENCIES.filter(function (c) { return isFinite(num(rates[c])); })
      .map(function (c) {
        return { currency: c, rate: num(rates[c]), converted: convertEur(amountEur, rates[c]) };
      })
  };
}

/* ---------- Public holidays (workshop / supplier closed days) ----------- */
var HOLIDAY_COUNTRIES = ['NL', 'ES', 'MA', 'FR', 'DE', 'BE'];
function holidaysUrl(year, country) {
  var cc = HOLIDAY_COUNTRIES.indexOf(country) >= 0 ? country : 'NL';
  var y = Math.min(2100, Math.max(2000, num(year) || new Date().getFullYear()));
  return 'https://date.nager.at/api/v3/PublicHolidays/' + y + '/' + cc;
}
/* Upcoming only, sorted, de-duplicated (ES returns regional variants). */
function nextHolidays(rows, todayIso, limit) {
  var today = /^\d{4}-\d{2}-\d{2}$/.test(String(todayIso || '')) ? String(todayIso) : ymdOf();
  var seen = {}, out = [];
  (rows || []).slice().sort(function (a, b) {
    return String(a && a.date).localeCompare(String(b && b.date));
  }).forEach(function (r) {
    if (!r || String(r.date) < today) return;
    var key = r.date + '|' + (r.localName || r.name || '');
    if (seen[key]) return;
    seen[key] = 1;
    out.push({
      date: String(r.date), localName: String(r.localName || ''),
      name: String(r.name || ''), global: r.global !== false,
      counties: Array.isArray(r.counties) ? r.counties.length : 0
    });
  });
  return out.slice(0, Math.min(30, Math.max(1, num(limit) || 8)));
}

/* ---------- PDOK NL place/address search -------------------------------- */
function pdokUrl(query) {
  return 'https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?rows=8&q=' +
    encodeURIComponent(String(query || ''));
}
function parsePdok(json) {
  var docs = (json && json.response && json.response.docs) || [];
  return docs.map(function (d) {
    var m = /POINT\((-?[\d.]+) (-?[\d.]+)\)/.exec(String(d.centroide_ll || ''));
    return {
      name: String(d.weergavenaam || ''),
      type: String(d.type || ''),
      gemeente: String(d.gemeentenaam || ''),
      provincie: String(d.provincienaam || ''),
      lon: m ? num(m[1]) : NaN,
      lat: m ? num(m[2]) : NaN
    };
  });
}

/* ---------- Open-Meteo cold-morning forecast ---------------------------- */
function openMeteoUrl(lat, lon) {
  return 'https://api.open-meteo.com/v1/forecast?latitude=' + encodeURIComponent(num(lat)) +
    '&longitude=' + encodeURIComponent(num(lon)) +
    '&daily=temperature_2m_min,temperature_2m_max&forecast_days=7&timezone=auto';
}
function parseForecast(json) {
  var d = (json && json.daily) || {};
  var times = d.time || [], mins = d.temperature_2m_min || [], maxs = d.temperature_2m_max || [];
  return times.map(function (t, i) {
    var mn = num(mins[i]);
    return {
      date: String(t), min: mn, max: num(maxs[i]),
      frost: isFinite(mn) && mn <= 0,
      cold: isFinite(mn) && mn > 0 && mn <= 3
    };
  });
}

/* Registry shown to the user. status: live = 200+CORS verified 2026-12-20 ·
   link = official portal only · key = needs key · down = failed re-test. */
var SOURCES3 = [
  { name: 'RDW APK expiry per plate (vkij-7mwc)', status: 'live', note: 'opendata.rdw.nl · CORS * · expiry of last APK performed' },
  { name: 'RDW APK defects found per plate (a34c-vvps)', status: 'live', note: 'opendata.rdw.nl · CORS * · defects noted at inspection, may be repaired same day' },
  { name: 'RDW APK defect-code dictionary (hx2c-gt7k)', status: 'live', note: 'opendata.rdw.nl · CORS * · Dutch description + article number per code' },
  { name: 'RDW recognised companies + recognitions (5k74-3jha / nmwb-dqkz)', status: 'live', note: 'opendata.rdw.nl · CORS * · recognised ≠ recommended, check recognitions' },
  { name: 'CBS NL motor-vehicle fleet 82472NED', status: 'live', note: 'opendata.cbs.nl · CORS * · yearly 1 Jan, unit x 1 000, based on RDW register' },
  { name: 'ECB euro reference rates via Frankfurter', status: 'live', note: 'api.frankfurter.dev · CORS * · USD/GBP/CHF/PLN/TRY, no MAD in ECB list' },
  { name: 'Public holidays NL/ES/MA/FR/DE/BE (Nager.Date)', status: 'live', note: 'date.nager.at · CORS * · ES includes regional holidays, marked as such' },
  { name: 'PDOK NL place/address search', status: 'live', note: 'api.pdok.nl · CORS * · Dutch government location server (BAG etc.)' },
  { name: 'Open-Meteo 7-day min/max temperature', status: 'live', note: 'api.open-meteo.com · CORS * · forecast, not a measurement' },
  { name: 'Spain MITECO fuel prices REST API', status: 'down', note: 'empty reply again on 2026-12-20 re-test (curl 52) — Geoportal link only' },
  { name: 'UK DVSA vehicle recalls', status: 'link', note: 'recalls service closed the connection; data.gov.uk copy has no CORS, 0 resources — gov.uk link only' },
  { name: 'EU Safety Gate dangerous products', status: 'link', note: '403 "Invalid CORS request" 2026-12-20 — official search link only' },
  { name: 'Canada vehicle recalls', status: 'link', note: 'HTML portal, no CORS header — link only' },
  { name: 'Open Charge Map', status: 'key', note: '403 "must specify an API key" re-verified 2026-12-20 — browse free on site' },
  { name: 'EPA fueleconomy.gov', status: 'down', note: 'maintenance HTML, no CORS, on 2026-12-20 re-test' },
  { name: 'ECB eurofxref XML direct', status: 'link', note: '200 but no CORS header — Frankfurter mirror used for the live rates above' }
];

/* ---------------- rendering ---------------- */
function sourceLine(text) { return '<p class="source">' + text + '</p>'; }
function out(id) { return '<div id="' + id + '" class="out" aria-live="polite"></div>'; }
function field(id, label, value, attrs) {
  return '<label for="' + id + '">' + label + '<input id="' + id + '" value="' + esc(value) + '" ' +
    (attrs || '') + '></label>';
}
function fetchJson(url) {
  if (typeof fetch !== 'function') return Promise.reject(new Error('fetch not available'));
  var ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
  var timer = ctl ? setTimeout(function () { ctl.abort(); }, 15000) : null;
  return fetch(url, { headers: { Accept: 'application/json' }, signal: ctl ? ctl.signal : undefined })
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (d) { if (timer) clearTimeout(timer); return d; },
      function (e) {
        if (timer) clearTimeout(timer);
        throw new Error(e && e.name === 'AbortError' ? 'Timed out (15s) — check connection' : (e && e.message ? e.message : e));
      });
}
function loading(el, id, msg) {
  var n = el.querySelector('#' + id);
  if (n) n.innerHTML = '<div class="card">⏳ ' + esc(msg || 'Loading live data…') + '</div>';
}
function fail(el, id, e) {
  var n = el.querySelector('#' + id);
  if (n) n.innerHTML = '<div class="card err">❌ ' + esc(e && e.message ? e.message : e) +
    '<br><span class="muted">Source unreachable right now. No data was invented — try again later or use the official link.</span></div>';
}
function setHtml(el, id, html) { var n = el.querySelector('#' + id); if (n) n.innerHTML = html; }
function val(el, id) { var n = el.querySelector('#' + id); return n ? n.value : ''; }
function on(el, id, fn) { var n = el.querySelector('#' + id); if (n) n.addEventListener('click', fn); }
function table(rows) {
  return '<table>' + rows.filter(Boolean).map(function (r) {
    return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>';
  }).join('') + '</table>';
}
function fmtInt(n) { return isFinite(num(n)) ? Number(n).toLocaleString('en-GB') : '—'; }

function renderSources3(el) {
  if (!el) return;
  var year = new Date().getFullYear();
  var html =
  '<h2>🆕 APK defects, recognised garages &amp; more — عيوب APK وورشات معتمدة</h2>' +
  sourceLine('Tested live on 2026-12-20. <strong>Live</strong> = free, no key, works in the browser. ' +
    '<strong>Link only / down</strong> = official portal, because the API needs a key, has no CORS, or failed the test. ' +
    'Nothing here is OEM/HaynesPro/Autodata data — RDW/CBS text is shown as published, generic remarks are labelled generic.') +

  /* RDW APK expiry + defects per plate */
  '<div class="card"><h3>🇳🇱 RDW APK: expiry + defects found — تاريخ APK والعيوب</h3>' +
  sourceLine('Source: RDW Open Data — Keuringen (vkij-7mwc, APK expiry) + Geconstateerde Gebreken ' +
    '(a34c-vvps, defects noted at inspection) + Gebreken dictionary (hx2c-gt7k, Dutch text as published). ' +
    'A defect noted at inspection may have been repaired the same day; no rows does <strong>not</strong> prove a car never had defects.') +
  '<div class="row">' + field('s3Plate', 'Dutch plate / kenteken', '', 'placeholder="ZL-058-R" style="text-transform:uppercase" autocomplete="off"') + '</div>' +
  '<button type="button" class="primary" id="s3ApkBtn">Check APK expiry + defect history (RDW)</button>' + out('s3ApkOut') +
  '<div class="row">' + field('s3DefectQ', 'Defect code or Dutch word (e.g. 571, remschijf, lekkage)', 'remschijf', 'autocomplete="off"') + '</div>' +
  '<button type="button" class="primary" id="s3DefectBtn">Search APK defect codes (RDW dictionary)</button>' + out('s3DefectOut') + '</div>' +

  /* RDW recognised companies */
  '<div class="card"><h3>🏢 RDW recognised companies — شركات معتمدة عند RDW</h3>' +
  sourceLine('Source: RDW Erkende Bedrijven (5k74-3jha) + Erkenningen (nmwb-dqkz). ' +
    'Recognised means RDW granted that recognition (e.g. “APK Lichte voertuigen”) — it is <strong>not</strong> a quality ' +
    'recommendation, and the list also contains non-garages. Always open the recognitions before trusting a company for APK.') +
  '<div class="row">' + field('s3City', 'City / plaats', 'Rotterdam', 'autocomplete="off"') +
  field('s3CompanyName', 'Company name contains (optional)', '', 'autocomplete="off"') + '</div>' +
  '<button type="button" class="primary" id="s3CompanyBtn">Search recognised companies</button>' + out('s3CompanyOut') + '</div>' +

  /* CBS fleet + ECB rates */
  '<div class="card"><h3>📊 NL vehicle fleet (CBS) + 💱 euro rates for parts</h3>' +
  sourceLine('CBS table 82472NED: motor vehicles with a valid Dutch plate on 1 January (unit x 1 000 in the source, ' +
    'shown here as full counts; based on the RDW register). Statistics only. ' +
    'Rates: ECB daily reference rates via Frankfurter — for estimating a UK/US parts price, not a bank rate; ' +
    'the ECB list has no MAD, so dirham is honestly absent.') +
  '<button type="button" class="primary" id="s3CbsBtn">🇳🇱 NL fleet by vehicle type (CBS, recent years)</button>' + out('s3CbsOut') +
  '<div class="row">' + field('s3EurAmount', 'Amount in € (parts price)', '100', 'inputmode="decimal"') + '</div>' +
  '<button type="button" class="primary" id="s3FxBtn">💱 Convert € → USD/GBP/CHF/PLN/TRY (ECB reference)</button>' + out('s3FxOut') + '</div>' +

  /* Holidays */
  '<div class="card"><h3>📅 Public holidays — أيام العطل (garage/supplier closed?)</h3>' +
  sourceLine('Source: Nager.Date. A public holiday does not guarantee a specific garage is closed — ' +
    'and Spain also has regional holidays, marked “regional” below. Check before driving / ordering parts.') +
  '<div class="row"><label for="s3HolidayCc">Country<select id="s3HolidayCc">' +
  '<option value="NL">🇳🇱 Netherlands</option><option value="ES">🇪🇸 Spain</option>' +
  '<option value="MA">🇲🇦 Morocco</option><option value="FR">🇫🇷 France</option>' +
  '<option value="DE">🇩🇪 Germany</option><option value="BE">🇧🇪 Belgium</option></select></label></div>' +
  '<button type="button" class="primary" id="s3HolidayBtn">Next public holidays ' + year + '</button>' + out('s3HolidayOut') + '</div>' +

  /* PDOK + weather */
  '<div class="card"><h3>📍 NL address search (PDOK) + 🥶 cold mornings</h3>' +
  sourceLine('PDOK is the Dutch government location server: find the official spelling, gemeente/provincie and ' +
    'coordinates of a Dutch place or address. Weather: Open-Meteo forecast (not a measurement). ' +
    '<em>Generic workshop remark, not OEM data:</em> frosty mornings are when weak batteries fail to crank — ' +
    'test battery/charging before blaming the starter.') +
  '<div class="row">' + field('s3PdokQ', 'Dutch place or address', 'Rotterdam', 'autocomplete="off"') + '</div>' +
  '<button type="button" class="primary" id="s3PdokBtn">Search PDOK (NL)</button>' + out('s3PdokOut') +
  '<div class="row">' + field('s3Lat', 'Latitude', '51.9244', 'inputmode="decimal"') +
  field('s3Lon', 'Longitude', '4.4777', 'inputmode="decimal"') + '</div>' +
  '<div class="chips">' +
  '<button type="button" data-s3city="51.9244,4.4777">Rotterdam</button>' +
  '<button type="button" data-s3city="52.3676,4.9041">Amsterdam</button>' +
  '<button type="button" data-s3city="41.5381,2.4445">Mataró</button></div>' +
  '<button type="button" class="primary" id="s3WxBtn">🌡️ 7-day min/max temperature (Open-Meteo)</button>' + out('s3WxOut') + '</div>' +

  /* Official link-only portals */
  '<div class="card"><h3>🏛️ Official portals — روابط رسمية (link only, with reason)</h3><ul>' +
  '<li>🇪🇸 Spain fuel: <a href="https://geoportalgasolineras.es/" target="_blank" rel="noopener">MITECO Geoportal Gasolineras</a> ' +
  '<span class="muted">(REST API empty reply again on 2026-12-20 re-test — no live fetch claimed)</span></li>' +
  '<li>🇬🇧 UK recalls: <a href="https://www.gov.uk/vehicle-recalls-and-faults" target="_blank" rel="noopener">gov.uk vehicle recalls &amp; faults</a> ' +
  '<span class="muted">(DVSA service/API not browser-usable in our test; data.gov.uk copy has no CORS)</span></li>' +
  '<li>🇪🇺 EU Safety Gate: <a href="https://ec.europa.eu/safety-gate-alerts/screen/search" target="_blank" rel="noopener">dangerous products search</a> ' +
  '<span class="muted">(403 “Invalid CORS request” — link only)</span></li>' +
  '<li>🇨🇦 Canada recalls: <a href="https://healthycanadians.gc.ca/recall-alert-rappel-avis/index-eng.php" target="_blank" rel="noopener">recalls &amp; safety alerts</a> ' +
  '<span class="muted">(no CORS — link only)</span></li>' +
  '<li>⚡ EV charging: <a href="https://openchargemap.org/site" target="_blank" rel="noopener">Open Charge Map</a> ' +
  '<span class="muted">(API 403 without a key, re-verified 2026-12-20 — browsing free)</span></li>' +
  '</ul></div>' +

  /* Registry */
  '<div class="card"><h3>🧾 Source registry 3 — شنو خدام وشنو لا</h3>' +
  '<table><tr><th>Source</th><th>Status</th><th>Note</th></tr>' +
  SOURCES3.map(function (s) {
    var badge = s.status === 'live' ? '<span class="badge good">live</span>' :
      s.status === 'key' ? '<span class="badge warnb">key needed</span>' :
      s.status === 'down' ? '<span class="badge bad">down in test</span>' :
      '<span class="badge">link only</span>';
    return '<tr><td>' + esc(s.name) + '</td><td>' + badge + '</td><td class="muted">' + esc(s.note) + '</td></tr>';
  }).join('') + '</table>' +
  sourceLine('Verified 2026-12-20 with an Origin header. “Live” can still go down later — every button reports the error instead of inventing data.') +
  '</div>';

  el.innerHTML = html;
  if (!el.querySelector) return;

  Array.prototype.forEach.call(el.querySelectorAll('[data-s3city]'), function (b) {
    b.addEventListener('click', function () {
      var p = String(b.getAttribute('data-s3city')).split(',');
      var la = el.querySelector('#s3Lat'), lo = el.querySelector('#s3Lon');
      if (la) la.value = p[0]; if (lo) lo.value = p[1];
    });
  });

  on(el, 's3ApkBtn', function () {
    var plate = normalizePlate(val(el, 's3Plate'));
    if (plate.length < 4) { setHtml(el, 's3ApkOut', '<div class="card warn">Type a Dutch plate first.</div>'); return; }
    loading(el, 's3ApkOut', 'Asking RDW for APK expiry + defects…');
    Promise.allSettled([fetchJson(rdwApkExpiryUrl(plate)), fetchJson(rdwDefectsUrl(plate))])
      .then(function (res) {
        var expiryRows = res[0].status === 'fulfilled' ? res[0].value : null;
        var defectRows = res[1].status === 'fulfilled' ? res[1].value : null;
        if (!expiryRows && !defectRows) throw new Error('RDW unreachable');
        var codes = (defectRows || []).map(function (r) { return r.gebrek_identificatie; });
        var codesP = codes.length ? fetchJson(rdwDefectCodesUrl(codes)).catch(function () { return []; })
          : Promise.resolve([]);
        return codesP.then(function (codeRows) {
          var head = '';
          if (expiryRows && expiryRows.length) {
            var exp = fmtYmd(expiryRows[0].vervaldatum_keuring);
            var days = daysUntil(expiryRows[0].vervaldatum_keuring);
            head = '<div class="card"><h3>APK expiry: ' + esc(exp || '—') + '</h3>' +
              (isFinite(days)
                ? '<span class="badge ' + (days < 0 ? 'bad' : days <= 60 ? 'warnb' : 'good') + '">' +
                  (days < 0 ? 'expired ' + Math.abs(days) + ' day(s) ago' : days + ' day(s) left') + '</span>'
                : '') +
              '<p class="muted">RDW Keuringen (vkij-7mwc) for plate ' + esc(plate) +
              '. Expiry of the last APK performed — confirm on the RDW plate check before buying/driving.</p></div>';
          } else {
            head = '<div class="card">RDW Keuringen has no APK expiry row for plate ' + esc(plate) +
              ' (new/exempt/foreign plate, or dataset gap — not proof about the car).</div>';
          }
          var hist = parseDefectHistory(defectRows || [], codeRows || []);
          var body;
          if (!hist.inspections.length) {
            body = '<div class="card">No defects-found rows in RDW Geconstateerde Gebreken for this plate. ' +
              'That is <strong>not</strong> proof the car always passed clean — only that this dataset has no rows for it.</div>';
          } else {
            body = '<p class="muted">Defects noted at inspection (RDW a34c-vvps + dictionary hx2c-gt7k), newest first, ' +
              hist.totalRows + ' row(s). A noted defect may have been repaired for the retest.</p>' +
              hist.inspections.map(function (ins) {
                return '<div class="card"><h3>' + esc(ins.date) +
                  (ins.time ? ' ' + esc(ins.time.slice(0, 2)) + ':' + esc(ins.time.slice(2, 4)) : '') +
                  '</h3><span class="badge">' + esc(ins.type || 'APK') + '</span>' +
                  table(ins.defects.map(function (d) {
                    return ['Code ' + esc(d.code) + (d.article ? ' · art. ' + esc(d.article) : ''),
                      esc(d.description || '(description not in dictionary)') +
                      (isFinite(d.count) && d.count > 1 ? ' ×' + esc(d.count) : '')];
                  })) + '</div>';
              }).join('');
          }
          setHtml(el, 's3ApkOut', head + body);
        });
      }).catch(function (e) { fail(el, 's3ApkOut', e); });
  });

  on(el, 's3DefectBtn', function () {
    var q = val(el, 's3DefectQ').trim();
    if (!q) { setHtml(el, 's3DefectOut', '<div class="card warn">Type a code or a Dutch word.</div>'); return; }
    loading(el, 's3DefectOut', 'Searching RDW defect dictionary…');
    fetchJson(rdwDefectSearchUrl(q)).then(function (rows) {
      var dict = latestCodeVersions(rows || []);
      var codes = Object.keys(dict).sort();
      if (!codes.length) {
        setHtml(el, 's3DefectOut', '<div class="card">No RDW defect code matches “' + esc(q) +
          '”. Try a Dutch word like remschijf, lekkage, richtingaanwijzer, band.</div>');
        return;
      }
      setHtml(el, 's3DefectOut', '<p class="muted">Source: RDW Gebreken (hx2c-gt7k), newest version per code, Dutch as published.</p>' +
        '<div class="card">' + table(codes.map(function (c) {
          var r = dict[c];
          return ['Code ' + esc(c) + (r.gebrek_artikel_nummer ? ' · art. ' + esc(r.gebrek_artikel_nummer) : ''),
            esc(r.gebrek_omschrijving || '') +
            (r.einddatum_gebrek ? ' <span class="muted">(version ended ' + esc(fmtYmd(r.einddatum_gebrek)) + ')</span>' : '')];
        })) + '</div>');
    }).catch(function (e) { fail(el, 's3DefectOut', e); });
  });

  on(el, 's3CompanyBtn', function () {
    var city = val(el, 's3City').trim(), name = val(el, 's3CompanyName').trim();
    if (!city) { setHtml(el, 's3CompanyOut', '<div class="card warn">Type a city.</div>'); return; }
    loading(el, 's3CompanyOut', 'Searching RDW recognised companies…');
    fetchJson(rdwCompaniesUrl(city, name)).then(function (rows) {
      if (!rows || !rows.length) {
        setHtml(el, 's3CompanyOut', '<div class="card">No RDW recognised company found for that city/name — check the Dutch spelling of the plaats.</div>');
        return;
      }
      setHtml(el, 's3CompanyOut', '<p class="muted">Source: RDW Erkende Bedrijven (5k74-3jha), first ' + rows.length +
        ' by name. Open recognitions to see if a company may do APK.</p>' + rows.map(function (r, i) {
          var c = parseCompany(r);
          return '<div class="card"><h3>' + esc(c.name) + '</h3>' +
            (c.legalName && c.legalName !== c.name ? '<p class="muted">' + esc(c.legalName) + '</p>' : '') +
            '<p>' + esc(c.address) + '</p>' +
            '<button type="button" data-s3volg="' + esc(c.volgnummer) + '" data-s3rec="' + i + '">Show RDW recognitions</button>' +
            '<div id="s3Rec-' + i + '" class="out" aria-live="polite"></div></div>';
        }).join(''));
      Array.prototype.forEach.call(el.querySelectorAll('[data-s3volg]'), function (b) {
        b.addEventListener('click', function () {
          var volg = b.getAttribute('data-s3volg');
          var recId = 's3Rec-' + b.getAttribute('data-s3rec');
          loading(el, recId, 'Loading recognitions…');
          fetchJson(rdwRecognitionsUrl(volg)).then(function (recs) {
            setHtml(el, recId, recs && recs.length
              ? '<div class="chips">' + recs.map(function (r) {
                  var apk = /APK/i.test(r.erkenning || '');
                  return '<span class="badge' + (apk ? ' good' : '') + '">' + esc(r.erkenning) + '</span>';
                }).join('') + '</div><p class="muted">RDW Erkenningen (nmwb-dqkz). No APK badge = not recognised for APK in this dataset.</p>'
              : '<div class="card">No recognitions listed for this company in RDW nmwb-dqkz.</div>');
          }).catch(function (e) { fail(el, recId, e); });
        });
      });
    }).catch(function (e) { fail(el, 's3CompanyOut', e); });
  });

  on(el, 's3CbsBtn', function () {
    loading(el, 's3CbsOut', 'Loading CBS fleet table…');
    fetchJson(cbsFleetUrl(new Date().getFullYear() - 4)).then(function (d) {
      var rows = parseCbsFleet(d);
      if (!rows.length) { setHtml(el, 's3CbsOut', '<div class="card">CBS returned no fleet rows.</div>'); return; }
      setHtml(el, 's3CbsOut', '<div class="card"><h3>🇳🇱 Motor vehicles in NL (1 January)</h3>' +
        '<table><tr><th>Year</th><th>Total</th><th>Passenger cars</th><th>Vans</th><th>Motorcycles</th></tr>' +
        rows.map(function (r) {
          return '<tr><td>' + esc(r.year) + '</td><td>' + fmtInt(r.total) + '</td><td>' +
            fmtInt(r.passengerCars) + '</td><td>' + fmtInt(r.vans) + '</td><td>' + fmtInt(r.motorcycles) + '</td></tr>';
        }).join('') + '</table>' +
        '<p class="muted">Source: CBS 82472NED (unit x 1 000 in source, based on RDW register). Statistics only.</p></div>');
    }).catch(function (e) { fail(el, 's3CbsOut', e); });
  });

  on(el, 's3FxBtn', function () {
    var amount = num(val(el, 's3EurAmount'));
    if (!isFinite(amount) || amount < 0) { setHtml(el, 's3FxOut', '<div class="card warn">Type an amount in €.</div>'); return; }
    loading(el, 's3FxOut', 'Loading ECB reference rates…');
    fetchJson(frankfurterUrl()).then(function (d) {
      var p = parseRates(d, amount);
      if (!p.rows.length) { setHtml(el, 's3FxOut', '<div class="card">No rates returned.</div>'); return; }
      setHtml(el, 's3FxOut', '<div class="card"><h3>€' + esc(amount.toFixed(2)) + ' ≈</h3>' +
        table(p.rows.map(function (r) {
          return [esc(r.currency), esc(r.converted.toFixed(2)) + ' <span class="muted">(1 € = ' + esc(r.rate) + ')</span>'];
        })) +
        '<p class="muted">ECB daily reference rates via Frankfurter, ' + esc(p.date) +
        '. Estimate only — bank/shop rates differ, and ECB publishes no MAD rate.</p></div>');
    }).catch(function (e) { fail(el, 's3FxOut', e); });
  });

  on(el, 's3HolidayBtn', function () {
    var cc = val(el, 's3HolidayCc') || 'NL';
    loading(el, 's3HolidayOut', 'Loading public holidays…');
    fetchJson(holidaysUrl(new Date().getFullYear(), cc)).then(function (rows) {
      var next = nextHolidays(rows, ymdOf(), 8);
      if (!next.length) {
        setHtml(el, 's3HolidayOut', '<div class="card">No more public holidays listed this year for ' + esc(cc) + '.</div>');
        return;
      }
      setHtml(el, 's3HolidayOut', '<div class="card">' + table(next.map(function (h) {
        return [esc(h.date), esc(h.localName) + (h.name && h.name !== h.localName ? ' <span class="muted">(' + esc(h.name) + ')</span>' : '') +
          (h.global ? '' : ' <span class="badge warnb">regional</span>')];
      })) + '<p class="muted">Source: Nager.Date (' + esc(cc) + '). A holiday does not guarantee a garage is closed.</p></div>');
    }).catch(function (e) { fail(el, 's3HolidayOut', e); });
  });

  on(el, 's3PdokBtn', function () {
    var q = val(el, 's3PdokQ').trim();
    if (!q) { setHtml(el, 's3PdokOut', '<div class="card warn">Type a Dutch place or address.</div>'); return; }
    loading(el, 's3PdokOut', 'Searching PDOK…');
    fetchJson(pdokUrl(q)).then(function (d) {
      var rows = parsePdok(d);
      if (!rows.length) { setHtml(el, 's3PdokOut', '<div class="card">Nothing found in PDOK — this only covers the Netherlands.</div>'); return; }
      setHtml(el, 's3PdokOut', '<p class="muted">Source: PDOK location server (Dutch government).</p>' + rows.map(function (r) {
        var map = isFinite(r.lat) && isFinite(r.lon)
          ? 'https://www.openstreetmap.org/?mlat=' + encodeURIComponent(r.lat) + '&mlon=' +
            encodeURIComponent(r.lon) + '#map=15/' + encodeURIComponent(r.lat) + '/' + encodeURIComponent(r.lon)
          : '';
        return '<div class="card"><h3>' + esc(r.name) + '</h3>' +
          '<span class="badge">' + esc(r.type) + '</span> ' +
          '<span class="muted">' + esc([r.gemeente, r.provincie].filter(Boolean).join(' · ')) + '</span>' +
          (map ? '<p><a href="' + esc(map) + '" target="_blank" rel="noopener">OpenStreetMap ↗</a> ' +
            '<span class="muted">' + esc(r.lat.toFixed(5)) + ', ' + esc(r.lon.toFixed(5)) + '</span></p>' : '') + '</div>';
      }).join(''));
    }).catch(function (e) { fail(el, 's3PdokOut', e); });
  });

  on(el, 's3WxBtn', function () {
    var lat = num(val(el, 's3Lat')), lon = num(val(el, 's3Lon'));
    if (!isFinite(lat) || !isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      setHtml(el, 's3WxOut', '<div class="card warn">Latitude/longitude must be valid numbers.</div>'); return;
    }
    loading(el, 's3WxOut', 'Loading Open-Meteo forecast…');
    fetchJson(openMeteoUrl(lat, lon)).then(function (d) {
      var days = parseForecast(d);
      if (!days.length) { setHtml(el, 's3WxOut', '<div class="card">No forecast returned.</div>'); return; }
      setHtml(el, 's3WxOut', '<div class="card"><h3>🌡️ Next 7 days</h3>' + table(days.map(function (x) {
        return [esc(x.date), (isFinite(x.min) ? esc(x.min.toFixed(1)) : '—') + ' °C … ' +
          (isFinite(x.max) ? esc(x.max.toFixed(1)) : '—') + ' °C' +
          (x.frost ? ' <span class="badge bad">frost — weak battery risk (generic)</span>'
            : x.cold ? ' <span class="badge warnb">cold morning</span>' : '')];
      })) + '<p class="muted">Source: Open-Meteo forecast, not a measurement. Battery remark is generic workshop practice, not OEM data.</p></div>');
    }).catch(function (e) { fail(el, 's3WxOut', e); });
  });
}

var api = {
  renderSources3: renderSources3,
  SOURCES3: SOURCES3,
  esc: esc, normalizePlate: normalizePlate, fmtYmd: fmtYmd, ymdOf: ymdOf,
  daysUntil: daysUntil, sqlLike: sqlLike,
  rdwApkExpiryUrl: rdwApkExpiryUrl, rdwDefectsUrl: rdwDefectsUrl,
  rdwDefectCodesUrl: rdwDefectCodesUrl, rdwDefectSearchUrl: rdwDefectSearchUrl,
  latestCodeVersions: latestCodeVersions, parseDefectHistory: parseDefectHistory,
  rdwCompaniesUrl: rdwCompaniesUrl, rdwRecognitionsUrl: rdwRecognitionsUrl,
  parseCompany: parseCompany,
  cbsFleetUrl: cbsFleetUrl, parseCbsFleet: parseCbsFleet,
  frankfurterUrl: frankfurterUrl, convertEur: convertEur, parseRates: parseRates,
  holidaysUrl: holidaysUrl, nextHolidays: nextHolidays,
  pdokUrl: pdokUrl, parsePdok: parsePdok,
  openMeteoUrl: openMeteoUrl, parseForecast: parseForecast
};
if (typeof window !== 'undefined') window.MecanoSources3 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
