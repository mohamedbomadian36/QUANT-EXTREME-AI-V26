'use strict';
/* MecanoData keys19 (v19) — LOCAL ONLY, no network, nothing sent anywhere.
   🔑 Keys, immobilizer & coding generic guide (GENERIC — NOT OEM).
   Concepts and workshop checks only. This module contains NO method
   to defeat vehicle security and NO security codes. Key programming
   only with verified ownership/documents, via official / dealer /
   licensed locksmith channels; security codes only from the
   manufacturer official route. Verify against the official manual
   for the exact car before work.
   State lives in localStorage key mecano_keys19_v1 (this device only).
   Pure helpers first (tested in Node by test-keys19.mjs); DOM rendering
   is defensive (guarded localStorage, esc() on all user text). */
(function () {

var KEYS_KEY = 'mecano_keys19_v1';
var GENERIC = 'GENERIC — NOT OEM';
var VERIFY = 'Verify against the official manual for the exact make, ' +
  'model, year and fitted options before work.';
var LEGAL_MAIN = 'Key programming only with verified ownership/' +
  'documents, via official/dealer/licensed locksmith channels. ' +
  'Security codes only from the manufacturer official route.';

/* ---------------- key types (GENERIC — NOT OEM) ---------------- */

function keyType(id, en, darija, what, power, notes, keys) {
  return { id: id, en: en, darija: darija, what: what, power: power,
    notes: notes, keys: keys || '' };
}

var KEY_TYPES = [
  keyType('key-metal-blade', 'Metal blade key (plain, no chip)',
    'مفتاح حديد عادي بلا شريحة',
    'Generic: a cut metal blade that turns a mechanical lock. On ' +
      'older cars with no immobilizer it may also start the engine; ' +
      'on immobilizer cars a plain blade alone usually opens the ' +
      'door but does not authorise starting.',
    'No battery, no electronics.',
    'Generic check: worn blade edges, bent blade, stiff/worn lock ' +
      'barrel. A mechanical copy is only for the verified owner — ' +
      'see documents section. ' + VERIFY,
    'metal blade plain cut مفتاح حديد'),
  keyType('key-transponder', 'Transponder chip key',
    'مفتاح بشريحة ترانسبوندر',
    'Generic: blade plus a passive chip in the key head. When the ' +
      'key is near the ignition antenna, the car energises the chip ' +
      'and checks its response before allowing a start.',
    'The immobilizer chip is usually passive (no key battery ' +
      'needed for starting); a remote part, if fitted, has its own ' +
      'battery.',
    'Generic check: if the remote buttons are dead but the car ' +
      'still starts, the chip side may be fine and only the remote ' +
      'battery/side is faulty. ' + VERIFY,
    'transponder chip immobilizer شريحة'),
  keyType('key-remote-flip', 'Remote flip key',
    'مفتاح قابل للطي بالريموت',
    'Generic: folding blade, remote buttons for locking, and ' +
      'usually a transponder chip for starting — three functions ' +
      'in one housing that can fail separately.',
    'Small coin cell for the remote (check the marking inside the ' +
      'key); chip side usually passive.',
    'Generic check: test blade, buttons and starting separately. ' +
      'A weak remote battery normally does not stop a chip key ' +
      'starting the car. ' + VERIFY,
    'remote flip folding ريموت قابل للطي'),
  keyType('key-smart-keyless', 'Smart / keyless key (proximity)',
    'مفتاح ذكي بلا ما تدخلو',
    'Generic: the car detects the key nearby for keyless entry ' +
      'and push-button start. Entry authorisation and start ' +
      'authorisation are related but separate checks.',
    'Coin cell inside the smart key; a flat cell usually means ' +
      'keyless functions stop first.',
    'Generic: most makers define a backup start position for a ' +
      'flat smart-key battery — that position is model-specific, ' +
      'so use the owner manual for the exact car, never guess. ' +
      VERIFY,
    'smart keyless proximity push button ذكي'),
  keyType('key-phone', 'Phone-as-key (digital key)',
    'الهاتف كمفتاح',
    'Generic: a phone app / digital credential authorised by the ' +
      'owner account unlocks and may start the car. It depends on ' +
      'the phone, its battery, the account and the car options.',
    'Phone battery and account/app state; no coin cell in a fob.',
    'Generic check: phone charged, correct owner account signed ' +
      'in, app permissions, and whether the car/option supports ' +
      'it. Account recovery and adding a digital key are owner/' +
      'manufacturer-channel tasks only. ' + VERIFY,
    'phone digital app هاتف رقمي'),
  keyType('key-card', 'Card key',
    'مفتاح على شكل بطاقة',
    'Generic: a flat card containing the remote/transponder ' +
      'electronics, sometimes with a slim emergency blade inside.',
    'Thin coin cell in many card keys (check the marking); some ' +
      'are passive for starting.',
    'Generic check: cards flex and crack in wallets/pockets — ' +
      'inspect for bending, water and a flat cell. Backup start ' +
      'position, if any, is in the owner manual. ' + VERIFY,
    'card بطاقة'),
  keyType('key-emergency-blade', 'Emergency blade insert',
    'شفرة الطوارئ داخل المفتاح الذكي',
    'Generic: a slim mechanical blade hidden inside many smart/' +
      'remote keys, for opening a door when the electronics or ' +
      'car battery are flat.',
    'No battery; mechanical only.',
    'Generic: opening the door mechanically does not by itself ' +
      'authorise starting, and an alarm may sound until an ' +
      'authorised key is recognised — exact behaviour is in the ' +
      'owner manual. ' + VERIFY,
    'emergency blade insert طوارئ شفرة')
];

/* ---------------- how immobilizer works (concept only) ---------------- */

function concept(id, en, darija, text, keys) {
  return { id: id, en: en, darija: darija, text: text, keys: keys || '' };
}

var HOW_IT_WORKS = [
  concept('how-challenge-response',
    'Challenge–response (concept only)',
    'سؤال وجواب مشفر بين الطوموبيل والمفتاح',
    'Generic concept only: the car sends a challenge, an authorised ' +
      'key computes a response, and the car allows starting only ' +
      'if the response matches what it expects. That is the whole ' +
      'idea — the exact method is manufacturer security design and ' +
      'is not described here.',
    'challenge response concept تحدي جواب'),
  concept('how-antenna-ring', 'Antenna ring / coil at the lock',
    'حلقة الهوائي حدا الكونطاكت',
    'Generic: a coil around the ignition lock (or a defined area ' +
      'on keyless cars) talks to the key chip at very short range. ' +
      'A damaged coil, poor connector or a key held too far away ' +
      'can look like a faulty key.',
    'antenna ring coil هوائي حلقة'),
  concept('how-modules-agree', 'Modules must agree before starting',
    'الموديلات خاصهم يتافقو قبل التشغيل',
    'Generic: immobilizer, body/instrument and engine modules ' +
      'exchange authorisation. If one module is replaced, miscoded ' +
      'or offline, a good key may still not start the car — scan ' +
      'all related modules before condemning the key.',
    'module ecu bcm agreement موديل'),
  concept('how-remote-vs-immo', 'Remote locking ≠ immobilizer',
    'الريموت ماشي هو الإيموبيلايزر',
    'Generic: remote buttons (lock/unlock) and immobilizer start ' +
      'authorisation are separate functions. One can work while ' +
      'the other fails, so always record which function failed.',
    'remote locking separate ريموت قفل'),
  concept('how-keyless-entry-start',
    'Keyless entry ≠ keyless start',
    'الدخول بلا مفتاح ماشي هو التشغيل',
    'Generic: a smart key may unlock the doors but not be ' +
      'recognised for starting (or the reverse), because antennas ' +
      'and checks differ by zone. Test door, boot and start ' +
      'separately and note the exact message on the dash.',
    'keyless entry start zones دخول تشغيل'),
  concept('how-steering-lock', 'Electronic steering lock interlock',
    'قفل المقود الإلكتروني',
    'Generic: on many cars an electronic steering lock must ' +
      'release before starting is allowed. Low voltage, a faulty ' +
      'lock motor or a module disagreement can block starting ' +
      'even with a good key. Never force the steering against a ' +
      'locked column.',
    'steering lock column قفل المقود'),
  concept('how-authorised-key-count',
    'The car knows its authorised keys',
    'الطوموبيل كتعرف المفاتيح المسموح بيهم',
    'Generic: the car stores which keys are authorised. Adding a ' +
      'key, and removing a lost key from that list, are security ' +
      'operations for official/dealer/licensed locksmith channels ' +
      'with verified ownership — see the coding section.',
    'authorised keys list lost مسموح ضائع')
];

/* ---------------- common faults checklist ---------------- */

function fault(id, en, darija, check, keys) {
  return { id: id, en: en, darija: darija, check: check, keys: keys || '' };
}

var FAULTS = [
  fault('fault-key-battery-flat', 'Key battery flat / weak',
    'بطارية المفتاح سالات ولا ضعيفة',
    'Generic check: remote range shrinking, buttons needing ' +
      'several presses, dash message about key battery. Replace ' +
      'with the exact marked cell type (see battery section), ' +
      'then retest. ' + VERIFY,
    'battery flat weak remote بطارية'),
  fault('fault-spare-key-test', 'Spare key test (compare both keys)',
    'تجربة المفتاح الاحتياطي',
    'Generic check: try the spare authorised key. Spare works + ' +
      'main key fails = key-side fault likely. Both fail the same ' +
      'way = car-side fault (power, antenna, module) more likely.',
    'spare second key احتياطي'),
  fault('fault-antenna-ring', 'Antenna ring / coil or connector fault',
    'عطل حلقة الهوائي ولا الكونيكتور',
    'Generic check: key-not-recognised with all keys, fault codes ' +
      'for the antenna/coil circuit, connector seating and harness ' +
      'damage around the column. Diagnosis by scan tool and ' +
      'manual only.',
    'antenna coil ring هوائي'),
  fault('fault-low-12v', 'Low 12 V car battery / poor earths',
    'بطارية الطوموبيل 12V ضعيفة',
    'Generic check: measure 12 V battery health and voltage drop ' +
      'on main earths first. Low voltage causes key-not-detected, ' +
      'steering-lock and module communication faults that mimic ' +
      'key faults.',
    '12v battery voltage earth فولطاج'),
  fault('fault-steering-lock', 'Steering lock does not release',
    'قفل المقود ما كيتحلش',
    'Generic check: dash message, 12 V voltage, whether the wheel ' +
      'is loaded against the lock (gentle unload only, never ' +
      'force), fault codes in lock/body modules. Refer security-' +
      'related lock work to official channels.',
    'steering lock release مقود قفل'),
  fault('fault-water-damage', 'Water damage in key or car',
    'الماء دخل للمفتاح ولا للطوموبيل',
    'Generic check: key dropped in water, condensation, corroded ' +
      'cell contacts; in the car, wet carpets/connectors near ' +
      'body modules. Dry and inspect before programming anything — ' +
      'a wet module is not a coding problem.',
    'water wet corrosion ماء'),
  fault('fault-dropped-key', 'Dropped / crushed / cracked key',
    'المفتاح طاح ولا تهرس',
    'Generic check: cracked housing, loose battery contacts, ' +
      'intermittent buttons after a drop. Compare with the spare ' +
      'key before any programming decision.',
    'dropped cracked damaged طاح تهرس'),
  fault('fault-key-not-recognised', 'Key not recognised message',
    'رسالة المفتاح غير معروف',
    'Generic check: exact dash wording, which key, spare-key ' +
      'result, 12 V voltage, recent module/battery work, fault ' +
      'codes in immobilizer/body/engine modules. Record facts; ' +
      'do not guess a code or a procedure.',
    'not recognised detected معروف'),
  fault('fault-remote-dead-starts-ok',
    'Remote buttons dead, car starts fine',
    'الريموت ميت والطوموبيل كتشعل',
    'Generic check: this pattern points at the remote side — key ' +
      'cell, button contacts, remote receiver — while the ' +
      'immobilizer chip side still works. Test cell and spare key.',
    'remote buttons dead start ريموت'),
  fault('fault-keyless-door-not-start',
    'Keyless door works, start does not (or reverse)',
    'الباب كيتحل والتشغيل لا',
    'Generic check: test each zone (driver door, other doors, ' +
      'boot, start button), key cell, and the manual-defined ' +
      'backup start position for a flat key battery. Zone faults ' +
      'can be one antenna, not the key.',
    'keyless door start zone باب تشغيل'),
  fault('fault-intermittent', 'Intermittent — works sometimes',
    'كيخدم مرة ومرة لا',
    'Generic check: note temperature, key position, phone/metal ' +
      'objects near the key, weak cell, loose contacts, low 12 V. ' +
      'Intermittent faults need the pattern recorded, not parts ' +
      'swapped blindly.',
    'intermittent sometimes مرة'),
  fault('fault-after-module-work',
    'Fault started after battery/module replacement',
    'العطل بدا بعد تبديل البطارية ولا موديل',
    'Generic check: what was replaced, coding/basic settings done, ' +
      'fault codes in all related modules, voltage during the ' +
      'work. A replaced module may need official coding/adaptation ' +
      '— see coding section.',
    'after replacement module battery تبديل'),
  fault('fault-blade-worn-lock-stiff',
    'Blade worn / lock stiff or will not turn',
    'الشفرة مهترئة ولا القفل قاسح',
    'Generic check: compare blade with the spare, look for bent/' +
      'worn edges, steering load on the lock, dirt in the barrel. ' +
      'Never force a key — a snapped blade makes everything worse.',
    'blade worn lock stiff شفرة قفل'),
  fault('fault-phone-key', 'Phone-as-key not working',
    'الهاتف كمفتاح ما كيخدمش',
    'Generic check: phone charged and unlocked as the maker ' +
      'requires, correct owner account, app updated/permissions, ' +
      'car option actually fitted. Account/digital-key changes ' +
      'go through the owner/manufacturer channel only.',
    'phone digital app هاتف')
];

/* ---------------- key batteries (GENERIC — NOT OEM) ----------------
   Coin-cell code concept: CR + diameter mm + thickness in tenths
   of a mm. CR2032 = 20 mm across, 3.2 mm thick. All listed cells
   are nominal 3 V lithium coin cells (generic). Exact cell for a
   given key is the marking inside that key / the owner manual. */

function battery(id, code, darija, diameterMm, thicknessMm, note) {
  return { id: id, code: code, darija: darija, voltage: 3,
    diameterMm: diameterMm, thicknessMm: thicknessMm, note: note };
}

var BATTERIES = [
  battery('battery-cr2032', 'CR2032', 'بطارية CR2032 — الأكثر استعمالا',
    20, 3.2,
    'Generic: very common in remote/smart keys. Nominal 3 V. ' +
      'Fit only if the old cell/manual says CR2032 — a thicker or ' +
      'thinner cell can give poor contact or stress the housing.'),
  battery('battery-cr2025', 'CR2025', 'بطارية CR2025 — رقيقة',
    20, 2.5,
    'Generic: same 20 mm diameter as CR2032 but thinner (2.5 mm). ' +
      'Nominal 3 V. Do not stack cells or pad a thin cell to ' +
      'imitate a thicker one.'),
  battery('battery-cr2016', 'CR2016', 'بطارية CR2016 — رقيقة بزاف',
    20, 1.6,
    'Generic: thin 20 mm cell, nominal 3 V, lower capacity than ' +
      'CR2032. Some older remotes use two cells by design — only ' +
      'as the manual/marking specifies, never improvised.'),
  battery('battery-cr2450', 'CR2450', 'بطارية CR2450 — كبيرة وسميكة',
    24.5, 5.0,
    'Generic: larger 24.5 mm cell, nominal 3 V, used in some ' +
      'smart keys for longer life. It will not fit a CR2032 ' +
      'holder — never force a cell into the wrong holder.')
];

var BATTERY_CAUTIONS = [
  concept('battery-caution-marking', 'Match the marking, not a guess',
    'طابق الرمز المكتوب، ماشي تخمين',
    'Generic: read the code printed on the old cell or in the ' +
      'owner manual and fit that exact code. Key type alone does ' +
      'not prove which cell is inside.',
    'marking code رمز'),
  concept('battery-caution-polarity', 'Polarity and contacts',
    'الاتجاه والكونطاكتات',
    'Generic: note which side faces up before removing the old ' +
      'cell, keep contacts clean and springy, and do not touch a ' +
      'new cell with greasy fingers more than needed. Wrong ' +
      'polarity = dead remote and possible damage.',
    'polarity plus contacts اتجاه'),
  concept('battery-caution-child-safety',
    'Coin cells are dangerous if swallowed',
    'بطاريات صغيرة خطيرة على الدراري',
    'Generic safety: keep coin cells away from children and pets; ' +
      'a swallowed lithium coin cell is a medical emergency — ' +
      'seek urgent medical help. Tape over both sides of a spent ' +
      'cell and recycle it properly, never in household fire.',
    'child swallow safety دراري خطر'),
  concept('battery-caution-no-recharge',
    'Never recharge a primary coin cell',
    'ما تشحنش بطارية عادية',
    'Generic: CR coin cells are primary (single-use). Never put ' +
      'one on a charger and never use a swollen, leaking or hot ' +
      'cell — replace and recycle it.',
    'recharge primary شحن')
];

/* ---------------- coding / adaptation concepts ---------------- */

var CODING = [
  concept('coding-needs-tool',
    'Coding/adaptation needs a diagnostic tool',
    'الكودينغ خاصو جهاز تشخيص',
    'Generic concept: adding keys, coding modules and basic ' +
      'settings are done with a suitable diagnostic tool following ' +
      'the maker procedure for that exact car. There is no ' +
      'universal button sequence — any sequence is model-specific ' +
      'and comes from the manual.',
    'diagnostic tool coding جهاز تشخيص كودينغ'),
  concept('coding-security-access',
    'Security access / PIN — official route only',
    'رمز الأمان غير بالطريق الرسمي',
    'Generic concept: many key/module operations require security ' +
      'access authorisation. ' + LEGAL_MAIN + ' Never record, buy, ' +
      'share or guess security codes, and never write one on a ' +
      'job card or in this app.',
    'security access pin official أمان رسمي'),
  concept('coding-component-protection',
    'Component protection (concept)',
    'حماية المكونات',
    'Generic concept: some modules are electronically tied to the ' +
      'car so a swapped module will not fully work until it is ' +
      'legitimately adapted through the official channel. A ' +
      'second-hand module with protection active is not a simple ' +
      'plug-and-play part.',
    'component protection module حماية مكونات'),
  concept('coding-module-replacement',
    'Module replacement coding (concept)',
    'كودينغ موديل جديد',
    'Generic concept: a replaced body/engine/instrument module ' +
      'usually needs variant coding for the fitted options plus ' +
      'security adaptation and basic settings, in the maker ' +
      'order, with stable voltage support. Wrong coding can ' +
      'disable functions even if the car starts.',
    'module replacement coding تبديل موديل'),
  concept('coding-add-vs-all-lost',
    'Spare/add key vs all keys lost (concept)',
    'مفتاح إضافي ولا ضاعو كاملين',
    'Generic concept: adding a key while an authorised key exists ' +
      'is a different security situation from all keys lost, which ' +
      'usually needs stricter ownership proof and official ' +
      'channels. Ask which situation it is before quoting anything.',
    'add spare all lost إضافي ضاعو'),
  concept('coding-remove-lost-key',
    'Removing a lost key from the car (concept)',
    'حذف مفتاح ضائع من الطوموبيل',
    'Generic concept: when a key is lost/stolen, the owner should ' +
      'have that key removed from the authorised list through ' +
      'official/dealer/licensed locksmith channels, so the lost ' +
      'key can no longer start the car. Advise this; do not ' +
      'attempt it outside those channels.',
    'remove lost stolen حذف ضائع'),
  concept('coding-voltage-support',
    'Stable voltage during coding',
    'فولطاج مستقر وقت الكودينغ',
    'Generic: coding/programming with a weak 12 V battery can ' +
      'corrupt a module. Use a suitable voltage support/charger ' +
      'as the maker procedure requires and never disconnect power ' +
      'mid-operation.',
    'voltage support charger فولطاج مستقر'),
  concept('coding-record-result',
    'Record what was done, honestly',
    'سجل شنو تدار بصدق',
    'Generic: record keys present, functions tested (lock, unlock, ' +
      'start, keyless zones), fault codes before/after and any ' +
      'function left not working. Never hand back a car claiming ' +
      'a key works if it was not tested.',
    'record document test سجل')
];

/* ---------------- relearn / basic settings concepts ---------------- */

var RELEARN = [
  concept('relearn-manual-first', 'Always the manual first',
    'الدليل الرسمي هو الأول دائما',
    'Generic rule: relearn/basic-setting procedures differ by ' +
      'maker and model. This section names the concepts only — ' +
      'the exact steps, order and conditions come from the ' +
      'official manual/diagnostic routine for the exact car.',
    'manual first relearn دليل أولا'),
  concept('relearn-windows', 'Window one-touch relearn (concept)',
    'إعادة تعلم الزجاج أوتوماتيك',
    'Generic concept: after battery disconnect, one-touch window ' +
      'and anti-pinch functions may need a relearn so the module ' +
      'knows the end positions. Exact method is manual-specific; ' +
      'keep hands clear while testing anti-pinch.',
    'window one touch anti pinch زجاج'),
  concept('relearn-steering-angle',
    'Steering-angle basic setting (concept)',
    'ضبط صفر حساس زاوية المقود',
    'Generic concept: after alignment or steering work, the ' +
      'steering-angle sensor zero is set with a diagnostic tool, ' +
      'wheels straight ahead. A wrong zero affects stability ' +
      'control and driver assistance.',
    'steering angle zero مقود زاوية'),
  concept('relearn-throttle', 'Throttle / idle adaptation (concept)',
    'تكيف صمام الهواء والرالونتي',
    'Generic concept: after throttle-body cleaning/replacement or ' +
      'battery disconnect, idle/throttle adaptation may be needed ' +
      'by diagnostic routine or a defined drive cycle — manual ' +
      'decides, conditions (temperature, loads off) matter.',
    'throttle idle adaptation هواء رالونتي'),
  concept('relearn-remote-sync', 'Remote sync after cell change (concept)',
    'مزامنة الريموت بعد تبديل البطارية',
    'Generic concept: most remotes work again immediately after a ' +
      'correct cell change; a minority need a maker-defined sync. ' +
      'If buttons stay dead with a good cell and spare works, ' +
      'diagnose the remote/receiver instead of repeating random ' +
      'button sequences from the internet.',
    'remote sync battery ريموت مزامنة'),
  concept('relearn-sunroof-seats',
    'Sunroof / seats / mirrors memory (concept)',
    'تعلم السقف والكراسي والمرايات',
    'Generic concept: sunroof end positions and seat/mirror ' +
      'memory may need relearn after power loss or module work. ' +
      'Manual procedure only; watch for pinch/obstruction faults.',
    'sunroof seat mirror memory سقف كراسي'),
  concept('relearn-after-battery',
    'After 12 V battery disconnect (concept)',
    'بعد فصل بطارية الطوموبيل',
    'Generic concept: expect clock, windows, steering angle, ' +
      'idle and assistance warnings to need checks/relearns after ' +
      'power loss. Scan, road-test and confirm warnings clear ' +
      'for a real reason — not by ignoring them.',
    'battery disconnect power فصل بطارية')
];

/* ---------------- ask customer / verify documents ---------------- */

var DOCUMENTS = [
  concept('doc-verify-identity', 'Verify identity of the person',
    'تحقق من هوية الشخص',
    'Generic: before any key work, verify the person is who they ' +
      'say they are with photo ID, following your workshop policy ' +
      'and local law. If identity cannot be verified, do not do ' +
      'key work — refer to official channels.',
    'identity id verify هوية'),
  concept('doc-verify-ownership', 'Verify ownership / right to the car',
    'تحقق من ملكية الطوموبيل',
    'Generic: check registration/ownership documents match the ' +
      'car (plate/VIN as shown on the documents and car) and the ' +
      'person. A mismatch is a stop sign, not a paperwork detail.',
    'ownership registration vin ملكية'),
  concept('doc-which-keys', 'Which keys are present?',
    'شنو المفاتيح الموجودين؟',
    'Ask: how many keys exist, which are present now, is this a ' +
      'spare/add-key job or are all keys lost, and was a key ' +
      'lost/stolen (then it should be removed from the authorised ' +
      'list via official channels).',
    'how many keys present شحال مفاتيح'),
  concept('doc-exact-symptom', 'Exact symptom, function by function',
    'العطل بالضبط، وظيفة بوظيفة',
    'Ask: lock? unlock? keyless door? start? exact dash message? ' +
      'when did it start, and does the spare key behave the same? ' +
      'Function-by-function facts prevent wrong parts and wrong ' +
      'programming.',
    'symptom message function عطل رسالة'),
  concept('doc-recent-work', 'Recent work / battery / accident / water',
    'خدمة قريبة ولا حادثة ولا ماء',
    'Ask: recent battery disconnect, module replacement, ' +
      'windscreen/body work, accident, flooding/water, or a key ' +
      'dropped/washed. Recent work is often the real cause.',
    'recent work accident water خدمة حادثة'),
  concept('doc-no-codes-collected',
    'Never collect or store security codes',
    'ما تجمعش وما تخزنش رموز الأمان',
    'Generic rule: do not ask the customer to hand over, text or ' +
      'write down security codes/PINs, and never store them in ' +
      'notes or this app. Security access happens through the ' +
      'manufacturer official route at the time of the job.',
    'never store codes pin رموز أمان'),
  concept('doc-price-expectation',
    'Explain channel, time and cost honestly',
    'شرح الطريق والوقت والثمن بصدق',
    'Generic: explain that key programming may need dealer/' +
      'licensed locksmith/official authorisation, documents and ' +
      'waiting time, so the quote and timeline are honest before ' +
      'work starts.',
    'price time dealer ثمن وقت'),
  concept('doc-refuse-unverified',
    'Refuse unverified key work',
    'رفض خدمة مفاتيح بلا تحقق',
    'Generic: if ownership/documents cannot be verified, refuse ' +
      'the key work politely and direct the person to the dealer/' +
      'manufacturer channel with their documents. Protecting the ' +
      'real owner protects your workshop too.',
    'refuse unverified documents رفض تحقق')
];

/* ---------------- safety / legal lines ---------------- */

var SAFETY = [
  { id: 'safety-ownership', darija: 'خدمة المفاتيح غير بملكية متحققة',
    en: LEGAL_MAIN },
  { id: 'safety-no-defeat', darija: 'ما تعطلش نظام الأمان أبدا',
    en: 'Never defeat, disable or remove an immobilizer or other ' +
      'vehicle security system to make a car start or to finish a job.' },
  { id: 'safety-no-unauthorised-keys',
    darija: 'ما تصاوبش مفاتيح لشخص بلا وثائق',
    en: 'Never make or program keys for a person whose identity ' +
      'and ownership/right to the car have not been verified.' },
  { id: 'safety-codes-official', darija: 'رموز الأمان غير رسميا',
    en: 'Security codes only from the manufacturer official route; ' +
      'never guess, buy, share or store them.' },
  { id: 'safety-coin-cell', darija: 'البطاريات الصغيرة بعيد على الدراري',
    en: 'Coin cells: keep away from children/pets — swallowing a ' +
      'lithium coin cell is a medical emergency. Recycle spent cells.' },
  { id: 'safety-voltage-coding', darija: 'فولطاج مستقر وقت البرمجة',
    en: 'Coding/programming only with stable voltage support as ' +
      'the maker requires; a voltage drop can corrupt a module.' },
  { id: 'safety-verify-manual', darija: 'تحقق دائما من الدليل الرسمي',
    en: 'All content here is ' + GENERIC + ' concepts only; the ' +
      'official manual for the exact car decides every procedure.' }
];

/* ---------------- pure helpers ---------------- */

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function cleanText(v, max) {
  if (v == null) return '';
  var s = String(v).replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\s+/g, ' ').trim();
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

function byId(list, id) {
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === id) return list[i];
  }
  return null;
}
function keyTypeById(id) { return byId(KEY_TYPES, id); }
function faultById(id) { return byId(FAULTS, id); }
function batteryByCode(code) {
  var c = cleanText(code, 12).toUpperCase().replace(/\s+/g, '');
  for (var i = 0; i < BATTERIES.length; i++) {
    if (BATTERIES[i].code === c) return BATTERIES[i];
  }
  return null;
}

