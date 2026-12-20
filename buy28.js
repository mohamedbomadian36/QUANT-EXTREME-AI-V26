'use strict';
/* MecanoData buy28 (v28) — LOCAL ONLY, no network, nothing sent.
   🔍 Used-car buying & pre-purchase check (generic)
   (GENERIC — NOT OEM).
   Documents & identity (registration vs VIN plates, service
   history, APK/ITV history concept, finance/lien and stolen
   checks only via official channels), cold start, engine,
   gearbox/clutch, brakes/steering/suspension road test,
   body/paint/accident signs concept only, electrics/comfort,
   tyres/wheels, leaks/smoke, seller questions, red flags /
   walk-away, negotiation & total-cost thinking.
   This guide invents no market price, no OEM specification
   and no legal rule: values, limits, transfer, tax, insurance
   and inspection duties are official/manual data where the
   car is bought and registered — check official sources.
   A checklist score is never a guarantee; an independent
   pre-purchase inspection is recommended before buying.
   Calculators only do arithmetic on numbers the user enters,
   with generic teaching bands labelled verify.
   Parent integration: tab id buy28, root element id buy28Root,
   window.MecanoBuy28.renderBuy28(rootEl).
   State lives in localStorage key mecano_buy28_v1 (this device
   only). Pure helpers first (tested in Node by test-buy28.mjs);
   DOM rendering is defensive (guarded localStorage, esc() on
   all user text). Items carry EN title + Darija gloss (ar field,
   darija alias for the house pattern). */
