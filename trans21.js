'use strict';
/* MecanoData trans21 (v21) — LOCAL ONLY, no network, nothing sent anywhere.
   🔩 Gearbox & clutch pro generic guide (GENERIC — NOT OEM).
   Manual gearbox, clutch/DMF, automatic, CVT, DCT/DSG, transfer
   case/differential/propshaft, CV joints and mounts, fault themes
   and safety. Nothing here invents an OEM specification: oil
   specification and capacity, level-check temperature/procedure,
   torques, adaptation and repair procedures only from the official
   manual for the exact gearbox code. Calculators use only
   user-entered ratios, tyre size, rpm and efficiency.
   State lives in localStorage key mecano_trans21_v1 (this device only).
   Pure helpers first (tested in Node by test-trans21.mjs); DOM rendering
   is defensive (guarded localStorage, esc() on all user text). */
(function () {

var TRANS_KEY = 'mecano_trans21_v1';
var GENERIC = 'GENERIC — NOT OEM';

function part(id, en, darija, note) {
  return { id: id, en: en, darija: darija, note: note };
}

/* ---------------- manual gearbox ---------------- */

var MANUAL = [
  part('man-synchromesh', 'Synchromesh concept: matching speeds before engagement',
    'السينكرونيز كيساوي السرعات قبل التعشيق',
    'GENERIC—VERIFY: synchromesh rings use friction to match the ' +
    'speed of the gear and shaft before the dog teeth engage, so ' +
    'shifts are quiet when clutch release, oil and rings are ' +
    'healthy. A crunch on one gear only, worse when rushed or ' +
    'cold, points at that synchro or its oil — the oil spec and ' +
    'any repair procedure are manual-only for the exact gearbox.'),
  part('man-gl4-gl5', 'Gear oil GL-4 vs GL-5: never guess the specification',
    'زيت علبة السرعة GL-4 ولا GL-5 ما تخمنش',
    'GENERIC—VERIFY: GL-4 and GL-5 are different performance ' +
    'categories and GL-5 is NOT automatically an upgrade — its ' +
    'additives can attack yellow-metal synchro parts in some ' +
    'gearboxes, and viscosity matters as much as the GL class. ' +
    'Use only the exact specification and viscosity the manual ' +
    'states for the gearbox code; this guide supplies neither.'),
  part('man-oil-level', 'Oil level / filler plug concept',
    'مستوى الزيت وسدادة التعبئة',
    'GENERIC—VERIFY: many manual boxes set level by a filler/level ' +
    'plug with the car level, oil at a stated condition, filled ' +
    'until it just reaches the plug hole — but some are sealed, ' +
    'dipstick, or measured-volume designs. Loosen the filler plug ' +
    'BEFORE draining, and follow the manual procedure, spec and ' +
    'capacity for the exact box; never invent a quantity.'),
  part('man-linkage', 'Shift linkage and cables',
    'وصلات وكابلات تبديل السرعة',
    'GENERIC—VERIFY: rods or cables carry lever movement to the ' +
    'selector shaft; worn bushes, stretched/misadjusted cables, ' +
    'a loose bracket or an engine/gearbox mount letting the unit ' +
    'rock all cause vague, baulking or missed gears that mimic ' +
    'internal faults. Check linkage free play and adjustment per ' +
    'manual before condemning synchros.'),
  part('man-selector-faults', 'Selector faults: one gear vs all gears',
    'مشكل في سرعة وحدة ولا في الكل',
    'GENERIC—VERIFY: one gear crunching or jumping out suggests ' +
    'that gear synchro/dog teeth/fork; every gear hard suggests ' +
    'clutch drag, linkage, oil level/spec or mounts. Reverse ' +
    'crunching with a stationary car often means the input shaft ' +
    'is still being driven — clutch not fully releasing — rather ' +
    'than a reverse-gear fault. Diagnose the pattern first.'),
  part('man-jumps-out', 'Jumping out of gear concept',
    'السرعة كتخرج بوحدها',
    'GENERIC—VERIFY: worn dog teeth, a bent/worn selector fork, ' +
    'weak detents, excessive shaft end-float or the powertrain ' +
    'moving on broken mounts and pulling the linkage can all ' +
    'throw a gear out under load or on overrun. Note whether it ' +
    'happens on drive, coast, or bumps — that pattern separates ' +
    'internal wear from mount/linkage causes.'),
  part('man-whine', 'Gear whine vs bearing noise concept',
    'صفير التروس ولا صوت المحامل',
    'GENERIC—VERIFY: whine that follows road speed in one gear ' +
    'points at that gear pair; noise in all gears rising with ' +
    'road speed points at final drive or bearings; noise that ' +
    'changes with clutch pedal points at release/input bearings. ' +
    'Check oil level and condition first — low oil destroys ' +
    'bearings and gears quickly.'),
  part('man-oil-condition', 'Drained oil and magnet inspection',
    'شوف الزيت القديم والمغناطيس',
    'GENERIC—VERIFY: fine grey paste on a drain magnet can be ' +
    'normal wear; bright flakes, chunks, brass-coloured synchro ' +
    'debris or milky water-contaminated oil are not. Photograph ' +
    'and keep the evidence, check for leaks and breather blockage, ' +
    'and refill only with the manual specification and quantity ' +
    'for the exact gearbox code.'),
  part('man-breather-seals', 'Breather, seals and leak paths',
    'فتحة التنفس والتسريبات',
    'GENERIC—VERIFY: a blocked breather pressurises the casing ' +
    'when hot and pushes oil past shaft seals; common leak paths ' +
    'are driveshaft seals, selector shaft seal, casing joints and ' +
    'the drain/filler plugs. Clean, run, and re-inspect to find ' +
    'the true source — oil thrown by a driveshaft travels far ' +
    'from where it escaped.'),
  part('man-cold-shift', 'Stiff shifting when cold concept',
    'تبديل السرعة صعيب والطوموبيل باردة',
    'GENERIC—VERIFY: thick cold oil, wrong viscosity, low level ' +
    'or clutch drag all make the first shifts stiff or crunchy, ' +
    'improving as the box warms. If it stays bad hot, or one gear ' +
    'only is affected, suspect synchro wear or linkage. The ' +
    'correct viscosity/specification is manual-only — do not ' +
    '"fix" cold shift with a guessed thinner oil.')
];

/* ---------------- clutch ---------------- */

var CLUTCH = [
  part('clutch-wear-signs', 'Clutch wear signs: slip under load first',
    'علامات تآكل الديسك: الانزلاق تحت الحمل',
    'GENERIC—VERIFY: a worn clutch usually slips first at peak ' +
    'torque in a high gear — revs rise faster than road speed on ' +
    'a hill or full throttle, sometimes with a burnt smell. Use ' +
    'the slip calculator below with expected vs actual rpm at the ' +
    'same road speed; confirm on the road before stripping, and ' +
    'check for oil contamination as a cause, not just wear.'),
  part('clutch-bite-point', 'Bite point: high, low, and what it suggests',
    'نقطة الالتقاط ديال الديسك',
    'GENERIC—VERIFY: a bite point very high on the pedal can ' +
    'suggest a worn friction plate (self-adjusting mechanisms ' +
    'mask this on many cars); a bite point on the floor with ' +
    'crunching gears suggests the clutch is not fully releasing ' +
    '(hydraulics, cable, release mechanism). Compare with how ' +
    'the car was, and verify adjustment only per manual.'),
  part('clutch-hydraulic-cable', 'Hydraulic vs cable clutch operation',
    'الديسك بالهيدروليك ولا بالكابل',
    'GENERIC—VERIFY: cable systems need correct free play/' +
    'adjustment and a cable that is not fraying or stretching; ' +
    'hydraulic systems need fluid, no air, and sound master/' +
    'slave cylinders. A pedal that slowly sinks, or gears that ' +
    'engage worse hot, points at hydraulics; a notchy heavy ' +
    'pedal points at cable/routing or release mechanism.'),
  part('clutch-slave-master', 'Master and slave cylinders (incl. concentric slave)',
    'الأسطوانة الرئيسية والتابعة',
    'GENERIC—VERIFY: check for fluid loss, wet bellhousing, ' +
    'spongy pedal and air returning after bleeding. Many cars ' +
    'have a concentric slave cylinder inside the bellhousing ' +
    'combined with the release bearing — if the box comes off ' +
    'for a clutch, its condition and the manual guidance decide ' +
    'renewal; bleeding method is manual-only.'),
  part('clutch-dmf-signs', 'DMF dual-mass flywheel wear signs',
    'علامات تآكل الفولان المزدوج DMF',
    'GENERIC—VERIFY: a worn dual-mass flywheel can rattle at ' +
    'idle (changing with clutch pedal), judder on take-up, clunk ' +
    'on start/stop, or vibrate under load. Free-play and rock ' +
    'limits are maker-specific measurements — this guide gives ' +
    'no numbers. Judge the DMF whenever the clutch is replaced; ' +
    'a new clutch on a failed DMF judders again.'),
  part('clutch-dmf-no-machine', 'DMF: never machine/skim a dual-mass flywheel',
    'ما تخرطش الفولان المزدوج DMF أبدا',
    'GENERIC—VERIFY: generic caution — a DMF is a sprung, ' +
    'grease-filled assembly, not a solid flywheel: do not skim, ' +
    'machine, weld or wash it out with solvent. If its friction ' +
    'face or free play is beyond the maker limits, replace it ' +
    'as a unit per manual. Solid-flywheel conversion kits change ' +
    'damping and are a maker/kit decision, not a guess.'),
  part('clutch-release-bearing', 'Release bearing noise concept',
    'صوت محمل تحرير الديسك',
    'GENERIC—VERIFY: a whir/rumble that appears when the pedal ' +
    'is pressed and loads the bearing points at the release ' +
    'bearing; noise with pedal up that stops when pressed points ' +
    'more at gearbox input bearing or DMF. Riding the clutch ' +
    'pedal keeps the bearing loaded and wears it — check pedal ' +
    'free play and driver habit too.'),
  part('clutch-judder', 'Clutch judder on take-up',
    'اهتزاز عند الانطلاق بالديسك',
    'GENERIC—VERIFY: judder (shudder as the clutch bites) can be ' +
    'oil/contaminated or glazed friction plate, worn DMF, broken ' +
    'engine/gearbox mounts, uneven flywheel face, or a dragging ' +
    'release mechanism. Note cold vs hot and reverse vs first; ' +
    'fix mounts and oil leaks, not only the plate, or judder ' +
    'returns with the new clutch.'),
  part('clutch-slip-causes', 'Clutch slip causes beyond a worn plate',
    'أسباب انزلاق الديسك من غير التآكل',
    'GENERIC—VERIFY: oil from a crank rear seal or gearbox input ' +
    'seal on the friction plate, a weak/broken pressure plate, ' +
    'no pedal free play holding the clutch partly released, or a ' +
    'self-adjusting mechanism at its limit can all slip like a ' +
    'worn plate. Find and fix the oil source during the job — ' +
    'seal procedure and torques are manual-only.'),
  part('clutch-drag', 'Clutch drag: not fully releasing',
    'الديسك ما كيتحررش بالكامل',
    'GENERIC—VERIFY: drag makes first/reverse hard to engage at ' +
    'a standstill, gears crunch, and the car may creep with the ' +
    'pedal down. Causes: air/fluid faults, cable adjustment, ' +
    'warped plate, seized spigot/input splines, or release ' +
    'mechanism wear. Do not force gears — synchros pay for drag ' +
    'every shift until the cause is fixed.'),
  part('clutch-kit-thinking', 'Clutch job thinking: kit, DMF, seals, hydraulics',
    'تبديل الديسك: الطقم كامل والفحص',
    'GENERIC—VERIFY: labour is mostly gearbox removal, so judge ' +
    'the full set while apart: friction plate, pressure plate, ' +
    'release bearing/concentric slave, DMF condition, crank and ' +
    'input seals, fork/pivot wear, and mounts. Alignment, bolt ' +
    'torque/sequence and any self-adjusting-clutch tool procedure ' +
    'are manual-only for the exact car — never guessed here.')
];

/* ---------------- automatic gearbox ---------------- */

var AUTO = [
  part('auto-fluid-types', 'ATF / CVT / DCT fluids are NOT interchangeable',
    'زيوت الأوتوماتيك وCVT وDCT ماشي كيف كيف',
    'GENERIC—VERIFY: conventional automatic ATF, CVT fluid and ' +
    'DCT fluid are engineered for different friction and hardware ' +
    'needs and must never be substituted for each other, even if ' +
    'colour looks similar. The exact specification, capacity and ' +
    'procedure come only from the official manual for the exact ' +
    'gearbox code — this guide never supplies them.'),
  part('auto-level-temp', 'ATF level check is temperature-dependent (concept)',
    'مستوى زيت الأوتوماتيك كيتبدل مع الحرارة',
    'GENERIC—VERIFY: ATF expands with temperature, so many boxes ' +
    'set level at a specified fluid temperature, engine state and ' +
    'selector sequence, often read with a scan tool — a cold ' +
    'dipstick/plug check can badly over- or under-fill. The ' +
    'temperature window and sequence are manual-only; never copy ' +
    'them from another gearbox.'),
  part('auto-torque-converter', 'Torque converter concept and lock-up',
    'محول العزم وقفل الاقتران',
    'GENERIC—VERIFY: the converter couples engine to gearbox ' +
    'through fluid, multiplying torque at stall, and a lock-up ' +
    'clutch bridges it at cruise for economy. Shudder at light ' +
    'throttle cruise, overheating, or slip that feels like a ' +
    'manual clutch can implicate lock-up or its control — ' +
    'diagnose with fault codes and live data per manual.'),
  part('auto-mechatronics', 'Mechatronics / valve body concept',
    'وحدة الميكاترونيك والصمامات',
    'GENERIC—VERIFY: the mechatronics unit combines valve body, ' +
    'solenoids, sensors and often the control unit, metering ' +
    'pressure to clutches/brakes. Harsh, delayed or missing ' +
    'shifts can be pressure/solenoid/sensor faults, wiring, or ' +
    'low/contaminated fluid — read codes and adaptations before ' +
    'condemning the whole gearbox; internal work is manual-only.'),
  part('auto-limp-mode', 'Limp mode: fixed gear, warning, reduced power',
    'وضع الطوارئ: سرعة ثابتة وتحذير',
    'GENERIC—VERIFY: limp-home typically holds one gear, may ' +
    'limit engine torque, and lights a warning to protect the ' +
    'box. It is a symptom, not a diagnosis: low voltage, speed-' +
    'sensor disagreement, overheating, pressure faults and ' +
    'engine faults can all trigger it. Read codes in engine AND ' +
    'gearbox before clearing anything.'),
  part('auto-adaptation', 'Adaptation / relearn concept — scan tool',
    'تكيف علبة السرعة كيحتاج جهاز تشخيص',
    'GENERIC—VERIFY: control units adapt clutch pressures and ' +
    'shift timing to wear and fluid condition. After fluid, ' +
    'mechatronics, clutch or gearbox work, many makers require ' +
    'an adaptation reset and a defined relearn drive with a scan ' +
    'tool — procedure and conditions are manual-only. Randomly ' +
    'resetting adaptations can make a worn box shift worse.'),
  part('auto-harsh-shifts', 'Harsh or delayed shifts: pattern thinking',
    'تبديل قاصح ولا متأخر في الأوتوماتيك',
    'GENERIC—VERIFY: note cold vs hot, which shift, throttle ' +
    'load, and whether delay is engagement (P/R/D) or a gear ' +
    'change. Check fluid level/spec/condition, battery voltage, ' +
    'engine running faults and mounts first — a misfiring engine ' +
    'or broken mount feels like a gearbox fault. Then codes and ' +
    'live data per manual.'),
  part('auto-no-drive', 'No drive / loss of drive concept',
    'الطوموبيل ما كتمشيش في الأوتوماتيك',
    'GENERIC—VERIFY: no drive in D/R can be low fluid from a ' +
    'leak, selector/cable not actually engaging, a failed pump/' +
    'converter, broken driveshaft/CV, or electronic limp with a ' +
    'protective neutral. Check the simple path first: fluid, ' +
    'selector indication vs lever, driveshafts turning, codes. ' +
    'Do not rev it in gear hoping it catches.'),
  part('auto-fluid-condition', 'ATF condition: colour, smell, debris',
    'حالة زيت الأوتوماتيك والرائحة',
    'GENERIC—VERIFY: dark, burnt-smelling fluid with friction ' +
    'debris suggests overheating/slipping clutches; milky fluid ' +
    'suggests coolant contamination from a cooler — fix the ' +
    'cooler and follow the manual flush procedure, because ' +
    'coolant destroys friction material. Fresh fluid alone does ' +
    'not repair worn clutches, and the wrong spec makes it worse.'),
  part('auto-cooler-overheat', 'Overheating and the ATF cooler',
    'سخونية علبة الأوتوماتيك والمبرد',
    'GENERIC—VERIFY: towing, slipping clutches, blocked cooler ' +
    'lines or low fluid overheat ATF and age it fast; many boxes ' +
    'log overheat events and enter protection. Check cooler flow/' +
    'condition and leaks, and whether the radiator cooler is ' +
    'contaminating fluid with coolant. Temperature limits and ' +
    'procedures are manual-only.')
];

/* ---------------- CVT & DCT ---------------- */

var CVT_DCT = [
  part('cvt-belt-chain', 'CVT belt/chain and pulley concept',
    'حزام ولا سلسلة CVT والبكرات',
    'GENERIC—VERIFY: a CVT varies ratio continuously by moving ' +
    'pulleys against a steel belt or chain under high clamping ' +
    'pressure. It needs the exact CVT fluid for friction/' +
    'clamping behaviour — wrong fluid can cause slip and destroy ' +
    'pulleys. Spec, level procedure and any calibration are ' +
    'manual-only for the exact unit.'),
  part('cvt-judder', 'CVT judder / shudder on take-up',
    'اهتزاز CVT عند الانطلاق',
    'GENERIC—VERIFY: judder pulling away can be start-clutch or ' +
    'torque-converter lock-up behaviour, degraded/incorrect ' +
    'fluid, or control adaptation — and some designs have known ' +
    'maker procedures. Check fluid history/spec first and read ' +
    'codes; do not add generic additives or ATF to a CVT.'),
  part('cvt-fluid-critical', 'CVT fluid is critical, not "lifetime" by guess',
    'زيت CVT حساس بزاف',
    'GENERIC—VERIFY: CVT fluid condition directly affects ' +
    'clamping and wear; "sealed for life" claims depend on maker ' +
    'schedule and use. Follow the manual interval/spec for the ' +
    'exact unit, keep everything surgically clean, and set level ' +
    'only by the stated temperature procedure.'),
  part('cvt-behaviour', 'CVT driving feel: revs hold, speed climbs',
    'إحساس قيادة CVT: الدورات ثابتة',
    'GENERIC—VERIFY: engine revs rising and holding while speed ' +
    'climbs smoothly is normal CVT behaviour, not clutch slip; ' +
    'many simulate stepped gears under hard acceleration. Judge ' +
    'faults by judder, whine, delay, warning lamps and codes — ' +
    'not by expecting conventional shift steps.'),
  part('dct-dry-wet', 'DCT/DSG dry vs wet clutch concept',
    'DCT بالديسك الجاف ولا المبلل',
    'GENERIC—VERIFY: dry-clutch DCTs run clutches in air like a ' +
    'manual (often two oil circuits: gear oil plus mechatronics ' +
    'fluid); wet-clutch DCTs run clutches in oil with one ' +
    'specified DCT fluid and filter service. Which design, which ' +
    'fluids and which intervals are manual-only — never assume ' +
    'from the badge on the car.'),
  part('dct-creep-judder', 'DCT creep, judder and clutch wear',
    'زحف واهتزاز DCT وتآكل الديسك',
    'GENERIC—VERIFY: a DCT creeps by slipping a clutch, so long ' +
    'creeping in traffic heats dry clutches; judder, delayed ' +
    'take-up or slip can be clutch wear, adaptation, or ' +
    'mechatronics pressure faults. Clutch measurement/adaptation ' +
    'needs a scan tool and maker limits — this guide gives none.'),
  part('dct-mechatronics', 'DCT mechatronics and accumulator concept',
    'ميكاترونيك DCT ومجمع الضغط',
    'GENERIC—VERIFY: many DCTs use a hydraulic accumulator and ' +
    'pump to move forks and clutches; pressure loss, pump or ' +
    'solenoid faults cause missing gears, limp mode or no drive, ' +
    'sometimes with fluid leaks. High stored pressure is a safety ' +
    'issue — depressurise and repair only per the official ' +
    'manual for the exact unit.'),
  part('dct-fluid-service', 'DCT fluid/filter service concept',
    'صيانة زيت وفلتر DCT',
    'GENERIC—VERIFY: wet DCTs typically have a fluid and filter ' +
    'service at maker intervals with temperature-controlled ' +
    'level setting; dry DCTs still have gear/mechatronics fluids ' +
    'with their own specs. Use only the exact specification and ' +
    'procedure from the manual — DCT fluid is not ATF and not ' +
    'manual gear oil by default.')
];

/* ---------------- driveline ---------------- */

var DRIVELINE = [
  part('drive-transfer-case', 'Transfer case (4x4) concept',
    'علبة التحويل ديال الدفع الرباعي',
    'GENERIC—VERIFY: a transfer case splits drive front/rear, ' +
    'often with high/low range and a centre differential or ' +
    'clutch pack. It has its own oil spec/level, chain or gears, ' +
    'and actuator faults that mimic gearbox problems. Wind-up ' +
    'on tight turns can be a locked centre diff on tarmac — ' +
    'follow the manual for mode use and oil specification.'),
  part('drive-differential', 'Differential concept and oil',
    'الديفيرونسيال وزيتو',
    'GENERIC—VERIFY: the differential lets left/right (or front/' +
    'rear) wheels turn at different speeds; open, limited-slip ' +
    'and electronic types behave and are serviced differently, ' +
    'and some need specific oil/additive per manual. Whine on ' +
    'drive vs coast, clunks on take-up, and metal in the oil ' +
    'point to gear/bearing wear — level and spec first.'),
  part('drive-propshaft', 'Propshaft, UJs and centre bearing',
    'عمود النقل والمفاصل والمحمل الوسطي',
    'GENERIC—VERIFY: worn universal joints, a collapsed centre ' +
    'bearing rubber, lost balance weights or incorrect phasing ' +
    'cause vibration that rises with road speed and clunks on ' +
    'take-up. Mark flange positions before removal, support the ' +
    'shaft (never let it hang on a joint), and follow manual ' +
    'torques — a dropped propshaft is dangerous.'),
  part('drive-4x4-tyres', '4x4 / AWD tyre matching caution',
    'مقاسات العجلات في الدفع الرباعي',
    'GENERIC—VERIFY: many AWD systems need matched tyre sizes ' +
    'and similar tread depths on all wheels; one new tyre with ' +
    'three worn ones forces the centre coupling/differential to ' +
    'slip constantly and can overheat or wear it. Check sizes, ' +
    'pressures and depths before diagnosing driveline judder — ' +
    'maker tolerance is manual-only.'),
  part('drive-cv-joints', 'Driveshaft CV joints: click vs vibration',
    'مفاصل الكاردان CV: طقطقة واهتزاز',
    'GENERIC—VERIFY: an outer CV joint typically clicks on full ' +
    'lock turns; an inner joint more often vibrates/shudders ' +
    'under acceleration. Play, torn boots and lost grease kill ' +
    'joints. Confirm by lock-to-lock slow turns and load tests, ' +
    'and check wheel bearing and mounts before replacing shafts.'),
  part('drive-cv-boots', 'CV boots: catch splits before the joint dies',
    'أغطية مفاصل CV والشقوق',
    'GENERIC—VERIFY: a split boot flings grease out and lets ' +
    'grit/water in — a joint caught early with clean grease and ' +
    'a new boot can live; a clicking, dry joint cannot be saved ' +
    'by a boot. Use the correct grease type/quantity and clamp ' +
    'method per manual/kit; generic grease guesses shorten life.'),
  part('drive-mounts', 'Gearbox and engine mounts',
    'حوامل المحرك وعلبة السرعة',
    'GENERIC—VERIFY: collapsed or torn mounts let the powertrain ' +
    'rock, causing clunks on take-up, judder, gear lever movement, ' +
    'linkage/cable strain and exhaust/driveshaft misalignment. ' +
    'Inspect rubber, hydraulic mount leaks and bolt tightness ' +
    'per manual; some mounts are vacuum/electronically controlled ' +
    'and log faults.'),
  part('drive-clunk-backlash', 'Take-up clunk and backlash thinking',
    'طقطقة عند الانطلاق والخلوص',
    'GENERIC—VERIFY: a clunk taking up drive can be mount ' +
    'movement, CV/UJ play, differential backlash, DMF wear or ' +
    'splines — isolate by loading the driveline gently in gear ' +
    'against the brake (safely, per manual) and inspecting each ' +
    'joint. Some backlash is normal; maker limits are ' +
    'manual-only, so compare and measure, do not guess.'),
  part('drive-shaft-seals', 'Driveshaft seals and oil loss',
    'تسريب زيت من جوانب أعمدة النقل',
    'GENERIC—VERIFY: a leaking driveshaft seal lowers gearbox/' +
    'differential oil until bearings and gears suffer, and flung ' +
    'oil contaminates brakes and boots. Check shaft surface, ' +
    'seal seating depth and breather before blaming the new seal; ' +
    'refill only with manual spec/level procedure for the unit.')
];

/* ---------------- fault checklist ---------------- */

function fault(id, en, darija, cause, next) {
  return { id: id, en: en, darija: darija, cause: cause, next: next };
}

var FAULTS = [
  fault('fault-crunch-gear', 'Crunch into one gear (manual)',
    'طحن عند تعشيق سرعة وحدة',
    'Likely that gear synchromesh worn, wrong/low oil, or clutch ' +
    'drag making every shift work harder (generic).',
    'Check clutch release and oil level/spec history, test slow ' +
    'vs rushed shifts cold and hot, inspect linkage; internal ' +
    'repair only per manual for the exact gearbox.'),
  fault('fault-jumps-out', 'Jumps out of gear under load/coast',
    'السرعة كتخرج تحت الحمل',
    'Likely worn dog teeth/fork/detent, shaft end-float, or ' +
    'powertrain movement on mounts pulling linkage (generic).',
    'Note drive vs coast vs bumps, inspect mounts and linkage ' +
    'adjustment first, check oil and debris; do not hold it in ' +
    'gear by hand as a fix.'),
  fault('fault-clutch-slip', 'Clutch slip: revs rise, speed does not',
    'انزلاق الديسك: الدورات كتطلع والسرعة لا',
    'Likely worn/contaminated friction plate, weak pressure ' +
    'plate, oil leak onto clutch, or no pedal free play ' +
    '(generic).',
    'Confirm with slip % at peak torque in a high gear, check ' +
    'free play and bellhousing oil, plan kit + DMF/seal ' +
    'inspection; avoid slipping it further.'),
  fault('fault-judder-takeup', 'Judder / shudder on take-up',
    'اهتزاز عند الانطلاق',
    'Likely DMF wear, contaminated/glazed clutch, broken mounts, ' +
    'CVT/DCT clutch or lock-up behaviour depending on type ' +
    '(generic).',
    'Identify gearbox type first, note cold/hot and gear, check ' +
    'mounts and codes/adaptations; do not replace a clutch ' +
    'without judging DMF and oil leaks.'),
  fault('fault-whine', 'Whine rising with road speed',
    'صفير كيزيد مع السرعة',
    'Likely gear pair, final drive or bearing wear, often after ' +
    'low/wrong oil (generic). One gear only vs all gears is the ' +
    'key split.',
    'Check oil level/condition and leaks, road-test gear by gear ' +
    'and drive vs coast, rule out wheel bearings by cornering ' +
    'load change.'),
  fault('fault-no-drive-auto', 'Automatic: no drive in D/R',
    'الأوتوماتيك ما كيمشيش',
    'Likely low fluid/leak, selector not engaging, pump/converter ' +
    'fault, broken CV/driveshaft, or protective limp neutral ' +
    '(generic).',
    'Check fluid, selector indication, driveshafts, battery ' +
    'voltage and fault codes; do not rev in gear — tow per ' +
    'manual instructions.'),
  fault('fault-harsh-shifts', 'Harsh / delayed / flaring shifts (auto/DCT)',
    'تبديل قاصح ولا متأخر ولا منزلق',
    'Likely fluid level/spec/condition, pressure/solenoid or ' +
    'adaptation faults, engine running fault, or mounts ' +
    '(generic). Flaring = revs rise between gears.',
    'Record cold/hot, which shift and load; check fluid history, ' +
    'voltage, engine codes and mounts before internal work; ' +
    'adaptation only per manual with scan tool.'),
  fault('fault-leak', 'Gearbox / driveline oil leak',
    'تسريب زيت علبة السرعة',
    'Likely shaft/selector seals, casing joint, plugs, cooler ' +
    'lines, or breather blockage pressurising the casing ' +
    '(generic). Level loss kills boxes quietly.',
    'Clean, run, re-inspect to find source; check breather; ' +
    'refill only manual spec/level; fix before level drops — ' +
    'never just top up forever.'),
  fault('fault-hard-first-reverse', 'Hard first/reverse at standstill',
    'السرعة الأولى والخلفية صعاب في الوقوف',
    'Likely clutch drag: hydraulics/air, cable adjustment, ' +
    'warped plate or seized splines keeping input shaft turning ' +
    '(generic).',
    'Test creep with pedal down, check pedal feel/free play and ' +
    'fluid; do not force gears — synchros and dogs take the ' +
    'damage.'),
  fault('fault-limp-mode', 'Limp mode / gearbox warning lamp',
    'وضع الطوارئ وضوء تحذير علبة السرعة',
    'Protective fixed-gear strategy triggered by sensor, ' +
    'pressure, temperature, voltage or engine faults (generic).',
    'Read engine + gearbox codes and live data before clearing; ' +
    'check voltage, fluid and cooling; drive gently only as the ' +
    'manual allows.'),
  fault('fault-cv-click', 'Clicking on full-lock turns',
    'طقطقة في الدوران الكامل',
    'Likely worn outer CV joint, usually after boot split and ' +
    'grease loss (generic).',
    'Slow full-lock circles both ways, inspect boots/grease and ' +
    'play; a clicking joint needs replacement, not just a boot.'),
  fault('fault-vibration-load', 'Vibration under acceleration',
    'اهتزاز تحت التسارع',
    'Likely inner CV joint, propshaft UJ/centre bearing, mounts, ' +
    'or DMF — load-dependent, unlike wheel balance (generic).',
    'Compare coast vs drive at same speed, inspect joints, ' +
    'mounts and shaft; check tyre matching on AWD before ' +
    'condemning the driveline.')
];

/* ---------------- checklist ---------------- */

function check(id, en, darija) {
  return { id: id, en: en, darija: darija };
}

var CHECKS = [
  check('check-gearbox-code', 'Exact gearbox code identified from car/manual',
    'رمز علبة السرعة معروف بالضبط'),
  check('check-oil-spec', 'Oil spec/capacity confirmed in official manual',
    'نوع وكمية الزيت من الدليل الرسمي'),
  check('check-level-procedure', 'Level procedure + temperature followed (auto)',
    'طريقة المستوى والحرارة متبعة'),
  check('check-leaks-found', 'Leaks and breather checked, source found',
    'التسريبات وفتحة التنفس متشافين'),
  check('check-mounts', 'Engine/gearbox mounts inspected',
    'حوامل المحرك والعلبة متشافين'),
  check('check-linkage', 'Linkage/cables/selector adjustment checked',
    'الوصلات والكابلات متشافين'),
  check('check-clutch-release', 'Clutch release, bite point, free play checked',
    'تحرير الديسك ونقطة الالتقاط متشافين'),
  check('check-dmf-judged', 'DMF judged (never machined) if clutch done',
    'الفولان المزدوج متشاف وما تخرطش'),
  check('check-cv-boots', 'CV boots/joints and propshaft checked',
    'أغطية ومفاصل CV متشافين'),
  check('check-codes', 'Fault codes read (engine + gearbox), not just cleared',
    'أكواد الأعطال مقروءة ماشي غير ممسوحة'),
  check('check-adaptation', 'Adaptation/relearn done per manual if required',
    'التكيف معمول حسب الدليل'),
  check('check-road-test', 'Road test: all gears, hot + cold, no slip/judder',
    'تجربة الطريق: كل السرعات بلا انزلاق')
];

/* ---------------- safety ---------------- */

var SAFETY = [
  { id: 'safety-generic', darija: 'النوع والكمية والعزم غير من الدليل الرسمي',
    en: 'Oil specification/capacity, level temperature, torques, ' +
      'adaptation and procedures only from the official manual ' +
      'for the exact gearbox code — this guide is GENERIC—VERIFY, ' +
      'not OEM.' },
  { id: 'safety-support', darija: 'سند الطوموبيل مزيان قبل ما تخدم تحتها',
    en: 'Support the car properly on stands on solid ground, ' +
      'wheels chocked, never rely on a jack alone — gearboxes ' +
      'are heavy and the car must not move with shafts removed ' +
      'or the parking brake released.' },
  { id: 'safety-hot-atf', darija: 'زيت الأوتوماتيك سخون كيحرق',
    en: 'ATF and gearbox casings get hot enough to burn; level ' +
      'checks on a running engine put hands near belts, fans and ' +
      'exhaust. Follow the manual sequence exactly, keep clear of ' +
      'moving parts, and never open a hot pressurised system ' +
      'guessing.' },
  { id: 'safety-tow-auto', darija: 'ما تجرش الأوتوماتيك والعجلات على الأرض',
    en: 'Never tow an automatic/CVT/DCT with driven wheels on ' +
      'the ground unless the manual explicitly allows it (speed/' +
      'distance limits) — without engine-driven lubrication the ' +
      'box can be destroyed. GENERIC—VERIFY: flatbed or driven ' +
      'wheels lifted is the safe default.' },
  { id: 'safety-fluids-not-mix', darija: 'ما تخلطش زيوت علب السرعة المختلفة',
    en: 'ATF, CVT fluid, DCT fluid and manual gear oil are not ' +
      'interchangeable, and GL-5 is not automatically an upgrade ' +
      'over GL-4. Wrong fluid can ruin synchros, clutches or ' +
      'pulleys — spec only from the manual for the gearbox code.' },
  { id: 'safety-heavy-box', darija: 'علبة السرعة ثقيلة استعمل رافعة مناسبة',
    en: 'Use a transmission jack/support and help for gearbox ' +
      'removal; never catch a falling box, keep fingers clear of ' +
      'bellhousing edges, and support the engine when its mount ' +
      'or the gearbox crossmember comes off.' },
  { id: 'safety-pressure', darija: 'ضغط هيدروليكي مخزن في بعض العلب',
    en: 'Some DCT/mechatronics units store high hydraulic ' +
      'pressure even with the engine off. Depressurise and open ' +
      'only by the official manual procedure for the exact unit.' },
  { id: 'safety-road-test', darija: 'جرب في بلاصة آمنة وراقب التسريب',
    en: 'After work: prove every gear (cold and hot), check for ' +
      'leaks and warning lamps, recheck level by the manual ' +
      'procedure, and tell the driver plainly if limp mode, slip ' +
      'or no-drive faults remain — do not send it out hoping.' }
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

function inRange(v, lo, hi) {
  var n = parseNum(v);
  if (n == null || n < lo || n > hi) return null;
  return n;
}

/* overallRatio(gearRatio, finalDrive) = gear x final drive.
   Ratios are user-entered from the manual/data for the exact box;
   this guide supplies none. Null for junk/zero/out of range. */
function overallRatio(gearRatio, finalDrive) {
  var g = inRange(gearRatio, 0.1, 12);
  var f = inRange(finalDrive, 0.5, 12);
  if (g == null || f == null) return null;
  return round3(g * f);
}

/* tyreCircumferenceM(diameterMm) = pi x diameter, in metres.
   Diameter is user-measured/entered (loaded radius differs —
   GENERIC—VERIFY). Null for junk/out of range. */
function tyreCircumferenceM(diameterMm) {
  var d = inRange(diameterMm, 300, 1200);
  if (d == null) return null;
  return round3(Math.PI * d / 1000);
}

function tyreDiameterMm(circumferenceM) {
  var c = inRange(circumferenceM, 0.9, 3.8);
  if (c == null) return null;
  return round1(c * 1000 / Math.PI);
}

/* roadSpeedKmh(rpm, overall, tyreCircM):
   wheel rpm = engine rpm / overall ratio;
   km/h = wheel rpm x circumference(m) x 60 / 1000. */
function roadSpeedKmh(rpm, overall, tyreCircM) {
  var r = inRange(rpm, 0, 15000);
  var o = inRange(overall, 0.1, 100);
  var c = inRange(tyreCircM, 0.9, 3.8);
  if (r == null || o == null || c == null) return null;
  return round1((r / o) * c * 60 / 1000);
}

function roadSpeedFromDiameterKmh(rpm, overall, diameterMm) {
  var c = tyreCircumferenceM(diameterMm);
  if (c == null) return null;
  return roadSpeedKmh(rpm, overall, c);
}

/* rpmAtSpeed(speedKmh, overall, tyreCircM): inverse of roadSpeedKmh. */
function rpmAtSpeed(speedKmh, overall, tyreCircM) {
  var v = inRange(speedKmh, 0, 400);
  var o = inRange(overall, 0.1, 100);
  var c = inRange(tyreCircM, 0.9, 3.8);
  if (v == null || o == null || c == null) return null;
  return round1((v * 1000 / 60 / c) * o);
}

function rpmAtSpeedFromDiameter(speedKmh, overall, diameterMm) {
  var c = tyreCircumferenceM(diameterMm);
  if (c == null) return null;
  return rpmAtSpeed(speedKmh, overall, c);
}

/* upshiftRpm(rpm, ratioFrom, ratioTo): engine rpm after an upshift
   at the same road speed = rpm x ratioTo / ratioFrom. Ratios may
   be gear ratios or overall ratios (final drive cancels). */
function upshiftRpm(rpm, ratioFrom, ratioTo) {
  var r = inRange(rpm, 0, 15000);
  var a = inRange(ratioFrom, 0.1, 100);
  var b = inRange(ratioTo, 0.1, 100);
  if (r == null || a == null || b == null) return null;
  return round1(r * b / a);
}

/* rpmDrop(rpm, ratioFrom, ratioTo) -> {fromRpm, toRpm, dropRpm,
   dropPct} or null. dropRpm/dropPct are negative on a downshift
   (ratioTo > ratioFrom) — reported honestly, not clamped. */
function rpmDrop(rpm, ratioFrom, ratioTo) {
  var r = inRange(rpm, 0, 15000);
  var to = upshiftRpm(rpm, ratioFrom, ratioTo);
  if (r == null || to == null) return null;
  var drop = round1(r - to);
  return {
    fromRpm: round1(r), toRpm: to, dropRpm: drop,
    dropPct: r > 0 ? round1(drop / r * 100) : 0,
    note: 'GENERIC—VERIFY: same road speed, ratios as entered. ' +
      'Real rpm also depends on clutch/converter slip and tyre ' +
      'loaded radius.'
  };
}

/* clutchSlipPct(expectedRpm, actualRpm): % by which actual engine
   rpm exceeds the rpm expected for that road speed/gear with no
   slip. Clamped 0..100; actual below expected = 0 (no slip). */
function clutchSlipPct(expectedRpm, actualRpm) {
  var e = inRange(expectedRpm, 1, 15000);
  var a = inRange(actualRpm, 0, 20000);
  if (e == null || a == null) return null;
  var pct = (a - e) / e * 100;
  if (pct < 0) pct = 0;
  if (pct > 100) pct = 100;
  return round1(pct);
}

/* clutchSlipFromSpeedPct(expectedSpeedKmh, actualSpeedKmh):
   % road speed missing vs expected at that rpm/gear. Clamped
   0..100. */
function clutchSlipFromSpeedPct(expectedSpeedKmh, actualSpeedKmh) {
  var e = inRange(expectedSpeedKmh, 1, 400);
  var a = inRange(actualSpeedKmh, 0, 400);
  if (e == null || a == null) return null;
  var pct = (e - a) / e * 100;
  if (pct < 0) pct = 0;
  if (pct > 100) pct = 100;
  return round1(pct);
}

/* wheelTorqueNm(engineNm, overall, efficiencyPct):
   engine torque x overall ratio x efficiency. Efficiency is
   USER-ENTERED (no default invented here): omitted/junk = null. */
function wheelTorqueNm(engineNm, overall, efficiencyPct) {
  var t = inRange(engineNm, 0, 3000);
  var o = inRange(overall, 0.1, 100);
  var eff = inRange(efficiencyPct, 1, 100);
  if (t == null || o == null || eff == null) return null;
  return round1(t * o * eff / 100);
}

/* gearingBreakdown({rpm, gearRatio, finalDrive, tyreCircM |
   tyreDiameterMm, speedKmh}) -> combined result or null when the
   core inputs are missing/junk. speedKmh optional: rpmAtSpeed is
   null when omitted. */
function gearingBreakdown(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  var overall = overallRatio(input.gearRatio, input.finalDrive);
  var circ = parseNum(input.tyreCircM);
  if (circ == null) circ = tyreCircumferenceM(input.tyreDiameterMm);
  else circ = inRange(circ, 0.9, 3.8);
  var rpm = inRange(input.rpm, 0, 15000);
  if (overall == null || circ == null || rpm == null) return null;
  var speed = roadSpeedKmh(rpm, overall, circ);
  var atSpeed = input.speedKmh === undefined ? null
    : rpmAtSpeed(input.speedKmh, overall, circ);
  return {
    gearRatio: round3(parseNum(input.gearRatio)),
    finalDrive: round3(parseNum(input.finalDrive)),
    overallRatio: overall,
    tyreCircM: round3(circ),
    rpm: round1(rpm),
    roadSpeedKmh: speed,
    rpmAtSpeed: atSpeed,
    note: 'GENERIC—VERIFY: ratios and tyre size as entered; ' +
      'loaded tyre radius, clutch/converter slip and speedo ' +
      'error change real values.'
  };
}

/* ---------------- state (local only) ---------------- */

var CHECK_BY_ID = {};
CHECKS.forEach(function (c) { CHECK_BY_ID[c.id] = c; });

function emptyState() {
  return {
    version: 1,
    gearRatio: null, finalDrive: null, rpm: null,
    tyreCircM: null, tyreDiameterMm: null, speedKmh: null,
    ratioFrom: null, ratioTo: null,
    expectedRpm: null, actualRpm: null,
    engineTorqueNm: null, efficiencyPct: null,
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
  out.gearRatio = cleanRange(raw.gearRatio, 0.1, 12);
  out.finalDrive = cleanRange(raw.finalDrive, 0.5, 12);
  out.rpm = cleanRange(raw.rpm, 0, 15000);
  out.tyreCircM = cleanRange(raw.tyreCircM, 0.9, 3.8);
  out.tyreDiameterMm = cleanRange(raw.tyreDiameterMm, 300, 1200);
  out.speedKmh = cleanRange(raw.speedKmh, 0, 400);
  out.ratioFrom = cleanRange(raw.ratioFrom, 0.1, 100);
  out.ratioTo = cleanRange(raw.ratioTo, 0.1, 100);
  out.expectedRpm = cleanRange(raw.expectedRpm, 0, 15000);
  out.actualRpm = cleanRange(raw.actualRpm, 0, 20000);
  out.engineTorqueNm = cleanRange(raw.engineTorqueNm, 0, 3000);
  out.efficiencyPct = cleanRange(raw.efficiencyPct, 0, 100);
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
  var overall = overallRatio(s.gearRatio, s.finalDrive);
  var circ = s.tyreCircM != null ? s.tyreCircM
    : tyreCircumferenceM(s.tyreDiameterMm);
  var speed = (s.rpm == null || overall == null || circ == null)
    ? null : roadSpeedKmh(s.rpm, overall, circ);
  var rpmAt = (s.speedKmh == null || overall == null || circ == null)
    ? null : rpmAtSpeed(s.speedKmh, overall, circ);
  var drop = (s.rpm == null) ? null : rpmDrop(s.rpm, s.ratioFrom, s.ratioTo);
  var slip = clutchSlipPct(s.expectedRpm, s.actualRpm);
  var torque = wheelTorqueNm(s.engineTorqueNm, overall, s.efficiencyPct);
  var lines = [];
  lines.push('MecanoData — Gearbox & clutch (GENERIC—VERIFY — NOT OEM)');
  lines.push('Oil specification/capacity, level temperature, ' +
    'torques, adaptation and procedures only from the official ' +
    'manual for the exact gearbox code.');
  lines.push('');
  lines.push('Overall ratio: ' + (overall == null
    ? '— enter gear ratio and final drive (manual/data values)'
    : overall + ' (gear ' + s.gearRatio + ' × final drive ' +
      s.finalDrive + ')'));
  lines.push('Road speed: ' + (speed == null
    ? '— enter rpm, ratios and tyre circumference/diameter'
    : speed + ' km/h at ' + s.rpm + ' rpm (tyre circumference ' +
      circ + ' m)'));
  lines.push('Rpm at speed: ' + (rpmAt == null
    ? '— enter speed, ratios and tyre size'
    : rpmAt + ' rpm at ' + s.speedKmh + ' km/h'));
  lines.push('Upshift rpm: ' + (drop == null
    ? '— enter rpm, ratio from and ratio to'
    : drop.fromRpm + ' → ' + drop.toRpm + ' rpm (drop ' +
      drop.dropRpm + ' rpm, ' + drop.dropPct + '%)'));
  lines.push('Clutch slip: ' + (slip == null
    ? '— enter expected and actual rpm at same road speed'
    : slip + '% (expected ' + s.expectedRpm + ' rpm, actual ' +
      s.actualRpm + ' rpm)'));
  lines.push('Wheel torque (generic): ' + (torque == null
    ? '— enter engine Nm, ratios and YOUR efficiency %'
    : torque + ' Nm (' + s.engineTorqueNm + ' Nm × overall ' +
      overall + ' × ' + s.efficiencyPct + '% efficiency)'));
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
  MANUAL.forEach(function (it) { push('manual', it, it.en + ' ' + it.note); });
  CLUTCH.forEach(function (it) { push('clutch', it, it.en + ' ' + it.note); });
  AUTO.forEach(function (it) { push('auto', it, it.en + ' ' + it.note); });
  CVT_DCT.forEach(function (it) { push('cvt-dct', it, it.en + ' ' + it.note); });
  DRIVELINE.forEach(function (it) { push('driveline', it, it.en + ' ' + it.note); });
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
    var raw = lsRaw(TRANS_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(TRANS_KEY, JSON.stringify(sanitizeState(state)));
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
  return '<div class="card" data-trans21-item="' + esc(it.id) + '">' +
    '<p><strong>' + esc(it.en) + '</strong></p>' + darijaHtml(it.darija) +
    bodyHtml + '</div>';
}

function noteCards(list) {
  return list.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');
}

/* renderTrans21(el) — parent integrates the tab; defensive, local only. */
function renderTrans21(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var faultHtml = FAULTS.map(function (it) {
    return cardHtml(it,
      '<p class="muted"><strong>Likely cause:</strong> ' + esc(it.cause) +
      '</p><p class="muted"><strong>Next check:</strong> ' + esc(it.next) +
      '</p>');
  }).join('');

  var checkHtml = CHECKS.map(function (it) {
    return '<div class="card" data-trans21-item="' + esc(it.id) + '">' +
      '<label><input type="checkbox" data-trans21-check="' + esc(it.id) +
      '"' + (state.checks[it.id] ? ' checked' : '') + '> <strong>' +
      esc(it.en) + '</strong></label>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (it) {
    return '<div class="card" data-trans21-item="' + esc(it.id) + '">' +
      '<p>⚠️ ' + esc(it.en) + '</p>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  function numInput(field, label, value, ph) {
    return '<label>' + label +
      '<input type="number" inputmode="decimal" step="0.01" ' +
      'data-trans21-field="' + field + '" value="' +
      esc(value == null ? '' : value) + '" placeholder="' + ph +
      '"></label>';
  }

  el.innerHTML =
    '<div class="card"><h3>🔩 Gearbox &amp; clutch</h3>' +
    '<p><span class="badge warnb">GENERIC—VERIFY — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Generic gearbox/clutch guide only — not OEM ' +
    'data. <strong>Oil specification/capacity, level temperature, ' +
    'torques, adaptation and procedures only from the official ' +
    'manual for the exact gearbox code.</strong> ' +
    'Saved on this device only.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-trans21-search placeholder="e.g. DMF, judder, الديسك">' +
    '</label>' +
    '<p class="muted" data-trans21-msg role="status" ' +
    'aria-live="polite"></p></div>' +

    '<div class="card"><h3>🧮 Calculators</h3>' +
    '<p class="muted">Ratios, tyre size and efficiency are YOUR ' +
    'entered values from the manual/data — this guide invents ' +
    'none. Overall ratio = gear × final drive.</p><div class="row">' +
    numInput('gearRatio', 'Gear ratio', state.gearRatio, 'e.g. 3.6') +
    numInput('finalDrive', 'Final drive', state.finalDrive, 'e.g. 4.1') +
    numInput('rpm', 'Engine rpm', state.rpm, 'e.g. 3000') +
    '</div><div class="row">' +
    numInput('tyreCircM', 'Tyre circumference (m)', state.tyreCircM,
      'e.g. 2.0') +
    numInput('tyreDiameterMm', 'or tyre diameter (mm)',
      state.tyreDiameterMm, 'e.g. 650') +
    numInput('speedKmh', 'Road speed (km/h)', state.speedKmh, 'e.g. 100') +
    '</div><p data-trans21-gearing-result></p>' +
    '<p class="muted">Rpm drop on upshift at the same road speed ' +
    '(gear ratios or overall ratios — final drive cancels).</p>' +
    '<div class="row">' +
    numInput('ratioFrom', 'Ratio from', state.ratioFrom, 'e.g. 2.0') +
    numInput('ratioTo', 'Ratio to', state.ratioTo, 'e.g. 1.4') +
    '</div><p data-trans21-drop-result></p>' +
    '<p class="muted">Clutch slip %: expected rpm for that speed/' +
    'gear vs actual rpm.</p><div class="row">' +
    numInput('expectedRpm', 'Expected rpm', state.expectedRpm, 'e.g. 3000') +
    numInput('actualRpm', 'Actual rpm', state.actualRpm, 'e.g. 3300') +
    '</div><p data-trans21-slip-result></p>' +
    '<p class="muted">Wheel torque = engine Nm × overall ratio × ' +
    'YOUR efficiency % (no default assumed).</p><div class="row">' +
    numInput('engineTorqueNm', 'Engine torque (Nm)',
      state.engineTorqueNm, 'e.g. 200') +
    numInput('efficiencyPct', 'Efficiency (%)', state.efficiencyPct,
      'your value') +
    '</div><p data-trans21-torque-result></p></div>' +

    '<div class="card"><h3>⚙️ Manual gearbox</h3>' +
    noteCards(MANUAL) + '</div>' +
    '<div class="card"><h3>🌀 Clutch &amp; DMF</h3>' +
    noteCards(CLUTCH) + '</div>' +
    '<div class="card"><h3>🤖 Automatic gearbox</h3>' +
    noteCards(AUTO) + '</div>' +
    '<div class="card"><h3>🔄 CVT &amp; DCT/DSG</h3>' +
    noteCards(CVT_DCT) + '</div>' +
    '<div class="card"><h3>🛞 Driveline: transfer, diff, shafts, mounts</h3>' +
    noteCards(DRIVELINE) + '</div>' +
    '<div class="card"><h3>🩺 Fault checklist</h3>' + faultHtml + '</div>' +
    '<div class="card"><h3>✅ Checklist</h3>' +
    '<p class="muted">Tick what is done; ticks go into the copied ' +
    'summary.</p>' + checkHtml + '</div>' +
    '<div class="card"><h3>⚠️ Safety</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes<input type="text" maxlength="500" ' +
    'data-trans21-field="notes" value="' + esc(state.notes) +
    '" placeholder="e.g. gearbox code, oil spec from manual, slip %">' +
    '</label>' +
    '<div class="btnrow">' +
    '<button type="button" data-trans21-copy>Copy summary</button>' +
    '<button type="button" data-trans21-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-trans21-preview>' + esc(summaryText(state)) +
    '</pre></details></div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-trans21-msg]'); if (m) m.textContent = t; }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function refreshResults() {
    var overall = overallRatio(state.gearRatio, state.finalDrive);
    var circ = state.tyreCircM != null ? state.tyreCircM
      : tyreCircumferenceM(state.tyreDiameterMm);
    var speed = (state.rpm == null || overall == null || circ == null)
      ? null : roadSpeedKmh(state.rpm, overall, circ);
    var rpmAt = (state.speedKmh == null || overall == null || circ == null)
      ? null : rpmAtSpeed(state.speedKmh, overall, circ);
    var gEl = q('[data-trans21-gearing-result]');
    if (gEl) gEl.textContent = overall == null
      ? 'Gearing: — enter gear ratio and final drive'
      : 'Overall ratio ' + overall + '. ' +
        (speed == null ? 'Road speed: — enter rpm and tyre size. '
          : 'Road speed ' + speed + ' km/h at ' + state.rpm + ' rpm. ') +
        (rpmAt == null ? 'Rpm at speed: — enter road speed and tyre size.'
          : 'Rpm ' + rpmAt + ' at ' + state.speedKmh + ' km/h.') +
        ' (GENERIC—VERIFY)';
    var drop = state.rpm == null ? null
      : rpmDrop(state.rpm, state.ratioFrom, state.ratioTo);
    var dEl = q('[data-trans21-drop-result]');
    if (dEl) dEl.textContent = drop == null
      ? 'Upshift: — enter rpm, ratio from and ratio to'
      : 'Upshift: ' + drop.fromRpm + ' → ' + drop.toRpm +
        ' rpm (drop ' + drop.dropRpm + ' rpm, ' + drop.dropPct +
        '%). ' + drop.note;
    var slip = clutchSlipPct(state.expectedRpm, state.actualRpm);
    var sEl = q('[data-trans21-slip-result]');
    if (sEl) sEl.textContent = slip == null
      ? 'Clutch slip: — enter expected and actual rpm'
      : 'Clutch slip: ' + slip + '% (GENERIC—VERIFY: confirm ' +
        'under load; converter/DCT behaviour differs).';
    var torque = wheelTorqueNm(state.engineTorqueNm, overall,
      state.efficiencyPct);
    var tEl = q('[data-trans21-torque-result]');
    if (tEl) tEl.textContent = torque == null
      ? 'Wheel torque: — enter engine Nm, ratios and YOUR efficiency %'
      : 'Wheel torque (generic): ' + torque + ' Nm at ' +
        state.efficiencyPct + '% efficiency (GENERIC—VERIFY).';
    var pre = q('[data-trans21-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  var RANGES = {
    gearRatio: [0.1, 12], finalDrive: [0.5, 12], rpm: [0, 15000],
    tyreCircM: [0.9, 3.8], tyreDiameterMm: [300, 1200],
    speedKmh: [0, 400], ratioFrom: [0.1, 100], ratioTo: [0.1, 100],
    expectedRpm: [0, 15000], actualRpm: [0, 20000],
    engineTorqueNm: [0, 3000], efficiencyPct: [0, 100]
  };
  Array.prototype.forEach.call(el.querySelectorAll('[data-trans21-field]'),
    function (input) {
      input.addEventListener('input', function () {
        var field = input.getAttribute('data-trans21-field');
        if (field === 'notes') {
          state.notes = cleanText(input.value, 500);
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

  Array.prototype.forEach.call(el.querySelectorAll('[data-trans21-check]'),
    function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-trans21-check');
        if (!CHECK_BY_ID[id]) return;
        if (box.checked) state.checks[id] = true;
        else delete state.checks[id];
        persist();
        refreshResults();
      });
    });

  var search = q('[data-trans21-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(el.querySelectorAll('[data-trans21-item]'),
      function (node) {
        var on = !!hits[node.getAttribute('data-trans21-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80) ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-trans21-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-trans21-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderTrans21(el);
  });
}

var api = {
  renderTrans21: renderTrans21,
  MANUAL: MANUAL,
  CLUTCH: CLUTCH,
  AUTO: AUTO,
  CVT_DCT: CVT_DCT,
  DRIVELINE: DRIVELINE,
  FAULTS: FAULTS,
  CHECKS: CHECKS,
  SAFETY: SAFETY,
  TRANS_KEY: TRANS_KEY,
  GENERIC: GENERIC,
  overallRatio: overallRatio,
  tyreCircumferenceM: tyreCircumferenceM,
  tyreDiameterMm: tyreDiameterMm,
  roadSpeedKmh: roadSpeedKmh,
  roadSpeedFromDiameterKmh: roadSpeedFromDiameterKmh,
  rpmAtSpeed: rpmAtSpeed,
  rpmAtSpeedFromDiameter: rpmAtSpeedFromDiameter,
  upshiftRpm: upshiftRpm,
  rpmDrop: rpmDrop,
  clutchSlipPct: clutchSlipPct,
  clutchSlipFromSpeedPct: clutchSlipFromSpeedPct,
  wheelTorqueNm: wheelTorqueNm,
  gearingBreakdown: gearingBreakdown,
  sanitizeState: sanitizeState,
  searchItems: searchItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoTrans21 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