/* decodeBattery(code) — generic coin-cell code concept:
   CR2032 -> 20 mm diameter, 3.2 mm thick, nominal 3 V.
   Returns null for junk / non-CR codes. This decodes the printed
   code only; it does not prove which cell a given key needs. */
function decodeBattery(code) {
  var c = cleanText(code, 12).toUpperCase().replace(/[\s-]+/g, '');
  var m = /^CR(\d{2})(\d{2})$/.exec(c);
  if (!m) return null;
  var dia = parseInt(m[1], 10);
  var thick = parseInt(m[2], 10) / 10;
  /* CR2450 is 24.5 mm: the "24" is the rounded diameter class. */
  var diameterMm = (c === 'CR2450') ? 24.5 : dia;
  if (dia < 10 || dia > 30 || thick <= 0 || thick > 8) return null;
  return { code: c, chemistry: 'lithium coin (generic)',
    voltage: 3, diameterMm: diameterMm, thicknessMm: thick,
    known: !!batteryByCode(c) };
}

/* batteryFor(keyTypeId) — generic possibilities ONLY.
   Key type does not determine the cell: always read the marking
   in the key / owner manual. Returns possible codes + warning. */
var BATTERY_POSSIBLE = {
  'key-metal-blade': [],
  'key-transponder': [],
  'key-remote-flip': ['CR2032', 'CR2025', 'CR2016'],
  'key-smart-keyless': ['CR2032', 'CR2025', 'CR2450'],
  'key-phone': [],
  'key-card': ['CR2025', 'CR2032', 'CR2016'],
  'key-emergency-blade': []
};
function batteryFor(keyTypeId) {
  var kt = keyTypeById(keyTypeId);
  if (!kt) return null;
  var possible = (BATTERY_POSSIBLE[kt.id] || []).slice();
  return {
    keyType: kt.id,
    possible: possible,
    needsCell: possible.length > 0,
    note: possible.length
      ? 'Generic possibilities only — fit the exact code marked ' +
        'in this key / owner manual (' + GENERIC + ').'
      : 'Generic: this key type usually has no coin cell for its ' +
        'main function; if it has remote buttons, read the marking ' +
        'inside (' + GENERIC + ').'
  };
}

