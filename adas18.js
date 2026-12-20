'use strict';
/* MecanoData v18 — ADAS & calibration generic guide.
   EVERY procedure, prerequisite and explanation here is
   GENERIC — NOT OEM: orientation only, it varies with make, model,
   year, market and fitted options. No model-specific target
   distance, target height, road speed, angle or tolerance is
   invented or presented as a specification — those exact values
   are OEM-only. Verify against the official manual / calibration
   procedure for the exact vehicle before work.
   Pure helpers are exported for Node tests; DOM runs only when called.
   No network calls. */
(function () {

var GENERIC = 'GENERIC — NOT OEM';
var VERIFY = 'Verify against the official manual / ADAS calibration procedure for the exact make, model, year and fitted options before work. Exact target distances, heights, angles, road conditions and tolerances are OEM-only and are not given here.';
var SAFETY_MAIN = 'Never disable, delete, code out or unplug a safety system to clear a warning or to finish a job. If calibration cannot be completed correctly, tell the customer the system is not available, document it, and do not hand the car back as if it works.';
var esc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>\"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', "'": '&#39;' }[c];
  });
};

/* ---------------- Systems ----------------
   where / does / calibration are generic descriptions only.
   calibration names the generic method family; the exact
   procedure for a given car is OEM-only. */
