'use strict';
/* MecanoData oils24 (v24) — LOCAL ONLY, no network, nothing sent.
   🛢️ Lubrication & fluids generic guide (GENERIC — NOT OEM).
   Engine-oil viscosity grades and ACEA/API sequences explained
   as concepts (never a recommendation), level/consumption
   diagnosis, oil-pressure warning, sludge, filter types and
   bypass, drain plug/sump, gearbox/diff GL concept, ATF/CVT/
   DCT fluids, brake-fluid DOT concept and moisture, power-
   steering fluid, coolant and AdBlue cross-references, grease
   types, disposal/recycling, mixing warnings, 12-fault
   checklist. Every value is GENERIC—VERIFY: grade, approval/
   specification, quantity, interval, torques and procedures
   only from the official manual for the exact car. This guide
   never invents an OEM specification — calculators only do
   arithmetic on numbers the user enters, with generic teaching
   bands labelled verify. Oil-pressure warning = stop engine.
   Never mix unknown fluids.
   Parent integration: tab id oils24, root element id
   oils24Root, window.MecanoOils24.renderOils24(rootEl).
   State lives in localStorage key mecano_oils24_v1 (this device
   only). Pure helpers first (tested in Node by
   test-oils24.mjs); DOM rendering is defensive (guarded
   localStorage, esc() on all user text). */
