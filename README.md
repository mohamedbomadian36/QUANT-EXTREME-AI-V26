# MecanoData

Static mobile-first site (index.html + style.css + app.js). No build step, no API keys.
Serve the folder with any static host or open index.html (APIs are CORS-enabled).

## Live free APIs used (verified 2026-12-20)
- NHTSA vPIC — VIN decode (`DecodeVinValues`), CORS `*`
- NHTSA recalls — `api.nhtsa.gov/recalls/recallsByVehicle`, CORS echoes origin
- NHTSA complaints — `api.nhtsa.gov/complaints/complaintsByVehicle` (responses can be MBs; UI aggregates top components + first 10)
- AutoTools public API — DTC search/detail, torque specs, oil brands/specs, vehicle search/detail. CORS `*`, attribution required.

## Honest limits
- This is NOT HaynesPro/Autodata and contains no OEM repair procedures, wiring diagrams,
  labour times or TSBs — that data is licensed commercial data with no free public source.
- NHTSA data is US-market; European VINs/models may decode partially or return no recalls.
- AutoTools torque/oil values must be verified against the official workshop manual
  for the exact engine code before use.

## v2 (2026-12-20, local, NOT published)
Added: RDW Dutch plate lookup (APK/insurance/recall/specs), NHTSA safety ratings,
vehicle detail sections (engine/oil/maintenance intervals/parts-filters/tires/specs/performance
when on record), parts encyclopedia, common DTC chips, recent searches.
Sources tested live with CORS: RDW, NHTSA safety, AutoTools maintenance/parts/encyclopedia.
EPA fueleconomy.gov returned 503 and CarQuery closed connection in tests — not integrated.

## v3 (2026-12-20, local, NOT published)
Added: EU tab (25 popular EU model presets, EU Safety Gate + Euro NCAP official links,
EU VIN WMI guide), RDW extra datasets on plate lookup (fuel/CO2/power `8ys7-d773`,
axles `3huj-srit`, body `vezc-m2t6`, APK reports `sgfe-77wx`), Fuse/Wiring generic
guide (blade fuse colours, relay 85/86/87/30/87a, DIN 72552 terminals, fuse-size and
voltage-drop calculators, parasitic-drain test), generic Labour estimator (29 jobs,
difficulty/rate/parts/VAT/qty, copy quote — NOT OEM times), EPA FuelEconomy cascading
year/make/model/version with MPG→L/100km, Arabic/Darija UI toggle (RTL, persisted).
Fixed: vehicle search results not rendering (semicolon bug + "undefined" from saveRecent).
EPA endpoint documented free/no-key/CORS; if it errors the UI says so, nothing invented.
EU Safety Gate has no documented public API/CORS — official link only, no scraping.

## v4 (2026-12-20, local, NOT published)
Garage tab (garage.js): customer cars, job cards (status filter, print/PDF sheet,
make-estimate), estimate/invoice builder (dynamic part lines, labour, discount,
VAT, totals, print → Save as PDF, copy text, WhatsApp share, saved list),
parts search links (AUTODOC/Winparts/Mister-Auto/Oscaro via Google site-search,
eBay NL/bol/Amazon NL/Marktplaats direct search; fitment must be verified by
engine code/OE number), garage profile for printouts, JSON backup export/import/erase.
ALL garage data is localStorage only (key mecano_garage_v4) — never sent anywhere;
clearing browser data erases it, so export backups. Print sheet is the only thing
printed (print CSS). Tests: test-garage.mjs (16 checks: totals/discount/VAT,
sanitize, parts-link encoding, estimate text).

## v5-v10 workshop layer (local, not published)
- v5 Home + universal search (plate/VIN/DTC/vehicle intent) + active vehicle bar/persistence/prefill
- v6 Guided diagnostics: no-start, misfire, overheating, battery drain, DPF, ABS, AC, noise
- v7 Service intervals generic + APK/inspection checklist (saved, printable)
- v8 Measurements log + calculators (torque, pressure, tyre)
- v9 Generic repair guides: brakes, battery, alternator, starter, cooling, clutch, suspension, wheel bearing
- v10 Workshop dashboard: active vehicle, garage today counts, quick actions, source honesty
All generic guidance labelled not OEM/Autodata/HaynesPro. Live data: RDW, NHTSA, AutoTools, EPA.