var SYSTEMS = [
  { id: 'front-camera', name: 'Front camera (windscreen)', darija: 'كاميرا قدامية فالباربريز',
    where: 'Generic: behind the windscreen, usually near the interior mirror, looking forward through a defined area of glass.',
    does: 'Generic: lane markings, road signs, vehicles/pedestrians ahead — feeds lane assistance, sign recognition and, on many cars, part of emergency braking. Exact functions fitted vary.',
    calibration: 'Generic: static (target board in the workshop), dynamic (driven on the road), or both, depending on the maker. Which one applies is OEM-only.',
    triggers: ['Windscreen replaced, removed/refitted, or wrong glass / bracket fitted.', 'Camera removed, replaced, or its bracket bent or moved.', 'Wheel alignment, suspension or ride-height change.', 'Front accident / body repair that could move the camera or the car geometry.'],
    checks: ['Glass area in front of the camera clean, undamaged, correct tint/coating for the option.', 'Bracket fully seated, camera clipped in square, connector locked, no trapped harness.', 'No related DTCs and steering-angle / wheel-speed data plausible before calibrating.', 'Alignment and ride height correct first — calibrating over bad geometry bakes the error in.'],
    faults: ['Blocked / obscured view: dirt, ice, sticker, wrong glass, condensation in the camera housing.', 'Misalignment / calibration incomplete after glass or alignment work.', 'No communication or supply/earth fault; internal camera fault.'],
    safety: 'A mis-aimed front camera can brake or steer at the wrong moment, or not at all. Never disable the system to hide a calibration fault. ' + SAFETY_MAIN,
    keys: 'camera windscreen windshield lane sign recognition كاميرا باربريز لين' },
  { id: 'radar-acc', name: 'Front radar — ACC / emergency braking', darija: 'رادار قدامي ACC',
    where: 'Generic: behind the front bumper / grille emblem area or low in the front bumper, behind a radar-transparent panel.',
    does: 'Generic: measures distance and relative speed of vehicles ahead for adaptive cruise control (ACC) and, on many cars, forward emergency braking. Exact functions fitted vary.',
    calibration: 'Generic: usually static aiming/calibration with maker targets/reflectors and a diagnostic routine; some systems also learn on the road. Exact method is OEM-only.',
    triggers: ['Bumper, grille or emblem removed, repaired, repainted or replaced.', 'Radar removed, replaced, or its bracket bent — even a small bend matters.', 'Wheel alignment, suspension, ride-height or tyre-size change.', 'Front accident, even light parking contact that moved the bumper.'],
    checks: ['Panel/emblem in front of the radar is the correct radar-transparent part, not filled, wrapped or thickly painted over.', 'Bracket straight, radar seated and fasteners correct; no mud, ice or number-plate obstruction.', 'No related DTCs; alignment and ride height correct before aiming.', 'Nothing metallic added in front of the radar (extra lamps, bars, plates) unless the maker allows it.'],
    faults: ['Blocked / attenuated signal: dirt, ice, wrong paint/filler/wrap over the radar window.', 'Misalignment after bumper or bracket work; calibration incomplete.', 'No communication, supply/earth fault, internal radar fault, implausible data vs camera/wheel speed.'],
    safety: 'ACC / emergency braking acting on a mis-aimed radar is dangerous. Never test emergency braking by driving at an obstacle, a person or another car. Never disable the system to hide a fault. ' + SAFETY_MAIN,
    keys: 'radar acc adaptive cruise aeb emergency braking رادار كروز فرملة' },
  { id: 'blind-spot', name: 'Blind-spot / rear corner radar', darija: 'رادار النقطة العمياء',
    where: 'Generic: rear corner radars behind the rear bumper corners (some cars also use front corner units); warning usually in or near the door mirrors.',
    does: 'Generic: watches the blind spot and traffic crossing behind when reversing; may warn only, or also assist steering/braking on some cars. Exact functions fitted vary.',
    calibration: 'Generic: static calibration with targets, dynamic learning, or a diagnostic routine after bumper work, depending on the maker. Exact method is OEM-only.',
    triggers: ['Rear bumper removed, repaired, repainted or replaced.', 'Corner radar removed, replaced, or bracket bent.', 'Rear accident / parking contact at a bumper corner.', 'Ride-height, suspension or alignment change.'],
    checks: ['Bumper corner area clean; correct bumper/filler/paint — thick repair material can weaken the radar signal.', 'Sensor seated square in its bracket, connector locked, harness not trapped.', 'Mirror warning lamps/indicators working; no related DTCs before calibrating.', 'Towbar, bike rack or trailer coding state correct for the car, per manual.'],
    faults: ['Blocked / attenuated: mud, ice, filler or wrong paint over the corner.', 'Misalignment / calibration incomplete after bumper work.', 'No communication, supply/earth fault, warning-lamp circuit fault.'],
    safety: 'Blind-spot warning is an aid, not a replacement for mirrors and a shoulder check. Never disable it to hide a fault and never tell the customer it works if calibration did not complete. ' + SAFETY_MAIN,
    keys: 'blind spot rear corner radar cross traffic نقطة عمياء رادار خلفي' },
  { id: 'parking-sensors', name: 'Parking sensors (ultrasonic)', darija: 'حساسات الركن باركينغ',
    where: 'Generic: small ultrasonic sensors in the front and/or rear bumper, each in its own holder/ring, facing outward.',
    does: 'Generic: short-range distance warning when parking, usually by beeps and/or a display; some cars add automatic parking or braking. Exact functions fitted vary.',
    calibration: 'Generic: many simple systems need correct fitting/coding rather than target calibration, but some cars need a diagnostic teach-in after sensor/bumper work. Which applies is OEM-only — verify, do not assume.',
    triggers: ['Sensor or bumper replaced; sensor painted over or fitted in the wrong position.', 'Bumper repaired with filler over a sensor face.', 'Sensor holder/ring damaged so the sensor sits at an angle.', 'Coding changed, towbar fitted, or a different sensor type installed.'],
    checks: ['Sensor faces clean, unpainted unless the maker allows paint, and flush in the correct holders.', 'Each sensor in its correct position (positions are not always interchangeable).', 'Connectors locked, harness not chafed, no water in plugs.', 'Live distance data per sensor plausible against a wall, one sensor at a time.'],
    faults: ['One sensor dead / no echo: sensor, wiring, connector water, wrong part.', 'Constant close warning: dirt/ice, filler/paint over face, sensor angled at the ground or a towbar.', 'Intermittent: connector fretting, chafed harness behind the bumper.'],
    safety: 'Parking sensors do not see everything — low, thin or fast-moving obstacles can be missed. Never disable the system to silence a fault without telling the customer. ' + SAFETY_MAIN,
    keys: 'parking ultrasonic pdc sensor bumper ركن باركينغ حساس' },
  { id: 'camera-360', name: '360° surround-view cameras', darija: 'كاميرات 360 درجة',
    where: 'Generic: front, rear and under-mirror side cameras whose images are stitched into a top-down view.',
    does: 'Generic: parking/manoeuvring view around the car; some cars also use the images for other assistance functions. Exact functions fitted vary.',
    calibration: 'Generic: usually static calibration over maker floor mats/targets around the car so the images stitch correctly. Exact layout is OEM-only.',
    triggers: ['Any surround camera, mirror, grille or tailgate part carrying a camera replaced or moved.', 'Bumper, mirror or body repair that changes a camera angle.', 'Alignment, suspension, ride-height or tyre-size change.', 'Image seams visibly wrong, or a calibration-incomplete fault stored.'],
    checks: ['All lenses clean, undamaged, correct camera in each position.', 'Mirrors fully unfolded / in the position the procedure requires, doors/tailgate state per procedure.', 'Floor flat and clear, lighting even — strong shadows can disturb generic target recognition.', 'No related DTCs and correct coding for the fitted camera set.'],
    faults: ['One camera black/frozen: supply/earth, coax/video link, connector, camera fault.', 'Stitching seams offset: calibration needed or a camera/bracket moved.', 'Foggy image: moisture in lens/housing, scratched or dirty lens.'],
    safety: 'The stitched view distorts distance at the seams — it is a parking aid, not proof the way is clear. Never disable cameras to hide a fault without telling the customer. ' + SAFETY_MAIN,
    keys: '360 surround view camera top view كاميرا محيطية' },
  { id: 'lidar-note', name: 'Lidar (where fitted) — note', darija: 'ليدار إلا كان مركب',
    where: 'Generic: on the minority of cars fitted with it, usually front-facing behind a specific window/panel. Most cars in the workshop today do not have lidar — confirm fitment before looking for it.',
    does: 'Generic: laser-based distance measurement supporting driver-assistance / automated functions on equipped models. Exact functions fitted vary a lot.',
    calibration: 'Generic: OEM procedure and equipment only. There is no generic workshop shortcut and no generic target values are given here.',
    triggers: ['Lidar unit, its window/panel, bumper or grille replaced or repaired.', 'Accident or bracket movement in the lidar area.', 'Alignment / ride-height change on a lidar-equipped car.', 'Any lidar blocked, misalignment or calibration fault stored.'],
    checks: ['Confirm the car actually has lidar (option list / manual) before diagnosing it.', 'Window/panel clean and correct; no wrap, filler or paint over it.', 'No related DTCs; alignment and ride height correct.', 'If the OEM procedure/equipment is not available, refer the calibration out rather than guessing.'],
    faults: ['Blocked window: dirt, ice, condensation, wrong panel material.', 'Misalignment / calibration incomplete after body work.', 'No communication, supply/earth or internal fault.'],
    safety: 'Do not open a lidar unit or stare into laser apertures at close range; follow the maker safety notes. Never disable the system to hide a fault. ' + SAFETY_MAIN,
    keys: 'lidar laser ليدار ليزر' },
  { id: 'steering-yaw', name: 'Steering-angle, yaw & wheel-speed foundation', darija: 'حساس الزاوية والسرعة ديال الرويض',
    where: 'Generic: steering-angle sensor at the steering column/rack, yaw/lateral-acceleration sensor in the body, wheel-speed sensors at the hubs. These feed stability control and most ADAS functions.',
    does: 'Generic: tells the car where the steering points, how the body rotates, and how fast each wheel turns — ADAS decisions are only as good as this foundation data.',
    calibration: 'Generic: steering-angle zero / basic setting with a diagnostic tool after alignment or steering work, wheels straight ahead; yaw sensor basic setting per maker. Exact routine is OEM-only.',
    triggers: ['Wheel alignment adjusted, especially front toe or steering wheel re-centred.', 'Steering rack, column, track rods or suspension parts replaced.', 'Steering-angle sensor, yaw sensor or stability-control module replaced/coded.', 'Tyre size changed, or one odd-size tyre fitted.'],
    checks: ['Steering wheel truly centred and road wheels straight before any zero setting.', 'All four tyre sizes/pressures correct and matched as the maker requires.', 'Wheel-speed live data even on a straight, steady drive; no ABS/stability DTCs.', 'Alignment done first — zeroing the sensor over crooked geometry hides the real fault.'],
    faults: ['Steering angle offset: car pulls / assistance biased to one side after alignment without basic setting.', 'Implausible yaw vs steering/wheel speed: sensor mounting, coding, or geometry fault.', 'One wheel-speed dropping out: sensor, reluctor/bearing, wiring — ADAS may switch off.'],
    safety: 'Stability control and ADAS share this data: a wrong zero can cause unwanted intervention or no intervention. Never disable stability/ADAS to hide a foundation fault. ' + SAFETY_MAIN,
    keys: 'steering angle yaw wheel speed esp abs زاوية المقود ثبات' },
  { id: 'headlamp-assist', name: 'Adaptive / matrix headlamps (where fitted)', darija: 'ضواو متكيفة ماتريكس',
    where: 'Generic: headlamps with levelling/aiming actuators and, on matrix systems, individually controlled light segments driven by the front camera.',
    does: 'Generic: automatic levelling, cornering light and glare-free high beam on equipped cars. Exact functions fitted vary.',
    calibration: 'Generic: basic headlamp aim on a beam setter first, then diagnostic basic setting / camera-linked calibration where the maker requires it. Exact method is OEM-only.',
    triggers: ['Headlamp replaced, removed/refitted, or its mounting repaired.', 'Front camera / windscreen work on a camera-linked lighting car.', 'Suspension, ride-height or load-sensor work.', 'Front accident or bumper/grille repair near the lamps.'],
    checks: ['Basic beam aim and levelling correct before any electronic basic setting.', 'Lamp lenses clean/clear, correct lamp type and coding for the car.', 'Ride-height / level sensors plausible and linkages intact.', 'No related DTCs in lighting, camera or levelling modules.'],
    faults: ['Beam too high/low: basic aim, levelling sensor/linkage, actuator fault.', 'Matrix glare complaints: camera misalignment, wrong coding, lamp fault.', 'One segment/actuator dead: internal lamp fault, supply/earth, communication fault.'],
    safety: 'Mis-aimed lamps blind other drivers. Never code out levelling or matrix functions to clear a fault. ' + SAFETY_MAIN,
    keys: 'headlamp matrix adaptive levelling beam ضواو مصابيح' }
];

