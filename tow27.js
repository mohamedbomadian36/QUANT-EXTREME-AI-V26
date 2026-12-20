'use strict';
/* MecanoData tow27 (v27) — LOCAL ONLY, no network, nothing sent.
   🚚 Towing, trailer & load (generic) guide (GENERIC — NOT OEM).
   Towbar types (fixed/detachable/swan neck/flange), nose weight,
   trailer categories O1/O2 generic EU concept, braked vs
   unbraked, trailer plug 7-pin/13-pin generic pin functions
   (verify), trailer lighting check, breakaway cable,
   coupling/uncoupling safety sequence, load distribution 60/40,
   payload/GVW/GTW concepts, roof load, roof box/bike carrier,
   towing mirrors, tyre pressure when towing concept, speed
   limits concept NL/EU generic verify, licence categories B/BE
   concept verify official, caravan stabiliser, reversing,
   jacking trailer, wheel chocks, trailer tyre age/load,
   bearing/hub check, damper, winter storage, 12-fault checklist.
   Every limit is GENERIC—VERIFY from the official manual,
   trailer plate/documents and the law where you drive; this
   guide invents no OEM towing limit, nose-weight limit, roof
   limit, tyre pressure, speed limit or licence entitlement.
   Calculators only do arithmetic/physics on numbers the user
   enters (including user-entered limits), with generic teaching
   bands labelled verify — never an OEM specification.
   Parent integration: tab id tow27, root element id tow27Root,
   window.MecanoTow27.renderTow27(rootEl).
   State lives in localStorage key mecano_tow27_v1 (this device
   only). Pure helpers first (tested in Node by test-tow27.mjs);
   DOM rendering is defensive (guarded localStorage, esc() on
   all user text). Items carry EN title + Darija gloss (ar field,
   darija alias for the house pattern). */