## v11 All cars + diagrams + fuse box + electric/mechanic (local, NOT published)
- 🌍 All cars tab (catalog.js): merged live makes/models from RDW NL register
  (personenauto aggregation: ~10.87M cars, 1,457 makes, 84,464 model variants
  at test time), NHTSA vPIC car makes/models (US — Dacia/Skoda/SEAT absent),
  AutoTools makes/models/search (detailed records very few), CarsMultiverse
  recalls by make/model/year (CC BY 4.0, confirm by VIN), EPA fuel (US, may 503).
  Coverage counts fetched live; RDW counts = NL registrations, proxy for EU fleet.
  Catalog presence is NOT OEM workshop data.
- 🧩 Diagrams/Fuse tab (diagrams.js): 26 GENERIC SVG diagrams (wiring, hoses/tubes,
  parts exploded) with test points/checks/warnings + parts search links, and
  Opinautos-style fuse-box search (make/model/year/location) showing 3 generic
  fuse-box layout templates (example assignments only) + external source links
  (Opinautos, fuse-box.info, StartMyCar, owner manual search). Verify every
  slot/wire/pin on the fuse-box lid and official manual for the exact car.
- ⚡ Electric/EV + 📐 Mechanic data tabs (electric.js): HV safety, charging
  connectors/power/time/cost calculators, battery SoH generic, hybrid systems,
  live-source links (RDW/NHTSA/EPA/EU AFIR/Open Charge Map); mechanic generic
  reference (fluids/approvals, pressures, tyre load/speed, AC, compression,
  electrical tests) with calculators. All generic, not OEM.

## v11 (2026-12-20, local, NOT published)
Added: Sources 2 tab (RDW recall campaigns + per-plate recall status, FR DGCCRF + AT E-Control
fuel prices, NL CBS pump prices, FR ADEME car labelling WLTP, NHTSA investigations + model
spellings, OSM Nominatim places, Wikipedia model summary, Eurostat fleet — all verified live
200 + CORS; Open Charge Map/EPA/Spain MITECO/UK DVLA-MOT/NHTSA TSB are official-link only,
reasons shown in UI), PIDs Live tab (38 Mode 01 PIDs, 18 generic sensor tests, byte decoder,
unit/lambda/trim/battery calculators, GENERIC—NOT OEM), global search + favorites/recents +
share/copy/print/offline notice on Home (EN/Darija/NL keywords).

## v12 (2026-12-20, local, NOT published)
Added 3 tabs (25 total):
- 📴 DTC offline (dtc-offline.js): 398 generic SAE codes (P314/B11/C26/U47) with
  EN title, Darija gloss, category, generic first checks, severity; code-structure
  explainer; search by prefix/keyword/category. Works fully offline. GENERIC — NOT OEM;
  manufacturer codes differ.
- 💡 Bulbs/Battery fitment (fitment.js): 18 bulb types (xenon HV + LED-retrofit
  legality warnings), battery EN/UK examples, AGM/EFB/start-stop, BMS coding note,
  wiper attachments, filter measuring; calculators ET/PCD, battery drain, bulb
  amps/fuse hint, torque-wrench extension correction. GENERIC — NOT OEM.
- 📍 Nearby (nearby.js): garages/fuel/charging/tyres/parts around a point via
  OpenStreetMap Overpass Turbo + Google Maps links (geolocation only on tap,
  manual coords, presets). Overpass live fetch NOT enabled: 3 instances timed
  out in verification from this network, so link-only with reason shown;
  parser ready if it verifies later. Wikidata model search verified live
  (200, CORS *, CC0) with live button — identification only, not workshop data.
Tests: test-dtc-offline (3715), test-fitment (457), test-nearby (103).