(function () {

var OILS_KEY = 'mecano_oils24_v1';
var TAB_ID = 'oils24';
var ROOT_ID = 'oils24Root';
var GENERIC = 'GENERIC — NOT OEM';

function part(id, en, darija, note) {
  return { id: id, en: en, darija: darija, note: note };
}

/* ---------------- engine oil: grades, specs, level ---------------- */

var ENGINE_OIL = [
  part('oil-sae-w-grade', 'SAE W grade explained (cold side, not a recommendation)',
    'درجة اللزوجة W ديال البرد',
    'GENERIC—VERIFY: in a grade like 5W-30 the number before W ' +
    '(Winter) describes cold cranking/pumping behaviour in SAE ' +
    'tests — lower W generally flows/pumps easier when cold. It ' +
    'is an explanation, not a recommendation for any car: the ' +
    'grade to fit, and any allowed alternatives for climate, ' +
    'come only from the manual for the exact engine.'),
  part('oil-sae-hot-grade', 'SAE hot grade explained (the number after the dash)',
    'درجة اللزوجة والمحرك سخون',
    'GENERIC—VERIFY: the number after the dash (20, 30, 40…) ' +
    'classifies viscosity measured hot (around 100 °C in the ' +
    'SAE system), so a higher hot number is thicker at working ' +
    'temperature. Thicker is not automatically safer: too thick ' +
    'or too thin for the design can hurt flow, pressure, ' +
    'consumption and variable-valve systems. Manual grade only.'),
  part('oil-multigrade-concept', 'Multigrade oil and viscosity vs temperature concept',
    'الزيت متعدد الدرجات والحرارة',
    'GENERIC—VERIFY: all oil thins as it heats and thickens as ' +
    'it cools; multigrade oils use base oil plus additives so ' +
    'one oil can meet a cold W class and a hot class. Kinematic ' +
    'viscosity values on a datasheet (KV40/KV100) describe that ' +
    'product in lab tests, not what your engine needs — compare ' +
    'only against the manual grade/approval for the exact car.'),
  part('oil-acea-sequences', 'ACEA sequences concept (A/B, C, E families)',
    'مواصفات ACEA',
    'GENERIC—VERIFY: ACEA sequences group engine-oil performance ' +
    'categories (broadly A/B for petrol/diesel cars, C for ' +
    'catalyst/DPF-compatible low/mid-SAPS oils, E for heavy-duty ' +
    'diesels). The exact sequence matters for aftertreatment and ' +
    'wear protection, and similar-looking codes are not ' +
    'interchangeable. Fit only the ACEA sequence (if any) named ' +
    'in the manual for the exact engine.'),
  part('oil-api-sequences', 'API service categories concept (S and C)',
    'مواصفات API',
    'GENERIC—VERIFY: API categories broadly use S-codes for ' +
    'petrol engines and C-codes for diesel/commercial engines, ' +
    'with later letters generally marking newer test regimes. A ' +
    'newer API letter does not automatically replace a maker ' +
    'approval, ACEA sequence or specific grade. The manual ' +
    'specification for the exact car decides, not the bottle ' +
    'front label alone.'),
  part('oil-approval-manual-only', 'Maker approval / specification: manual only',
    'الموافقة ديال المصنع غير من الدليل',
    'GENERIC—VERIFY: many engines require a named maker ' +
    'approval in addition to viscosity grade, covering wear, ' +
    'deposits, fuel economy, aftertreatment and drain interval. ' +
    '"Meets the requirements of" wording is not always the same ' +
    'as a formal approval. Record grade + approval from the ' +
    'manual/service book for the exact car and match the sealed ' +
    'product label before pouring anything.'),
  part('oil-level-check', 'Oil level check: dipstick and electronic level concept',
    'قياس مستوى الزيت',
    'GENERIC—VERIFY: level readings depend on ground slope, oil ' +
    'temperature and drain-back wait after switch-off, so use ' +
    'the manual method for the exact car (some have no dipstick ' +
    'and report level electronically, sometimes only warm and ' +
    'after a wait). Between MIN and MAX is the working span; ' +
    'below MIN risks starvation, above MAX risks foaming, ' +
    'seal leaks and aftertreatment damage.'),
  part('oil-consumption-diagnosis', 'Oil consumption diagnosis: measure before judging',
    'تشخيص استهلاك الزيت',
    'GENERIC—VERIFY: prove consumption by recording level, ' +
    'exact top-up litres and kilometres over a known distance, ' +
    'then use the calculator here against the limit from the ' +
    'manual. Separate external leaks from burning (rings, valve ' +
    'seals/guides, turbo seals, crankcase ventilation/PCV, ' +
    'wrong grade, fuel dilution). Blue smoke, fouled plugs and ' +
    'oil in intake/PCV paths are clues, not proof — manual ' +
    'tests decide.'),
  part('oil-pressure-warning', 'Oil pressure warning: stop the engine',
    'لمبة ضغط الزيت: وقف المحرك',
    'GENERIC—VERIFY: a red oil-pressure warning (or low-pressure ' +
    'message) while running means stop the engine as soon as ' +
    'safe and do not drive on hoping it clears — bearings can ' +
    'be destroyed in moments without pressure. Check level ' +
    'first; if level is right, prove actual pressure with a ' +
    'gauge and check switch/wiring, pickup, pump, relief valve ' +
    'and bearing wear per manual before running it again.'),
  part('oil-sludge', 'Sludge, varnish and blocked oilways concept',
    'الوسخ والترسبات في الزيت',
    'GENERIC—VERIFY: sludge builds from overheated/oxidised ' +
    'oil, missed changes, short-trip moisture and fuel, coolant ' +
    'contamination or wrong specification, and can block the ' +
    'pickup strainer, galleries, turbo feed and variable-valve ' +
    'screens. Aggressive flushing can free debris into worse ' +
    'places. Inspect under the filler cap/sump per manual, find ' +
    'the cause, and follow the manual cleaning/repair route.'),
  part('oil-noisy-lifters', 'Noisy lifters / top-end rattle and oil feed concept',
    'طقطقة الصبابات وتغذية الزيت',
    'GENERIC—VERIFY: hydraulic lifters/tappets and chain ' +
    'tensioners need clean oil at correct pressure and grade; ' +
    'low level, aerated oil, sludge, a clogged filter/screen or ' +
    'wrong grade can make them noisy, especially cold or at ' +
    'idle hot. Persistent rattle is not cured by thicker oil by ' +
    'guesswork — check level, pressure and condition, then ' +
    'diagnose per manual before wear spreads.'),
  part('oil-dark-myth', 'Dark oil myth: colour alone does not judge condition',
    'الزيت الكحل ما كيعنيش بالضرورة خايب',
    'GENERIC—VERIFY: detergent oil darkens as it holds soot and ' +
    'contaminants in suspension, and diesel oil can go black ' +
    'quickly without being worn out; equally, clean-looking oil ' +
    'can be fuel-diluted or out of specification. Judge by ' +
    'interval (km/time/severity), level trend, smell, feel for ' +
    'grit, service history and manual criteria — not colour ' +
    'alone. Milky, gritty or fuel-smelling oil is different: ' +
    'diagnose it.')
];

/* ---------------- filter, drain plug, sump, service ---------------- */

var SERVICE = [
  part('service-filter-types', 'Oil filter types: spin-on can and cartridge element',
    'أنواع فلتر الزيت',
    'GENERIC—VERIFY: spin-on filters are a sealed can with ' +
    'element, seals and often valves inside; cartridge systems ' +
    'replace only the element inside a reusable housing with ' +
    'separate O-rings. Correct thread, seal size, bypass ' +
    'setting, anti-drainback behaviour and housing torque all ' +
    'matter. Fit the exact filter for the engine from parts ' +
    'data/manual, never one that merely screws on.'),
  part('service-filter-bypass', 'Filter bypass valve and anti-drainback concept',
    'صمام التجاوز ديال الفلتر',
    'GENERIC—VERIFY: a bypass valve opens if the element blocks ' +
    'or oil is very cold/thick, so the engine gets unfiltered ' +
    'oil rather than no oil — protection against starvation, ' +
    'not a licence to extend intervals. An anti-drainback valve ' +
    'helps keep oil in galleries after shutdown on some ' +
    'designs. Wrong bypass behaviour can cause rattle, wear or ' +
    'pressure problems; exact filter per manual/parts data.'),
  part('service-filter-seal', 'Filter seal: old gasket left behind, seating and leaks',
    'جوان الفلتر والتسرب',
    'GENERIC—VERIFY: a classic leak is the old spin-on gasket ' +
    'sticking to the mounting face so the new filter seals on ' +
    'top of it (double gasket), then blows out under pressure. ' +
    'Check the face is clean with no old seal, oil the new seal ' +
    'as the maker/manual directs, tighten by the specified ' +
    'method (often hand-tight plus a stated turn, housing ' +
    'torque for cartridges), run, and leak-check.'),
  part('service-drain-plug', 'Drain plug, sealing washer and thread care',
    'بولون تصريف الزيت والجوان',
    'GENERIC—VERIFY: drain plugs seal with a crush washer, ' +
    'O-ring or bonded seal that usually must be renewed, and ' +
    'overtightening strips sump threads or cracks alloy sumps. ' +
    'Torque and washer type are manual-only; never reuse a ' +
    'crushed washer to save pennies, never seal a damaged plug ' +
    'with random tape/compound, and repair damaged threads by ' +
    'an approved method, not force.'),
  part('service-sump-pickup', 'Sump, pickup strainer and oil level extremes',
    'الكارتير ومصفاة الشفط',
    'GENERIC—VERIFY: the sump stores oil and the pickup draws ' +
    'through a strainer that sludge, sealant blobs or debris ' +
    'can block, starving pressure even with correct level. ' +
    'Dented sumps can crowd the pickup. Too little oil risks ' +
    'surge/starvation in corners and braking; too much risks ' +
    'crank foaming and seal/aftertreatment problems. Inspect ' +
    'and fill only by the manual method/quantity.'),
  part('service-change-concept', 'Oil change concept: drain, filter, fill, recheck',
    'تبديل الزيت خطوة بخطوة كمفهوم',
    'GENERIC—VERIFY: warm oil drains more completely but burns ' +
    'skin, so follow the manual temperature/safety method. ' +
    'Drain fully, renew filter and plug seal, refill with the ' +
    'manual grade/approval and quantity in stages, run briefly, ' +
    'switch off, wait as directed, recheck level, leak-check ' +
    'filter/plug, reset the service indicator only if the work ' +
    'was actually done, and record km/date/product used.'),
  part('service-topup-mixing', 'Top-up: same specification, small amounts, recheck',
    'زيادة الزيت بنفس المواصفة',
    'GENERIC—VERIFY: top up little by little with oil meeting ' +
    'the manual grade/approval, rechecking level by the manual ' +
    'method so you do not overshoot MAX. In a genuine emergency ' +
    'any correct-grade oil beats running dry, but record what ' +
    'went in and change to the specified product as the manual ' +
    'requires. Never top up with unknown fluid from an unlabelled ' +
    'container.'),
  part('service-disposal', 'Fluid disposal and recycling: never drains or soil',
    'التخلص من الزيت القديم وإعادة التدوير',
    'GENERIC—VERIFY: used oil, filters, brake fluid, coolant ' +
    'and contaminated absorbent are hazardous waste: seal them ' +
    'in labelled containers and take them to the local recycling/' +
    'hazardous-waste route; never pour them into drains, soil or ' +
    'household rubbish, and never burn them. Keep fluids away ' +
    'from children/animals, clean spills with absorbent, and ' +
    'follow local rules plus the manual safety notes.')
];

/* ---------------- gearbox, ATF/CVT/DCT, brake, steering, other ---------------- */

var FLUIDS = [
  part('fluid-gearbox-gl', 'Gearbox oil and API GL concept (GL-4 / GL-5 idea)',
    'زيت علبة السرعة GL',
    'GENERIC—VERIFY: manual-gearbox/diff oils are classed by ' +
    'viscosity and performance categories such as API GL levels; ' +
    'higher GL numbers are not automatically an upgrade, because ' +
    'extreme-pressure additives can attack some synchromesh/' +
    'yellow-metal parts and shift feel depends on friction. Fit ' +
    'only the grade and specification named in the manual for ' +
    'the exact gearbox.'),
  part('fluid-diff-lsd', 'Differential, LSD and transfer-case fluids concept',
    'زيت الديفيرونسيال وLSD',
    'GENERIC—VERIFY: open diffs, limited-slip diffs (with ' +
    'friction modifiers or special plates), locking units, ' +
    'transfer cases and Haldex-type couplings can each need a ' +
    'different fluid, quantity and change method, sometimes ' +
    'with a filter/pump service. Chatter, whine or overheating ' +
    'after a fluid change often means wrong fluid. Manual ' +
    'specification and level method for the exact unit only.'),
  part('fluid-atf-concept', 'ATF concept: automatic transmission fluid is specific',
    'زيت العلبة الأوتوماتيكية ATF',
    'GENERIC—VERIFY: ATF is a hydraulic, lubricating and ' +
    'friction-control fluid; shift quality and clutch life ' +
    'depend on its exact friction characteristics, so "red oil" ' +
    'or a universal claim is not proof of suitability. Level is ' +
    'often temperature- and procedure-dependent, and some units ' +
    'have no dipstick. Specification, quantity, temperature ' +
    'window and adaption/reset steps are manual-only.'),
  part('fluid-cvt-concept', 'CVT fluid concept: belt/chain grip is the point',
    'زيت CVT',
    'GENERIC—VERIFY: CVT fluid must let the belt/chain grip ' +
    'pulleys without slipping or shuddering while also acting ' +
    'hydraulically, so ordinary ATF in a CVT (or CVT fluid in a ' +
    'stepped automatic) can cause slip, judder and rapid wear. ' +
    'Use only the CVT specification named in the manual, with ' +
    'its level-temperature procedure and any filter/strainer ' +
    'service it requires.'),
  part('fluid-dct-concept', 'DCT fluid concept: wet-clutch vs dry-clutch gearboxes',
    'زيت DCT',
    'GENERIC—VERIFY: wet-clutch dual-clutch gearboxes run their ' +
    'clutches in a specific fluid with filters and strict level/' +
    'temperature procedures, while dry-clutch units use gearbox ' +
    'oil only in the gear section and may have separate hydraulic ' +
    'fluid. Mixing up the sections or fluids causes judder, ' +
    'overheating and clutch damage. Identify the exact unit and ' +
    'follow the manual.'),
  part('fluid-brake-dot', 'Brake fluid DOT concept and moisture absorption',
    'زيت الفرامل DOT والرطوبة',
    'GENERIC—VERIFY: DOT grades describe performance/boiling ' +
    'classes of (usually glycol-based) brake fluid, and some ' +
    'systems specify a particular DOT type or low-viscosity ' +
    'variant for ABS/ESP response; silicone DOT 5 is a different ' +
    'chemistry and must never be assumed compatible. Brake fluid ' +
    'absorbs moisture over time, lowering boiling point and ' +
    'corroding internals. Specification and change interval ' +
    'from the manual only; test moisture against the manual/' +
    'tester limit.'),
  part('fluid-power-steering', 'Power-steering fluid concept (hydraulic and electro-hydraulic)',
    'زيت الديريكسيون',
    'GENERIC—VERIFY: hydraulic and electro-hydraulic steering ' +
    'systems use specified fluids that may look like ATF but are ' +
    'not automatically interchangeable; wrong fluid can foam, ' +
    'groan, swell seals or damage the pump/rack. Electric power ' +
    'steering has no fluid to top up. Check level, leaks and ' +
    'fluid condition by the manual method, and never run a ' +
    'hydraulic pump dry.'),
  part('fluid-coolant-xref', 'Coolant cross-reference: not an oil, never guess the type',
    'ماء التبريد: مرجع متقاطع',
    'GENERIC—VERIFY: coolant is covered in depth in the cooling ' +
    'guide; here the rule is identification — coolant type/' +
    'specification and mixture come from the manual, colour ' +
    'alone does not prove chemistry, and unknown coolant should ' +
    'not be mixed or topped up by guess. Milky oil or coolant ' +
    'loss with overheating needs diagnosis (gasket, cooler, ' +
    'cracks) per manual, not just a fluid change.'),
  part('fluid-adblue-xref', 'AdBlue / DEF cross-reference: separate tank, never in fuel',
    'أدبلو: خزان منفصل',
    'GENERIC—VERIFY: AdBlue (diesel exhaust fluid) goes only in ' +
    'its own labelled tank for the SCR system — never in the ' +
    'fuel tank, oil filler or coolant, and fuel/oil must never ' +
    'go in the AdBlue tank. Wrong-fluid contamination can ' +
    'disable starting and damage dosing/SCR parts. Use the ' +
    'specified quality, keep filler areas clean, and follow the ' +
    'manual warnings/level procedure for the exact car.'),
  part('fluid-grease-types', 'Grease types concept: thickener, NLGI grade, compatibility',
    'أنواع الشحمة',
    'GENERIC—VERIFY: grease is oil held in a thickener; NLGI ' +
    'numbers describe consistency (stiffness), while base-oil ' +
    'viscosity, thickener chemistry, temperature range and ' +
    'additives decide suitability for bearings, CV joints, ' +
    'sliding pins or chassis points. Different thickeners can ' +
    'be incompatible and soften/leak when mixed. Type and ' +
    'quantity per manual; more grease is not always better — ' +
    'overpacking overheats bearings.'),
  part('fluid-mixing-warning', 'Mixing warnings: never mix unknown fluids',
    'ما تخلطش السوائل المجهولة أبدا',
    'GENERIC—VERIFY: never mix unknown fluids or pour from ' +
    'unlabelled containers — engine oil, ATF, CVT/DCT fluid, ' +
    'gear oil, brake fluid, steering fluid, coolant and AdBlue ' +
    'each belong only where the manual specifies. Even same-' +
    'colour fluids can differ in friction, additives and seal ' +
    'compatibility. If the wrong fluid went in, do not run/drive ' +
    'on hope: stop, record what and how much, and follow the ' +
    'manual recovery/flush route.'),
  part('fluid-identification', 'Identifying fluids: colour and smell are clues, not proof',
    'التعرف على السوائل: اللون والرائحة غير دليل',
    'GENERIC—VERIFY: colour, smell and feel can hint (burnt ATF, ' +
    'fuel in oil, sweet coolant, sharp brake fluid) but dyes ' +
    'vary, fluids darken with use, and leaks travel along ' +
    'castings and undertrays. Clean, run, and trace the highest/' +
    'freshest wet point; use UV dye or pressure tests only by ' +
    'the manual method. Identify the system and specification ' +
    'before topping anything up.')
];

/* ---------------- fault checklist (12) ---------------- */

function fault(id, en, darija, cause, next) {
  return { id: id, en: en, darija: darija, cause: cause, next: next };
}

var FAULTS = [
  fault('fault-oil-light-on', 'Oil pressure light on / low-pressure message',
    'لمبة ضغط الزيت شاعلة',
    'Likely genuinely low oil pressure (low level, blocked ' +
    'pickup, worn pump/bearings, sludge, wrong grade, relief ' +
    'valve) or a faulty pressure switch/wiring (generic).',
    'STOP the engine as soon as safe; do not drive on. Check ' +
    'level by the manual method; if level is correct, prove ' +
    'pressure with a gauge and diagnose switch, pickup, pump ' +
    'and bearings per manual before running it again.'),
  fault('fault-low-oil-level', 'Low oil level (below MIN or level warning)',
    'مستوى الزيت ناقص',
    'Likely external leak, oil consumption (rings, seals, turbo, ' +
    'PCV), underfill at last change, or wrong checking method/' +
    'slope/wait giving a false reading (generic).',
    'Recheck by the exact manual method on level ground, top up ' +
    'with the specified oil to between MIN and MAX, then trace ' +
    'leaks and measure consumption over known km; do not just ' +
    'keep topping up without finding where it goes.'),
  fault('fault-high-consumption', 'High oil consumption between services',
    'استهلاك الزيت عالي',
    'Likely piston-ring/bore wear, valve seals/guides, turbo ' +
    'seals, blocked/faulty crankcase ventilation, external ' +
    'leaks, wrong grade/specification or fuel dilution masking ' +
    'the true rate (generic).',
    'Measure litres per 1000 km exactly and compare with the ' +
    'manual limit using the calculator; check leaks, PCV, plugs, ' +
    'intake/turbo oil, compression/leak-down per manual before ' +
    'condemning the engine.'),
  fault('fault-milky-oil', 'Milky / emulsion oil or mayonnaise under filler cap',
    'الزيت ولا بحال الحليب',
    'Likely coolant entering oil (head gasket, oil cooler, ' +
    'cracked casting) or, in mild cap-only cases, short-trip ' +
    'condensation that never boils off (generic).',
    'Check coolant level/condition, overheating history and ' +
    'whether emulsion is on the dipstick/in sump oil, not just ' +
    'the cap. Pressure-test cooling system and diagnose per ' +
    'manual; do not keep driving on coolant-contaminated oil — ' +
    'bearings suffer.'),
  fault('fault-fuel-smell-oil', 'Fuel smell in oil / level rising',
    'ريحة البنزين ولا المازوط في الزيت',
    'Likely fuel dilution from rich running, misfire, leaking ' +
    'injector, repeated failed DPF regeneration on some diesels, ' +
    'or endless short trips; diluted oil loses viscosity and ' +
    'protection (generic).',
    'Do not extend the interval: diagnose the fuel/misfire/' +
    'regeneration cause with codes and live data per manual, ' +
    'then change oil and filter with the specified product once ' +
    'the cause is fixed, and recheck level trend.'),
  fault('fault-sludge-found', 'Sludge / black deposits under cap or in sump',
    'وسخ وترسبات سوداء',
    'Likely missed/overextended changes, wrong specification, ' +
    'overheating, short-trip moisture/fuel, coolant contamination ' +
    'or a blocked breather system (generic).',
    'Inspect pickup strainer, galleries and turbo feed per ' +
    'manual before running hard; avoid aggressive flushes that ' +
    'can block oilways. Correct the cause, use specified oil/' +
    'filter, and shorten follow-up checks as the manual advises.'),
  fault('fault-leak-filter-plug', 'Leak at oil filter or drain plug after service',
    'تسرب من الفلتر ولا بولون التصريف',
    'Likely old filter gasket left behind (double gasket), ' +
    'pinched/dry seal, wrong filter, reused crush washer, ' +
    'overtightened or damaged plug threads, or a cracked ' +
    'cartridge housing (generic).',
    'Stop and fix it — a filter leak can empty the sump fast. ' +
    'Clean, inspect seal faces and threads, renew seal/washer, ' +
    'refit/torque by the manual method, refill to level, run ' +
    'and leak-check before driving.'),
  fault('fault-wrong-grade', 'Wrong oil grade / specification fitted',
    'تركب زيت بدرجة ولا مواصفة غلاط',
    'Likely bottle-label mix-up, universal-oil assumption, or ' +
    'grade chosen by habit/climate instead of the manual ' +
    'grade + approval for the exact engine (generic).',
    'Record exactly what went in. If it does not meet the manual ' +
    'grade/approval, change oil and filter to the specified ' +
    'product rather than waiting for symptoms; check level, ' +
    'pressure behaviour and aftertreatment warnings per manual.'),
  fault('fault-noisy-lifters', 'Noisy lifters / top-end rattle',
    'طقطقة في أعلى المحرك',
    'Likely low level/pressure, aerated or diluted oil, sludge/' +
    'blocked feed screens, wrong grade, worn lifters/cam, or ' +
    'chain tensioner starved of pressure (generic).',
    'Check level and condition first, prove oil pressure hot at ' +
    'idle and raised rpm per manual, and inspect feed screens/' +
    'sludge. Do not mask it with thicker oil by guesswork; ' +
    'persistent rattle needs mechanical diagnosis.'),
  fault('fault-dark-oil', 'Dark / black oil (the colour myth)',
    'الزيت كحل',
    'Often normal: detergent oil holds soot/contaminants in ' +
    'suspension and diesel oil darkens fast; colour alone does ' +
    'not prove the oil is worn out or still good (generic).',
    'Judge by km/time/severity since change, specified product, ' +
    'level trend, smell (fuel/coolant), grit between fingers and ' +
    'service history per manual. Change on interval/condition ' +
    'evidence, not colour alone — and never stretch past the ' +
    'manual interval because it looks clean.'),
  fault('fault-atf-burnt', 'ATF burnt smell / dark, harsh or slipping shifts',
    'ريحة محروقة في زيت العلبة',
    'Likely overheated/oxidised ATF from slipping clutches, ' +
    'wrong fluid, low level, cooler problems, heavy towing or ' +
    'missed service; burnt smell means damage may already exist ' +
    '(generic).',
    'Check level by the manual temperature procedure, read ' +
    'gearbox codes/adaptations, inspect for leaks/cooler flow, ' +
    'and use only the specified fluid. A fluid change may help ' +
    'maintenance but will not rebuild burnt clutches — diagnose ' +
    'per manual before promising a cure.'),
  fault('fault-brake-fluid-dark', 'Brake fluid dark / moisture test high',
    'زيت الفرامل كحل ولا فيه الرطوبة',
    'Likely aged, moisture-laden fluid with corrosion products ' +
    'from cylinders/calipers/ABS unit, or contamination with ' +
    'wrong fluid (generic).',
    'Test moisture/boiling point against the manual/tester ' +
    'limit, inspect for leaks and sticking calipers, and change/' +
    'bleed with the specified DOT fluid by the manual method ' +
    '(ABS procedure included). Spongy pedal or warning lamp = ' +
    'do not drive until proven safe.')
];

/* ---------------- checklist (persisted, 12) ---------------- */

function check(id, en, darija) {
  return { id: id, en: en, darija: darija };
}

var CHECKS = [
  check('check-spec-recorded', 'Grade + approval/specification recorded from manual',
    'الدرجة والمواصفة مسجلين من الدليل'),
  check('check-level-before', 'Level checked before work (manual method, level ground)',
    'المستوى متفحص قبل الخدمة'),
  check('check-consumption-measured', 'Consumption measured in litres per 1000 km if relevant',
    'الاستهلاك متقاس بالليتر في 1000 كم'),
  check('check-pressure-light', 'Oil-pressure warning behaviour checked (stop if on)',
    'لمبة ضغط الزيت متشافة'),
  check('check-filter-correct', 'Correct filter fitted, old seal removed, seal seated',
    'الفلتر الصحيح راكب والجوان القديم تحيد'),
  check('check-plug-washer-torque', 'Drain-plug washer renewed and plug torqued per manual',
    'جوان البولون تبدل وتشد بالعزم ديال الدليل'),
  check('check-fill-level-recheck', 'Filled in stages, run, waited, level rechecked MIN–MAX',
    'تعمر بالتدريج والمستوى تعاود تشاف'),
  check('check-leak-check', 'Leak check: filter, plug, seals, cooler lines, undertray',
    'فحص التسرب: الفلتر والبولون والجوانات'),
  check('check-other-fluids-spec', 'Gearbox/ATF/CVT/DCT/steering spec verified if touched',
    'مواصفة سوائل العلبة والديريكسيون متأكدة'),
  check('check-brake-fluid', 'Brake-fluid DOT spec + moisture/interval checked',
    'مواصفة زيت الفرامل والرطوبة متفحصين'),
  check('check-no-mixing', 'No unknown/mixed fluids; containers labelled and sealed',
    'ما تخلط حتى سائل مجهول'),
  check('check-disposal-record', 'Waste fluid/filter recycled; km, date, product recorded',
    'الزيت القديم تدور والخدمة تسجلت')
];

/* ---------------- safety ---------------- */

var SAFETY = [
  { id: 'safety-generic', darija: 'الدرجة والمواصفة والكمية غير من الدليل الرسمي',
    en: 'Grade, approval/specification, quantity, interval, ' +
      'torques and procedures only from the official manual for ' +
      'the exact car — this guide is GENERIC—VERIFY, not OEM. ' +
      'SAE/ACEA/API/GL/DOT explanations here are concepts, never ' +
      'a recommendation for a specific car.' },
  { id: 'safety-oil-pressure-stop', darija: 'لمبة ضغط الزيت شاعلة يعني وقف المحرك',
    en: 'Red oil-pressure warning or low-pressure message while ' +
      'running = stop the engine as soon as safe and do not ' +
      'drive on. No pressure destroys bearings fast; check level, ' +
      'then prove pressure with a gauge per manual before ' +
      'running it again.' },
  { id: 'safety-never-mix', darija: 'ما تخلطش السوائل وما تصبش من قرعة بلا اسم',
    en: 'Never mix unknown fluids and never pour from unlabelled ' +
      'containers. Engine oil, gear oil, ATF, CVT/DCT fluid, ' +
      'brake fluid, steering fluid, coolant and AdBlue each go ' +
      'only where the manual specifies; wrong fluid in the wrong ' +
      'tank can disable or destroy systems.' },
  { id: 'safety-hot-oil-ppe', darija: 'الزيت السخون كيحرق: لبس الحماية',
    en: 'Hot oil and hot exhaust/sump parts burn skin and eyes: ' +
      'eye protection, gloves, long sleeves, drain into a stable ' +
      'pan, keep faces back from splashes, and let parts cool ' +
      'as the manual directs. Used oil on skin should be washed ' +
      'off; seek medical advice for burns or eye contact.' },
  { id: 'safety-brake-fluid', darija: 'زيت الفرامل كيضر الصباغة والعينين',
    en: 'Brake fluid damages paint and harms eyes/skin, and the ' +
      'wrong DOT chemistry can wreck seals and ABS parts. Keep ' +
      'it sealed (it absorbs moisture from air), clean spills at ' +
      'once, and never drive with a spongy pedal, fluid loss or ' +
      'brake warning until the system is proven safe per manual.' },
  { id: 'safety-level-extremes', darija: 'الزيت ناقص بزاف ولا زايد بزاف بجوج خطر',
    en: 'Too little oil risks starvation and seizure; too much ' +
      'risks foaming, seal leaks, crankcase pressure and ' +
      'aftertreatment damage. Fill in stages and recheck by the ' +
      'manual method between MIN and MAX — never guess the ' +
      'quantity and walk away.' },
  { id: 'safety-lifting-hot-parts', darija: 'رفع السيارة بأمان وبعد على الأجزاء السخونة',
    en: 'Support the car properly before going underneath ' +
      '(stands/lift per manual, never a jack alone), chock ' +
      'wheels, keep leads/clothes clear of belts, fans and hot ' +
      'exhaust, and brief any helper before starting the engine ' +
      'for leak/pressure checks.' },
  { id: 'safety-disposal', darija: 'الزيت القديم ما يتصبش في المجاري ولا التراب',
    en: 'Used oil, filters, brake fluid, coolant and soaked ' +
      'absorbent are hazardous waste: seal, label and recycle ' +
      'them through the local hazardous-waste route. Never pour ' +
      'fluids into drains, soil or household rubbish, and keep ' +
      'them away from children and animals.' },
  { id: 'safety-adblue-fuel', darija: 'أدبلو ما يدخلش في خزان الوقود أبدا',
    en: 'AdBlue/DEF only in its own labelled tank — never in ' +
      'fuel, oil or coolant, and never fuel/oil in the AdBlue ' +
      'tank. If wrong fluid went anywhere, do not start/drive on ' +
      'hope: record what and how much, and follow the manual ' +
      'recovery route.' }
];

/* ---------------- pure helpers ---------------- */

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function cleanText(v, max) {
  if (v == null) return '';
  var s = String(v).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
  max = max || 160;
  return s.length > max ? s.slice(0, max) : s;
}

function parseNum(v) {
  if (typeof v === 'number') return isFinite(v) ? v : null;
  if (typeof v !== 'string') return null;
  var s = v.trim().replace(/\s+/g, '');
  if (!s) return null;
  if (/^-?\d+,\d+$/.test(s)) s = s.replace(',', '.');
  var n = Number(s);
  return isFinite(n) ? n : null;
}

function round1(n) { return Math.round(n * 10) / 10; }
function round2(n) { return Math.round(n * 100) / 100; }
function round3(n) { return Math.round(n * 1000) / 1000; }

/* oilConsumptionLPer1000km(litresUsed, km) -> litres per
   1000 km from USER-ENTERED top-up litres over USER-ENTERED
   distance. Arithmetic only; the allowed rate is manual-only.
   Null junk/negative/absurd/zero km. */
function oilConsumptionLPer1000km(litresUsed, km) {
  var l = parseNum(litresUsed), d = parseNum(km);
  if (l == null || d == null) return null;
  if (l < 0 || l > 100 || d <= 0 || d > 1000000) return null;
  return round3(l / d * 1000);
}

/* oilConsumptionVerdict(rateLPer1000km, userLimitLPer1000km) ->
   comparison against a USER-ENTERED limit only (from the
   manual). This guide supplies no allowed-consumption figure. */
function oilConsumptionVerdict(rateLPer1000km, userLimitLPer1000km) {
  var r = parseNum(rateLPer1000km), lim = parseNum(userLimitLPer1000km);
  if (r == null || lim == null) return null;
  if (r < 0 || r > 20 || lim <= 0 || lim > 20) return null;
  var ratio = round2(r / lim);
  var code = r < lim ? 'under-user-limit'
    : (r > lim ? 'over-user-limit' : 'at-user-limit');
  var word = code === 'under-user-limit' ? 'under'
    : (code === 'over-user-limit' ? 'OVER' : 'at');
  return {
    rateLPer1000km: round3(r), userLimitLPer1000km: round3(lim),
    ratio: ratio, pctOfLimit: round1(r / lim * 100), code: code,
    generic: GENERIC,
    label: 'Oil consumption ' + round3(r) + ' L/1000 km is ' +
      ratio + '× your entered limit (' + round3(lim) +
      ' L/1000 km) — ' + word + ' your entered limit. Enter ' +
      'the limit from the manual for this exact engine; ' +
      'GENERIC—VERIFY.'
  };
}

/* litresForDistance(rateLPer1000km, km) -> projected top-up
   litres over a USER-ENTERED distance at a USER-ENTERED rate.
   Arithmetic only. Null junk/negative/absurd. */
function litresForDistance(rateLPer1000km, km) {
  var r = parseNum(rateLPer1000km), d = parseNum(km);
  if (r == null || d == null) return null;
  if (r < 0 || r > 20 || d < 0 || d > 1000000) return null;
  return round2(r * d / 1000);
}

/* topUpLitres(spanLitres, currentPct, targetPct) -> litres to
   add, where spanLitres is the USER-ENTERED MIN-to-MAX dipstick
   span volume for this engine (from the manual), currentPct is
   where the level sits in that span (0 = MIN, 100 = MAX, above
   100 = overfilled) and targetPct defaults to 100. Returns 0
   when already at/above target. Arithmetic only; the span
   volume itself is manual-only. Null junk/absurd. */
function topUpLitres(spanLitres, currentPct, targetPct) {
  var span = parseNum(spanLitres), cur = parseNum(currentPct);
  var tgt = targetPct === undefined ? 100 : parseNum(targetPct);
  if (span == null || cur == null || tgt == null) return null;
  if (span <= 0 || span > 10 || cur < 0 || cur > 150 ||
      tgt < 0 || tgt > 100) return null;
  if (cur >= tgt) return 0;
  return round2(span * (tgt - cur) / 100);
}

/* levelAfterTopUpPct(spanLitres, currentPct, addedLitres) ->
   new position in the MIN-MAX span after adding USER-ENTERED
   litres, using the USER-ENTERED span volume. Can exceed 100
   (overfill warning territory). Arithmetic only. */
function levelAfterTopUpPct(spanLitres, currentPct, addedLitres) {
  var span = parseNum(spanLitres), cur = parseNum(currentPct);
  var add = parseNum(addedLitres);
  if (span == null || cur == null || add == null) return null;
  if (span <= 0 || span > 10 || cur < 0 || cur > 150 ||
      add < 0 || add > 50) return null;
  return round1(cur + add / span * 100);
}

/* viscosityRatio(kv40, kv100) -> KV40 / KV100 from USER-ENTERED
   datasheet kinematic viscosities (mm²/s). Concept arithmetic
   only: this ratio is NOT the viscosity index (true VI needs
   the standard reference tables/method). Null junk/absurd. */
function viscosityRatio(kv40, kv100) {
  var a = parseNum(kv40), b = parseNum(kv100);
  if (a == null || b == null) return null;
  if (a <= 0 || a > 5000 || b <= 0 || b > 1000) return null;
  return round2(a / b);
}

/* viscosityRatioConcept(kv40, kv100) -> ratio plus plain-words
   concept label. A ratio at/below 1 means the entered values
   do not thin with heat as oil normally does — check units/
   datasheet. Never a grade recommendation. */
function viscosityRatioConcept(kv40, kv100) {
  var ratio = viscosityRatio(kv40, kv100);
  if (ratio == null) return null;
  var a = parseNum(kv40), b = parseNum(kv100);
  var code = ratio > 1 ? 'thins-with-heat' : 'check-inputs';
  return {
    kv40: a, kv100: b, ratio: ratio, code: code, generic: GENERIC,
    label: 'KV40/KV100 = ' + a + ' / ' + b + ' = ' + ratio +
      ' (concept arithmetic on your entered datasheet values). ' +
      (code === 'thins-with-heat'
        ? 'A higher ratio means viscosity changes more between ' +
          '40 °C and 100 °C in these entered figures. '
        : 'Ratio at/below 1 is unusual for oil — check the ' +
          'entered values and units. ') +
      'This is NOT the viscosity index and not a grade ' +
      'recommendation; grade/approval from the manual only, ' +
      'GENERIC—VERIFY.'
  };
}

/* fluidChangeCost(volumeL, pricePerL, filterCost, labourCost)
   -> cost breakdown from USER-ENTERED volume/prices. Filter
   and labour default to 0 when omitted; explicit junk is
   rejected. Arithmetic only, currency is whatever the user
   entered. Null junk/negative/absurd. */
function fluidChangeCost(volumeL, pricePerL, filterCost, labourCost) {
  var v = parseNum(volumeL), p = parseNum(pricePerL);
  var f = filterCost === undefined ? 0 : parseNum(filterCost);
  var l = labourCost === undefined ? 0 : parseNum(labourCost);
  if (v == null || p == null || f == null || l == null) return null;
  if (v < 0 || v > 100 || p < 0 || p > 1000 ||
      f < 0 || f > 100000 || l < 0 || l > 100000) return null;
  var fluid = round2(v * p);
  var total = round2(fluid + f + l);
  return {
    volumeL: v, pricePerL: p, fluidCost: fluid,
    filterCost: round2(f), labourCost: round2(l), total: total,
    generic: GENERIC,
    label: 'Fluid ' + v + ' L × ' + p + '/L = ' + fluid +
      ' + filter ' + round2(f) + ' + labour ' + round2(l) +
      ' = ' + total + ' total (your entered prices, ' +
      'GENERIC—VERIFY).'
  };
}

/* costPer1000km(totalCost, intervalKm) -> USER-ENTERED change
   cost spread over a USER-ENTERED interval. Arithmetic only. */
function costPer1000km(totalCost, intervalKm) {
  var c = parseNum(totalCost), d = parseNum(intervalKm);
  if (c == null || d == null) return null;
  if (c < 0 || c > 1000000 || d <= 0 || d > 1000000) return null;
  return round2(c / d * 1000);
}

/* --- dates (pure, UTC, strict YYYY-MM-DD) --- */

function parseISODate(v) {
  if (typeof v !== 'string') return null;
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v.trim());
  if (!m) return null;
  var y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (y < 1900 || y > 2200 || mo < 1 || mo > 12 || d < 1 || d > 31) {
    return null;
  }
  var t = Date.UTC(y, mo - 1, d);
  var dt = new Date(t);
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 ||
      dt.getUTCDate() !== d) return null;
  return { y: y, mo: mo, d: d, t: t };
}

