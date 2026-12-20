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