## v13 (2026-12-20, PUBLISHED to quant-extreme.pages.dev) — polish + full audit
Audited all 25 tabs/buttons/forms/mobile (3 parallel audits + tests).
Fixed: duplicate id fitCount breaking bulb calculator (now fitBulbCount),
per-module try/catch boot + missing-el guards (pids/dtc-offline), offline
banner no longer covers nav, tab ARIA (role/aria-selected/aria-controls/
tabpanel) + active tab centred + scroll to nav, clickable cards keyboard
Enter/Space, lang aria-pressed, NAV_AR for 5 newest tabs, getJSON 15s
timeout, workshop localStorage shape guards + wrapped setItem, toast
role=status, garage line aria-label.
Mobile CSS: overflow-x clip, 44px button floor, 48px inputs, .row
auto-fit (dead cascade fixed), estimate line-row 2-row layout, safe-area
insets + viewport-fit=cover, scroll-margin for anchors, pre wrap,
reduced-motion, print hides nav/header/footer.
Tests: test-v13.mjs added.

## v14 (2026-12-20, local, NOT published) — APK data, branching diagnostics, polish
- sources3.js: RDW APK expiry + defect history per plate, defect-code dictionary search, RDW recognised companies, CBS fleet, ECB currency converter (Frankfurter), public holidays NL/ES/MA/FR/DE/BE, PDOK place search, Open-Meteo frost forecast — all verified live 200+CORS no key; MITECO/DVSA/Safety Gate/Open Charge Map remain link-only with reasons.
- diag14.js: 12 NEW branching diagnostic trees (clutch, gearbox, steering/vibration, brake pedal, turbo/smoke, coolant loss, oil consumption, hard start, charging, bearing-vs-tyre, suspension knock, water ingress), 196 nodes, safety stops, GENERIC ranges, job-card summary copy, EN/Darija search, offline.
- polish14.js: #tab= hash routing, fullscreen diagram zoom (pinch/drag/buttons), wide-table scroll wrappers, keyboard access for hidden file inputs. vehicleBar moved out of header so sticky works.
- 27 tabs. Publish list adds: diag14.js sources3.js polish14.js (required or new tabs/polish dead).

## v15 (2026-12-20, local, NOT published) — dossier, maintenance due, full backup + audit fixes
- dossier15.js (new 28th tab 🗂️ Dossier & due): maintenance-due tracker
  (mecano_due15_v1; 10 generic editable interval presets labelled
  "generic starting point — verify in official manual for engine code";
  overdue/due-soon ≤1000 km or ≤30 days/ok/unknown, never invented;
  mark-done, update-km, delete), vehicle dossier text (active vehicle +
  garage/measurement/verified-value counts + due list; copy/download;
  no customer phone numbers), full local backup export/import of all
  mecano_* keys (validated, mecano_-only, ≤5 MB, confirm before
  overwrite; warning it may contain customer names/phones/plates/VINs).
  No network calls; everything stays in the browser.
- Audit fixes across catalog/sources2/sources3/nearby/electric/workshop/
  garage: 15s fetch timeouts everywhere (was app.js only), escaped
  plate/engine/verified-OEM/API numbers into innerHTML, http(s)-only
  recall/Wikipedia URLs, index-based sources3 recognition ids,
  localStorage null-entry guards, stale catalog cache guard.
- Darija nav label + global-search entry for the new tab.
- 28 tabs. Publish list adds dossier15.js (required or new tab dead);
  full list: index.html app.js garage.js workshop.js catalog.js
  diagrams.js electric.js pids.js sources2.js ux2.js dtc-offline.js
  fitment.js nearby.js diag14.js sources3.js polish14.js dossier15.js
  style.css sw.js README.md.
- Known remaining: no offline shell/service worker (offline tabs still
  need a first page load); API shape errors show raw TypeError text in
  error cards; garage/workshop DOM init unguarded if ids are renamed.

## v16 (2026-12-20, local, NOT published) — offline PWA shell, proper
- sw.js (real shell, replaces the kill-switch in the mirror folder):
  precaches the app shell only (index/style/all 17 JS atomic CORE +
  manifest/icons OPTIONAL), cache `mecano-shell-v16` — bump on every
  published version. Navigations network-first with cached-index
  offline fallback; same-origin assets stale-while-revalidate;
  cross-origin APIs (RDW/NHTSA/AutoTools…) are NEVER intercepted or
  cached, so offline lookups fail honestly, never stale-as-live.
  Activate deletes every other cache (incl. old QUANT). Updates wait
  for the user's tap (SKIP_WAITING message), no forced reload;
  first-install claim does not reload the page.