function formatISODate(y, mo, d) {
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  return y + '-' + pad(mo) + '-' + pad(d);
}

function cleanDate(v) {
  var p = parseISODate(v);
  return p ? formatISODate(p.y, p.mo, p.d) : '';
}

/* addMonthsISO(dateISO, months) -> date shifted by whole
   USER-ENTERED months, clamped to the end of a shorter month
   (31 Jan + 1 month = last day of Feb). Null junk. */
function addMonthsISO(dateISO, months) {
  var p = parseISODate(dateISO), n = parseNum(months);
  if (!p || n == null || Math.floor(n) !== n) return null;
  if (n < 0 || n > 240) return null;
  var total = (p.y * 12 + (p.mo - 1)) + n;
  var y = Math.floor(total / 12), mo = (total % 12) + 1;
  var lastDay = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  return formatISODate(y, mo, Math.min(p.d, lastDay));
}

/* daysBetweenISO(fromISO, toISO) -> whole days from -> to
   (negative when to is earlier). Null junk. */
function daysBetweenISO(fromISO, toISO) {
  var a = parseISODate(fromISO), b = parseISODate(toISO);
  if (!a || !b) return null;
  return Math.round((b.t - a.t) / 86400000);
}

/* kmIntervalDue(lastKm, intervalKm, currentKm) -> due point
   from USER-ENTERED last-change km and USER-ENTERED interval
   (from the manual). Code: not-due / due / overdue. */