(function () {

var TOW_KEY = 'mecano_tow27_v1';
var TAB_ID = 'tow27';
var ROOT_ID = 'tow27Root';
var GENERIC = 'GENERIC — NOT OEM';
var TAB_TITLE = '🚚 Towing, trailer & load (generic)';

function part(id, en, ar, note) {
  return { id: id, en: en, ar: ar, darija: ar, note: note };
}

/* ---------------- towbar & hardware ---------------- */

var HARDWARE = [
  part('towbar-fixed', 'Fixed towbar concept',
    'قضيب الجر الثابت',
    'GENERIC—VERIFY: a fixed towbar generically stays on the ' +
    'car permanently, with the ball always ready and nothing ' +
    'to store or lose; the trade-offs are a ball that can ' +
    'bruise shins, may partly obscure a plate or parking ' +
    'sensors on some cars, and is always exposed to knocks ' +
    'and corrosion. Approved towbar type, towing limit, nose-' +
    'weight limit and any sensor/plate rules are manual and ' +
    'type-approval data for the exact car — verify in the ' +
    'official manual before fitting or towing, and have ' +
    'mounting bolts and structure inspected if it is loose, ' +
    'bent or rusty.'),
  part('towbar-detachable', 'Detachable towbar concept (locking neck)',
    'قضيب الجر القابل للفك',
    'GENERIC—VERIFY: a detachable towbar generically has a ' +
    'removable neck that locks into a receiver under the ' +
    'bumper, so the ball is only fitted when towing. The ' +
    'lock must engage fully with its indicator/key state as ' +
    'the maker describes, the receiver kept clean and capped, ' +
    'and the neck stored where it cannot become a projectile. ' +
    'A neck that will not lock, rattles, or has a lost key is ' +
    'a do-not-tow fault. Fitting, locking proof, limits and ' +
    'maintenance are manual/maker data for the exact car and ' +
    'towbar — verify before every tow.'),
  part('towbar-swan-neck', 'Swan neck towbar concept',
    'قضيب الجر بعنق البجعة',
    'GENERIC—VERIFY: a swan neck generically curves up from ' +
    'under the bumper to a fixed ball with no separate ' +
    'mounting plate, giving a clean look and good clearance ' +
    'on many cars. Because the ball is integral, some ' +
    'accessories that need a flange plate may not fit, and ' +
    'ball height is set by the design, not adjusted with ' +
    'spacers unless the maker approves. Approved use, ' +
    'accessory fit, towing/nose-weight limits and ball-height ' +
    'checks are manual/maker data for the exact car — verify ' +
    'in the official manual and towbar instructions.'),
  part('towbar-flange', 'Flange towbar concept (bolt-on ball plate)',
    'قضيب الجر بلوحة تثبيت',
    'GENERIC—VERIFY: a flange towbar generically ends in a ' +
    'vertical plate to which a separate ball unit bolts, so ' +
    'different ball couplings or approved accessories can be ' +
    'fitted and a worn ball replaced. Bolt grade, tightening ' +
    'and any height-adjustment plates are maker data — never ' +
    'guess bolt torque or stack unapproved spacers, because ' +
    'the joint carries the whole trailer. Limits and approved ' +
    'accessories are manual/maker data for the exact car — ' +
    'verify in the official manual, and inspect bolts, plate ' +
    'and ball for looseness, cracks and corrosion.'),
  part('towball-coupling-head', 'Towball and coupling head match concept',
    'مطابقة كرة الجر ورأس الاقتران',
    'GENERIC—VERIFY: the trailer coupling head must match ' +
    'the towball size and type stamped/marked on both parts; ' +
    'a worn, oval, rusty, painted or wrong-size ball, or a ' +
    'coupling with worn jaws, can let the trailer detach. ' +
    'Generically the coupling should drop on, latch with its ' +
    'indicator showing locked, and resist a firm lift test. ' +
    'Ball size, wear limits, lubrication or dry-ball rules ' +
    '(stabiliser couplings often differ) are manual/maker ' +
    'data — verify the markings and official manual, and ' +
    'replace worn parts instead of forcing a latch.'),
  part('nose-weight-concept', 'Nose weight concept (downward load on the ball)',
    'وزن الأنف على كرة الجر',
    'GENERIC—VERIFY: nose weight is the downward force the ' +
    'coupled trailer puts on the towball, set by how load is ' +
    'distributed ahead of the trailer axle. Too little ' +
    'generically makes the outfit prone to snaking; too much ' +
    'overloads the towbar, rear axle and steering feel. The ' +
    'allowed maximum is the lowest of car, towbar and trailer ' +
    'limits, and nose weight also counts inside the car ' +
    'payload. Measure it with a proper gauge at coupling ' +
    'height; limits and method are manual/plate data — ' +
    'verify, and use the calculator only as generic arithmetic.'),
  part('breakaway-cable', 'Breakaway cable concept (braked trailers)',
    'كابل الأمان عند انفصال المقطورة',
    'GENERIC—VERIFY: on a braked trailer the breakaway cable ' +
    'generically links the trailer handbrake lever to a fixed ' +
    'point on the car (not loosely over the ball unless the ' +
    'maker says so), so if the trailer detaches the cable ' +
    'pulls the trailer brakes on, then parts. It must be ' +
    'routed without snagging, with enough slack for turns but ' +
    'not dragging, and replaced if frayed, kinked or corroded. ' +
    'Attachment point and routing are manual/maker data for ' +
    'the exact outfit — verify before towing; never tow a ' +
    'braked trailer without it correctly attached.'),
  part('caravan-stabiliser', 'Caravan stabiliser coupling concept',
    'مثبت القافلة ضد التمايل',
    'GENERIC—VERIFY: a friction stabiliser coupling ' +
    'generically clamps pads onto the towball to damp small ' +
    'yaw movements and reduce snaking tendency; it does not ' +
    'fix bad loading, excess speed or wrong nose weight. ' +
    'Pads wear, balls for stabilisers are generically kept ' +
    'clean and dry (no grease) and paint/coating removed as ' +
    'the maker directs. Pad wear limits, ball preparation ' +
    'and lever operation are maker/manual data — verify in ' +
    'the official instructions, and treat creaking, weak ' +
    'clamping or visible pad wear as a service item.'),
  part('towing-mirrors', 'Towing mirrors concept (see past the trailer)',
    'مرايا الجر لرؤية ما وراء المقطورة',
    'GENERIC—VERIFY: towing mirrors generically extend the ' +
    'view past a wide caravan/trailer so you can see down ' +
    'both sides and behind for lane changes and reversing; ' +
    'the legal requirement and field of view depend on ' +
    'trailer width versus car mirrors where you drive. Fit ' +
    'them firmly so they do not vibrate or fold at speed, ' +
    'adjust before moving, and remove or fold them when not ' +
    'towing if they exceed allowed width. Requirement and ' +
    'fitting are law/manual data — verify officially, and ' +
    'never tow wide and blind hoping the standard mirrors do.'),
  part('trailer-damper', 'Trailer damper concept (overrun damper)',
    'ممتص صدمات المقطورة',
    'GENERIC—VERIFY: the overrun damper generically sits in ' +
    'the drawbar and resists the coupling sliding in/out, so ' +
    'trailer braking comes on progressively instead of ' +
    'slamming, and the outfit does not shunt at every stop. ' +
    'A worn damper shows generically as clunking on pull-away ' +
    'and braking, or the coupling staying compressed. Testing ' +
    'force, travel and replacement are maker/manual data for ' +
    'the exact trailer — verify, and have drawbar, damper and ' +
    'brake linkage serviced together rather than adjusting ' +
    'brakes to hide a dead damper.')
];

/* ---------------- trailer types, brakes, electrics, upkeep ---------------- */

var TRAILER = [
  part('trailer-categories-o1-o2', 'Trailer categories O1 / O2 generic EU concept',
    'أصناف المقطورات O1 وO2',
    'GENERIC—VERIFY: in generic EU category language, O1 is ' +
    'the light trailer class (maximum mass up to the O1 ' +
    'threshold in the official rules) and O2 the heavier ' +
    'class above it, each with its own brake, lighting, ' +
    'registration and inspection expectations. The category ' +
    'on the trailer plate/documents, not its size or looks, ' +
    'decides what rules apply. Thresholds, registration and ' +
    'inspection duties differ by country — verify the plate ' +
    'and official rules where the trailer is registered and ' +
    'driven, and never reclassify a trailer by guesswork.'),
  part('braked-vs-unbraked', 'Braked vs unbraked trailer concept',
    'مقطورة بفرامل ولا بلا فرامل',
    'GENERIC—VERIFY: an unbraked trailer relies entirely on ' +
    'the car brakes and is generically limited to a much ' +
    'lower towing mass than a braked trailer, whose own ' +
    'brakes share the stopping work. The car manual gives ' +
    'separate braked and unbraked limits, and the lower one ' +
    'applies to an unbraked trailer even if it looks small. ' +
    'Which limit, and whether a trailer must be braked, is ' +
    'manual/plate/law data — verify all three, and never ' +
    'assume a braked limit covers an unbraked or brake-faulty ' +
    'trailer.'),
  part('overrun-brake-concept', 'Overrun brake concept (trailer pushes, brakes apply)',
    'فرامل المقطورة بالدفع الأمامي',
    'GENERIC—VERIFY: most car trailers generically use ' +
    'overrun brakes: when the car slows, the trailer pushes ' +
    'on the coupling, the drawbar slides in against its ' +
    'damper, and linkage/cables apply the trailer wheel ' +
    'brakes; reversing mechanisms generically release or ' +
    'limit this so you can back up. Handbrake, breakaway ' +
    'cable and auto-reverse behaviour are maker data. ' +
    'Adjustment, cable condition and drum/disc service are ' +
    'manual/workshop data for the exact trailer — verify, ' +
    'and treat dragging, one-sided or weak trailer braking ' +
    'as a do-not-tow service fault.'),
  part('plug-7pin-functions', 'Trailer plug 7-pin generic pin functions (verify)',
    'وظائف دبابيس قابس المقطورة 7',
    'GENERIC—VERIFY: a 7-pin trailer plug generically ' +
    'carries: left indicator, a fog or auxiliary function ' +
    '(varies), earth, right indicator, right tail/plate, ' +
    'brake lights, and left tail/plate — but pin assignment ' +
    'variants exist and previous owners rewire things, so ' +
    'this list is a starting map only. Prove every function ' +
    'with a tester or the actual lamps before towing, and ' +
    'check earth quality first when lamps behave strangely. ' +
    'Exact pinout is manual/wiring-diagram data for the exact ' +
    'car and trailer — verify, never trust wire colours alone. ' +
    'Adapters to a 13-pin socket generically lose the extra ' +
    '13-pin functions.'),
  part('plug-13pin-functions', 'Trailer plug 13-pin generic pin functions (verify)',
    'وظائف دبابيس قابس المقطورة 13',
    'GENERIC—VERIFY: a 13-pin plug generically carries the ' +
    'road lights (indicators, tail, brake, fog, reverse) ' +
    'plus separate earths and caravan feeds such as permanent ' +
    'and ignition-switched supplies for fridge/charging, ' +
    'which is why caravans favour it. Adapters between 7-pin ' +
    'and 13-pin generically lose the extra functions, so a ' +
    'fridge or reverse lamp may simply not be fed. Exact ' +
    'pinout, fuse ratings and which feeds are live are ' +
    'manual/wiring-diagram data — verify with a tester, and ' +
    'never bridge pins to make a dead function light up.'),
  part('trailer-lighting-check', 'Trailer lighting check before towing',
    'فحص أضواء المقطورة قبل الجر',
    'GENERIC—VERIFY: before towing, prove every trailer ' +
    'lamp with the plug fully seated: both indicators, tail ' +
    'lights, brake lights, number-plate light, fog and ' +
    'reverse where fitted, plus reflectors present and clean. ' +
    'Generically, dim or cross-lighting lamps point first to ' +
    'a poor earth or corroded plug pins. Lighting requirements ' +
    'are law/manual data where you drive — verify officially. ' +
    'Carry spare bulbs where the law/manual expects them, ' +
    'and never tow with dead brake or indicator lamps hoping ' +
    'the car lamps behind the trailer are enough.'),
  part('trailer-tyre-age-load', 'Trailer tyre age, load rating and condition',
    'عمر وحمولة وحالة عجلات المقطورة',
    'GENERIC—VERIFY: trailer tyres generically age out ' +
    'before they wear out, because trailers stand loaded in ' +
    'sun and weather; check sidewall date marking, cracking, ' +
    'bulges, flat spots and tread, and prove the load index ' +
    'covers the trailer axle load at the pressure used. A ' +
    'car tyre of the right size is not automatically right ' +
    'for trailer load or pressure. Size, load rating, ' +
    'pressure and age guidance are plate/manual/maker data — ' +
    'verify, include the spare, and replace aged or cracked ' +
    'tyres even with deep tread.'),
  part('bearing-hub-check', 'Trailer bearing and hub check concept',
    'فحص رولمانات ومحاور المقطورة',
    'GENERIC—VERIFY: trailer wheel bearings generically ' +
    'suffer from standing, water immersion at slipways and ' +
    'missed greasing; warning signs are rumble or roughness ' +
    'spinning a jacked wheel, play at the rim, grease flung ' +
    'from seals, and a hub running hot after a short tow ' +
    'compared with the other side. Sealed versus adjustable ' +
    'bearings, grease type and adjustment are maker/manual ' +
    'data for the exact axle — verify. A hot, noisy or loose ' +
    'hub is a stop-and-service fault, not a drive-slower item, ' +
    'because a seized bearing can lose the wheel.'),
  part('jacking-trailer', 'Jacking a trailer safely concept',
    'رفع المقطورة بالرافعة بأمان',
    'GENERIC—VERIFY: jack a trailer generically only on ' +
    'firm level ground, coupled to the car or with the ' +
    'drawbar supported, wheels chocked, handbrake state as ' +
    'the maker directs, and the jack under an approved point ' +
    '(usually axle or chassis member, never floor, steadies ' +
    'or bodywork), then support on stands before any work ' +
    'underneath. Corner steadies are for levelling a parked ' +
    'caravan, not for lifting it. Jacking points and jack ' +
    'capacity are manual/maker data — verify, and never put ' +
    'any part of your body under a trailer held only by a jack.'),
  part('wheel-chocks', 'Wheel chocks concept (parked and uncoupled)',
    'أوتاد تثبيت العجلات',
    'GENERIC—VERIFY: chocks generically stop a parked or ' +
    'uncoupled trailer rolling when the handbrake is weak, ' +
    'released for coupling, or the ground slopes; chock the ' +
    'downhill side, both sides on a slope, and before ' +
    'uncoupling so the trailer cannot roll into you or away. ' +
    'On soft ground chocks can sink, so recheck after ' +
    'settling. When chocks are legally required and their ' +
    'size are law/manual data — verify officially, carry a ' +
    'pair where the manual expects them, and remove them only ' +
    'once coupled and ready to move.'),
  part('jockey-wheel', 'Jockey wheel concept (raise, clamp, stow)',
    'عجلة الدعم الأمامية للمقطورة',
    'GENERIC—VERIFY: the jockey wheel generically supports ' +
    'and manoeuvres the drawbar when uncoupled and sets ' +
    'coupling height when hitching. Before towing it must be ' +
    'fully raised, clamped tight and, where the design ' +
    'allows, turned/stowed so it cannot drop, drag or foul ' +
    'the breakaway cable; a dragging jockey wheel can ' +
    'collapse or steer the trailer. Clamp method, load ' +
    'rating and stow position are maker/manual data — verify, ' +
    'grease/service the screw as directed, and replace a bent ' +
    'or slipping clamp instead of overtightening it.'),
  part('winter-storage', 'Trailer/caravan winter storage concept',
    'تخزين المقطورة في الشتاء',
    'GENERIC—VERIFY: storage generically means clean and ' +
    'dry inside and out, water systems drained as the maker ' +
    'directs, handbrake off with wheels chocked where the ' +
    'maker advises (to stop brakes seizing on), tyres ' +
    'protected from sun and standing flat spots, battery ' +
    'maintained or removed, vents and seals checked, and ' +
    'security fitted. Damp, mice and seized brakes are the ' +
    'usual spring surprises. Drain-down, tyre and battery ' +
    'procedure are manual/maker data — verify, and service ' +
    'brakes, bearings and tyres before the first tow, not ' +
    'after the first failure.')
];

/* ---------------- masses & load ---------------- */

var LOAD = [
  part('payload-concept', 'Payload concept (what you may actually carry)',
    'الحمولة المسموحة الفعلية',
    'GENERIC—VERIFY: payload is generically the gap between ' +
    'a vehicle or trailer maximum mass and its actual empty/' +
    'kerb mass, and everything added counts: people, fuel ' +
    'differences, accessories, cargo, water, gas bottles and, ' +
    'for the car, trailer nose weight counts too. Quoted ' +
    'payload often ' +
    'assumes a standard driver/fuel allowance that may not ' +
    'match your outfit. Kerb definition and maximum mass are ' +
    'manual/plate/document data — verify, weigh the real ' +
    'outfit where possible, and use the calculator only with ' +
    'your entered figures.'),
  part('gvw-concept', 'GVW / maximum authorised mass concept (car)',
    'الوزن الإجمالي الأقصى للسيارة',
    'GENERIC—VERIFY: GVW (gross vehicle weight, also called ' +
    'maximum authorised mass) is generically the heaviest the ' +
    'car itself may be, all-in: car, people, cargo, roof load ' +
    'and trailer nose weight together. Exceeding it overloads ' +
    'axles, tyres and brakes and can void insurance and ' +
    'break the law where you drive. The figure lives on the ' +
    'car plate/documents and in the manual, with separate ' +
    'front/rear axle maxima — verify officially, and never ' +
    'borrow a GVW from a similar model or an advert.'),
  part('gtw-concept', 'GTW / gross train weight concept (car + trailer)',
    'وزن القطار الإجمالي: سيارة ومقطورة',
    'GENERIC—VERIFY: GTW (gross train weight) is generically ' +
    'the heaviest allowed combination of loaded car plus ' +
    'loaded trailer, and it can bite before either vehicle ' +
    'reaches its own maximum: a fully loaded car may legally ' +
    'tow less than its headline towing limit. The real ' +
    'allowance is the lowest result from towing limit, GTW, ' +
    'axle limits, nose-weight limit and licence. GTW is ' +
    'plate/manual/document data for the exact car — verify, ' +
    'enter your figure in the calculator, and never treat ' +
    'the headline towing limit as the whole story.'),
  part('trailer-max-mass-plate', 'Trailer maximum mass / MTPLM plate concept',
    'الوزن الأقصى للمقطورة على اللوحة',
    'GENERIC—VERIFY: the trailer plate generically states ' +
    'its maximum mass (caravans often call it MTPLM), axle ' +
    'limit(s) and coupling limit; the empty mass plus ' +
    'everything loaded — water, gas, battery, awning, food, ' +
    'bikes — must stay inside it. Makers sometimes offer ' +
    'plate upgrades only through official paperwork, never ' +
    'by relabelling. Plate figures and any upgrade route are ' +
    'maker/document data — verify the plate on the actual ' +
    'trailer, and weigh loaded if you are anywhere near it.'),
  part('load-distribution-60-40', 'Load distribution 60/40 concept (heavy low, ahead of axle)',
    'توزيع الحمولة 60/40',
    'GENERIC—VERIFY: the generic teaching rule is about ' +
    '60 percent of trailer load ahead of the axle and 40 ' +
    'percent behind, heavy items low, central and over or ' +
    'just ahead of the axle, light bulky items at the ends. ' +
    'Heavy load at the very rear generically invites snaking, ' +
    'and heavy load high up raises roll. The 60/40 split is ' +
    'a generic guide only: nose-weight limit, axle limit and ' +
    'maker loading instructions decide — verify in the ' +
    'manual, measure nose weight after loading, and move ' +
    'load, not speed, to fix a light nose.'),
  part('securing-load-straps', 'Securing load: straps, nets and load shift',
    'تثبيت الحمولة بالأحزمة والشباك',
    'GENERIC—VERIFY: load must generically be secured so it ' +
    'cannot shift, slide rearward under acceleration, surge ' +
    'forward under braking, or leave the trailer: use rated ' +
    'straps to real anchor points, protect sharp edges, ' +
    'cover loose material, and recheck tension after the ' +
    'first kilometres. A shifting load can change nose ' +
    'weight and start snaking mid-journey. Anchor points, ' +
    'strap ratings and load-cover law are manual/law data — ' +
    'verify officially, and never rely on weight or friction ' +
    'alone to keep a load in place.'),
  part('roof-load-concept', 'Roof load concept (dynamic limit while driving)',
    'حمولة السقف أثناء القيادة',
    'GENERIC—VERIFY: the roof load limit generically covers ' +
    'everything on the roof while driving — bars, box or ' +
    'carrier plus contents — and is usually far lower than ' +
    'people expect; it also counts inside car payload and ' +
    'raises the centre of gravity, affecting roll and cross-' +
    'wind behaviour. Static parked loads (roof tents) are a ' +
    'separate maker question. The dynamic limit, bar ' +
    'positions and any panoramic-roof ban are manual/maker ' +
    'data for the exact car — verify in the official manual, ' +
    'and weigh the loaded box instead of guessing.'),
  part('roof-box-concept', 'Roof box concept (fit, locks, height, wind)',
    'صندوق السقف',
    'GENERIC—VERIFY: a roof box generically must clamp to ' +
    'approved bars at the maker spacing, open and lock ' +
    'properly, be loaded heavy items low and central inside ' +
    'its own limit, and never exceed the car roof limit ' +
    'including the box itself. Remember the new total height ' +
    'for car parks and barriers, expect more wind noise and ' +
    'fuel use, and recheck clamps after the first kilometres ' +
    'and after rough roads. Bar/box limits and fitting are ' +
    'manual/maker data — verify, and never drive with a lid ' +
    'that will not lock fully.'),
  part('bike-carrier-concept', 'Bike carrier concept (towbar, roof or rear door)',
    'حامل الدراجات',
    'GENERIC—VERIFY: bike carriers generically mount on the ' +
    'towball, roof bars or rear door, each with its own ' +
    'limit: towball carriers load the nose-weight budget, ' +
    'roof carriers load the roof limit and your lifting ' +
    'strength, door carriers load hinges/panels and may be ' +
    'banned on some cars. Bikes must not hide lights or ' +
    'plate (a light board may be required), wheels and frames ' +
    'strapped so nothing works loose. Limits, light/plate ' +
    'rules and approved mounting are manual/maker/law data — ' +
    'verify officially before the first trip.'),
  part('axle-load-concept', 'Axle load concept (front, rear, trailer axle)',
    'حمولة كل محور',
    'GENERIC—VERIFY: each axle generically has its own ' +
    'maximum on the plate, and an outfit can be legal in ' +
    'total yet illegal on one axle — classically the car ' +
    'rear axle with passengers, boot load and trailer nose ' +
    'weight combined, or a single trailer axle carrying a ' +
    'rear-heavy load. Tyre load ratings must cover the axle ' +
    'load at the pressure used. Axle maxima are plate/manual ' +
    'data — verify, weigh per axle where possible, and use ' +
    'the per-axle calculator only as a simple entered split, ' +
    'not as proof of compliance.')
];

/* ---------------- using the outfit ---------------- */

var USE = [
  part('coupling-sequence', 'Coupling safety sequence concept',
    'خطوات ربط المقطورة بأمان',
    'GENERIC—VERIFY: generic sequence: chock trailer wheels, ' +
    'handbrake on, raise coupling above the ball with the ' +
    'jockey wheel, reverse/position the car, lower the ' +
    'coupling fully onto the ball until it latches with its ' +
    'indicator locked, lift-test with the jockey wheel, ' +
    'attach breakaway cable to its proper point, plug in ' +
    'electrics, raise and clamp the jockey wheel, release ' +
    'handbrake, remove chocks, then prove all trailer lamps. ' +
    'Exact order and indicator meaning are manual/maker data ' +
    '— verify for your outfit, and never skip the lift test ' +
    'or lamp check because it worked last time.'),
  part('uncoupling-sequence', 'Uncoupling safety sequence concept',
    'خطوات فك المقطورة بأمان',
    'GENERIC—VERIFY: generic sequence: park on firm level ' +
    'ground, chock trailer wheels (downhill first), trailer ' +
    'handbrake firmly on, lower jockey wheel to take the ' +
    'drawbar load, unplug electrics and stow the plug, ' +
    'detach breakaway cable, unlatch and wind the coupling ' +
    'clear of the ball, then move the car away slowly and ' +
    'level/support the trailer. On a slope the trailer can ' +
    'roll or swing the moment it leaves the ball. Exact ' +
    'order is manual/maker data — verify, and never uncouple ' +
    'on a slope without chocks and handbrake proved first.'),
  part('pre-departure-walkaround', 'Pre-departure walkaround concept',
    'جولة فحص قبل الانطلاق',
    'GENERIC—VERIFY: walk the whole outfit before moving: ' +
    'coupling latched and lift-tested, breakaway cable ' +
    'attached and routed, plug seated, jockey wheel up and ' +
    'clamped, handbrake off, chocks removed, steadies up, ' +
    'doors/windows/roof vents shut and locked, load secured, ' +
    'tyres (including spare) sound and pressured, lamps ' +
    'proved, mirrors fitted and adjusted, number plate ' +
    'correct and visible. The maker checklist for your ' +
    'trailer/caravan is manual data — verify and use it; ' +
    'most towing disasters are visible in this two-minute ' +
    'walk if somebody actually does it.'),
  part('tyre-pressure-towing', 'Tyre pressure when towing concept',
    'ضغط العجلات عند الجر',
    'GENERIC—VERIFY: towing generically calls for the car ' +
    'rear tyres at the loaded/towing pressure in the manual ' +
    'or door placard, front tyres as directed, and trailer ' +
    'tyres at the trailer plate/maker pressure for their ' +
    'load — which can be much higher than car pressures. ' +
    'Check cold, with a gauge, including spares, and never ' +
    'bleed a hot tyre down to the cold figure. Pressures are ' +
    'manual/placard/plate data for the exact outfit — verify ' +
    'officially; under-inflation under load is a classic ' +
    'cause of sway, overheating and blowouts.'),
  part('speed-limits-nl-eu', 'Speed limits with trailer concept NL/EU (verify)',
    'حدود السرعة مع مقطورة في هولندا وأوروبا',
    'GENERIC—VERIFY: trailer speed limits generically differ ' +
    'from car-only limits and differ between countries, road ' +
    'types and trailer categories in the Netherlands and ' +
    'across the EU, and a lower signed limit or the outfit ' +
    'stability can demand less than any legal maximum. This ' +
    'guide states no speed figure as your limit. The limit ' +
    'for your outfit is law/signage data where you drive — ' +
    'verify officially for each country before the trip, ' +
    'remember licence/category conditions may cap speed too, ' +
    'and slow down early in wind, rain and descents.'),
  part('licence-b-be', 'Licence categories B / BE concept (verify official)',
    'رخصة القيادة B وBE',
    'GENERIC—VERIFY: generically, category B covers a car ' +
    'and a limited trailer combination, while BE extends ' +
    'the trailer/combination allowance beyond B, with exact ' +
    'mass thresholds and any training/test route set by law ' +
    'and differing in detail by country and licence date. ' +
    'The combination masses on the car and trailer documents, ' +
    'not what you actually loaded today, usually decide the ' +
    'category needed. Entitlement is official licence/law ' +
    'data — verify with the official authority (for example ' +
    'RDW/CBR route in the Netherlands) before towing, and ' +
    'never assume a car licence covers every trailer.'),
  part('reversing-trailer', 'Reversing a trailer concept (small inputs, spotter)',
    'الرجوع بالمقطورة للخلف',
    'GENERIC—VERIFY: a trailer generically turns opposite ' +
    'to the first steering input, so reverse slowly with ' +
    'small corrections, hand at the bottom of the wheel if ' +
    'that helps you, mirrors set to see both trailer sides, ' +
    'and a spotter in view where space is tight. If it ' +
    'jackknifes, stop, pull forward to straighten, and start ' +
    'again rather than forcing angles that can damage ' +
    'coupling, drawbar or car. Auto-reverse brake behaviour ' +
    'is maker data — verify in the manual, and practise in ' +
    'an empty area before a tight campsite pitch.'),
  part('snaking-sway-response', 'Snaking / sway response concept',
    'التمايل الخطير للمقطورة وكيفاش تتصرف',
    'GENERIC—VERIFY: snaking is a growing side-to-side ' +
    'oscillation of the trailer, generically provoked by ' +
    'speed, light nose weight, rear-heavy load, crosswind, ' +
    'passing trucks or a downhill stretch. The generic ' +
    'response is ease off the accelerator smoothly, hold the ' +
    'wheel straight, avoid sharp steering or hard braking ' +
    'that can worsen it, and slow until it settles, then ' +
    'stop somewhere safe and fix loading/nose weight/tyres ' +
    'before continuing slower. Outfit-specific guidance is ' +
    'manual data — verify, and never try to accelerate out ' +
    'of a snake.'),
  part('descents-braking', 'Descents, braking distance and engine braking concept',
    'النزول والفرملة مع مقطورة',
    'GENERIC—VERIFY: a loaded outfit generically needs much ' +
    'longer braking distances and can overheat car and ' +
    'trailer brakes on long descents; select a lower gear ' +
    'early for engine braking, brake firmly in intervals ' +
    'rather than dragging lightly, leave a big gap, and stop ' +
    'to cool brakes if pedal feel, smell or trailer push ' +
    'changes. Gradient limits and gear advice for your car ' +
    'are manual data — verify officially. The stopping ' +
    'calculator is teaching physics on your entered figures, ' +
    'not a promised stopping distance for your outfit.'),
  part('parking-on-slope', 'Parking the outfit on a slope concept',
    'ركن المجموعة في منحدر',
    'GENERIC—VERIFY: park generically facing so a roll ' +
    'would be stopped by kerb or chocks, car handbrake firmly ' +
    'on and gear/P selected as the manual directs, trailer ' +
    'handbrake on if uncoupled, wheels chocked downhill, and ' +
    'never rely on a caravan handbrake alone on a steep ' +
    'pitch. Releasing brakes on a slope can let an overrun ' +
    'trailer roll backward before its brakes bite in some ' +
    'designs. Parking procedure is manual/maker data — ' +
    'verify, and keep people clear of the downhill side ' +
    'while coupling or uncoupling on any slope.'),
  part('caravan-levelling-steadies', 'Caravan levelling and corner steadies concept',
    'تسوية القافلة وأرجل التثبيت',
    'GENERIC—VERIFY: level a caravan generically side-to-' +
    'side with a ramp under the low wheel (never by winding ' +
    'steadies), front-to-back with the jockey wheel, then ' +
    'wind corner steadies down firm to stop rocking; ' +
    'steadies are not jacks and lifting on them can twist ' +
    'the chassis and jam doors. Chock wheels, handbrake as ' +
    'the maker directs, and recheck after settling on grass. ' +
    'Levelling and steady procedure is maker/manual data — ' +
    'verify, and raise steadies fully before towing, every ' +
    'time, in the walkaround.'),
  part('documents-plate-registration', 'Documents, plate and registration concept',
    'وثائق ولوحة وتسجيل المقطورة',
    'GENERIC—VERIFY: generically the trailer plate, ' +
    'registration document, insurance position, inspection ' +
    'status and the number plate displayed (car plate or ' +
    'trailer own plate, depending on category and country) ' +
    'must all match the trailer actually being towed, and ' +
    'rules change across borders. Borrowed or foreign ' +
    'trailers deserve extra document checks before hitching. ' +
    'Registration, plate and inspection duties are official ' +
    'law/document data where registered and driven — verify ' +
    'officially, carry what the law requires, and never tow ' +
    'on a plate that belongs to another trailer.')
];

/* ---------------- fault checklist (12) ---------------- */

function fault(id, en, ar, cause, next) {
  return { id: id, en: en, ar: ar, darija: ar, cause: cause, next: next };
}

var FAULTS = [
  fault('fault-snaking', 'Trailer snaking / swaying at speed',
    'المقطورة كتتمايل في السرعة',
    'Likely light nose weight, rear-heavy or high load, ' +
    'excess speed, under-inflated tyres, crosswind or worn ' +
    'stabiliser pads/damper (generic).',
    'Ease off smoothly, hold straight, slow until settled, ' +
    'stop safely and fix nose weight, load distribution and ' +
    'tyre pressures before continuing slower. Verify limits ' +
    'in the manual; never accelerate out of a snake.'),
  fault('fault-trailer-lights-dead', 'Trailer lights dead or one side out',
    'أضواء المقطورة ما خداماش ولا جهة وحدة',
    'Likely plug not fully seated, corroded pins, poor earth, ' +
    'blown bulb/fuse, damaged cable or adapter losing ' +
    'functions (generic).',
    'Reseat the plug, prove each function, clean pins and ' +
    'earth point, test bulbs/fuses and check the pinout ' +
    'against the wiring diagram (verify). Do not tow with ' +
    'dead brake/indicator lamps.'),
  fault('fault-coupling-wont-lock', 'Coupling will not lock / rattles on the ball',
    'رأس الاقتران ما كيتقفلش ولا كيتحرك',
    'Likely wrong or worn ball, worn coupling jaws, dirt or ' +
    'ice in the mechanism, stabiliser lever not fully ' +
    'applied, or coupling not lowered fully (generic).',
    'Do not tow. Clean and inspect ball and coupling ' +
    'markings, prove the locked indicator and lift test, ' +
    'and replace worn parts per maker/manual data (verify). ' +
    'Never force or tie a coupling shut.'),
  fault('fault-breakaway-damaged', 'Breakaway cable frayed, kinked or missing',
    'كابل الأمان مقطع ولا مفقود',
    'Likely age, dragging on the road, snagging on the ' +
    'jockey wheel, corrosion or a previous detachment pull ' +
    '(generic); a damaged cable may not apply the brakes.',
    'Replace the cable before towing a braked trailer, ' +
    'attach it to the maker point and route it clear of ' +
    'snags (verify in the manual). Never tow braked without ' +
    'a sound breakaway cable correctly attached.'),
  fault('fault-trailer-brake-dragging', 'Trailer brake dragging / hot hub one side',
    'فرامل المقطورة كتحبس ومحور سخون',
    'Likely seized handbrake cable, maladjusted or seized ' +
    'brake mechanism, bearing failure, or handbrake left ' +
    'partly on (generic); heat can destroy tyre and bearing.',
    'Stop safely, let it cool, prove handbrake fully off ' +
    'and compare hub heat side to side. Service brakes/' +
    'bearings per maker/manual data (verify); do not tow on ' +
    'a dragging brake hoping it frees itself.'),
  fault('fault-bearing-noise-play', 'Bearing rumble, play or grease flung out',
    'صوت ولا لعب في رولمانات المقطورة',
    'Likely worn, dry, water-damaged or maladjusted wheel ' +
    'bearings, failed seal, or loose wheel fixings (generic).',
    'Jack safely on stands, spin and rock the wheel, check ' +
    'fixings, and have bearings serviced/replaced per axle ' +
    'maker data (verify). A noisy, loose or hot hub is ' +
    'do-not-tow until repaired.'),
  fault('fault-trailer-tyre', 'Trailer tyre bulge, cracks, old or under-inflated',
    'عجلة المقطورة منتفخة ولا مشققة ولا قديمة',
    'Likely age cracking, standing damage, overload, wrong ' +
    'load rating or pressure, kerb impact or slow puncture ' +
    '(generic); trailer tyres often age out unworn.',
    'Do not tow on a bulged or cracked tyre. Fit a sound ' +
    'tyre of correct size/load rating at plate pressure ' +
    '(verify), check the spare too, and find why pressure ' +
    'was lost before the next tow.'),
  fault('fault-nose-weight-wrong', 'Nose weight too light or too heavy',
    'وزن الأنف خفيف بزاف ولا ثقيل بزاف',
    'Likely load placed too far rearward (light, snaking ' +
    'risk) or too far forward (heavy, towbar/rear-axle ' +
    'overload), or heavy items added after measuring ' +
    '(generic).',
    'Measure at coupling height with a gauge, move load ' +
    'low and central ahead of the axle, and stay inside the ' +
    'lowest car/towbar/trailer limit from the manual/plate ' +
    '(verify). Recheck after every load change.'),
  fault('fault-overloaded-outfit', 'Outfit overloaded (payload, GVW, GTW or axle)',
    'المجموعة محملة فوق الحد',
    'Likely payload eaten by people, accessories, water, ' +
    'gas and nose weight, or headline towing limit used ' +
    'while GTW/axle limit was lower (generic).',
    'Weigh car, trailer and axles where possible, remove or ' +
    'redistribute load, and compare with plate/manual ' +
    'figures (verify officially). Do not tow overloaded ' +
    'slowly as a compromise; the limit still applies.'),
  fault('fault-detachable-towbar', 'Detachable towbar neck will not lock / key lost',
    'قضيب الجر القابل للفك ما كيتقفلش',
    'Likely dirt or corrosion in the receiver, worn locking ' +
    'mechanism, neck not pushed fully home, or lost key ' +
    '(generic); a partly locked neck can detach under load.',
    'Do not tow. Clean receiver and neck as the maker ' +
    'directs, prove the locked indicator, and get maker/' +
    'dealer help for key or mechanism faults (verify in the ' +
    'manual). Never tow on a rattling neck.'),
  fault('fault-stabiliser-creak', 'Stabiliser creaking / weak clamping',
    'المثبت كيصرصر ولا ما كيشدش مزيان',
    'Likely worn friction pads, greasy/painted or rusty ' +
    'ball, contaminated pads, or lever not fully applied ' +
    '(generic); a stabiliser cannot fix bad loading.',
    'Clean ball and pads exactly as the maker directs, ' +
    'check pad wear indicators and lever action, and ' +
    'service per manual/maker data (verify). Fix nose ' +
    'weight and load first if snaking is the real complaint.'),
  fault('fault-roof-bike-carrier-loose', 'Roof box / bike carrier loose or shifting',
    'صندوق السقف ولا حامل الدراجات مرخي',
    'Likely clamps not tightened to maker method, wrong bar ' +
    'spacing, overload, straps stretched, or carrier fitted ' +
    'to an unapproved mounting (generic).',
    'Stop safely and refit/tighten per maker instructions, ' +
    'prove locks and straps, check roof/nose-weight budget ' +
    'and lights/plate visibility (verify in the manual). ' +
    'Never continue with a shifting roof or bike load.')
];

/* ---------------- checklist (persisted, 12) ---------------- */

function check(id, en, ar) {
  return { id: id, en: en, ar: ar, darija: ar };
}

var CHECKS = [
  check('check-limits-verified', 'Towing, nose-weight, GVW/GTW and licence limits verified official',
    'حدود الجر والوزن والرخصة متأكدة رسميا'),
  check('check-load-weighed', 'Load weighed / payload checked, heavy low and ahead of axle (60/40)',
    'الحمولة موزونة وموزعة 60/40'),
  check('check-nose-weight-measured', 'Nose weight measured at coupling height, inside lowest limit',
    'وزن الأنف مقاس وداخل الحد'),
  check('check-coupling-locked', 'Coupling latched, indicator locked, lift test passed',
    'الاقتران مقفل واختبار الرفع ناجح'),
  check('check-breakaway-attached', 'Breakaway cable sound, attached to maker point, routed clear',
    'كابل الأمان سليم ومربوط صحيح'),
  check('check-plug-lamps-proved', 'Plug seated and every trailer lamp proved (indicators/brake/tail)',
    'القابس راكب وكل الأضواء مجربة'),
  check('check-jockey-steadies-up', 'Jockey wheel raised/clamped, steadies up, handbrake off, chocks out',
    'عجلة الدعم مرفوعة والأوتاد محيدة'),
  check('check-tyres-pressures', 'Car + trailer tyre pressures cold-checked incl. spares, age/condition ok',
    'ضغط وحالة العجلات متأكدين'),
  check('check-mirrors-fitted', 'Towing mirrors fitted firm and adjusted both sides',
    'مرايا الجر مركبة ومضبوطة'),
  check('check-load-secured', 'Load secured with rated straps, roof/bike carrier locked and checked',
    'الحمولة مثبتة والصندوق والحامل مقفلين'),
  check('check-documents-plate', 'Documents, trailer plate and displayed number plate correct',
    'الوثائق واللوحات صحيحة'),
  check('check-walkaround-done', 'Full pre-departure walkaround done, doors/windows/vents shut',
    'جولة الفحص قبل الانطلاق كاملة')
];

/* ---------------- safety ---------------- */

var SAFETY = [
  { id: 'safety-verify-limits', ar: 'تأكد من الحدود من الدليل واللوحة والقانون',
    darija: 'تأكد من الحدود من الدليل واللوحة والقانون',
    en: 'Verify every limit officially: towing limit, nose-' +
      'weight limit, GVW, GTW, axle limits, roof limit, ' +
      'trailer plate maximum, speed limit and licence ' +
      'category come from the manual, plates, documents and ' +
      'law for the exact outfit. This guide is GENERIC — NOT ' +
      'OEM and invents no limit for your car or trailer.' },
  { id: 'safety-lowest-limit-wins', ar: 'أدنى حد هو اللي كيحكم',
    darija: 'أدنى حد هو اللي كيحكم',
    en: 'The lowest limit wins: headline towing limit, GTW, ' +
      'axle limits, nose-weight limit, trailer maximum, tyre ' +
      'load ratings and licence can each cap the outfit below ' +
      'the others. A fully loaded car may tow less, and nose ' +
      'weight counts inside car payload.' },
  { id: 'safety-coupling-proof', ar: 'برهن قفل الاقتران قبل ما تتحرك',
    darija: 'برهن قفل الاقتران قبل ما تتحرك',
    en: 'Prove the coupling before moving: latched, locked ' +
      'indicator correct, lift test passed, breakaway cable ' +
      'on its maker point, plug seated, jockey wheel up and ' +
      'clamped, lamps proved. A coupling that will not lock ' +
      'or a detachable neck that rattles means do not tow.' },
  { id: 'safety-nose-weight-load', ar: 'وزن الأنف وتوزيع الحمولة ضد التمايل',
    darija: 'وزن الأنف وتوزيع الحمولة ضد التمايل',
    en: 'Nose weight and load distribution keep you stable: ' +
      'heavy low and central, about 60/40 ahead of the axle ' +
      'as a generic guide, nose weight measured and inside ' +
      'the lowest limit. A stabiliser never fixes rear-heavy ' +
      'loading, light nose weight or excess speed.' },
  { id: 'safety-snaking-response', ar: 'عند التمايل: نقص السرعة بلا فرملة قوية',
    darija: 'عند التمايل: نقص السرعة بلا فرملة قوية',
    en: 'If it snakes: ease off smoothly, hold the wheel ' +
      'straight, avoid sharp steering and hard braking, slow ' +
      'until it settles, then stop safely and fix loading, ' +
      'nose weight and tyres. Never accelerate out of a ' +
      'snake, and continue slower only once the cause is fixed.' },
  { id: 'safety-tyres-bearings-brakes', ar: 'العجلات والرولمانات والفرامل قبل الجر',
    darija: 'العجلات والرولمانات والفرامل قبل الجر',
    en: 'Tyres, bearings and brakes decide whether you ' +
      'arrive: cold pressures per manual/plate, trailer tyres ' +
      'checked for age/cracks/load rating, hubs cool and ' +
      'quiet, trailer brakes neither dragging nor dead. A ' +
      'hot hub, bulged tyre or dragging brake is do-not-tow.' },
  { id: 'safety-chocks-slope', ar: 'الأوتاد والفرامل اليدوية في المنحدر',
    darija: 'الأوتاد والفرامل اليدوية في المنحدر',
    en: 'Chock and handbrake before uncoupling, every time, ' +
      'downhill side first; keep people clear of the downhill ' +
      'side on slopes. Corner steadies level a parked caravan ' +
      'only — they are not jacks, and nobody goes under a ' +
      'trailer held only by a jack.' },
  { id: 'safety-roof-height-load', ar: 'حمولة السقف وارتفاع السيارة الكلي',
    darija: 'حمولة السقف وارتفاع السيارة الكلي',
    en: 'Roof load includes bars, box/carrier and contents, ' +
      'counts in payload, and raises centre of gravity and ' +
      'total height: know your height for barriers, lock and ' +
      'recheck clamps/straps, and keep lights and plate ' +
      'visible with bike carriers. Verify limits in the manual.' },
  { id: 'safety-speed-gap', ar: 'السرعة والمسافة مع مقطورة ماشي بحال السيارة بوحدها',
    darija: 'السرعة والمسافة مع مقطورة ماشي بحال السيارة بوحدها',
    en: 'Speed and gaps change with a trailer: legal limits ' +
      'differ by country/category (verify officially, this ' +
      'guide states none), braking distances grow, descents ' +
      'overheat brakes, and crosswind/trucks push the outfit. ' +
      'Slow early, leave a big gap, use engine braking.' }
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

/* payloadRemaining(gvwKg, kerbKg, passengersKg, cargoKg,
   noseKg) -> arithmetic on USER-ENTERED masses only: remaining
   = GVW - kerb - passengers - cargo - nose weight. GVW must be
   the user-entered figure from the plate/manual; this helper
   invents no limit. Null junk/negative/absurd. */
function payloadRemaining(gvwKg, kerbKg, passengersKg, cargoKg, noseKg) {
  var gvw = parseNum(gvwKg), kerb = parseNum(kerbKg);
  var pass = parseNum(passengersKg), cargo = parseNum(cargoKg);
  var nose = parseNum(noseKg);
  if (gvw == null || kerb == null || pass == null ||
      cargo == null || nose == null) return null;
  if (gvw <= 0 || gvw > 100000 || kerb < 0 || kerb > 100000 ||
      pass < 0 || pass > 10000 || cargo < 0 || cargo > 100000 ||
      nose < 0 || nose > 10000) return null;
  var used = kerb + pass + cargo + nose;
  var remaining = gvw - used;
  var over = remaining < 0;
  var verdict = over
    ? 'over your entered GVW — remove load, do not tow/drive overloaded'
    : (remaining === 0
      ? 'exactly at your entered GVW — no margin left'
      : 'inside your entered GVW on these figures');
  return {
    gvwKg: round1(gvw), kerbKg: round1(kerb),
    passengersKg: round1(pass), cargoKg: round1(cargo),
    noseKg: round1(nose), usedKg: round1(used),
    remainingKg: round1(remaining), over: over, verdict: verdict,
    label: 'Payload: your entered GVW ' + round1(gvw) +
      ' kg - kerb ' + round1(kerb) + ' - passengers ' +
      round1(pass) + ' - cargo ' + round1(cargo) +
      ' - nose weight ' + round1(nose) + ' = ' +
      round1(remaining) + ' kg remaining (' + verdict +
      '; GVW and kerb from your plate/manual only, axle ' +
      'limits still apply, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* noseWeightPercent(noseKg, trailerMassKg) -> nose weight as
   a percent of USER-ENTERED trailer mass, with GENERIC
   teaching bands labelled verify. The binding limit is the
   lowest car/towbar/trailer nose-weight maximum in kg from
   the manual/plate — a percent never overrides it.
   Null junk/negative/nose above trailer mass/absurd. */
function noseWeightPercent(noseKg, trailerMassKg) {
  var nose = parseNum(noseKg), mass = parseNum(trailerMassKg);
  if (nose == null || mass == null) return null;
  if (nose < 0 || nose > 10000 || mass <= 0 || mass > 100000 ||
      nose > mass) return null;
  var pct = round2((nose / mass) * 100);
  var band, verdict;
  if (pct < 4) {
    band = 'low generic band';
    verdict = 'light nose — snaking risk, move load forward ' +
      'and re-measure';
  } else if (pct < 5) {
    band = 'light generic band';
    verdict = 'on the light side — check maker guidance and ' +
      'consider more nose weight inside the kg limit';
  } else if (pct <= 7) {
    band = 'generic teaching band';
    verdict = 'inside the generic teaching band — still prove ' +
      'the kg limit from manual/plate';
  } else if (pct <= 10) {
    band = 'heavy generic band';
    verdict = 'heavy nose — prove car/towbar/trailer kg limit ' +
      'and rear axle load before towing';
  } else {
    band = 'very heavy generic band';
    verdict = 'very heavy nose — likely over a kg limit, move ' +
      'load rearward carefully and re-measure';
  }
  return {
    noseKg: round1(nose), trailerMassKg: round1(mass),
    percent: round2(pct), band: band, verdict: verdict,
    label: 'Nose weight ' + round1(nose) + ' kg on trailer ' +
      round1(mass) + ' kg = ' + round2(pct) + '% (' + band +
      ': ' + verdict + '; generic teaching band only, binding ' +
      'limit is the lowest kg maximum in manual/plate, ' +
      'GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* noseWeightTarget(trailerMassKg, percent) -> kg for a
   USER-ENTERED percent of USER-ENTERED trailer mass.
   Arithmetic only; the percent and the kg limit must come
   from the manual/plate. Null junk/absurd. */
function noseWeightTarget(trailerMassKg, percent) {
  var mass = parseNum(trailerMassKg), pct = parseNum(percent);
  if (mass == null || pct == null) return null;
  if (mass <= 0 || mass > 100000 || pct < 0 || pct > 100) return null;
  var kg = mass * pct / 100;
  return {
    trailerMassKg: round1(mass), percent: round2(pct),
    noseKg: round1(kg),
    label: 'Nose weight target: ' + round2(pct) + '% of your ' +
      'entered trailer ' + round1(mass) + ' kg = ' + round1(kg) +
      ' kg (arithmetic only; percent and kg limit from ' +
      'manual/plate, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* combinedMassCheck(carMassKg, trailerMassKg, gtwKg) ->
   USER-ENTERED loaded car + loaded trailer versus USER-
   ENTERED GTW from the plate/manual. Invents no limit.
   Null junk/negative/absurd. */
function combinedMassCheck(carMassKg, trailerMassKg, gtwKg) {
  var car = parseNum(carMassKg), trailer = parseNum(trailerMassKg);
  var gtw = parseNum(gtwKg);
  if (car == null || trailer == null || gtw == null) return null;
  if (car <= 0 || car > 100000 || trailer < 0 ||
      trailer > 100000 || gtw <= 0 || gtw > 200000) return null;
  var combined = car + trailer;
  var margin = gtw - combined;
  var over = margin < 0;
  var verdict = over
    ? 'over your entered GTW — remove load from car or trailer'
    : (margin === 0
      ? 'exactly at your entered GTW — no margin left'
      : 'inside your entered GTW on these figures');
  return {
    carMassKg: round1(car), trailerMassKg: round1(trailer),
    gtwKg: round1(gtw), combinedKg: round1(combined),
    marginKg: round1(margin), over: over, verdict: verdict,
    label: 'Combined mass: car ' + round1(car) + ' kg + trailer ' +
      round1(trailer) + ' kg = ' + round1(combined) +
      ' kg vs your entered GTW ' + round1(gtw) + ' kg, margin ' +
      round1(margin) + ' kg (' + verdict + '; GTW from your ' +
      'plate/manual only, towing/axle/nose/licence limits ' +
      'still apply, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* trailerPlugLoad(watts, volts) -> amps = watts / volts for
   USER-ENTERED bulb/load watts (a number, or an array of bulb
   watts summed) at USER-ENTERED volts (default 12 when
   omitted). Arithmetic only: fuse/wire capacity is manual/
   wiring-diagram data. Null junk/negative/absurd. */
function trailerPlugLoad(watts, volts) {
  var totalW = null;
  if (Array.isArray(watts)) {
    if (!watts.length || watts.length > 50) return null;
    totalW = 0;
    for (var i = 0; i < watts.length; i++) {
      var w = parseNum(watts[i]);
      if (w == null || w < 0 || w > 2000) return null;
      totalW += w;
    }
  } else {
    totalW = parseNum(watts);
    if (totalW == null || totalW < 0 || totalW > 5000) return null;
  }
  var v = (volts === undefined || volts === null || volts === '')
    ? 12 : parseNum(volts);
  if (v == null || v <= 0 || v > 48) return null;
  var amps = totalW / v;
  return {
    watts: round1(totalW), volts: round2(v),
    amps: round2(amps),
    label: 'Trailer plug load: your entered ' + round1(totalW) +
      ' W at ' + round2(v) + ' V = ' + round2(amps) +
      ' A (amps = watts / volts; fuse and wire capacity from ' +
      'manual/wiring diagram only, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* loadPerAxle(totalMassKg, axleCount) -> simple equal split
   of USER-ENTERED mass over USER-ENTERED axle count.
   Teaching arithmetic only: real axle loads are uneven and
   plate axle maxima decide. Null junk/non-integer axles. */
function loadPerAxle(totalMassKg, axleCount) {
  var total = parseNum(totalMassKg), axles = parseNum(axleCount);
  if (total == null || axles == null) return null;
  if (total <= 0 || total > 200000 ||
      axles !== Math.floor(axles) || axles < 1 || axles > 6) {
    return null;
  }
  var per = total / axles;
  return {
    totalMassKg: round1(total), axleCount: axles,
    perAxleKg: round1(per),
    label: 'Load per axle: your entered ' + round1(total) +
      ' kg over ' + axles + ' axle(s) = ' + round1(per) +
      ' kg per axle if split equally (simple split only; real ' +
      'axle loads uneven, plate axle maxima and tyre ratings ' +
      'decide, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* axleSplit(totalMassKg, frontPercent) -> USER-ENTERED total
   split by USER-ENTERED front share percent. Arithmetic only.
   Null junk/absurd. */
function axleSplit(totalMassKg, frontPercent) {
  var total = parseNum(totalMassKg), pct = parseNum(frontPercent);
  if (total == null || pct == null) return null;
  if (total <= 0 || total > 200000 || pct < 0 || pct > 100) {
    return null;
  }
  var front = total * pct / 100;
  var rear = total - front;
  return {
    totalMassKg: round1(total), frontPercent: round2(pct),
    frontKg: round1(front), rearKg: round1(rear),
    label: 'Axle split: your entered ' + round1(total) +
      ' kg at ' + round2(pct) + '% front = front ' +
      round1(front) + ' kg, rear ' + round1(rear) +
      ' kg (arithmetic on your entered split; plate axle ' +
      'maxima decide, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* kineticEnergy(massKg, speedKmh) -> physics on USER-ENTERED
   combined mass and speed: E = 1/2 m v^2. Teaching arithmetic
   only; no crash outcome predicted. Null junk/absurd. */
function kineticEnergy(massKg, speedKmh) {
  var m = parseNum(massKg), kmh = parseNum(speedKmh);
  if (m == null || kmh == null) return null;
  if (m <= 0 || m > 200000 || kmh < 0 || kmh > 400) return null;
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

/* stoppingDistance(speedKmh, reactionSec, decelMs2) -> physics
   on USER-ENTERED speed, reaction time and deceleration:
   reaction v*t plus braking v^2/(2a). Teaching arithmetic
   only: real towing stopping varies with load, brakes, tyres,
   road and gradient. Null junk/absurd/zero decel. */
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
      'towing stopping varies with load/brakes/road, ' +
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
    gvwKg: null, kerbKg: null, passengersKg: null,
    cargoKg: null, noseKg: null, trailerMassKg: null,
    nosePercentInput: null,
    carMassKg: null, gtwKg: null,
    plugWatts: null, plugVolts: null,
    axleTotalKg: null, axleCount: null, frontPercent: null,
    combinedMassKg: null, speedKmh: null,
    reactionSec: null, decelMs2: null,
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
  out.gvwKg = cleanRange(raw.gvwKg, 0, 100000);
  out.kerbKg = cleanRange(raw.kerbKg, 0, 100000);
  out.passengersKg = cleanRange(raw.passengersKg, 0, 10000);
  out.cargoKg = cleanRange(raw.cargoKg, 0, 100000);
  out.noseKg = cleanRange(raw.noseKg, 0, 10000);
  out.trailerMassKg = cleanRange(raw.trailerMassKg, 0, 100000);
  out.nosePercentInput = cleanRange(raw.nosePercentInput, 0, 100);
  out.carMassKg = cleanRange(raw.carMassKg, 0, 100000);
  out.gtwKg = cleanRange(raw.gtwKg, 0, 200000);
  out.plugWatts = cleanRange(raw.plugWatts, 0, 5000);
  out.plugVolts = cleanRange(raw.plugVolts, 0, 48);
  out.axleTotalKg = cleanRange(raw.axleTotalKg, 0, 200000);
  var axles = cleanRange(raw.axleCount, 1, 6);
  out.axleCount = (axles != null && axles === Math.floor(axles))
    ? axles : null;
  out.frontPercent = cleanRange(raw.frontPercent, 0, 100);
  out.combinedMassKg = cleanRange(raw.combinedMassKg, 0, 200000);
  out.speedKmh = cleanRange(raw.speedKmh, 0, 400);
  out.reactionSec = cleanRange(raw.reactionSec, 0, 10);
  out.decelMs2 = cleanRange(raw.decelMs2, 0, 20);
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
  var payload = payloadRemaining(s.gvwKg, s.kerbKg,
    s.passengersKg, s.cargoKg, s.noseKg);
  var nosePct = noseWeightPercent(s.noseKg, s.trailerMassKg);
  var noseTarget = noseWeightTarget(s.trailerMassKg,
    s.nosePercentInput);
  var combined = combinedMassCheck(s.carMassKg, s.trailerMassKg,
    s.gtwKg);
  var plug = trailerPlugLoad(s.plugWatts, s.plugVolts);
  var perAxle = loadPerAxle(s.axleTotalKg, s.axleCount);
  var split = axleSplit(s.axleTotalKg, s.frontPercent);
  var energy = kineticEnergy(s.combinedMassKg, s.speedKmh);
  var stop = stoppingDistance(s.speedKmh, s.reactionSec, s.decelMs2);
  var lines = [];
  lines.push('MecanoData — Towing, trailer & load (GENERIC—VERIFY — NOT OEM)');
  lines.push('Verify every limit from the official manual, ' +
    'trailer plate/documents and the law where you drive: ' +
    'towing limit, nose-weight kg limit, GVW, GTW, axle ' +
    'limits, roof limit, speed limit and licence B/BE. The ' +
    'lowest limit wins; nose weight counts in car payload.');
  lines.push('');
  lines.push('Payload remaining: ' + (payload == null
    ? '— enter your GVW, kerb, passengers, cargo and nose kg'
    : payload.label));
  lines.push('Nose weight %: ' + (nosePct == null
    ? '— enter nose kg and trailer mass kg' : nosePct.label));
  if (noseTarget != null) {
    lines.push('Nose weight target: ' + noseTarget.label);
  }
  lines.push('Combined vs GTW: ' + (combined == null
    ? '— enter loaded car kg, trailer kg and your GTW kg'
    : combined.label));
  lines.push('Trailer plug load: ' + (plug == null
    ? '— enter bulb watts (volts default 12)' : plug.label));
  lines.push('Load per axle: ' + (perAxle == null
    ? '— enter total kg and axle count' : perAxle.label));
  if (split != null) lines.push('Axle split: ' + split.label);
  if (energy != null) lines.push('Kinetic energy: ' + energy.label);
  lines.push('Stopping distance: ' + (stop == null
    ? '— enter speed km/h, your reaction s and deceleration m/s²'
    : stop.label));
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
    out.push({ id: it.id, kind: kind, en: it.en, ar: it.ar,
      darija: it.darija, text: text || it.en });
  }
  HARDWARE.forEach(function (it) { push('hardware', it, it.en + ' ' + it.note); });
  TRAILER.forEach(function (it) { push('trailer', it, it.en + ' ' + it.note); });
  LOAD.forEach(function (it) { push('load', it, it.en + ' ' + it.note); });
  USE.forEach(function (it) { push('use', it, it.en + ' ' + it.note); });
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
    var raw = lsRaw(TOW_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(TOW_KEY, JSON.stringify(sanitizeState(state)));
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
  return '<div class="card" data-tow27-item="' + esc(it.id) + '">' +
    '<p><strong>' + esc(it.en) + '</strong></p>' + darijaHtml(it.ar) +
    bodyHtml + '</div>';
}

function noteCards(list) {
  return list.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');
}

/* renderTow27(rootEl) — parent integrates tab tow27 with root
   element id tow27Root; defensive, local only. */
function renderTow27(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var faultHtml = FAULTS.map(function (it) {
    return cardHtml(it,
      '<p class="muted"><strong>Likely cause:</strong> ' + esc(it.cause) +
      '</p><p class="muted"><strong>Next check:</strong> ' + esc(it.next) +
      '</p>');
  }).join('');

  var checkHtml = CHECKS.map(function (it) {
    return '<div class="card" data-tow27-item="' + esc(it.id) + '">' +
      '<label><input type="checkbox" data-tow27-check="' + esc(it.id) +
      '"' + (state.checks[it.id] ? ' checked' : '') + '> <strong>' +
      esc(it.en) + '</strong></label>' + darijaHtml(it.ar) + '</div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (it) {
    return '<div class="card" data-tow27-item="' + esc(it.id) + '">' +
      '<p>⚠️ ' + esc(it.en) + '</p>' + darijaHtml(it.ar) + '</div>';
  }).join('');

  function numInput(field, label, value, ph) {
    return '<label>' + label +
      '<input type="number" inputmode="decimal" step="any" ' +
      'data-tow27-field="' + field + '" value="' +
      esc(value == null ? '' : value) + '" placeholder="' + ph +
      '"></label>';
  }

  el.innerHTML =
    '<div class="card"><h3>🚚 Towing, trailer &amp; load (generic)</h3>' +
    '<p><span class="badge warnb">GENERIC—VERIFY — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Generic towing/trailer/load guide only — ' +
    'not OEM data. <strong>Every limit (towing, nose weight, ' +
    'GVW, GTW, axle, roof, speed, licence B/BE) from the ' +
    'official manual, trailer plate/documents and the law ' +
    'where you drive; the lowest limit wins.</strong> ' +
    'Calculators use only numbers you enter. Saved on this ' +
    'device only.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-tow27-search placeholder="e.g. nose weight, breakaway, المقطورة">' +
    '</label>' +
    '<p class="muted" data-tow27-msg role="status" ' +
    'aria-live="polite"></p></div>' +

    '<div class="card"><h3>🧮 Calculators</h3>' +
    '<p class="muted">Payload remaining — your entered GVW ' +
    'minus kerb, passengers, cargo and nose weight. GVW/kerb ' +
    'from your plate/manual only.</p>' +
    '<div class="row">' +
    numInput('gvwKg', 'Your GVW (kg)', state.gvwKg, 'GVW kg') +
    numInput('kerbKg', 'Kerb mass (kg)', state.kerbKg, 'kerb kg') +
    numInput('passengersKg', 'Passengers (kg)', state.passengersKg,
      'passengers kg') +
    numInput('cargoKg', 'Cargo (kg)', state.cargoKg, 'cargo kg') +
    numInput('noseKg', 'Nose weight (kg)', state.noseKg, 'nose kg') +
    '</div><p data-tow27-payload-result></p>' +
    '<p class="muted">Nose weight percent — generic teaching ' +
    'bands only; binding limit is the lowest kg maximum in ' +
    'manual/plate.</p>' +
    '<div class="row">' +
    numInput('trailerMassKg', 'Trailer mass (kg)',
      state.trailerMassKg, 'trailer kg') +
    numInput('nosePercentInput', 'Target percent (%)',
      state.nosePercentInput, 'percent') +
    '</div><p data-tow27-nose-result></p>' +
    '<p class="muted">Combined mass vs your entered GTW — ' +
    'loaded car plus loaded trailer; GTW from plate/manual.</p>' +
    '<div class="row">' +
    numInput('carMassKg', 'Loaded car (kg)', state.carMassKg, 'car kg') +
    numInput('gtwKg', 'Your GTW (kg)', state.gtwKg, 'GTW kg') +
    '</div><p data-tow27-combined-result></p>' +
    '<p class="muted">Trailer plug load — bulb watts to amps ' +
    '(amps = watts / volts; volts default 12). Fuse/wire ' +
    'capacity from manual/wiring diagram.</p>' +
    '<div class="row">' +
    numInput('plugWatts', 'Bulb watts total (W)', state.plugWatts,
      'watts') +
    numInput('plugVolts', 'Volts (V)', state.plugVolts, '12') +
    '</div><p data-tow27-plug-result></p>' +
    '<p class="muted">Load per axle / axle split — simple ' +
    'entered split only; plate axle maxima decide.</p>' +
    '<div class="row">' +
    numInput('axleTotalKg', 'Total mass (kg)', state.axleTotalKg,
      'total kg') +
    numInput('axleCount', 'Axle count', state.axleCount, 'axles') +
    numInput('frontPercent', 'Front share (%)', state.frontPercent,
      'front %') +
    '</div><p data-tow27-axle-result></p>' +
    '<p class="muted">Kinetic energy + stopping distance — ' +
    'teaching physics on your entered combined mass, speed, ' +
    'reaction time and deceleration; no promised stopping ' +
    'distance for your outfit.</p>' +
    '<div class="row">' +
    numInput('combinedMassKg', 'Combined mass (kg)',
      state.combinedMassKg, 'combined kg') +
    numInput('speedKmh', 'Speed (km/h)', state.speedKmh, 'speed km/h') +
    numInput('reactionSec', 'Your reaction time (s)',
      state.reactionSec, 'reaction s') +
    numInput('decelMs2', 'Your deceleration (m/s²)', state.decelMs2,
      'decel m/s²') +
    '</div><p data-tow27-energy-result></p></div>' +

    '<div class="card"><h3>🔩 Towbar &amp; hardware</h3>' +
    noteCards(HARDWARE) + '</div>' +
    '<div class="card"><h3>🚚 Trailer types, brakes &amp; electrics</h3>' +
    noteCards(TRAILER) + '</div>' +
    '<div class="card"><h3>⚖️ Masses &amp; load</h3>' +
    noteCards(LOAD) + '</div>' +
    '<div class="card"><h3>🧭 Using the outfit</h3>' +
    noteCards(USE) + '</div>' +
    '<div class="card"><h3>🩺 Fault checklist</h3>' + faultHtml + '</div>' +
    '<div class="card"><h3>✅ Checklist</h3>' +
    '<p class="muted">Tick what is done; ticks go into the copied ' +
    'summary.</p>' + checkHtml + '</div>' +
    '<div class="card"><h3>⚠️ Safety</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes<input type="text" maxlength="500" ' +
    'data-tow27-field="notes" value="' + esc(state.notes) +
    '" placeholder="e.g. nose 68 kg measured, plug earth cleaned"></label>' +
    '<div class="btnrow">' +
    '<button type="button" data-tow27-copy>Copy summary</button>' +
    '<button type="button" data-tow27-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-tow27-preview>' + esc(summaryText(state)) +
    '</pre></details></div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-tow27-msg]'); if (m) m.textContent = t; }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function refreshResults() {
    var payload = payloadRemaining(state.gvwKg, state.kerbKg,
      state.passengersKg, state.cargoKg, state.noseKg);
    var pEl = q('[data-tow27-payload-result]');
    if (pEl) pEl.textContent = 'Payload remaining: ' +
      (payload == null
        ? '— enter GVW, kerb, passengers, cargo, nose kg (GENERIC—VERIFY).'
        : payload.label);
    var nosePct = noseWeightPercent(state.noseKg, state.trailerMassKg);
    var noseTarget = noseWeightTarget(state.trailerMassKg,
      state.nosePercentInput);
    var nEl = q('[data-tow27-nose-result]');
    if (nEl) nEl.textContent = 'Nose weight: ' + (nosePct == null
      ? '— enter nose kg + trailer mass kg (GENERIC—VERIFY).'
      : nosePct.label) +
      (noseTarget == null ? '' : ' ' + noseTarget.label);
    var combined = combinedMassCheck(state.carMassKg,
      state.trailerMassKg, state.gtwKg);
    var cEl = q('[data-tow27-combined-result]');
    if (cEl) cEl.textContent = 'Combined vs GTW: ' +
      (combined == null
        ? '— enter loaded car, trailer and your GTW kg (GENERIC—VERIFY).'
        : combined.label);
    var plug = trailerPlugLoad(state.plugWatts, state.plugVolts);
    var plEl = q('[data-tow27-plug-result]');
    if (plEl) plEl.textContent = 'Trailer plug load: ' +
      (plug == null
        ? '— enter bulb watts, volts default 12 (GENERIC—VERIFY).'
        : plug.label);
    var perAxle = loadPerAxle(state.axleTotalKg, state.axleCount);
    var split = axleSplit(state.axleTotalKg, state.frontPercent);
    var aEl = q('[data-tow27-axle-result]');
    if (aEl) aEl.textContent = 'Axle load: ' + (perAxle == null
      ? '— enter total kg + axle count (GENERIC—VERIFY).'
      : perAxle.label) + (split == null ? '' : ' ' + split.label);
    var energy = kineticEnergy(state.combinedMassKg, state.speedKmh);
    var stop = stoppingDistance(state.speedKmh, state.reactionSec,
      state.decelMs2);
    var eEl = q('[data-tow27-energy-result]');
    if (eEl) eEl.textContent = 'Kinetic energy: ' + (energy == null
      ? '— enter combined mass kg + speed km/h (GENERIC—VERIFY).'
      : energy.label) + ' Stopping: ' + (stop == null
        ? '— enter speed + reaction s + deceleration m/s².'
        : stop.label);
    var pre = q('[data-tow27-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  var RANGES = {
    gvwKg: [0, 100000], kerbKg: [0, 100000],
    passengersKg: [0, 10000], cargoKg: [0, 100000],
    noseKg: [0, 10000], trailerMassKg: [0, 100000],
    nosePercentInput: [0, 100], carMassKg: [0, 100000],
    gtwKg: [0, 200000], plugWatts: [0, 5000],
    plugVolts: [0, 48], axleTotalKg: [0, 200000],
    axleCount: [1, 6], frontPercent: [0, 100],
    combinedMassKg: [0, 200000], speedKmh: [0, 400],
    reactionSec: [0, 10], decelMs2: [0, 20]
  };
  Array.prototype.forEach.call(el.querySelectorAll('[data-tow27-field]'),
    function (input) {
      input.addEventListener('input', function () {
        var field = input.getAttribute('data-tow27-field');
        if (field === 'notes') {
          state.notes = cleanText(input.value, 500);
        } else if (RANGES[field]) {
          state[field] = cleanRange(input.value, RANGES[field][0],
            RANGES[field][1]);
          if (field === 'axleCount' && state.axleCount != null &&
              state.axleCount !== Math.floor(state.axleCount)) {
            state.axleCount = null;
          }
        } else {
          return;
        }
        persist();
        refreshResults();
      });
    });

  Array.prototype.forEach.call(el.querySelectorAll('[data-tow27-check]'),
    function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-tow27-check');
        if (!CHECK_BY_ID[id]) return;
        if (box.checked) state.checks[id] = true;
        else delete state.checks[id];
        persist();
        refreshResults();
      });
    });

  var search = q('[data-tow27-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(el.querySelectorAll('[data-tow27-item]'),
      function (node) {
        var on = !!hits[node.getAttribute('data-tow27-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80) ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-tow27-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-tow27-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderTow27(el);
  });
}

var api = {
  renderTow27: renderTow27,
  HARDWARE: HARDWARE,
  TRAILER: TRAILER,
  LOAD: LOAD,
  USE: USE,
  FAULTS: FAULTS,
  CHECKS: CHECKS,
  SAFETY: SAFETY,
  TOW_KEY: TOW_KEY,
  TAB_ID: TAB_ID,
  ROOT_ID: ROOT_ID,
  GENERIC: GENERIC,
  TAB_TITLE: TAB_TITLE,
  payloadRemaining: payloadRemaining,
  noseWeightPercent: noseWeightPercent,
  noseWeightTarget: noseWeightTarget,
  combinedMassCheck: combinedMassCheck,
  trailerPlugLoad: trailerPlugLoad,
  loadPerAxle: loadPerAxle,
  axleSplit: axleSplit,
  kineticEnergy: kineticEnergy,
  stoppingDistance: stoppingDistance,
  sanitizeState: sanitizeState,
  searchItems: searchItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoTow27 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