/* ---------------- When calibration is needed ---------------- */
var TRIGGERS = [
  { id: 'windscreen', name: 'Windscreen replaced / refitted', darija: 'تبديل الباربريز',
    why: 'Generic: the front camera looks through the glass and sits on a bracket bonded to it; new glass, bracket position or glass specification can shift what the camera sees.',
    action: 'Generic: plan camera calibration (static, dynamic or both per maker) as part of the glass job, not as an afterthought. Confirm correct glass/bracket for the ADAS options fitted.',
    keys: 'windscreen windshield glass camera باربريز زجاج' },
  { id: 'bumper', name: 'Bumper / grille removed, repaired or repainted', darija: 'بارشوك تحيد ولا تصلح ولا تصبغ',
    why: 'Generic: radar, parking sensors and cameras sit in or behind bumpers/grilles; refitting, filler, paint thickness or a bent bracket can move or weaken the sensor.',
    action: 'Generic: check bracket straightness and panel material, then calibrate/aim the affected systems per maker procedure before handover.',
    keys: 'bumper grille paint radar بارشوك صباغة' },
  { id: 'alignment', name: 'Wheel alignment adjusted', darija: 'باراليلزم / ضبط العجلات',
    why: 'Generic: ADAS assumes the car travels along its geometric centreline/thrust line; changing toe changes that direction, so camera/radar aim relative to travel can shift.',
    action: 'Generic: alignment first (rear toe and thrust angle included), steering-angle basic setting, then ADAS calibration if the maker requires it after alignment.',
    keys: 'alignment toe thrust parallelisme باراليلزم' },
  { id: 'suspension-steering', name: 'Suspension / steering parts replaced', darija: 'تبديل قطع التعليق ولا التوجيه',
    why: 'Generic: arms, track rods, rack, dampers or springs change ride height and wheel angles, which changes sensor height and aim.',
    action: 'Generic: settle the car, set ride height/pressures, align, basic-set steering angle, then calibrate affected ADAS per maker.',
    keys: 'suspension steering rack track rod تعليق توجيه' },
  { id: 'tyre-size', name: 'Tyre size / wheel size changed', darija: 'تبديل قياس البنوات',
    why: 'Generic: overall diameter changes ride height and wheel-speed scaling; a wrong or odd size can upset camera/radar height assumptions and stability data.',
    action: 'Generic: fit maker-approved sizes, set pressures, update coding where the maker requires it, align/check, then calibrate if required.',
    keys: 'tyre tire size wheel diameter بنوات قياس' },
  { id: 'sensor-replaced', name: 'Sensor / camera / radar replaced or bracket bent', darija: 'تبديل الحساس ولا الكاميرا ولا الرادار',
    why: 'Generic: a new or moved unit does not know exactly where it points until it is aimed/calibrated; a bent bracket guarantees a wrong aim.',
    action: 'Generic: correct part and coding first, bracket straight and seated, then full calibration per maker — clearing the fault code is not calibration.',
    keys: 'sensor camera radar replaced bracket حساس كاميرا رادار' },
  { id: 'accident', name: 'Accident / body repair (even light contact)', darija: 'حادثة ولا تصليح الكاروسري',
    why: 'Generic: light parking contact can bend a radar bracket or shift a bumper/camera without obvious panel damage.',
    action: 'Generic: inspect brackets and panel fit behind the bumper, scan all ADAS modules, align if geometry was touched, calibrate affected systems.',
    keys: 'accident crash body repair حادثة كاروسري' },
  { id: 'module-software', name: 'Module replaced / coded / software updated', darija: 'تبديل الموديل ولا البرمجة',
    why: 'Generic: calibration values and coding live in modules; a new, used or recoded module may hold no calibration or the wrong option coding.',
    action: 'Generic: correct coding for the exact options fitted, then calibration/basic settings per maker; road-test and rescan.',
    keys: 'module coding software update موديل برمجة' },
  { id: 'ride-height', name: 'Ride height changed (lowering, load, springs)', darija: 'تبدل علو السيارة',
    why: 'Generic: camera/radar/lamp aim is set at a defined ride height; lowering, sagging springs or constant heavy load tilts every forward sensor.',
    action: 'Generic: restore or record ride height per maker, align, then calibrate; if height is outside maker limits, say so instead of forcing calibration.',
    keys: 'ride height lowering springs load علو' },
  { id: 'warning-fault', name: 'ADAS warning / calibration-incomplete fault present', darija: 'تحذير ADAS ولا كاليبراسيون ناقصة',
    why: 'Generic: the car is reporting it cannot trust a sensor; the cause may be blockage, geometry, wiring or a previous unfinished calibration.',
    action: 'Generic: diagnose the cause first (scan, live data, brackets, geometry), repair, then calibrate. Never just clear codes and hand back.',
    keys: 'warning fault calibration incomplete تحذير عطل' }
];