/* batteryVoltageVerdict(v) — generic open-circuit guide for a
   nominal 3 V lithium coin cell. A cell can show voltage yet fail
   under load, so this never proves a cell good. GENERIC—VERIFY. */
function batteryVoltageVerdict(v) {
  var n = parseNum(v);
  if (n == null || n < 0 || n > 10) {
    return { code: 'unknown', label: '— enter the measured volts' };
  }
  if (n >= 2.95) return { code: 'fresh-like',
    label: 'Fresh-like open-circuit voltage for a 3 V coin cell ' +
      '(GENERIC—VERIFY; load behaviour still matters)' };
  if (n >= 2.8) return { code: 'used',
    label: 'Used / ageing cell — remote range may already suffer ' +
      '(GENERIC—VERIFY)' };
  if (n >= 2.5) return { code: 'weak',
    label: 'Weak cell — replace with the exact marked code ' +
      '(GENERIC—VERIFY)' };
  return { code: 'flat',
    label: 'Flat / dead cell — replace with the exact marked code ' +
      'and recycle the old one (GENERIC—VERIFY)' };
}

function cleanVoltage(v) {
  var n = parseNum(v);
  if (n == null || n < 0 || n > 10) return null;
  return Math.round(n * 100) / 100;
}

/* faultLookup(query) — by exact id, else first search hit among
   faults; null when nothing matches. */
