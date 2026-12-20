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

## v13 (2026-12-20, local, NOT published) — polish + full audit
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