/* ---------------- Static vs dynamic ---------------- */
var METHODS = [
  { id: 'static', name: 'Static calibration (in the workshop)', darija: 'كاليبراسيون ثابتة فالورشة',
    what: 'Generic: the car stands still on a level floor while maker target boards/reflectors/mats are placed around it and a diagnostic routine teaches the sensor where straight-ahead and level are.',
    needs: 'Generic prerequisites: level floor, correct alignment/ride height/pressures, enough clear space, correct targets and diagnostic software for that exact car. Exact target distance/height/position is OEM-only — not given here.',
    limits: 'Generic limits: wrong floor slope, wrong target placement or bad geometry gives a calibration that passes on screen but aims wrong on the road. A pass message is not proof if prerequisites were skipped.',
    keys: 'static target board workshop ثابتة هدف' },
  { id: 'dynamic', name: 'Dynamic calibration (driven on the road)', darija: 'كاليبراسيون ديناميكية فالطريق',
    what: 'Generic: the car is driven under maker-defined road conditions while the system learns from lane markings / road features and the diagnostic tool monitors progress.',
    needs: 'Generic prerequisites: correct alignment/pressures first, clean sensors, suitable road markings and weather/light per maker procedure. Exact road speed, distance and conditions are OEM-only — not given here.',
    limits: 'Generic limits: worn markings, rain, low sun or heavy traffic can stall or corrupt learning. Never drive unsafely, stare at the diagnostic screen, or test emergency braking on the road to force completion.',
    keys: 'dynamic road drive learn ديناميكية طريق' },
  { id: 'combined', name: 'Combined / sequential (static + dynamic)', darija: 'ثابتة + ديناميكية بجوج',
    what: 'Generic: some makers require static calibration first and a dynamic learn afterwards, or a diagnostic basic setting plus a road learn, in a defined order.',
    needs: 'Generic prerequisites: both sets above, in the maker order. Skipping the first stage because the second one completed is not a finished job.',
    limits: 'Generic limits: an interrupted sequence can leave calibration-incomplete faults or a system that looks available but is not fully taught. Document which stages completed.',
    keys: 'combined both sequence بجوج' },
  { id: 'self-learn-note', name: 'Self-learning note — not a shortcut', darija: 'التعلم الذاتي ماشي اختصار',
    what: 'Generic: some systems fine-tune themselves during normal driving after a correct calibration; that is different from never calibrating after glass, bumper or geometry work.',
    needs: 'Generic prerequisites: the maker-required calibration done first; self-learning only trims within limits the maker allows.',
    limits: 'Generic limits: if the maker procedure says calibrate, driving around hoping it learns is not a substitute, and the warning/fault state must be reported honestly.',
    keys: 'self learn automatic adaptation تعلم ذاتي' }
];

/* ---------------- Prerequisites checklist ---------------- */
var PREREQS = [
  { id: 'level-floor', name: 'Level, flat floor', darija: 'أرض مستوية',
    detail: 'Generic: static calibration assumes the car sits level; a sloped or uneven floor tilts every sensor aim. Floor tolerance is OEM-only.' },
  { id: 'alignment-first', name: 'Wheel alignment correct first', darija: 'الباراليلزم صحيح قبل',
    detail: 'Generic: rear toe, thrust angle, front toe and steering centre correct before ADAS calibration — never calibrate over bad geometry.' },
  { id: 'tyre-pressures', name: 'Tyre pressures & sizes correct', darija: 'ضغط وقياس البنوات صحيح',
    detail: 'Generic: all pressures to the door-label/manual values, correct matched sizes, no odd spare fitted during calibration.' },
  { id: 'fuel-load', name: 'Fuel / load state per procedure', darija: 'البنزين والحمولة كيف الإجراء',
    detail: 'Generic: fuel level, luggage and occupants change ride height; set the load state the maker procedure defines (exact state is OEM-only).' },
  { id: 'ride-height', name: 'Ride height correct, suspension settled', darija: 'علو السيارة صحيح',
    detail: 'Generic: correct springs/dampers, no sag or lowering outside maker limits, car rolled/settled so suspension is at natural height.' },
  { id: 'steering-straight', name: 'Steering straight ahead', darija: 'المقود مستقيم',
    detail: 'Generic: road wheels straight and steering wheel centred; steering-angle basic setting done where required.' },
  { id: 'clean-sensors', name: 'Sensors, glass & panels clean/correct', darija: 'الحساسات والزجاج نقيين وصحاح',
    detail: 'Generic: camera glass area, radar panel/emblem, lenses and bumper corners clean, correct parts, no wrap/filler/extra accessories in front of sensors.' },
  { id: 'no-dtcs', name: 'No blocking DTCs, battery voltage stable', darija: 'ما كاين أعطال مانعة والبطارية مستقرة',
    detail: 'Generic: scan all related modules first; support battery voltage during diagnostic routines as the maker requires. Fix foundation faults before calibrating.' },
  { id: 'target-concept', name: 'Targets placed by OEM procedure only', darija: 'الأهداف غير بإجراء المصنع',
    detail: 'Generic concept only: targets/reflectors/mats sit at maker-defined distance, height and angle from the car. Exact values are OEM-only and are deliberately not given here — never guess or copy values from another model.' },
  { id: 'space-light', name: 'Clear space & suitable lighting', darija: 'بلاصة خاوية وضو مناسب',
    detail: 'Generic: clear area around the car for targets, no reflective clutter the procedure forbids, even lighting without harsh glare into cameras.' },
  { id: 'correct-software', name: 'Correct diagnostic software & coding', darija: 'البرنامج والكودينغ صحيح',
    detail: 'Generic: tool/software that supports that exact model and option set; module coding matches fitted options before calibration.' },
  { id: 'document', name: 'Document result honestly', darija: 'وثق النتيجة بصدق',
    detail: 'Generic: record systems calibrated, stages completed, pre/post scan, and any system left unavailable. Never document a pass that did not happen.' }
];