function faultLookup(query) {
  var q = cleanText(query, 80);
  if (!q) return null;
  var direct = faultById(q);
  if (direct) return direct;
  var hits = searchItems(q).filter(function (it) {
    return it.kind === 'fault';
  });
  return hits.length ? faultById(hits[0].id) : null;
}

/* ---------------- state (local only) ---------------- */

var FAULT_BY_ID = {};
FAULTS.forEach(function (f) { FAULT_BY_ID[f.id] = f; });
var DOC_BY_ID = {};
DOCUMENTS.forEach(function (d) { DOC_BY_ID[d.id] = d; });

function emptyState() {
  return { version: 1, keyType: '', batteryCode: '',
    batteryVoltage: null, faults: {}, docs: {}, notes: '' };
}

function cleanTicks(raw, byIdMap) {
  var out = {};
  if (Array.isArray(raw)) {
    raw.slice(0, 100).forEach(function (id) {
      var k = cleanText(id, 60);
      if (byIdMap[k]) out[k] = true;
    });
  } else if (raw && typeof raw === 'object') {
    Object.keys(raw).slice(0, 100).forEach(function (id) {
      if (byIdMap[id] && raw[id]) out[id] = true;
    });
  }
  return out;
}

/* sanitizeState(raw) — junk in, clean state out, nothing invented.
   No security codes, PINs or document numbers are ever stored. */