- manifest.json: standalone, theme/background #0f141a, icons
  192/512 any + 512 maskable + apple-touch 180 (icons/), shortcuts
  DTC offline / Plate NL / Garage via #tab= hash routing.
- pwa16.js (new 29th tab 📱 App offline): registers sw.js, install
  button (beforeinstallprompt) / iOS Share→Add to Home Screen steps,
  update banner + Check for update, storage estimate + persistent-
  storage request, honest works-offline vs needs-internet lists.
  No network calls of its own.
- index.html: manifest/theme-color/apple meta wired; Darija nav label
  + global-search entry. test-v13/v14/v15 tab counts 28→29.
- Tests: test-pwa16.mjs (76: manifest/icons real PNG sizes, precache
  covers every script, mocked SW install/activate/fetch incl. API
  passthrough + offline navigation/asset + 504) + test-v16.mjs (23).
  All 19 suites pass.
- Publish list adds: pwa16.js sw.js manifest.json icons/icon-192.png
  icons/icon-512.png icons/icon-maskable-512.png
  icons/apple-touch-icon.png — NOTE icons are binary: the text
  push-files route cannot carry them (UTF-8 failure, as before);
  upload icons via GitHub web or another binary-capable route, or the
  manifest icons 404 (shell still installs core; install prompt may
  not appear). sw.js must be in the same publish or phones keep the
  kill-switch/no shell.
- Known remaining: real-phone install/offline test still needed after
  publish (HTTPS required; file:// preview cannot register a worker
  and the tab says so). API shape errors still show raw TypeError
  text in some error cards.

## v17 (2026-12-20, local, NOT published) — inspection + oscilloscope
- inspect17.js (new 30th tab 🔍 Inspection): generic APK/ITV-style
  pre-check, 55 checks in 10 groups (lights, brakes, tyres/wheels,
  steering/suspension, exhaust/emissions, fluids/leaks, body/glass,
  seatbelts/airbag, wipers/horn, underbody), EN + Darija gloss,
  danger/major/minor severity, OK/FAIL/N/A tap buttons, note on fail,
  auto-save localStorage `mecano_inspect17_v1`, verdict (danger fail =
  DO NOT DRIVE; major = fix before inspection; incomplete; minor;
  no fails — explicitly not a pass guarantee), copy/download .txt
  report. Generic pre-check, NOT official APK/ITV criteria, not OEM.
  No network, no phone data collected.
- wave17.js (new 31st tab 📈 Oscilloscope): 19 generic signals (crank
  inductive/Hall, cam, MAF, MAP, lambda narrow/wideband, TPS, APP,
  injector V/current, ignition primary/secondary, ABS passive/active,
  CAN-H/L, LIN, alternator ripple, starter current) with Darija gloss,
  generic-typical ranges labelled verify, generic scope starting
  points, test steps, common faults, safety (never probe airbag/SRS;
  HV warnings). Deterministic generic waveform sketches on canvas —
  shape only, not OEM waveforms. Search EN/Darija, copy summary.
  No network.
- Integration: 31 tabs, Darija nav labels, global-search entries,
  sw.js cache bumped `mecano-shell-v17` + both modules precached;
  test-v13/v14/v15/v16 tab counts 29→31, test-pwa16 cache name v17.
- Tests: test-inspect17.mjs (489) + test-wave17.mjs (511) +
  test-v17.mjs integration; all suites pass (see run log).
- Publish step (only when Mohamed approves): previous publish list
  + inspect17.js wave17.js (sw.js must be included for cache bump).
  Still unpublished from before: v14/v15/v16 files + binary icons
  (push-files cannot carry PNGs; GitHub web upload needed).

## v18 (2026-12-20, local, NOT published) — AC/climate + ADAS
- ac18.js (32nd tab ❄️ AC & climate): R134a/R1234yf/R744 generic
  data, 11 gauge-interpretation rows, superheat/subcooling
  calculators, 6 leak methods, 13-fault checklist, 10 components,
  Darija gloss, GENERIC—VERIFY, no charge weights (label/manual
  only), F-gas certified-persons note. No network.
