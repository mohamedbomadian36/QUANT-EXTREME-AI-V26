'use strict';
/* MecanoData — Nearby workshop services (OpenStreetMap data).
   HONESTY / VERIFICATION (2026-12-20, curl with Origin header):
   - Overpass API: overpass-api.de, overpass.kumi.systems and
     overpass.nchc.org.tw all TIMED OUT from the build environment
     (no HTTP response within 40 s, small Rotterdam query). Because a
     live fetch could NOT be verified (HTTP 200 + usable CORS, no key),
     this module does NOT fetch Overpass. Instead it builds the exact
     Overpass query (pure, tested) and links out to Overpass Turbo
     (run it there), OpenStreetMap and Google Maps search/directions.
     If Overpass verifies later, parseOverpassElements() below already
     parses/sorts its JSON — only the fetch button would need adding.
   - Wikidata wbsearchentities: VERIFIED live — HTTP 200,
     Access-Control-Allow-Origin: * with origin=* , no key. That one
     gets a live button (car-model lookup, background info only).
   No scraping, no invented places: OSM is crowdsourced, may be
   incomplete/outdated. Location is NEVER auto-detected: geolocation
   runs only when the user taps the button, or they type/preset coords.
   Pure helpers exported for Node tests; DOM only in renderNearby. */
(function () {

var esc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
};
function num(v) { var n = Number(v); return isFinite(n) ? n : NaN; }

/* ---------- categories: fixed whitelist, never user-built tags ---------- */
var CATEGORIES = [
  { id: 'car_repair', label: 'Car repair / garage — ورشة', key: 'shop', value: 'car_repair', gq: 'car repair' },
  { id: 'fuel', label: 'Fuel station — محطة وقود', key: 'amenity', value: 'fuel', gq: 'fuel station' },
  { id: 'charging', label: 'EV charging — شحن كهربائي', key: 'amenity', value: 'charging_station', gq: 'EV charging station' },
  { id: 'tyres', label: 'Tyres — عجلات', key: 'shop', value: 'tyres', gq: 'tyre shop' },
  { id: 'car_parts', label: 'Car parts — قطع غيار', key: 'shop', value: 'car_parts', gq: 'car parts shop' }
];
function categoryById(id) {
  for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i];
  return null;
}
var PRESETS = [
  { name: 'Rotterdam', lat: 51.9244, lon: 4.4777 },
  { name: 'Amsterdam', lat: 52.3676, lon: 4.9041 },
  { name: 'Mataró', lat: 41.5381, lon: 2.4445 },
  { name: 'Barcelona', lat: 41.3874, lon: 2.1686 }
];
var RADII_M = [1000, 2000, 5000, 10000, 20000];