function sanitizeState(raw) {
  var out = emptyState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  var kt = cleanText(raw.keyType, 40);
  out.keyType = keyTypeById(kt) ? kt : '';
  var bc = cleanText(raw.batteryCode, 12).toUpperCase();
  out.batteryCode = batteryByCode(bc) ? bc : '';
  out.batteryVoltage = cleanVoltage(raw.batteryVoltage);
  out.faults = cleanTicks(raw.faults, FAULT_BY_ID);
  out.docs = cleanTicks(raw.docs, DOC_BY_ID);
  out.notes = cleanText(raw.notes, 500);
  return out;
}

function countChecked(map) {
  if (!map || typeof map !== 'object') return 0;
  return Object.keys(map).filter(function (k) { return !!map[k]; }).length;
}

function checklistProgress(state) {
  var s = sanitizeState(state);
  return {
    faultsTicked: countChecked(s.faults),
    faultsTotal: FAULTS.length,
    docsTicked: countChecked(s.docs),
    docsTotal: DOCUMENTS.length
  };
}

/* summaryText(state) — plain-text summary for copy. Contains no
   security codes and nothing is sent anywhere. */
function summaryText(raw) {
  var s = sanitizeState(raw);
  var kt = keyTypeById(s.keyType);
  var batt = batteryByCode(s.batteryCode);
  var lines = [];
  lines.push('MecanoData — Keys, immobilizer & coding (' + GENERIC + ')');
  lines.push(LEGAL_MAIN);
  lines.push('');
  lines.push('Key type: ' + (kt ? kt.en : '— not selected'));
  lines.push('Key battery (marked code): ' +
    (batt ? batt.code + ' (nominal ' + batt.voltage + ' V, ' +
      batt.diameterMm + ' mm × ' + batt.thicknessMm + ' mm)'
      : '— not selected'));
  lines.push('Measured cell voltage: ' +
    (s.batteryVoltage == null ? '—'
      : s.batteryVoltage + ' V — ' +
        batteryVoltageVerdict(s.batteryVoltage).label));
  var tickedFaults = FAULTS.filter(function (f) { return s.faults[f.id]; });
  lines.push('Fault checks ticked (' + tickedFaults.length + '):');
  if (!tickedFaults.length) lines.push('- none');
  tickedFaults.forEach(function (f) { lines.push('- ' + f.en); });
  var tickedDocs = DOCUMENTS.filter(function (d) { return s.docs[d.id]; });
  lines.push('Customer/documents checks ticked (' +
    tickedDocs.length + '/' + DOCUMENTS.length + '):');
  if (!tickedDocs.length) lines.push('- none');
  tickedDocs.forEach(function (d) { lines.push('- ' + d.en); });
  if (s.notes) lines.push('Notes: ' + s.notes);
  lines.push('');
  SAFETY.forEach(function (x) { lines.push('⚠️ ' + x.en); });
  return lines.join('\n');
}