/* ---------------- Fault / DTC themes (no universal codes) ---------------- */
var FAULTS = [
  { id: 'blocked', name: 'Blocked / obscured sensor', darija: 'الحساس مسدود ولا مغطي',
    theme: 'Generic theme: camera/radar/lidar reports blocked view. Causes: dirt, ice, condensation, sticker, wrong glass/panel, paint/filler/wrap.',
    first: 'Generic first checks: clean correctly, inspect glass/panel specification, check for moisture in housing, rescan and road-test per manual.' },
  { id: 'misaligned', name: 'Misalignment / calibration incomplete', darija: 'المحاذاة غلاطة ولا الكاليبراسيون ناقصة',
    theme: 'Generic theme: sensor aim outside learned limits, or calibration never finished after glass/bumper/geometry work.',
    first: 'Generic first checks: brackets, panel fit, alignment/thrust angle, ride height — repair geometry first, then calibrate. Clearing codes alone fixes nothing.' },
  { id: 'no-comms', name: 'No communication with sensor/module', darija: 'ما كاين اتصال مع الحساس',
    theme: 'Generic theme: module offline on the network. Causes: supply/earth, connector water/corrosion, harness damage, wrong coding, internal fault.',
    first: 'Generic first checks: fuses/supply/earth under load, connector pins, harness behind bumper, coding vs fitted options, then network diagnosis per manual.' },
  { id: 'voltage', name: 'Supply voltage too low/high', darija: 'الفولطاج ناقص ولا زايد',
    theme: 'Generic theme: ADAS modules drop out or refuse calibration on unstable voltage, especially during long diagnostic routines.',
    first: 'Generic first checks: battery health, terminals/earths, charging, voltage support during calibration per maker.' },
  { id: 'implausible', name: 'Implausible / correlation data', darija: 'بيانات ما متناسقاش',
    theme: 'Generic theme: camera, radar, steering angle, yaw and wheel speeds disagree — often geometry, tyre size, coding or a moved bracket.',
    first: 'Generic first checks: tyre sizes/pressures, alignment, steering-angle zero, bracket positions, live data comparison on a straight road.' },
  { id: 'internal', name: 'Internal sensor/module fault', darija: 'عطل داخلي فالحساس',
    theme: 'Generic theme: unit reports its own internal failure after supply/earth/comms are proven good.',
    first: 'Generic first checks: prove supply/earth/comms and coding first; only then condemn the unit, fit correct part, code and calibrate.' },
  { id: 'heater', name: 'Camera/radar heater or demister fault', darija: 'عطل التسخين ضد الضباب',
    theme: 'Generic theme: heated camera window/radar panel not clearing ice/condensation, so blockage faults appear in cold/wet weather.',
    first: 'Generic first checks: heater supply/earth/control per manual, connector condition, correct glass/panel with heater fitted.' },
  { id: 'coding', name: 'Wrong coding / option mismatch', darija: 'كودينغ غلاط',
    theme: 'Generic theme: module coded for options the car does not have (or missing ones it does), after module swap, retrofit or software work.',
    first: 'Generic first checks: option list vs coding in every related module, correct part numbers, then basic settings/calibration.' }
];

/* ---------------- Alignment basics ---------------- */
var ALIGNMENT = [
  { id: 'toe', name: 'Toe (in / out)', darija: 'التو — الدخول والخروج',
    detail: 'Generic: toe is whether the front edges of a pair of wheels point towards each other (toe-in) or away (toe-out), per wheel and as a total. Sign conventions differ between aligners — always confirm which sign your machine calls toe-in. Calculator below uses positive = toe-in per wheel.' },
  { id: 'thrust-angle', name: 'Thrust angle (rear axle direction)', darija: 'زاوية الدفع الخلفي',
    detail: 'Generic: the thrust line is the bisector of rear toe — the direction the rear axle pushes the car. Thrust angle is its angle to the geometric centreline. If it is not near zero (tolerance is OEM-only), the car travels slightly sideways (dog-tracking), the steering wheel sits off-centre, and ADAS aim relative to travel is shifted.' },
  { id: 'rear-first', name: 'Rear toe first, then front', darija: 'الخلفي قبل الأمامي',
    detail: 'Generic order: set rear toe/thrust first, then front toe relative to the thrust line with the steering centred. Setting only front toe over a crooked rear axle hides the real direction of travel.' },
  { id: 'camber-caster', name: 'Camber & caster (context)', darija: 'الكامبر والكاستر',
    detail: 'Generic: camber is wheel tilt viewed from front, caster is steering-axis tilt viewed from side. Wrong values (bent parts, worn joints, ride height) pull the car and change sensor height/aim; adjust only where the maker provides adjustment, otherwise find the bent/worn part.' },
  { id: 'steering-centre', name: 'Steering centre & angle sensor zero', darija: 'وسط المقود وصفر حساس الزاوية',
    detail: 'Generic: after alignment, steering wheel centred with road wheels straight, then steering-angle basic setting per maker. ADAS and stability control trust that zero.' },
  { id: 'adas-link', name: 'Why alignment and ADAS are one job', darija: 'الباراليلزم وADAS خدمة وحدة',
    detail: 'Generic: camera/radar are aimed relative to the car centreline, but the car travels along the thrust line. Geometry error becomes sensor aim error — align first, calibrate second, in that order.' }
];