- adas18.js (33rd tab 🎯 ADAS): 8 systems, 10 calibration triggers,
  static/dynamic/combined methods, 12 prerequisites checklist,
  8 fault themes, alignment basics + toe/thrust calculator,
  Darija glossary. Exact target distances/conditions OEM-only,
  never disable safety systems. No network.
- Integration: 33 tabs, Darija nav + global search, sw cache
  `mecano-shell-v18` + both modules precached; older tab-count
  tests 31→33.
- Tests: test-ac18 (298) + test-adas18 (452) + test-v18 (11);
  all suites pass.
- Publish step (only when Mohamed approves): previous list
  + ac18.js adas18.js (sw.js included). Still unpublished:
  v14–v18 files + binary icons (GitHub web upload needed).

## v19 (2026-12-20, local, NOT published) — keys/coding + tyres/TPMS
- keys19.js (34th tab 🔑 Keys & coding): 7 key types, immobilizer
  concept only, 14-fault checklist, key batteries CR2032/2025/2016/
  2450, coding/adaptation + relearn concepts, documents-to-verify
  checklist. Hard rule: programming only with verified ownership via
  official/dealer/licensed-locksmith channels, security codes only
  from manufacturer official route, NO bypass/cloning/PIN-extraction
  instructions, no code/document fields collected. Darija gloss,
  GENERIC—NOT OEM, no network, localStorage mecano_keys19_v1.
- tyres19.js (35th tab 🛞 Tyres & TPMS): size reading, load index
  82–110 kg table, speed symbols, DOT age decode, 1.6 mm NL/EU tread
  minimum + uneven-wear diagnosis, rotation patterns, placard-first
  pressure + temperature correction, TPMS direct/indirect + relearn
  concepts, seasons/3PMSF, runflat, spares. Real-math helpers:
  parseTyreSize, diameter/circumference/revs, compareSizes,
  dotAge, loadIndexKg, speedSymbolKmh, pressureTempCorrect,
  treadVerdict. Darija gloss, GENERIC—VERIFY, no network,
  localStorage mecano_tyres19_v1.
- Integration: 35 tabs, Darija nav + global search, sw cache
  `mecano-shell-v19` + both modules precached; older tab-count
  tests 33→35.
- Tests: test-keys19 (912) + test-tyres19 (697) + test-v19
  integration; all suites pass (see run log).
- Publish step (only when Mohamed approves): previous list
  + keys19.js tyres19.js (sw.js included). Still unpublished:
  v14–v19 files + binary icons (GitHub web upload needed).

## v21 (2026-12-20, local, NOT published) — gearbox/clutch + suspension/steering
- trans21.js (38th tab 🔩 Gearbox & clutch): manual/synchromesh,
  GL-4 vs GL-5 caution, clutch/DMF/hydraulics, automatic ATF,
  CVT, DCT dry/wet, driveline/CV joints, 12-fault checklist.
  Calculators: overall ratio, road speed/rpm, upshift rpm drop,
  clutch slip %, wheel torque (user-entered efficiency only).
  Darija gloss, GENERIC—NOT OEM, no network,
  localStorage mecano_trans21_v1.
- susp21.js (39th tab 🌀 Suspension & steering): dampers, springs,
  arms/bushes/ball joints, wheel bearings, rack/EPS, alignment
  concepts (toe/camber/caster/thrust), air suspension safety,
  10-fault checklist. Calculators: toe mm↔deg, deg↔deg-min,
  ride-height/bounce/tyre-wear generic verdicts, steering angle.
  Darija gloss, GENERIC—NOT OEM, no network,
  localStorage mecano_susp21_v1.
- Integration: 39 tabs, Darija nav + global search, sw cache
  `mecano-shell-v21` + both modules precached; older tab-count
  tests 37→39.
- Tests: test-trans21 (693) + test-susp21 (799) + test-v21
  integration; all suites pass (see run log).