/* ---------------- search (pure) ---------------- */

function allItems() {
  var out = [];
  KEY_TYPES.forEach(function (k) {
    out.push({ id: k.id, kind: 'key-type', en: k.en, darija: k.darija,
      text: k.en + ' ' + k.what + ' ' + k.power + ' ' + k.notes +
        ' ' + k.keys });
  });
  HOW_IT_WORKS.forEach(function (c) {
    out.push({ id: c.id, kind: 'how', en: c.en, darija: c.darija,
      text: c.en + ' ' + c.text + ' ' + c.keys });
  });
  FAULTS.forEach(function (f) {
    out.push({ id: f.id, kind: 'fault', en: f.en, darija: f.darija,
      text: f.en + ' ' + f.check + ' ' + f.keys });
  });
  BATTERIES.forEach(function (b) {
    out.push({ id: b.id, kind: 'battery', en: b.code, darija: b.darija,
      text: b.code + ' battery coin cell ' + b.voltage + 'V ' +
        b.diameterMm + 'mm ' + b.thicknessMm + 'mm ' + b.note });
  });
  BATTERY_CAUTIONS.forEach(function (c) {
    out.push({ id: c.id, kind: 'battery-caution', en: c.en,
      darija: c.darija, text: c.en + ' ' + c.text + ' ' + c.keys });
  });
  CODING.forEach(function (c) {
    out.push({ id: c.id, kind: 'coding', en: c.en, darija: c.darija,
      text: c.en + ' ' + c.text + ' ' + c.keys });
  });
  RELEARN.forEach(function (c) {
    out.push({ id: c.id, kind: 'relearn', en: c.en, darija: c.darija,
      text: c.en + ' ' + c.text + ' ' + c.keys });
  });
  DOCUMENTS.forEach(function (c) {
    out.push({ id: c.id, kind: 'documents', en: c.en, darija: c.darija,
      text: c.en + ' ' + c.text + ' ' + c.keys });
  });
  SAFETY.forEach(function (x) {
    out.push({ id: x.id, kind: 'safety', en: x.en, darija: x.darija,
      text: x.en });
  });
  return out;
}