/* ---------------- Road-test & safety notes ---------------- */
var ROAD_TEST = [
  'Generic: road-test only after calibration stages report complete and a post-scan shows no blocking faults; note any system still unavailable and tell the customer plainly.',
  'Generic: check ordinary behaviour — lane warnings on clear markings, ACC following smoothly where safe/legal, blind-spot lamps, parking sensors, 360 image seams at walking pace in a safe area.',
  'Never test emergency braking or steering intervention by driving at an obstacle, a person, a parked car or into another lane. There is no safe workshop version of that test.',
  'Generic: driver keeps hands on the wheel and eyes on the road; a passenger watches the diagnostic tool if live data is needed. Follow maker road conditions for dynamic calibration — exact conditions are OEM-only.',
  'Generic: if warnings return, the steering sits off-centre, or the car pulls, stop and recheck geometry/brackets/coding instead of repeatedly recalibrating over a mechanical fault.',
  SAFETY_MAIN
];

/* ---------------- Darija glossary ---------------- */
var GLOSSARY = [
  { term: 'ADAS', darija: 'أنظمة مساعدة السائق', note: 'Generic: driver-assistance systems (camera, radar, warnings).' },
  { term: 'Calibration', darija: 'كاليبراسيون / ضبط الحساس', note: 'Generic: teaching a sensor exactly where it points.' },
  { term: 'Static calibration', darija: 'كاليبراسيون ثابتة', note: 'Generic: done standing still with targets in the workshop.' },
  { term: 'Dynamic calibration', darija: 'كاليبراسيون فالطريق', note: 'Generic: learned while driving under maker conditions.' },
  { term: 'Target board', darija: 'لوحة الهدف', note: 'Generic: maker board/reflector placed by OEM procedure only.' },
  { term: 'Wheel alignment', darija: 'باراليلزم', note: 'Generic: toe/camber/caster and thrust-angle setting.' },
  { term: 'Toe-in / toe-out', darija: 'الرويض داخلين / خارجين', note: 'Generic: front edges of wheels pointing in or out.' },
  { term: 'Thrust angle', darija: 'زاوية الدفع الخلفي', note: 'Generic: direction the rear axle pushes the car vs centreline.' },
  { term: 'Blind spot', darija: 'النقطة العمياء', note: 'Generic: area beside/behind the car mirrors do not show.' },
  { term: 'Windscreen', darija: 'باربريز', note: 'Generic: front glass the camera looks through.' },
  { term: 'Bumper', darija: 'بارشوك', note: 'Generic: radar/parking sensors often sit behind it.' },
  { term: 'Blocked sensor', darija: 'حساس مسدود', note: 'Generic: dirt/ice/wrong panel stopping the sensor seeing.' },
  { term: 'Steering-angle sensor', darija: 'حساس زاوية المقود', note: 'Generic: reports steering position; zero it after alignment.' },
  { term: 'Ride height', darija: 'علو السيارة', note: 'Generic: body height that sensor aim assumes.' }
];

/* ---------------- Pure helpers ---------------- */
function byId(list, id) {
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
  return null;
}
function systemById(id) { return byId(SYSTEMS, id); }
function searchIn(list, query, fields) {
  var q = String(query == null ? '' : query).trim().toLowerCase();
  if (!q) return list.slice();
  return list.filter(function (item) {
    var hay = fields.map(function (f) { return item[f] || ''; }).join(' ').toLowerCase();
    return hay.indexOf(q) !== -1;
  });
}
function searchSystems(query) { return searchIn(SYSTEMS, query, ['id', 'name', 'darija', 'where', 'does', 'keys']); }
function searchTriggers(query) { return searchIn(TRIGGERS, query, ['id', 'name', 'darija', 'why', 'keys']); }
function searchAll(query) {
  return {
    systems: searchSystems(query),
    triggers: searchTriggers(query),
    methods: searchIn(METHODS, query, ['id', 'name', 'darija', 'what', 'keys']),
    faults: searchIn(FAULTS, query, ['id', 'name', 'darija', 'theme']),
    glossary: searchIn(GLOSSARY, query, ['term', 'darija', 'note'])
  };
}

/* Alignment calculator — pure geometry, no OEM tolerances.
   Sign convention (stated in UI): individual toe in degrees,
   positive = toe-in for that wheel. Confirm aligner sign first.
   thrustAngle: positive = thrust line angled to the right of the
   geometric centreline under this convention, (rearLeft-rearRight)/2.
   frontBisector: same bisector geometry for the front axle —
   a generic geometry value, not a substitute for the aligner
   steer-ahead reading or steering-centre check.
   Returns null for non-finite input or |toe| > 5 degrees per wheel
   (input sanity bound only — not a specification). */
function isToeInput(v) {
  return typeof v === 'number' && isFinite(v) && Math.abs(v) <= 5;
}
function toeTotal(left, right) {
  if (!isToeInput(left) || !isToeInput(right)) return null;
  return left + right;
}
function alignmentCalc(frontLeft, frontRight, rearLeft, rearRight) {
  if (!isToeInput(frontLeft) || !isToeInput(frontRight) ||
      !isToeInput(rearLeft) || !isToeInput(rearRight)) return null;
  return {
    frontLeft: frontLeft, frontRight: frontRight,
    rearLeft: rearLeft, rearRight: rearRight,
    frontTotalToe: frontLeft + frontRight,
    rearTotalToe: rearLeft + rearRight,
    frontDifference: frontLeft - frontRight,
    rearDifference: rearLeft - rearRight,
    thrustAngle: (rearLeft - rearRight) / 2,
    frontBisector: (frontLeft - frontRight) / 2,
    frontTotalMinutes: (frontLeft + frontRight) * 60,
    rearTotalMinutes: (rearLeft + rearRight) * 60,
    thrustMinutes: ((rearLeft - rearRight) / 2) * 60
  };
}
function degToMinutes(deg) {
  return (typeof deg === 'number' && isFinite(deg)) ? deg * 60 : null;
}
function minutesToDeg(min) {
  return (typeof min === 'number' && isFinite(min)) ? min / 60 : null;
}
function fmtDeg(v) {
  if (typeof v !== 'number' || !isFinite(v)) return '—';
  var s = (v > 0 ? '+' : '') + v.toFixed(3) + '°';
  return s + ' (' + (v > 0 ? '+' : '') + (v * 60).toFixed(1) + '′)';
}

