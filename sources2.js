'use strict';
/* MecanoData — Sources 2: NEW free legal automotive data sources.
   Verified live 2026-12-20 with `curl -H 'Origin: https://example.github.io'`.
   RULE: a source gets a live fetch button ONLY if it returned HTTP 200 +
   Access-Control-Allow-Origin usable from a browser, with no API key.
   Everything else is an official external link, labelled with WHY
   (key/OAuth required, no CORS, service down, bulk file only).
   No OEM/HaynesPro/Autodata/Opinautos content, no scraping, no invented
   data: every result card names its source and its limits.
   Pure helpers are exported for Node tests; DOM runs only when called. */
(function () {

var esc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
};
function stripHtml(s) {
  return String(s == null ? '' : s)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>').replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ').trim();
}
function num(v) { var n = Number(v); return isFinite(n) ? n : NaN; }
function fmtPrice(v) { var n = num(v); return isFinite(n) ? '€' + n.toFixed(3) : '—'; }
function normalizePlate(p) {
  return String(p == null ? '' : p).toUpperCase().replace(/[^A-Z0-9]/g, '');
}
function haversineKm(lat1, lon1, lat2, lon2) {
  var a = num(lat1), b = num(lon1), c = num(lat2), d = num(lon2);
  if (![a, b, c, d].every(isFinite)) return NaN;
  var R = 6371, rad = Math.PI / 180;
  var h = Math.sin((c - a) * rad / 2) * Math.sin((c - a) * rad / 2) +
    Math.cos(a * rad) * Math.cos(c * rad) *
    Math.sin((d - b) * rad / 2) * Math.sin((d - b) * rad / 2);
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
function dedupeBy(list, keyFn) {
  var seen = {}, out = [];
  (list || []).forEach(function (x) {
    var k = keyFn(x);
    if (k != null && !seen[k]) { seen[k] = 1; out.push(x); }
  });
  return out;
}

/* ---------- verified endpoint builders (200 + CORS, no key) ---------- */
/* RDW NL recall datasets (Socrata, CORS *):
   mu2x-mu5e merk/type -> referentiecode_rdw; j9yg-7rg9 campaign detail;
   t49b-isb7 per-plate (kenteken) recall status. */
function rdwRecallSearchUrl(make, type) {
  var where = "upper(merk) like '%" + String(make || '').toUpperCase().replace(/'/g, "''") + "%'";
  if (type && String(type).trim()) {
    where += " and upper(type) like '%" + String(type).toUpperCase().replace(/'/g, "''") + "%'";
  }
  return 'https://opendata.rdw.nl/resource/mu2x-mu5e.json?$limit=50&$where=' + encodeURIComponent(where);
}
function rdwRecallDetailUrl(code) {
  return 'https://opendata.rdw.nl/resource/j9yg-7rg9.json?$limit=1&referentiecode_rdw=' +
    encodeURIComponent(String(code || ''));
}
function rdwPlateStatusUrl(plate) {
  return 'https://opendata.rdw.nl/resource/t49b-isb7.json?$limit=20&kenteken=' +
    encodeURIComponent(normalizePlate(plate));
}
/* France fuel prices, DGCCRF open data via data.economie.gouv.fr
   (Opendatasoft Explore v2.1, CORS *). fuel = gazole|e10|sp95|sp98|e85|gplc */
var FR_FUELS = ['gazole', 'e10', 'sp95', 'sp98', 'e85', 'gplc'];
function franceFuelUrl(lat, lon, fuel, radiusKm) {
  var f = FR_FUELS.indexOf(fuel) >= 0 ? fuel : 'gazole';
  var r = Math.min(50, Math.max(1, num(radiusKm) || 15));
  var where = "within_distance(geom, geom'POINT(" + num(lon) + ' ' + num(lat) + ")', " + r +
    'km) and ' + f + '_prix is not null';
  var select = 'ville,cp,adresse,geom,' + FR_FUELS.map(function (x) { return x + '_prix'; }).join(',') +
    ',' + f + '_maj';
  return 'https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/' +
    'prix-des-carburants-en-france-flux-instantane-v2/records?limit=10&select=' +
    encodeURIComponent(select) + '&order_by=' + f + '_prix&where=' + encodeURIComponent(where);
}
/* Austria fuel prices, E-Control official (CORS echoes origin).
   fuelType: DIE diesel, SUP Super 95, GAS gas. Returns ~10 stations. */
function austriaFuelUrl(lat, lon, fuelType) {
  var f = ['DIE', 'SUP', 'GAS'].indexOf(fuelType) >= 0 ? fuelType : 'DIE';
  return 'https://api.e-control.at/sprit/1.0/search/gas-stations/by-address?latitude=' +
    encodeURIComponent(num(lat)) + '&longitude=' + encodeURIComponent(num(lon)) +
    '&fuelType=' + f + '&includeClosed=false';
}
/* CBS NL average daily pump prices, table 80416NED (OData, CORS *).
   $orderby is ignored by this API (verified) -> filter a recent window
   and take the last row client-side. */
function cbsFuelUrl(fromDate) {
  var d = fromDate instanceof Date ? fromDate : new Date(Date.now() - 21 * 864e5);
  var ymd = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') +
    String(d.getDate()).padStart(2, '0');
  return "https://opendata.cbs.nl/ODataApi/odata/80416NED/TypedDataSet?$format=json&$filter=" +
    encodeURIComponent("Perioden ge '" + ymd + "'");
}
function parseCbsLatest(json) {
  var rows = (json && json.value) || [];
  if (!rows.length) return null;
  var r = rows[rows.length - 1];
  return {
    date: String(r.Perioden || ''),
    euro95: num(r.BenzineEuro95_1), diesel: num(r.Diesel_2), lpg: num(r.Lpg_3)
  };
}
/* ADEME Car Labelling (France, Licence Ouverte, Data Fair API, CORS *).
   Current new cars sold in FR: WLTP consumption/CO2, power, weight. */
function ademeUrl(query) {
  var select = 'Marque,Modèle,Description_Commerciale,Energie,Carrosserie,Cylindrée,' +
    'Puissance_maximale,Type_de_boite,Nombre_rapports,Poids_à_vide,' +
    'Conso_vitesse_mixte_Min,Conso_vitesse_mixte_Max,CO2_vitesse_mixte_Min,CO2_vitesse_mixte_Max,' +
    'Conso_elec_Min,Autonomie_elec_Max';
  return 'https://data.ademe.fr/data-fair/api/v1/datasets/ademe-car-labelling/lines?size=10&q=' +
    encodeURIComponent(String(query || '')) + '&select=' + encodeURIComponent(select);
}
/* NHTSA defect investigations list (CORS echoes origin). VERIFIED LIMIT:
   make/model/modelYear params are IGNORED by this endpoint (returns all
   4,196, newest sortable) and records carry no vehicle association, so
   this is presented honestly as "latest investigations", never filtered. */
function nhtsaInvestigationsUrl(max) {
  return 'https://api.nhtsa.gov/investigations?offset=0&max=' +
    Math.min(20, Math.max(1, num(max) || 5)) + '&sort=openDate&order=desc';
}
/* NHTSA products discovery (valid make/model spellings per issue type). */
function nhtsaModelsUrl(make, year, issueType) {
  return 'https://api.nhtsa.gov/products/vehicle/models?issueType=' +
    encodeURIComponent(issueType || 'r') + '&modelYear=' + encodeURIComponent(year || '') +
    '&make=' + encodeURIComponent(make || '');
}
/* OpenStreetMap Nominatim (CORS *, ODbL). Policy: max 1 req/s, button
   only (no autocomplete), attribution shown. */
function nominatimUrl(kind, place) {
  var q = (String(kind || 'car repair') + ' ' + String(place || '')).trim();
  return 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=10&addressdetails=1&q=' +
    encodeURIComponent(q);
}
/* Wikipedia opensearch + REST summary (CORS *). Text CC BY-SA. */
function wikiSearchUrl(query) {
  return 'https://en.wikipedia.org/w/api.php?action=opensearch&limit=5&format=json&origin=*&search=' +
    encodeURIComponent(String(query || ''));
}
function wikiSummaryUrl(title) {
  return 'https://en.wikipedia.org/api/rest_v1/page/summary/' +
    encodeURIComponent(String(title || '').replace(/ /g, '_'));
}
/* Eurostat JSON-stat (CORS *): NL passenger-car fleet by motor energy. */
function eurostatUrl(geo, year) {
  return 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/road_eqs_carmot' +
    '?format=JSON&lang=EN&engine=TOTAL&geo=' + encodeURIComponent(geo || 'NL') +
    '&time=' + encodeURIComponent(year || '2024');
}
function summarizeEurostat(json) {
  try {
    var cats = json.dimension.mot_nrg.category;
    var out = [];
    Object.keys(cats.index).forEach(function (code) {
      var v = json.value[String(cats.index[code])];
      if (v != null) out.push({ code: code, label: cats.label[code] || code, value: v });
    });
    return { label: json.label || '', updated: json.updated || '', rows: out };
  } catch (e) { return null; }
}

/* Registry shown to the user: what is live, link-only, key-gated or down.
   status: live = 200+CORS verified · link = official portal only ·
   key = free but needs key/OAuth (never embed a key in a static site) ·
   down = failed verification on 2026-12-20, retry later. */
var SOURCES = [
  { name: 'RDW NL recall campaigns + per-plate status', status: 'live', note: 'opendata.rdw.nl mu2x-mu5e / j9yg-7rg9 / t49b-isb7 · CORS *' },
  { name: 'France fuel prices (DGCCRF)', status: 'live', note: 'data.economie.gouv.fr Opendatasoft · CORS * · Licence Ouverte' },
  { name: 'Austria fuel prices (E-Control)', status: 'live', note: 'api.e-control.at · CORS echoes origin' },
  { name: 'CBS NL average pump prices', status: 'live', note: 'opendata.cbs.nl 80416NED · CORS * · daily average, not per station' },
  { name: 'ADEME Car Labelling FR (WLTP CO2/consumption)', status: 'live', note: 'data.ademe.fr Data Fair · CORS * · Licence Ouverte · new cars FR only' },
  { name: 'NHTSA defect investigations (latest list)', status: 'live', note: 'api.nhtsa.gov/investigations · make/model filter NOT supported by API' },
  { name: 'NHTSA valid make/model spellings', status: 'live', note: 'api.nhtsa.gov/products/vehicle/models' },
  { name: 'OpenStreetMap places (garage/fuel/charging)', status: 'live', note: 'Nominatim · CORS * · ODbL · max 1 req/s, crowdsourced' },
  { name: 'Wikipedia model summary', status: 'live', note: 'en.wikipedia.org REST · CORS * · CC BY-SA, encyclopedia not workshop data' },
  { name: 'Eurostat NL car fleet by fuel', status: 'live', note: 'ec.europa.eu/eurostat · CORS * · statistics, yearly' },
  { name: 'UK DVLA / MOT / tax / recalls / Fuel Finder', status: 'link', note: 'gov.uk portals; Fuel Finder + DVLA/MOT APIs need OAuth/key' },
  { name: 'Spain MITECO fuel Geoportal + DGT', status: 'link', note: 'REST API gave empty reply in tests 2026-12-20 — not integrated, official link only' },
  { name: 'France Histovec + prix-carburants.gouv.fr', status: 'link', note: 'official portals, no keyless API' },
  { name: 'Germany KBA recall database', status: 'link', note: 'official portal; Tankerkönig fuel API needs a free key' },
  { name: 'Open Charge Map', status: 'key', note: 'api.openchargemap.io returned 403 "must specify an API key" — browse free on site' },
  { name: 'NHTSA TSBs / manufacturer communications', status: 'link', note: 'no keyless per-vehicle API; bulk ZIP + official search only (Socrata copy is a non-tabular href, rows 403)' },
  { name: 'EPA fueleconomy.gov', status: 'down', note: '503 "Site Down for Maintenance" on retry 2026-12-20, no CORS header' },
  { name: 'Italy MIMIT fuel prices CSV', status: 'link', note: '200 but ~3.9 MB CSV and no CORS header — cannot fetch from browser' },
  { name: 'CarQuery vehicle specs', status: 'down', note: 'empty reply / redirect loop in tests — not integrated' }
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

function renderSources2(el) {
  if (!el) return;
  var html =
  '<h2>🆕 More free sources — مصادر أخرى مجانية</h2>' +
  sourceLine('Every source below was tested live on 2026-12-20. <strong>Live</strong> = free, no key, works in the browser. ' +
    '<strong>Link only</strong> = official portal, because the API needs a key/OAuth, has no CORS, or was down. ' +
    'Nothing here is OEM/HaynesPro/Autodata data — verify safety, torque and oil in the official manual.') +

  /* RDW recalls NL */
  '<div class="card"><h3>🇳🇱 RDW recalls NL — الاستدعاءات (terugroepacties)</h3>' +
  sourceLine('Source: RDW Open Data (NL), datasets mu2x-mu5e + j9yg-7rg9. Dutch campaign text as published by RDW. ' +
    'A campaign for a model does not prove this exact car is unrepaired — check the plate status / dealer.') +
  '<div class="row">' + field('s2RdwMake', 'Make / merk', 'Volkswagen', 'autocomplete="off"') +
  field('s2RdwType', 'Type (optional)', 'Golf', 'autocomplete="off"') + '</div>' +
  '<button type="button" class="primary" id="s2RdwBtn">Search RDW recall campaigns</button>' + out('s2RdwOut') +
  '<div class="row">' + field('s2RdwPlate', 'Dutch plate — recall status for this car', '', 'placeholder="ZL-058-R" style="text-transform:uppercase" autocomplete="off"') + '</div>' +
  '<button type="button" class="primary" id="s2RdwPlateBtn">Check plate recall status (RDW t49b-isb7)</button>' + out('s2RdwPlateOut') + '</div>' +

  /* Fuel prices */
  '<div class="card"><h3>⛽ Fuel prices FR + AT — أثمنة الوقود</h3>' +
  sourceLine('France: DGCCRF official station prices via data.economie.gouv.fr (Licence Ouverte), cheapest first within radius. ' +
    'Austria: E-Control official prices. Prices are as reported by stations — check the pump.') +
  '<div class="row">' + field('s2Lat', 'Latitude', '50.6292', 'inputmode="decimal"') +
  field('s2Lon', 'Longitude', '3.0573', 'inputmode="decimal"') +
  '<label for="s2FrFuel">Fuel (FR)<select id="s2FrFuel">' +
  '<option value="gazole">Gazole (diesel)</option><option value="e10">E10</option>' +
  '<option value="sp95">SP95</option><option value="sp98">SP98</option>' +
  '<option value="e85">E85</option><option value="gplc">GPLc (LPG)</option></select></label></div>' +
  '<div class="chips">' +
  '<button type="button" data-s2city="50.6292,3.0573">Lille</button>' +
  '<button type="button" data-s2city="48.8566,2.3522">Paris</button>' +
  '<button type="button" data-s2city="45.7640,4.8357">Lyon</button>' +
  '<button type="button" data-s2city="43.2965,5.3698">Marseille</button>' +
  '<button type="button" data-s2city="48.2082,16.3738">Wien (AT)</button></div>' +
  '<button type="button" class="primary" id="s2FrBtn">🇫🇷 Cheapest fuel near lat/lon (15 km)</button>' + out('s2FrOut') +
  '<button type="button" class="primary" id="s2AtBtn">🇦🇹 Fuel stations near lat/lon (E-Control, diesel)</button>' + out('s2AtOut') +
  '<button type="button" class="primary" id="s2CbsBtn">🇳🇱 NL average pump prices today (CBS)</button>' + out('s2CbsOut') +
  sourceLine('CBS = national daily <em>average</em> (Euro95/diesel/LPG), not a station price. ' +
    'Spain MITECO and UK Fuel Finder: official links below (API not browser-usable without key / failed test).') + '</div>' +

  /* ADEME */
  '<div class="card"><h3>🇫🇷 ADEME Car Labelling — الاستهلاك و CO2 (WLTP)</h3>' +
  sourceLine('Source: ADEME (France), Licence Ouverte. <strong>New cars currently sold in France only</strong> — ' +
    'WLTP mixed consumption/CO2, power (kW), weight. Older/EU-other-market versions may be absent. Not a workshop spec.') +
  '<div class="row">' + field('s2AdemeQ', 'Model search (e.g. Clio, 208, Captur)', 'Clio', 'autocomplete="off"') + '</div>' +
  '<button type="button" class="primary" id="s2AdemeBtn">Search ADEME</button>' + out('s2AdemeOut') + '</div>' +

  /* NHTSA investigations + TSB honesty */
  '<div class="card"><h3>🇺🇸 NHTSA investigations + TSBs — التحقيقات</h3>' +
  sourceLine('Source: NHTSA (US). The investigations API does <strong>not</strong> support make/model filtering ' +
    '(verified: parameters are ignored), so this shows the <strong>latest investigations overall</strong>, honestly unfiltered. ' +
    'TSBs / manufacturer communications have no keyless per-vehicle API — official search/bulk files only, no scraping.') +
  '<button type="button" class="primary" id="s2InvBtn">Latest NHTSA defect investigations</button>' + out('s2InvOut') +
  '<p><a href="https://www.nhtsa.gov/recalls" target="_blank" rel="noopener">NHTSA recalls + manufacturer communications (TSB) search ↗</a> · ' +
  '<a href="https://data.transportation.gov/d/hczg-qbhf" target="_blank" rel="noopener">TSBS dataset (bulk download) ↗</a> · ' +
  '<a href="https://www.nhtsa.gov/nhtsa-datasets-and-apis" target="_blank" rel="noopener">NHTSA datasets &amp; APIs ↗</a></p>' +
  '<div class="row">' + field('s2ProdMake', 'Make (valid NHTSA spelling check)', 'Honda', 'autocomplete="off"') +
  field('s2ProdYear', 'Year', '2019', 'inputmode="numeric"') + '</div>' +
  '<button type="button" class="primary" id="s2ProdBtn">List exact model names NHTSA uses (recalls)</button>' + out('s2ProdOut') + '</div>' +

  /* Places + Wikipedia + Eurostat */
  '<div class="card"><h3>📍 Places near a city — ورشات / محطات (OpenStreetMap)</h3>' +
  sourceLine('Source: OpenStreetMap contributors via Nominatim (ODbL). Crowdsourced — a listing is not a recommendation; ' +
    'check opening hours/phone before driving. Max 1 request/second.') +
  '<div class="row"><label for="s2PlaceKind">What<select id="s2PlaceKind">' +
  '<option value="car repair">Car repair / garage</option><option value="fuel station">Fuel station</option>' +
  '<option value="charging station">EV charging station</option><option value="car parts">Car parts shop</option>' +
  '<option value="car dealer">Car dealer</option></select></label>' +
  field('s2PlaceCity', 'City', 'Rotterdam', 'autocomplete="off"') + '</div>' +
  '<button type="button" class="primary" id="s2PlaceBtn">Search places</button>' + out('s2PlaceOut') + '</div>' +

  '<div class="card"><h3>📖 Model background — معلومات على الموديل (Wikipedia)</h3>' +
  sourceLine('Source: Wikipedia (CC BY-SA). Generations/history background only — never use it for torque, oil or wiring.') +
  '<div class="row">' + field('s2WikiQ', 'Model (e.g. Volkswagen Golf)', 'Volkswagen Golf', 'autocomplete="off"') + '</div>' +
  '<button type="button" class="primary" id="s2WikiBtn">Look up model</button>' + out('s2WikiOut') +
  '<button type="button" class="primary" id="s2EuroBtn">🇪🇺 NL car fleet by fuel (Eurostat)</button>' + out('s2EuroOut') + '</div>' +

  /* Official link-only portals */
  '<div class="card"><h3>🏛️ Official portals — روابط رسمية (link only, with reason)</h3>' +
  '<ul>' +
  '<li>🇬🇧 UK: <a href="https://www.gov.uk/get-vehicle-information-from-dvla" target="_blank" rel="noopener">DVLA vehicle information</a> · ' +
  '<a href="https://www.gov.uk/check-vehicle-tax" target="_blank" rel="noopener">Check vehicle tax / MOT status</a> · ' +
  '<a href="https://www.gov.uk/vehicle-recalls-and-faults" target="_blank" rel="noopener">Vehicle recalls &amp; faults</a> · ' +
  '<a href="https://www.gov.uk/guidance/access-the-latest-fuel-prices-and-forecourt-data-via-api-or-email" target="_blank" rel="noopener">Fuel Finder fuel prices</a> ' +
  '<span class="muted">(APIs need OAuth/key — never embed keys in a static site)</span></li>' +
  '<li>🇪🇸 Spain: <a href="https://geoportalgasolineras.es/" target="_blank" rel="noopener">MITECO Geoportal Gasolineras (fuel prices)</a> · ' +
  '<a href="https://sede.dgt.gob.es/es/vehiculos/" target="_blank" rel="noopener">DGT vehicles</a> ' +
  '<span class="muted">(MITECO REST API returned empty replies in our 2026-12-20 tests, so no live fetch is claimed)</span></li>' +
  '<li>🇫🇷 France: <a href="https://histovec.interieur.gouv.fr/" target="_blank" rel="noopener">Histovec vehicle history</a> · ' +
  '<a href="https://www.prix-carburants.gouv.fr/" target="_blank" rel="noopener">prix-carburants.gouv.fr</a></li>' +
  '<li>🇩🇪 Germany: <a href="https://www.kba.de/DE/Themen/Marktueberwachung/Rueckrufe/rueckrufe_node.html" target="_blank" rel="noopener">KBA recall database</a> ' +
  '<span class="muted">(fuel via Tankerkönig needs a free personal key)</span></li>' +
  '<li>⚡ EV charging map: <a href="https://openchargemap.org/site" target="_blank" rel="noopener">Open Charge Map</a> ' +
  '<span class="muted">(API returned 403 without a key — browsing is free)</span></li>' +
  '<li>⛽ EPA fuel economy (US): <a href="https://www.fueleconomy.gov/" target="_blank" rel="noopener">fueleconomy.gov</a> ' +
  '<span class="muted">(503 maintenance on 2026-12-20 retry — the Fuel EPA tab already covers it when it is up)</span></li>' +
  '</ul></div>' +

  /* Registry */
  '<div class="card"><h3>🧾 Source registry — شنو خدام وشنو لا</h3>' +
  '<table><tr><th>Source</th><th>Status</th><th>Note</th></tr>' +
  SOURCES.map(function (s) {
    var badge = s.status === 'live' ? '<span class="badge good">live</span>' :
      s.status === 'key' ? '<span class="badge warnb">key needed</span>' :
      s.status === 'down' ? '<span class="badge bad">down in test</span>' :
      '<span class="badge">link only</span>';
    return '<tr><td>' + esc(s.name) + '</td><td>' + badge + '</td><td class="muted">' + esc(s.note) + '</td></tr>';
  }).join('') + '</table>' +
  sourceLine('Tested 2026-12-20 with an Origin header. “Live” can still go down later — every button reports the error instead of inventing data.') +
  '</div>';

  el.innerHTML = html;
  if (!el.querySelector) return;

  /* city preset chips */
  Array.prototype.forEach.call(el.querySelectorAll('[data-s2city]'), function (b) {
    b.addEventListener('click', function () {
      var p = String(b.getAttribute('data-s2city')).split(',');
      var la = el.querySelector('#s2Lat'), lo = el.querySelector('#s2Lon');
      if (la) la.value = p[0]; if (lo) lo.value = p[1];
    });
  });

  on(el, 's2RdwBtn', function () {
    var make = val(el, 's2RdwMake').trim(), type = val(el, 's2RdwType').trim();
    if (!make) { setHtml(el, 's2RdwOut', '<div class="card warn">Fill Make first, e.g. Volkswagen.</div>'); return; }
    loading(el, 's2RdwOut', 'Searching RDW recall campaigns…');
    fetchJson(rdwRecallSearchUrl(make, type)).then(function (rows) {
      var codes = dedupeBy(rows || [], function (r) { return r.referentiecode_rdw; }).slice(0, 5);
      if (!codes.length) {
        setHtml(el, 's2RdwOut', '<div class="card">No RDW campaign found for that make/type spelling. Try the exact RDW merk/type (e.g. VOLKSWAGEN / GOLF).</div>');
        return null;
      }
      return Promise.all(codes.map(function (r) {
        return fetchJson(rdwRecallDetailUrl(r.referentiecode_rdw))
          .then(function (d) { return { ref: r, detail: (d && d[0]) || {} }; })
          .catch(function () { return { ref: r, detail: {} }; });
      })).then(function (items) {
        setHtml(el, 's2RdwOut',
          '<p class="muted">Source: RDW Open Data · ' + (rows || []).length + ' merk/type match(es), showing first ' +
          items.length + ' campaign(s). Confirm by plate/VIN with a dealer.</p>' +
          items.map(function (it) {
            var d = it.detail;
            return '<div class="card"><h3>🚨 ' + esc(it.ref.merk) + ' ' + esc(it.ref.type) +
              ' · ' + esc(it.ref.referentiecode_rdw) + '</h3>' + table([
                ['Defect (RDW, NL)', esc(d.omschrijving_defect || '—')],
                ['Category', esc(d.categorie_defect || '—')],
                ['Repair (RDW, NL)', esc(d.beschrijving_van_het_herstel || '—')],
                ['Producer ref', esc(d.referentiecode_producent || '—')],
                ['Announced', esc(d.datum_aankondiging_producent || '—')],
                ['Vehicles (NL)', esc(d.nationaal_opgegeven_aantal_voertuigen_terugroepactie || '—')]
              ]) + '</div>';
          }).join(''));
      });
    }).catch(function (e) { fail(el, 's2RdwOut', e); });
  });

  on(el, 's2RdwPlateBtn', function () {
    var plate = normalizePlate(val(el, 's2RdwPlate'));
    if (plate.length < 4) { setHtml(el, 's2RdwPlateOut', '<div class="card warn">Enter a Dutch plate, e.g. ZL-058-R.</div>'); return; }
    loading(el, 's2RdwPlateOut', 'Checking RDW plate recall status…');
    fetchJson(rdwPlateStatusUrl(plate)).then(function (rows) {
      if (!rows || !rows.length) {
        setHtml(el, 's2RdwPlateOut', '<div class="card">✅ RDW t49b-isb7: no recall-status rows for plate ' +
          esc(plate) + '. That is not a guarantee — also check the RDW plate tab / dealer by VIN.</div>');
        return;
      }
      setHtml(el, 's2RdwPlateOut', '<p class="muted">Source: RDW Open Data t49b-isb7 · plate ' + esc(plate) + '</p>' +
        rows.map(function (r) {
          return '<div class="card"><span class="badge ' + (r.code_status === 'P' ? 'good' : 'warnb') + '">' +
            esc(r.code_status || '?') + '</span> ' + esc(r.referentiecode_rdw) + ' — ' + esc(r.status || '') + '</div>';
        }).join(''));
    }).catch(function (e) { fail(el, 's2RdwPlateOut', e); });
  });

  on(el, 's2FrBtn', function () {
    var lat = num(val(el, 's2Lat')), lon = num(val(el, 's2Lon')), fuel = val(el, 's2FrFuel');
    if (!isFinite(lat) || !isFinite(lon)) { setHtml(el, 's2FrOut', '<div class="card warn">Enter latitude/longitude or tap a city.</div>'); return; }
    loading(el, 's2FrOut', 'Loading France fuel prices (DGCCRF)…');
    fetchJson(franceFuelUrl(lat, lon, fuel, 15)).then(function (d) {
      var rows = (d && d.results) || [];
      if (!rows.length) { setHtml(el, 's2FrOut', '<div class="card">No station with that fuel within 15 km in the DGCCRF data.</div>'); return; }
      setHtml(el, 's2FrOut', '<p class="muted">Source: DGCCRF via data.economie.gouv.fr · ' + esc(d.total_count) +
        ' station(s) in radius, cheapest ' + esc(fuel) + ' first.</p>' + rows.map(function (r) {
          var km = r.geom ? haversineKm(lat, lon, r.geom.lat, r.geom.lon) : NaN;
          return '<div class="card"><span class="big">' + fmtPrice(r[fuel + '_prix']) + '</span> ' +
            esc(r.ville || '') + ' ' + esc(r.cp || '') + '<br><span class="muted">' + esc(r.adresse || '') +
            (isFinite(km) ? ' · ≈' + km.toFixed(1) + ' km' : '') +
            ' · updated ' + esc(r[fuel + '_maj'] || '—') + '</span><br>' +
            FR_FUELS.filter(function (f) { return r[f + '_prix'] != null; })
              .map(function (f) { return '<span class="badge">' + f + ' ' + fmtPrice(r[f + '_prix']) + '</span>'; }).join('') +
            '</div>';
        }).join(''));
    }).catch(function (e) { fail(el, 's2FrOut', e); });
  });

  on(el, 's2AtBtn', function () {
    var lat = num(val(el, 's2Lat')), lon = num(val(el, 's2Lon'));
    if (!isFinite(lat) || !isFinite(lon)) { setHtml(el, 's2AtOut', '<div class="card warn">Enter latitude/longitude (Wien preset = Austria).</div>'); return; }
    loading(el, 's2AtOut', 'Loading Austria fuel prices (E-Control)…');
    fetchJson(austriaFuelUrl(lat, lon, 'DIE')).then(function (rows) {
      if (!rows || !rows.length) { setHtml(el, 's2AtOut', '<div class="card">No Austrian station returned near that point (E-Control covers Austria only).</div>'); return; }
      setHtml(el, 's2AtOut', '<p class="muted">Source: E-Control (Austria, official) · diesel.</p>' + rows.slice(0, 10).map(function (r) {
        var p = (r.prices && r.prices[0]) || {};
        var loc = r.location || {};
        return '<div class="card"><span class="big">' + fmtPrice(p.amount) + '</span> ' + esc(r.name || '') +
          '<br><span class="muted">' + esc(loc.address || '') + ', ' + esc(loc.postalCode || '') + ' ' + esc(loc.city || '') +
          (isFinite(num(r.distance)) ? ' · ' + num(r.distance).toFixed(1) + ' km' : '') +
          (r.open ? ' · open now' : '') + '</span></div>';
      }).join(''));
    }).catch(function (e) { fail(el, 's2AtOut', e); });
  });

  on(el, 's2CbsBtn', function () {
    loading(el, 's2CbsOut', 'Loading CBS NL average pump prices…');
    fetchJson(cbsFuelUrl()).then(function (d) {
      var r = parseCbsLatest(d);
      if (!r) { setHtml(el, 's2CbsOut', '<div class="card">CBS returned no recent rows.</div>'); return; }
      setHtml(el, 's2CbsOut', '<div class="card"><h3>🇳🇱 NL average pump price · ' + esc(r.date) + '</h3>' + table([
        ['Euro 95', fmtPrice(r.euro95) + ' /L'], ['Diesel', fmtPrice(r.diesel) + ' /L'], ['LPG', fmtPrice(r.lpg) + ' /L']
      ]) + '<p class="muted">Source: CBS StatLine 80416NED — national daily average, individual stations differ.</p></div>');
    }).catch(function (e) { fail(el, 's2CbsOut', e); });
  });

  on(el, 's2AdemeBtn', function () {
    var q = val(el, 's2AdemeQ').trim();
    if (!q) { setHtml(el, 's2AdemeOut', '<div class="card warn">Type a model, e.g. Clio.</div>'); return; }
    loading(el, 's2AdemeOut', 'Searching ADEME Car Labelling…');
    fetchJson(ademeUrl(q)).then(function (d) {
      var rows = (d && d.results) || [];
      if (!rows.length) {
        setHtml(el, 's2AdemeOut', '<div class="card">No ADEME match — this dataset only covers new cars currently sold in France. Try the exact French commercial model name.</div>');
        return;
      }
      setHtml(el, 's2AdemeOut', '<p class="muted">Source: ADEME Car Labelling (Licence Ouverte) · ' + esc(d.total) +
        ' version(s), showing ' + rows.length + '. WLTP figures, FR market.</p>' + rows.map(function (r) {
          var kw = num(r['Puissance_maximale']);
          return '<div class="card"><h3>' + esc(r.Marque || '') + ' ' + esc(r['Description_Commerciale'] || r['Modèle'] || '') + '</h3>' + table([
            ['Energy / body', esc(r.Energie || '—') + ' · ' + esc(r.Carrosserie || '—')],
            ['Engine', (r['Cylindrée'] ? esc(r['Cylindrée']) + ' cm³' : '—') +
              (isFinite(kw) ? ' · ' + kw + ' kW (' + Math.round(kw * 1.3596) + ' ch)' : '')],
            ['Gearbox', esc(r.Type_de_boite || '—') + (r.Nombre_rapports ? ' · ' + esc(r.Nombre_rapports) + ' gears' : '')],
            ['Weight (empty)', r['Poids_à_vide'] ? esc(r['Poids_à_vide']) + ' kg' : '—'],
            ['WLTP mixed consumption', r.Conso_vitesse_mixte_Min != null ?
              esc(r.Conso_vitesse_mixte_Min) + '–' + esc(r.Conso_vitesse_mixte_Max) + ' L/100km' : '—'],
            ['WLTP CO2 mixed', r.CO2_vitesse_mixte_Min != null ?
              esc(r.CO2_vitesse_mixte_Min) + '–' + esc(r.CO2_vitesse_mixte_Max) + ' g/km' : '—'],
            ['Electric', r.Conso_elec_Min != null ?
              esc(r.Conso_elec_Min) + ' kWh/100km · range up to ' + esc(r.Autonomie_elec_Max || '—') + ' km' : '—']
          ]) + '</div>';
        }).join(''));
    }).catch(function (e) { fail(el, 's2AdemeOut', e); });
  });

  on(el, 's2InvBtn', function () {
    loading(el, 's2InvOut', 'Loading latest NHTSA investigations…');
    fetchJson(nhtsaInvestigationsUrl(5)).then(function (d) {
      var rows = (d && d.results) || [];
      var total = d && d.meta && d.meta.pagination && d.meta.pagination.total;
      setHtml(el, 's2InvOut', '<p class="muted">Source: NHTSA investigations (US) · ' + esc(total || rows.length) +
        ' total, latest first, <strong>not filtered by vehicle</strong> (API does not support it).</p>' +
        rows.map(function (r) {
          var desc = stripHtml(r.description || '');
          return '<div class="card"><span class="badge warnb">' + esc(r.investigationType || '?') + '</span>' +
            '<span class="badge">' + (r.status === 'O' ? 'open' : esc(r.status || '?')) + '</span> ' +
            esc(String(r.openDate || '').slice(0, 10)) + ' · ID ' + esc(r.artemisId || r.id || '') +
            '<p>' + esc(desc.slice(0, 320)) + (desc.length > 320 ? '…' : '') + '</p></div>';
        }).join(''));
    }).catch(function (e) { fail(el, 's2InvOut', e); });
  });

  on(el, 's2ProdBtn', function () {
    var make = val(el, 's2ProdMake').trim(), year = val(el, 's2ProdYear').trim();
    if (!make || !year) { setHtml(el, 's2ProdOut', '<div class="card warn">Fill Make and Year.</div>'); return; }
    loading(el, 's2ProdOut', 'Asking NHTSA for exact model spellings…');
    fetchJson(nhtsaModelsUrl(make, year, 'r')).then(function (d) {
      var rows = (d && d.results) || [];
      if (!rows.length) { setHtml(el, 's2ProdOut', '<div class="card">NHTSA lists no recall models for that make/year — check spelling/year.</div>'); return; }
      setHtml(el, 's2ProdOut', '<p class="muted">Source: NHTSA products API — use these exact spellings in the Vehicle tab recall search.</p><div class="chips">' +
        rows.map(function (r) { return '<span class="badge">' + esc(r.model) + '</span>'; }).join('') + '</div>');
    }).catch(function (e) { fail(el, 's2ProdOut', e); });
  });

  on(el, 's2PlaceBtn', function () {
    var kind = val(el, 's2PlaceKind'), city = val(el, 's2PlaceCity').trim();
    if (!city) { setHtml(el, 's2PlaceOut', '<div class="card warn">Type a city.</div>'); return; }
    loading(el, 's2PlaceOut', 'Searching OpenStreetMap…');
    fetchJson(nominatimUrl(kind, city)).then(function (rows) {
      if (!rows || !rows.length) { setHtml(el, 's2PlaceOut', '<div class="card">Nothing found in OpenStreetMap for that search — try a bigger nearby city.</div>'); return; }
      setHtml(el, 's2PlaceOut', '<p class="muted">© OpenStreetMap contributors (ODbL) via Nominatim. Crowdsourced — verify before driving.</p>' +
        rows.map(function (r) {
          var map = 'https://www.openstreetmap.org/?mlat=' + encodeURIComponent(r.lat) +
            '&mlon=' + encodeURIComponent(r.lon) + '#map=16/' + encodeURIComponent(r.lat) + '/' + encodeURIComponent(r.lon);
          return '<div class="card"><h3>' + esc(r.name || r.display_name || 'Place') + '</h3>' +
            '<span class="badge">' + esc(r.category || '') + '/' + esc(r.type || '') + '</span>' +
            '<p class="muted">' + esc(r.display_name || '') + '</p>' +
            '<a href="' + esc(map) + '" target="_blank" rel="noopener">OpenStreetMap ↗</a></div>';
        }).join(''));
    }).catch(function (e) { fail(el, 's2PlaceOut', e); });
  });

  on(el, 's2WikiBtn', function () {
    var q = val(el, 's2WikiQ').trim();
    if (!q) { setHtml(el, 's2WikiOut', '<div class="card warn">Type a model name.</div>'); return; }
    loading(el, 's2WikiOut', 'Looking up Wikipedia…');
    fetchJson(wikiSearchUrl(q)).then(function (d) {
      var titles = (d && d[1]) || [];
      if (!titles.length) { setHtml(el, 's2WikiOut', '<div class="card">No Wikipedia article found for that name.</div>'); return null; }
      return fetchJson(wikiSummaryUrl(titles[0])).then(function (s) {
        var url = s && s.content_urls && s.content_urls.desktop && s.content_urls.desktop.page;
        if (url && !/^https:\/\//.test(url)) url = null;
        setHtml(el, 's2WikiOut', '<div class="card"><h3>' + esc(s.title || titles[0]) + '</h3>' +
          (s.description ? '<p class="muted">' + esc(s.description) + '</p>' : '') +
          '<p>' + esc(s.extract || '') + '</p>' +
          '<p class="muted">Source: Wikipedia (CC BY-SA) — background only, not workshop data.' +
          (url ? ' <a href="' + esc(url) + '" target="_blank" rel="noopener">Full article ↗</a>' : '') + '</p>' +
          (titles.length > 1 ? '<p class="muted">Also: ' + titles.slice(1).map(esc).join(' · ') + '</p>' : '') +
          '</div>');
      });
    }).catch(function (e) { fail(el, 's2WikiOut', e); });
  });

  on(el, 's2EuroBtn', function () {
    loading(el, 's2EuroOut', 'Loading Eurostat fleet data…');
    fetchJson(eurostatUrl('NL', '2024')).then(function (d) {
      var s = summarizeEurostat(d);
      if (!s || !s.rows.length) { setHtml(el, 's2EuroOut', '<div class="card">Eurostat returned no rows for NL 2024.</div>'); return; }
      setHtml(el, 's2EuroOut', '<div class="card"><h3>🇳🇱 ' + esc(s.label) + ' — NL 2024</h3>' +
        table(s.rows.map(function (r) { return [esc(r.label), Number(r.value).toLocaleString('en-GB')]; })) +
        '<p class="muted">Source: Eurostat road_eqs_carmot (engine=TOTAL) · updated ' + esc(String(s.updated).slice(0, 10)) +
        '. Statistics only — this breakdown lists total/petrol/diesel.</p></div>');
    }).catch(function (e) { fail(el, 's2EuroOut', e); });
  });
}

var api = {
  renderSources2: renderSources2,
  SOURCES: SOURCES,
  esc: esc, stripHtml: stripHtml, normalizePlate: normalizePlate,
  haversineKm: haversineKm, fmtPrice: fmtPrice, dedupeBy: dedupeBy,
  rdwRecallSearchUrl: rdwRecallSearchUrl, rdwRecallDetailUrl: rdwRecallDetailUrl,
  rdwPlateStatusUrl: rdwPlateStatusUrl, franceFuelUrl: franceFuelUrl,
  austriaFuelUrl: austriaFuelUrl, cbsFuelUrl: cbsFuelUrl, parseCbsLatest: parseCbsLatest,
  ademeUrl: ademeUrl, nhtsaInvestigationsUrl: nhtsaInvestigationsUrl,
  nhtsaModelsUrl: nhtsaModelsUrl, nominatimUrl: nominatimUrl,
  wikiSearchUrl: wikiSearchUrl, wikiSummaryUrl: wikiSummaryUrl,
  eurostatUrl: eurostatUrl, summarizeEurostat: summarizeEurostat
};
if (typeof window !== 'undefined') window.MecanoSources2 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