/* searchItems(query) — case-insensitive substring over EN + Darija +
   body text. Empty query returns everything. */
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
    var raw = lsRaw(KEYS_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}
function saveState(state) {
  return lsSet(KEYS_KEY, JSON.stringify(sanitizeState(state)));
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
      try { okCopy = document.execCommand('copy'); }
      catch (e) { okCopy = false; }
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
function conceptCard(c) {
  return '<div class="card" data-keys19-item="' + esc(c.id) + '">' +
    '<p><strong>' + esc(c.en) + '</strong></p>' + darijaHtml(c.darija) +
    '<p class="muted">' + esc(c.text) + '</p></div>';
}

/* renderKeys19(el) — parent integrates the tab; rendering is
   defensive and local only. */
function renderKeys19(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var keyTypeHtml = KEY_TYPES.map(function (k) {
    return '<div class="card" data-keys19-item="' + esc(k.id) + '">' +
      '<p><strong>' + esc(k.en) + '</strong> ' +
      '<span class="badge warnb">' + esc(GENERIC) + '</span></p>' +
      darijaHtml(k.darija) +
      '<p class="muted">' + esc(k.what) + '</p>' +
      '<p class="muted"><strong>Power:</strong> ' + esc(k.power) + '</p>' +
      '<p class="muted">' + esc(k.notes) + '</p></div>';
  }).join('');

  var batteryHtml = BATTERIES.map(function (b) {
    return '<div class="card" data-keys19-item="' + esc(b.id) + '">' +
      '<p><strong>' + esc(b.code) + '</strong> — nominal ' +
      esc(b.voltage) + ' V, ' + esc(b.diameterMm) + ' mm × ' +
      esc(b.thicknessMm) + ' mm</p>' + darijaHtml(b.darija) +
      '<p class="muted">' + esc(b.note) + '</p></div>';
  }).join('');

  var faultHtml = FAULTS.map(function (f) {
    return '<div class="card" data-keys19-item="' + esc(f.id) + '">' +
      '<label><input type="checkbox" data-keys19-fault="' +
      esc(f.id) + '"' + (state.faults[f.id] ? ' checked' : '') +
      '> <strong>' + esc(f.en) + '</strong></label>' +
      darijaHtml(f.darija) +
      '<p class="muted">' + esc(f.check) + '</p></div>';
  }).join('');

  var docHtml = DOCUMENTS.map(function (d) {
    return '<div class="card" data-keys19-item="' + esc(d.id) + '">' +
      '<label><input type="checkbox" data-keys19-doc="' +
      esc(d.id) + '"' + (state.docs[d.id] ? ' checked' : '') +
      '> <strong>' + esc(d.en) + '</strong></label>' +
      darijaHtml(d.darija) +
      '<p class="muted">' + esc(d.text) + '</p></div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (x) {
    return '<div class="card" data-keys19-item="' + esc(x.id) + '">' +
      '<p>⚠️ ' + esc(x.en) + '</p>' + darijaHtml(x.darija) + '</div>';
  }).join('');

  el.innerHTML =
    '<div class="card"><h3>🔑 Keys, immobilizer &amp; coding</h3>' +
    '<p><span class="badge warnb">' + esc(GENERIC) + '</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="warn"><strong>' + esc(LEGAL_MAIN) + '</strong></p>' +
    '<p class="muted">Generic concepts and checks only — no ' +
    'security codes and no method to defeat vehicle security. ' +
    esc(VERIFY) + ' Saved on this device only; never enter a ' +
    'security code/PIN here.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-keys19-search placeholder="e.g. CR2032, steering lock, بطارية, مقود">' +
    '</label>' +
    '<p class="muted" data-keys19-msg role="status" ' +
    'aria-live="polite"></p></div>' +

    '<div class="card"><h3>🔑 Key types</h3>' + keyTypeHtml + '</div>' +
    '<div class="card"><h3>🧠 How immobilizer works (concept)</h3>' +
    HOW_IT_WORKS.map(conceptCard).join('') + '</div>' +

    '<div class="card"><h3>🩺 Common faults checklist</h3>' +
    '<p class="muted">Tick what the car does; ticks go into the ' +
    'copied summary.</p>' + faultHtml + '</div>' +

    '<div class="card"><h3>🔋 Key batteries (coin cells)</h3>' +
    '<p class="muted">Generic code concept: CR + diameter mm + ' +
    'thickness in tenths of a mm (CR2032 = 20 mm × 3.2 mm), ' +
    'nominal 3 V. Fit the exact code marked in the key / owner ' +
    'manual.</p>' + batteryHtml +
    BATTERY_CAUTIONS.map(conceptCard).join('') +
    '<label>Key type<select data-keys19-field="keyType">' +
    '<option value="">— select —</option>' +
    KEY_TYPES.map(function (k) {
      return '<option value="' + esc(k.id) + '"' +
        (state.keyType === k.id ? ' selected' : '') + '>' +
        esc(k.en) + '</option>';
    }).join('') + '</select></label>' +
    '<p data-keys19-battery-for></p>' +
    '<div class="row">' +
    '<label>Marked cell code<select data-keys19-field="batteryCode">' +
    '<option value="">— select —</option>' +
    BATTERIES.map(function (b) {
      return '<option value="' + esc(b.code) + '"' +
        (state.batteryCode === b.code ? ' selected' : '') + '>' +
        esc(b.code) + '</option>';
    }).join('') + '</select></label>' +
    '<label>Measured cell voltage (V)' +
    '<input type="number" inputmode="decimal" step="0.01" ' +
    'data-keys19-field="batteryVoltage" value="' +
    esc(state.batteryVoltage == null ? '' : state.batteryVoltage) +
    '" placeholder="e.g. 3.05"></label>' +
    '</div>' +
    '<p data-keys19-voltage-result></p></div>' +

    '<div class="card"><h3>💻 Coding / adaptation concepts</h3>' +
    CODING.map(conceptCard).join('') + '</div>' +
    '<div class="card"><h3>🔁 Relearn / basic settings concepts</h3>' +
    RELEARN.map(conceptCard).join('') + '</div>' +

    '<div class="card"><h3>🪪 Ask customer / verify documents</h3>' +
    '<p class="muted">Tick each check done before key work. ' +
    'Do not record document numbers or security codes here.</p>' +
    docHtml + '</div>' +

    '<div class="card"><h3>⚠️ Safety / legal</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes (no codes/PINs, no document numbers)' +
    '<input type="text" maxlength="500" data-keys19-field="notes" ' +
    'value="' + esc(state.notes) +
    '" placeholder="e.g. spare key works, dash message wording">' +
    '</label>' +
    '<div class="btnrow">' +
    '<button type="button" data-keys19-copy>Copy summary</button>' +
    '<button type="button" data-keys19-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-keys19-preview>' + esc(summaryText(state)) +
    '</pre></details></div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) {
    var m = q('[data-keys19-msg]');
    if (m) m.textContent = t;
  }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function refreshResults() {
    var bf = batteryFor(state.keyType);
    var bfEl = q('[data-keys19-battery-for]');
    if (bfEl) bfEl.textContent = bf
      ? 'Possible cells (generic): ' +
        (bf.possible.length ? bf.possible.join(', ') : 'none usually') +
        ' — ' + bf.note
      : 'Select a key type for generic battery possibilities.';
    var vEl = q('[data-keys19-voltage-result]');
    if (vEl) vEl.textContent = 'Cell voltage: ' +
      (state.batteryVoltage == null ? '—' : state.batteryVoltage + ' V') +
      ' — ' + batteryVoltageVerdict(state.batteryVoltage).label;
    var pre = q('[data-keys19-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  Array.prototype.forEach.call(
    el.querySelectorAll('[data-keys19-field]'), function (input) {
      function handle() {
        var field = input.getAttribute('data-keys19-field');
        if (field === 'keyType') {
          state.keyType = keyTypeById(input.value) ? input.value : '';
        } else if (field === 'batteryCode') {
          state.batteryCode = batteryByCode(input.value)
            ? input.value : '';
        } else if (field === 'batteryVoltage') {
          state.batteryVoltage = cleanVoltage(input.value);
        } else if (field === 'notes') {
          state.notes = cleanText(input.value, 500);
        }
        persist();
        refreshResults();
      }
      input.addEventListener('input', handle);
      input.addEventListener('change', handle);
    });

  Array.prototype.forEach.call(
    el.querySelectorAll('[data-keys19-fault]'), function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-keys19-fault');
        if (!FAULT_BY_ID[id]) return;
        if (box.checked) state.faults[id] = true;
        else delete state.faults[id];
        persist();
        refreshResults();
      });
    });

  Array.prototype.forEach.call(
    el.querySelectorAll('[data-keys19-doc]'), function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-keys19-doc');
        if (!DOC_BY_ID[id]) return;
        if (box.checked) state.docs[id] = true;
        else delete state.docs[id];
        persist();
        refreshResults();
      });
    });

  var search = q('[data-keys19-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(
      el.querySelectorAll('[data-keys19-item]'), function (node) {
        var on = !!hits[node.getAttribute('data-keys19-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80) ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-keys19-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-keys19-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderKeys19(el);
  });
}

var api = {
  renderKeys19: renderKeys19,
  KEY_TYPES: KEY_TYPES,
  HOW_IT_WORKS: HOW_IT_WORKS,
  FAULTS: FAULTS,
  BATTERIES: BATTERIES,
  BATTERY_CAUTIONS: BATTERY_CAUTIONS,
  CODING: CODING,
  RELEARN: RELEARN,
  DOCUMENTS: DOCUMENTS,
  SAFETY: SAFETY,
  KEYS_KEY: KEYS_KEY,
  GENERIC: GENERIC,
  VERIFY: VERIFY,
  LEGAL_MAIN: LEGAL_MAIN,
  keyTypeById: keyTypeById,
  faultById: faultById,
  faultLookup: faultLookup,
  batteryByCode: batteryByCode,
  decodeBattery: decodeBattery,
  batteryFor: batteryFor,
  batteryVoltageVerdict: batteryVoltageVerdict,
  sanitizeState: sanitizeState,
  countChecked: countChecked,
  checklistProgress: checklistProgress,
  searchItems: searchItems,
  allItems: allItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoKeys19 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