- Publish step (only when Mohamed approves): previous list
  + trans21.js susp21.js (sw.js included). Still unpublished:
  v14–v21 files + binary icons (GitHub web upload needed).

## v20 (2026-12-20, local, NOT published) — brakes/ABS + engine mechanical
- brakes20.js (36th tab 🛑 Brakes & ABS/ESC): disc/pad wear and
  measuring, stamped minimum thickness concept (user-entered only),
  DOT3/4/5/5.1 fluid generic boiling table + never-mix rule,
  bleeding methods + ABS scan-tool concept, EPB service concept,
  ABS/ESC sensors/systems, 10-fault checklist. Calculators:
  stopping distance, pad wear %, disc verdict, fluid mix verdict,
  brake force split. Darija gloss, GENERIC—NOT OEM, no network,
  localStorage mecano_brakes20_v1.
- engine20.js (37th tab ⚙️ Engine mechanical): compression dry/wet
  + balance, leakdown % bands + listening points, timing belt/chain
  + interference warning, turbo checks, cooling, oil pressure,
  smoke-colour fault mapping. Calculators: displacement,
  compression ratio, mean piston speed, boost bar/psi/kPa,
  leakdown verdict, compression spread. Darija gloss,
  GENERIC—NOT OEM, no network, localStorage mecano_engine20_v1.
- Integration: 37 tabs, Darija nav + global search, sw cache
  `mecano-shell-v20` + both modules precached; older tab-count
  tests 35→37.
- Tests: test-brakes20 (794) + test-engine20 (738) + test-v20
  integration; all suites pass (see run log).
- Publish step (only when Mohamed approves): previous list
  + brakes20.js engine20.js (sw.js included). Still unpublished:
  v14–v20 files + binary icons (GitHub web upload needed).

## v22 (2026-12-20, local, NOT published) — exhaust/emissions + fuel/injection
- exhaust22.js (40th tab 💨 Exhaust & emissions): components,
  lambda/fuel-trim/readiness concepts, APK/ITV concept with NO
  official limits (user-entered limit only), DPF/GPF soot-vs-ash +
  regen concepts + fire/oil-dilution warnings, EGR + AdBlue/SCR
  (delete/bypass illegal), lambda/NOx sensors, smoke/odour mapping,
  12-fault checklist. Calculators: lambda↔AFR, CO2 g/km generic
  factors, AdBlue range, DPF soot/pressure + backpressure generic
  verdicts. Darija gloss, GENERIC—NOT OEM, no network,
  localStorage mecano_exhaust22_v1.
- inject22.js (41st tab ⛽ Fuel & injection): petrol MPI/GDI +
  diesel common-rail systems, contamination/misfuel, injector
  testing concepts (relative leak-off, injection-injury warning),
  fuel-trim/rail-pressure diagnosis, 12-fault checklist.
  Calculators: injector flow cc/min, duty cycle, consumption,
  range, cost/100km, leak-off spread, pressure conversion.
  Darija gloss, GENERIC—NOT OEM, no network,
  localStorage mecano_inject22_v1.
- Integration: 41 tabs, Darija nav + global search, sw cache
  `mecano-shell-v22` + both modules precached; older tab-count
  tests 39→41.
- Tests: test-exhaust22 (808) + test-inject22 (846) + test-v22
  integration; all suites pass (see run log).
- Publish step (only when Mohamed approves): previous list
  + exhaust22.js inject22.js (sw.js included). Still unpublished:
  v14–v22 files + binary icons (GitHub web upload needed).

## v23 (2026-12-20, local, NOT published) — cooling/heating + starting/charging
- cool23.js (42nd tab 🌡️ Cooling & heating): components, coolant
  types/mixing warning, pressure cap, bleeding, head-gasket generic
  tests, overheating + no-heat diagnosis, 12-fault checklist.
  Calculators: freeze mix, mix volumes/top-up dilution, pressure
  conversion, cap/pressure-test verdicts vs user-entered rating,
  fan current, heat energy/power. Darija gloss, GENERIC—NOT OEM,
  no network, localStorage mecano_cool23_v1.