(function () {

var BUY_KEY = 'mecano_buy28_v1';
var TAB_ID = 'buy28';
var ROOT_ID = 'buy28Root';
var GENERIC = 'GENERIC — NOT OEM';
var TAB_TITLE = '🔍 Used-car buying & pre-purchase check (generic)';

function part(id, en, ar, note) {
  return { id: id, en: en, ar: ar, darija: ar, note: note };
}

/* ---------------- documents & identity ---------------- */

var DOCS = [
  part('registration-vs-vin', 'Registration document vs VIN plates',
    'وثيقة التسجيل مقابل لوحات رقم الهيكل',
    'GENERIC—VERIFY: the registration document, the VIN ' +
    'stamped/engraved on the body, any VIN plate/sticker and ' +
    'the number shown electronically where the manual allows ' +
    'checking must all agree character for character, and the ' +
    'plate/registration details must describe this exact car. ' +
    'Read them yourself in daylight, not from a photo the ' +
    'seller sends. Any mismatch, altered digit or missing ' +
    'plate is a walk-away until an official authority explains ' +
    'it in writing. Document rules are official data where ' +
    'the car is registered — verify officially, and never buy ' +
    'a car whose documents do not match its VIN.'),
  part('vin-tamper-signs', 'VIN locations and tamper signs concept',
    'أماكن رقم الهيكل وعلامات التلاعب',
    'GENERIC—VERIFY: VIN markings generically live in more ' +
    'than one place (body stamping, plate, labels, glass or ' +
    'electronics on some cars), and the official manual or an ' +
    'inspector can say where they are on the exact model. ' +
    'Fresh grinding, uneven characters, disturbed paint or ' +
    'sealant around a stamping, or a plate held by non-original ' +
    'fixings are generic warning signs, not proof by ' +
    'themselves. Do not scrape, dismantle or accuse; stop and ' +
    'use official channels or an independent inspector to ' +
    'verify identity before any money moves.'),
  part('seller-identity-ownership', 'Seller identity and right to sell concept',
    'هوية البائع وحقه في البيع',
    'GENERIC—VERIFY: generically, check that the person ' +
    'selling is the registered keeper/owner or can show a ' +
    'believable official right to sell for them, at the ' +
    'address and with the documents the transfer process ' +
    'where you buy expects. Vague stories about a friend, a ' +
    'company or paperwork coming later are red flags. What ' +
    'identity and transfer proof is required is official data ' +
    'where the car is registered — verify officially, keep ' +
    'copies only as the official process directs, and never ' +
    'pay a stranger who cannot prove the right to sell.'),
  part('service-history', 'Service history and invoices concept',
    'تاريخ الصيانة والفواتير',
    'GENERIC—VERIFY: a stamped book alone generically proves ' +
    'little; invoices with date, mileage, registration/VIN, ' +
    'work done and parts fitted are stronger, and gaps, ' +
    'repeated same-mileage entries or stamps with no matching ' +
    'invoice deserve questions. Check the big scheduled items ' +
    'for the exact engine in the official manual (for example ' +
    'timing drive where applicable) are evidenced, not just ' +
    'promised. Service intervals are manual data — verify ' +
    'officially, price any overdue work from written quotes, ' +
    'and treat missing history as unknown, not as done.'),
  part('apk-itv-history', 'APK / ITV inspection history concept',
    'تاريخ فحص APK ولا ITV',
    'GENERIC—VERIFY: APK in the Netherlands and ITV in Spain ' +
    'are periodic roadworthiness inspections; generically the ' +
    'current certificate, its expiry, past failure/advisory ' +
    'items and recorded mileages tell you what was checked, ' +
    'what was borderline and whether advisories were ever ' +
    'repaired. A fresh pass does not prove the engine, ' +
    'gearbox or hidden corrosion are good. How to look up ' +
    'history and what a pass covers are official data where ' +
    'the car is registered — verify officially, and never ' +
    'treat a valid APK/ITV as a purchase guarantee.'),
  part('mileage-history', 'Mileage history consistency concept',
    'تناسق تاريخ الكيلومترات',
    'GENERIC—VERIFY: compare the odometer generically with ' +
    'every dated record you can lawfully see: inspection ' +
    'history, service invoices, old advertisements the seller ' +
    'shows, and wear on pedals, seat, wheel and switches. ' +
    'Mileage that falls, freezes for years then jumps, or ' +
    'wear far beyond the reading are questions, not automatic ' +
    'proof of clocking. Official mileage registers and what ' +
    'you may access differ by country — verify through ' +
    'official channels only, use the km-per-year calculator ' +
    'as a generic flag, and walk away from unexplained gaps.'),
  part('finance-lien-check', 'Finance / lien check only via official channels',
    'فحص التمويل والرهن عبر القنوات الرسمية فقط',
    'GENERIC—VERIFY: a car can generically still carry ' +
    'finance, a lien, unpaid charges or a retention claim ' +
    'that follows the car or blocks transfer, and the seller ' +
    'saying it is clear proves nothing. Use only the official ' +
    'register/channel for the country of registration, or a ' +
    'reputable check that sources official data, and get the ' +
    'result in writing before paying. This guide gives no way ' +
    'around a lien or a blocked transfer. What must be ' +
    'cleared, and by whom, is official data — verify ' +
    'officially, and never pay hoping finance sorts itself out.'),
  part('stolen-writeoff-check', 'Stolen / write-off check only via official channels',
    'فحص السرقة والشطب عبر القنوات الرسمية فقط',
    'GENERIC—VERIFY: stolen, written-off, scrapped or ' +
    'identity-cloned cars generically surface through ' +
    'official registers and police/registration channels, ' +
    'not through a seller story or a cheap advert. Check the ' +
    'exact VIN and registration through the official channel ' +
    'where the car is registered before viewing money changes ' +
    'hands, and treat a too-cheap price plus pressure as a ' +
    'warning. This guide gives no instructions to evade any ' +
    'check or re-register a problem car. Status and next ' +
    'steps are official data — verify officially and walk ' +
    'away from any adverse or unclear result.'),
  part('keys-manuals-codes', 'Keys, manuals and codes included concept',
    'المفاتيح والدليل والرموز اللي مع السيارة',
    'GENERIC—VERIFY: count and test every key/remote ' +
    'generically, and ask for the handbook, service book, ' +
    'locking-wheel-nut key, spare wheel/tools and any codes ' +
    'the official manual says belong with the car. A missing ' +
    'second key or wheel-lock key is a real future cost and, ' +
    'for keys, a security question to resolve through the ' +
    'maker/dealer route. What can be reissued, at what proof ' +
    'of ownership, is maker/official data — verify officially, ' +
    'price replacements from written quotes, and never accept ' +
    'a cloned-key workaround from the seller.'),
  part('import-export-docs', 'Import / export and deregistration documents concept',
    'وثائق الاستيراد والتصدير وإلغاء التسجيل',
    'GENERIC—VERIFY: a car brought from another country ' +
    'generically needs a clean paper trail: foreign ' +
    'registration, deregistration/export proof where that ' +
    'system issues it, import/inspection approval and tax ' +
    'position in the new country, all matching the same VIN. ' +
    'Missing links can leave you with a car you cannot ' +
    'register, insure or sell. Requirements differ by ' +
    'country pair and change — verify with the official ' +
    'registration/tax authority before paying, and never buy ' +
    'an import on a promise that registration is easy.')
];

/* ---------------- static inspection ---------------- */

var INSPECT = [
  part('cold-start', 'Cold start: arrange a truly cold engine',
    'التشغيل البارد: المحرك خاصو يكون بارد فعلا',
    'GENERIC—VERIFY: agree the engine will be cold when you ' +
    'arrive and prove it generically by temperature gauge, ' +
    'hoses and exhaust manifold area feeling cold (carefully, ' +
    'without touching hot or moving parts). Watch cranking ' +
    'speed, warning lamps proving then going out, idle ' +
    'stability, smoke, rattles that fade or stay, and whether ' +
    'it needs throttle to keep running. A seller who warms ' +
    'the car before every viewing may be hiding a cold fault. ' +
    'Normal cold behaviour is manual/model data — verify with ' +
    'an independent inspector if anything sounds or smells off.'),
  part('engine-idle-noise', 'Engine idle, noises and warning lamps',
    'المحرك في الراحة والأصوات وأضواء التحذير',
    'GENERIC—VERIFY: at warm idle generically listen for ' +
    'knocking, timing-chain rattle, belt squeal, bearing ' +
    'whine, uneven running or hunting revs, and watch that ' +
    'oil, charging, engine, ABS, airbag and other warning ' +
    'lamps prove at switch-on then go out as the manual ' +
    'describes. A lamp that never proves can be as suspicious ' +
    'as one that stays on. Fault codes and live data need ' +
    'proper diagnostics, not guesswork. Warning-lamp meaning ' +
    'is manual data — verify officially and price any fault ' +
    'from a written diagnostic quote before buying.'),
  part('oil-coolant-fluids', 'Oil, coolant and fluid condition concept',
    'حالة الزيت وسائل التبريد والسوائل',
    'GENERIC—VERIFY: with the engine cold and off, generically ' +
    'check oil level/condition on the dipstick where fitted, ' +
    'coolant level and colour in the expansion tank, brake ' +
    'fluid level, and caps for mayonnaise-like emulsion or ' +
    'oil-in-coolant signs; short-trip condensation can mimic ' +
    'some signs, so this is a flag, not a verdict. Never open ' +
    'a hot pressurised coolant cap. Fluid types and levels ' +
    'are manual data for the exact car — verify officially, ' +
    'and have any mixing, loss or overheating history ' +
    'diagnosed independently before money moves.'),
  part('exhaust-smoke', 'Exhaust smoke colour concept',
    'لون دخان العادم',
    'GENERIC—VERIFY: brief vapour on a cold damp morning is ' +
    'generically normal, but persistent blue smoke suggests ' +
    'oil burning, dense white smoke with coolant loss ' +
    'suggests coolant entering combustion, and black smoke ' +
    'suggests over-fuelling, especially under load on the ' +
    'road test. Watch cold start, idle, a firm acceleration ' +
    'and overrun, ideally with a helper watching behind. ' +
    'Smoke causes are engine-specific diagnostic data — ' +
    'verify with an independent inspector, and never accept ' +
    'they all do that for heavy continuous smoke.'),
  part('leaks-under-car', 'Leaks under the car and in the engine bay',
    'تسربات تحت السيارة وفي حجرة المحرك',
    'GENERIC—VERIFY: look generically for fresh wet patches, ' +
    'drips, stained undertrays, swollen hoses, crusty coolant ' +
    'residue and oil misting around seals, turbo, gearbox, ' +
    'steering and brake hydraulics, then recheck after the ' +
    'road test when pressure and temperature are up. A ' +
    'steam-cleaned bay with no history can hide leaks until ' +
    'the first hot drive. Leak sources and repair cost are ' +
    'workshop diagnostic data — verify with an independent ' +
    'inspection on a lift where possible, and price repairs ' +
    'from written quotes, not seller estimates.'),
  part('gearbox-clutch-static', 'Gearbox and clutch static checks',
    'فحص علبة السرعة والقابض والسيارة واقفة',
    'GENERIC—VERIFY: with the engine running and handbrake ' +
    'on, generically feel clutch bite height, judder, ' +
    'release-bearing noise with pedal up versus down, and ' +
    'whether every gear (including reverse) selects cleanly ' +
    'without crunch or excessive lever play; on an automatic, ' +
    'feel engagement delay and harshness between ranges. ' +
    'Dual-clutch and CVT behaviour is model-specific. ' +
    'Gearbox/clutch norms are manual/workshop data — verify ' +
    'officially, road-test under load too, and treat slip, ' +
    'crunch or delayed engagement as a priced repair, not a ' +
    'character trait.'),
  part('body-panel-gaps', 'Body panel gaps and alignment concept',
    'فراغات ومحاذاة ألواح الهيكل',
    'GENERIC—VERIFY: walk both sides in good light and ' +
    'compare generically: door, bonnet, boot and wing gaps ' +
    'even side to side, panels flush, doors closing without ' +
    'lifting or slamming, glass markings consistent, and ' +
    'headlamp/bumper fit undisturbed. Uneven gaps suggest ' +
    'panel replacement or accident repair, but adjustment and ' +
    'factory tolerance mean this is concept only, not proof. ' +
    'Repair quality and structural state are specialist/' +
    'inspector data — verify independently, check the boot ' +
    'floor and spare-wheel well for creases or water, and ' +
    'walk away from structural doubt.'),
  part('paint-overspray', 'Paint, overspray and colour match concept',
    'الصباغة والرش الزائد ومطابقة اللون',
    'GENERIC—VERIFY: look along panels at an angle ' +
    'generically for colour/texture change, orange-peel ' +
    'difference, overspray on rubbers, trims, lamps and ' +
    'wiring, masking edges in door shuts, and fresh underseal ' +
    'hiding corrosion. A paint-depth gauge in inspector hands ' +
    'can support the picture; your eyes alone cannot date or ' +
    'grade a repair. Respray can be cosmetic or can hide ' +
    'accident damage — concept only. Verify with an ' +
    'independent inspector, ask what was painted and why, ' +
    'and price quality paintwork from written quotes.'),
  part('welds-seams', 'Welds, seams and underbody concept only',
    'اللحامات والدرزات وأسفل الهيكل: مفهوم فقط',
    'GENERIC—VERIFY: factory seams generically show even ' +
    'spot welds and neat sealant; disturbed sealant, rough ' +
    'welds, creased rails, fresh black coating over rust or ' +
    'mismatched underseal can suggest repair or hidden ' +
    'corrosion, especially at sills, jacking points, arches ' +
    'and subframe mounts. This is concept only: never crawl ' +
    'under a car on a jack, and never declare a car safe or ' +
    'written off from a kerbside look. Structural assessment ' +
    'is inspector/lift data — verify independently and walk ' +
    'away from perforated sills or distorted structure.'),
  part('electrics-comfort-static', 'Electrics and comfort equipment static check',
    'فحص الكهرباء ومعدات الراحة والسيارة واقفة',
    'GENERIC—VERIFY: operate everything generically: lights, ' +
    'indicators, wipers/washers, horn, windows, mirrors, ' +
    'locks, seats, heating, air-conditioning cold output, ' +
    'infotainment, parking sensors/camera, heated screens/' +
    'seats and every switch, watching for dead functions, ' +
    'slow windows or warning messages. One dead bulb differs ' +
    'from a pattern of electrical faults. Equipment fitted ' +
    'and its operation are manual data for the exact car — ' +
    'verify officially, test air-conditioning properly warm, ' +
    'and price module/loom faults from diagnostic quotes.'),
  part('tyres-wheels-static', 'Tyres and wheels static check',
    'فحص العجلات والإطارات والسيارة واقفة',
    'GENERIC—VERIFY: check all tyres including the spare ' +
    'generically for size/load rating match, tread depth ' +
    'across the width, uneven or shoulder wear (alignment or ' +
    'suspension flags), sidewall cracks, bulges, repairs and ' +
    'age marking, plus wheel damage, missing locking key and ' +
    'corroded fixings. Mismatched cheap tyres on a powerful ' +
    'car tell a maintenance story. Correct size, pressure ' +
    'and load rating are placard/manual data — verify ' +
    'officially, and budget a matched set from written quotes ' +
    'if age or wear demands it.'),
  part('interior-wear-km', 'Interior wear versus claimed kilometres',
    'تآكل الداخلية مقابل الكيلومترات المعلنة',
    'GENERIC—VERIFY: compare generically the driver seat ' +
    'bolster, pedal rubbers, steering wheel, gear knob, ' +
    'switch legends, carpet and door pulls with the claimed ' +
    'mileage and age; heavy wear on a supposedly low-km car, ' +
    'or brand-new pedal rubbers and a retrimmed wheel on an ' +
    'old car, deserve questions. Motorway use and careful ' +
    'owners blur the picture, so wear is a consistency flag, ' +
    'not proof. Verify mileage through official history ' +
    'channels, check for damp, smells and flood signs under ' +
    'mats, and walk away from unexplained inconsistency.')
];

/* ---------------- road test ---------------- */

var ROAD = [
  part('road-test-legal-insured', 'Road test legally and insured concept',
    'تجربة الطريق بشكل قانوني ومؤمن',
    'GENERIC—VERIFY: road-test generically only with the ' +
    'seller permission, a valid licence for the car, and ' +
    'insurance and registration/inspection status that ' +
    'lawfully cover you driving it where you are; agree the ' +
    'route, fuel and who sits where before moving. If cover ' +
    'is unclear, do not drive it — ride as passenger with ' +
    'the seller driving, or arrange an insured independent ' +
    'inspection instead. Licence, insurance and plate rules ' +
    'are official data where you drive — verify officially, ' +
    'and never test-drive uninsured because the seller says ' +
    'it will be fine.'),
  part('brakes-road', 'Brakes on the road test',
    'الفرامل في تجربة الطريق',
    'GENERIC—VERIFY: from moderate speed on a safe straight ' +
    'road, generically brake firmly and feel for pulling to ' +
    'one side, pedal pulsation, sponginess, excessive travel, ' +
    'grinding, ABS intervention on a normal stop or warning ' +
    'lamps; also test the handbrake/parking brake holding on ' +
    'a slope where safe and lawful. Brake faults are safety ' +
    'faults, not bargaining chips to drive home on. Brake ' +
    'specification and repair are workshop/manual data — ' +
    'verify with an independent inspection, and walk away or ' +
    'have the car recovered, not driven, if braking is unsafe.'),
  part('steering-road', 'Steering on the road test',
    'التوجيه في تجربة الطريق',
    'GENERIC—VERIFY: generically feel for free play around ' +
    'straight-ahead, heaviness or assistance cutting in/out, ' +
    'knocks over bumps, creaks lock to lock at parking speed, ' +
    'poor self-centring and the car wandering or needing ' +
    'constant correction. Check full lock both ways for ' +
    'clicking (driveshaft joints) and tyre rub. Steering ' +
    'norms and alignment data are manual/workshop data — ' +
    'verify officially, price rack/joint/alignment work from ' +
    'written quotes, and treat vague or knocking steering as ' +
    'a safety inspection item before buying.'),
  part('suspension-road', 'Suspension and ride on the road test',
    'التعليق والراحة في تجربة الطريق',
    'GENERIC—VERIFY: drive generically over speed bumps, ' +
    'broken surfaces and gentle bends listening for knocks, ' +
    'clunks, creaks and rattles, feeling for floating, ' +
    'crashing over bumps, one corner sitting low or bouncing ' +
    'more than the others after a push test when parked. ' +
    'Adaptive/air suspension must rise, lower and hold height ' +
    'as the manual describes. Damper, bush and air-spring ' +
    'costs are workshop data — verify with an independent ' +
    'inspection, and never accept a knock as just a drop link ' +
    'without a written diagnosis and quote.'),
  part('engine-pull-gears', 'Engine pull through the gears',
    'سحب المحرك عبر السرعات',
    'GENERIC—VERIFY: when fully warm and where safe and ' +
    'lawful, generically accelerate firmly through the gears ' +
    'feeling for hesitation, misfire, flat spots, turbo lag ' +
    'beyond character, smoke under load, temperature climbing ' +
    'and warning lamps; then cruise and lift off, listening ' +
    'for whine, drone or shunt. A car that only feels right ' +
    'driven gently is telling you something. Performance and ' +
    'boost norms are manual/diagnostic data — verify with an ' +
    'independent inspection, and price engine faults from ' +
    'diagnosis, never from a seller guess.'),
  part('clutch-bite-slip', 'Clutch bite, judder and slip on the road',
    'نقطة عض القابض والاهتزاز والانزلاق في الطريق',
    'GENERIC—VERIFY: generically note bite point height, ' +
    'judder pulling away, and test slip in a higher gear at ' +
    'moderate revs where safe: revs rising without matching ' +
    'speed means the clutch is slipping. Hill starts, ' +
    'reversing uphill and hot traffic behaviour reveal more ' +
    'than one gentle pull-away. Dual-mass flywheel rattle and ' +
    'release-bearing noise are workshop diagnosis items. ' +
    'Clutch/flywheel cost is manual/workshop data — verify ' +
    'with written quotes for the exact car, and budget the ' +
    'whole job, not just a friction plate, if slip is present.'),
  part('gearbox-shifts-road', 'Gearbox shifts and noises on the road',
    'تبديلات وأصوات علبة السرعة في الطريق',
    'GENERIC—VERIFY: shift up and down through every gear ' +
    'generically, hot as well as warm, feeling for crunch, ' +
    'baulking, jumping out of gear, whine that changes with ' +
    'gear or road speed, and on automatics flare, harsh or ' +
    'delayed shifts, shudder and limp-mode warnings. Reverse ' +
    'must engage cleanly hot. Gearbox behaviour and fluid ' +
    'service are manual/workshop data for the exact unit — ' +
    'verify officially, have codes read independently, and ' +
    'treat gearbox faults as major-cost items until a ' +
    'specialist quotes otherwise in writing.'),
  part('alignment-vibration', 'Straight-line tracking and vibration',
    'الثبات في خط مستقيم والاهتزاز',
    'GENERIC—VERIFY: on a flat straight road generically ' +
    'check the steering wheel sits straight, the car tracks ' +
    'without constant correction, and no vibration builds ' +
    'with speed through wheel, seat or pedals; vibration at ' +
    'one speed band, under braking only, or under load only ' +
    'each points a different generic way (balance, discs, ' +
    'driveshafts/mounts). Road camber can mimic a pull, so ' +
    'test both directions where safe. Alignment and balance ' +
    'are workshop data — verify independently, and link ' +
    'uneven tyre wear to the same written diagnosis.'),
  part('parking-low-speed', 'Parking, low-speed manoeuvres and visibility',
    'الركن والمناورات البطيئة والرؤية',
    'GENERIC—VERIFY: park generically in a real space: ' +
    'steering lock, turning circle, clutch/throttle control, ' +
    'automatic creep, parking sensors/camera honesty, mirror ' +
    'coverage, blind spots and whether you can judge the ' +
    'corners. Listen at full lock, feel for judder reversing ' +
    'uphill, and check the car fits your parking, garage and ' +
    'daily route. Dimensions and assistance operation are ' +
    'manual data — verify officially, and never buy a car ' +
    'you cannot comfortably park where you actually live.'),
  part('hot-restart', 'Hot restart and after-drive recheck',
    'إعادة التشغيل ساخنا والفحص بعد القيادة',
    'GENERIC—VERIFY: after the road test generically switch ' +
    'off, wait a few minutes, restart hot, and recheck idle, ' +
    'warning lamps, temperature, fan behaviour, fresh leaks, ' +
    'smells, fluid levels once safe, and any new noise; hot ' +
    'starting faults, heat-soak misfires and pressure leaks ' +
    'hide from a cold-only viewing. Never open a hot coolant ' +
    'cap to check. Hot behaviour norms are manual/diagnostic ' +
    'data — verify with an independent inspector, and make ' +
    'the final decision after this recheck, not during the ' +
    'seller best-behaviour drive.')
];

/* ---------------- seller, red flags, negotiation ---------------- */

var SELLER = [
  part('seller-questions-history', 'Seller questions: history and maintenance',
    'أسئلة البائع: التاريخ والصيانة',
    'GENERIC—VERIFY: ask generically and note the answers: ' +
    'how long owned, previous owners, where serviced, last ' +
    'service date/mileage, timing drive/clutch/brakes/tyres ' +
    'history with invoices, accident or paint history, ' +
    'recalls done, and what faults they know today. Then ' +
    'compare every answer with documents, history checks and ' +
    'the car in front of you. Recall and service status are ' +
    'maker/official data — verify officially, and treat ' +
    'answers that change between messages as a red flag, not ' +
    'a memory lapse to excuse.'),
  part('seller-questions-reason', 'Seller questions: reason for sale and use',
    'أسئلة البائع: سبب البيع والاستعمال',
    'GENERIC—VERIFY: ask generically why it is being sold, ' +
    'how it was used (short trips, motorway, towing, taxi/' +
    'rental past where documents show it), who drove it, ' +
    'where it was kept and whether it has been standing ' +
    'unused. Standing cars generically bring battery, brake, ' +
    'tyre-age and seal problems even at low kilometres. ' +
    'Previous-use categories on documents are official data ' +
    '— verify officially, and weigh a believable boring story ' +
    'with paperwork over an exciting story without any.'),
  part('seller-questions-repairs-due', 'Seller questions: repairs due and known faults',
    'أسئلة البائع: الإصلاحات القادمة والأعطال المعروفة',
    'GENERIC—VERIFY: ask generically what is due next: ' +
    'service, APK/ITV date, tyres, brakes, timing drive, ' +
    'clutch, air-conditioning service, and every known fault ' +
    'or advisory, then price the list from written workshop ' +
    'quotes and feed it into the total-cost and repair-reserve ' +
    'calculators. A seller who lists faults honestly is ' +
    'easier to deal with than one selling a perfect car. ' +
    'Intervals and repair methods are manual/workshop data — ' +
    'verify officially, and get agreed repairs in writing ' +
    'before paying, never as a verbal promise.'),
  part('red-flags-pressure', 'Red flags: pressure, rush and story changes',
    'علامات الخطر: الضغط والعجلة وتغير القصة',
    'GENERIC—VERIFY: generic red flags include another ' +
    'buyer coming in an hour, deposit now or lose it, no ' +
    'time for inspection, viewing away from the seller ' +
    'address, cash-only secrecy, documents later, and a ' +
    'story that changes on ownership, mileage or accidents. ' +
    'Pressure is designed to stop the checks in this guide. ' +
    'Your protection is process: official checks, independent ' +
    'inspection, written agreement. Verify officially, sleep ' +
    'on any pressured deal, and walk away — another car ' +
    'exists, your money once sent may not come back.'),
  part('red-flags-price-story', 'Red flags: price and advert story mismatch',
    'علامات الخطر: الثمن وقصة الإعلان ما متطابقينش',
    'GENERIC—VERIFY: this guide invents no market price, ' +
    'but generically a price far below comparable adverts ' +
    'you research yourself, photos that hide plates/panels, ' +
    'copied descriptions, mileage or year that differs ' +
    'between advert and documents, and a seller who cannot ' +
    'answer basic questions all demand official checks before ' +
    'travelling or paying a deposit. Comparable value is your ' +
    'own market research, not a figure from this guide. ' +
    'Verify identity and status officially first, and never ' +
    'send a deposit to hold a car you have not seen.'),
  part('walk-away-documents', 'Walk away: documents or identity doubt',
    'انسحب: شك في الوثائق ولا الهوية',
    'GENERIC—VERIFY: walk away generically from any VIN/' +
    'document mismatch, seller who cannot prove the right to ' +
    'sell, adverse or unclear finance/stolen/write-off ' +
    'official check, missing import paper trail, or mileage ' +
    'history that cannot be explained. No discount fixes a ' +
    'car you may not legally own, register or insure. ' +
    'Identity, status and transfer are official data where ' +
    'the car is registered — verify officially, and let an ' +
    'official authority, not the seller, clear any doubt in ' +
    'writing before you reconsider.'),
  part('walk-away-safety', 'Walk away: safety or structural doubt',
    'انسحب: شك في السلامة ولا الهيكل',
    'GENERIC—VERIFY: walk away generically, or buy only ' +
    'after specialist written clearance, from unsafe brakes ' +
    'or steering, structural corrosion or accident distortion, ' +
    'airbag/ABS faults the seller wants you to ignore, heavy ' +
    'smoke, overheating, gearbox/clutch failure priced as a ' +
    'minor fix, or a seller refusing an independent ' +
    'inspection. Safety systems and structure are inspector/' +
    'manual data — verify independently, and never drive home ' +
    'a car whose brakes or steering you already distrust.'),
  part('negotiation-evidence', 'Negotiation with evidence, not insults',
    'التفاوض بالدليل ماشي بالإهانة',
    'GENERIC—VERIFY: negotiate generically from evidence: ' +
    'written repair quotes, due service/APK/ITV/tyres, ' +
    'missing keys/history, your own comparable-advert ' +
    'research and the total-cost calculator, not from ' +
    'invented faults or a price this guide claims. Agree in ' +
    'writing what is included (keys, wheels, accessories), ' +
    'what repairs are done before collection, deposit terms ' +
    'and the official transfer steps. Consumer/contract rights ' +
    'differ for dealer versus private sale — check official ' +
    'sources, and never pay in full before transfer is ready.'),
  part('negotiation-total-cost', 'Total-cost thinking before you offer',
    'التفكير في التكلفة الكاملة قبل العرض',
    'GENERIC—VERIFY: the asking price generically is only ' +
    'the first payment: add immediate repairs, transfer/' +
    'registration, insurance, tax, fuel, maintenance, tyres ' +
    'and a repair reserve, then compare cars on total cost ' +
    'and your entered remaining kilometres, not sticker ' +
    'price alone. The calculators here only arithmetic your ' +
    'entered figures and invent no market value, fuel price ' +
    'or repair cost. Tax, insurance and transfer charges are ' +
    'official/insurer data — verify officially, and keep the ' +
    'reserve unspent after buying, not as extra offer money.'),
  part('independent-inspection', 'Independent pre-purchase inspection',
    'فحص مستقل قبل الشراء',
    'GENERIC—VERIFY: an independent inspection generically ' +
    'means a mechanic/inspector who works for you, ideally ' +
    'with lift and diagnostics, reporting in writing on ' +
    'identity, structure, leaks, brakes, suspension, tyres, ' +
    'fault codes and due repairs before you commit. Agree ' +
    'with the seller where and when, who pays, and that a ' +
    'bad report ends or reprices the deal. Even a good ' +
    'inspection is not a guarantee against future failure. ' +
    'Inspector scope and credentials are your check to make ' +
    '— verify officially where a scheme exists, and prefer ' +
    'walking away to buying uninspected under pressure.')
];

/* ---------------- fault / red-flag checklist (12) ---------------- */

function fault(id, en, ar, cause, next) {
  return { id: id, en: en, ar: ar, darija: ar, cause: cause, next: next };
}

var FAULTS = [
  fault('fault-vin-mismatch', 'VIN / documents do not match the car',
    'رقم الهيكل ولا الوثائق ما مطابقينش السيارة',
    'Likely wrong documents, identity problem, cloned or ' +
    'repaired identity area, or simple paperwork error that ' +
    'only an official authority can clear (generic).',
    'Walk away until an official authority explains it in ' +
    'writing. Verify identity through official channels; ' +
    'never buy, pay a deposit or accept a seller explanation ' +
    'for a VIN mismatch.'),
  fault('fault-cold-start-hard', 'Hard cold start / seller pre-warmed the car',
    'تشغيل بارد صعيب ولا البائع سخن السيارة قبل',
    'Likely weak battery/starter, glow/fuel/ignition fault, ' +
    'compression or sensor problem masked by warming the ' +
    'engine before viewing (generic).',
    'Rearrange a truly cold viewing and have cold starting ' +
    'diagnosed independently (verify against manual data). ' +
    'Price the repair from a written quote or walk away.'),
  fault('fault-smoke-heavy', 'Heavy blue / white / black smoke',
    'دخان كثيف أزرق ولا أبيض ولا أسود',
    'Likely oil burning, coolant entering combustion, or ' +
    'over-fuelling depending on colour, load and fluid loss ' +
    '(generic); brief cold vapour alone is different.',
    'Independent engine diagnosis with fluid-loss checks ' +
    'before buying (verify; manual/diagnostic data). Treat ' +
    'heavy continuous smoke as a major-cost flag, not a ' +
    'service item.'),
  fault('fault-overheat-coolant', 'Overheating / coolant loss / emulsion',
    'سخونية زائدة ولا نقص سائل التبريد ولا خلط',
    'Likely leak, thermostat/fan/radiator fault, head-gasket ' +
    'or oil-cooler problem, or short-trip condensation ' +
    'mimicking emulsion (generic).',
    'Do not buy on a top-up promise. Independent cooling-' +
    'system pressure/diagnostic test (verify; never open a ' +
    'hot cap) and written quote, or walk away.'),
  fault('fault-clutch-slip', 'Clutch slip, judder or very high bite',
    'القابض كينزلق ولا كيهتز ولا العض عالي بزاف',
    'Likely worn friction plate, dual-mass flywheel or ' +
    'release system fault, oil contamination, or hydraulic ' +
    'problem depending on feel and noise (generic).',
    'Written quote for the complete clutch/flywheel job on ' +
    'the exact car (verify in manual/workshop data), feed ' +
    'it into total cost, or walk away.'),
  fault('fault-gearbox-fault', 'Gearbox crunch, jump-out, flare or limp mode',
    'علبة السرعة كتصرصر ولا كتخرج من السرعة',
    'Likely synchro, linkage, clutch-drag, automatic/' +
    'dual-clutch control or internal wear fault depending ' +
    'on unit type (generic).',
    'Specialist diagnosis and fault-code read before buying ' +
    '(verify; manual/workshop data). Treat gearbox faults ' +
    'as major cost until quoted otherwise in writing.'),
  fault('fault-brake-fault', 'Brake pull, spongy pedal, grinding or ABS lamp',
    'الفرامل كتجر ولا الدواسة رخوة ولا صوت طحن',
    'Likely seized caliper, worn pads/discs, hydraulic/air ' +
    'problem, hose fault or ABS sensor/module fault ' +
    '(generic); all are safety items.',
    'Do not drive it home on trust. Independent brake ' +
    'inspection and written quote (verify; workshop/manual ' +
    'data), seller repairs before sale, or walk away.'),
  fault('fault-steering-fault', 'Steering play, knock, heaviness or wander',
    'لعب ولا طقطقة ولا ثقل في التوجيه',
    'Likely track-rod/rack wear, joint or bush play, ' +
    'assistance fault, alignment or tyre problem depending ' +
    'on speed and load (generic).',
    'Independent steering/alignment inspection before buying ' +
    '(verify; manual/workshop data). Safety fault: price ' +
    'from written diagnosis or walk away.'),
  fault('fault-suspension-knock', 'Suspension knock, sag or air-suspension fault',
    'طقطقة التعليق ولا هبوط ولا عطل التعليق الهوائي',
    'Likely damper, bush, drop-link, spring or air-spring/' +
    'compressor fault depending on corner, height and noise ' +
    '(generic).',
    'Lift inspection and written quote for the exact system ' +
    '(verify in the manual). Never accept just a drop link ' +
    'without diagnosis; budget the real job or walk away.'),
  fault('fault-electrics-pattern', 'Pattern of dead electrics / warning lamps',
    'بزاف ديال الكهرباء ميتة ولا أضواء تحذير',
    'Likely battery/charging, earth/loom, water ingress or ' +
    'module faults when several systems fail together ' +
    '(generic); one bulb alone is different.',
    'Diagnostic scan and electrical inspection before buying ' +
    '(verify; manual/wiring data). Price module/loom work ' +
    'from written quotes, or walk away from flood signs.'),
  fault('fault-tyres-old-uneven', 'Tyres old, cracked, mismatched or unevenly worn',
    'عجلات قديمة ولا مشققة ولا مختلفة ولا متآكلة بشكل غير متساو',
    'Likely age/standing damage, alignment or suspension ' +
    'fault behind uneven wear, wrong size/load rating or ' +
    'neglected maintenance (generic).',
    'Budget a correct matched set from written quotes and ' +
    'diagnose uneven wear (verify size/pressure on placard/' +
    'manual). Do not road-test far on bulged/cracked tyres.'),
  fault('fault-fresh-leak', 'Fresh leak after the road test',
    'تسرب جديد بعد تجربة الطريق',
    'Likely engine/gearbox seal, hose, radiator, steering ' +
    'or brake hydraulic leak appearing under heat and ' +
    'pressure, hidden by a cleaned bay (generic).',
    'Identify the fluid and source on a lift before buying ' +
    '(verify; workshop/manual data). Brake-fluid leak means ' +
    'do not drive; price every leak in writing or walk away.')
];

/* ---------------- persisted checklist (18, ok/issue/na) ---------------- */

function check(id, en, ar, critical) {
  return { id: id, en: en, ar: ar, darija: ar,
    critical: !!critical };
}

var CHECKS = [
  check('check-documents-vin', 'Registration, VIN plates/stamping and plate all match',
    'التسجيل ولوحات رقم الهيكل واللوحة كلهم مطابقين', true),
  check('check-seller-identity', 'Seller identity and right to sell proved',
    'هوية البائع وحقه في البيع مثبتين', true),
  check('check-history-apk-itv', 'Service history and APK/ITV history checked, gaps explained',
    'تاريخ الصيانة وAPK/ITV مفحوصين والفجوات مفسرة'),
  check('check-official-status', 'Finance/lien and stolen/write-off checked via official channels',
    'التمويل والسرقة/الشطب مفحوصين عبر القنوات الرسمية', true),
  check('check-cold-start', 'Truly cold start seen: cranking, lamps, idle, smoke, noises',
    'التشغيل البارد الحقيقي تشاف: الدوران والأضواء والدخان'),
  check('check-engine-smoke', 'Warm engine: idle, noises, warning lamps, exhaust smoke ok',
    'المحرك ساخن: الراحة والأصوات وأضواء التحذير والدخان'),
  check('check-fluids-leaks', 'Fluids checked cold and leaks rechecked after road test',
    'السوائل مفحوصة باردة والتسربات بعد تجربة الطريق'),
  check('check-gearbox-clutch', 'Gearbox/clutch: selection, bite, slip, shifts hot and cold',
    'علبة السرعة والقابض: التبديل والعض والانزلاق'),
  check('check-brakes', 'Brakes: firm pedal, straight stop, handbrake holds, no lamps',
    'الفرامل: دواسة ثابتة وتوقف مستقيم وفرامل يدوية شادة', true),
  check('check-steering', 'Steering: no play/knock, centres, tracks straight',
    'التوجيه: بلا لعب ولا طقطقة وكيبقى مستقيم', true),
  check('check-suspension', 'Suspension: no knock/sag, ride and height behaviour ok',
    'التعليق: بلا طقطقة ولا هبوط والارتفاع صحيح'),
  check('check-body-paint', 'Body/paint: gaps, overspray, seams, sills, boot floor checked',
    'الهيكل والصباغة: الفراغات والرش الزائد والعتبات مفحوصين'),
  check('check-electrics-comfort', 'Electrics/comfort: every switch, light, window, A/C tested',
    'الكهرباء والراحة: كل مفتاح وضوء ونافذة والمكيف مجربين'),
  check('check-tyres-wheels', 'Tyres/wheels incl. spare: age, wear, size, locking key',
    'العجلات مع الاحتياطية: العمر والتآكل والمقاس والمفتاح'),
  check('check-road-test-legal', 'Road test legal/insured with seller permission and licence',
    'تجربة الطريق قانونية ومؤمنة بإذن البائع والرخصة', true),
  check('check-hot-restart', 'Hot restart and after-drive recheck done',
    'إعادة التشغيل ساخنا والفحص بعد القيادة كاملين'),
  check('check-seller-questions', 'Seller questions answered consistently with documents',
    'أسئلة البائع مجاوبة بتناسق مع الوثائق'),
  check('check-independent-inspection', 'Independent inspection done or booked before paying',
    'فحص مستقل تدار ولا محجوز قبل الدفع')
];

/* ---------------- safety ---------------- */

var SAFETY = [
  { id: 'safety-vin-match', ar: 'ما تشريش سيارة وثائقها ما مطابقينش رقم الهيكل',
    darija: 'ما تشريش سيارة وثائقها ما مطابقينش رقم الهيكل',
    en: 'Never buy without documents matching the VIN: ' +
      'registration, body stamping and plates must agree ' +
      'character for character, and the seller must prove ' +
      'the right to sell. Any identity doubt means walk away ' +
      'until an official authority clears it in writing. ' +
      'This guide is GENERIC — NOT OEM.' },
  { id: 'safety-official-channels', ar: 'التمويل والسرقة غير عبر القنوات الرسمية',
    darija: 'التمويل والسرقة غير عبر القنوات الرسمية',
    en: 'Finance/lien, stolen, write-off, mileage-register, ' +
      'import and transfer status are checked only via ' +
      'official channels where the car is registered. This ' +
      'guide gives no way to evade a check, clear a lien or ' +
      're-register a problem car; check official sources.' },
  { id: 'safety-road-test-legal', ar: 'تجربة الطريق قانونية ومؤمنة ولا ما تسوقش',
    darija: 'تجربة الطريق قانونية ومؤمنة ولا ما تسوقش',
    en: 'Road-test only legally and insured: seller ' +
      'permission, valid licence, and insurance/registration ' +
      'that cover you driving it. If cover is unclear, ride ' +
      'as passenger or arrange an insured independent ' +
      'inspection instead of driving uninsured.' },
  { id: 'safety-cold-engine', ar: 'شوف التشغيل البارد الحقيقي',
    darija: 'شوف التشغيل البارد الحقيقي',
    en: 'Arrange a truly cold engine and a hot restart after ' +
      'the road test. A pre-warmed car can hide cold-start, ' +
      'smoke, rattle and leak faults; note it, rearrange, ' +
      'and never open a hot pressurised coolant cap.' },
  { id: 'safety-not-guarantee', ar: 'النتيجة ماشي ضمان: دير فحص مستقل',
    darija: 'النتيجة ماشي ضمان: دير فحص مستقل',
    en: 'A checklist score is not a guarantee. Even with ' +
      'every item marked OK, an independent pre-purchase ' +
      'inspection with lift and diagnostics is recommended ' +
      'before paying, and future failure is still possible.' },
  { id: 'safety-body-concept', ar: 'علامات الهيكل مفهوم فقط ماشي حكم نهائي',
    darija: 'علامات الهيكل مفهوم فقط ماشي حكم نهائي',
    en: 'Panel gaps, overspray and weld/seam signs are ' +
      'concept only: they flag possible repair, they do not ' +
      'prove a car is safe or written off. Structural doubt ' +
      'needs a specialist/inspector on a lift, and nobody ' +
      'crawls under a car held only by a jack.' },
  { id: 'safety-no-invented-price', ar: 'ما كاين حتى ثمن سوق مخترع هنا',
    darija: 'ما كاين حتى ثمن سوق مخترع هنا',
    en: 'No invented market prices and no OEM specs here: ' +
      'calculators only arithmetic figures you enter ' +
      '(including your own depreciation percent and remaining-' +
      'km estimate). Value, tax, insurance and repair costs ' +
      'come from your research, official sources and quotes.' },
  { id: 'safety-payment-transfer', ar: 'الدفع والنقل عبر العملية الرسمية بلا ضغط',
    darija: 'الدفع والنقل عبر العملية الرسمية بلا ضغط',
    en: 'Pay and transfer only through the official process ' +
      'where the car is registered, with the agreement, ' +
      'included keys/accessories and any agreed repairs in ' +
      'writing. Pressure, secrecy or documents-later means ' +
      'walk away; check official sources for your rights.' },
  { id: 'safety-safety-faults', ar: 'أعطال الفرامل والتوجيه ماشي ورقة تفاوض',
    darija: 'أعطال الفرامل والتوجيه ماشي ورقة تفاوض',
    en: 'Brake, steering, structural and airbag/ABS faults ' +
      'are safety faults, not bargaining chips to drive home ' +
      'on. Have them inspected and repaired properly, use ' +
      'recovery instead of driving an unsafe car, or walk away.' }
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
function round4(n) { return Math.round(n * 10000) / 10000; }

/* totalCostOfOwnership(price, immediateRepairs, yearlyFuel,
   yearlyInsurance, yearlyTax, yearlyMaintenance, years) ->
   arithmetic on USER-ENTERED money only: total = price +
   immediate repairs + years x (fuel+insurance+tax+
   maintenance). Invents no price, premium, tax or repair
   cost. Null junk/negative/absurd. */
function totalCostOfOwnership(price, immediateRepairs, yearlyFuel,
    yearlyInsurance, yearlyTax, yearlyMaintenance, years) {
  var p = parseNum(price), rep = parseNum(immediateRepairs);
  var fuel = parseNum(yearlyFuel), ins = parseNum(yearlyInsurance);
  var tax = parseNum(yearlyTax), maint = parseNum(yearlyMaintenance);
  var y = parseNum(years);
  if (p == null || rep == null || fuel == null || ins == null ||
      tax == null || maint == null || y == null) return null;
  if (p < 0 || p > 10000000 || rep < 0 || rep > 1000000 ||
      fuel < 0 || fuel > 1000000 || ins < 0 || ins > 1000000 ||
      tax < 0 || tax > 1000000 || maint < 0 || maint > 1000000 ||
      y <= 0 || y > 50) return null;
  var yearlyRunning = fuel + ins + tax + maint;
  var runningTotal = yearlyRunning * y;
  var total = p + rep + runningTotal;
  return {
    price: round2(p), immediateRepairs: round2(rep),
    yearlyFuel: round2(fuel), yearlyInsurance: round2(ins),
    yearlyTax: round2(tax), yearlyMaintenance: round2(maint),
    years: round2(y), yearlyRunning: round2(yearlyRunning),
    runningTotal: round2(runningTotal), total: round2(total),
    averagePerYear: round2(total / y),
    label: 'Total cost: your entered price ' + round2(p) +
      ' + immediate repairs ' + round2(rep) + ' + ' + round2(y) +
      ' year(s) x yearly running ' + round2(yearlyRunning) +
      ' (fuel ' + round2(fuel) + ' + insurance ' + round2(ins) +
      ' + tax ' + round2(tax) + ' + maintenance ' + round2(maint) +
      ') = ' + round2(total) + ' total, ' +
      round2(total / y) + ' per year average including purchase ' +
      '(your figures only, no market value invented, ' +
      'GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* depreciationEstimate(price, annualPercent, years) -> value
   = price x (1 - percent/100)^years with USER-ENTERED annual
   percent. No market value is claimed. Null junk/absurd. */
function depreciationEstimate(price, annualPercent, years) {
  var p = parseNum(price), pct = parseNum(annualPercent);
  var y = parseNum(years);
  if (p == null || pct == null || y == null) return null;
  if (p < 0 || p > 10000000 || pct < 0 || pct > 100 ||
      y < 0 || y > 50) return null;
  var value = p * Math.pow(1 - pct / 100, y);
  var loss = p - value;
  var retained = p > 0 ? (value / p) * 100 : 0;
  return {
    price: round2(p), annualPercent: round2(pct),
    years: round2(y), estimatedValue: round2(value),
    loss: round2(loss), retainedPercent: round2(retained),
    label: 'Depreciation estimate: your entered price ' +
      round2(p) + ' at your entered ' + round2(pct) +
      '% per year for ' + round2(y) + ' year(s) = ' +
      round2(value) + ' estimated value, ' + round2(loss) +
      ' loss (' + round2(retained) + '% retained; arithmetic ' +
      'on your percent only, not a market valuation, ' +
      'GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* kmPerYear(ageYears, odometerKm) -> odometer / age with
   GENERIC flag bands labelled verify. Bands prove nothing
   about clocking or condition; history decides. */
function kmPerYear(ageYears, odometerKm) {
  var age = parseNum(ageYears), odo = parseNum(odometerKm);
  if (age == null || odo == null) return null;
  if (age <= 0 || age > 100 || odo < 0 || odo > 3000000) return null;
  var avg = odo / age;
  var band, verdict;
  if (avg < 5000) {
    band = 'low generic band';
    verdict = 'low average — verify standing time, tyre age, ' +
      'battery/brakes and that history supports the reading';
  } else if (avg <= 15000) {
    band = 'middle generic band';
    verdict = 'middle average — still verify service and ' +
      'inspection history against the odometer';
  } else if (avg <= 25000) {
    band = 'high generic band';
    verdict = 'high average — verify maintenance depth and ' +
      'wear items; price due work from written quotes';
  } else {
    band = 'very high generic band';
    verdict = 'very high average — verify history carefully ' +
      'and inspect wear items; condition, not km alone, decides';
  }
  return {
    ageYears: round2(age), odometerKm: round1(odo),
    kmPerYear: round1(avg), band: band, verdict: verdict,
    label: 'Km per year: your entered odometer ' + round1(odo) +
      ' km over ' + round2(age) + ' year(s) = ' + round1(avg) +
      ' km/year (' + band + ': ' + verdict + '; generic flag ' +
      'band only, verify official history, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* comparePricePerRemainingKm(priceA, remainingKmA, priceB,
   remainingKmB) -> price / USER-ESTIMATED remaining km for
   two cars. Remaining km is a guess the user owns; repair
   risk is not in this number. Null junk/absurd. */
function comparePricePerRemainingKm(priceA, remainingKmA,
    priceB, remainingKmB) {
  var pa = parseNum(priceA), ka = parseNum(remainingKmA);
  var pb = parseNum(priceB), kb = parseNum(remainingKmB);
  if (pa == null || ka == null || pb == null || kb == null) return null;
  if (pa < 0 || pa > 10000000 || pb < 0 || pb > 10000000 ||
      ka <= 0 || ka > 3000000 || kb <= 0 || kb > 3000000) return null;
  var perA = pa / ka, perB = pb / kb;
  var cheaper = perA < perB ? 'A' : (perB < perA ? 'B' : 'equal');
  var verdict = cheaper === 'equal'
    ? 'equal price per entered remaining km on these figures'
    : 'car ' + cheaper + ' is lower per entered remaining km ' +
      'on these figures';
  return {
    priceA: round2(pa), remainingKmA: round1(ka),
    priceB: round2(pb), remainingKmB: round1(kb),
    perKmA: round4(perA), perKmB: round4(perB),
    differencePerKm: round4(Math.abs(perA - perB)),
    cheaper: cheaper, verdict: verdict,
    label: 'Price per remaining km: car A ' + round2(pa) +
      ' / your entered ' + round1(ka) + ' km = ' + round4(perA) +
      ' per km; car B ' + round2(pb) + ' / your entered ' +
      round1(kb) + ' km = ' + round4(perB) + ' per km (' +
      verdict + '; remaining km is your estimate and repair ' +
      'risk is not included, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* repairReserve(price, reservePercent) -> reserve amount and
   price+reserve budget with USER-ENTERED percent. No repair
   cost is predicted. Null junk/absurd. */
function repairReserve(price, reservePercent) {
  var p = parseNum(price), pct = parseNum(reservePercent);
  if (p == null || pct == null) return null;
  if (p < 0 || p > 10000000 || pct < 0 || pct > 100) return null;
  var reserve = p * pct / 100;
  return {
    price: round2(p), reservePercent: round2(pct),
    reserve: round2(reserve), totalBudget: round2(p + reserve),
    label: 'Repair reserve: your entered ' + round2(pct) +
      '% of price ' + round2(p) + ' = ' + round2(reserve) +
      ' reserve, ' + round2(p + reserve) + ' price-plus-reserve ' +
      'budget (keep the reserve unspent after buying; no ' +
      'repair cost predicted, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* offerBudget(totalBudget, immediateRepairs, transferFees) ->
   maximum price = USER budget - USER repairs - USER fees.
   Negative means the entered costs already exceed budget. */
function offerBudget(totalBudget, immediateRepairs, transferFees) {
  var budget = parseNum(totalBudget), rep = parseNum(immediateRepairs);
  var fees = parseNum(transferFees);
  if (budget == null || rep == null || fees == null) return null;
  if (budget < 0 || budget > 10000000 || rep < 0 || rep > 1000000 ||
      fees < 0 || fees > 1000000) return null;
  var maxPrice = budget - rep - fees;
  var over = maxPrice < 0;
  var verdict = over
    ? 'entered repairs/fees already exceed your budget — ' +
      'raise budget, cut scope or walk away'
    : 'maximum price on your entered figures before reserve';
  return {
    totalBudget: round2(budget), immediateRepairs: round2(rep),
    transferFees: round2(fees), maxPrice: round2(maxPrice),
    over: over, verdict: verdict,
    label: 'Offer budget: your entered total budget ' +
      round2(budget) + ' - immediate repairs ' + round2(rep) +
      ' - transfer/fees ' + round2(fees) + ' = ' +
      round2(maxPrice) + ' maximum price (' + verdict +
      '; fees from official sources, keep a repair reserve ' +
      'separate, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* ---------------- checklist score (honest, no guarantee) ---------------- */

var CHECK_BY_ID = {};
CHECKS.forEach(function (c) { CHECK_BY_ID[c.id] = c; });

function cleanChecks(raw) {
  var out = {};
  if (Array.isArray(raw)) {
    raw.slice(0, 100).forEach(function (id) {
      var k = cleanText(id, 60);
      if (CHECK_BY_ID[k]) out[k] = 'ok';
    });
  } else if (raw && typeof raw === 'object') {
    Object.keys(raw).slice(0, 100).forEach(function (id) {
      if (!CHECK_BY_ID[id]) return;
      var v = raw[id];
      if (v === true || v === 'ok') out[id] = 'ok';
      else if (v === 'issue') out[id] = 'issue';
      else if (v === 'na') out[id] = 'na';
    });
  }
  return out;
}

/* checklistScore(stateOrChecks) -> counts + honest verdict.
   Critical issues (documents/VIN, seller identity, official
   status, brakes, steering, legal road test) stop the deal
   until cleared; no score is a guarantee and independent
   inspection is always recommended. */
function checklistScore(input) {
  var rawChecks = input;
  if (input && typeof input === 'object' && !Array.isArray(input) &&
      input.checks && typeof input.checks === 'object') {
    rawChecks = input.checks;
  }
  var checks = cleanChecks(rawChecks);
  var ok = 0, issue = 0, na = 0;
  var criticalIssues = [];
  CHECKS.forEach(function (c) {
    var v = checks[c.id];
    if (v === 'ok') ok++;
    else if (v === 'issue') {
      issue++;
      if (c.critical) criticalIssues.push(c.id);
    } else if (v === 'na') na++;
  });
  var total = CHECKS.length;
  var answered = ok + issue + na;
  var unanswered = total - answered;
  var applicable = ok + issue;
  var percentOk = applicable > 0
    ? round1((ok / applicable) * 100) : null;
  var verdict;
  if (criticalIssues.length) {
    verdict = 'stop — critical issue(s) marked: do not buy ' +
      'until documents/VIN, official status and safety items ' +
      'are cleared officially / by independent inspection';
  } else if (applicable === 0) {
    verdict = 'not enough answered — no verdict; finish the ' +
      'checklist and get an independent inspection';
  } else if (issue >= 4) {
    verdict = 'many issues marked — walk away, or reprice ' +
      'only after independent inspection and written quotes';
  } else if (issue >= 1) {
    verdict = 'issues marked — independent inspection and ' +
      'written repair quotes before deciding; feed costs ' +
      'into total-cost thinking';
  } else if (unanswered > 0) {
    verdict = 'no issues marked yet but checklist incomplete ' +
      '— finish every item; this is not a guarantee';
  } else {
    verdict = 'no issues marked — still not a guarantee; ' +
      'independent pre-purchase inspection recommended ' +
      'before paying';
  }
  return {
    total: total, ok: ok, issue: issue, na: na,
    answered: answered, unanswered: unanswered,
    applicable: applicable, percentOk: percentOk,
    criticalIssues: criticalIssues, verdict: verdict,
    label: 'Checklist score: ' + ok + ' OK, ' + issue +
      ' issue, ' + na + ' n/a, ' + unanswered + ' unanswered ' +
      'of ' + total + (percentOk == null ? '' :
      ' (' + percentOk + '% OK of applicable)') + ' — ' +
      verdict + ' (score is not a guarantee, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* ---------------- state (local only) ---------------- */

function emptyState() {
  return {
    version: 1,
    price: null, immediateRepairs: null,
    yearlyFuel: null, yearlyInsurance: null,
    yearlyTax: null, yearlyMaintenance: null,
    yearsOwned: null, depreciationPercent: null,
    ageYears: null, odometerKm: null,
    priceA: null, remainingKmA: null,
    priceB: null, remainingKmB: null,
    reservePercent: null, totalBudget: null,
    transferFees: null,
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
  out.price = cleanRange(raw.price, 0, 10000000);
  out.immediateRepairs = cleanRange(raw.immediateRepairs, 0, 1000000);
  out.yearlyFuel = cleanRange(raw.yearlyFuel, 0, 1000000);
  out.yearlyInsurance = cleanRange(raw.yearlyInsurance, 0, 1000000);
  out.yearlyTax = cleanRange(raw.yearlyTax, 0, 1000000);
  out.yearlyMaintenance = cleanRange(raw.yearlyMaintenance, 0, 1000000);
  out.yearsOwned = cleanRange(raw.yearsOwned, 0, 50);
  out.depreciationPercent = cleanRange(raw.depreciationPercent, 0, 100);
  out.ageYears = cleanRange(raw.ageYears, 0, 100);
  out.odometerKm = cleanRange(raw.odometerKm, 0, 3000000);
  out.priceA = cleanRange(raw.priceA, 0, 10000000);
  out.remainingKmA = cleanRange(raw.remainingKmA, 0, 3000000);
  out.priceB = cleanRange(raw.priceB, 0, 10000000);
  out.remainingKmB = cleanRange(raw.remainingKmB, 0, 3000000);
  out.reservePercent = cleanRange(raw.reservePercent, 0, 100);
  out.totalBudget = cleanRange(raw.totalBudget, 0, 10000000);
  out.transferFees = cleanRange(raw.transferFees, 0, 1000000);
  out.notes = cleanText(raw.notes, 500);
  out.checks = cleanChecks(raw.checks);
  return out;
}

function summaryText(raw) {
  var s = sanitizeState(raw);
  var tco = totalCostOfOwnership(s.price, s.immediateRepairs,
    s.yearlyFuel, s.yearlyInsurance, s.yearlyTax,
    s.yearlyMaintenance, s.yearsOwned);
  var dep = depreciationEstimate(s.price, s.depreciationPercent,
    s.yearsOwned);
  var kmy = kmPerYear(s.ageYears, s.odometerKm);
  var cmp = comparePricePerRemainingKm(s.priceA, s.remainingKmA,
    s.priceB, s.remainingKmB);
  var reserve = repairReserve(s.price, s.reservePercent);
  var offer = offerBudget(s.totalBudget, s.immediateRepairs,
    s.transferFees);
  var score = checklistScore(s);
  var lines = [];
  lines.push('MecanoData — Used-car buying & pre-purchase ' +
    'check (GENERIC—VERIFY — NOT OEM)');
  lines.push('Never buy without documents matching the VIN. ' +
    'Finance/lien, stolen/write-off, mileage, import and ' +
    'transfer status only via official channels — check ' +
    'official sources. Road-test only legally and insured. ' +
    'Checklist score is not a guarantee; independent ' +
    'pre-purchase inspection recommended before paying.');
  lines.push('');
  lines.push('Checklist: ' + score.label);
  lines.push('Total cost of ownership: ' + (tco == null
    ? '— enter price, immediate repairs, yearly fuel/' +
      'insurance/tax/maintenance and years'
    : tco.label));
  if (dep != null) lines.push('Depreciation: ' + dep.label);
  lines.push('Km per year: ' + (kmy == null
    ? '— enter age years and odometer km' : kmy.label));
  if (cmp != null) {
    lines.push('Two-car comparison: ' + cmp.label);
  }
  if (reserve != null) lines.push('Repair reserve: ' + reserve.label);
  if (offer != null) lines.push('Offer budget: ' + offer.label);
  var marked = CHECKS.filter(function (c) { return s.checks[c.id]; });
  lines.push('Checks marked (' + marked.length + '/' +
    CHECKS.length + '):');
  if (!marked.length) lines.push('- none');
  marked.forEach(function (c) {
    lines.push('- [' + s.checks[c.id] + '] ' + c.en);
  });
  if (s.notes) lines.push('Notes: ' + s.notes);
  lines.push('');
  SAFETY.forEach(function (x) { lines.push('⚠️ ' + x.en); });
  return lines.join('\n');
}

/* ---------------- search (pure) ---------------- */

function allItems() {
  var out = [];
  function push(kind, it, text) {
    out.push({ id: it.id, kind: kind, en: it.en, ar: it.ar,
      darija: it.darija, text: text || it.en });
  }
  DOCS.forEach(function (it) { push('documents', it, it.en + ' ' + it.note); });
  INSPECT.forEach(function (it) { push('inspect', it, it.en + ' ' + it.note); });
  ROAD.forEach(function (it) { push('road', it, it.en + ' ' + it.note); });
  SELLER.forEach(function (it) { push('seller', it, it.en + ' ' + it.note); });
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
    return (it.en + ' ' + it.ar + ' ' + it.darija + ' ' + it.text)
      .toLowerCase().indexOf(q) !== -1;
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
    var raw = lsRaw(BUY_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(BUY_KEY, JSON.stringify(sanitizeState(state)));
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
  return '<div class="card" data-buy28-item="' + esc(it.id) + '">' +
    '<p><strong>' + esc(it.en) + '</strong></p>' + darijaHtml(it.ar) +
    bodyHtml + '</div>';
}

function noteCards(list) {
  return list.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');
}

/* renderBuy28(rootEl) — parent integrates tab buy28 with root
   element id buy28Root; defensive, local only. */
function renderBuy28(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var faultHtml = FAULTS.map(function (it) {
    return cardHtml(it,
      '<p class="muted"><strong>Likely cause:</strong> ' + esc(it.cause) +
      '</p><p class="muted"><strong>Next check:</strong> ' + esc(it.next) +
      '</p>');
  }).join('');

  function statusBtn(it, value, label) {
    var on = state.checks[it.id] === value;
    return '<button type="button" data-buy28-check="' + esc(it.id) +
      '" data-buy28-status="' + value + '" aria-pressed="' +
      (on ? 'true' : 'false') + '">' + (on ? '● ' : '') +
      label + '</button>';
  }

  var checkHtml = CHECKS.map(function (it) {
    return '<div class="card" data-buy28-item="' + esc(it.id) + '">' +
      '<p><strong>' + esc(it.en) + '</strong>' +
      (it.critical ? ' <span class="badge warnb">CRITICAL</span>' : '') +
      '</p>' + darijaHtml(it.ar) +
      '<div class="btnrow">' + statusBtn(it, 'ok', 'OK') +
      statusBtn(it, 'issue', 'Issue') +
      statusBtn(it, 'na', 'N/A') + '</div></div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (it) {
    return '<div class="card" data-buy28-item="' + esc(it.id) + '">' +
      '<p>⚠️ ' + esc(it.en) + '</p>' + darijaHtml(it.ar) + '</div>';
  }).join('');

  function numInput(field, label, value, ph) {
    return '<label>' + label +
      '<input type="number" inputmode="decimal" step="any" ' +
      'data-buy28-field="' + field + '" value="' +
      esc(value == null ? '' : value) + '" placeholder="' + ph +
      '"></label>';
  }

  el.innerHTML =
    '<div class="card"><h3>🔍 Used-car buying &amp; pre-purchase check (generic)</h3>' +
    '<p><span class="badge warnb">GENERIC—VERIFY — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Generic buying guide only — not OEM ' +
    'data, no market prices, no legal advice. <strong>Never ' +
    'buy without documents matching the VIN; finance/stolen ' +
    'checks only via official channels; road-test only ' +
    'legally and insured; checklist score is not a guarantee ' +
    '— independent inspection recommended.</strong> ' +
    'Calculators use only numbers you enter. Saved on this ' +
    'device only.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-buy28-search placeholder="e.g. VIN, cold start, APK, الدخان">' +
    '</label>' +
    '<p class="muted" data-buy28-msg role="status" ' +
    'aria-live="polite"></p></div>' +

    '<div class="card"><h3>✅ Pre-purchase checklist</h3>' +
    '<p class="muted">Tap OK / Issue / N/A for each item ' +
    '(tap again to clear). Critical issues stop the deal ' +
    'until cleared. Score is honest, never a guarantee.</p>' +
    '<p data-buy28-score></p>' + checkHtml + '</div>' +

    '<div class="card"><h3>🧮 Calculators</h3>' +
    '<p class="muted">Total cost of ownership — your entered ' +
    'price + immediate repairs + years × yearly fuel/' +
    'insurance/tax/maintenance. No market value invented.</p>' +
    '<div class="row">' +
    numInput('price', 'Price (your currency)', state.price, 'price') +
    numInput('immediateRepairs', 'Immediate repairs', state.immediateRepairs,
      'repairs') +
    numInput('yearlyFuel', 'Fuel / year', state.yearlyFuel, 'fuel/year') +
    numInput('yearlyInsurance', 'Insurance / year', state.yearlyInsurance,
      'insurance/year') +
    numInput('yearlyTax', 'Tax / year', state.yearlyTax, 'tax/year') +
    numInput('yearlyMaintenance', 'Maintenance / year',
      state.yearlyMaintenance, 'maintenance/year') +
    numInput('yearsOwned', 'Years you keep it', state.yearsOwned, 'years') +
    '</div><p data-buy28-tco-result></p>' +
    '<p class="muted">Depreciation estimate — your entered ' +
    'annual percent over the same years; not a valuation. ' +
    'Repair reserve — your entered percent of price.</p>' +
    '<div class="row">' +
    numInput('depreciationPercent', 'Depreciation (%/year)',
      state.depreciationPercent, '%/year') +
    numInput('reservePercent', 'Repair reserve (% of price)',
      state.reservePercent, 'reserve %') +
    '</div><p data-buy28-dep-result></p>' +
    '<p class="muted">Km per year — odometer over age, generic ' +
    'flag bands only; verify official history.</p>' +
    '<div class="row">' +
    numInput('ageYears', 'Age (years)', state.ageYears, 'age years') +
    numInput('odometerKm', 'Odometer (km)', state.odometerKm, 'km') +
    '</div><p data-buy28-km-result></p>' +
    '<p class="muted">Two cars: price per your-estimated ' +
    'remaining km. Remaining km is your guess; repair risk ' +
    'is not included.</p>' +
    '<div class="row">' +
    numInput('priceA', 'Car A price', state.priceA, 'A price') +
    numInput('remainingKmA', 'Car A remaining km (your estimate)',
      state.remainingKmA, 'A km') +
    numInput('priceB', 'Car B price', state.priceB, 'B price') +
    numInput('remainingKmB', 'Car B remaining km (your estimate)',
      state.remainingKmB, 'B km') +
    '</div><p data-buy28-compare-result></p>' +
    '<p class="muted">Offer budget — your total budget minus ' +
    'immediate repairs and transfer/fees (official sources). ' +
    'Keep a repair reserve separate.</p>' +
    '<div class="row">' +
    numInput('totalBudget', 'Total budget', state.totalBudget, 'budget') +
    numInput('transferFees', 'Transfer / fees', state.transferFees,
      'fees') +
    '</div><p data-buy28-offer-result></p></div>' +

    '<div class="card"><h3>📄 Documents &amp; identity</h3>' +
    noteCards(DOCS) + '</div>' +
    '<div class="card"><h3>🔎 Static inspection</h3>' +
    noteCards(INSPECT) + '</div>' +
    '<div class="card"><h3>🛣️ Road test</h3>' +
    noteCards(ROAD) + '</div>' +
    '<div class="card"><h3>💬 Seller, red flags &amp; negotiation</h3>' +
    noteCards(SELLER) + '</div>' +
    '<div class="card"><h3>🩺 Fault / red-flag checklist</h3>' +
    faultHtml + '</div>' +
    '<div class="card"><h3>⚠️ Safety</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes<input type="text" maxlength="500" ' +
    'data-buy28-field="notes" value="' + esc(state.notes) +
    '" placeholder="e.g. cold start ok, clutch quote pending"></label>' +
    '<div class="btnrow">' +
    '<button type="button" data-buy28-copy>Copy summary</button>' +
    '<button type="button" data-buy28-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-buy28-preview>' + esc(summaryText(state)) +
    '</pre></details></div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-buy28-msg]'); if (m) m.textContent = t; }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function refreshCheckButtons() {
    Array.prototype.forEach.call(el.querySelectorAll('[data-buy28-check]'),
      function (btn) {
        var id = btn.getAttribute('data-buy28-check');
        var value = btn.getAttribute('data-buy28-status');
        var on = state.checks[id] === value;
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        var label = value === 'ok' ? 'OK'
          : (value === 'issue' ? 'Issue' : 'N/A');
        btn.textContent = (on ? '● ' : '') + label;
      });
  }
  function refreshResults() {
    var scoreEl = q('[data-buy28-score]');
    if (scoreEl) scoreEl.textContent = checklistScore(state).label;
    var tco = totalCostOfOwnership(state.price,
      state.immediateRepairs, state.yearlyFuel,
      state.yearlyInsurance, state.yearlyTax,
      state.yearlyMaintenance, state.yearsOwned);
    var tEl = q('[data-buy28-tco-result]');
    if (tEl) tEl.textContent = 'Total cost: ' + (tco == null
      ? '— enter price, repairs, yearly costs and years (GENERIC—VERIFY).'
      : tco.label);
    var dep = depreciationEstimate(state.price,
      state.depreciationPercent, state.yearsOwned);
    var reserve = repairReserve(state.price, state.reservePercent);
    var dEl = q('[data-buy28-dep-result]');
    if (dEl) dEl.textContent = 'Depreciation: ' + (dep == null
      ? '— enter price, %/year and years (GENERIC—VERIFY).'
      : dep.label) + ' Repair reserve: ' + (reserve == null
      ? '— enter price + reserve %.' : reserve.label);
    var kmy = kmPerYear(state.ageYears, state.odometerKm);
    var kEl = q('[data-buy28-km-result]');
    if (kEl) kEl.textContent = 'Km per year: ' + (kmy == null
      ? '— enter age years + odometer km (GENERIC—VERIFY).'
      : kmy.label);
    var cmp = comparePricePerRemainingKm(state.priceA,
      state.remainingKmA, state.priceB, state.remainingKmB);
    var cEl = q('[data-buy28-compare-result]');
    if (cEl) cEl.textContent = 'Two-car comparison: ' + (cmp == null
      ? '— enter both prices + your remaining-km estimates (GENERIC—VERIFY).'
      : cmp.label);
    var offer = offerBudget(state.totalBudget,
      state.immediateRepairs, state.transferFees);
    var oEl = q('[data-buy28-offer-result]');
    if (oEl) oEl.textContent = 'Offer budget: ' + (offer == null
      ? '— enter total budget, immediate repairs and fees (GENERIC—VERIFY).'
      : offer.label);
    var pre = q('[data-buy28-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  var RANGES = {
    price: [0, 10000000], immediateRepairs: [0, 1000000],
    yearlyFuel: [0, 1000000], yearlyInsurance: [0, 1000000],
    yearlyTax: [0, 1000000], yearlyMaintenance: [0, 1000000],
    yearsOwned: [0, 50], depreciationPercent: [0, 100],
    ageYears: [0, 100], odometerKm: [0, 3000000],
    priceA: [0, 10000000], remainingKmA: [0, 3000000],
    priceB: [0, 10000000], remainingKmB: [0, 3000000],
    reservePercent: [0, 100], totalBudget: [0, 10000000],
    transferFees: [0, 1000000]
  };
  Array.prototype.forEach.call(el.querySelectorAll('[data-buy28-field]'),
    function (input) {
      input.addEventListener('input', function () {
        var field = input.getAttribute('data-buy28-field');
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

  Array.prototype.forEach.call(el.querySelectorAll('[data-buy28-check]'),
    function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-buy28-check');
        var value = btn.getAttribute('data-buy28-status');
        if (!CHECK_BY_ID[id]) return;
        if (value !== 'ok' && value !== 'issue' && value !== 'na') return;
        if (state.checks[id] === value) delete state.checks[id];
        else state.checks[id] = value;
        persist();
        refreshCheckButtons();
        refreshResults();
      });
    });

  var search = q('[data-buy28-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(el.querySelectorAll('[data-buy28-item]'),
      function (node) {
        var on = !!hits[node.getAttribute('data-buy28-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80) ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-buy28-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-buy28-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderBuy28(el);
  });
}

var api = {
  renderBuy28: renderBuy28,
  DOCS: DOCS,
  INSPECT: INSPECT,
  ROAD: ROAD,
  SELLER: SELLER,
  FAULTS: FAULTS,
  CHECKS: CHECKS,
  SAFETY: SAFETY,
  BUY_KEY: BUY_KEY,
  TAB_ID: TAB_ID,
  ROOT_ID: ROOT_ID,
  GENERIC: GENERIC,
  TAB_TITLE: TAB_TITLE,
  totalCostOfOwnership: totalCostOfOwnership,
  depreciationEstimate: depreciationEstimate,
  kmPerYear: kmPerYear,
  comparePricePerRemainingKm: comparePricePerRemainingKm,
  repairReserve: repairReserve,
  offerBudget: offerBudget,
  checklistScore: checklistScore,
  sanitizeState: sanitizeState,
  searchItems: searchItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoBuy28 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
