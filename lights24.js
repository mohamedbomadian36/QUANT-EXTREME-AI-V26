'use strict';
/* MecanoData lights24 (v24) — LOCAL ONLY, no network, nothing sent.
   💡 Lighting & visibility generic guide (GENERIC — NOT OEM).
   Headlamp types (halogen / xenon HID / LED / matrix), aim and
   levelling concept, bulb handling, condensation vs leak, DRL,
   indicators/hazards and flash-rate diagnosis, brake/reverse/
   fog/plate/interior lamps, wipers and washer, demist and heated
   screen/mirrors, rain/light sensors, trailer lighting check,
   12-fault checklist. Every value is GENERIC—VERIFY: bulb type
   and wattage, aim setting, levelling and sensor calibration,
   flash-rate limits, fuse ratings, torques and procedures only
   from the official manual (and local road rules) for the exact
   car. This guide never invents an OEM specification —
   calculators only do arithmetic on numbers the user enters,
   with generic teaching approximations labelled verify.
   Xenon HID igniters produce high voltage: see safety section.
   Parent integration: tab id lights24, root element id
   lights24Root, window.MecanoLights24.renderLights24(rootEl).
   State lives in localStorage key mecano_lights24_v1 (this device
   only). Pure helpers first (tested in Node by
   test-lights24.mjs); DOM rendering is defensive (guarded
   localStorage, esc() on all user text). */