function summaryText(sys) {
  if (!sys) return '';
  return [
    '🎯 ' + sys.name + ' — ' + sys.darija,
    GENERIC + '. ' + VERIFY,
    'Where (generic): ' + sys.where,
    'Does (generic): ' + sys.does,
    'Calibration (generic): ' + sys.calibration,
    'Calibration needed when: ' + sys.triggers.join(' '),
    'Checks: ' + sys.checks.join(' '),
    'Common faults: ' + sys.faults.join(' '),
    'Safety: ' + sys.safety
  ].join('\n');
}
function checklistText(checkedIds) {
  var done = {};
  (checkedIds || []).forEach(function (id) { done[id] = true; });
  var lines = ['🎯 ADAS prerequisites checklist — ' + GENERIC, VERIFY];
  PREREQS.forEach(function (p) {
    lines.push((done[p.id] ? '[x] ' : '[ ] ') + p.name + ' — ' + p.darija + ': ' + p.detail);
  });
  lines.push('Safety: ' + SAFETY_MAIN);
  return lines.join('\n');
}

/* ---------------- UI ---------------- */
function renderAdas18(el) {
  if (!el) return;
  var current = SYSTEMS[0];
  var checked = {};

  el.innerHTML =
    '<h2>🎯 ADAS &amp; calibration</h2>' +
    '<p class="warn"><strong>' + esc(GENERIC) + '.</strong> ' + esc(VERIFY) + '</p>' +
    '<p class="warn"><strong>Safety:</strong> ' + esc(SAFETY_MAIN) + '</p>' +
    '<label>Search / قلب<input type="search" data-a18-q placeholder="radar, camera, windscreen, رادار, كاميرا, باربريز…" autocomplete="off"></label>' +
    '<h3>Systems / الأنظمة</h3><div class="chips" data-a18-list></div>' +
    '<div data-a18-detail></div>' +
    '<div data-a18-sections></div>' +
    '<div class="card"><h3>📐 Alignment &amp; thrust-angle calculator</h3>' +
    '<span class="badge warnb">' + esc(GENERIC) + '</span>' +
    '<p class="muted">Individual toe in degrees. Sign convention here: <strong>positive = toe-in</strong> per wheel — confirm your aligner uses the same sign before trusting the result. Pure geometry only: no OEM tolerance/pass-fail is given; compare totals and thrust angle against the official specification for the exact car.</p>' +
    '<label>Front left toe ° / أمامي يسار<input type="number" step="0.01" data-a18-fl value="0.10"></label>' +
    '<label>Front right toe ° / أمامي يمين<input type="number" step="0.01" data-a18-fr value="0.10"></label>' +
    '<label>Rear left toe ° / خلفي يسار<input type="number" step="0.01" data-a18-rl value="0.15"></label>' +
    '<label>Rear right toe ° / خلفي يمين<input type="number" step="0.01" data-a18-rr value="0.15"></label>' +
    '<div data-a18-calc></div></div>' +
    '<div class="card"><h3>✅ Prerequisites checklist / قبل الكاليبراسيون</h3>' +
    '<span class="badge warnb">' + esc(GENERIC) + '</span><div data-a18-prereqs></div>' +
    '<p data-a18-prereq-count></p>' +
    '<div class="btnrow"><button type="button" data-a18-copy-check>Copy checklist / نسخ</button></div>' +
    '<p class="muted" data-a18-msg></p></div>';

  var q = el.querySelector('[data-a18-q]');
  var list = el.querySelector('[data-a18-list]');
  var detail = el.querySelector('[data-a18-detail]');
  var sections = el.querySelector('[data-a18-sections]');
  var msg = el.querySelector('[data-a18-msg]');

  function li(arr) {
    return '<ul>' + arr.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>';
  }
  function copyText(text) {
    function done(ok) { if (msg) msg.textContent = ok ? 'Copied ✓' : 'Copy not available here — long-press to select the text above.'; }
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else done(false);
    } catch (e) { done(false); }
  }

  function showDetail(sys) {
    current = sys;
    detail.innerHTML =
      '<div class="card"><h3>' + esc(sys.name) + '</h3>' +
      '<span class="badge">' + esc(sys.darija) + '</span>' +
      '<span class="badge warnb">' + esc(GENERIC) + '</span>' +
      '<p><strong>Where (generic):</strong> ' + esc(sys.where) + '</p>' +
      '<p><strong>Does (generic):</strong> ' + esc(sys.does) + '</p>' +
      '<p><strong>Calibration (generic):</strong> ' + esc(sys.calibration) + '</p>' +
      '<p><strong>Calibration needed when</strong></p>' + li(sys.triggers) +
      '<p><strong>Checks before calibrating</strong></p>' + li(sys.checks) +
      '<p><strong>Common faults</strong></p>' + li(sys.faults) +
      '<p class="warn"><strong>Safety:</strong> ' + esc(sys.safety) + '</p>' +
      '<div class="btnrow"><button type="button" data-a18-copy>Copy summary / نسخ</button></div></div>';
    var btn = detail.querySelector('[data-a18-copy]');
    if (btn) btn.addEventListener('click', function () { copyText(summaryText(current)); });
  }

  function cardList(title, items, bodyFn) {
    if (!items.length) return '';
    return '<h3>' + esc(title) + '</h3>' + items.map(bodyFn).join('');
  }
  function showSections() {
    var found = searchAll(q ? q.value : '');
    var html = '';
    html += cardList('🔧 When calibration is needed / إمتى خاص الكاليبراسيون', found.triggers, function (t) {
      return '<div class="card"><h4>' + esc(t.name) + ' · ' + esc(t.darija) + '</h4>' +
        '<span class="badge warnb">' + esc(GENERIC) + '</span>' +
        '<p><strong>Why (generic):</strong> ' + esc(t.why) + '</p>' +
        '<p><strong>Action (generic):</strong> ' + esc(t.action) + '</p></div>';
    });
    html += cardList('🎯 Static vs dynamic calibration', found.methods, function (m) {
      return '<div class="card"><h4>' + esc(m.name) + ' · ' + esc(m.darija) + '</h4>' +
        '<span class="badge warnb">' + esc(GENERIC) + '</span>' +
        '<p>' + esc(m.what) + '</p><p><strong>Needs:</strong> ' + esc(m.needs) + '</p>' +
        '<p><strong>Limits:</strong> ' + esc(m.limits) + '</p></div>';
    });
    html += cardList('⚠️ Common faults / DTC themes (codes vary — no universal codes)', found.faults, function (f) {
      return '<div class="card"><h4>' + esc(f.name) + ' · ' + esc(f.darija) + '</h4>' +
        '<span class="badge warnb">' + esc(GENERIC) + '</span>' +
        '<p>' + esc(f.theme) + '</p><p><strong>First checks:</strong> ' + esc(f.first) + '</p></div>';
    });
    if (!String(q && q.value || '').trim()) {
      html += '<h3>📐 Alignment basics / أساسيات الباراليلزم</h3>' + ALIGNMENT.map(function (a) {
        return '<div class="card"><h4>' + esc(a.name) + ' · ' + esc(a.darija) + '</h4>' +
          '<span class="badge warnb">' + esc(GENERIC) + '</span><p>' + esc(a.detail) + '</p></div>';
      }).join('');
      html += '<div class="card"><h3>🛣️ Road-test notes / تجربة الطريق</h3>' + li(ROAD_TEST) + '</div>';
    }
    html += cardList('📚 Darija glossary / شرح بالدارجة', found.glossary, function (g) {
      return '<div class="card"><strong>' + esc(g.term) + '</strong> · ' + esc(g.darija) +
        '<p class="muted">' + esc(g.note) + '</p></div>';
    });
    sections.innerHTML = html || '<p class="muted">No match — try radar, camera, alignment, رادار, كاميرا…</p>';
  }

  function showList() {
    var found = searchSystems(q ? q.value : '');
    if (!found.length) {
      list.innerHTML = '<p class="muted">No system matches — try radar, camera, رادار…</p>';
    } else {
      list.innerHTML = found.map(function (s) {
        return '<button type="button" class="chipbtn" data-a18-id="' + esc(s.id) + '">' +
          esc(s.name) + ' · ' + esc(s.darija) + '</button>';
      }).join('');
      Array.prototype.forEach.call(list.querySelectorAll('[data-a18-id]'), function (b) {
        b.addEventListener('click', function () {
          var sys = systemById(b.getAttribute('data-a18-id'));
          if (sys) showDetail(sys);
        });
      });
    }
    showSections();
  }

  /* calculator */
  var calcBox = el.querySelector('[data-a18-calc]');
  var inputs = ['fl', 'fr', 'rl', 'rr'].map(function (k) {
    return el.querySelector('[data-a18-' + k + ']');
  });
  function showCalc() {
    var vals = inputs.map(function (inp) { return inp ? parseFloat(inp.value) : NaN; });
    var r = alignmentCalc(vals[0], vals[1], vals[2], vals[3]);
    if (!r) {
      calcBox.innerHTML = '<p class="warn">Enter four toe values in degrees (each between −5° and +5°). Positive = toe-in in this calculator.</p>';
      return;
    }
    calcBox.innerHTML =
      '<p><strong>Front total toe:</strong> ' + esc(fmtDeg(r.frontTotalToe)) + '</p>' +
      '<p><strong>Rear total toe:</strong> ' + esc(fmtDeg(r.rearTotalToe)) + '</p>' +
      '<p><strong>Thrust angle</strong> (generic geometry, + = thrust line to the right): ' + esc(fmtDeg(r.thrustAngle)) + '</p>' +
      '<p><strong>Front bisector offset</strong> (generic geometry only): ' + esc(fmtDeg(r.frontBisector)) + '</p>' +
      '<p class="muted">No pass/fail here — tolerances are OEM-only. A thrust angle away from zero means rear toe is asymmetric: fix rear toe/thrust first, then front toe and steering centre, then ADAS calibration if required.</p>';
  }
  inputs.forEach(function (inp) { if (inp) inp.addEventListener('input', showCalc); });

  /* prerequisites checklist */
  var preBox = el.querySelector('[data-a18-prereqs]');
  var preCount = el.querySelector('[data-a18-prereq-count]');
  function showPrereqs() {
    preBox.innerHTML = PREREQS.map(function (p) {
      return '<label><input type="checkbox" data-a18-pre="' + esc(p.id) + '"' +
        (checked[p.id] ? ' checked' : '') + '> <strong>' + esc(p.name) + '</strong> · ' +
        esc(p.darija) + '<br><span class="muted">' + esc(p.detail) + '</span></label>';
    }).join('');
    Array.prototype.forEach.call(preBox.querySelectorAll('[data-a18-pre]'), function (cb) {
      cb.addEventListener('change', function () {
        checked[cb.getAttribute('data-a18-pre')] = !!cb.checked;
        showCount();
      });
    });
    showCount();
  }
  function showCount() {
    var done = PREREQS.filter(function (p) { return checked[p.id]; }).length;
    if (preCount) preCount.textContent = done + ' / ' + PREREQS.length +
      ' prerequisites checked — all must be true before calibrating (generic).';
  }
  var copyCheck = el.querySelector('[data-a18-copy-check]');
  if (copyCheck) copyCheck.addEventListener('click', function () {
    copyText(checklistText(Object.keys(checked).filter(function (k) { return checked[k]; })));
  });

  if (q) q.addEventListener('input', showList);
  showList();
  showDetail(current);
  showCalc();
  showPrereqs();
}

var api = {
  renderAdas18: renderAdas18,
  SYSTEMS: SYSTEMS,
  TRIGGERS: TRIGGERS,
  METHODS: METHODS,
  PREREQS: PREREQS,
  FAULTS: FAULTS,
  ALIGNMENT: ALIGNMENT,
  ROAD_TEST: ROAD_TEST,
  GLOSSARY: GLOSSARY,
  GENERIC: GENERIC,
  VERIFY: VERIFY,
  SAFETY_MAIN: SAFETY_MAIN,
  systemById: systemById,
  searchSystems: searchSystems,
  searchTriggers: searchTriggers,
  searchAll: searchAll,
  toeTotal: toeTotal,
  alignmentCalc: alignmentCalc,
  degToMinutes: degToMinutes,
  minutesToDeg: minutesToDeg,
  fmtDeg: fmtDeg,
  summaryText: summaryText,
  checklistText: checklistText
};
if (typeof window !== 'undefined') window.MecanoAdas18 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
