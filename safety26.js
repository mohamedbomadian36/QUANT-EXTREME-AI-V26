'use strict';
/* MecanoData safety26 (v26) — LOCAL ONLY, no network, nothing sent.
   🛡️ SRS & occupant safety generic guide (GENERIC — NOT OEM).
   Airbag system concept (modules, crash sensors, pretensioners,
   clockspring concept), seatbelts, ISOFIX/child seats concept and
   rear-facing guidance generic, warning-lamp logic concept and
   glossary, after-crash concept, battery-disconnect wait concept
   per manual only, 12-fault checklist.
   SPECIALIST ONLY: this guide is concept/observation only. It
   gives NO probing or measuring of airbag circuits, NO bypass or
   resistor tricks, NO deployment instructions, NO dismantling,
   repair or reset procedure for SRS, pretensioners or belts
   beyond ordinary visual checks described in the owner manual.
   Never probe an SRS circuit. No bypass, ever. Deployed parts
   are never reused. Battery-disconnect wait: manual only — this
   guide invents no wait time and presents none as a spec.
   Every value is GENERIC—VERIFY from the official manual for
   the exact car; child-seat choice also from the seat maker and
   the law where you drive. Calculators only do physics/arithmetic
   on numbers the user enters, with generic teaching bands
   labelled verify — never an OEM specification.
   Parent integration: tab id safety26, root element id
   safety26Root, window.MecanoSafety26.renderSafety26(rootEl).
   State lives in localStorage key mecano_safety26_v1 (this
   device only). Pure helpers first (tested in Node by
   test-safety26.mjs); DOM rendering is defensive (guarded
   localStorage, esc() on all user text). */