(function () {

var LIGHTS_KEY = 'mecano_lights24_v1';
var TAB_ID = 'lights24';
var ROOT_ID = 'lights24Root';
var GENERIC = 'GENERIC — NOT OEM';

function part(id, en, darija, note) {
  return { id: id, en: en, darija: darija, note: note };
}

/* ---------------- headlamps: types, aim, care ---------------- */

var HEADLAMPS = [
  part('head-halogen', 'Halogen headlamps: filament bulb concept',
    'الفار بالهالوجين',
    'GENERIC—VERIFY: a halogen bulb heats a tungsten filament in ' +
    'halogen gas; output and life depend strongly on supply ' +
    'voltage, and the hot resistance is far higher than the cold ' +
    'resistance a meter shows. Bulb type, wattage, cap fitting ' +
    'and whether dipped and main beam share one bulb or two come ' +
    'from the manual/parts data for the exact car — a higher-' +
    'wattage bulb can melt holders, wiring and reflectors.'),
  part('head-xenon-hid', 'Xenon HID: ballast and high-voltage igniter',
    'الزينون والبالاست والجهد العالي',
    'GENERIC—VERIFY: a xenon HID lamp strikes an arc in gas; the ' +
    'ballast regulates running current and the igniter delivers ' +
    'a very high voltage starting pulse. Never probe igniter ' +
    'output, never switch on with a bulb removed or a connector ' +
    'open, and follow the manual power-down/wait procedure ' +
    'before touching anything. Flicker, colour shift or one ' +
    'side dropping out can be bulb, ballast, igniter, feed or ' +
    'ground — prove by manual tests, not by swapping blindly.'),
  part('head-led', 'LED headlamps: driver, heatsink, sealed units',
    'الفار بالليد',
    'GENERIC—VERIFY: LED headlamps use an electronic driver and ' +
    'a heatsink; many are sealed units with no replaceable bulb, ' +
    'and some have cooling fans. A regulated driver may hold ' +
    'brightness steady as voltage falls, then cut out suddenly — ' +
    'the filament voltage-drop maths in this guide does not ' +
    'apply. Partial segments out, flicker or a whole unit dead ' +
    'needs manual wiring/module diagnosis before condemning an ' +
    'expensive sealed lamp.'),
  part('head-matrix', 'Matrix / adaptive beam concept',
    'الفار الذكي اللي كيتبع الطريق',
    'GENERIC—VERIFY: matrix/adaptive systems switch or dim ' +
    'individual LED segments (or move shutters/actuators) using ' +
    'camera and steering/speed data to shade other road users ' +
    'while keeping main beam elsewhere. Faults can be camera ' +
    'obscured/miscalibrated, actuator, module or coding related, ' +
    'not just the lamp. Calibration after windscreen, camera, ' +
    'suspension or lamp work is manual/diagnostic-equipment ' +
    'only for the exact car.'),
  part('head-projector-reflector', 'Projector vs reflector optics, lens condition',
    'العدسة والعاكس ديال الفار',
    'GENERIC—VERIFY: a reflector shapes the beam with a mirrored ' +
    'bowl; a projector uses a lens and a cut-off shield for a ' +
    'sharper dipped-beam edge. A bulb seated crooked, the wrong ' +
    'bulb type, a burnt reflector coating or a yellowed/scratched ' +
    'outer lens destroys the pattern even with a good bulb. Lens ' +
    'restoration, sealing and replacement follow the manual; a ' +
    'polished lens with a damaged UV coat clouds again quickly.'),
  part('head-drl', 'Daytime running lamps (DRL) concept',
    'أضواء النهار DRL',
    'GENERIC—VERIFY: DRLs make the car conspicuous in daylight; ' +
    'they may be separate LED strips, dimmed main beam, or ' +
    'dedicated bulbs, and they often dim or switch off on one ' +
    'side when that indicator operates, or change with the light ' +
    'switch, handbrake or gear selection — behaviour varies by ' +
    'design and market coding. Judge a DRL fault against the ' +
    'manual description for the exact car, not another model.'),
  part('head-bulb-handling', 'Bulb handling: clean gloves, seat fully, no force',
    'كيفاش تبدل البولة بلا ما تخسرها',
    'GENERIC—VERIFY: skin oil on a halogen glass envelope creates ' +
    'a hot spot that shortens life, so handle bulbs by the base ' +
    'or with clean gloves, keep the glass clean, and never force ' +
    'a cap, clip or connector. Seat the bulb flat in its ' +
    'locators — a bulb sitting at an angle gives a scattered ' +
    'beam and dazzle. Refit dust caps and seals exactly as the ' +
    'manual shows, or moisture and dirt get in.'),
  part('head-condensation-leak', 'Condensation vs leak inside a lamp',
    'الضباب ولا الماء داخل الفار',
    'GENERIC—VERIFY: light misting that clears after the lamp has ' +
    'been on can be normal condensation in a vented lamp; ' +
    'standing water, droplets running down, tide marks, green ' +
    'corrosion or misting that never clears points to a leak: ' +
    'cracked lens/housing, failed seal, missing dust cap, blocked ' +
    'or missing vent, or a badly seated bulb holder. Dry and ' +
    'repair the entry path per manual — sealing vents shut ' +
    'traps moisture inside.'),
  part('head-levelling', 'Manual and automatic levelling concept',
    'تعديل مستوى الفار يدوي وأوتوماتيكي',
    'GENERIC—VERIFY: load in the boot pitches the nose up and the ' +
    'beam with it. Manual systems use a driver dial and small ' +
    'motors in the lamps; automatic systems (common with xenon/ ' +
    'LED) read suspension height sensors and level themselves, ' +
    'often sweeping at switch-on. A beam stuck high or low, no ' +
    'sweep, or a warning message can be sensor linkage, motor, ' +
    'module or basic-setting related — manual diagnosis and ' +
    'basic setting only, never bend linkages to compensate.'),
  part('head-aim-concept', 'Headlamp aim concept (user-entered values only)',
    'ضبط اتجاه الفار',
    'GENERIC—VERIFY: aim is the dipped-beam cut-off height and ' +
    'direction measured under set conditions: level floor, ' +
    'correct tyre pressures, defined load, levelling in its ' +
    'reference position, clean lenses, beam tester or wall ' +
    'method per manual. This guide supplies no aim specification ' +
    '— the beam-drop calculator only turns YOUR entered slope ' +
    'percent or angle (from the manual/lamp marking) into drop ' +
    'over YOUR entered distance. Wrong aim dazzles others or ' +
    'shortens your view; verify on proper equipment.')
];

/* ---------------- signal and body lamps ---------------- */

var SIGNALS = [
  part('signal-tail-parking', 'Tail, parking and side-marker lamps',
    'أضواء الخلف والوقوف',
    'GENERIC—VERIFY: tail lamps mark the rear at night, parking/' +
    'side lamps mark a parked car, and side markers (market ' +
    'dependent) show length. Many cars combine tail and brake ' +
    'in one twin-filament bulb or LED array with different ' +
    'brightness levels, so one function can fail while the ' +
    'other works. Check both sides match in brightness; bulb ' +
    'type and any coding are manual/parts data.'),
  part('signal-indicators', 'Indicators: stalk, relay/module, repeaters',
    'السينيالات ديال الاتجاه',
    'GENERIC—VERIFY: the indicator circuit is commanded by the ' +
    'stalk (with lane-change tap and self-cancel on many cars) ' +
    'and flashed by a relay or, more often now, a body/control ' +
    'module driving each lamp, including wing/mirror repeaters. ' +
    'One corner dead with others working points local (bulb, ' +
    'holder, connector, ground, module output); a whole side or ' +
    'both sides dead points to command, fuse, module or wiring. ' +
    'Manual wiring diagram for the exact car decides.'),
  part('signal-hazards', 'Hazard warning lamps',
    'أضواء الخطر الرباعية',
    'GENERIC—VERIFY: hazards flash all indicators together and ' +
    'usually work with ignition off, so their feed/fuse differs ' +
    'from normal indicators on many designs. Hazards working ' +
    'while indicators do not (or the reverse) is diagnostic ' +
    'information, not a contradiction. Some cars also flash ' +
    'hazards automatically under hard braking or after a crash. ' +
    'Test switch, tell-tale and every corner lamp; manual for ' +
    'feeds and module logic.'),
  part('signal-flash-rate', 'Flash rate and bulb-out fast-flash diagnosis',
    'سرعة السينيال والوميض السريع',
    'GENERIC—VERIFY: on load-sensing systems a failed bulb ' +
    'reduces circuit current and the flasher/module deliberately ' +
    'flashes faster (and/or warns) to tell the driver. Fast ' +
    'flash therefore means check every lamp on that side first, ' +
    'including repeaters and trailer lamps, then bulb wattage, ' +
    'LED retrofits with low current draw, corroded holders and ' +
    'grounds. Count flashes over timed seconds with the ' +
    'calculator; the allowed rate is manual/local-rules only.'),
  part('signal-brake', 'Brake lamps and high-level brake lamp',
    'أضواء الفرامل',
    'GENERIC—VERIFY: brake lamps are commanded by a pedal switch ' +
    'or sensor and often monitored by engine/ABS/body modules, ' +
    'so a brake-lamp fault can log codes beyond lighting. All ' +
    'brake lamps out suggests switch, fuse, feed or module; one ' +
    'out suggests bulb/LED segment, holder or ground. The high-' +
    'level lamp may be LED segments that fail in part. Never ' +
    'drive knowing brake lamps are out — repair first, manual ' +
    'procedure for switch adjustment.'),
  part('signal-reverse', 'Reverse lamps and reverse switch/camera link',
    'ضوء الرجوع للخلف',
    'GENERIC—VERIFY: reverse lamps are switched by a gearbox ' +
    'switch on manuals or by selector/module logic on automatics, ' +
    'and the same signal often wakes parking sensors and the ' +
    'reversing camera. Lamp out but camera working (or reverse) ' +
    'splits the fault between lamp circuit and command signal. ' +
    'Check with ignition on, engine off where the manual allows, ' +
    'wheels chocked and a helper watching — never stand behind ' +
    'a car in gear.'),
  part('signal-fog', 'Front and rear fog lamps: use and interlocks',
    'أضواء الضباب',
    'GENERIC—VERIFY: front fog lamps throw a wide low beam for ' +
    'poor visibility; the rear fog lamp is a single or paired ' +
    'high-intensity red lamp that dazzles badly in clear weather, ' +
    'so local rules restrict its use. Many cars interlock fog ' +
    'lamps with dipped beam and cancel them at switch-off. A ' +
    'rear fog lamp that never works can be switch logic, bulb, ' +
    'trailer-socket cut-out contact or module coding — manual ' +
    'description first.'),
  part('signal-plate', 'Number-plate lamps',
    'أضواء لوحة التسجيل',
    'GENERIC—VERIFY: plate lamps are small, exposed to road ' +
    'spray and often wired through tailgate/boot hinges where ' +
    'wires flex and break. One or both out, flickering when the ' +
    'tailgate moves, points to holder corrosion or hinge-loom ' +
    'damage. LED retrofits here are a common bulb-out warning ' +
    'cause. Keep lens seals sound: water in a plate lamp tracks ' +
    'into the tailgate and corrodes locks and cameras — ' +
    'manual for access, seals and bulb type.'),
  part('signal-interior', 'Interior, boot, glovebox and puddle lamps',
    'أضواء الداخل والصندوق',
    'GENERIC—VERIFY: courtesy lamps are usually module-timed and ' +
    'dimmed (PWM fading), switched by door latches, and they ' +
    'should sleep with the car. A lamp staying on flattens the ' +
    'battery; one never working can be bulb, latch switch, ' +
    'module output or a setting. Boot and glovebox lamps are ' +
    'classic parasitic-drain culprits. Manual for module logic, ' +
    'timers and which fuse feeds what.'),
  part('signal-trailer-check', 'Trailer lighting check concept',
    'فحص أضواء المقطورة',
    'GENERIC—VERIFY: before towing, prove every trailer function ' +
    'with a helper or tester: tail, brake, both indicators, ' +
    'reverse and fog where fitted, plate lamp, plus the correct ' +
    'bulb-out behaviour and any trailer-detection changes ' +
    '(fog cut-out, parking sensor mute, stability programme). ' +
    'Most trailer faults are socket corrosion, bent pins, poor ' +
    'trailer ground or damaged cable — check the car socket ' +
    'with a known-good tester before condemning car wiring. ' +
    'Pin layouts and coding are manual/standard data only.')
];

/* ---------------- wipers and washer ---------------- */

var WIPERS = [
  part('wiper-arms', 'Wiper arms: spring pressure, splines, park position',
    'أذرع المساحات',
    'GENERIC—VERIFY: the arm spring holds the blade to the glass ' +
    'and the arm sits on a splined spindle, so one spline out ' +
    'changes sweep and park position. Weak pressure, a bent arm ' +
    'or a loose spindle nut gives missed areas, chatter or ' +
    'blades clashing/climbing the pillar. Mark positions before ' +
    'removal, torque spindle nuts per manual, and never let a ' +
    'bare arm snap onto the windscreen — it can crack the glass.'),
  part('wiper-blades', 'Blades: rubber edge, frame vs flat, correct length',
    'شفرات المساحات',
    'GENERIC—VERIFY: the blade edge must flip cleanly each ' +
    'stroke; sun, ozone, grit, wax and screen coatings harden or ' +
    'nick the rubber and leave smears and unwiped bands. Wrong ' +
    'length or adapter type changes pressure distribution and ' +
    'can foul the other blade or trim. Clean glass and blade ' +
    'edge first before condemning; size and fitting type are ' +
    'manual/parts data for the exact car.'),
  part('wiper-motor-linkage', 'Wiper motor, linkage and park switch concept',
    'محرك وروابط المساحات',
    'GENERIC—VERIFY: the motor drives a linkage (or two ' +
    'synchronised motors on some cars) and a park switch/module ' +
    'logic returns blades to rest when switched off. Slop in ' +
    'linkage joints, seized spindles and water in the motor ' +
    'cause slow sweep, overshoot, blades parking mid-screen or ' +
    'stalling under snow load. Prove feed, ground and command ' +
    'per manual before replacing the motor; mind the linkage ' +
    'crank trap for fingers.'),
  part('wiper-speeds-intermittent', 'Speeds, intermittent and rain-sensing wipe',
    'سرعات المساحات والمتقطع',
    'GENERIC—VERIFY: typical control is intermittent (timed or ' +
    'rain-sensor driven), slow and fast, with wash-wipe and ' +
    'speed-dependent behaviour on many cars. Losing one speed ' +
    'points to switch, resistor/module output or motor brush ' +
    'track; losing all points to fuse, feed, ground or module ' +
    'inhibit (bonnet open on some cars). The sweep-frequency ' +
    'calculator only converts YOUR counted cycles; correct ' +
    'speeds are manual data.'),
  part('wiper-washer-pump', 'Washer pump, polarity and non-return valves',
    'مضخة ماء المساحات',
    'GENERIC—VERIFY: a small electric pump (sometimes one pump ' +
    'run in reverse polarity for front/rear, sometimes separate ' +
    'pumps, plus a headlamp-washer pump) pushes fluid through ' +
    'hoses and non-return valves to the jets. Pump humming with ' +
    'no spray means empty bottle, blocked filter/jet, split or ' +
    'disconnected hose, or frozen fluid; silence means fuse, ' +
    'switch/module or pump. Manual for access and which pump ' +
    'serves what.'),
  part('wiper-jets', 'Washer jets: aim, blockage, heated jets',
    'فوهات رش الماء',
    'GENERIC—VERIFY: jets are aimed to land fluid in the swept ' +
    'area at speed, not over the roof or under the blades; fan ' +
    'jets spread a sheet, pin jets give streams. Blockage from ' +
    'scale, wax or debris weakens or deflects spray; heated ' +
    'jets only stop the nozzle freezing, they do not thaw a ' +
    'frozen bottle. Adjust only by the manual method — a needle ' +
    'can ruin a fan jet.'),
  part('wiper-fluid', 'Washer fluid: mix strength, freezing, paint safety',
    'سائل المساحات وخلطه',
    'GENERIC—VERIFY: use proper screenwash concentrate mixed to ' +
    'the product label for the season; plain water freezes, ' +
    'grows slime and cleans poorly, and washing-up liquid can ' +
    'strip wax, smear and attack rubber/paint. The dilution ' +
    'calculator only splits YOUR entered total by YOUR entered ' +
    'percent — frost protection for a mix comes from the product ' +
    'label, never from this guide. Keep fluid off skin/eyes ' +
    'and away from children; manual for bottle access and ' +
    'any fluid specification.'),
  part('wiper-rear', 'Rear wiper and washer',
    'مساحة الزجاج الخلفي',
    'GENERIC—VERIFY: rear wipers often run intermittently, may ' +
    'wipe automatically with reverse gear and front wipers on, ' +
    'and their washer hose travels through the tailgate hinge ' +
    'where it chafes and leaks into trim. A dry rear screen with ' +
    'fluid dripping inside means hose damage, not a weak pump. ' +
    'Blade park and tailgate-open inhibits vary — manual ' +
    'description before diagnosing a no-run.'),
  part('wiper-bottle-leaks', 'Bottle, hoses, level sensor and leaks',
    'قارورة الماء والتسربات',
    'GENERIC—VERIFY: the bottle, pump seals, hose joints and ' +
    'headlamp-washer pipework live low and get stone damage, ' +
    'frost splits and perished seals. A level warning with a ' +
    'full bottle can be a stuck/contaminated sensor (some need ' +
    'conductive screenwash, not plain water, to read correctly). ' +
    'Trace leaks with the system pressurised by the pump; ' +
    'manual for bumper/wheel-arch access.'),
  part('wiper-screen-care', 'Screen contamination: wax, silicone, grit',
    'وسخ الزجاج والشمع',
    'GENERIC—VERIFY: traffic film, wax overspray, silicone ' +
    'products and embedded grit make even new blades smear and ' +
    'judder, and rain-repellent coatings change blade behaviour. ' +
    'Deep-clean the glass by an approved method, clean or ' +
    'replace blades, and check the swept area is not being ' +
    're-contaminated by a leaking washer additive or polish ' +
    'residue. A scratched screen scatters headlamp light at ' +
    'night — replacement criteria are manual/inspection rules.')
];

/* ---------------- visibility: demist, sensors, mirrors ---------------- */

var VISIBILITY = [
  part('vis-demist', 'Windscreen demisting: airflow, A/C, recirculation',
    'إزالة الضباب من الزجاج',
    'GENERIC—VERIFY: demisting needs dry air directed at the ' +
    'screen: A/C dehumidifies even with heat, recirculation ' +
    'traps moist cabin air and usually must be off, and a ' +
    'blocked pollen filter or flap fault starves airflow. ' +
    'Persistent misting with a sweet smell or wet carpets ' +
    'suggests a heater-matrix coolant leak — a safety and ' +
    'health fault, not a setting. Manual for control logic and ' +
    'filter/flap diagnosis.'),
  part('vis-heated-screen', 'Heated windscreen: elements, relays, partial failure',
    'الزجاج الأمامي المسخن',
    'GENERIC—VERIFY: fine wires or a conductive layer in the ' +
    'glass draw heavy current through relays/timers, often in ' +
    'left/right zones. One zone dead, a vertical band unheated ' +
    'or slow clearing points to connector, relay, fuse, ground ' +
    'or broken elements in the glass itself. Elements inside ' +
    'laminated glass are not repairable like a rear-screen ' +
    'track. Test feeds under load per manual; never scrape ' +
    'frost with metal tools.'),
  part('vis-heated-mirrors-rear', 'Heated mirrors and rear screen demister',
    'المرايات والزجاج الخلفي المسخنين',
    'GENERIC—VERIFY: mirror heaters usually run with the rear ' +
    'demister on a timer; rear-screen grids are printed tracks ' +
    'that can be broken by cargo, stickers or careless cleaning. ' +
    'One mirror cold with the other hot points local (element, ' +
    'connector, door wiring); everything cold points to switch, ' +
    'relay, fuse or module timer. Repair paints and methods ' +
    'only where the manual allows; measure grid voltage drop ' +
    'segment by segment.'),
  part('vis-rain-sensor', 'Rain sensor concept and gel pad coupling',
    'حساس المطر',
    'GENERIC—VERIFY: a rain sensor shines infrared into the ' +
    'windscreen and reads the reflection change when drops sit ' +
    'on the glass; it needs optical coupling through a gel pad ' +
    'and a clean swept area. Wipers running dry, never ' +
    'speeding up, or behaving after a windscreen change points ' +
    'to gel pad bubbles/dirt, wrong glass, sensor coding or ' +
    'calibration. Manual/diagnostic procedure only after glass ' +
    'or sensor work.'),
  part('vis-light-sensor', 'Light sensor and automatic lights concept',
    'حساس الضوء والأضواء الأوتوماتيكية',
    'GENERIC—VERIFY: a light sensor (often combined with the ' +
    'rain sensor) switches dipped beam on in darkness, tunnels ' +
    'and sometimes heavy rain, with delays to avoid flicker. ' +
    'Lights on in bright daylight, never auto-on, or a sensor ' +
    'covered by a sticker/dash mat are typical causes, plus ' +
    'coding for market rules. Do not rely on auto mode where ' +
    'local rules demand lights — the driver remains responsible; ' +
    'manual describes the exact logic.'),
  part('vis-auto-high-beam', 'Auto high-beam / glare-free concept',
    'الفار العالي الأوتوماتيكي',
    'GENERIC—VERIFY: a forward camera detects other vehicles ' +
    'lights and dips main beam or shades matrix segments, then ' +
    'restores it when clear. Dirty screen in the camera window, ' +
    'misalignment after glass/suspension work, or reflective ' +
    'signs can cause late dipping or hunting. It is a driver ' +
    'aid, not a substitute for dipping manually. Calibration ' +
    'and operating limits are manual-only for the exact car.'),
  part('vis-windscreen-condition', 'Windscreen chips, scratches and camera window',
    'تشققات وخدوش الزجاج',
    'GENERIC—VERIFY: chips in the driver view or camera/sensor ' +
    'window, cracks reaching an edge, deep wiper scratches and ' +
    'delamination all degrade vision and sensor performance and ' +
    'can fail inspection. Repair limits depend on size, position ' +
    'and local rules — this guide gives none. After replacement, ' +
    'rain/light sensors and cameras may need gel pads, coding ' +
    'and calibration per manual before systems can be trusted.'),
  part('vis-mirrors', 'Mirrors: adjustment, folding, blind-spot lamps',
    'المرايات الجانبية',
    'GENERIC—VERIFY: electric adjustment/folding motors, heating, ' +
    'indicators, puddle lamps and blind-spot warning lamps share ' +
    'door wiring that flexes at the hinge. A mirror dead in ' +
    'every function suggests door-loom or module feed; one ' +
    'function dead suggests that motor/element/lamp. Set mirrors ' +
    'to minimise blind spots before driving; replacement glass ' +
    'type (flat/convex/aspheric) and coding are manual/parts data.')
];

/* ---------------- lamp circuits and diagnosis ---------------- */

var CIRCUITS = [
  part('circuit-fuses-relays', 'Fuses and relays: prove, do not uprate',
    'الفيوزات والريليهات',
    'GENERIC—VERIFY: lamp circuits may be fused per side or per ' +
    'function so one fault does not black out the car. Test a ' +
    'fuse under load or with a meter, not by eye alone, and ' +
    'never fit a higher rating to stop it blowing — the fuse ' +
    'protects the wiring. A fuse that blows again means find ' +
    'the short (chafed loom, water in lamp, wrong bulb) per ' +
    'manual wiring diagram.'),
  part('circuit-grounds-drop', 'Grounds and voltage drop: dim lamp diagnosis',
    'الأرضي وهبوط الجهد',
    'GENERIC—VERIFY: a lamp dimmer than its partner usually has ' +
    'resistance in feed or ground: corroded holder, earth point ' +
    'on paint/rust, or a shared ground lifting under load so ' +
    'current back-feeds through other filaments (lamps glowing ' +
    'together strangely). Measure voltage at the lamp and drops ' +
    'on each side while it is lit; the side dropping volts is ' +
    'the fault. Limits and earth locations are manual data.'),
  part('circuit-connectors', 'Connectors, holders and corrosion',
    'الموصلات والصدأ',
    'GENERIC—VERIFY: lamp holders and multi-plugs live in spray ' +
    'and heat; green/white corrosion, spread terminals, melted ' +
    'plastic from a high-resistance joint and water tracking ' +
    'down looms cause dim, flickering or dead lamps that pass a ' +
    'continuity test. Inspect under load, clean/repair terminals ' +
    'by the manual method, renew seals, and find how water got ' +
    'in — contact spray alone is not a repair.'),
  part('circuit-module-pwm', 'Body module outputs and PWM dimming concept',
    'وحدة التحكم وتخفيض الجهد PWM',
    'GENERIC—VERIFY: many lamps are driven directly by a body/' +
    'lighting module with electronic protection instead of ' +
    'relays, and brightness is set by pulse-width modulation, ' +
    'so a meter may read a misleading average voltage and an ' +
    'oscilloscope shows switching. A shorted output can shut ' +
    'down and log faults until cleared. Test with the manual ' +
    'method and a suitable load; never bridge module outputs ' +
    'to battery as a test.'),
  part('circuit-bulb-out', 'Bulb-out monitoring: current sensing warnings',
    'مراقبة البولات المحروقة',
    'GENERIC—VERIFY: modules infer bulb failure from current ' +
    'draw, so a working but wrong-wattage bulb, an LED retrofit ' +
    'drawing little current, corrosion adding resistance, or a ' +
    'trailer lamp can all trigger or mask warnings. Always ' +
    'visually prove every lamp, including plate and high-level ' +
    'brake lamps, before chasing wiring. Warning logic and any ' +
    'coding options are manual/diagnostic data for the exact car.'),
  part('circuit-led-retrofit', 'LED retrofit bulbs: fit, pattern, legality, coding',
    'تبديل البولات بالليد',
    'GENERIC—VERIFY: an LED bulb in a housing designed for a ' +
    'filament can give a poor beam pattern and dazzle even if ' +
    'it looks brighter, may not be approved for road use in ' +
    'that lamp, and can upset bulb-out and flash-rate sensing. ' +
    'Heat, driver quality and radio interference vary widely. ' +
    'Only fit approved parts for the exact lamp and follow ' +
    'local rules and the manual — this guide approves nothing.'),
  part('circuit-wiring-damage', 'Wiring damage: chafe, hinge looms, previous repairs',
    'تلف الأسلاك والتصليحات القديمة',
    'GENERIC—VERIFY: lighting looms chafe on body edges, flex ' +
    'at tailgate/door hinges, suffer water in sills and get ' +
    'butchered by accessory and trailer wiring taps. Intermittent ' +
    'faults that change when a door/tailgate moves or over bumps ' +
    'point here. Repair with correct wire size, sealed joints ' +
    'and re-routing/clipping per manual; twist-and-tape joints ' +
    'in a wet loom fail again and can short.')
];

/* ---------------- fault checklist (12) ---------------- */

function fault(id, en, darija, cause, next) {
  return { id: id, en: en, darija: darija, cause: cause, next: next };
}

var FAULTS = [
  fault('fault-one-lamp-out', 'One lamp out, partner works',
    'ضوء واحد طافي والآخر خدام',
    'Likely local to that lamp: bulb/LED segment, holder, ' +
    'connector, its ground, or one module output (generic).',
    'Swap-test a known-good correct bulb where the manual ' +
    'allows, then measure feed and ground at the holder with ' +
    'the lamp switched on; inspect for corrosion and water.'),
  fault('fault-both-lamps-out', 'Both lamps of a pair out',
    'جوج أضواء طافيين',
    'Likely common cause: fuse, switch/stalk command, module ' +
    'output or coding, shared feed/ground, or both bulbs aged ' +
    'out together (generic).',
    'Check the other functions and tell-tales, test fuse under ' +
    'load, read fault codes/live command data, then prove feed ' +
    'and ground at one lamp per manual wiring diagram.'),
  fault('fault-dim-lamp', 'Lamp dimmer than its partner',
    'ضوء ضعيف على صاحبو',
    'Likely voltage drop from corroded holder/connector/earth, ' +
    'wrong-wattage bulb, blackened bulb envelope, or a shared ' +
    'ground lifting under load (generic).',
    'Compare voltage at both lamps lit, then voltage-drop feed ' +
    'side and ground side segment by segment; clean/repair the ' +
    'segment dropping volts and confirm bulb type from manual.'),
  fault('fault-flicker', 'Lamp flickers or cuts in and out',
    'الضوء كيرمش ولا كيقطع',
    'Likely loose/corroded connection, cracked filament, HID ' +
    'ballast/igniter or LED driver failing, module output ' +
    'protection cycling, or supply voltage unstable (generic).',
    'Wiggle-test harness/connectors safely while watching, ' +
    'check charging voltage stability, read codes, and prove ' +
    'feed/ground under load before replacing lamp or module.'),
  fault('fault-fast-flash', 'Indicators flash too fast on one side',
    'السينيال كيرمش بسرعة',
    'Likely bulb-out load sensing: a failed/wrong-wattage bulb, ' +
    'dead repeater, LED retrofit drawing too little current, ' +
    'corroded holder, or trailer lamp fault (generic).',
    'Walk round and prove every indicator on that side lit, ' +
    'check bulb wattages against manual, count flash rate with ' +
    'the calculator, then inspect holders/grounds.'),
  fault('fault-fogged-lens', 'Lens fogged / misted inside',
    'الضباب داخل الفار',
    'Likely normal condensation if light and clearing with lamp ' +
    'heat, or a leak path if heavy/persistent: seal, dust cap, ' +
    'vent, crack or bulb seating (generic).',
    'Compare both sides, run lamps and see if it clears, then ' +
    'inspect caps, seals, vents and housing for the entry path; ' +
    'dry and repair per manual, do not seal vents shut.'),
  fault('fault-aim-high-low', 'Beam aim too high or too low',
    'الفار عالي بزاف ولا هابط بزاف',
    'Likely levelling fault or wrong manual dial setting, bulb ' +
    'seated crooked, lamp mounting/accident shift, height-' +
    'sensor linkage, or suspension ride-height change (generic).',
    'Check bulb seating and levelling sweep/settings first, ' +
    'then measure aim on a beam tester under manual conditions; ' +
    'adjust only by the manual adjusters, never by bending.'),
  fault('fault-wiper-smear-judder', 'Wiper smear, judder or missed bands',
    'المساحة كتخلي خطوط وكترجف',
    'Likely worn/contaminated blade edge, dirty or waxed glass, ' +
    'weak/bent arm pressure, wrong blade length/adapter, or ' +
    'loose spindle/linkage slop (generic).',
    'Deep-clean glass, clean or renew correct blades, check ' +
    'arm pressure and park/sweep positions, and test on a wet ' +
    'screen — never run blades on dry gritty glass to test.'),
  fault('fault-washer-weak', 'Washer spray weak, one jet, or none',
    'رش الماء ضعيف ولا ما كاينش',
    'Likely empty/low fluid, blocked jet/filter, split or ' +
    'disconnected hose, frozen fluid, failing pump, or a leak ' +
    'diverting pressure (generic).',
    'Check level and listen for the pump, look for leaks while ' +
    'a helper operates it, inspect jets/hoses/filter, and prove ' +
    'pump feed/ground per manual before replacing parts.'),
  fault('fault-heated-screen-partial', 'Heated screen clears only in part',
    'الزجاج المسخن كيخدم غير جزئيا',
    'Likely one zone feed/relay/fuse/ground down, connector ' +
    'corrosion, or broken elements/tracks in the glass ' +
    '(generic).',
    'Note exactly which zone/band stays misted, test feeds and ' +
    'grounds under load at the screen connectors per manual, ' +
    'and only then judge the glass element itself.'),
  fault('fault-drl', 'DRL out, one side out, or wrong behaviour',
    'ضوء النهار طافي ولا غالط',
    'Likely LED segment/driver, bulb, module coding/logic for ' +
    'indicator dimming or light-switch position, feed/ground, ' +
    'or market-setting misunderstanding (generic).',
    'Compare with the manual description for the exact car in ' +
    'each switch/indicator state, read codes, then prove feed, ' +
    'ground and command at the lamp before condemning the unit.'),
  fault('fault-water-in-lamp', 'Standing water inside a lamp',
    'الماء مجموع داخل الفار',
    'Likely cracked lens/housing, failed perimeter seal, missing ' +
    'dust cap, blocked vent, or water tracking down the loom ' +
    'into the connector (generic).',
    'Remove and dry only per manual, find and repair the entry ' +
    'path, inspect bulb holders/connectors for corrosion, and ' +
    'recheck after rain/washing; water plus electrics means do ' +
    'not just fit a new bulb and hope.')
];

/* ---------------- checklist (persisted, 12) ---------------- */

function check(id, en, darija) {
  return { id: id, en: en, darija: darija };
}

var CHECKS = [
  check('check-all-lamps-walkround', 'Walk-round: every lamp function proved both sides',
    'فحص جميع الأضواء من الجهتين'),
  check('check-bulb-types', 'Bulb types/wattages confirmed from manual/parts data',
    'أنواع البولات مؤكدة من الدليل'),
  check('check-holders-connectors', 'Holders/connectors inspected for corrosion and water',
    'الموصلات متفحصة من الصدأ والماء'),
  check('check-feeds-grounds-drop', 'Feed + ground voltage drops measured with lamps lit',
    'هبوط الجهد متقاس والأضواء شاعلة'),
  check('check-aim-levelling', 'Aim and levelling checked under manual conditions',
    'اتجاه الفار والمستوى متفحصين'),
  check('check-lens-seals-caps', 'Lenses, seals, dust caps and vents refitted sound',
    'العدسات والأغطية راكبين مزيان'),
  check('check-flash-rate', 'Indicator/hazard flash rate and tell-tales checked',
    'سرعة السينيال متفحصة'),
  check('check-wipers-blades', 'Blades, arms, sweep and park position checked wet',
    'المساحات متفحصة على زجاج مبلل'),
  check('check-washer-jets-fluid', 'Washer pump, jets aimed, fluid level and mix checked',
    'ماء المساحات والفوهات متفحصين'),
  check('check-demist-heated', 'Demist, heated screen and heated mirrors tested',
    'إزالة الضباب والتسخين متجربين'),
  check('check-sensors-auto', 'Rain/light sensor and auto-light behaviour checked',
    'حساسات المطر والضوء متفحصة'),
  check('check-trailer-roadtest', 'Trailer socket (if fitted) + night road test for aim/dazzle',
    'فحص المقطورة وتجربة في الليل')
];

/* ---------------- safety ---------------- */

var SAFETY = [
  { id: 'safety-generic', darija: 'الحدود والإجراءات غير من الدليل الرسمي',
    en: 'Bulb type/wattage, aim setting, levelling and sensor ' +
      'calibration, flash-rate limits, fuse ratings, torques and ' +
      'procedures only from the official manual (and local road ' +
      'rules) for the exact car — this guide is GENERIC—VERIFY, ' +
      'not OEM, and approves no retrofit.' },
  { id: 'safety-hid-hv', darija: 'جهد الزينون العالي يقدر يقتل',
    en: 'Xenon HID igniters produce a very high voltage pulse: ' +
      'never probe igniter output, never switch on with a bulb ' +
      'removed or connector open, and follow the manual power-' +
      'down and wait procedure before touching ballast, igniter ' +
      'or bulb. When in doubt, leave HID work to a specialist.' },
  { id: 'safety-hot-bulbs', darija: 'البولات كيسخنو بزاف',
    en: 'Halogen and HID bulbs and lamp housings get burn-hot ' +
      'and a damaged halogen envelope can burst: switch off, ' +
      'let lamps cool, handle bulbs by the base with clean ' +
      'gloves, protect eyes, and never touch hot glass with ' +
      'wet hands or cloth.' },
  { id: 'safety-dazzle-legal', darija: 'ما تعميش الناس بالفار',
    en: 'A mis-aimed, wrong-bulb or retrofitted lamp dazzles ' +
      'other road users and can be illegal. Do not drive at ' +
      'night with headlamps, tail or brake lamps out; use fog ' +
      'lamps only where local rules allow, and dip main beam ' +
      'for others even with auto high-beam fitted.' },
  { id: 'safety-battery-modules', darija: 'افصل البطارية كيف قال الدليل',
    en: 'Disconnect and reconnect the battery only by the manual ' +
      'procedure (modules, coding and airbag rules differ); ' +
      'never bridge module lamp outputs to battery, never uprate ' +
      'a fuse, and keep tools/jewellery from shorting terminals ' +
      'while working around lamp wiring.' },
  { id: 'safety-wiper-arm-glass', darija: 'ذراع المساحة يقدر يكسر الزجاج',
    en: 'A wiper arm released without its blade snaps onto the ' +
      'windscreen hard enough to crack it, and the linkage crank ' +
      'traps fingers. Pad the glass, control the arm at all ' +
      'times, and keep hands clear while a helper operates ' +
      'wipers or washers.' },
  { id: 'safety-washer-fluid', darija: 'سائل المساحات سام',
    en: 'Screenwash concentrate can contain methanol/glycol and ' +
      'is toxic: keep it labelled, away from children and ' +
      'drinks bottles, wash hands after handling, keep out of ' +
      'eyes, and never siphon it by mouth or use it on skin/' +
      'wounds.' },
  { id: 'safety-roadside-visibility', darija: 'وقف بأمان وبين راسك',
    en: 'Lamp checks at the roadside: park safely off the ' +
      'carriageway, hazards on, high-vis where required, helper ' +
      'watching traffic, and never stand behind a car in reverse ' +
      'gear to check reverse lamps. A dark car on an unlit road ' +
      'is itself the hazard — recover it if lamps cannot be ' +
      'made legal.' }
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

/* lampCurrentAmps(watts, volts) -> I = P / V for USER-ENTERED
   lamp watts and supply volts. Arithmetic only; correct bulb
   wattage and circuit capacity are manual data.
   Null junk/negative/zero volts/absurd. */
function lampCurrentAmps(watts, volts) {
  var w = parseNum(watts), v = parseNum(volts);
  if (w == null || v == null) return null;
  if (w < 0 || w > 2000 || v <= 0 || v > 60) return null;
  return round2(w / v);
}

/* lampPowerWatts(volts, amps) -> P = V x I, USER-ENTERED values.
   Null junk/negative/absurd. */
function lampPowerWatts(volts, amps) {
  var v = parseNum(volts), a = parseNum(amps);
  if (v == null || a == null) return null;
  if (v < 0 || v > 60 || a < 0 || a > 500) return null;
  return round1(v * a);
}

/* lampResistanceOhms(watts, volts) -> R = V^2 / P, the HOT
   operating resistance implied by a USER-ENTERED rating. A cold
   filament measures far lower; LED drivers are not a fixed
   resistance at all. Null junk/zero watts/absurd. */
function lampResistanceOhms(watts, volts) {
  var w = parseNum(watts), v = parseNum(volts);
  if (w == null || v == null) return null;
  if (w <= 0 || w > 2000 || v <= 0 || v > 60) return null;
  return round3(v * v / w);
}

/* lampPowerPctAtVoltage(actualVolts, ratedVolts) -> power as %
   of rated power under the constant-resistance approximation:
   (actual / rated)^2 x 100. Teaching approximation only: a real
   filament resistance changes with temperature and an LED
   driver may regulate or cut out. Null junk/zero rated/absurd. */
function lampPowerPctAtVoltage(actualVolts, ratedVolts) {
  var a = parseNum(actualVolts), r = parseNum(ratedVolts);
  if (a == null || r == null) return null;
  if (a < 0 || a > 60 || r <= 0 || r > 60) return null;
  var ratio = a / r;
  return round1(ratio * ratio * 100);
}

/* lampPowerAfterDrop(ratedWatts, ratedVolts, actualVolts) ->
   estimated power/current at the USER-MEASURED lamp voltage
   (after any feed/ground drop), constant-resistance square-law
   approximation, labelled as such. Use it to see why a volt
   lost in a corroded ground dims a filament lamp so much.
   Null junk/zero rated/absurd. */
function lampPowerAfterDrop(ratedWatts, ratedVolts, actualVolts) {
  var w = parseNum(ratedWatts), r = parseNum(ratedVolts);
  var a = parseNum(actualVolts);
  var pct = lampPowerPctAtVoltage(a, r);
  if (w == null || pct == null) return null;
  if (w <= 0 || w > 2000) return null;
  var power = round2(w * pct / 100);
  var amps = a > 0 ? round2(power / a) : 0;
  return {
    ratedWatts: round2(w), ratedVolts: round2(r),
    actualVolts: round2(a), powerPct: pct,
    powerWatts: power, currentAmps: amps,
    label: 'Lamp rated ' + w + ' W at ' + r + ' V, measured ' +
      a + ' V at the lamp: approx ' + pct + '% of rated power ' +
      '≈ ' + power + ' W, ' + amps + ' A (constant-resistance ' +
      'square-law teaching approximation; filament resistance ' +
      'changes with temperature and LED drivers regulate/cut ' +
      'out — prove feed/ground drops under load, ' +
      'GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* totalLampLoad(wattsEach, count, volts) -> total watts and
   amps for USER-ENTERED identical lamps. Count must be a whole
   number. Circuit/fuse capacity is manual data, not judged here.
   Null junk/non-integer count/absurd. */
function totalLampLoad(wattsEach, count, volts) {
  var w = parseNum(wattsEach), c = parseNum(count);
  var v = parseNum(volts);
  if (w == null || c == null || v == null) return null;
  if (w < 0 || w > 2000 || c < 1 || c > 100 ||
      Math.floor(c) !== c || v <= 0 || v > 60) return null;
  var totalW = round1(w * c);
  var totalA = round2(totalW / v);
  return {
    wattsEach: round2(w), count: c, volts: round2(v),
    totalWatts: totalW, totalAmps: totalA,
    label: c + ' lamp(s) x ' + w + ' W = ' + totalW + ' W, ' +
      'drawing ' + totalA + ' A at ' + v + ' V (arithmetic on ' +
      'your inputs; fuse/wire capacity is manual data, ' +
      'GENERIC—VERIFY)',
    generic: GENERIC
  };
}

function resistanceList(args) {
  var list = (args.length === 1 && Array.isArray(args[0]))
    ? args[0] : Array.prototype.slice.call(args);
  if (!list.length || list.length > 50) return null;
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var r = parseNum(list[i]);
    if (r == null || r <= 0 || r > 100000) return null;
    out.push(r);
  }
  return out;
}

/* seriesResistanceOhms(r1, r2, ...) or ([r1, r2, ...]) ->
   R = r1 + r2 + ... USER-ENTERED resistances (e.g. lamps or
   elements in series share current and split voltage).
   Null junk/zero/negative/absurd/empty. */
function seriesResistanceOhms() {
  var list = resistanceList(arguments);
  if (!list) return null;
  var sum = 0;
  list.forEach(function (r) { sum += r; });
  return round3(sum);
}

/* parallelResistanceOhms(r1, r2, ...) or ([r1, r2, ...]) ->
   1/R = 1/r1 + 1/r2 + ... USER-ENTERED resistances (lamps in
   parallel each see full voltage; total current adds).
   Null junk/zero/negative/absurd/empty. */
function parallelResistanceOhms() {
  var list = resistanceList(arguments);
  if (!list) return null;
  var inv = 0;
  list.forEach(function (r) { inv += 1 / r; });
  return round3(1 / inv);
}

/* washerFluidMix(totalLitres, concentratePct) -> split of a
   USER-ENTERED total volume at a USER-ENTERED concentrate
   percent (from the product label). Frost protection for any
   mix is product-label data, never supplied here.
   Null junk/negative/over-100/absurd. */
function washerFluidMix(totalLitres, concentratePct) {
  var t = parseNum(totalLitres), p = parseNum(concentratePct);
  if (t == null || p == null) return null;
  if (t <= 0 || t > 100 || p < 0 || p > 100) return null;
  var conc = round2(t * p / 100);
  var water = round2(t - conc);
  return {
    totalLitres: round2(t), concentratePct: round1(p),
    concentrateLitres: conc, waterLitres: water,
    label: 'Mix ' + round2(t) + ' L at ' + round1(p) + '%: ' +
      conc + ' L concentrate + ' + water + ' L water (your ' +
      'entered percent; frost protection and mixing rules from ' +
      'the product label only, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* washerConcentratePct(concentrateParts, waterParts) -> percent
   concentrate in a parts ratio the USER enters (e.g. 1 part
   concentrate to 3 parts water = 25%). Arithmetic only.
   Null junk/negative/both-zero/absurd. */
function washerConcentratePct(concentrateParts, waterParts) {
  var c = parseNum(concentrateParts), w = parseNum(waterParts);
  if (c == null || w == null) return null;
  if (c < 0 || w < 0 || c > 1000 || w > 1000 || c + w <= 0) return null;
  return round1(c / (c + w) * 100);
}

/* wiperSweepFrequency(cyclesPerMin) -> Hz and seconds per cycle
   from a USER-COUNTED sweep rate (count full cycles in a timed
   minute, or scale up a shorter count yourself). Correct sweep
   speeds are manual data. Null junk/zero/absurd. */
function wiperSweepFrequency(cyclesPerMin) {
  var c = parseNum(cyclesPerMin);
  if (c == null || c <= 0 || c > 300) return null;
  var hz = round3(c / 60);
  var sec = round2(60 / c);
  return {
    cyclesPerMin: round1(c), hertz: hz, secondsPerCycle: sec,
    label: 'Wipers at ' + round1(c) + ' cycles/min = ' + hz +
      ' Hz, ' + sec + ' s per cycle (your counted rate; correct ' +
      'speeds are manual data, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* wiperCyclesPerMin(secondsPerCycle) -> inverse: cycles/min
   from a USER-TIMED single cycle. Null junk/zero/absurd. */
function wiperCyclesPerMin(secondsPerCycle) {
  var s = parseNum(secondsPerCycle);
  if (s == null || s <= 0 || s > 3600) return null;
  return round1(60 / s);
}

/* luxAtDistance(luxAtRef, refDistanceM, distanceM) -> inverse-
   square law: lux scales with (ref / distance)^2 for a point
   source. USER-ENTERED readings only; real beams are shaped,
   not point sources, and legal/photometric limits are not
   judged here. Null junk/zero distance/absurd. */
function luxAtDistance(luxAtRef, refDistanceM, distanceM) {
  var lux = parseNum(luxAtRef), ref = parseNum(refDistanceM);
  var d = parseNum(distanceM);
  if (lux == null || ref == null || d == null) return null;
  if (lux < 0 || lux > 10000000 || ref <= 0 || ref > 1000 ||
      d <= 0 || d > 1000) return null;
  var ratio = ref / d;
  return round2(lux * ratio * ratio);
}

/* luxFromCandela(candela, distanceM) -> E = I / d^2, USER-
   ENTERED intensity and distance. Point-source arithmetic only.
   Null junk/zero distance/absurd. */
function luxFromCandela(candela, distanceM) {
  var i = parseNum(candela), d = parseNum(distanceM);
  if (i == null || d == null) return null;
  if (i < 0 || i > 100000000 || d <= 0 || d > 1000) return null;
  return round2(i / (d * d));
}

/* beamDropFromSlopePct(distanceM, slopePct) -> how far a beam
   cut-off drops over a USER-ENTERED distance at a USER-ENTERED
   downward slope percent (1% = 1 cm per metre). This guide
   supplies no aim slope: take it from the manual/lamp marking
   for the exact car and measure under manual conditions.
   Null junk/negative/absurd. */
function beamDropFromSlopePct(distanceM, slopePct) {
  var d = parseNum(distanceM), p = parseNum(slopePct);
  if (d == null || p == null) return null;
  if (d <= 0 || d > 1000 || p < 0 || p > 100) return null;
  var dropM = d * p / 100;
  return {
    distanceM: round2(d), slopePct: round2(p),
    dropM: round3(dropM), dropCm: round1(dropM * 100),
    label: 'Beam drop at your entered ' + round2(p) + '% slope ' +
      'over ' + round2(d) + ' m = ' + round1(dropM * 100) +
      ' cm (' + round3(dropM) + ' m). Aim slope only from the ' +
      'manual/lamp marking for this car, measured under manual ' +
      'conditions (GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* beamDropFromAngle(distanceM, angleDeg) -> drop = distance x
   tan(angle), USER-ENTERED downward angle. Same aim warning:
   no official angle is supplied here. Null junk/absurd. */
function beamDropFromAngle(distanceM, angleDeg) {
  var d = parseNum(distanceM), a = parseNum(angleDeg);
  if (d == null || a == null) return null;
  if (d <= 0 || d > 1000 || a < 0 || a > 45) return null;
  var dropM = d * Math.tan(a * Math.PI / 180);
  return {
    distanceM: round2(d), angleDeg: round3(a),
    dropM: round3(dropM), dropCm: round1(dropM * 100),
    label: 'Beam drop at your entered ' + round3(a) + '° ' +
      'downward angle over ' + round2(d) + ' m = ' +
      round1(dropM * 100) + ' cm (' + round3(dropM) + ' m). ' +
      'Aim angle only from the manual for this car ' +
      '(GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* beamSlopePct(dropCm, distanceM) -> slope percent implied by
   a USER-MEASURED drop over a USER-MEASURED distance; compare
   with the manual/lamp-marking value yourself.
   Null junk/zero distance/absurd. */
function beamSlopePct(dropCm, distanceM) {
  var drop = parseNum(dropCm), d = parseNum(distanceM);
  if (drop == null || d == null) return null;
  if (drop < 0 || drop > 100000 || d <= 0 || d > 1000) return null;
  return round2(drop / (d * 100) * 100);
}

/* flashRatePerMin(flashes, seconds) -> flashes per minute from
   a USER-COUNTED number of flashes in a USER-TIMED interval.
   Allowed flash rate is manual/local-rules data, not judged.
   Null junk/zero seconds/absurd. */
function flashRatePerMin(flashes, seconds) {
  var f = parseNum(flashes), s = parseNum(seconds);
  if (f == null || s == null) return null;
  if (f < 0 || f > 100000 || s <= 0 || s > 3600) return null;
  return round1(f / s * 60);
}

/* ---------------- state (local only) ---------------- */

var CHECK_BY_ID = {};
CHECKS.forEach(function (c) { CHECK_BY_ID[c.id] = c; });

function emptyState() {
  return {
    version: 1,
    lampWatts: null, lampVolts: null, lampAmps: null,
    lampCount: null,
    ratedWatts: null, ratedVolts: null, actualVolts: null,
    resistance1Ohms: null, resistance2Ohms: null,
    washerTotalLitres: null, washerConcentratePct: null,
    concentrateParts: null, waterParts: null,
    cyclesPerMin: null, secondsPerCycle: null,
    flashCount: null, flashSeconds: null,
    luxRef: null, luxRefDistanceM: null, luxDistanceM: null,
    candela: null,
    beamDistanceM: null, beamSlopePctVal: null,
    beamAngleDeg: null, beamDropCm: null,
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
  out.lampWatts = cleanRange(raw.lampWatts, 0, 2000);
  out.lampVolts = cleanRange(raw.lampVolts, 0, 60);
  out.lampAmps = cleanRange(raw.lampAmps, 0, 500);
  var count = cleanRange(raw.lampCount, 1, 100);
  out.lampCount = (count != null && Math.floor(count) === count)
    ? count : null;
  out.ratedWatts = cleanRange(raw.ratedWatts, 0, 2000);
  out.ratedVolts = cleanRange(raw.ratedVolts, 0, 60);
  out.actualVolts = cleanRange(raw.actualVolts, 0, 60);
  out.resistance1Ohms = cleanRange(raw.resistance1Ohms, 0, 100000);
  out.resistance2Ohms = cleanRange(raw.resistance2Ohms, 0, 100000);
  out.washerTotalLitres = cleanRange(raw.washerTotalLitres, 0, 100);
  out.washerConcentratePct = cleanRange(raw.washerConcentratePct, 0, 100);
  out.concentrateParts = cleanRange(raw.concentrateParts, 0, 1000);
  out.waterParts = cleanRange(raw.waterParts, 0, 1000);
  out.cyclesPerMin = cleanRange(raw.cyclesPerMin, 0, 300);
  out.secondsPerCycle = cleanRange(raw.secondsPerCycle, 0, 3600);
  out.flashCount = cleanRange(raw.flashCount, 0, 100000);
  out.flashSeconds = cleanRange(raw.flashSeconds, 0, 3600);
  out.luxRef = cleanRange(raw.luxRef, 0, 10000000);
  out.luxRefDistanceM = cleanRange(raw.luxRefDistanceM, 0, 1000);
  out.luxDistanceM = cleanRange(raw.luxDistanceM, 0, 1000);
  out.candela = cleanRange(raw.candela, 0, 100000000);
  out.beamDistanceM = cleanRange(raw.beamDistanceM, 0, 1000);
  out.beamSlopePctVal = cleanRange(raw.beamSlopePctVal, 0, 100);
  out.beamAngleDeg = cleanRange(raw.beamAngleDeg, 0, 45);
  out.beamDropCm = cleanRange(raw.beamDropCm, 0, 100000);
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
  var amps = lampCurrentAmps(s.lampWatts, s.lampVolts);
  var watts = lampPowerWatts(s.lampVolts, s.lampAmps);
  var hotR = lampResistanceOhms(s.lampWatts, s.lampVolts);
  var total = totalLampLoad(s.lampWatts, s.lampCount, s.lampVolts);
  var dropped = lampPowerAfterDrop(s.ratedWatts, s.ratedVolts,
    s.actualVolts);
  var series = seriesResistanceOhms(s.resistance1Ohms,
    s.resistance2Ohms);
  var parallel = parallelResistanceOhms(s.resistance1Ohms,
    s.resistance2Ohms);
  var mix = washerFluidMix(s.washerTotalLitres,
    s.washerConcentratePct);
  var partsPct = washerConcentratePct(s.concentrateParts,
    s.waterParts);
  var sweep = wiperSweepFrequency(s.cyclesPerMin);
  var cyclesFromSec = wiperCyclesPerMin(s.secondsPerCycle);
  var flash = flashRatePerMin(s.flashCount, s.flashSeconds);
  var lux = luxAtDistance(s.luxRef, s.luxRefDistanceM,
    s.luxDistanceM);
  var luxCd = luxFromCandela(s.candela, s.luxDistanceM);
  var beamSlope = beamDropFromSlopePct(s.beamDistanceM,
    s.beamSlopePctVal);
  var beamAngle = beamDropFromAngle(s.beamDistanceM,
    s.beamAngleDeg);
  var slopeFromDrop = beamSlopePct(s.beamDropCm, s.beamDistanceM);
  var lines = [];
  lines.push('MecanoData — Lighting & visibility (GENERIC—VERIFY — NOT OEM)');
  lines.push('Bulb type/wattage, aim setting, levelling/sensor ' +
    'calibration, flash-rate limits, fuse ratings, torques and ' +
    'procedures only from the official manual (and local road ' +
    'rules) for this exact car. Xenon HID igniters produce high ' +
    'voltage — manual power-down procedure only.');
  lines.push('');
  lines.push('Lamp current (P/V): ' + (amps == null
    ? '— enter lamp watts and volts'
    : s.lampWatts + ' W / ' + s.lampVolts + ' V = ' + amps +
      ' A (GENERIC—VERIFY)'));
  if (watts != null) {
    lines.push('Lamp power (V×I): ' + s.lampVolts + ' V x ' +
      s.lampAmps + ' A = ' + watts + ' W (GENERIC—VERIFY)');
  }
  if (hotR != null) {
    lines.push('Hot resistance implied by rating: ' + hotR +
      ' Ω (cold filament reads far lower; LED driver is not a ' +
      'fixed resistance, GENERIC—VERIFY)');
  }
  lines.push('Total lamp load: ' + (total == null
    ? '— enter watts each, whole lamp count and volts'
    : total.label));
  lines.push('Voltage-drop effect on lamp power: ' + (dropped == null
    ? '— enter rated watts, rated volts and measured volts ' +
      'at the lamp'
    : dropped.label));
  lines.push('Series / parallel resistance: ' + (series == null
    ? '— enter resistance 1 and 2 (ohms)'
    : s.resistance1Ohms + ' Ω + ' + s.resistance2Ohms +
      ' Ω in series = ' + series + ' Ω; in parallel = ' +
      parallel + ' Ω (GENERIC—VERIFY)'));
  lines.push('Washer fluid mix: ' + (mix == null
    ? '— enter total litres and concentrate % from product label'
    : mix.label));
  if (partsPct != null) {
    lines.push('Parts ratio: ' + s.concentrateParts + ' part(s) ' +
      'concentrate to ' + s.waterParts + ' part(s) water = ' +
      partsPct + '% concentrate (arithmetic only, ' +
      'GENERIC—VERIFY)');
  }
  lines.push('Wiper sweep: ' + (sweep == null
    ? '— enter counted cycles per minute' : sweep.label));
  if (cyclesFromSec != null) {
    lines.push('From timed cycle: ' + s.secondsPerCycle +
      ' s/cycle = ' + cyclesFromSec + ' cycles/min ' +
      '(GENERIC—VERIFY)');
  }
  lines.push('Indicator flash rate: ' + (flash == null
    ? '— enter counted flashes and timed seconds'
    : s.flashCount + ' flashes in ' + s.flashSeconds + ' s = ' +
      flash + ' flashes/min (allowed rate manual/local-rules ' +
      'only, GENERIC—VERIFY)'));
  lines.push('Lux inverse-square: ' + (lux == null
    ? '— enter lux at reference distance, reference m and ' +
      'distance m'
    : s.luxRef + ' lux at ' + s.luxRefDistanceM + ' m -> ' +
      lux + ' lux at ' + s.luxDistanceM + ' m (point-source ' +
      'approximation, GENERIC—VERIFY)'));
  if (luxCd != null) {
    lines.push('Lux from candela: ' + s.candela + ' cd at ' +
      s.luxDistanceM + ' m = ' + luxCd + ' lux (E = I/d², ' +
      'GENERIC—VERIFY)');
  }
  lines.push('Beam drop from slope %: ' + (beamSlope == null
    ? '— enter distance m and YOUR slope % from manual/lamp ' +
      'marking'
    : beamSlope.label));
  if (beamAngle != null) {
    lines.push('Beam drop from angle: ' + beamAngle.label);
  }
  if (slopeFromDrop != null) {
    lines.push('Slope implied by measured drop: ' + s.beamDropCm +
      ' cm over ' + s.beamDistanceM + ' m = ' + slopeFromDrop +
      '% (compare with manual/lamp marking yourself, ' +
      'GENERIC—VERIFY)');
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
  HEADLAMPS.forEach(function (it) { push('headlamp', it, it.en + ' ' + it.note); });
  SIGNALS.forEach(function (it) { push('signal', it, it.en + ' ' + it.note); });
  WIPERS.forEach(function (it) { push('wiper', it, it.en + ' ' + it.note); });
  VISIBILITY.forEach(function (it) { push('visibility', it, it.en + ' ' + it.note); });
  CIRCUITS.forEach(function (it) { push('circuit', it, it.en + ' ' + it.note); });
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
    var raw = lsRaw(LIGHTS_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(LIGHTS_KEY, JSON.stringify(sanitizeState(state)));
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
  return '<div class="card" data-lights24-item="' + esc(it.id) + '">' +
    '<p><strong>' + esc(it.en) + '</strong></p>' + darijaHtml(it.darija) +
    bodyHtml + '</div>';
}

function noteCards(list) {
  return list.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');
}

/* renderLights24(rootEl) — parent integrates tab lights24 with
   root element id lights24Root; defensive, local only. */
function renderLights24(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var faultHtml = FAULTS.map(function (it) {
    return cardHtml(it,
      '<p class="muted"><strong>Likely cause:</strong> ' + esc(it.cause) +
      '</p><p class="muted"><strong>Next check:</strong> ' + esc(it.next) +
      '</p>');
  }).join('');

  var checkHtml = CHECKS.map(function (it) {
    return '<div class="card" data-lights24-item="' + esc(it.id) + '">' +
      '<label><input type="checkbox" data-lights24-check="' + esc(it.id) +
      '"' + (state.checks[it.id] ? ' checked' : '') + '> <strong>' +
      esc(it.en) + '</strong></label>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (it) {
    return '<div class="card" data-lights24-item="' + esc(it.id) + '">' +
      '<p>⚠️ ' + esc(it.en) + '</p>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  function numInput(field, label, value, ph) {
    return '<label>' + label +
      '<input type="number" inputmode="decimal" step="any" ' +
      'data-lights24-field="' + field + '" value="' +
      esc(value == null ? '' : value) + '" placeholder="' + ph +
      '"></label>';
  }

  el.innerHTML =
    '<div class="card"><h3>💡 Lighting &amp; visibility</h3>' +
    '<p><span class="badge warnb">GENERIC—VERIFY — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Generic lighting/visibility guide only — not OEM ' +
    'data. <strong>Bulb type/wattage, aim setting, levelling and ' +
    'sensor calibration, flash-rate limits, fuse ratings, torques and ' +
    'procedures only from the official manual (and local road rules) ' +
    'for the exact car. Xenon HID igniters produce high voltage — ' +
    'manual power-down procedure only.</strong> Saved on this device ' +
    'only.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-lights24-search placeholder="e.g. xenon, flash rate, المساحات">' +
    '</label>' +
    '<p class="muted" data-lights24-msg role="status" ' +
    'aria-live="polite"></p></div>' +

    '<div class="card"><h3>🧮 Calculators</h3>' +
    '<p class="muted">Lamp current/power — I = P/V, P = V×I, hot ' +
    'resistance from rating, and total load for identical lamps. ' +
    'Correct bulb wattage and fuse/wire capacity are manual data.</p>' +
    '<div class="row">' +
    numInput('lampWatts', 'Lamp watts each (W)', state.lampWatts, 'e.g. 55') +
    numInput('lampVolts', 'Supply volts (V)', state.lampVolts, 'e.g. 12') +
    numInput('lampAmps', 'Measured amps (A, optional)', state.lampAmps,
      'e.g. 4.6') +
    numInput('lampCount', 'Lamp count (whole number)', state.lampCount,
      'e.g. 2') +
    '</div><p data-lights24-lamp-result></p>' +
    '<p class="muted">Voltage-drop effect on lamp power — constant-' +
    'resistance square-law teaching approximation; filament resistance ' +
    'changes with temperature and LED drivers regulate or cut out.</p>' +
    '<div class="row">' +
    numInput('ratedWatts', 'Rated watts (W)', state.ratedWatts, 'e.g. 55') +
    numInput('ratedVolts', 'Rated volts (V)', state.ratedVolts, 'e.g. 12') +
    numInput('actualVolts', 'Measured volts at lamp (V)', state.actualVolts,
      'e.g. 10.8') +
    '</div><p data-lights24-drop-result></p>' +
    '<p class="muted">Series / parallel lamp resistance — your entered ' +
    'ohms (hot resistance from rating above, not a cold meter reading).</p>' +
    '<div class="row">' +
    numInput('resistance1Ohms', 'Resistance 1 (Ω)', state.resistance1Ohms,
      'e.g. 2.6') +
    numInput('resistance2Ohms', 'Resistance 2 (Ω)', state.resistance2Ohms,
      'e.g. 2.6') +
    '</div><p data-lights24-resistance-result></p>' +
    '<p class="muted">Washer fluid dilution — your total and your ' +
    'percent from the product label; frost protection is label data.</p>' +
    '<div class="row">' +
    numInput('washerTotalLitres', 'Total mix (L)', state.washerTotalLitres,
      'e.g. 5') +
    numInput('washerConcentratePct', 'Concentrate % (label)',
      state.washerConcentratePct, 'e.g. 20') +
    numInput('concentrateParts', 'Or concentrate parts',
      state.concentrateParts, 'e.g. 1') +
    numInput('waterParts', 'Water parts', state.waterParts, 'e.g. 3') +
    '</div><p data-lights24-washer-result></p>' +
    '<p class="muted">Wiper sweep and indicator flash timing — your ' +
    'counted cycles/flashes; correct speeds and allowed flash rate are ' +
    'manual/local-rules data.</p>' +
    '<div class="row">' +
    numInput('cyclesPerMin', 'Wiper cycles/min (counted)',
      state.cyclesPerMin, 'e.g. 30') +
    numInput('secondsPerCycle', 'Or seconds per cycle',
      state.secondsPerCycle, 'e.g. 2') +
    numInput('flashCount', 'Flashes counted', state.flashCount, 'e.g. 10') +
    numInput('flashSeconds', 'Timed seconds', state.flashSeconds, 'e.g. 8') +
    '</div><p data-lights24-timing-result></p>' +
    '<p class="muted">Lux inverse-square — point-source approximation ' +
    'on your readings; real beams are shaped and photometric limits ' +
    'are not judged here.</p>' +
    '<div class="row">' +
    numInput('luxRef', 'Lux at reference', state.luxRef, 'e.g. 100') +
    numInput('luxRefDistanceM', 'Reference distance (m)',
      state.luxRefDistanceM, 'e.g. 1') +
    numInput('luxDistanceM', 'Distance (m)', state.luxDistanceM, 'e.g. 2') +
    numInput('candela', 'Or intensity (cd)', state.candela, 'e.g. 100') +
    '</div><p data-lights24-lux-result></p>' +
    '<p class="muted">Beam drop over distance — YOUR slope % / angle ' +
    'from the manual or lamp marking only; this guide supplies no aim ' +
    'specification. Measure under manual conditions.</p>' +
    '<div class="row">' +
    numInput('beamDistanceM', 'Distance (m)', state.beamDistanceM, 'e.g. 10') +
    numInput('beamSlopePctVal', 'Your slope % (manual/marking)',
      state.beamSlopePctVal, 'manual value') +
    numInput('beamAngleDeg', 'Or your angle (° down)', state.beamAngleDeg,
      'manual value') +
    numInput('beamDropCm', 'Or measured drop (cm)', state.beamDropCm,
      'e.g. 10') +
    '</div><p data-lights24-beam-result></p></div>' +

    '<div class="card"><h3>💡 Headlamps: types, aim &amp; care</h3>' +
    noteCards(HEADLAMPS) + '</div>' +
    '<div class="card"><h3>🚦 Signal &amp; body lamps</h3>' +
    noteCards(SIGNALS) + '</div>' +
    '<div class="card"><h3>🌧️ Wipers &amp; washer</h3>' +
    noteCards(WIPERS) + '</div>' +
    '<div class="card"><h3>🪟 Visibility: demist, sensors, mirrors</h3>' +
    noteCards(VISIBILITY) + '</div>' +
    '<div class="card"><h3>🔌 Lamp circuits &amp; diagnosis</h3>' +
    noteCards(CIRCUITS) + '</div>' +
    '<div class="card"><h3>🩺 Fault checklist</h3>' + faultHtml + '</div>' +
    '<div class="card"><h3>✅ Checklist</h3>' +
    '<p class="muted">Tick what is done; ticks go into the copied ' +
    'summary.</p>' + checkHtml + '</div>' +
    '<div class="card"><h3>⚠️ Safety</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes<input type="text" maxlength="500" ' +
    'data-lights24-field="notes" value="' + esc(state.notes) +
    '" placeholder="e.g. volts at lamp, flash count, aim slope from marking"></label>' +
    '<div class="btnrow">' +
    '<button type="button" data-lights24-copy>Copy summary</button>' +
    '<button type="button" data-lights24-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-lights24-preview>' + esc(summaryText(state)) +
    '</pre></details></div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-lights24-msg]'); if (m) m.textContent = t; }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function refreshResults() {
    var amps = lampCurrentAmps(state.lampWatts, state.lampVolts);
    var watts = lampPowerWatts(state.lampVolts, state.lampAmps);
    var hotR = lampResistanceOhms(state.lampWatts, state.lampVolts);
    var total = totalLampLoad(state.lampWatts, state.lampCount,
      state.lampVolts);
    var lEl = q('[data-lights24-lamp-result]');
    if (lEl) lEl.textContent =
      'Current: ' + (amps == null ? '— enter watts + volts'
        : amps + ' A') +
      ' · Power V×I: ' + (watts == null
        ? '— enter volts + measured amps' : watts + ' W') +
      ' · Hot R: ' + (hotR == null ? '—' : hotR + ' Ω') +
      ' · Total: ' + (total == null
        ? '— enter whole lamp count' : total.label);
    var dropped = lampPowerAfterDrop(state.ratedWatts, state.ratedVolts,
      state.actualVolts);
    var dEl = q('[data-lights24-drop-result]');
    if (dEl) dEl.textContent = 'Voltage-drop effect: ' + (dropped == null
      ? '— enter rated watts/volts + measured volts at lamp ' +
        '(GENERIC—VERIFY).'
      : dropped.label);
    var series = seriesResistanceOhms(state.resistance1Ohms,
      state.resistance2Ohms);
    var parallel = parallelResistanceOhms(state.resistance1Ohms,
      state.resistance2Ohms);
    var rEl = q('[data-lights24-resistance-result]');
    if (rEl) rEl.textContent = 'Resistance: ' + (series == null
      ? '— enter resistance 1 + 2 in ohms (GENERIC—VERIFY).'
      : 'series = ' + series + ' Ω, parallel = ' + parallel +
        ' Ω (GENERIC—VERIFY).');
    var mix = washerFluidMix(state.washerTotalLitres,
      state.washerConcentratePct);
    var partsPct = washerConcentratePct(state.concentrateParts,
      state.waterParts);
    var wEl = q('[data-lights24-washer-result]');
    if (wEl) wEl.textContent = 'Washer mix: ' + (mix == null
      ? '— enter total litres + concentrate % from label'
      : mix.label) +
      (partsPct == null ? ''
        : ' Parts ratio = ' + partsPct + '% concentrate.');
    var sweep = wiperSweepFrequency(state.cyclesPerMin);
    var cyclesFromSec = wiperCyclesPerMin(state.secondsPerCycle);
    var flash = flashRatePerMin(state.flashCount, state.flashSeconds);
    var tEl = q('[data-lights24-timing-result]');
    if (tEl) tEl.textContent =
      'Wipers: ' + (sweep == null ? '— enter counted cycles/min'
        : sweep.label) +
      (cyclesFromSec == null ? ''
        : ' Timed cycle = ' + cyclesFromSec + ' cycles/min.') +
      ' Flash rate: ' + (flash == null
        ? '— enter counted flashes + timed seconds'
        : flash + ' flashes/min (allowed rate manual/local-rules ' +
          'only, GENERIC—VERIFY).');
    var lux = luxAtDistance(state.luxRef, state.luxRefDistanceM,
      state.luxDistanceM);
    var luxCd = luxFromCandela(state.candela, state.luxDistanceM);
    var xEl = q('[data-lights24-lux-result]');
    if (xEl) xEl.textContent = 'Lux: ' + (lux == null
      ? '— enter lux at reference, reference m + distance m'
      : lux + ' lux at ' + state.luxDistanceM + ' m') +
      (luxCd == null ? ''
        : ' · From candela: ' + luxCd + ' lux at ' +
          state.luxDistanceM + ' m') +
      ' (point-source approximation, GENERIC—VERIFY).';
    var beamSlope = beamDropFromSlopePct(state.beamDistanceM,
      state.beamSlopePctVal);
    var beamAngle = beamDropFromAngle(state.beamDistanceM,
      state.beamAngleDeg);
    var slopeFromDrop = beamSlopePct(state.beamDropCm,
      state.beamDistanceM);
    var bEl = q('[data-lights24-beam-result]');
    if (bEl) bEl.textContent = 'Beam drop: ' + (beamSlope == null
      ? '— enter distance m + your slope % from manual/marking'
      : beamSlope.label) +
      (beamAngle == null ? '' : ' ' + beamAngle.label) +
      (slopeFromDrop == null ? ''
        : ' Measured drop implies ' + slopeFromDrop +
          '% slope (compare with manual/marking, GENERIC—VERIFY).');
    var pre = q('[data-lights24-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  var RANGES = {
    lampWatts: [0, 2000], lampVolts: [0, 60], lampAmps: [0, 500],
    lampCount: [1, 100],
    ratedWatts: [0, 2000], ratedVolts: [0, 60], actualVolts: [0, 60],
    resistance1Ohms: [0, 100000], resistance2Ohms: [0, 100000],
    washerTotalLitres: [0, 100], washerConcentratePct: [0, 100],
    concentrateParts: [0, 1000], waterParts: [0, 1000],
    cyclesPerMin: [0, 300], secondsPerCycle: [0, 3600],
    flashCount: [0, 100000], flashSeconds: [0, 3600],
    luxRef: [0, 10000000], luxRefDistanceM: [0, 1000],
    luxDistanceM: [0, 1000], candela: [0, 100000000],
    beamDistanceM: [0, 1000], beamSlopePctVal: [0, 100],
    beamAngleDeg: [0, 45], beamDropCm: [0, 100000]
  };
  Array.prototype.forEach.call(el.querySelectorAll('[data-lights24-field]'),
    function (input) {
      input.addEventListener('input', function () {
        var field = input.getAttribute('data-lights24-field');
        if (field === 'notes') {
          state.notes = cleanText(input.value, 500);
        } else if (RANGES[field]) {
          state[field] = cleanRange(input.value, RANGES[field][0],
            RANGES[field][1]);
          if (field === 'lampCount' && state.lampCount != null &&
              Math.floor(state.lampCount) !== state.lampCount) {
            state.lampCount = null;
          }
        } else {
          return;
        }
        persist();
        refreshResults();
      });
    });

  Array.prototype.forEach.call(el.querySelectorAll('[data-lights24-check]'),
    function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-lights24-check');
        if (!CHECK_BY_ID[id]) return;
        if (box.checked) state.checks[id] = true;
        else delete state.checks[id];
        persist();
        refreshResults();
      });
    });

  var search = q('[data-lights24-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(el.querySelectorAll('[data-lights24-item]'),
      function (node) {
        var on = !!hits[node.getAttribute('data-lights24-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80) ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-lights24-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-lights24-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderLights24(el);
  });
}

var api = {
  renderLights24: renderLights24,
  HEADLAMPS: HEADLAMPS,
  SIGNALS: SIGNALS,
  WIPERS: WIPERS,
  VISIBILITY: VISIBILITY,
  CIRCUITS: CIRCUITS,
  FAULTS: FAULTS,
  CHECKS: CHECKS,
  SAFETY: SAFETY,
  LIGHTS_KEY: LIGHTS_KEY,
  TAB_ID: TAB_ID,
  ROOT_ID: ROOT_ID,
  GENERIC: GENERIC,
  lampCurrentAmps: lampCurrentAmps,
  lampPowerWatts: lampPowerWatts,
  lampResistanceOhms: lampResistanceOhms,
  lampPowerPctAtVoltage: lampPowerPctAtVoltage,
  lampPowerAfterDrop: lampPowerAfterDrop,
  totalLampLoad: totalLampLoad,
  seriesResistanceOhms: seriesResistanceOhms,
  parallelResistanceOhms: parallelResistanceOhms,
  washerFluidMix: washerFluidMix,
  washerConcentratePct: washerConcentratePct,
  wiperSweepFrequency: wiperSweepFrequency,
  wiperCyclesPerMin: wiperCyclesPerMin,
  luxAtDistance: luxAtDistance,
  luxFromCandela: luxFromCandela,
  beamDropFromSlopePct: beamDropFromSlopePct,
  beamDropFromAngle: beamDropFromAngle,
  beamSlopePct: beamSlopePct,
  flashRatePerMin: flashRatePerMin,
  sanitizeState: sanitizeState,
  searchItems: searchItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoLights24 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