- start23.js (43rd tab 🔋 Starting & charging): battery SoC/SoH,
  starter voltage-drop, alternator/smart charging/BMS, parasitic
  drain, jump-start safety, 12-fault checklist. Calculators:
  voltage drop/cable resistance, drain time/budget, cranking and
  charging generic verdicts, alternator headroom. Darija gloss,
  GENERIC—NOT OEM, no network, localStorage mecano_start23_v1.
- Integration: 43 tabs, Darija nav + global search, sw cache
  `mecano-shell-v23` + both modules precached; older tab-count
  tests 41→43.
- Tests: test-cool23 (883) + test-start23 (923) + test-v23
  integration; all suites pass (see run log).
- Publish step (only when Mohamed approves): previous list
  + cool23.js start23.js (sw.js included). Still unpublished:
  v14–v23 files + binary icons (GitHub web upload needed).

## v24 (2026-12-20, local, NOT published) — lighting/visibility + lubrication/fluids
- lights24.js (44th tab 💡 Lighting & visibility): halogen/xenon
  HID (HV igniter warning)/LED/matrix, aim/levelling concept
  (user-entered values only), DRL, indicators/flash-rate, brake/
  reverse/fog/plate/interior lamps, wipers/washer, demist/heated
  screen/mirrors, rain/light sensors, trailer lighting, 12-fault
  checklist. Calculators: lamp current/power, voltage-drop power
  %, series/parallel resistance, washer dilution, wiper sweep
  frequency, lux inverse-square, beam drop from user-entered
  slope/angle. Darija gloss, GENERIC—NOT OEM, no network,
  localStorage mecano_lights24_v1.
- oils24.js (45th tab 🛢️ Lubrication & fluids): SAE grades and
  ACEA/API explained (spec manual-only, no recommendation), level/
  consumption/pressure (stop engine), sludge, filter/bypass,
  drain plug, gearbox/ATF/CVT/DCT/brake/steering fluids, grease,
  mixing warnings, disposal, 12-fault checklist. Calculators:
  consumption L/1000km vs user-entered limit, top-up from dipstick
  span, KV40/KV100 ratio concept, change cost, interval due,
  partial-change dilution, grease quantity. Darija gloss,
  GENERIC—NOT OEM, no network, localStorage mecano_oils24_v1.
- Integration: 45 tabs, Darija nav + global search, sw cache
  `mecano-shell-v24` + both modules precached; older tab-count
  tests 43→45.
- Tests: test-lights24 (866) + test-oils24 (796) + test-v24
  integration; all suites pass (see run log).
- Publish step (only when Mohamed approves): previous list
  + lights24.js oils24.js (sw.js included). Still unpublished:
  v14–v24 files + binary icons (GitHub web upload needed).

## v25 (2026-12-20, local, NOT published) — body/glass + comfort/body electrics
- Note: v24 was published 2026-12-20 (parent push); v25 is local only.
- body25.js (46th tab 🚪 Body, doors, glass & seals): panel gaps/
  hinges/latches, seals + hose-test water-leak diagnosis, drains,
  wind noise, tempered/laminated glass, windscreen + ADAS note,
  corrosion types/treatment concept, paint codes, child locks,
  tailgate struts, jacking/towing/roof-load concepts (manual
  only), 12-fault checklist. Calculators: panel-gap verdict vs
  user target/tolerance, seal compression %, roof-load check,
  corrosion area, door-drop verdict, leak rate, mm/inch. Darija
  gloss, GENERIC—NOT OEM, no network, localStorage
  mecano_body25_v1. SRS/pretensioners specialist only.
- comfort25.js (47th tab 🪟 Comfort & body electrics): central
  locking (no bypass), electric windows/anti-pinch/relearn
  concept, mirrors, seats/heated/memory, horn, interior lights,
  12V/USB, infotainment basics, parking sensors/camera, sunroof,
  alarm/keyless concepts (no bypass), BCM/LIN/CAN, 12-fault
  checklist. Calculators: motor vs user fuse verdict (never
  uprate), heater P=V²/R, voltage drop, parasitic-drain budget,
  relay coil, duty cycle. Darija gloss, GENERIC—NOT OEM, no
  network, localStorage mecano_comfort25_v1.