function kmIntervalDue(lastKm, intervalKm, currentKm) {
  var last = parseNum(lastKm), iv = parseNum(intervalKm);
  var cur = parseNum(currentKm);
  if (last == null || iv == null || cur == null) return null;
  if (last < 0 || last > 5000000 || iv <= 0 || iv > 500000 ||
      cur < 0 || cur > 5000000) return null;
  var dueKm = last + iv;
  var remaining = dueKm - cur;
  var code = remaining > 0 ? 'not-due'
    : (remaining < 0 ? 'overdue' : 'due');
  return {
    lastKm: last, intervalKm: iv, currentKm: cur, dueKm: dueKm,
    remainingKm: remaining, code: code, generic: GENERIC,
    label: 'Due at ' + dueKm + ' km on your entered interval ' +
      '(' + last + ' + ' + iv + ' km); at ' + cur + ' km that ' +
      'is ' + (remaining > 0 ? remaining + ' km remaining'
        : (remaining < 0 ? Math.abs(remaining) + ' km OVERDUE'
          : 'due now')) +
      '. Interval from the manual for this exact car, ' +
      'GENERIC—VERIFY.'
  };
}

/* dateIntervalDue(lastDateISO, intervalMonths, todayISO) ->
   due date from USER-ENTERED last-change date and USER-ENTERED
   month interval (from the manual). Code: not-due/due/overdue. */