/* ---------- validation / geo helpers ---------- */
function validateCoords(lat, lon) {
  if (lat === '' || lon === '' || lat == null || lon == null) {
    return { ok: false, error: 'Latitude/longitude must be numbers.' };
  }
  var a = num(lat), b = num(lon);
  if (!isFinite(a) || !isFinite(b)) return { ok: false, error: 'Latitude/longitude must be numbers.' };
  if (a < -90 || a > 90) return { ok: false, error: 'Latitude must be between -90 and 90.' };
  if (b < -180 || b > 180) return { ok: false, error: 'Longitude must be between -180 and 180.' };
  if (a === 0 && b === 0) return { ok: false, error: '0,0 is in the ocean — enter a real place or tap a preset.' };
  return { ok: true, lat: a, lon: b };
}
function clampRadiusM(radiusM) {
  var r = num(radiusM);
  if (!isFinite(r) || r <= 0) r = 5000;
  return Math.round(Math.min(20000, Math.max(250, r)));
}
function haversineKm(lat1, lon1, lat2, lon2) {
  var a = num(lat1), b = num(lon1), c = num(lat2), d = num(lon2);
  if (![a, b, c, d].every(isFinite)) return NaN;
  var R = 6371, rad = Math.PI / 180;
  var h = Math.pow(Math.sin((c - a) * rad / 2), 2) +
    Math.cos(a * rad) * Math.cos(c * rad) * Math.pow(Math.sin((d - b) * rad / 2), 2);
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
function formatDistance(km) {
  var d = num(km);
  if (!isFinite(d)) return '—';
  return d < 1 ? Math.round(d * 1000) + ' m' : d.toFixed(1) + ' km';
}

/* ---------- Overpass query builder (whitelist + validated numbers only,
   so no QL injection is possible from user input) ---------- */
function buildOverpassQuery(lat, lon, radiusM, categoryIds) {
  var v = validateCoords(lat, lon);
  if (!v.ok) return null;
  var r = clampRadiusM(radiusM);
  var cats = (categoryIds && categoryIds.length ? categoryIds : CATEGORIES.map(function (c) { return c.id; }))
    .map(categoryById).filter(Boolean);
  if (!cats.length) return null;
  var lines = cats.map(function (c) {
    var f = '["' + c.key + '"="' + c.value + '"](around:' + r + ',' +
      v.lat.toFixed(6) + ',' + v.lon.toFixed(6) + ');';
    return '  node' + f + '\n  way' + f;
  });
  return '[out:json][timeout:25];\n(\n' + lines.join('\n') + '\n);\nout center tags;';
}
function overpassTurboUrl(query) {
  return 'https://overpass-turbo.eu/?Q=' + encodeURIComponent(String(query || '')) + '&R';
}
function osmMapUrl(lat, lon) {
  var v = validateCoords(lat, lon);
  if (!v.ok) return 'https://www.openstreetmap.org/';
  return 'https://www.openstreetmap.org/?mlat=' + v.lat + '&mlon=' + v.lon +
    '#map=14/' + v.lat + '/' + v.lon;
}
function googleSearchUrl(categoryId, lat, lon) {
  var c = categoryById(categoryId), v = validateCoords(lat, lon);
  if (!c || !v.ok) return 'https://www.google.com/maps';
  return 'https://www.google.com/maps/search/' + encodeURIComponent(c.gq) +
    '/@' + v.lat + ',' + v.lon + ',14z';
}
function googleDirectionsUrl(lat, lon) {
  var v = validateCoords(lat, lon);
  if (!v.ok) return 'https://www.google.com/maps';
  return 'https://www.google.com/maps/dir/?api=1&destination=' + v.lat + ',' + v.lon;
}
function osmElementUrl(type, id) {
  if (['node', 'way', 'relation'].indexOf(type) < 0 || !/^\d+$/.test(String(id))) {
    return 'https://www.openstreetmap.org/';
  }
  return 'https://www.openstreetmap.org/' + type + '/' + id;
}

/* ---------- Overpass element parser/sorter (for the day live fetch is
   verified; also documents exactly what fields we would show) ---------- */
function tagAddress(t) {
  var parts = [
    [t['addr:street'], t['addr:housenumber']].filter(Boolean).join(' '),
    t['addr:postcode'], t['addr:city']
  ].filter(Boolean);
  return parts.join(', ');
}
function parseOverpassElements(json, originLat, originLon) {
  var els = (json && Array.isArray(json.elements)) ? json.elements : [];
  var out = els.map(function (e) {
    var t = (e && e.tags) || {};
    var lat = num(e && e.lat), lon = num(e && e.lon);
    if (!isFinite(lat) && e && e.center) { lat = num(e.center.lat); lon = num(e.center.lon); }
    var cat = null;
    CATEGORIES.forEach(function (c) { if (t[c.key] === c.value) cat = c.id; });
    return {
      type: e && e.type, id: e && e.id, category: cat,
      name: t.name || t.brand || t.operator || '(unnamed in OpenStreetMap)',
      address: tagAddress(t),
      openingHours: t.opening_hours || '',
      phone: t.phone || t['contact:phone'] || '',
      website: /^https?:\/\//i.test(t.website || t['contact:website'] || '')
        ? (t.website || t['contact:website']) : '',
      lat: lat, lon: lon,
      distanceKm: haversineKm(originLat, originLon, lat, lon)
    };
  }).filter(function (x) { return isFinite(x.lat) && isFinite(x.lon); });
  out.sort(function (a, b) {
    var da = isFinite(a.distanceKm) ? a.distanceKm : 1e9;
    var db = isFinite(b.distanceKm) ? b.distanceKm : 1e9;
    return da - db;
  });
  return out;
}

/* ---------- Wikidata (VERIFIED live 2026-12-20: 200 + CORS *) ---------- */
function wikidataSearchUrl(query) {
  return 'https://www.wikidata.org/w/api.php?action=wbsearchentities&language=en&type=item&limit=5&format=json&origin=*&search=' +
    encodeURIComponent(String(query || ''));
}
function parseWikidata(json) {
  var rows = (json && Array.isArray(json.search)) ? json.search : [];
  return rows.filter(function (r) { return r && /^Q\d+$/.test(r.id || ''); }).map(function (r) {
    return {
      id: r.id, label: r.label || r.id, description: r.description || '',
      url: 'https://www.wikidata.org/wiki/' + r.id
    };
  });
}

/* ---------------- rendering ---------------- */
function sourceLine(text) { return '<p class="source">' + text + '</p>'; }
function out(id) { return '<div id="' + id + '" class="out" aria-live="polite"></div>'; }
function field(id, label, value, attrs) {
  return '<label for="' + id + '">' + label + '<input id="' + id + '" value="' + esc(value) + '" ' +
    (attrs || '') + '></label>';
}
function val(el, id) { var n = el.querySelector('#' + id); return n ? n.value : ''; }
function setHtml(el, id, html) { var n = el.querySelector('#' + id); if (n) n.innerHTML = html; }
function on(el, id, fn) { var n = el.querySelector('#' + id); if (n) n.addEventListener('click', fn); }

function renderNearby(el) {
  if (!el) return;
  var rot = PRESETS[0];
  el.innerHTML =
  '<h2>📍 Nearby services — خدمات قريبة (garage · fuel · charging · tyres · parts)</h2>' +
  sourceLine('Data: <strong>OpenStreetMap</strong> contributors (ODbL), crowdsourced — ' +
    '<strong>may be incomplete or outdated</strong>; a listing is not a recommendation. ' +
    'Always check opening hours / phone before driving.') +
  '<div class="card warn"><strong>Why links, not live results here?</strong> ' +
    'On 2026-12-20 the Overpass API (overpass-api.de, overpass.kumi.systems, overpass.nchc.org.tw) ' +
    'timed out in our live test, so no live fetch is claimed. The buttons below open the same ' +
    'OpenStreetMap search in Overpass Turbo / OpenStreetMap, plus Google Maps — no data is invented.</div>' +

  '<div class="card"><h3>1) Where? — فين؟ (never auto-located)</h3>' +
  '<div class="chips">' + PRESETS.map(function (p) {
    return '<button type="button" data-nbpreset="' + p.lat + ',' + p.lon + '">' + esc(p.name) + '</button>';
  }).join('') + '</div>' +
  '<div class="row">' +
  field('nbLat', 'Latitude', rot.lat, 'inputmode="decimal"') +
  field('nbLon', 'Longitude', rot.lon, 'inputmode="decimal"') +
  '<label for="nbRadius">Radius<select id="nbRadius">' +
  RADII_M.map(function (r) {
    return '<option value="' + r + '"' + (r === 5000 ? ' selected' : '') + '>' +
      (r / 1000) + ' km</option>';
  }).join('') + '</select></label></div>' +
  '<button type="button" class="primary" id="nbGeoBtn">📡 Use my location (only when you tap)</button>' +
  out('nbGeoOut') +
  '<p class="muted">Your location stays in this page — it is only put into the map links you open. ' +
  'Example presets above are labelled examples, not your position.</p></div>' +

  '<div class="card"><h3>2) What? — شنو كتقلب عليه؟</h3>' +
  '<div class="row"><label for="nbCat">Service<select id="nbCat">' +
  '<option value="all">All services</option>' +
  CATEGORIES.map(function (c) {
    return '<option value="' + c.id + '">' + esc(c.label) + ' (' + c.key + '=' + c.value + ')</option>';
  }).join('') + '</select></label></div>' +
  '<button type="button" class="primary" id="nbLinksBtn">Show map links for this point</button>' +
  out('nbOut') + '</div>' +

  '<div class="card"><h3>📖 Car model lookup — Wikidata (live, verified)</h3>' +
  sourceLine('Source: Wikidata (CC0), verified live 2026-12-20 (HTTP 200, CORS *, no key). ' +
    'Background/identification only — not workshop specs, torque or oil data.') +
  '<div class="row">' + field('nbWikiQ', 'Model (e.g. Volkswagen Golf)', 'Volkswagen Golf', 'autocomplete="off"') + '</div>' +
  '<button type="button" class="primary" id="nbWikiBtn">Search Wikidata</button>' + out('nbWikiOut') + '</div>';

  if (!el.querySelector) return;

  Array.prototype.forEach.call(el.querySelectorAll('[data-nbpreset]'), function (b) {
    b.addEventListener('click', function () {
      var p = String(b.getAttribute('data-nbpreset')).split(',');
      var la = el.querySelector('#nbLat'), lo = el.querySelector('#nbLon');
      if (la) la.value = p[0]; if (lo) lo.value = p[1];
      setHtml(el, 'nbGeoOut', '<p class="muted">Preset set: ' + esc(p[0]) + ', ' + esc(p[1]) +
        ' — now tap “Show map links”.</p>');
    });
  });

  on(el, 'nbGeoBtn', function () {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setHtml(el, 'nbGeoOut', '<div class="card warn">Geolocation is not available in this browser — type coordinates or tap a preset.</div>');
      return;
    }
    setHtml(el, 'nbGeoOut', '<p class="muted">⏳ Asking the browser for your location…</p>');
    navigator.geolocation.getCurrentPosition(function (pos) {
      var la = el.querySelector('#nbLat'), lo = el.querySelector('#nbLon');
      if (la) la.value = pos.coords.latitude.toFixed(6);
      if (lo) lo.value = pos.coords.longitude.toFixed(6);
      setHtml(el, 'nbGeoOut', '<p class="muted">✅ Location filled in (±' +
        Math.round(pos.coords.accuracy || 0) + ' m). Now tap “Show map links”.</p>');
    }, function (err) {
      setHtml(el, 'nbGeoOut', '<div class="card warn">Location not given (' +
        esc(err && err.message ? err.message : 'denied') +
        '). No problem — type coordinates or tap a preset.</div>');
    }, { timeout: 10000, maximumAge: 60000 });
  });

  on(el, 'nbLinksBtn', function () {
    var v = validateCoords(val(el, 'nbLat'), val(el, 'nbLon'));
    if (!v.ok) {
      setHtml(el, 'nbOut', '<div class="card warn">' + esc(v.error) + '</div>');
      return;
    }
    var radius = clampRadiusM(val(el, 'nbRadius'));
    var sel = val(el, 'nbCat');
    var cats = sel === 'all' ? CATEGORIES : [categoryById(sel)].filter(Boolean);
    var query = buildOverpassQuery(v.lat, v.lon, radius, cats.map(function (c) { return c.id; }));
    setHtml(el, 'nbOut',
      '<p class="muted">Point ' + v.lat + ', ' + v.lon + ' · radius ' + (radius / 1000) +
      ' km · © OpenStreetMap contributors (ODbL) — data may be incomplete/outdated.</p>' +
      cats.map(function (c) {
        var q1 = buildOverpassQuery(v.lat, v.lon, radius, [c.id]);
        return '<div class="card"><h3>' + esc(c.label) + '</h3>' +
          '<span class="badge">' + esc(c.key + '=' + c.value) + '</span>' +
          '<p><a href="' + esc(overpassTurboUrl(q1)) + '" target="_blank" rel="noopener">OpenStreetMap results (Overpass Turbo) ↗</a> · ' +
          '<a href="' + esc(googleSearchUrl(c.id, v.lat, v.lon)) + '" target="_blank" rel="noopener">Google Maps search ↗</a></p>' +
          '<p class="muted">In Overpass Turbo press Run: it lists name, address, opening_hours, phone and website ' +
          'where OSM mappers recorded them — empty fields mean “not in OSM”, not “does not exist”.</p></div>';
      }).join('') +
      '<div class="card"><h3>🗺️ This point</h3><p>' +
      '<a href="' + esc(osmMapUrl(v.lat, v.lon)) + '" target="_blank" rel="noopener">Open in OpenStreetMap ↗</a> · ' +
      '<a href="' + esc(googleDirectionsUrl(v.lat, v.lon)) + '" target="_blank" rel="noopener">Google Maps directions to this point ↗</a> · ' +
      '<a href="' + esc(overpassTurboUrl(query)) + '" target="_blank" rel="noopener">All selected services in one Overpass query ↗</a></p>' +
      '<details><summary>Overpass query used (exact, nothing hidden)</summary><pre>' + esc(query) + '</pre></details></div>');
  });

  on(el, 'nbWikiBtn', function () {
    var q = val(el, 'nbWikiQ').trim();
    if (!q) { setHtml(el, 'nbWikiOut', '<div class="card warn">Type a model name.</div>'); return; }
    if (typeof fetch !== 'function') {
      setHtml(el, 'nbWikiOut', '<div class="card err">fetch not available in this browser.</div>');
      return;
    }
    setHtml(el, 'nbWikiOut', '<div class="card">⏳ Searching Wikidata…</div>');
    var ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 15000) : null;
    fetch(wikidataSearchUrl(q), { headers: { Accept: 'application/json' }, signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) {
        var rows = parseWikidata(d);
        if (!rows.length) {
          setHtml(el, 'nbWikiOut', '<div class="card">No Wikidata item found for that name — try the full model name.</div>');
          return;
        }
        setHtml(el, 'nbWikiOut', '<p class="muted">Source: Wikidata (CC0) — background only.</p>' +
          rows.map(function (r) {
            return '<div class="card"><h3>' + esc(r.label) + '</h3>' +
              (r.description ? '<p>' + esc(r.description) + '</p>' : '') +
              '<a href="' + esc(r.url) + '" target="_blank" rel="noopener">Wikidata ' + esc(r.id) + ' ↗</a></div>';
          }).join(''));
      })
      .then(function () { if (timer) clearTimeout(timer); }, function (e) { if (timer) clearTimeout(timer); throw e; })
      .catch(function (e) {
        setHtml(el, 'nbWikiOut', '<div class="card err">❌ ' + esc(e && e.name === 'AbortError' ? 'Timed out (15s) — check connection' : (e && e.message ? e.message : e)) +
          '<br><span class="muted">Wikidata unreachable right now. No data was invented — try again later.</span></div>');
      });
  });
}

var api = {
  renderNearby: renderNearby,
  CATEGORIES: CATEGORIES, PRESETS: PRESETS, RADII_M: RADII_M,
  esc: esc, categoryById: categoryById, validateCoords: validateCoords,
  clampRadiusM: clampRadiusM, haversineKm: haversineKm, formatDistance: formatDistance,
  buildOverpassQuery: buildOverpassQuery, overpassTurboUrl: overpassTurboUrl,
  osmMapUrl: osmMapUrl, googleSearchUrl: googleSearchUrl,
  googleDirectionsUrl: googleDirectionsUrl, osmElementUrl: osmElementUrl,
  parseOverpassElements: parseOverpassElements,
  wikidataSearchUrl: wikidataSearchUrl, parseWikidata: parseWikidata
};
if (typeof window !== 'undefined') window.MecanoNearby = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