- Integration: 47 tabs, Darija nav + global search, sw cache
  `mecano-shell-v25` + both modules precached; older tab-count
  tests 45→47.
- Tests: test-body25 (771) + test-comfort25 (798) + test-v25
  integration; all suites pass (see run log).
- Publish step (only when Mohamed approves): previous list
  + body25.js comfort25.js (sw.js included). Binary icons still
  need GitHub web upload.

## v26 (2026-12-20, local, NOT published) — CAN/LIN + SRS safety
- can26.js (48th tab 🔌 CAN/LIN network): CAN-H/L, dominant/
  recessive, termination concept (verify only), gateway, LIN,
  CAN FD/FlexRay/Ethernet concepts, testing/repair concepts,
  12-fault checklist. Calculators: bit time, frame time, bus
  load %, termination parallel/check vs user values, differential
  voltage, voltage divider, wire resistance/drop, sample point,
  parasitic budget. Darija gloss, GENERIC—NOT OEM, no pinouts,
  no network, localStorage mecano_can26_v1. Never probe SRS;
  HV orange specialist only.
- safety26.js (49th tab 🛡️ SRS & occupant safety): SRS concept
  specialist-only (never probe/bypass, no wait times stated —
  manual only), seatbelts, ISOFIX/child seats, warning-lamp
  glossary, after-crash concept, 12-fault checklist.
  Calculators: kinetic energy, speed-energy ratio, stopping
  distance, child-seat generic band (maker+law), belt webbing
  verdict, lamp priority sorter. Darija gloss, GENERIC—NOT OEM,
  no network, localStorage mecano_safety26_v1.
- Integration: 49 tabs, Darija nav + global search, sw cache
  `mecano-shell-v26` + both modules precached; older tab-count
  tests 47→49.
- Tests: test-can26 (845) + test-safety26 (861) + test-v26 (22);
  all 50 suites pass.
- Publish step (only when Mohamed approves): previous list
  + can26.js safety26.js (sw.js included). Binary icons still
  need GitHub web upload.


## v27 (local, NOT published)
- 🚚 Towing, trailer & load (`tow27.js`): towbar types, nose weight, O1/O2 concept, braked/unbraked, 7/13-pin generic, payload/GVW/GTW, roof load, coupling sequence, snaking. Calculators: payload remaining, nose-weight %, combined mass vs user GTW, plug amps, axle split. GENERIC—VERIFY, limits only from plates/manual/law.
- 🧰 Tools & measurement (`tools27.js`): torque wrench/calibration, multimeter CAT, clamp meter, dial indicator, micrometer/caliper/feeler, compression/leakdown/smoke/borescope, lift/stands safety, PPE. Calculators: torque/pressure/feeler conversions, crowfoot, voltage divider, calibration due. GENERIC—VERIFY.
- 51 tabs; sw cache `mecano-shell-v27`, both modules precached offline. Darija nav + global search entries added.
- Publish (only on Mohamed approval): previous list + `tow27.js tools27.js` with `sw.js`; binary icons still need GitHub web upload.

## v28 (local, NOT published)
- 🔍 Used-car buying & pre-purchase check (`buy28.js`): documents/VIN, cold start, inspection, road test, seller questions/red flags, 18-item persisted OK/Issue/N-A checklist with critical-item verdicts (not a guarantee). Calculators: total cost of ownership, depreciation (user %), km/year, price per remaining km, repair reserve, offer budget. GENERIC—VERIFY, no market values/OEM/legal advice; official channels only for finance/stolen checks.
- 🧩 Parts identification, quality & ordering (`parts28.js`): OE/OEM/aftermarket/reman/used concepts, OE numbers/cross-refs, handedness/axle pairs, core charge, counterfeit flags, ordering/receiving checklists, persisted per-part order notes. Calculators: compare offers, VAT, markup/margin, discount, quantity/unit price, break-even. GENERIC—VERIFY, no brand rankings/invented numbers.
- 53 tabs; sw cache `mecano-shell-v28`, both modules precached offline. Darija nav + global search entries added.
- Publish (only on Mohamed approval): previous list + `buy28.js parts28.js` with `sw.js`; binary icons still need GitHub web upload.