function dateIntervalDue(lastDateISO, intervalMonths, todayISO) {
  var dueDate = addMonthsISO(lastDateISO, intervalMonths);
  var today = parseISODate(todayISO);
  if (!dueDate || !today) return null;
  var remaining = daysBetweenISO(todayISO, dueDate);
  var code = remaining > 0 ? 'not-due'
    : (remaining < 0 ? 'overdue' : 'due');
  return {
    lastDate: cleanDate(lastDateISO),
    intervalMonths: parseNum(intervalMonths),
    today: cleanDate(todayISO), dueDate: dueDate,
    remainingDays: remaining, code: code, generic: GENERIC,
    label: 'Due on ' + dueDate + ' on your entered interval (' +
      cleanDate(lastDateISO) + ' + ' + parseNum(intervalMonths) +
      ' months); from ' + cleanDate(todayISO) + ' that is ' +
      (remaining > 0 ? remaining + ' days remaining'
        : (remaining < 0 ? Math.abs(remaining) + ' days OVERDUE'
          : 'due today')) +
      '. Interval from the manual for this exact car, ' +
      'GENERIC—VERIFY.'
  };
}

/* oldFluidRemainingPct(totalVolumeL, drainedPerChangeL,
   changes) -> % of the original fluid still present after
   repeated partial changes, from USER-ENTERED volumes:
   (1 - drained/total)^changes × 100. Concept arithmetic for
   e.g. gearbox/ATF partial drains; it assumes perfect mixing
   and says nothing about whether the method is approved —
   manual procedure only. Null junk/absurd. */
function oldFluidRemainingPct(totalVolumeL, drainedPerChangeL, changes) {
  var total = parseNum(totalVolumeL), dr = parseNum(drainedPerChangeL);
  var n = parseNum(changes);
  if (total == null || dr == null || n == null) return null;
  if (total <= 0 || total > 100 || dr < 0 || dr > total ||
      Math.floor(n) !== n || n < 0 || n > 50) return null;
  return round1(Math.pow(1 - dr / total, n) * 100);
}

/* dilutionAfterPartialChanges(totalVolumeL, drainedPerChangeL,
   changes) -> remaining/replaced breakdown, same inputs and
   caveats as oldFluidRemainingPct. */
function dilutionAfterPartialChanges(totalVolumeL, drainedPerChangeL,
    changes) {
  var remaining = oldFluidRemainingPct(totalVolumeL,
    drainedPerChangeL, changes);
  if (remaining == null) return null;
  var total = parseNum(totalVolumeL), dr = parseNum(drainedPerChangeL);
  var n = parseNum(changes);
  return {
    totalVolumeL: total, drainedPerChangeL: dr, changes: n,
    drainedPctEach: round1(dr / total * 100),
    oldRemainingPct: remaining,
    replacedPct: round1(100 - remaining), generic: GENERIC,
    label: 'Draining ' + dr + ' L of ' + total + ' L (' +
      round1(dr / total * 100) + '% each time) × ' + n +
      ' change(s) leaves ≈ ' + remaining + '% old fluid ' +
      '(≈ ' + round1(100 - remaining) + '% replaced), assuming ' +
      'perfect mixing. Whether partial changes are approved, ' +
      'and the correct fluid/procedure, are manual-only, ' +
      'GENERIC—VERIFY.'
  };
}