(function () {

var SAFETY_KEY = 'mecano_safety26_v1';
var TAB_ID = 'safety26';
var ROOT_ID = 'safety26Root';
var GENERIC = 'GENERIC — NOT OEM';

function part(id, en, darija, note) {
  return { id: id, en: en, darija: darija, note: note };
}

/* ---------------- SRS / airbag system concept ----------------
   Concept and observation only. Specialist only throughout:
   never probe, never bypass, no deployment instructions. */

var SRS = [
  part('srs-system-concept', 'SRS concept: supplemental restraint system',
    'نظام الحماية الإضافي SRS: الفكرة العامة',
    'GENERIC—VERIFY: SRS (supplemental restraint system) is the ' +
    'generic name for airbags plus belt pretensioners working ' +
    'with the seatbelts — supplemental means it adds to belts, ' +
    'never replaces them, so an unbelted occupant is not ' +
    'protected by an airbag alone. A control unit watches crash ' +
    'sensors and decides in a crash whether to fire which ' +
    'devices. Layout, device count, thresholds and procedures ' +
    'are manual data for the exact car. Specialist only: never ' +
    'probe SRS wiring, never bypass anything, and treat any ' +
    'SRS warning lamp as a specialist job.'),
  part('srs-airbag-modules', 'Airbag modules: driver, passenger, side, curtain concept',
    'وحدات الوسائد الهوائية: السائق والراكب والجانبية',
    'GENERIC—VERIFY: generically, cars may have a driver airbag ' +
    'in the steering wheel, a passenger airbag in the fascia, ' +
    'side airbags in seats or doors, curtain airbags along the ' +
    'roof rails, knee airbags and more, each a folded bag with ' +
    'a gas generator behind a trim cover marked AIRBAG or SRS. ' +
    'Which are fitted, where, and how they deploy is manual ' +
    'data for the exact car. Specialist only: never probe, ' +
    'dismantle, strike, heat or sit/lean against a module ' +
    'cover, never put objects over a cover, and never reuse a ' +
    'deployed module — replacement is specialist/dealer work.'),
  part('srs-crash-sensors', 'Crash sensors and control unit concept',
    'حساسات الصدمة ووحدة التحكم',
    'GENERIC—VERIFY: generically, crash/acceleration sensors ' +
    'around the body plus sensors inside the SRS control unit ' +
    'report a crash pulse; the control unit compares it with ' +
    'its programmed logic, checks belt/occupancy inputs on ' +
    'many cars, fires the needed devices and stores fault/' +
    'crash records. Sensor positions, logic and records are ' +
    'manual/specialist data. Specialist only: never probe ' +
    'sensor or control-unit wiring, never move, swap or ' +
    're-mount a sensor, and never assume a sensor that looks ' +
    'undamaged after a crash is fit to keep — the specialist ' +
    'and the manual decide.'),
  part('srs-pretensioners', 'Seatbelt pretensioners concept',
    'شدّادات حزام الأمان عند الصدمة',
    'GENERIC—VERIFY: a pretensioner generically pulls belt ' +
    'webbing tight in the first moments of a crash, either at ' +
    'the buckle or at the retractor, using a small pyrotechnic ' +
    'or motor drive, so the occupant is coupled to the car ' +
    'earlier. A fired pretensioner often leaves the belt ' +
    'locked, slack or the buckle pulled down, and it is a ' +
    'single-use device. Specialist only: never probe a ' +
    'pretensioner, never bypass it, never reuse a fired one, ' +
    'and after any deployment the belt assembly is replaced ' +
    'only by a specialist per the manual.'),
  part('srs-clockspring', 'Clockspring / spiral cable concept (steering wheel)',
    'الزنبرك الحلزوني في عجلة القيادة',
    'GENERIC—VERIFY: the clockspring (spiral cable / rotary ' +
    'coupler) generically carries circuits between the fixed ' +
    'column and the turning steering wheel — driver airbag, ' +
    'horn and wheel switches — as a wound ribbon that must ' +
    'stay centred through the steering travel. A damaged or ' +
    'off-centre clockspring can show as SRS lamp on, horn or ' +
    'wheel controls dead, or noise when turning (generic ' +
    'symptoms only). Specialist only: never probe the driver ' +
    'airbag circuit through it, never bypass it, and any ' +
    'removal, centring or replacement is manual/specialist ' +
    'work with the wheel position controlled.'),
  part('srs-seat-occupancy', 'Seat occupancy / passenger detection concept',
    'حساس وجود الراكب في المقعد',
    'GENERIC—VERIFY: many cars generically sense whether a ' +
    'seat is occupied, and sometimes the occupant size class, ' +
    'with a mat or sensors in the seat cushion, feeding belt ' +
    'reminder and passenger-airbag logic. Heavy objects, a ' +
    'child seat, a kneeling passenger or a damaged mat can ' +
    'confuse the reminder or the airbag-status lamp ' +
    '(generic). What the system decides is manual data for ' +
    'the exact car. Specialist only: never probe seat wiring ' +
    'or the mat, never bypass occupancy sensing, and report ' +
    'odd reminder/status behaviour to a specialist instead ' +
    'of unplugging anything under the seat.'),
  part('srs-buckle-switch', 'Belt buckle switch concept',
    'مفتاح قفل حزام الأمان',
    'GENERIC—VERIFY: a buckle switch generically tells the ' +
    'car whether the belt tongue is latched, driving the ' +
    'belt-reminder lamp/chime and, on many cars, SRS logic. ' +
    'Dirt, a damaged buckle, a wrong tongue or a wiring fault ' +
    'can make the reminder stay on with the belt buckled, or ' +
    'stay silent unbuckled (generic). Switch type, logic and ' +
    'tests are manual data. Specialist only: never probe ' +
    'buckle/pretensioner wiring, never bypass the switch or ' +
    'use a dummy tongue to silence the reminder — a silenced ' +
    'reminder with an unworn belt removes the protection.'),
  part('srs-warning-lamp-logic', 'SRS warning lamp logic concept (bulb check, stays on)',
    'منطق لمبة تحذير SRS عند التشغيل',
    'GENERIC—VERIFY: generically the SRS lamp lights briefly ' +
    'at switch-on as a bulb/system check, then goes out if ' +
    'the self-check passes; a lamp that stays on, comes on ' +
    'while driving, flashes, or never lights at all means ' +
    'the system has found a fault or the lamp circuit itself ' +
    'is faulty, and protection may be reduced or absent. ' +
    'Exact lamp behaviour is manual data for the exact car. ' +
    'Specialist only: never probe to chase the lamp, never ' +
    'bypass or blank it, never clear it and hope — have the ' +
    'fault read and repaired by a specialist.'),
  part('srs-battery-disconnect-wait', 'Battery disconnect and wait: manual only concept',
    'فصل البطارية والانتظار: غير من الدليل',
    'GENERIC—VERIFY: SRS control units generically hold ' +
    'reserve energy so devices can still fire if crash damage ' +
    'cuts battery power, which is why manuals specify a ' +
    'battery-disconnect and wait procedure before any ' +
    'specialist SRS work. The wait, the disconnect order and ' +
    'the whole procedure are manual data for the exact car ' +
    'only — this guide gives no wait time and no procedure, ' +
    'and no remembered number from another car is a spec. ' +
    'Specialist only: disconnecting the battery does not make ' +
    'SRS work safe for a non-specialist; never probe, never ' +
    'bypass, whatever the battery state.'),
  part('srs-no-probe-no-bypass', 'Never probe, never bypass: no resistors, no dummy loads',
    'ممنوع القياس وممنوع التحايل على نظام SRS',
    'GENERIC—VERIFY: airbag and pretensioner firing circuits ' +
    'must never be probed or measured with test lamps, ' +
    'multimeters or powered probes, and must never be ' +
    'bypassed with resistors, dummy loads, joined wires or ' +
    'emulators to put a lamp out — that hides a real fault, ' +
    'can fire a device, and leaves occupants unprotected ' +
    'while looking fixed. This guide gives no such method ' +
    'and no circuit values. Specialist only, with the manual ' +
    'procedure and approved diagnostic equipment: that is ' +
    'the only route for any SRS lamp or deployment concern.')
];

/* ---------------- seatbelts ---------------- */

var BELTS = [
  part('belt-how-it-works', 'Seatbelt concept: webbing, retractor, load limiter',
    'كيفاش كيخدم حزام الأمان',
    'GENERIC—VERIFY: generically, webbing runs from a ' +
    'retractor that locks under sudden pull or deceleration, ' +
    'across the pelvis and chest to the buckle; many ' +
    'retractors add a load limiter that pays out webbing in a ' +
    'controlled way in a severe crash, working with the ' +
    'pretensioner and airbag. Belt layout, limiter and ' +
    'pretensioner design are manual data for the exact car. ' +
    'Specialist only for retractor/pretensioner faults: never ' +
    'probe pretensioner wiring, never open a retractor, and ' +
    'never reuse a belt assembly after a crash deployment.'),
  part('belt-wearing-fit', 'Wearing and fit: lap low, shoulder across chest',
    'لبس الحزام صحيح: الحوض والصدر',
    'GENERIC—VERIFY: generically, wear the lap part low and ' +
    'snug on the pelvis (not the stomach), the shoulder part ' +
    'across the centre of the chest and shoulder (not the ' +
    'neck, face or under the arm), webbing flat with no ' +
    'twists, seat upright enough and head restraint set per ' +
    'the manual. Thick clothing, reclined seats and slack ' +
    'all delay the belt catching the body. Exact adjustment, ' +
    'height-anchor use and pregnancy/medical guidance are ' +
    'manual/medical data — follow the manual for the exact ' +
    'car and ask a professional where the manual is unclear.'),
  part('belt-webbing-inspection', 'Webbing inspection: cuts, fraying, stitching, fading',
    'فحص نسيج الحزام: قطع وتمزق وخياطة',
    'GENERIC—VERIFY: inspect the full webbing length in good ' +
    'light, pulling it out slowly: look and feel for cuts, ' +
    'frayed edges, broken stitching, pulled loops, stiffness, ' +
    'fading, chemical or heat damage and permanent twists. ' +
    'Any cut, broken stitching or chemical damage means the ' +
    'belt cannot be trusted; the verdict helper only scores ' +
    'what you enter. Never sew, glue, tape or otherwise ' +
    'repair webbing. Replacement belt assemblies and ' +
    'pretensioner handling are specialist/manual work — ' +
    'never probe pretensioner wiring while inspecting.'),
  part('belt-retractor-behaviour', 'Retractor behaviour: slow pull free, sharp pull locks',
    'سلوك بكرة الحزام عند السحب',
    'GENERIC—VERIFY: generically, webbing pulls out smoothly ' +
    'on a slow steady pull and locks on a sharp tug or hard ' +
    'braking, then retracts fully without help when released. ' +
    'Slow, weak or incomplete retraction, locking on a gentle ' +
    'pull, or not locking on a sharp tug points to dirt, ' +
    'twisted webbing, trim trapping the belt or a retractor ' +
    'fault (generic). Test only by hand on the webbing as ' +
    'the manual describes; retractor opening, pretensioner ' +
    'work and replacement are specialist only — never probe, ' +
    'never bypass, never reuse after deployment.'),
  part('belt-buckle-latch', 'Buckle latch and release check concept',
    'فحص قفل الحزام وفتحه',
    'GENERIC—VERIFY: generically, the tongue should click ' +
    'positively into the correct buckle, stay latched under a ' +
    'firm pull, and release cleanly with the button, every ' +
    'time, with the stalk/buckle undamaged and not buried ' +
    'under the seat or trim. A buckle that will not latch, ' +
    'releases by itself, or needs force is a do-not-use seat ' +
    'until repaired. Buckle/pretensioner replacement is ' +
    'specialist/manual work: never probe buckle wiring, ' +
    'never bypass the buckle switch, and never use a dummy ' +
    'tongue or an extender the manual does not approve.'),
  part('belt-after-crash', 'Belts after a crash: replace, do not reuse',
    'الأحزمة بعد الحادث: التبديل ماشي إعادة الاستعمال',
    'GENERIC—VERIFY: after a crash, belts that were worn, ' +
    'pretensioners that fired and webbing that took load may ' +
    'be stretched or internally damaged even when they look ' +
    'fine, and load limiters/pretensioners are single-use. ' +
    'Which assemblies must be replaced after which crash is ' +
    'manual/specialist data for the exact car. Specialist ' +
    'only: never reuse deployed or crash-loaded parts, never ' +
    'probe pretensioners, never bypass a fired unit to put ' +
    'the lamp out, and do not carry passengers on a belt ' +
    'whose history you do not know.'),
  part('belt-reminder', 'Belt reminder lamp and chime concept',
    'لمبة وصوت تذكير حزام الأمان',
    'GENERIC—VERIFY: generically, the reminder lamp/chime ' +
    'warns when an occupied seat has an unlatched belt, using ' +
    'buckle switches and, on many cars, seat occupancy ' +
    'sensing; some cars escalate the chime with speed or ' +
    'time. Exact logic is manual data for the exact car. A ' +
    'reminder that sounds with every belt latched, or never ' +
    'sounds unlatched, is a fault to report, not to silence: ' +
    'specialist only, never probe buckle/seat wiring, never ' +
    'bypass the switch, and never fit a dummy tongue.'),
  part('belt-head-restraint-seat', 'Seat position and head restraint concept',
    'وضعية المقعد ومسند الرأس',
    'GENERIC—VERIFY: generically, sit as far back from the ' +
    'steering wheel/fascia airbag as you can while reaching ' +
    'controls properly, seatback fairly upright, and set the ' +
    'head restraint so its centre is about level with the ' +
    'centre of the head and close behind it, per the manual. ' +
    'Too close, too reclined or a low/absent head restraint ' +
    'worsens airbag and whiplash outcomes. Exact distances ' +
    'and adjustment are manual data for the exact car; ' +
    'damaged seat frames, rails or head restraints are ' +
    'specialist work, and seat airbag wiring is never probed.'),
  part('belt-extenders-accessories', 'Extenders, comfort clips and accessories caution',
    'وصلات الحزام والإكسسوارات: الحذر',
    'GENERIC—VERIFY: generically, only belt extenders or ' +
    'accessories approved in the manual for the exact car and ' +
    'seat should be used; comfort clips that hold webbing ' +
    'away from the body, unapproved extenders and dummy ' +
    'tongues add slack or defeat the reminder and can make ' +
    'the belt load the wrong part of the body. What is ' +
    'approved is manual data. If the standard belt does not ' +
    'fit an occupant, ask the manufacturer/dealer or a ' +
    'specialist for the approved solution — never bypass ' +
    'the reminder and never modify webbing or buckles.')
];

/* ---------------- child seats / ISOFIX ---------------- */

var CHILD = [
  part('child-isofix-concept', 'ISOFIX concept: rigid anchors and top tether / support leg',
    'نظام ISOFIX: نقاط التثبيت',
    'GENERIC—VERIFY: ISOFIX generically anchors a child seat ' +
    'rigidly to built-in points between seat base and back, ' +
    'usually with a top tether strap or a support leg as the ' +
    'third point against rotation, with click indicators on ' +
    'many seats. Which seating positions have anchors, ' +
    'tether points and approval for which seat is manual ' +
    'data for the exact car plus the seat maker instructions. ' +
    'A loose, bent or missing anchor is specialist work; ' +
    'never probe seat airbag/occupancy wiring while hunting ' +
    'for anchors, and never improvise anchor points.'),
  part('child-rear-facing', 'Rear-facing guidance generic: as long as seat + law allow',
    'المقعد الموجه للخلف: أطول مدة ممكنة',
    'GENERIC—VERIFY: generically, rear-facing spreads crash ' +
    'forces over the child seat shell and the child back/head, ' +
    'so guidance is to keep a child rear-facing as long as ' +
    'the seat maker limits and the law where you drive allow, ' +
    'and never turn forward early just for leg room or age ' +
    'alone. The exact age/height/weight limits are seat-maker ' +
    'data and the legal minimum is law, not this guide: check ' +
    'the seat maker instructions, the car manual and the law. ' +
    'The band helper ' +
    'is a generic teaching aid only and decides nothing.'),
  part('child-seat-bands', 'Child seat size bands concept (height/weight, maker labels)',
    'مقاسات مقاعد الأطفال حسب الطول والوزن',
    'GENERIC—VERIFY: child seats generically are approved ' +
    'for a height range, a weight range, or both, printed on ' +
    'the seat label and in its instructions; a child outside ' +
    'the approved range, or with harness/booster fit wrong ' +
    'for their size, is not protected as tested. Band names ' +
    'and limits differ by approval system and market. Always ' +
    'check the seat maker label/instructions and the law ' +
    'where you drive; the calculator bands are generic ' +
    'teaching bands labelled verify, never a legal or maker ' +
    'approval, and the car manual lists approved positions.'),
  part('child-harness-fit', 'Harness fit concept: snug, flat, correct height',
    'ضبط حزام مقعد الطفل',
    'GENERIC—VERIFY: generically, harness straps lie flat ' +
    'with no twists, snug against the child with bulky coats ' +
    'removed, buckle low, and shoulder-strap height set as ' +
    'the seat maker directs for rear- or forward-facing use. ' +
    'Slack and twists let the child move too far before the ' +
    'harness loads. Exact routing, height slots and tightness ' +
    'checks are seat-maker data: follow the seat instructions ' +
    'and car manual ' +
    'every trip, recheck after growth or clothing changes, ' +
    'and replace a seat whose harness/webbing is damaged — ' +
    'never sew or modify child-seat webbing.'),
  part('child-booster-belt-fit', 'Booster and adult belt fit concept',
    'المقعد الرافع وملاءمة حزام الكبار',
    'GENERIC—VERIFY: a booster generically raises the child ' +
    'so the adult lap belt sits low on the pelvis and the ' +
    'shoulder belt crosses the chest/shoulder, not the neck ' +
    'or stomach, with knees bending at the seat edge and the ' +
    'child able to sit correctly for the whole trip. Moving ' +
    'to belt alone too early gives poor belt geometry. When ' +
    'to stop using a booster is seat-maker guidance plus the ' +
    'law where you drive and the car manual — check all ' +
    'three; the generic band helper never overrides them.'),
  part('child-front-seat-airbag', 'Child seat and passenger airbag: manual + law only',
    'مقعد الطفل والوسادة الهوائية الأمامية',
    'GENERIC—VERIFY: a rear-facing child seat in front of an ' +
    'active passenger airbag is generically extremely ' +
    'dangerous, and whether/how a passenger airbag may be ' +
    'switched off, and whether a child may ride in front at ' +
    'all, is manual data for the exact car plus the law ' +
    'where you drive. Follow both exactly, use the airbag-' +
    'status lamp as the manual describes, and prefer a rear ' +
    'seat where the manual allows. Specialist only for any ' +
    'airbag switch/status fault: never probe, never bypass, ' +
    'and never guess the airbag state.'),
  part('child-seat-install-check', 'Installation check concept: movement, routing, indicators',
    'فحص تركيب مقعد الطفل',
    'GENERIC—VERIFY: after fitting by the seat maker and car ' +
    'manual instructions, generically check anchor clicks/' +
    'indicators, tether or support-leg setting, belt routing ' +
    'and lock-off use where belt-fitted, and that the seat ' +
    'does not move excessively when pushed/pulled as the ' +
    'maker describes. Movement limits and the check method ' +
    'are seat-maker data. Recheck after removing/refitting, ' +
    'after another driver moves the seat, and regularly in ' +
    'use; a seat that will not install tightly in that ' +
    'position needs maker/dealer advice, not force.'),
  part('child-seat-history-expiry', 'Used child seats: crash history, expiry, missing parts',
    'مقاعد الأطفال المستعملة وتاريخها',
    'GENERIC—VERIFY: generically, a child seat that has been ' +
    'in a crash, is past the maker expiry/service life, is ' +
    'missing parts/instructions, or has unknown history ' +
    'cannot be trusted, because shell, harness and energy-' +
    'absorbing parts may be weakened invisibly. Expiry, crash-' +
    'replacement rules and spare parts are seat-maker data; ' +
    'legal approval marking is law/maker data, and approved ' +
    'positions are car manual data. Do not reuse ' +
    'a crashed or expired seat, do not modify it, and dispose ' +
    'of it so it is not reused by someone else.'),
  part('child-loose-objects', 'Loose objects, pets and cargo as projectiles concept',
    'الأغراض السائبة كتولي مقذوفات عند الصدمة',
    'GENERIC—VERIFY: in a crash, unsecured objects keep ' +
    'moving at the car speed until they hit something: ' +
    'generically, secure luggage low in the boot, use cargo ' +
    'nets/dividers the manual approves, restrain pets with a ' +
    'proper harness/carrier, and keep heavy items out of the ' +
    'cabin and off the parcel shelf. Load limits and anchor ' +
    'points are manual data for the exact car. Kinetic-energy ' +
    'calculator figures are physics on your entered mass and ' +
    'speed only — they show why even small objects matter.')
];

/* ---------------- warning-lamp glossary ----------------
   Generic symbol meanings only: colour, symbol and behaviour
   vary by car — the manual for the exact car decides.
   priority: lower = deal with sooner (generic teaching order). */

function lamp(id, en, darija, colour, priority, action, note) {
  return { id: id, en: en, darija: darija, colour: colour,
    priority: priority, action: action, note: note };
}

var LAMPS = [
  lamp('lamp-brake-system', 'Brake system warning lamp',
    'لمبة نظام الفرامل', 'red (generic, varies)', 1,
    'stop safely, do not drive on, specialist recovery',
    'GENERIC—VERIFY: generically a red brake lamp can mean ' +
    'low brake fluid, a hydraulic fault or the parking brake ' +
    'still applied, and braking may be seriously reduced. ' +
    'Symbol, colour and exact meaning are manual data for ' +
    'the exact car. Stop safely, check only what the manual ' +
    'allows an owner to check, and get specialist help — ' +
    'never drive on hoping it clears, and never probe SRS/' +
    'pretensioner wiring while investigating anything.'),
  lamp('lamp-srs-airbag', 'SRS / airbag warning lamp',
    'لمبة الوسائد الهوائية SRS', 'red or amber (generic, varies)', 2,
    'specialist promptly: protection may be reduced or absent',
    'GENERIC—VERIFY: generically the SRS lamp lights at ' +
    'switch-on for its check, then goes out; staying on, ' +
    'flashing, coming on while driving or never lighting ' +
    'means an SRS fault or lamp fault, and airbags/' +
    'pretensioners may not deploy as intended. Exact ' +
    'behaviour is manual data for the exact car. Specialist ' +
    'only: never probe airbag circuits, never bypass or ' +
    'blank the lamp, never clear it without repair — have ' +
    'it diagnosed and repaired by a specialist promptly.'),
  lamp('lamp-seatbelt-reminder', 'Seatbelt reminder lamp / chime',
    'لمبة تذكير حزام الأمان', 'red (generic, varies)', 3,
    'belt up every occupied seat; fault if it disagrees',
    'GENERIC—VERIFY: generically this lamp/chime warns that ' +
    'an occupied seat has an unlatched belt, using buckle ' +
    'switches and often occupancy sensing. Exact logic is ' +
    'manual data for the exact car. Belt every occupant ' +
    'first; if it warns with all belts latched, or stays ' +
    'silent unlatched, report it as a fault. Specialist ' +
    'only: never probe buckle/seat wiring, never bypass the ' +
    'switch, and never use a dummy tongue to silence it.'),
  lamp('lamp-passenger-airbag-off', 'Passenger airbag OFF status lamp',
    'لمبة إيقاف وسادة الراكب الأمامية',
    'amber text/symbol (generic, varies)', 4,
    'confirm it matches manual, child seat and occupant',
    'GENERIC—VERIFY: generically this status lamp shows the ' +
    'passenger airbag is switched off or suppressed, which ' +
    'must match the manual instructions, whether a child ' +
    'seat is fitted in front, and the law where you drive. ' +
    'A status that does not match the switch/occupant, or a ' +
    'lamp that never lights at check, is a fault. Exact ' +
    'meaning is manual data. Specialist only for faults: ' +
    'never probe, never bypass, never guess the state.'),
  lamp('lamp-abs', 'ABS warning lamp',
    'لمبة نظام منع انغلاق الفرامل ABS',
    'amber (generic, varies)', 5,
    'specialist soon: ABS/assist may be off, brake gently',
    'GENERIC—VERIFY: generically an ABS lamp staying on ' +
    'means anti-lock braking, and often linked stability/' +
    'brake-assist functions, are unavailable, while basic ' +
    'braking usually remains — stopping distances on slippery ' +
    'surfaces can grow. Exact meaning and what still works ' +
    'are manual data for the exact car. Drive gently to a ' +
    'specialist promptly; combined with a red brake lamp, ' +
    'stop safely instead and get recovery help.'),
  lamp('lamp-esc-traction', 'ESC / traction control lamp (steady vs flashing)',
    'لمبة الثبات والجر ESC', 'amber (generic, varies)', 6,
    'flashing = working; steady = specialist soon',
    'GENERIC—VERIFY: generically, an ESC/traction lamp ' +
    'flashing while driving means the system is intervening ' +
    'on a slippery surface — ease off smoothly; a lamp ' +
    'staying on steadily means a fault or the system is ' +
    'switched off, so stability help may be absent. Exact ' +
    'symbols and switch logic are manual data for the exact ' +
    'car. A steady lamp, or one with ABS/SRS lamps, goes to ' +
    'a specialist; never probe wheel/seat/SRS wiring.'),
  lamp('lamp-tyre-pressure', 'Tyre pressure (TPMS) warning lamp',
    'لمبة ضغط العجلات', 'amber (generic, varies)', 7,
    'check pressures safely, inspect tyre, specialist if flat',
    'GENERIC—VERIFY: generically this lamp warns that one ' +
    'or more tyres are significantly under-inflated or the ' +
    'monitoring system has a fault; under-inflation harms ' +
    'braking, steering and tyre life and can end in a ' +
    'blowout. Pressures, reset method and spare-wheel rules ' +
    'are manual data for the exact car. Stop somewhere safe, ' +
    'check pressures with a gauge, inspect for damage, and ' +
    'do not just reset the lamp and drive on.'),
  lamp('lamp-door-open', 'Door / tailgate open warning',
    'لمبة باب مفتوح', 'red or amber (generic, varies)', 8,
    'stop safely and close/latch the door properly',
    'GENERIC—VERIFY: generically this warning shows a door, ' +
    'tailgate or bonnet is not fully latched; a door on its ' +
    'secondary safety catch can fly open and also defeats ' +
    'side-impact and curtain-airbag protection geometry. ' +
    'Exact display is manual data for the exact car. Stop ' +
    'safely, close and prove each latch, and if a door will ' +
    'not latch properly do not drive on it — specialist/' +
    'manual repair, never probe door SRS wiring.'),
  lamp('lamp-child-lock', 'Child lock / rear door lock status concept',
    'قفل الأطفال في الأبواب الخلفية',
    'switch/indicator (generic, varies)', 9,
    'set per manual; rear occupants must know exit plan',
    'GENERIC—VERIFY: generically, child locks stop rear ' +
    'doors opening from inside, protecting children in ' +
    'motion but also affecting emergency exit, so every ' +
    'rear occupant plan must match the manual for the exact ' +
    'car. Switch type, indicator and window-lock links are ' +
    'manual data. Prove the setting after any change, tell ' +
    'adult rear passengers how they will get out, and have ' +
    'a faulty lock repaired — never probe door wiring that ' +
    'may sit beside side-airbag parts.'),
  lamp('lamp-bulb-check', 'Bulb check at switch-on: lamps that never light',
    'فحص اللمبات عند التشغيل',
    'all colours (generic, varies)', 10,
    'a safety lamp that never lights is itself a fault',
    'GENERIC—VERIFY: generically, warning lamps light ' +
    'briefly at switch-on so you can see they work; an SRS, ' +
    'brake, ABS or belt lamp that never lights may be ' +
    'blanked, faulty or bypassed, hiding a real fault. ' +
    'Which lamps check, and for how long, is manual data ' +
    'for the exact car — learn your car normal check. ' +
    'Specialist only if a safety lamp is missing: never ' +
    'probe the cluster/SRS wiring and never accept a ' +
    'blanked lamp as a repair.')
];

/* ---------------- after crash / specialist rules ---------------- */

var AFTER = [
  part('after-crash-first', 'After a crash: people first, then specialist assessment',
    'بعد الحادث: الناس أولا ثم تقييم المختص',
    'GENERIC—VERIFY: generically after a crash, protect ' +
    'people first — stop safely, hazards on, emergency ' +
    'services, first aid, move only if safe — then treat the ' +
    'car as unknown: airbags/pretensioners may have fired, ' +
    'sensors, belts, seat frames and structure may be ' +
    'damaged invisibly. What may be driven, towed or reused ' +
    'is manual/specialist/insurer data. Specialist only: ' +
    'never probe SRS parts after a crash, never bypass a ' +
    'lamp to make the car look repaired, and never reuse ' +
    'deployed parts.'),
  part('after-deployed-parts', 'Deployed airbags/pretensioners: never reuse, specialist disposal',
    'الوسائد المنفجرة: ممنوع إعادة الاستعمال',
    'GENERIC—VERIFY: a deployed airbag, fired pretensioner, ' +
    'crashed sensor, control unit with crash records and ' +
    'crash-loaded belts are single-use safety parts: they ' +
    'are replaced with correct new parts by a specialist/' +
    'dealer per the manual, and old pyrotechnic parts are ' +
    'disposed of by the specialist route, not household ' +
    'waste. Never reuse deployed parts, never buy unknown-' +
    'history SRS parts, never probe or attempt to fire/' +
    'dismantle them, and never bypass their circuits to put ' +
    'the warning lamp out.'),
  part('after-undeployed-crash', 'Crash with no deployment: still specialist assessment',
    'حادث بلا انفجار الوسائد: التقييم ضروري',
    'GENERIC—VERIFY: no deployment does not prove no damage: ' +
    'generically, sensors, wiring, belts, buckles, seat ' +
    'frames, child seats and structure can be harmed below ' +
    'the deployment threshold, and fault/crash records may ' +
    'be stored. Whether the car, belts and child seat may ' +
    'stay in use is manual/specialist and seat-maker data. ' +
    'Specialist only: have the SRS lamp behaviour and ' +
    'stored faults checked, never probe to decide yourself, ' +
    'and never bypass anything the crash disturbed.'),
  part('after-battery-wait-rule', 'Battery disconnect wait rule: manual only, no invented time',
    'قاعدة انتظار فصل البطارية: غير من الدليل',
    'GENERIC—VERIFY: reserve energy in the SRS system is why ' +
    'the manual specifies disconnect and wait steps before ' +
    'specialist SRS work; the wait and order for the exact ' +
    'car come only from its official manual. This guide ' +
    'states no wait time, because a remembered time from ' +
    'another car presented as a spec could be dangerously ' +
    'wrong. Specialist only regardless: battery disconnected ' +
    'does not authorise probing, bypassing, dismantling or ' +
    'deploying anything, and reconnecting follows the manual.'),
  part('after-diagnostic-scan', 'Diagnostic scan concept: read faults, repair cause, recheck',
    'قراءة الأعطال بالتشخيص وإصلاح السبب',
    'GENERIC—VERIFY: generically, a specialist reads SRS ' +
    'fault codes and live status with approved diagnostic ' +
    'equipment, repairs the cause with correct parts per the ' +
    'manual, then proves the lamp bulb-check and self-check ' +
    'pass. Codes point to a circuit/area, not automatically ' +
    'to a part to swap, and clearing a code is not a repair. ' +
    'Never probe firing circuits to chase a code, never ' +
    'bypass with resistors/emulators, and never accept a ' +
    'cleared lamp with no cause found as fixed.'),
  part('after-used-srs-parts', 'Used / unknown-history SRS parts caution',
    'قطع SRS المستعملة ومجهولة التاريخ',
    'GENERIC—VERIFY: generically, airbags, pretensioners, ' +
    'sensors and control units of unknown history may be ' +
    'deployed, flooded, recalled, wrong-variant or ' +
    'counterfeit, and none of that is visible from outside. ' +
    'Correct part identity and approval are manual/parts ' +
    'data for the exact car. Specialist/dealer supply and ' +
    'fitting only: never reuse deployed parts, never probe ' +
    'a part to test it, never bypass a mismatch, and walk ' +
    'away from any repair that hides the lamp instead of ' +
    'restoring the system.'),
  part('after-recalls-updates', 'Recalls and safety updates concept',
    'استدعاءات السلامة والتحديثات',
    'GENERIC—VERIFY: manufacturers generically recall cars ' +
    'for airbag, belt, sensor and child-seat-anchor defects, ' +
    'sometimes years after sale, and the remedy is a ' +
    'specialist/dealer procedure per the manual/recall ' +
    'notice. Check recall status through the manufacturer/' +
    'dealer route for the exact car, keep owner details ' +
    'current where the system allows, and never ignore an ' +
    'SRS recall letter. Specialist only: never probe, never ' +
    'bypass, and never treat a recall part as a DIY swap.'),
  part('after-when-not-to-drive', 'When not to drive: red lamps, deployed parts, damaged belts',
    'إمتى ما تسوقش: لمبات حمراء وأحزمة متضررة',
    'GENERIC—VERIFY: generically, do not drive, or drive ' +
    'only as the manual directs to a specialist, with a red ' +
    'brake lamp, deployed airbags/pretensioners, a belt ' +
    'that will not latch or has cut webbing, a door that ' +
    'will not latch, or a child seat that cannot be fitted ' +
    'correctly. Exact do-not-drive rules are manual data ' +
    'for the exact car plus the law. Specialist only for ' +
    'the repair: never probe SRS circuits, never bypass a ' +
    'lamp, and never reuse deployed or damaged safety parts.')
];

/* ---------------- fault checklist (12) ----------------
   Observation and referral only: every SRS fault ends at a
   specialist. No probing, no bypass, no deployment steps. */

function fault(id, en, darija, cause, next) {
  return { id: id, en: en, darija: darija, cause: cause, next: next };
}

var FAULTS = [
  fault('fault-srs-lamp-on', 'SRS lamp stays on / comes on while driving',
    'لمبة SRS شاعلة وما كتطفاش',
    'Likely an SRS circuit, sensor, module, pretensioner, ' +
    'clockspring, seat/buckle input or control-unit fault ' +
    'found by self-check (generic); protection may be ' +
    'reduced or absent.',
    'Note when it appeared and any recent seat, steering, ' +
    'battery or crash history, then specialist diagnostic ' +
    'repair per manual. Never probe airbag circuits, never ' +
    'bypass or blank the lamp, never just clear the code.'),
  fault('fault-srs-lamp-never', 'SRS lamp never lights at switch-on check',
    'لمبة SRS ما كتشعلش عند التشغيل',
    'Likely lamp/cluster fault, power/earth fault, control-' +
    'unit fault, or a lamp blanked/bypassed to hide a fault ' +
    '(generic).',
    'Compare with the manual bulb-check description, then ' +
    'specialist repair — a missing safety lamp is a fault ' +
    'itself. Never probe cluster/SRS wiring and never ' +
    'accept a blanked lamp as a repair.'),
  fault('fault-belt-reminder-on', 'Belt reminder sounds with every belt latched',
    'تذكير الحزام كيصدع وكلشي لابس الحزام',
    'Likely buckle-switch, seat-occupancy, wiring or logic ' +
    'fault, or a heavy object/child seat read as an occupant ' +
    '(generic).',
    'Remove objects from seats, prove each tongue is in its ' +
    'correct buckle, check the manual logic, then specialist ' +
    'if it persists. Never probe buckle/seat wiring, never ' +
    'bypass the switch, never fit a dummy tongue.'),
  fault('fault-belt-reminder-silent', 'No belt reminder with belt unlatched',
    'ما كاين حتى تذكير والحزام ما ملابسش',
    'Likely buckle-switch, occupancy, lamp/chime or logic ' +
    'fault, or a bypass/dummy tongue fitted previously ' +
    '(generic).',
    'Check the manual reminder logic and look for dummy ' +
    'tongues, then specialist repair. Belt up regardless: ' +
    'never probe the circuits and never bypass a reminder ' +
    'that is trying to protect the occupant.'),
  fault('fault-passenger-airbag-status', 'Passenger airbag OFF lamp unexpected / mismatched',
    'لمبة إيقاف وسادة الراكب ما مطابقاش',
    'Likely switch position, occupancy classification, child-' +
    'seat presence, lamp or SRS fault (generic); the real ' +
    'airbag state may not match what you assume.',
    'Stop and reconcile switch, occupant/child seat, manual ' +
    'instructions and the law before carrying anyone there; ' +
    'specialist for any mismatch. Never probe, never bypass, ' +
    'never guess the passenger airbag state.'),
  fault('fault-belt-slow-retract', 'Belt retracts slowly / webbing hangs slack',
    'الحزام كيرجع ببطء وكيبقى مرخي',
    'Likely dirty/twisted webbing, trim trapping the belt, ' +
    'weak retractor spring or retractor damage (generic); ' +
    'slack delays belt protection in a crash.',
    'Pull webbing fully out slowly, check for twists/dirt/' +
    'trapping as the manual allows, and refer retractor ' +
    'faults to a specialist. Never open a retractor, never ' +
    'probe pretensioner wiring, never reuse after a crash.'),
  fault('fault-belt-wont-latch', 'Belt will not latch / releases by itself',
    'الحزام ما كيتقفلش ولا كيتحل بوحدو',
    'Likely dirt or damage in the buckle, wrong/damaged ' +
    'tongue, bent stalk or pretensioner/buckle assembly ' +
    'fault (generic).',
    'Treat that seat as do-not-use until repaired; inspect ' +
    'only visually and refer buckle/pretensioner work to a ' +
    'specialist per manual. Never probe buckle wiring, ' +
    'never bypass the switch, never force the tongue.'),
  fault('fault-webbing-damaged', 'Webbing cut, frayed, stiff or stitching broken',
    'نسيج الحزام مقطع ولا مهترئ ولا الخياطة مقطوعة',
    'Likely wear, sharp trim, chemical/heat/sun damage or ' +
    'crash loading weakening the webbing (generic); strength ' +
    'cannot be judged by eye once damaged.',
    'Score it in the webbing helper, treat cut/stitching/' +
    'chemical damage as replace, and have the assembly ' +
    'replaced by a specialist. Never sew, glue or tape ' +
    'webbing and never reuse a crash-loaded belt.'),
  fault('fault-clockspring-symptoms', 'SRS lamp + horn / wheel controls dead, noise turning',
    'لمبة SRS والكلاكسون وأزرار المقود ما خدامينش',
    'Likely clockspring/spiral-cable damage or off-centre ' +
    'fitting after steering work, affecting driver-airbag, ' +
    'horn and switch circuits together (generic symptoms).',
    'Note recent steering/alignment work and go to a ' +
    'specialist; do not keep turning lock-to-lock to test ' +
    'it. Never probe the driver airbag circuit, never bypass ' +
    'the clockspring, never centre it by guesswork.'),
  fault('fault-occupancy-odd', 'Seat occupancy behaviour odd (reminder/status changes)',
    'حساس وجود الراكب كيتصرف بغرابة',
    'Likely occupancy mat/sensor fault, seat-cover/trim ' +
    'interference, objects or child seat on the cushion, or ' +
    'wiring disturbed under the seat (generic).',
    'Remove objects, check manual occupancy behaviour, and ' +
    'refer persistent odd behaviour to a specialist. Never ' +
    'probe under-seat wiring or the mat and never bypass ' +
    'occupancy sensing to settle the lamp.'),
  fault('fault-isofix-loose', 'Child seat moves / ISOFIX will not click tight',
    'مقعد الطفل كيتحرك وISOFIX ما كيثبتش',
    'Likely wrong seating position, anchor guides/routing ' +
    'wrong, tether/support leg unset, seat/car incompatibility ' +
    'or damaged anchor (generic).',
    'Refit strictly by seat-maker and car manual ' +
    'instructions, prove clicks/indicators and movement ' +
    'check, and get maker/dealer advice if still loose. ' +
    'Never improvise anchors and never probe seat wiring.'),
  fault('fault-after-deployment', 'Airbag/pretensioner deployed or crash damage present',
    'الوسادة انفجرت ولا كاين ضرر من حادث',
    'Deployed devices, fired pretensioners, stored crash ' +
    'records and hidden structural/belt/sensor damage after ' +
    'a crash (generic); single-use parts are spent.',
    'People first, emergency services, then specialist/' +
    'dealer/insurer assessment per manual. Never reuse ' +
    'deployed parts, never probe or dismantle them, never ' +
    'bypass circuits to put the lamp out.')
];

/* ---------------- checklist (persisted, 12) ---------------- */

function check(id, en, darija) {
  return { id: id, en: en, darija: darija };
}

var CHECKS = [
  check('check-lamp-bulb-check', 'SRS/brake/ABS/belt lamps seen at switch-on check, then out',
    'لمبات السلامة تشافت عند التشغيل وطفات'),
  check('check-belts-visual', 'Every belt webbing inspected full length (cuts/fray/stitching)',
    'نسيج كل حزام تفتش على طولو'),
  check('check-buckles-latch', 'Every buckle latches with click, holds pull, releases cleanly',
    'كل قفل حزام كيتقفل وكيتحل صحيح'),
  check('check-retractors', 'Belts retract fully; sharp tug locks, slow pull free',
    'الأحزمة كترجع كاملة وكتقفل عند الجر'),
  check('check-belt-fit', 'Belt fit checked: lap low on pelvis, shoulder on chest, flat',
    'ملاءمة الحزام متأكدة على الحوض والصدر'),
  check('check-head-restraints', 'Head restraints set per manual, seats upright, distance ok',
    'مساند الرأس مضبوطة من الدليل'),
  check('check-child-seat-maker', 'Child seat fitted per seat maker + car manual, indicators ok',
    'مقعد الطفل مركب حسب صانعو ودليل السيارة'),
  check('check-child-rear-facing', 'Rear-facing kept as long as seat maker + law allow',
    'المقعد للخلف أطول مدة يسمح بها الصانع والقانون'),
  check('check-passenger-airbag-status', 'Passenger airbag status matches manual, occupant and law',
    'حالة وسادة الراكب مطابقة للدليل والقانون'),
  check('check-loose-objects', 'Loose objects/pets/cargo secured, nothing heavy in cabin',
    'الأغراض السائبة مثبتة وما كاين ثقيل في المقصورة'),
  check('check-no-bypass', 'No dummy tongues, bypasses or blanked lamps anywhere',
    'ما كاين تحايل ولا لمبات مغطاة'),
  check('check-specialist-route', 'Specialist/dealer route known for any SRS lamp or crash',
    'طريق المختص معروف لأي لمبة SRS ولا حادث')
];

/* ---------------- safety ---------------- */

var SAFETY = [
  { id: 'safety-specialist-only', darija: 'نظام SRS غير للمختصين فقط',
    en: 'SRS/airbags, pretensioners, crash sensors, clockspring, ' +
      'occupancy/buckle circuits and belt assemblies: specialist ' +
      'only, by the official manual for the exact car. This ' +
      'guide is GENERIC—VERIFY concept/observation only, not ' +
      'OEM, and gives no repair, dismantling or reset procedure.' },
  { id: 'safety-never-probe', darija: 'ممنوع قياس دوائر الوسائد الهوائية',
    en: 'Never probe or measure airbag/pretensioner firing ' +
      'circuits with a test lamp, multimeter or powered probe, ' +
      'and never probe sensor, clockspring, seat or buckle SRS ' +
      'wiring to chase a lamp. Probing can fire a device and ' +
      'proves nothing a specialist scan would not.' },
  { id: 'safety-no-bypass', darija: 'ممنوع التحايل: لا مقاومات ولا محاكيات',
    en: 'No bypass, ever: no resistors, dummy loads, emulators, ' +
      'joined wires, dummy belt tongues or blanked warning ' +
      'lamps. A bypass hides a real fault, can fire a device, ' +
      'and leaves occupants unprotected while looking fixed. ' +
      'Repair the cause, specialist only.' },
  { id: 'safety-no-deployment', darija: 'ممنوع محاولة تفجير الوسائد',
    en: 'No deployment instructions here and none to seek: never ' +
      'attempt to fire, dismantle, heat, strike or dispose of ' +
      'an airbag or pretensioner yourself. Deployed and ' +
      'undeployed pyrotechnic parts are specialist/dealer ' +
      'handling and disposal only.' },
  { id: 'safety-battery-wait', darija: 'انتظار فصل البطارية غير من الدليل الرسمي',
    en: 'Battery-disconnect wait: manual only. Reserve energy ' +
      'can fire SRS devices after disconnect, the wait/order ' +
      'for the exact car come only from its official manual, ' +
      'and this guide invents no wait time as a spec. Battery ' +
      'off never makes SRS work safe for a non-specialist.' },
  { id: 'safety-never-reuse', darija: 'ممنوع إعادة استعمال القطع المنفجرة',
    en: 'Never reuse deployed airbags, fired pretensioners, ' +
      'crashed sensors/control units, crash-loaded belts or a ' +
      'crashed/expired child seat, and never fit unknown-' +
      'history SRS parts. Single-use safety parts are replaced ' +
      'correct and new, specialist only.' },
  { id: 'safety-belts-always', darija: 'الحزام دائما: الوسادة مكملة ماشي بديلة',
    en: 'Belts always, every occupant, every trip: airbags are ' +
      'supplemental and can injure an unbelted or badly ' +
      'positioned occupant. Lap low on the pelvis, shoulder ' +
      'across the chest, webbing flat, seat upright, head ' +
      'restraint set per the manual.' },
  { id: 'safety-child-seat-law', darija: 'مقعد الطفل: تعليمات الصانع والقانون',
    en: 'Child seats: seat maker instructions, car manual ' +
      'approved positions and the law where you drive decide — ' +
      'generic bands in this guide decide nothing. Rear-facing ' +
      'as long as maker limits and law allow, and passenger-' +
      'airbag state exactly as the manual directs.' },
  { id: 'safety-after-crash', darija: 'بعد الحادث: الناس أولا والمختص يقيم',
    en: 'After a crash: people first, emergency services, then ' +
      'specialist/dealer/insurer assessment even with no ' +
      'deployment. Red brake lamp, deployed parts, damaged ' +
      'belts or a door that will not latch mean do not drive ' +
      'except as the manual directs.' }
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

/* kmhToMs / msToKmh: exact unit conversions (divide/multiply
   by 3.6) on USER-ENTERED speeds. Null junk/negative/absurd. */
function kmhToMs(kmh) {
  var v = parseNum(kmh);
  if (v == null || v < 0 || v > 1000) return null;
  return round3(v / 3.6);
}
function msToKmh(ms) {
  var v = parseNum(ms);
  if (v == null || v < 0 || v > 300) return null;
  return round3(v * 3.6);
}

/* kineticEnergy(massKg, speedKmh) -> physics on USER-ENTERED
   mass and speed: E = 1/2 m v^2, v converted km/h to m/s.
   Teaching arithmetic only; no crash outcome is predicted.
   Null junk/negative/zero mass/absurd. */
function kineticEnergy(massKg, speedKmh) {
  var m = parseNum(massKg), kmh = parseNum(speedKmh);
  if (m == null || kmh == null) return null;
  if (m <= 0 || m > 100000 || kmh < 0 || kmh > 400) return null;
  var ms = kmh / 3.6;
  var joules = 0.5 * m * ms * ms;
  return {
    massKg: round1(m), speedKmh: round1(kmh),
    speedMs: round2(ms),
    energyJ: Math.round(joules),
    energyKJ: round1(joules / 1000),
    label: 'Kinetic energy at ' + round1(kmh) + ' km/h (' +
      round2(ms) + ' m/s) for your entered mass ' + round1(m) +
      ' kg: 1/2 x m x v² = ' + Math.round(joules) + ' J (' +
      round1(joules / 1000) + ' kJ) (physics on your inputs; ' +
      'energy rises with speed squared, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* speedEnergyRatio(fromKmh, toKmh) -> (to/from)^2, the factor
   kinetic energy changes between two USER-ENTERED speeds for
   the same mass. Null junk/zero from/absurd. */
function speedEnergyRatio(fromKmh, toKmh) {
  var a = parseNum(fromKmh), b = parseNum(toKmh);
  if (a == null || b == null) return null;
  if (a <= 0 || a > 400 || b < 0 || b > 400) return null;
  var ratio = (b / a) * (b / a);
  return {
    fromKmh: round1(a), toKmh: round1(b),
    ratio: round3(ratio),
    label: 'Speed ' + round1(a) + ' to ' + round1(b) +
      ' km/h: kinetic energy x ' + round3(ratio) +
      ' for the same mass (energy follows speed squared, ' +
      'GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* stoppingDistance(speedKmh, reactionSec, decelMs2) -> physics
   on USER-ENTERED speed, reaction time and deceleration:
   reaction distance v*t plus braking distance v^2/(2a).
   Generic teaching arithmetic only: real stopping depends on
   tyres, road, brakes, load, gradient and driver, and no
   figure here is a specification. Null junk/absurd/zero decel. */
function stoppingDistance(speedKmh, reactionSec, decelMs2) {
  var kmh = parseNum(speedKmh), t = parseNum(reactionSec);
  var a = parseNum(decelMs2);
  if (kmh == null || t == null || a == null) return null;
  if (kmh < 0 || kmh > 400 || t < 0 || t > 10 ||
      a <= 0 || a > 20) return null;
  var ms = kmh / 3.6;
  var reactionM = ms * t;
  var brakingM = (ms * ms) / (2 * a);
  var totalM = reactionM + brakingM;
  return {
    speedKmh: round1(kmh), speedMs: round2(ms),
    reactionSec: round2(t), decelMs2: round2(a),
    reactionM: round1(reactionM), brakingM: round1(brakingM),
    totalM: round1(totalM),
    label: 'Stopping from ' + round1(kmh) + ' km/h (' +
      round2(ms) + ' m/s) with your entered reaction ' +
      round2(t) + ' s and deceleration ' + round2(a) +
      ' m/s²: reaction ' + round1(reactionM) + ' m + braking ' +
      round1(brakingM) + ' m = ' + round1(totalM) +
      ' m total (teaching physics on your inputs; real ' +
      'stopping varies with road/tyres/brakes, ' +
      'GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* childSeatBand(ageMonths, heightCm) -> GENERIC teaching band
   only. It is NOT law and NOT a seat-maker approval: the seat
   maker label/instructions, the car manual approved positions
   and the law where you drive decide, every time. Rear-facing
   is favoured as long as maker limits and law allow.
   Null junk/absurd. */
function childSeatBand(ageMonths, heightCm) {
  var age = parseNum(ageMonths), h = parseNum(heightCm);
  if (age == null || h == null) return null;
  if (age < 0 || age > 216 || h < 30 || h > 200) return null;
  var band, orientation;
  if (age < 15) {
    band = 'rear-facing infant/toddler generic band';
    orientation = 'rear-facing only in this generic helper';
  } else if (h < 105) {
    band = 'rear-facing preferred toddler generic band';
    orientation = 'keep rear-facing as long as seat maker ' +
      'limits and law allow';
  } else if (h < 135) {
    band = 'forward harness or high-back booster generic band';
    orientation = 'harness or booster only as seat maker ' +
      'and law allow';
  } else if (h < 150) {
    band = 'booster until adult belt fit generic band';
    orientation = 'booster until lap/shoulder belt fit is ' +
      'correct, per seat maker and law';
  } else {
    band = 'adult belt fit check generic band';
    orientation = 'adult belt only if lap/shoulder fit is ' +
      'correct and law allows';
  }
  return {
    ageMonths: round1(age), heightCm: round1(h),
    band: band, orientation: orientation,
    label: 'Child age ' + round1(age) + ' months, height ' +
      round1(h) + ' cm: ' + band + ' — ' + orientation +
      ' (generic teaching band only: check the seat maker ' +
      'label/instructions, car manual and the law where you ' +
      'drive, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* beltWebbingVerdict(findings) -> scores USER-ENTERED visual
   findings. findings is an object of booleans or an array of
   keys: cut, brokenStitching, chemicalDamage, contamination,
   fraying, fadedOrStiff, permanentTwist. Visual scoring only:
   it cannot prove a belt strong. Cut/stitching/chemical
   damage means replace via specialist; never sew webbing.
   Null junk/unknown-only input. */
var BELT_FINDINGS = {
  cut: { weight: 5, en: 'cut in webbing' },
  brokenStitching: { weight: 5, en: 'broken stitching' },
  chemicalDamage: { weight: 5, en: 'chemical/heat damage' },
  contamination: { weight: 3, en: 'contamination/soiling' },
  fraying: { weight: 2, en: 'frayed edges' },
  fadedOrStiff: { weight: 2, en: 'faded or stiff webbing' },
  permanentTwist: { weight: 1, en: 'permanent twist' }
};
function beltWebbingVerdict(findings) {
  var keys = [];
  if (Array.isArray(findings)) {
    findings.slice(0, 50).forEach(function (k) {
      var key = cleanText(k, 40);
      if (BELT_FINDINGS[key] && keys.indexOf(key) === -1) keys.push(key);
    });
  } else if (findings && typeof findings === 'object') {
    Object.keys(BELT_FINDINGS).forEach(function (key) {
      if (findings[key]) keys.push(key);
    });
  } else {
    return null;
  }
  var score = 0, severe = false;
  keys.forEach(function (key) {
    score += BELT_FINDINGS[key].weight;
    if (BELT_FINDINGS[key].weight >= 5) severe = true;
  });
  var verdict, usable;
  if (severe) {
    verdict = 'replace the belt assembly via a specialist — ' +
      'do not rely on this belt';
    usable = 'do-not-rely';
  } else if (keys.length) {
    verdict = 'specialist inspection — replacement likely, ' +
      'do not assume this belt is sound';
    usable = 'specialist-inspection';
  } else {
    verdict = 'no damage in the findings you entered — ' +
      'visual check only, not a guarantee of strength';
    usable = 'no-damage-entered';
  }
  var names = keys.map(function (k) { return BELT_FINDINGS[k].en; });
  return {
    findings: keys, score: score, severe: severe,
    verdict: verdict, usable: usable,
    label: 'Belt webbing findings (' +
      (names.length ? names.join(', ') : 'none entered') +
      '), score ' + score + ': ' + verdict +
      ' (visual scoring of your entered findings only; never ' +
      'sew/glue/tape webbing, replacement specialist/manual ' +
      'only, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* lampPrioritySorter(input) -> orders USER-ENTERED warning
   lamps by generic teaching priority (lower = sooner). Input
   is a comma string of lamp ids (short forms like "srs",
   "abs", "brake" accepted), or an array of ids / objects
   {id} / {colour|color, flashing}. Unknown lamps sort last.
   Generic order only: the manual for the exact car decides
   meaning and action. Null empty/junk. */
var LAMP_BY_ID = {};
LAMPS.forEach(function (l) { LAMP_BY_ID[l.id] = l; });
var LAMP_ALIASES = {
  brake: 'lamp-brake-system', brakes: 'lamp-brake-system',
  srs: 'lamp-srs-airbag', airbag: 'lamp-srs-airbag',
  belt: 'lamp-seatbelt-reminder', seatbelt: 'lamp-seatbelt-reminder',
  passenger: 'lamp-passenger-airbag-off',
  'passenger-airbag': 'lamp-passenger-airbag-off',
  abs: 'lamp-abs', esc: 'lamp-esc-traction',
  traction: 'lamp-esc-traction', tpms: 'lamp-tyre-pressure',
  tyre: 'lamp-tyre-pressure', tire: 'lamp-tyre-pressure',
  door: 'lamp-door-open', 'child-lock': 'lamp-child-lock',
  'bulb-check': 'lamp-bulb-check'
};
function lampEntry(raw) {
  var id = null, colour = '', flashing = false;
  if (typeof raw === 'string') {
    id = cleanText(raw, 60).toLowerCase();
  } else if (raw && typeof raw === 'object') {
    id = cleanText(raw.id, 60).toLowerCase();
    colour = cleanText(raw.colour || raw.color, 30).toLowerCase();
    flashing = !!raw.flashing;
  }
  if (!id && !colour) return null;
  var full = LAMP_BY_ID[id] ? id : (LAMP_ALIASES[id] || null);
  if (full) {
    var l = LAMP_BY_ID[full];
    return { id: l.id, en: l.en, priority: l.priority,
      colour: l.colour, action: l.action, known: true };
  }
  var priority = 99;
  if (colour.indexOf('red') !== -1) priority = flashing ? 1 : 2;
  else if (colour.indexOf('amber') !== -1 ||
           colour.indexOf('yellow') !== -1) priority = flashing ? 5 : 6;
  else if (colour) priority = 9;
  return { id: id || 'unknown-lamp', en: id || 'unknown lamp',
    priority: priority, colour: colour || 'unknown',
    action: 'check the manual for the exact car; specialist ' +
      'if it is a safety lamp',
    known: false };
}
function lampPrioritySorter(input) {
  var list = null;
  if (typeof input === 'string') {
    list = input.split(/[,\s;]+/).filter(function (x) { return x; });
  } else if (Array.isArray(input)) {
    list = input.slice(0, 50);
  }
  if (!list || !list.length) return null;
  var entries = [];
  list.forEach(function (raw) {
    var e = lampEntry(raw);
    if (e) entries.push(e);
  });
  if (!entries.length) return null;
  entries.sort(function (a, b) {
    if (a.priority !== b.priority) return a.priority - b.priority;
    return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0);
  });
  var first = entries[0];
  return {
    sorted: entries, count: entries.length,
    first: first,
    label: 'Lamp priority (generic teaching order): ' +
      entries.map(function (e) {
        return e.priority + '. ' + e.en + ' — ' + e.action;
      }).join('; ') +
      ' (meaning/action only from the manual for this car; ' +
      'SRS faults specialist only, never probe, never bypass, ' +
      'GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* ---------------- state (local only) ---------------- */

var CHECK_BY_ID = {};
CHECKS.forEach(function (c) { CHECK_BY_ID[c.id] = c; });

function emptyState() {
  return {
    version: 1,
    massKg: null, speedKmh: null, compareSpeedKmh: null,
    reactionSec: null, decelMs2: null,
    childAgeMonths: null, childHeightCm: null,
    beltFindings: {}, lampListText: '',
    speedMsInput: null, speedKmhInput: null,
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
  out.massKg = cleanRange(raw.massKg, 0, 100000);
  out.speedKmh = cleanRange(raw.speedKmh, 0, 400);
  out.compareSpeedKmh = cleanRange(raw.compareSpeedKmh, 0, 400);
  out.reactionSec = cleanRange(raw.reactionSec, 0, 10);
  out.decelMs2 = cleanRange(raw.decelMs2, 0, 20);
  out.childAgeMonths = cleanRange(raw.childAgeMonths, 0, 216);
  out.childHeightCm = cleanRange(raw.childHeightCm, 30, 200);
  out.speedMsInput = cleanRange(raw.speedMsInput, 0, 300);
  out.speedKmhInput = cleanRange(raw.speedKmhInput, 0, 1000);
  out.lampListText = cleanText(raw.lampListText, 200);
  out.notes = cleanText(raw.notes, 500);
  var bf = raw.beltFindings;
  if (Array.isArray(bf)) {
    bf.slice(0, 50).forEach(function (k) {
      var key = cleanText(k, 40);
      if (BELT_FINDINGS[key]) out.beltFindings[key] = true;
    });
  } else if (bf && typeof bf === 'object') {
    Object.keys(BELT_FINDINGS).forEach(function (key) {
      if (bf[key]) out.beltFindings[key] = true;
    });
  }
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
  var energy = kineticEnergy(s.massKg, s.speedKmh);
  var ratio = speedEnergyRatio(s.speedKmh, s.compareSpeedKmh);
  var stop = stoppingDistance(s.speedKmh, s.reactionSec, s.decelMs2);
  var child = childSeatBand(s.childAgeMonths, s.childHeightCm);
  var belt = beltWebbingVerdict(s.beltFindings);
  var lamps = lampPrioritySorter(s.lampListText);
  var ms = kmhToMs(s.speedKmhInput);
  var kmh = msToKmh(s.speedMsInput);
  var lines = [];
  lines.push('MecanoData — SRS & occupant safety (GENERIC—VERIFY — NOT OEM)');
  lines.push('SPECIALIST ONLY: never probe airbag/pretensioner ' +
    'circuits, no bypass/resistor tricks, no deployment, never ' +
    'reuse deployed parts. Battery-disconnect wait and all ' +
    'procedures only from the official manual for this exact ' +
    'car; child-seat choice from seat maker + law.');
  lines.push('');
  lines.push('Kinetic energy: ' + (energy == null
    ? '— enter mass kg and speed km/h' : energy.label));
  if (ratio != null) lines.push('Energy ratio: ' + ratio.label);
  lines.push('Stopping distance: ' + (stop == null
    ? '— enter speed km/h, your reaction s and deceleration m/s²'
    : stop.label));
  lines.push('Child seat band: ' + (child == null
    ? '— enter child age months and height cm (generic band; ' +
      'check seat maker + law)' : child.label));
  lines.push('Belt webbing: ' + belt.label);
  lines.push('Lamp priority: ' + (lamps == null
    ? '— enter lamp ids e.g. srs, abs, brake' : lamps.label));
  if (ms != null) {
    lines.push('Speed conversion: ' + s.speedKmhInput +
      ' km/h = ' + ms + ' m/s (GENERIC—VERIFY)');
  }
  if (kmh != null) {
    lines.push('Speed conversion: ' + s.speedMsInput +
      ' m/s = ' + kmh + ' km/h (GENERIC—VERIFY)');
  }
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
  SRS.forEach(function (it) { push('srs', it, it.en + ' ' + it.note); });
  BELTS.forEach(function (it) { push('belt', it, it.en + ' ' + it.note); });
  CHILD.forEach(function (it) { push('child', it, it.en + ' ' + it.note); });
  LAMPS.forEach(function (it) {
    push('lamp', it, it.en + ' ' + it.colour + ' ' + it.action +
      ' ' + it.note);
  });
  AFTER.forEach(function (it) { push('after', it, it.en + ' ' + it.note); });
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
    var raw = lsRaw(SAFETY_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(SAFETY_KEY, JSON.stringify(sanitizeState(state)));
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
  return '<div class="card" data-safety26-item="' + esc(it.id) + '">' +
    '<p><strong>' + esc(it.en) + '</strong></p>' + darijaHtml(it.darija) +
    bodyHtml + '</div>';
}

function noteCards(list) {
  return list.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');
}

/* renderSafety26(rootEl) — parent integrates tab safety26 with
   root element id safety26Root; defensive, local only. */
function renderSafety26(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var lampHtml = LAMPS.map(function (it) {
    return cardHtml(it,
      '<p class="muted"><strong>Colour (generic):</strong> ' +
      esc(it.colour) + ' · <strong>Priority:</strong> ' +
      esc(it.priority) + '<br><strong>Action:</strong> ' +
      esc(it.action) + '</p><p class="muted">' + esc(it.note) +
      '</p>');
  }).join('');

  var faultHtml = FAULTS.map(function (it) {
    return cardHtml(it,
      '<p class="muted"><strong>Likely cause:</strong> ' + esc(it.cause) +
      '</p><p class="muted"><strong>Next check:</strong> ' + esc(it.next) +
      '</p>');
  }).join('');

  var checkHtml = CHECKS.map(function (it) {
    return '<div class="card" data-safety26-item="' + esc(it.id) + '">' +
      '<label><input type="checkbox" data-safety26-check="' + esc(it.id) +
      '"' + (state.checks[it.id] ? ' checked' : '') + '> <strong>' +
      esc(it.en) + '</strong></label>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (it) {
    return '<div class="card" data-safety26-item="' + esc(it.id) + '">' +
      '<p>⚠️ ' + esc(it.en) + '</p>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  var beltHtml = Object.keys(BELT_FINDINGS).map(function (key) {
    return '<label><input type="checkbox" data-safety26-belt="' +
      esc(key) + '"' + (state.beltFindings[key] ? ' checked' : '') +
      '> ' + esc(BELT_FINDINGS[key].en) + '</label>';
  }).join('');

  function numInput(field, label, value, ph) {
    return '<label>' + label +
      '<input type="number" inputmode="decimal" step="any" ' +
      'data-safety26-field="' + field + '" value="' +
      esc(value == null ? '' : value) + '" placeholder="' + ph +
      '"></label>';
  }

  el.innerHTML =
    '<div class="card"><h3>🛡️ SRS &amp; occupant safety</h3>' +
    '<p><span class="badge warnb">GENERIC—VERIFY — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span> ' +
    '<span class="badge warnb">SPECIALIST ONLY</span></p>' +
    '<p class="muted">Generic SRS/occupant-safety concept guide ' +
    'only — not OEM data and no repair procedure. <strong>Never ' +
    'probe airbag/pretensioner circuits. No bypass/resistor ' +
    'tricks, ever. No deployment instructions. Never reuse ' +
    'deployed parts. Battery-disconnect wait and every ' +
    'procedure only from the official manual for the exact car; ' +
    'child-seat choice from the seat maker and the law.</strong> ' +
    'Saved on this device only.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-safety26-search placeholder="e.g. clockspring, ISOFIX, الحزام">' +
    '</label>' +
    '<p class="muted" data-safety26-msg role="status" ' +
    'aria-live="polite"></p></div>' +

    '<div class="card"><h3>🧮 Calculators</h3>' +
    '<p class="muted">Kinetic energy + stopping distance — ' +
    'physics on YOUR entered mass, speed, reaction time and ' +
    'deceleration; teaching arithmetic only, no crash or ' +
    'stopping specification. Energy rises with speed squared.</p>' +
    '<div class="row">' +
    numInput('massKg', 'Mass (kg)', state.massKg, 'your mass kg') +
    numInput('speedKmh', 'Speed (km/h)', state.speedKmh, 'speed km/h') +
    numInput('compareSpeedKmh', 'Compare speed (km/h)',
      state.compareSpeedKmh, 'compare km/h') +
    numInput('reactionSec', 'Your reaction time (s)',
      state.reactionSec, 'reaction s') +
    numInput('decelMs2', 'Your deceleration (m/s²)', state.decelMs2,
      'decel m/s²') +
    '</div><p data-safety26-energy-result></p>' +
    '<p class="muted">Child seat generic band — teaching band ' +
    'only; check the seat maker label/instructions, car manual ' +
    'and the law where you drive. Rear-facing as long as maker ' +
    'limits and law allow.</p>' +
    '<div class="row">' +
    numInput('childAgeMonths', 'Child age (months)',
      state.childAgeMonths, 'age months') +
    numInput('childHeightCm', 'Child height (cm)',
      state.childHeightCm, 'height cm') +
    '</div><p data-safety26-child-result></p>' +
    '<p class="muted">Belt webbing verdict — tick the visual ' +
    'findings you actually see; cut/stitching/chemical damage ' +
    'means replace via a specialist. Never sew webbing.</p>' +
    '<div class="row">' + beltHtml + '</div>' +
    '<p data-safety26-belt-result></p>' +
    '<p class="muted">Warning-lamp priority sorter — enter lamp ' +
    'ids separated by commas (e.g. srs, abs, brake, belt, tpms); ' +
    'generic teaching order, manual decides meaning/action.</p>' +
    '<label>Lamps on<input type="text" maxlength="200" ' +
    'data-safety26-field="lampListText" value="' +
    esc(state.lampListText) + '" placeholder="srs, abs, brake">' +
    '</label><p data-safety26-lamp-result></p>' +
    '<p class="muted">Speed conversion km/h ↔ m/s.</p>' +
    '<div class="row">' +
    numInput('speedKmhInput', 'Speed (km/h)', state.speedKmhInput,
      'km/h') +
    numInput('speedMsInput', 'Speed (m/s)', state.speedMsInput,
      'm/s') +
    '</div><p data-safety26-speed-result></p></div>' +

    '<div class="card"><h3>🛡️ SRS / airbag system concept</h3>' +
    noteCards(SRS) + '</div>' +
    '<div class="card"><h3>🎗️ Seatbelts</h3>' +
    noteCards(BELTS) + '</div>' +
    '<div class="card"><h3>👶 Child seats &amp; ISOFIX</h3>' +
    noteCards(CHILD) + '</div>' +
    '<div class="card"><h3>🚨 Warning-lamp glossary</h3>' +
    lampHtml + '</div>' +
    '<div class="card"><h3>💥 After a crash / specialist rules</h3>' +
    noteCards(AFTER) + '</div>' +
    '<div class="card"><h3>🩺 Fault checklist</h3>' + faultHtml + '</div>' +
    '<div class="card"><h3>✅ Checklist</h3>' +
    '<p class="muted">Tick what is done; ticks go into the copied ' +
    'summary.</p>' + checkHtml + '</div>' +
    '<div class="card"><h3>⚠️ Safety</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes<input type="text" maxlength="500" ' +
    'data-safety26-field="notes" value="' + esc(state.notes) +
    '" placeholder="e.g. SRS lamp since Tuesday, belt fray driver"></label>' +
    '<div class="btnrow">' +
    '<button type="button" data-safety26-copy>Copy summary</button>' +
    '<button type="button" data-safety26-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-safety26-preview>' + esc(summaryText(state)) +
    '</pre></details></div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-safety26-msg]'); if (m) m.textContent = t; }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function refreshResults() {
    var energy = kineticEnergy(state.massKg, state.speedKmh);
    var ratio = speedEnergyRatio(state.speedKmh,
      state.compareSpeedKmh);
    var stop = stoppingDistance(state.speedKmh, state.reactionSec,
      state.decelMs2);
    var eEl = q('[data-safety26-energy-result]');
    if (eEl) eEl.textContent = 'Kinetic energy: ' + (energy == null
      ? '— enter mass kg + speed km/h (GENERIC—VERIFY).'
      : energy.label) +
      (ratio == null ? '' : ' ' + ratio.label) +
      ' Stopping: ' + (stop == null
        ? '— enter speed + reaction s + deceleration m/s².'
        : stop.label);
    var child = childSeatBand(state.childAgeMonths,
      state.childHeightCm);
    var cEl = q('[data-safety26-child-result]');
    if (cEl) cEl.textContent = 'Child seat band: ' + (child == null
      ? '— enter age months + height cm; generic band only, ' +
        'check seat maker + law (GENERIC—VERIFY).'
      : child.label);
    var belt = beltWebbingVerdict(state.beltFindings);
    var bEl = q('[data-safety26-belt-result]');
    if (bEl) bEl.textContent = 'Belt webbing: ' + belt.label;
    var lamps = lampPrioritySorter(state.lampListText);
    var lEl = q('[data-safety26-lamp-result]');
    if (lEl) lEl.textContent = 'Lamp priority: ' + (lamps == null
      ? '— enter lamp ids e.g. srs, abs, brake (GENERIC—VERIFY).'
      : lamps.label);
    var ms = kmhToMs(state.speedKmhInput);
    var kmh = msToKmh(state.speedMsInput);
    var sEl = q('[data-safety26-speed-result]');
    if (sEl) sEl.textContent = 'Speed: ' +
      (ms == null && kmh == null
        ? '— enter km/h or m/s (GENERIC—VERIFY).'
        : (ms == null ? '' : state.speedKmhInput + ' km/h = ' + ms +
            ' m/s. ') +
          (kmh == null ? '' : state.speedMsInput + ' m/s = ' + kmh +
            ' km/h.') + ' (GENERIC—VERIFY).');
    var pre = q('[data-safety26-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  var RANGES = {
    massKg: [0, 100000], speedKmh: [0, 400],
    compareSpeedKmh: [0, 400], reactionSec: [0, 10],
    decelMs2: [0, 20], childAgeMonths: [0, 216],
    childHeightCm: [30, 200], speedMsInput: [0, 300],
    speedKmhInput: [0, 1000]
  };
  Array.prototype.forEach.call(el.querySelectorAll('[data-safety26-field]'),
    function (input) {
      input.addEventListener('input', function () {
        var field = input.getAttribute('data-safety26-field');
        if (field === 'notes') {
          state.notes = cleanText(input.value, 500);
        } else if (field === 'lampListText') {
          state.lampListText = cleanText(input.value, 200);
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

  Array.prototype.forEach.call(el.querySelectorAll('[data-safety26-check]'),
    function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-safety26-check');
        if (!CHECK_BY_ID[id]) return;
        if (box.checked) state.checks[id] = true;
        else delete state.checks[id];
        persist();
        refreshResults();
      });
    });

  Array.prototype.forEach.call(el.querySelectorAll('[data-safety26-belt]'),
    function (box) {
      box.addEventListener('change', function () {
        var key = box.getAttribute('data-safety26-belt');
        if (!BELT_FINDINGS[key]) return;
        if (box.checked) state.beltFindings[key] = true;
        else delete state.beltFindings[key];
        persist();
        refreshResults();
      });
    });

  var search = q('[data-safety26-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(el.querySelectorAll('[data-safety26-item]'),
      function (node) {
        var on = !!hits[node.getAttribute('data-safety26-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80) ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-safety26-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-safety26-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderSafety26(el);
  });
}

var api = {
  renderSafety26: renderSafety26,
  SRS: SRS,
  BELTS: BELTS,
  CHILD: CHILD,
  LAMPS: LAMPS,
  AFTER: AFTER,
  FAULTS: FAULTS,
  CHECKS: CHECKS,
  SAFETY: SAFETY,
  SAFETY_KEY: SAFETY_KEY,
  TAB_ID: TAB_ID,
  ROOT_ID: ROOT_ID,
  GENERIC: GENERIC,
  kmhToMs: kmhToMs,
  msToKmh: msToKmh,
  kineticEnergy: kineticEnergy,
  speedEnergyRatio: speedEnergyRatio,
  stoppingDistance: stoppingDistance,
  childSeatBand: childSeatBand,
  beltWebbingVerdict: beltWebbingVerdict,
  lampPrioritySorter: lampPrioritySorter,
  sanitizeState: sanitizeState,
  searchItems: searchItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoSafety26 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