/* greaseQuantityGrams(cavityCm3, fillPct, densityGPerCm3) ->
   grease mass from USER-ENTERED cavity volume, USER-ENTERED
   fill percentage and USER-ENTERED grease density (from the
   product datasheet). Concept arithmetic only: correct fill
   for a bearing/joint is manual/maker data — overpacking
   overheats bearings. Null junk/absurd. */
function greaseQuantityGrams(cavityCm3, fillPct, densityGPerCm3) {
  var cav = parseNum(cavityCm3), fill = parseNum(fillPct);
  var den = parseNum(densityGPerCm3);
  if (cav == null || fill == null || den == null) return null;
  if (cav < 0 || cav > 100000 || fill < 0 || fill > 100 ||
      den <= 0 || den > 3) return null;
  return round1(cav * fill / 100 * den);
}

/* greaseShotsNeeded(gramsNeeded, gramsPerShot) -> whole grease-
   gun shots (rounded up) at a USER-ENTERED grams-per-shot for
   that gun. Arithmetic only. Null junk/absurd. */
function greaseShotsNeeded(gramsNeeded, gramsPerShot) {
  var g = parseNum(gramsNeeded), per = parseNum(gramsPerShot);
  if (g == null || per == null) return null;
  if (g < 0 || g > 100000 || per <= 0 || per > 100) return null;
  if (g === 0) return 0;
  return Math.ceil(g / per);
}

/* brakeMoistureVerdict(measuredPct, userLimitPct) -> moisture
   comparison against a USER-ENTERED limit only (from the
   manual/tester maker). This guide supplies no moisture limit. */
function brakeMoistureVerdict(measuredPct, userLimitPct) {
  var m = parseNum(measuredPct), lim = parseNum(userLimitPct);
  if (m == null || lim == null) return null;
  if (m < 0 || m > 20 || lim <= 0 || lim > 20) return null;
  var code = m < lim ? 'under-user-limit'
    : (m > lim ? 'over-user-limit' : 'at-user-limit');
  var word = code === 'under-user-limit' ? 'under'
    : (code === 'over-user-limit' ? 'OVER' : 'at');
  return {
    measuredPct: round2(m), userLimitPct: round2(lim),
    ratio: round2(m / lim), code: code, generic: GENERIC,
    label: 'Brake-fluid moisture ' + round2(m) + '% is ' + word +
      ' your entered limit (' + round2(lim) + '%). Enter the ' +
      'limit from the manual/tester maker, use the specified ' +
      'DOT fluid, and follow the manual change/bleed method; ' +
      'GENERIC—VERIFY.'
  };
}

/* ---------------- state (local only) ---------------- */

var CHECK_BY_ID = {};
CHECKS.forEach(function (c) { CHECK_BY_ID[c.id] = c; });

function emptyState() {
  return {
    version: 1,
    consLitres: null, consKm: null, consLimit: null,
    spanLitres: null, levelPct: null, targetPct: null,
    kv40: null, kv100: null,
    fluidVolumeL: null, pricePerL: null,
    filterCost: null, labourCost: null,
    lastKm: null, intervalKm: null, currentKm: null,
    lastDate: '', intervalMonths: null, todayDate: '',
    systemVolumeL: null, drainedVolumeL: null, partialChanges: null,
    greaseCavityCm3: null, greaseFillPct: null,
    greaseDensity: null, greasePerShotG: null,
    brakeMoisturePct: null, brakeMoistureLimitPct: null,
    checks: {}, notes: ''
  };
}

function cleanRange(v, lo, hi) {
  var n = parseNum(v);
  if (n == null || n < lo || n > hi) return null;
  return round3(n);
}

function sanitizeState(raw) {
  var out = emptyState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  out.consLitres = cleanRange(raw.consLitres, 0, 100);
  out.consKm = cleanRange(raw.consKm, 0, 1000000);
  out.consLimit = cleanRange(raw.consLimit, 0, 20);
  out.spanLitres = cleanRange(raw.spanLitres, 0, 10);
  out.levelPct = cleanRange(raw.levelPct, 0, 150);
  out.targetPct = cleanRange(raw.targetPct, 0, 100);
  out.kv40 = cleanRange(raw.kv40, 0, 5000);
  out.kv100 = cleanRange(raw.kv100, 0, 1000);
  out.fluidVolumeL = cleanRange(raw.fluidVolumeL, 0, 100);
  out.pricePerL = cleanRange(raw.pricePerL, 0, 1000);
  out.filterCost = cleanRange(raw.filterCost, 0, 100000);
  out.labourCost = cleanRange(raw.labourCost, 0, 100000);
  out.lastKm = cleanRange(raw.lastKm, 0, 5000000);
  out.intervalKm = cleanRange(raw.intervalKm, 0, 500000);
  out.currentKm = cleanRange(raw.currentKm, 0, 5000000);
  out.lastDate = cleanDate(raw.lastDate);
  out.intervalMonths = cleanRange(raw.intervalMonths, 0, 240);
  out.todayDate = cleanDate(raw.todayDate);
  out.systemVolumeL = cleanRange(raw.systemVolumeL, 0, 100);
  out.drainedVolumeL = cleanRange(raw.drainedVolumeL, 0, 100);
  out.partialChanges = cleanRange(raw.partialChanges, 0, 50);
  out.greaseCavityCm3 = cleanRange(raw.greaseCavityCm3, 0, 100000);
  out.greaseFillPct = cleanRange(raw.greaseFillPct, 0, 100);
  out.greaseDensity = cleanRange(raw.greaseDensity, 0, 3);
  out.greasePerShotG = cleanRange(raw.greasePerShotG, 0, 100);
  out.brakeMoisturePct = cleanRange(raw.brakeMoisturePct, 0, 20);
  out.brakeMoistureLimitPct = cleanRange(raw.brakeMoistureLimitPct, 0, 20);
  out.notes = cleanText(raw.notes, 500);
  var checks = raw.checks;
  if (Array.isArray(checks)) {
    checks.slice(0, 100).forEach(function (id) {
      var k = cleanText(id, 60);
      if (CHECK_BY_ID[k]) out.checks[k] = true;
    });
  } else if (checks && typeof checks === 'object') {
    Object.keys(checks).slice(0, 100).forEach(function (id) {
      if (CHECK_BY_ID[id] && checks[id]) out.checks[id] = true;
    });
  }
  return out;
}

function summaryText(raw) {
  var s = sanitizeState(raw);
  var rate = oilConsumptionLPer1000km(s.consLitres, s.consKm);
  var consVerdict = rate == null ? null
    : oilConsumptionVerdict(rate, s.consLimit);
  var topUp = topUpLitres(s.spanLitres, s.levelPct,
    s.targetPct == null ? undefined : s.targetPct);
  var visc = viscosityRatioConcept(s.kv40, s.kv100);
  var cost = fluidChangeCost(s.fluidVolumeL, s.pricePerL,
    s.filterCost == null ? undefined : s.filterCost,
    s.labourCost == null ? undefined : s.labourCost);
  var per1000 = cost == null ? null
    : costPer1000km(cost.total, s.intervalKm);
  var kmDue = kmIntervalDue(s.lastKm, s.intervalKm, s.currentKm);
  var dateDue = dateIntervalDue(s.lastDate, s.intervalMonths,
    s.todayDate);
  var dilution = dilutionAfterPartialChanges(s.systemVolumeL,
    s.drainedVolumeL, s.partialChanges);
  var greaseG = greaseQuantityGrams(s.greaseCavityCm3,
    s.greaseFillPct, s.greaseDensity);
  var greaseShots = greaseG == null ? null
    : greaseShotsNeeded(greaseG, s.greasePerShotG);
  var moisture = brakeMoistureVerdict(s.brakeMoisturePct,
    s.brakeMoistureLimitPct);
  var lines = [];
  lines.push('MecanoData — Lubrication & fluids (GENERIC—VERIFY — NOT OEM)');
  lines.push('Grade, approval/specification, quantity, interval, ' +
    'torques and procedures only from the official manual for ' +
    'this exact car. Oil-pressure warning = stop engine. Never ' +
    'mix unknown fluids.');
  lines.push('');
  lines.push('Oil consumption: ' + (rate == null
    ? '— enter top-up litres and km over a known distance'
    : s.consLitres + ' L over ' + s.consKm + ' km = ' + rate +
      ' L/1000 km (GENERIC—VERIFY)'));
  if (rate != null) {
    lines.push('Consumption vs your limit: ' + (consVerdict == null
      ? '— enter the limit L/1000 km from the manual'
      : consVerdict.label));
  }
  lines.push('Top-up to target level: ' + (topUp == null
    ? '— enter MIN–MAX span litres (manual), current level % ' +
      'of span, target % (blank = 100)'
    : topUp + ' L to reach ' +
      (s.targetPct == null ? 100 : s.targetPct) + '% of span ' +
      'from ' + s.levelPct + '% (span ' + s.spanLitres +
      ' L, GENERIC—VERIFY; add in stages and recheck)'));
  lines.push('Viscosity ratio concept: ' + (visc == null
    ? '— enter datasheet KV40 and KV100 (mm²/s)'
    : visc.label));
  lines.push('Fluid change cost: ' + (cost == null
    ? '— enter fluid litres and price per litre'
    : cost.label + (per1000 == null ? ''
        : ' That is ' + per1000 + ' per 1000 km over your ' +
          'entered ' + s.intervalKm + ' km interval.')));
  lines.push('Due by km: ' + (kmDue == null
    ? '— enter last-change km, interval km (manual), current km'
    : kmDue.label));
  lines.push('Due by date: ' + (dateDue == null
    ? '— enter last-change date, interval months (manual), ' +
      'today date'
    : dateDue.label));
  lines.push('Partial-change dilution: ' + (dilution == null
    ? '— enter total system litres, drained litres each time, ' +
      'number of changes'
    : dilution.label));
  lines.push('Grease quantity concept: ' + (greaseG == null
    ? '— enter cavity cm³, fill %, grease density g/cm³ ' +
      '(datasheet)'
    : '≈ ' + greaseG + ' g for ' + s.greaseCavityCm3 +
      ' cm³ at ' + s.greaseFillPct + '% fill, density ' +
      s.greaseDensity + ' g/cm³' +
      (greaseShots == null ? ''
        : ' ≈ ' + greaseShots + ' shot(s) at ' +
          s.greasePerShotG + ' g/shot') +
      ' (concept arithmetic; correct fill per manual/maker, ' +
      'GENERIC—VERIFY)'));
  lines.push('Brake-fluid moisture: ' + (moisture == null
    ? '— enter measured moisture % and your manual/tester ' +
      'limit %'
    : moisture.label));
  var ticked = CHECKS.filter(function (c) { return s.checks[c.id]; });
  lines.push('Checks ticked (' + ticked.length + '/' + CHECKS.length + '):');
  if (!ticked.length) lines.push('- none');
  ticked.forEach(function (c) { lines.push('- ' + c.en); });
  if (s.notes) lines.push('Notes: ' + s.notes);
  lines.push('');
  SAFETY.forEach(function (x) { lines.push('⚠️ ' + x.en); });
  return lines.join('\n');
}

/* ---------------- search (pure) ---------------- */

function allItems() {
  var out = [];
  function push(kind, it, text) {
    out.push({ id: it.id, kind: kind, en: it.en, darija: it.darija,
      text: text || it.en });
  }
  ENGINE_OIL.forEach(function (it) {
    push('engine-oil', it, it.en + ' ' + it.note);
  });
  SERVICE.forEach(function (it) {
    push('service', it, it.en + ' ' + it.note);
  });
  FLUIDS.forEach(function (it) {
    push('fluids', it, it.en + ' ' + it.note);
  });
  FAULTS.forEach(function (it) {
    push('fault', it, it.en + ' ' + it.cause + ' ' + it.next);
  });
  CHECKS.forEach(function (it) { push('check', it); });
  SAFETY.forEach(function (it) { push('safety', it); });
  return out;
}

function searchItems(query) {
  var q = cleanText(query, 80).toLowerCase();
  var items = allItems();
  if (!q) return items;
  return items.filter(function (it) {
    return (it.en + ' ' + it.darija + ' ' + it.text).toLowerCase()
      .indexOf(q) !== -1;
  });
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
    var raw = lsRaw(OILS_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(OILS_KEY, JSON.stringify(sanitizeState(state)));
}

/* ---------------- UI ---------------- */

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

function darijaHtml(d) {
  return '<p class="muted" dir="rtl" style="text-align:left">' +
    esc(d) + '</p>';
}

function cardHtml(it, bodyHtml) {
  return '<div class="card" data-oils24-item="' + esc(it.id) + '">' +
    '<p><strong>' + esc(it.en) + '</strong></p>' + darijaHtml(it.darija) +
    bodyHtml + '</div>';
}

function noteCards(list) {
  return list.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');
}

/* renderOils24(rootEl) — parent integrates tab oils24 with
   root element id oils24Root; defensive, local only. */
function renderOils24(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var faultHtml = FAULTS.map(function (it) {
    return cardHtml(it,
      '<p class="muted"><strong>Likely cause:</strong> ' + esc(it.cause) +
      '</p><p class="muted"><strong>Next check:</strong> ' + esc(it.next) +
      '</p>');
  }).join('');

  var checkHtml = CHECKS.map(function (it) {
    return '<div class="card" data-oils24-item="' + esc(it.id) + '">' +
      '<label><input type="checkbox" data-oils24-check="' + esc(it.id) +
      '"' + (state.checks[it.id] ? ' checked' : '') + '> <strong>' +
      esc(it.en) + '</strong></label>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (it) {
    return '<div class="card" data-oils24-item="' + esc(it.id) + '">' +
      '<p>⚠️ ' + esc(it.en) + '</p>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  function numInput(field, label, value, ph) {
    return '<label>' + label +
      '<input type="number" inputmode="decimal" step="any" ' +
      'data-oils24-field="' + field + '" value="' +
      esc(value == null ? '' : value) + '" placeholder="' + ph +
      '"></label>';
  }

  function dateInput(field, label, value) {
    return '<label>' + label +
      '<input type="date" data-oils24-field="' + field +
      '" value="' + esc(value || '') + '"></label>';
  }

  el.innerHTML =
    '<div class="card"><h3>🛢️ Lubrication &amp; fluids</h3>' +
    '<p><span class="badge warnb">GENERIC—VERIFY — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Generic lubrication/fluids guide only — not OEM ' +
    'data. <strong>Grade, approval/specification, quantity, interval, ' +
    'torques and procedures only from the official manual for the ' +
    'exact car. Red oil-pressure warning = stop the engine. Never ' +
    'mix unknown fluids.</strong> Saved on this device only.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-oils24-search placeholder="e.g. sludge, ATF, الزيت">' +
    '</label>' +
    '<p class="muted" data-oils24-msg role="status" ' +
    'aria-live="polite"></p></div>' +

    '<div class="card"><h3>🧮 Calculators</h3>' +
    '<p class="muted">Oil consumption — your measured top-up litres ' +
    'over known km, judged only against YOUR manual limit.</p>' +
    '<div class="row">' +
    numInput('consLitres', 'Top-up used (L)', state.consLitres, 'e.g. 1.5') +
    numInput('consKm', 'Distance (km)', state.consKm, 'e.g. 3000') +
    numInput('consLimit', 'Your limit (L/1000 km, manual)',
      state.consLimit, 'manual value') +
    '</div><p data-oils24-cons-result></p>' +
    '<p class="muted">Top-up to target — MIN–MAX span litres from the ' +
    'manual, current level as % of that span (0 = MIN, 100 = MAX).</p>' +
    '<div class="row">' +
    numInput('spanLitres', 'MIN–MAX span (L, manual)', state.spanLitres,
      'e.g. 1') +
    numInput('levelPct', 'Current level (% of span)', state.levelPct,
      'e.g. 25') +
    numInput('targetPct', 'Target % (blank = 100)', state.targetPct,
      'e.g. 90') +
    '</div><p data-oils24-topup-result></p>' +
    '<p class="muted">Viscosity ratio concept — datasheet KV40/KV100. ' +
    'This ratio is NOT the viscosity index and not a recommendation.</p>' +
    '<div class="row">' +
    numInput('kv40', 'KV40 (mm²/s)', state.kv40, 'datasheet') +
    numInput('kv100', 'KV100 (mm²/s)', state.kv100, 'datasheet') +
    '</div><p data-oils24-visc-result></p>' +
    '<p class="muted">Fluid change cost — your volume and prices.</p>' +
    '<div class="row">' +
    numInput('fluidVolumeL', 'Fluid (L)', state.fluidVolumeL, 'e.g. 5') +
    numInput('pricePerL', 'Price per litre', state.pricePerL, 'e.g. 9') +
    numInput('filterCost', 'Filter cost', state.filterCost, 'e.g. 12') +
    numInput('labourCost', 'Labour cost', state.labourCost, 'e.g. 40') +
    '</div><p data-oils24-cost-result></p>' +
    '<p class="muted">Change due — YOUR interval from the manual, ' +
    'by km and/or by date, whichever the manual says comes first.</p>' +
    '<div class="row">' +
    numInput('lastKm', 'Last change (km)', state.lastKm, 'e.g. 120000') +
    numInput('intervalKm', 'Interval (km, manual)', state.intervalKm,
      'manual value') +
    numInput('currentKm', 'Current (km)', state.currentKm, 'e.g. 128500') +
    dateInput('lastDate', 'Last change date', state.lastDate) +
    numInput('intervalMonths', 'Interval (months, manual)',
      state.intervalMonths, 'manual value') +
    dateInput('todayDate', 'Today date', state.todayDate) +
    '</div><p data-oils24-due-result></p>' +
    '<p class="muted">Partial-change dilution — repeated partial ' +
    'drains, perfect-mixing assumption; method approval is manual-only.</p>' +
    '<div class="row">' +
    numInput('systemVolumeL', 'Total system (L)', state.systemVolumeL,
      'e.g. 8') +
    numInput('drainedVolumeL', 'Drained each time (L)',
      state.drainedVolumeL, 'e.g. 4') +
    numInput('partialChanges', 'Number of changes', state.partialChanges,
      'e.g. 3') +
    '</div><p data-oils24-dilution-result></p>' +
    '<p class="muted">Grease quantity concept — your cavity volume, ' +
    'fill % and datasheet density; correct fill is manual/maker data.</p>' +
    '<div class="row">' +
    numInput('greaseCavityCm3', 'Cavity (cm³)', state.greaseCavityCm3,
      'e.g. 100') +
    numInput('greaseFillPct', 'Fill %', state.greaseFillPct, 'e.g. 40') +
    numInput('greaseDensity', 'Density (g/cm³)', state.greaseDensity,
      'datasheet') +
    numInput('greasePerShotG', 'Grams per gun shot', state.greasePerShotG,
      'e.g. 1.5') +
    '</div><p data-oils24-grease-result></p>' +
    '<p class="muted">Brake-fluid moisture — judged only against YOUR ' +
    'manual/tester limit.</p>' +
    '<div class="row">' +
    numInput('brakeMoisturePct', 'Measured moisture %',
      state.brakeMoisturePct, 'tester') +
    numInput('brakeMoistureLimitPct', 'Your limit % (manual/tester)',
      state.brakeMoistureLimitPct, 'manual value') +
    '</div><p data-oils24-brake-result></p></div>' +

    '<div class="card"><h3>🛢️ Engine oil: grades, specs, level</h3>' +
    noteCards(ENGINE_OIL) + '</div>' +
    '<div class="card"><h3>🔧 Filter, drain plug, sump &amp; service</h3>' +
    noteCards(SERVICE) + '</div>' +
    '<div class="card"><h3>⚙️ Gearbox, ATF/CVT/DCT, brake &amp; other fluids</h3>' +
    noteCards(FLUIDS) + '</div>' +
    '<div class="card"><h3>🩺 Fault checklist</h3>' + faultHtml + '</div>' +
    '<div class="card"><h3>✅ Checklist</h3>' +
    '<p class="muted">Tick what is done; ticks go into the copied ' +
    'summary.</p>' + checkHtml + '</div>' +
    '<div class="card"><h3>⚠️ Safety</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes<input type="text" maxlength="500" ' +
    'data-oils24-field="notes" value="' + esc(state.notes) +
    '" placeholder="e.g. grade/approval fitted, litres, km, leaks"></label>' +
    '<div class="btnrow">' +
    '<button type="button" data-oils24-copy>Copy summary</button>' +
    '<button type="button" data-oils24-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-oils24-preview>' + esc(summaryText(state)) +
    '</pre></details></div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-oils24-msg]'); if (m) m.textContent = t; }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function refreshResults() {
    var rate = oilConsumptionLPer1000km(state.consLitres, state.consKm);
    var verdict = rate == null ? null
      : oilConsumptionVerdict(rate, state.consLimit);
    var cEl = q('[data-oils24-cons-result]');
    if (cEl) cEl.textContent = 'Consumption: ' + (rate == null
      ? '— enter top-up litres + km'
      : rate + ' L/1000 km' + (verdict == null
          ? ' (enter your manual limit to judge it)'
          : ' — ' + verdict.label));
    var topUp = topUpLitres(state.spanLitres, state.levelPct,
      state.targetPct == null ? undefined : state.targetPct);
    var tEl = q('[data-oils24-topup-result]');
    if (tEl) tEl.textContent = 'Top-up: ' + (topUp == null
      ? '— enter span litres (manual) + current level %'
      : topUp + ' L to target (add in stages, recheck, ' +
        'GENERIC—VERIFY).');
    var visc = viscosityRatioConcept(state.kv40, state.kv100);
    var vEl = q('[data-oils24-visc-result]');
    if (vEl) vEl.textContent = 'Viscosity ratio: ' + (visc == null
      ? '— enter KV40 + KV100 from the datasheet' : visc.label);
    var cost = fluidChangeCost(state.fluidVolumeL, state.pricePerL,
      state.filterCost == null ? undefined : state.filterCost,
      state.labourCost == null ? undefined : state.labourCost);
    var per1000 = cost == null ? null
      : costPer1000km(cost.total, state.intervalKm);
    var costEl = q('[data-oils24-cost-result]');
    if (costEl) costEl.textContent = 'Cost: ' + (cost == null
      ? '— enter fluid litres + price per litre'
      : cost.label + (per1000 == null ? ''
          : ' ' + per1000 + ' per 1000 km over your entered ' +
            'interval.'));
    var kmDue = kmIntervalDue(state.lastKm, state.intervalKm,
      state.currentKm);
    var dateDue = dateIntervalDue(state.lastDate,
      state.intervalMonths, state.todayDate);
    var dEl = q('[data-oils24-due-result]');
    if (dEl) dEl.textContent =
      'By km: ' + (kmDue == null
        ? '— enter last km, interval km, current km' : kmDue.label) +
      ' By date: ' + (dateDue == null
        ? '— enter last date, interval months, today date'
        : dateDue.label);
    var dilution = dilutionAfterPartialChanges(state.systemVolumeL,
      state.drainedVolumeL, state.partialChanges);
    var dilEl = q('[data-oils24-dilution-result]');
    if (dilEl) dilEl.textContent = 'Dilution: ' + (dilution == null
      ? '— enter total litres, drained litres, number of changes'
      : dilution.label);
    var greaseG = greaseQuantityGrams(state.greaseCavityCm3,
      state.greaseFillPct, state.greaseDensity);
    var shots = greaseG == null ? null
      : greaseShotsNeeded(greaseG, state.greasePerShotG);
    var gEl = q('[data-oils24-grease-result]');
    if (gEl) gEl.textContent = 'Grease: ' + (greaseG == null
      ? '— enter cavity cm³, fill %, density'
      : '≈ ' + greaseG + ' g' + (shots == null ? ''
          : ' ≈ ' + shots + ' shot(s)') +
        ' (concept only, correct fill per manual/maker, ' +
        'GENERIC—VERIFY).');
    var moisture = brakeMoistureVerdict(state.brakeMoisturePct,
      state.brakeMoistureLimitPct);
    var bEl = q('[data-oils24-brake-result]');
    if (bEl) bEl.textContent = 'Brake moisture: ' + (moisture == null
      ? '— enter measured % + your manual/tester limit %'
      : moisture.label);
    var pre = q('[data-oils24-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  var RANGES = {
    consLitres: [0, 100], consKm: [0, 1000000], consLimit: [0, 20],
    spanLitres: [0, 10], levelPct: [0, 150], targetPct: [0, 100],
    kv40: [0, 5000], kv100: [0, 1000],
    fluidVolumeL: [0, 100], pricePerL: [0, 1000],
    filterCost: [0, 100000], labourCost: [0, 100000],
    lastKm: [0, 5000000], intervalKm: [0, 500000],
    currentKm: [0, 5000000], intervalMonths: [0, 240],
    systemVolumeL: [0, 100], drainedVolumeL: [0, 100],
    partialChanges: [0, 50],
    greaseCavityCm3: [0, 100000], greaseFillPct: [0, 100],
    greaseDensity: [0, 3], greasePerShotG: [0, 100],
    brakeMoisturePct: [0, 20], brakeMoistureLimitPct: [0, 20]
  };
  var DATE_FIELDS = { lastDate: true, todayDate: true };
  Array.prototype.forEach.call(el.querySelectorAll('[data-oils24-field]'),
    function (input) {
      input.addEventListener('input', function () {
        var field = input.getAttribute('data-oils24-field');
        if (field === 'notes') {
          state.notes = cleanText(input.value, 500);
        } else if (DATE_FIELDS[field]) {
          state[field] = cleanDate(input.value);
        } else if (RANGES[field]) {
          state[field] = cleanRange(input.value, RANGES[field][0],
            RANGES[field][1]);
        } else {
          return;
        }
        persist();
        refreshResults();
      });
    });

  Array.prototype.forEach.call(el.querySelectorAll('[data-oils24-check]'),
    function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-oils24-check');
        if (!CHECK_BY_ID[id]) return;
        if (box.checked) state.checks[id] = true;
        else delete state.checks[id];
        persist();
        refreshResults();
      });
    });

  var search = q('[data-oils24-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(el.querySelectorAll('[data-oils24-item]'),
      function (node) {
        var on = !!hits[node.getAttribute('data-oils24-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80) ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-oils24-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-oils24-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderOils24(el);
  });
}

var api = {
  renderOils24: renderOils24,
  ENGINE_OIL: ENGINE_OIL,
  SERVICE: SERVICE,
  FLUIDS: FLUIDS,
  FAULTS: FAULTS,
  CHECKS: CHECKS,
  SAFETY: SAFETY,
  OILS_KEY: OILS_KEY,
  TAB_ID: TAB_ID,
  ROOT_ID: ROOT_ID,
  GENERIC: GENERIC,
  oilConsumptionLPer1000km: oilConsumptionLPer1000km,
  oilConsumptionVerdict: oilConsumptionVerdict,
  litresForDistance: litresForDistance,
  topUpLitres: topUpLitres,
  levelAfterTopUpPct: levelAfterTopUpPct,
  viscosityRatio: viscosityRatio,
  viscosityRatioConcept: viscosityRatioConcept,
  fluidChangeCost: fluidChangeCost,
  costPer1000km: costPer1000km,
  parseISODate: parseISODate,
  addMonthsISO: addMonthsISO,
  daysBetweenISO: daysBetweenISO,
  kmIntervalDue: kmIntervalDue,
  dateIntervalDue: dateIntervalDue,
  oldFluidRemainingPct: oldFluidRemainingPct,
  dilutionAfterPartialChanges: dilutionAfterPartialChanges,
  greaseQuantityGrams: greaseQuantityGrams,
  greaseShotsNeeded: greaseShotsNeeded,
  brakeMoistureVerdict: brakeMoistureVerdict,
  sanitizeState: sanitizeState,
  searchItems: searchItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoOils24 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
