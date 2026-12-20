'use strict';
/* MecanoData comfort25 (v25) — LOCAL ONLY, no network, nothing sent.
   🪟 Comfort & body electrics generic guide (GENERIC — NOT OEM).
   Central locking, electric windows, mirrors, seats, steering
   column, horn, interior lights, 12V/USB, infotainment basics,
   parking sensors, reversing camera, heated rear screen, washer
   jets/pump, sunroof, convertible top, alarm and keyless entry
   concepts, body control module, LIN/CAN body network, parasitic
   drain and fuse/relay cross-refs, 12-fault checklist. Every
   value is GENERIC—VERIFY: fuse ratings, motor currents, heater
   resistance/power, relearn and calibration procedures, coding,
   torques and wiring only from the official manual for the exact
   car. This guide never invents an OEM specification and gives
   no instructions to defeat locks, alarms or immobilisers —
   calculators only do arithmetic on numbers the user enters,
   with generic teaching approximations labelled verify.
   SRS devices in seats/doors: specialist only, never probe.
   Parent integration: tab id comfort25, root element id
   comfort25Root, window.MecanoComfort25.renderComfort25(rootEl).
   State lives in localStorage key mecano_comfort25_v1 (this
   device only). Pure helpers first (tested in Node by
   test-comfort25.mjs); DOM rendering is defensive (guarded
   localStorage, esc() on all user text). */
(function () {

var COMFORT_KEY = 'mecano_comfort25_v1';
var TAB_ID = 'comfort25';
var ROOT_ID = 'comfort25Root';
var GENERIC = 'GENERIC — NOT OEM';

function part(id, en, darija, note) {
  return { id: id, en: en, darija: darija, note: note };
}

/* ---------------- central locking ---------------- */

var LOCKING = [
  part('lock-actuators', 'Central locking actuators concept',
    'محركات القفل المركزي',
    'GENERIC—VERIFY: each door/tailgate latch usually contains a ' +
    'small electric motor or solenoid actuator driven by a body/' +
    'door module, plus switches reporting locked/unlocked and ' +
    'door-open state. One door not locking points local ' +
    '(actuator, latch, connector, door-loom wires); all doors ' +
    'dead points to command, fuse, module or key signal. Prove ' +
    'feed, ground and command per manual wiring diagram before ' +
    'replacing a latch.'),
  part('lock-deadlock', 'Deadlock / double-locking concept (no bypass)',
    'القفل المزدوج ضد السرقة',
    'GENERIC—VERIFY: deadlocking (double-locking) additionally ' +
    'blocks the interior handles so a broken window does not ' +
    'let a thief open the door from inside; behaviour, timing ' +
    'and which fob press engages it vary by design and market. ' +
    'This guide gives no method to defeat a deadlock: a car ' +
    'stuck deadlocked, or a latch that will not release, is a ' +
    'manual/dealer/specialist recovery job with proof of ' +
    'ownership, not a wiring trick.'),
  part('lock-latch-switches', 'Latch and door-ajar switches',
    'حساسات الباب المفتوح',
    'GENERIC—VERIFY: microswitches in the latch tell the module ' +
    'door open/closed and lock position; that data drives ' +
    'interior lights, warnings, alarm arming, window drop on ' +
    'frameless doors and sleep behaviour. A door shown open ' +
    'when shut (or the reverse) can flatten the battery and ' +
    'stop locking/alarm arming. Read live switch states with ' +
    'diagnostics and test per manual; latch adjustment and ' +
    'striker position are manual data.'),
  part('lock-fob-receiver', 'Remote fob, receiver and rolling-code concept',
    'الريموت واستقبال الإشارة',
    'GENERIC—VERIFY: the fob sends a coded radio signal ' +
    '(rolling code, so a recorded signal should not replay) to ' +
    'a receiver/body module; range loss can be fob battery, ' +
    'fob damage, receiver/antenna, interference, or the car ' +
    'battery/module asleep or flat. Try the spare fob and the ' +
    'manual emergency-entry method for the exact car. Fob ' +
    'pairing/coding is manual/diagnostic-equipment only — this ' +
    'guide gives no coding or cloning procedure.'),
  part('lock-tailgate-fuel', 'Tailgate/boot and fuel-flap locking',
    'قفل الصندوق وغطاء الوقود',
    'GENERIC—VERIFY: tailgate, boot and fuel flap often lock ' +
    'with the doors but may have separate actuators, release ' +
    'buttons, soft-close motors and emergency releases described ' +
    'in the handbook. A flap or tailgate that stays locked/' +
    'unlocked while doors behave points to its own actuator, ' +
    'wiring through hinges, or a setting. Use only the manual ' +
    'emergency release; forcing trim or a flap breaks clips ' +
    'and paint.'),
  part('lock-child-safety', 'Child locks and interior-handle behaviour',
    'قفل الأطفال',
    'GENERIC—VERIFY: rear child locks (manual lever or electric) ' +
    'stop rear doors opening from inside while still opening ' +
    'from outside once unlocked. A rear door that will not open ' +
    'from inside is often the child lock, not a fault — check ' +
    'the handbook position/behaviour before stripping a door. ' +
    'Electric child-lock faults need manual switch/module ' +
    'diagnosis; never leave children locked in a car.'),
  part('lock-auto-lock', 'Drive-away auto-locking and crash unlocking concept',
    'القفل التلقائي عند التحرك',
    'GENERIC—VERIFY: many cars lock automatically above a set ' +
    'speed and unlock on key removal, door opening or after a ' +
    'crash signal; settings may be driver-selectable or coded ' +
    'by market. Judge behaviour against the handbook for the ' +
    'exact car before calling it a fault. Changing coded ' +
    'behaviour is manual/diagnostic work, and crash-unlock ' +
    'logic must never be defeated.'),
  part('lock-door-loom', 'Door hinge looms: flexing wires, water, corrosion',
    'أسلاك الباب عند المفصلة',
    'GENERIC—VERIFY: locking, window, mirror, speaker and latch ' +
    'wires flex every door opening in the hinge gaiter and ' +
    'eventually crack inside intact insulation, giving faults ' +
    'that change as the door moves. Water past window seals ' +
    'also corrodes connectors inside the door. Test while ' +
    'gently moving the gaiter, repair with correct wire and ' +
    'sealed joints per manual, and keep the vapour barrier/' +
    'membrane sealed or the door leaks into the cabin.')
];

/* ---------------- electric windows ---------------- */

var WINDOWS = [
  part('window-motor', 'Window motor concept and current draw',
    'محرك الزجاج الكهربائي',
    'GENERIC—VERIFY: a DC motor (often with integrated ' +
    'electronics/Hall sensing on modern cars) drives the ' +
    'regulator; current rises sharply if the glass binds, the ' +
    'regulator is stiff, or the motor reaches its end stop, and ' +
    'module protection may cut power. Compare measured current ' +
    'only with the manual value or a known-good matching door; ' +
    'the calculator here only compares YOUR measured amps with ' +
    'YOUR entered fuse rating.'),
  part('window-regulator', 'Regulator: cables, pulleys, guides, glass clamps',
    'ميكانيزم رفع الزجاج',
    'GENERIC—VERIFY: cable-and-pulley or scissor regulators ' +
    'guide the glass in channels; frayed cables, broken plastic ' +
    'sliders, dry/contaminated channels and loose glass clamps ' +
    'cause slow, tilted, noisy or dropped glass. A crunching ' +
    'sound means stop operating it before the cable destroys ' +
    'itself. Support the glass before unbolting anything — ' +
    'falling glass injures hands and shatters; regulator ' +
    'replacement and glass alignment are manual procedures.'),
  part('window-switches', 'Window switches and master switch pack',
    'أزرار الزجاج',
    'GENERIC—VERIFY: door switches may switch motor current ' +
    'directly on older designs or merely send a signal to a ' +
    'door/body module on newer ones, so a dead window from ' +
    'both its own switch and the master pack means different ' +
    'things by design. Liquid spills corrode switch packs. ' +
    'Prove command, feed and ground per manual diagram; do not ' +
    'bridge switch pins as a test on a module-driven system.'),
  part('window-anti-pinch', 'Anti-pinch protection concept',
    'حماية ضد انحصار الأصابع',
    'GENERIC—VERIFY: anti-pinch watches motor speed/current (or ' +
    'a seal sensor) and reverses the glass if it meets an ' +
    'obstruction during one-touch closing. Stiff channels, ice, ' +
    'a misaligned glass or lost calibration can cause false ' +
    'reversals; a system that never reverses is a safety fault. ' +
    'Never test anti-pinch with fingers or body parts — the ' +
    'manual test method and relearn procedure for the exact ' +
    'car only.'),
  part('window-one-touch-relearn', 'One-touch operation and relearn concept',
    'الفتح بلمسة واحدة وإعادة التعلم',
    'GENERIC—VERIFY: one-touch up/down needs the module to know ' +
    'glass end positions, learned by a manual-defined ' +
    'initialisation after battery disconnect, motor/regulator ' +
    'replacement or a fault. Lost one-touch with manual hold-' +
    'to-move still working often means relearn needed, not a ' +
    'new motor. The exact switch sequence, timing and ' +
    'conditions are handbook/manual data for the exact car — ' +
    'this guide invents no sequence.'),
  part('window-drop-frameless', 'Frameless-door glass drop on opening',
    'هبوط الزجاج عند فتح الباب',
    'GENERIC—VERIFY: frameless doors drop the glass a little ' +
    'when the handle is pulled so it clears the roof seal, then ' +
    'raise it after closing. No drop, late drop or glass ' +
    'catching the seal points to latch/handle switch, module ' +
    'coding, lost calibration or a slow regulator. Forcing the ' +
    'door against raised glass damages seals and glass edges; ' +
    'calibration is manual/diagnostic work.'),
  part('window-rear-child', 'Rear window isolator / child switch',
    'زر منع الزجاج الخلفي',
    'GENERIC—VERIFY: the driver master pack often has an ' +
    'isolator that disables rear door switches while the driver ' +
    'can still operate them. Rear windows dead only from their ' +
    'own switches is usually that isolator, not wiring. Check ' +
    'the handbook behaviour first; a faulty isolator switch is ' +
    'proved per manual before replacing packs or modules.'),
  part('window-slow-stiff', 'Slow window: voltage, friction, cold and seals',
    'الزجاج البطيء',
    'GENERIC—VERIFY: slow movement can be low supply voltage, ' +
    'voltage drop in feed/ground, stiff/dirty channels, swollen ' +
    'seals, regulator wear or a weak motor, and cold thickens ' +
    'grease and stiffens rubber. Compare doors, measure voltage ' +
    'at the motor while running, and measure current against ' +
    'manual/known-good values. Lubricants only where the manual ' +
    'allows — the wrong spray swells seals and collects grit.'),
  part('window-sunroof-cross', 'Window faults vs module sleep and battery state',
    'الزجاج وحالة البطارية',
    'GENERIC—VERIFY: windows may be inhibited with ignition ' +
    'off after a timed run-on period, with a door open, or at ' +
    'low battery voltage to protect starting. A window that ' +
    'works with the engine running but not after standing ' +
    'points at battery/charge state or parasitic drain (see ' +
    'start23), not the motor. Manual describes run-on logic ' +
    'and voltage thresholds for the exact car.')
];

/* ---------------- mirrors, seats, column ---------------- */

var MIRRORS_SEATS = [
  part('mirror-adjust', 'Electric mirror adjustment motors',
    'تعديل المرايات الكهربائي',
    'GENERIC—VERIFY: small motors behind the glass move it in ' +
    'two axes under switch/module control, sometimes with ' +
    'position memory. One axis dead points to that motor/gear ' +
    'or its wiring; a whole mirror dead points to door loom, ' +
    'module feed or connector. Do not force glass by hand on a ' +
    'motorised unit unless the manual allows it — gears strip. ' +
    'Replacement glass type and coding are manual/parts data.'),
  part('mirror-fold', 'Power-folding mirrors concept',
    'طي المرايات الكهربائي',
    'GENERIC—VERIFY: fold motors in the mirror housing may fold ' +
    'on locking, by switch, or both, with auto-unfold by speed ' +
    'on some cars. A mirror that folds but will not unfold, ' +
    'clicks, or sits at a wrong angle after a knock can have ' +
    'gear, limit-switch, coding or calibration faults. Ice can ' +
    'stall folding — do not force it. Manual procedure for ' +
    'manual folding override and for re-syncing position.'),
  part('mirror-heated-indicator', 'Heated mirrors and mirror indicators',
    'تسخين المرايات وسينيال المراية',
    'GENERIC—VERIFY: mirror heater elements usually run with ' +
    'the rear demister on a timer; mirror indicators are ' +
    'usually LED strips in the housing. One mirror cold or its ' +
    'indicator out while the other works points local (element, ' +
    'LED strip, connector, door wiring); both cold points to ' +
    'switch, relay, fuse or module timer. Heater power maths ' +
    'here uses only YOUR entered volts and resistance; element ' +
    'values and timer logic are manual data.'),
  part('seat-manual-electric', 'Manual vs electric seat adjustment',
    'تعديل المقاعد يدوي وكهربائي',
    'GENERIC—VERIFY: electric seats use motors and gearboxes/' +
    'cables for slide, height, tilt and recline, switched ' +
    'directly or via a seat module, sometimes inhibited unless ' +
    'ignition/door conditions are met. One movement dead points ' +
    'to its motor/switch/cable; all dead points to fuse, feed, ' +
    'ground or module. Keep hands clear of runners, and follow ' +
    'manual SRS precautions before unbolting any seat.'),
  part('seat-heated', 'Heated seats: elements, thermostat, PWM control',
    'تسخين المقاعد',
    'GENERIC—VERIFY: heating mats in cushion and backrest are ' +
    'controlled by a switch/module, often pulse-width modulated ' +
    'with temperature sensing, so average current varies with ' +
    'setting. One seat cold points to element open-circuit, ' +
    'connector under the seat, or its control; a hot spot or ' +
    'burning smell means switch off and investigate — damaged ' +
    'elements can scorch trim. Resistance/power checks only ' +
    'against manual values; the calculator does V²/R arithmetic ' +
    'on your numbers.'),
  part('seat-memory', 'Seat/mirror memory concept',
    'ذاكرة المقاعد والمرايات',
    'GENERIC—VERIFY: memory systems store motor positions ' +
    '(counted by Hall sensors/potentiometers) for seat, mirrors ' +
    'and sometimes column, recalled by button or key. Lost ' +
    'memory after battery disconnect, a seat that stops short, ' +
    'or recall moving the wrong way points to position-sensor, ' +
    'calibration or module faults. Initialisation and coding ' +
    'are manual/diagnostic procedures; never let recall trap ' +
    'occupants or crush objects behind the seat.'),
  part('seat-srs-warning', 'SRS in seats and doors: specialist only',
    'الوسائد الهوائية في المقاعد والأبواب',
    'GENERIC—VERIFY: seats and doors can contain side airbags, ' +
    'belt pretensioners, occupancy/weight sensors and their ' +
    'yellow SRS wiring. Never probe, meter, power or repair ' +
    'SRS circuits, never fit seat covers that block a seat ' +
    'airbag, and follow the manual power-down procedure before ' +
    'seat/door work near them. SRS faults, deployment and ' +
    'component replacement are specialist/manual work only.'),
  part('column-adjust', 'Steering column adjustment (manual/electric)',
    'تعديل عمود المقود',
    'GENERIC—VERIFY: columns adjust for reach and rake by lever ' +
    'or electric motors, sometimes with memory and easy-entry ' +
    'movement. Play, clunks, a column that will not lock, or ' +
    'electric movement stopping short are safety-relevant: ' +
    'check the lock lever fully engages and have play ' +
    'investigated. Column work near the airbag, clock spring ' +
    'and steering-angle sensor is manual/specialist territory; ' +
    'angle-sensor calibration may be needed afterwards.'),
  part('seat-ventilation-massage', 'Ventilated / massage seats concept',
    'تهوية وتدليك المقاعد',
    'GENERIC—VERIFY: ventilated seats blow air through ' +
    'perforated trim with small fans; massage seats cycle air ' +
    'bladders with a pump and valves. Weak airflow can be ' +
    'blocked perforations, a failed fan, or a setting/timer; ' +
    'pump noise with no massage points to hoses/bladders. ' +
    'These systems share seat modules and SRS precautions — ' +
    'manual diagnosis only, and keep liquids out of perforated ' +
    'trim and electronics.'),
  part('mirror-seat-dip-reverse', 'Mirror dip in reverse and puddle lamps',
    'نزول المراية عند الرجوع',
    'GENERIC—VERIFY: some cars dip the passenger mirror in ' +
    'reverse (selector position and coding dependent) and light ' +
    'puddle lamps under mirrors/handles on unlocking. Wrong ' +
    'behaviour is often a selector switch position, a stored ' +
    'memory position, or coding, not a motor fault. Judge ' +
    'against the handbook, set/store positions by its method, ' +
    'and treat lamp faults as local LED/feed/ground checks ' +
    'per manual.')
];

/* ---------------- cabin electrics ---------------- */

var CABIN = [
  part('cabin-horn', 'Horn: switch, clock spring, relay, dual tones',
    'الكلاكسون',
    'GENERIC—VERIFY: the horn button usually signals through ' +
    'the clock spring to a relay/module driving one or two ' +
    'horns; a weak single tone suggests one horn down, poor ' +
    'ground or low voltage, while silence suggests fuse, relay, ' +
    'switch/clock-spring or both horns. The horn is a safety ' +
    'device — repair promptly. Airbag/clock-spring work is ' +
    'manual/specialist only; test horns per manual without ' +
    'deafening neighbours.'),
  part('cabin-interior-lights', 'Interior lights: courtesy, map, boot, glovebox',
    'أضواء الداخل',
    'GENERIC—VERIFY: courtesy lamps are module-timed and often ' +
    'PWM-dimmed, switched by latch switches and settings; boot ' +
    'and glovebox lamps should switch off when closed. A lamp ' +
    'staying on flattens the battery (parasitic drain, see ' +
    'start23); one never working can be bulb/LED, latch switch, ' +
    'module output or a setting. Manual for module logic, ' +
    'timers and fuse allocation; also cross-ref lights24.'),
  part('cabin-12v-socket', '12V accessory socket concept',
    'منفذ 12 فولت',
    'GENERIC—VERIFY: the 12V socket is fused and may be live ' +
    'only with ignition/accessory, timed after switch-off, or ' +
    'permanently live by design. No power points to its fuse, ' +
    'a bent centre contact, or a plug not seating; a blown ' +
    'fuse after plugging in an accessory means that accessory ' +
    'overloaded or shorted the circuit. Socket rating and fuse ' +
    'are manual data — never uprate the fuse for a bigger load.'),
  part('cabin-usb', 'USB ports: charging vs data, power limits',
    'منافذ USB',
    'GENERIC—VERIFY: USB ports may be charge-only or data/' +
    'media ports, with limited current that varies by design; ' +
    'slow charging can be cable quality, port limit, phone ' +
    'demand or a failing port/module. Data ports that stop ' +
    'recognising devices can need manual-defined resets or ' +
    'software. Do not force damaged connectors, keep liquids ' +
    'out, and never open a head unit to chase a USB fault ' +
    'without manual procedure.'),
  part('cabin-infotainment', 'Infotainment basics concept (no coding)',
    'نظام الترفيه والشاشة',
    'GENERIC—VERIFY: head unit, display, amplifier, speakers, ' +
    'microphone, GPS antenna and phone integration form a ' +
    'networked system; faults range from settings/mute/fader ' +
    'and phone pairing to module, antenna, speaker wiring and ' +
    'software. Start with handbook settings, sources and a ' +
    'manual-defined reset. This guide gives no coding, ' +
    'component-protection or anti-theft procedure — module ' +
    'replacement/coding is manual/dealer work.'),
  part('cabin-speakers', 'Speakers and amplifier concept',
    'السماعات والمضخم',
    'GENERIC—VERIFY: door speakers live in wet, vibrating doors ' +
    'and fail by water, torn cones and corroded terminals; one ' +
    'speaker out points local, all sound out points to head ' +
    'unit, amplifier, mute/phone logic or power/ground. Check ' +
    'balance/fader first. Door trim removal near SRS and vapour ' +
    'barriers follows the manual; speaker impedance and wiring ' +
    'are manual/parts data.'),
  part('cabin-climate-controls', 'Climate control panel and flap motors concept',
    'لوحة التكييف ومحركات البوابات',
    'GENERIC—VERIFY: heater/air-conditioning panels command ' +
    'blend/distribution flap motors, blower control and sensors; ' +
    'one side hot/cold, clicking behind the dash, or air stuck ' +
    'at one outlet points to flap motor, linkage or sensor ' +
    'faults rather than refrigerant. Basic settings/calibration ' +
    'after motor or battery work are manual/diagnostic ' +
    'procedures. Refrigerant work itself is specialist-only.'),
  part('cabin-heated-rear-screen', 'Heated rear screen concept',
    'الزجاج الخلفي المسخن',
    'GENERIC—VERIFY: printed grid tracks on the rear glass draw ' +
    'heavy current via relay/timer, often sharing the switch ' +
    'with heated mirrors and sometimes the aerial. Bands that ' +
    'stay misted mean broken tracks; whole grid cold means ' +
    'switch, relay, fuse, feed, ground or tailgate hinge wiring. ' +
    'Repair paints only where the manual allows; measure feeds ' +
    'under load and use V²/R maths only on your entered numbers.'),
  part('cabin-washer-jets-pump', 'Washer jets and pump (body side)',
    'فوهات ومضخة رش الماء',
    'GENERIC—VERIFY: the washer pump(s), bottle, hoses and jets ' +
    'serve front/rear screens and sometimes headlamps; pump ' +
    'humming with no spray means empty bottle, blockage, split ' +
    'hose or frozen fluid, while silence means fuse, switch/' +
    'module or pump. Heated jets only prevent nozzle freezing. ' +
    'Full wiper/washer detail is in lights24; access, pump ' +
    'allocation and jet adjustment method are manual data.')
];

/* ---------------- body systems & networks ---------------- */

var BODY = [
  part('body-parking-sensors', 'Parking sensors concept',
    'حساسات الركن',
    'GENERIC—VERIFY: ultrasonic sensors in the bumpers measure ' +
    'echo time to obstacles and warn by tone/display, usually ' +
    'active in reverse and at low speed, muted with a trailer ' +
    'connected. Dirt, ice, paint, a pushed-in sensor or bumper ' +
    'damage causes false warnings; a dead sensor may disable ' +
    'the system with a fault message. Sensors are aids, not a ' +
    'substitute for looking. Coding/calibration after bumper ' +
    'or sensor work is manual/diagnostic work.'),
  part('body-reversing-camera', 'Reversing camera concept',
    'كاميرا الرجوع للخلف',
    'GENERIC—VERIFY: the camera wakes with reverse selection ' +
    'and may show guide lines that move with steering angle; a ' +
    'dirty lens, water in the housing, tailgate hinge wiring, ' +
    'or display/module faults cause blank, foggy or flickering ' +
    'images. Clean the lens with a soft cloth only. Camera ' +
    'replacement may need calibration/coding per manual, and ' +
    'the camera never replaces mirrors and looking behind.'),
  part('body-rain-light-cross', 'Rain/light sensors: cross-ref lights24',
    'حساسات المطر والضوء',
    'GENERIC—VERIFY: rain and light sensors (often combined at ' +
    'the windscreen) drive auto wipers/lights and need correct ' +
    'gel-pad coupling and calibration after glass work. Full ' +
    'detail is in lights24 — this entry is only a cross-' +
    'reference. Judge auto behaviour against the handbook and ' +
    'treat calibration/coding as manual/diagnostic work for ' +
    'the exact car.'),
  part('body-sunroof', 'Sunroof / panoramic roof concept',
    'فتحة السقف',
    'GENERIC—VERIFY: sunroofs slide/tilt by motor and cables ' +
    'with anti-pinch, drain tubes at the corners, and seals ' +
    'that must stay clean; blocked drains leak into headlining ' +
    'and pillars and can corrode modules below. Slow, tilted ' +
    'or noisy movement means stop and investigate before cables ' +
    'break. Initialisation after battery/motor work, drain ' +
    'cleaning method and seal care are manual procedures; ' +
    'never force a stuck roof.'),
  part('body-convertible', 'Convertible top concept (brief)',
    'السقف القابل للطي',
    'GENERIC—VERIFY: folding tops sequence latches, motors/' +
    'hydraulics, flaps and windows under module control with ' +
    'many position switches; a stop mid-cycle is usually the ' +
    'module protecting the mechanism after a switch, voltage, ' +
    'hydraulic or obstruction fault. Operate only as the ' +
    'handbook directs, keep hands clear of linkages, and use ' +
    'only the manual emergency-closing procedure. Hydraulic ' +
    'and alignment work is specialist/manual territory.'),
  part('body-alarm', 'Alarm concept (no bypass)',
    'نظام الإنذار',
    'GENERIC—VERIFY: the alarm monitors doors, bonnet, boot, ' +
    'interior movement/tilt (where fitted) and siren backup ' +
    'battery, arming with locking. False alarms often come ' +
    'from a latch switch, interior sensor triggered by movement/' +
    'insects, low car battery, or a failing siren battery. This ' +
    'guide gives no method to defeat an alarm or immobiliser: ' +
    'diagnosis and component coding are manual/dealer/specialist ' +
    'work with proof of ownership.'),
  part('body-keyless-cross', 'Keyless entry/start concept: cross-ref keys19',
    'الدخول بدون مفتاح',
    'GENERIC—VERIFY: keyless systems detect the fob near the ' +
    'car by antennas, then allow handle unlocking and push-' +
    'button start only with valid coded responses. Dead fob ' +
    'battery, interference, antenna/module faults or a flat car ' +
    'battery cause no-entry/no-start; the handbook emergency ' +
    'method for the exact car applies. Full key detail is in ' +
    'keys19. No coding, cloning or defeat procedure is given ' +
    'here — manual/dealer/specialist only.'),
  part('body-bcm', 'Body control module (BCM) concept',
    'وحدة التحكم في الهيكل BCM',
    'GENERIC—VERIFY: the BCM (body computer) typically commands ' +
    'locking, windows, lights, wipers, alarm and interior ' +
    'functions, reads switches/sensors, protects outputs ' +
    'electronically and logs faults. Multiple unrelated body ' +
    'faults together suggest BCM power/ground, water ingress, ' +
    'network or coding issues rather than many failed parts. ' +
    'Prove powers, grounds and inputs per manual before ' +
    'condemning a module; replacement needs coding per manual.'),
  part('body-lin-can', 'LIN / CAN body network concept',
    'شبكة LIN و CAN في الهيكل',
    'GENERIC—VERIFY: door/seat modules often talk to the BCM ' +
    'over LIN (single-wire, slower, master/slave) while major ' +
    'modules share CAN (twisted pair, faster); a short, open, ' +
    'water in a connector or one faulty module can silence a ' +
    'whole branch. Symptoms follow the network branch, not ' +
    'one function. Network testing, termination checks and ' +
    'coding are manual/diagnostic procedures — never bridge ' +
    'network wires as a test.'),
  part('body-drain-fuse-cross', 'Parasitic drain, fuses and relays: cross-refs',
    'استهلاك البطارية والفيوزات',
    'GENERIC—VERIFY: a body module, lamp, boot/glovebox light ' +
    'or accessory staying awake causes parasitic (key-off) ' +
    'drain and a flat battery after standing — full method is ' +
    'in start23, and the budget calculator here only turns ' +
    'YOUR mA and hours into amp-hours. Body circuits are fused ' +
    'per function/side and switched by relays or module ' +
    'outputs: test fuses under load, never uprate a rating, ' +
    'and take fuse allocation/ratings from the manual.')
];

/* ---------------- fault checklist (12) ---------------- */

function fault(id, en, darija, cause, next) {
  return { id: id, en: en, darija: darija, cause: cause, next: next };
}

var FAULTS = [
  fault('fault-one-door-no-lock', 'One door does not lock/unlock',
    'باب واحد ما كيقفلش',
    'Likely local: latch actuator, latch switches, connector, ' +
    'door-loom wires in the hinge gaiter (generic).',
    'Compare lock/ajar live data if available, test while ' +
    'gently moving the gaiter, then prove feed/ground/command ' +
    'at the latch per manual diagram.'),
  fault('fault-no-central-locking', 'No central locking at all',
    'القفل المركزي واقف كامل',
    'Likely common cause: fob/receiver, fuse, BCM power/ground, ' +
    'flat car battery, or a door shown open inhibiting locking ' +
    '(generic).',
    'Try spare fob and interior lock switch, check battery ' +
    'state and door-ajar warnings, test fuses under load, read ' +
    'fault codes before replacing parts.'),
  fault('fault-window-dead', 'One window completely dead',
    'زجاج واحد واقف كامل',
    'Likely its motor/module, switch command, door-loom feed/' +
    'ground, regulator jam tripping protection, or isolator ' +
    'for rear windows (generic).',
    'Check isolator and other windows, listen for motor/relay ' +
    'attempt, measure feed/ground/command at the door per ' +
    'manual; support glass before stripping.'),
  fault('fault-window-slow-reverses', 'Window slow or reverses when closing',
    'الزجاج بطيء ولا كيرجع',
    'Likely friction (channels/seals/regulator), low voltage or ' +
    'voltage drop, weak motor, or anti-pinch false-triggering ' +
    'from stiffness/lost calibration (generic).',
    'Compare doors, measure voltage and current while running ' +
    'against manual/known-good, inspect channels/regulator; ' +
    'relearn only by the manual procedure. Never test ' +
    'anti-pinch with fingers.'),
  fault('fault-one-touch-lost', 'One-touch lost after battery disconnect',
    'ضاعت اللمسة الواحدة',
    'Likely end-position calibration lost, a stored fault, or ' +
    'switch/module issue if hold-to-move also fails (generic).',
    'Confirm hold-to-move works both ways, then perform the ' +
    'handbook/manual initialisation for the exact car; read ' +
    'codes if it will not learn.'),
  fault('fault-mirror-dead', 'Mirror adjustment/fold/heating dead',
    'المراية واقفة',
    'Likely local motor/element/LED, connector or door-loom ' +
    'wires if one mirror/one function; switch/module/fuse if ' +
    'both mirrors (generic).',
    'Map exactly which functions fail on which side, check ' +
    'demister timer logic in handbook, prove feed/ground at ' +
    'the mirror per manual.'),
  fault('fault-seat-no-move', 'Electric seat will not move',
    'المقعد الكهربائي ما كيتحركش',
    'Likely fuse/feed/ground/module inhibit if all movements; ' +
    'one motor/switch/cable/gearbox if a single movement; ' +
    'obstruction in runners (generic).',
    'Check for objects under/behind seat, try each movement, ' +
    'test fuse under load, read codes; follow manual SRS ' +
    'precautions before unbolting the seat.'),
  fault('fault-heated-seat-cold', 'Heated seat cold (or hot spot)',
    'تسخين المقعد بارد ولا سخون بزاف',
    'Likely open element, under-seat connector, switch/module ' +
    'or PWM control fault; a hot spot suggests damaged element ' +
    '(generic).',
    'Switch off immediately for hot spot/smell. Compare seats, ' +
    'check connectors visually, measure element resistance ' +
    'only against manual values with SRS precautions.'),
  fault('fault-horn-weak-silent', 'Horn weak, single-tone or silent',
    'الكلاكسون ضعيف ولا ساكت',
    'Likely one horn failed, corroded ground/connector, low ' +
    'voltage, or fuse/relay/switch/clock-spring if silent ' +
    '(generic).',
    'Check other clock-spring functions, test fuse/relay and ' +
    'feed/ground at horns per manual; airbag/clock-spring ' +
    'work is specialist only.'),
  fault('fault-socket-usb-dead', '12V socket / USB port no power',
    'منفذ الكهرباء ما خدامش',
    'Likely blown fuse from an accessory overload/short, ' +
    'ignition/timer logic, damaged contacts/cable, or port/' +
    'module fault (generic).',
    'Confirm ignition state per handbook, try a known-good ' +
    'plug/cable, test the fuse under load; never uprate the ' +
    'fuse rating.'),
  fault('fault-parking-camera', 'Parking sensors false alarm / camera blank',
    'حساسات الركن ولا الكاميرا خاسرين',
    'Likely dirt/ice/paint on sensors, pushed-in or damaged ' +
    'sensor, dirty/wet camera lens, hinge wiring, trailer ' +
    'muting, or module/display fault (generic).',
    'Clean sensors/lens gently, inspect bumper and tailgate ' +
    'wiring, check handbook logic and fault messages; ' +
    'calibration/coding per manual after replacement.'),
  fault('fault-battery-flat-standing', 'Battery flat after standing (body drain)',
    'البطارية كتفرغ والسيارة واقفة',
    'Likely parasitic drain: module not sleeping, boot/glovebox/' +
    'interior lamp on, latch switch lying, accessory or alarm/' +
    'siren fault (generic).',
    'Follow start23 sleep/drain method, budget YOUR measured ' +
    'mA over hours with the calculator, and isolate circuits ' +
    'only by the manual method.')
];

/* ---------------- checklist (persisted, 12) ---------------- */

function check(id, en, darija) {
  return { id: id, en: en, darija: darija };
}

var CHECKS = [
  check('check-locking-all-doors', 'Locking proved: every door, tailgate, fuel flap',
    'القفل متفحص في جميع الأبواب'),
  check('check-ajar-warnings', 'Door-ajar warnings and interior lights behave',
    'تحذيرات الأبواب وأضواء الداخل مزيانة'),
  check('check-windows-antipinch', 'Windows: full travel, one-touch, anti-pinch status noted',
    'الزجاج واللمسة الواحدة متفحصين'),
  check('check-mirrors', 'Mirrors: adjust, fold, heat, indicators checked',
    'المرايات متفحصة كاملة'),
  check('check-seats', 'Seats: movements, heating, memory checked (SRS untouched)',
    'المقاعد متفحصة بلا مساس بالوسائد'),
  check('check-column-horn', 'Column locks solid; horn strong both tones',
    'المقود مقفل والكلاكسون قوي'),
  check('check-sockets-usb', '12V socket and USB ports tested with known-good plug/cable',
    'المنافذ متجربة'),
  check('check-heated-screen-mirrors', 'Heated rear screen clears evenly; mirrors warm',
    'الزجاج الخلفي المسخن متجرب'),
  check('check-parking-camera', 'Parking sensors + reversing camera tested, lenses clean',
    'حساسات الركن والكاميرا متجربة'),
  check('check-sunroof-drains', 'Sunroof/top operation + drains/seals inspected',
    'فتحة السقف والمصارف متفحصة'),
  check('check-fuses-feeds-grounds', 'Fuses tested under load; feeds/grounds voltage-dropped',
    'الفيوزات والأرضي متقاسين تحت الحمل'),
  check('check-sleep-drain', 'Modules sleep; key-off drain within manual value',
    'الوحدات كتنعس والاستهلاك في حدود الدليل')
];

/* ---------------- safety ---------------- */

var SAFETY = [
  { id: 'safety-generic', darija: 'الحدود والإجراءات غير من الدليل الرسمي',
    en: 'Fuse ratings, motor currents, heater resistance/power, ' +
      'relearn/calibration procedures, coding, torques and wiring ' +
      'only from the official manual for the exact car — this ' +
      'guide is GENERIC—VERIFY, not OEM.' },
  { id: 'safety-srs', darija: 'الوسائد الهوائية غير للمتخصصين',
    en: 'SRS airbags/pretensioners/sensors in seats, doors and ' +
      'column: specialist only, never probe, meter, power or ' +
      'repair SRS wiring, and follow the manual power-down ' +
      'procedure before seat/door/column work near them.' },
  { id: 'safety-anti-pinch', darija: 'ما تجربش الحماية بصبعانك',
    en: 'Never test window/sunroof anti-pinch with fingers or ' +
      'body parts, keep children and pets clear of closing ' +
      'glass/roofs/tops, and never leave children locked in a ' +
      'car or able to operate windows unsupervised.' },
  { id: 'safety-no-bypass', darija: 'ماكاينش تجاوز للقفل ولا الإنذار',
    en: 'No instructions are given to defeat deadlocks, alarms, ' +
      'immobilisers or keyless systems. Stuck locks and alarm/' +
      'key faults are manual/dealer/specialist recovery with ' +
      'proof of ownership.' },
  { id: 'safety-battery-disconnect', darija: 'فصل البطارية يقدر يمسح التعلم',
    en: 'Battery disconnect can lose window/seat/sunroof ' +
      'calibration, clock/radio settings and module adaptations, ' +
      'and some cars need a defined power-down/wait and ' +
      'relearns afterwards — manual procedure only, and never ' +
      'disconnect with systems mid-cycle.' },
  { id: 'safety-glass-regulator', darija: 'دعم الزجاج قبل ما تحل',
    en: 'Support door glass before unbolting regulators/clamps: ' +
      'falling glass injures hands and shatters. Keep hands ' +
      'clear of regulators, seat runners, column motors and ' +
      'convertible linkages while a helper operates them.' },
  { id: 'safety-heated-elements', darija: 'السخونية الزايدة خطر',
    en: 'A heated seat/screen/mirror with a hot spot, burning ' +
      'smell, smoke or melted connector: switch off at once and ' +
      'do not reuse until repaired per manual. Never uprate a ' +
      'fuse to keep a heater or motor running.' },
  { id: 'safety-module-outputs', darija: 'ما توصلش مخرجات الوحدة بالبطارية',
    en: 'Never bridge BCM/door-module outputs to battery, never ' +
      'bridge LIN/CAN wires, and never apply power to a motor/' +
      'actuator circuit until the manual diagram proves it is ' +
      'safe for that design — module damage is expensive and ' +
      'can create fire risk.' }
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

/* motorFuseVerdict(motorAmps, fuseAmps) -> compares a USER-
   MEASURED motor current with a USER-ENTERED fuse rating (from
   the manual/fusebox legend). Arithmetic/verdict only: it does
   not recommend a fuse rating, and starting/stall surges,
   wiring capacity and module protection are manual data.
   Null junk/negative/zero fuse/absurd. */
function motorFuseVerdict(motorAmps, fuseAmps) {
  var m = parseNum(motorAmps), f = parseNum(fuseAmps);
  if (m == null || f == null) return null;
  if (m < 0 || m > 500 || f <= 0 || f > 500) return null;
  var loadPct = round1(m / f * 100);
  var headroom = round2(f - m);
  var verdict = m > f
    ? 'ABOVE your entered fuse rating — expect the fuse/' +
      'protection to operate; find the overload/short per ' +
      'manual, never uprate the fuse'
    : (m === f
      ? 'AT your entered fuse rating — no headroom; starting/' +
        'stall surge may operate it, check against manual data'
      : 'below your entered fuse rating (running current only; ' +
        'starting/stall surge and correct rating are manual data)');
  return {
    motorAmps: round2(m), fuseAmps: round2(f),
    headroomAmps: headroom, loadPct: loadPct, verdict: verdict,
    label: 'Motor ' + round2(m) + ' A vs your entered fuse ' +
      round2(f) + ' A = ' + loadPct + '% of rating, headroom ' +
      headroom + ' A: ' + verdict + ' (GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* motorPowerWatts(volts, amps) -> P = V x I, USER-ENTERED.
   Null junk/negative/absurd. */
function motorPowerWatts(volts, amps) {
  var v = parseNum(volts), a = parseNum(amps);
  if (v == null || a == null) return null;
  if (v < 0 || v > 60 || a < 0 || a > 500) return null;
  return round1(v * a);
}

/* heaterPowerFromResistance(volts, resistanceOhms) -> heated
   seat/screen/mirror element: P = V^2 / R and I = V / R from
   USER-ENTERED volts and resistance. Correct element
   resistance/power are manual data; PWM control changes
   average power. Null junk/zero resistance/absurd. */
function heaterPowerFromResistance(volts, resistanceOhms) {
  var v = parseNum(volts), r = parseNum(resistanceOhms);
  if (v == null || r == null) return null;
  if (v < 0 || v > 60 || r <= 0 || r > 100000) return null;
  var amps = round2(v / r);
  var watts = round1(v * v / r);
  return {
    volts: round2(v), resistanceOhms: round3(r),
    currentAmps: amps, powerWatts: watts,
    label: 'Heater at your entered ' + round2(v) + ' V and ' +
      round3(r) + ' Ω: I = V/R = ' + amps + ' A, P = V²/R = ' +
      watts + ' W (full-on arithmetic; PWM/thermostat average ' +
      'and correct element values are manual data, ' +
      'GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* heaterResistanceFromPower(volts, watts) -> R = V^2 / P implied
   by a USER-ENTERED rating. Null junk/zero watts/absurd. */
function heaterResistanceFromPower(volts, watts) {
  var v = parseNum(volts), w = parseNum(watts);
  if (v == null || w == null) return null;
  if (v <= 0 || v > 60 || w <= 0 || w > 5000) return null;
  return round3(v * v / w);
}

/* voltageDropBody(amps, resistanceOhms, supplyVolts) -> drop
   V = I x R in a feed/ground segment, volts remaining at the
   load and drop percent, all from USER-ENTERED numbers.
   Allowed drop is manual data, not judged. Supply may be
   omitted (pass null) for drop only. Null junk/absurd, or
   drop exceeding entered supply. */
function voltageDropBody(amps, resistanceOhms, supplyVolts) {
  var a = parseNum(amps), r = parseNum(resistanceOhms);
  if (a == null || r == null) return null;
  if (a < 0 || a > 500 || r < 0 || r > 100000) return null;
  var drop = round3(a * r);
  var supply = (supplyVolts == null || supplyVolts === '')
    ? null : parseNum(supplyVolts);
  if (supplyVolts != null && supplyVolts !== '' && supply == null) {
    return null;
  }
  if (supply != null && (supply <= 0 || supply > 60 || drop > supply)) {
    return null;
  }
  var remaining = supply == null ? null : round3(supply - drop);
  var dropPct = supply == null ? null : round1(drop / supply * 100);
  return {
    amps: round2(a), resistanceOhms: round3(r), dropVolts: drop,
    supplyVolts: supply == null ? null : round2(supply),
    remainingVolts: remaining, dropPct: dropPct,
    label: 'Voltage drop: ' + round2(a) + ' A x ' + round3(r) +
      ' Ω = ' + drop + ' V' + (supply == null ? ''
        : ' of your entered ' + round2(supply) + ' V supply (' +
          dropPct + '%), leaving ' + remaining + ' V at the load') +
      ' (measure drops under load segment by segment; allowed ' +
      'drop is manual data, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* parasiticDrainBudget(milliAmps, hours) -> charge used:
   Ah = (mA / 1000) x hours, USER-ENTERED drain and time.
   Simple variant; full sleep/drain method and allowed drain
   are in start23/manual. Null junk/negative/absurd. */
function parasiticDrainBudget(milliAmps, hours) {
  var ma = parseNum(milliAmps), h = parseNum(hours);
  if (ma == null || h == null) return null;
  if (ma < 0 || ma > 100000 || h < 0 || h > 100000) return null;
  var ah = round3(ma / 1000 * h);
  return {
    milliAmps: round2(ma), hours: round2(h), ampHours: ah,
    label: 'Parasitic drain budget: your entered ' + round2(ma) +
      ' mA for ' + round2(h) + ' h uses ' + ah + ' Ah ' +
      '(arithmetic only; allowed drain and battery capacity/' +
      'reserve are manual/start23 data, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* parasiticDrainHours(milliAmps, ampHoursBudget) -> hours to
   consume a USER-ENTERED Ah budget at a USER-ENTERED drain.
   Null junk/zero drain/absurd. */
function parasiticDrainHours(milliAmps, ampHoursBudget) {
  var ma = parseNum(milliAmps), ah = parseNum(ampHoursBudget);
  if (ma == null || ah == null) return null;
  if (ma <= 0 || ma > 100000 || ah < 0 || ah > 10000) return null;
  return round1(ah / (ma / 1000));
}

/* relayCoilCurrent(volts, coilOhms) -> I = V / R and coil power
   for a USER-ENTERED relay coil. Correct coil resistance and
   suppression (diode/resistor) are manual/parts data; module
   drivers can be damaged by wrong relays. Null junk/absurd. */
function relayCoilCurrent(volts, coilOhms) {
  var v = parseNum(volts), r = parseNum(coilOhms);
  if (v == null || r == null) return null;
  if (v < 0 || v > 60 || r <= 0 || r > 100000) return null;
  var amps = round3(v / r);
  var watts = round2(v * v / r);
  return {
    volts: round2(v), coilOhms: round2(r),
    currentAmps: amps, currentMilliAmps: round1(amps * 1000),
    powerWatts: watts,
    label: 'Relay coil at your entered ' + round2(v) + ' V and ' +
      round2(r) + ' Ω: I = V/R = ' + amps + ' A (' +
      round1(amps * 1000) + ' mA), ' + watts + ' W (correct ' +
      'coil/suppression is manual/parts data, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* dutyCycle(onSeconds, cycleSeconds) -> duty percent from
   USER-ENTERED on-time and total cycle time (PWM heaters,
   intermittent motors). Null junk/on>cycle/absurd. */
function dutyCycle(onSeconds, cycleSeconds) {
  var on = parseNum(onSeconds), cyc = parseNum(cycleSeconds);
  if (on == null || cyc == null) return null;
  if (on < 0 || cyc <= 0 || on > cyc || cyc > 100000) return null;
  var pct = round1(on / cyc * 100);
  return {
    onSeconds: round3(on), cycleSeconds: round3(cyc),
    dutyPct: pct,
    label: 'Duty cycle: ' + round3(on) + ' s on per ' +
      round3(cyc) + ' s cycle = ' + pct + '% duty ' +
      '(your entered times, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* averageCurrentAmps(peakAmps, dutyPct) -> average current of a
   PWM/cycled load: peak x duty%. USER-ENTERED values.
   Null junk/duty over 100/absurd. */
function averageCurrentAmps(peakAmps, dutyPct) {
  var p = parseNum(peakAmps), d = parseNum(dutyPct);
  if (p == null || d == null) return null;
  if (p < 0 || p > 500 || d < 0 || d > 100) return null;
  return round3(p * d / 100);
}

/* averagePowerWatts(fullPowerWatts, dutyPct) -> average power
   at a USER-ENTERED duty percent. Null junk/absurd. */
function averagePowerWatts(fullPowerWatts, dutyPct) {
  var w = parseNum(fullPowerWatts), d = parseNum(dutyPct);
  if (w == null || d == null) return null;
  if (w < 0 || w > 10000 || d < 0 || d > 100) return null;
  return round1(w * d / 100);
}

/* ---------------- state (local only) ---------------- */

var CHECK_BY_ID = {};
CHECKS.forEach(function (c) { CHECK_BY_ID[c.id] = c; });

function emptyState() {
  return {
    version: 1,
    motorAmps: null, fuseAmps: null,
    motorVolts: null,
    heaterVolts: null, heaterOhms: null, heaterWatts: null,
    dropAmps: null, dropOhms: null, supplyVolts: null,
    drainMilliAmps: null, drainHours: null, drainBudgetAh: null,
    relayVolts: null, relayCoilOhms: null,
    dutyOnSeconds: null, dutyCycleSeconds: null,
    peakAmps: null, dutyPctVal: null, fullPowerWatts: null,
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
  out.motorAmps = cleanRange(raw.motorAmps, 0, 500);
  out.fuseAmps = cleanRange(raw.fuseAmps, 0, 500);
  out.motorVolts = cleanRange(raw.motorVolts, 0, 60);
  out.heaterVolts = cleanRange(raw.heaterVolts, 0, 60);
  out.heaterOhms = cleanRange(raw.heaterOhms, 0, 100000);
  out.heaterWatts = cleanRange(raw.heaterWatts, 0, 5000);
  out.dropAmps = cleanRange(raw.dropAmps, 0, 500);
  out.dropOhms = cleanRange(raw.dropOhms, 0, 100000);
  out.supplyVolts = cleanRange(raw.supplyVolts, 0, 60);
  out.drainMilliAmps = cleanRange(raw.drainMilliAmps, 0, 100000);
  out.drainHours = cleanRange(raw.drainHours, 0, 100000);
  out.drainBudgetAh = cleanRange(raw.drainBudgetAh, 0, 10000);
  out.relayVolts = cleanRange(raw.relayVolts, 0, 60);
  out.relayCoilOhms = cleanRange(raw.relayCoilOhms, 0, 100000);
  out.dutyOnSeconds = cleanRange(raw.dutyOnSeconds, 0, 100000);
  out.dutyCycleSeconds = cleanRange(raw.dutyCycleSeconds, 0, 100000);
  out.peakAmps = cleanRange(raw.peakAmps, 0, 500);
  out.dutyPctVal = cleanRange(raw.dutyPctVal, 0, 100);
  out.fullPowerWatts = cleanRange(raw.fullPowerWatts, 0, 10000);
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
  var fuse = motorFuseVerdict(s.motorAmps, s.fuseAmps);
  var mPower = motorPowerWatts(s.motorVolts, s.motorAmps);
  var heater = heaterPowerFromResistance(s.heaterVolts, s.heaterOhms);
  var heaterR = heaterResistanceFromPower(s.heaterVolts, s.heaterWatts);
  var drop = voltageDropBody(s.dropAmps, s.dropOhms, s.supplyVolts);
  var drain = parasiticDrainBudget(s.drainMilliAmps, s.drainHours);
  var drainHrs = parasiticDrainHours(s.drainMilliAmps, s.drainBudgetAh);
  var relay = relayCoilCurrent(s.relayVolts, s.relayCoilOhms);
  var duty = dutyCycle(s.dutyOnSeconds, s.dutyCycleSeconds);
  var dutyPct = duty ? duty.dutyPct : s.dutyPctVal;
  var avgAmps = averageCurrentAmps(s.peakAmps, dutyPct);
  var avgWatts = averagePowerWatts(s.fullPowerWatts, dutyPct);
  var lines = [];
  lines.push('MecanoData — Comfort & body electrics ' +
    '(GENERIC—VERIFY — NOT OEM)');
  lines.push('Fuse ratings, motor currents, heater resistance/' +
    'power, relearn/calibration, coding, torques and wiring ' +
    'only from the official manual for this exact car. SRS in ' +
    'seats/doors: specialist only, never probe. No method to ' +
    'defeat locks, alarms or immobilisers is given.');
  lines.push('');
  lines.push('Window/body motor vs fuse: ' + (fuse == null
    ? '— enter measured motor amps and YOUR fuse rating from manual'
    : fuse.label));
  if (mPower != null) {
    lines.push('Motor power (V×I): ' + s.motorVolts + ' V x ' +
      s.motorAmps + ' A = ' + mPower + ' W (GENERIC—VERIFY)');
  }
  lines.push('Heated seat/screen/mirror (V²/R): ' + (heater == null
    ? '— enter heater volts and element ohms'
    : heater.label));
  if (heaterR != null) {
    lines.push('Resistance implied by entered rating: ' + heaterR +
      ' Ω at ' + s.heaterVolts + ' V / ' + s.heaterWatts +
      ' W (GENERIC—VERIFY)');
  }
  lines.push('Body-circuit voltage drop: ' + (drop == null
    ? '— enter amps, segment ohms and supply volts'
    : drop.label));
  lines.push('Parasitic drain budget: ' + (drain == null
    ? '— enter measured mA and hours (full method in start23)'
    : drain.label));
  if (drainHrs != null) {
    lines.push('Hours to use entered budget: ' + s.drainBudgetAh +
      ' Ah at ' + s.drainMilliAmps + ' mA = ' + drainHrs +
      ' h (GENERIC—VERIFY)');
  }
  lines.push('Relay coil: ' + (relay == null
    ? '— enter coil volts and coil ohms'
    : relay.label));
  lines.push('Duty cycle: ' + (duty == null
    ? '— enter on-seconds and cycle-seconds'
    : duty.label));
  if (avgAmps != null) {
    lines.push('Average current: ' + s.peakAmps + ' A peak at ' +
      dutyPct + '% duty = ' + avgAmps + ' A average ' +
      '(GENERIC—VERIFY)');
  }
  if (avgWatts != null) {
    lines.push('Average power: ' + s.fullPowerWatts + ' W full ' +
      'at ' + dutyPct + '% duty = ' + avgWatts + ' W average ' +
      '(GENERIC—VERIFY)');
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
  LOCKING.forEach(function (it) { push('locking', it, it.en + ' ' + it.note); });
  WINDOWS.forEach(function (it) { push('window', it, it.en + ' ' + it.note); });
  MIRRORS_SEATS.forEach(function (it) {
    push('mirror-seat', it, it.en + ' ' + it.note);
  });
  CABIN.forEach(function (it) { push('cabin', it, it.en + ' ' + it.note); });
  BODY.forEach(function (it) { push('body', it, it.en + ' ' + it.note); });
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
    var raw = lsRaw(COMFORT_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(COMFORT_KEY, JSON.stringify(sanitizeState(state)));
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
  return '<div class="card" data-comfort25-item="' + esc(it.id) + '">' +
    '<p><strong>' + esc(it.en) + '</strong></p>' + darijaHtml(it.darija) +
    bodyHtml + '</div>';
}

function noteCards(list) {
  return list.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');
}

/* renderComfort25(rootEl) — parent integrates tab comfort25 with
   root element id comfort25Root; defensive, local only. */
function renderComfort25(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var faultHtml = FAULTS.map(function (it) {
    return cardHtml(it,
      '<p class="muted"><strong>Likely cause:</strong> ' + esc(it.cause) +
      '</p><p class="muted"><strong>Next check:</strong> ' + esc(it.next) +
      '</p>');
  }).join('');

  var checkHtml = CHECKS.map(function (it) {
    return '<div class="card" data-comfort25-item="' + esc(it.id) + '">' +
      '<label><input type="checkbox" data-comfort25-check="' + esc(it.id) +
      '"' + (state.checks[it.id] ? ' checked' : '') + '> <strong>' +
      esc(it.en) + '</strong></label>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (it) {
    return '<div class="card" data-comfort25-item="' + esc(it.id) + '">' +
      '<p>⚠️ ' + esc(it.en) + '</p>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  function numInput(field, label, value, ph) {
    return '<label>' + label +
      '<input type="number" inputmode="decimal" step="any" ' +
      'data-comfort25-field="' + field + '" value="' +
      esc(value == null ? '' : value) + '" placeholder="' + ph +
      '"></label>';
  }

  el.innerHTML =
    '<div class="card"><h3>🪟 Comfort &amp; body electrics</h3>' +
    '<p><span class="badge warnb">GENERIC—VERIFY — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Generic comfort/body-electrics guide only — not ' +
    'OEM data. <strong>Fuse ratings, motor currents, heater ' +
    'resistance/power, relearn/calibration, coding, torques and ' +
    'wiring only from the official manual for the exact car. SRS in ' +
    'seats/doors: specialist only, never probe. No method to defeat ' +
    'locks, alarms or immobilisers is given.</strong> Saved on this ' +
    'device only.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-comfort25-search placeholder="e.g. window, deadlock, الزجاج">' +
    '</label>' +
    '<p class="muted" data-comfort25-msg role="status" ' +
    'aria-live="polite"></p></div>' +

    '<div class="card"><h3>🧮 Calculators</h3>' +
    '<p class="muted">Window/body motor current vs fuse — your ' +
    'measured amps against YOUR entered fuse rating from the manual; ' +
    'starting/stall surge and correct rating are manual data.</p>' +
    '<div class="row">' +
    numInput('motorAmps', 'Measured motor amps (A)', state.motorAmps,
      'e.g. 8') +
    numInput('fuseAmps', 'Your fuse rating (A, manual)', state.fuseAmps,
      'manual value') +
    numInput('motorVolts', 'Motor volts (V, optional)', state.motorVolts,
      'e.g. 12') +
    '</div><p data-comfort25-motor-result></p>' +
    '<p class="muted">Heated seat/screen/mirror — P = V²/R and ' +
    'I = V/R on your entered volts/ohms; PWM average and correct ' +
    'element values are manual data.</p>' +
    '<div class="row">' +
    numInput('heaterVolts', 'Heater volts (V)', state.heaterVolts,
      'e.g. 12') +
    numInput('heaterOhms', 'Element resistance (Ω)', state.heaterOhms,
      'e.g. 2.4') +
    numInput('heaterWatts', 'Or rated watts (W)', state.heaterWatts,
      'e.g. 60') +
    '</div><p data-comfort25-heater-result></p>' +
    '<p class="muted">Body-circuit voltage drop — V = I×R in a ' +
    'feed/ground segment, measured under load; allowed drop is ' +
    'manual data.</p>' +
    '<div class="row">' +
    numInput('dropAmps', 'Circuit amps (A)', state.dropAmps, 'e.g. 8') +
    numInput('dropOhms', 'Segment resistance (Ω)', state.dropOhms,
      'e.g. 0.05') +
    numInput('supplyVolts', 'Supply volts (V)', state.supplyVolts,
      'e.g. 12') +
    '</div><p data-comfort25-drop-result></p>' +
    '<p class="muted">Parasitic drain budget — your mA × hours into ' +
    'Ah (simple variant; full sleep/drain method in start23).</p>' +
    '<div class="row">' +
    numInput('drainMilliAmps', 'Measured drain (mA)',
      state.drainMilliAmps, 'e.g. 50') +
    numInput('drainHours', 'Hours parked', state.drainHours, 'e.g. 72') +
    numInput('drainBudgetAh', 'Or Ah budget', state.drainBudgetAh,
      'e.g. 10') +
    '</div><p data-comfort25-drain-result></p>' +
    '<p class="muted">Relay coil — I = V/R on your entered coil ' +
    'ohms; correct coil/suppression is manual/parts data.</p>' +
    '<div class="row">' +
    numInput('relayVolts', 'Coil volts (V)', state.relayVolts, 'e.g. 12') +
    numInput('relayCoilOhms', 'Coil resistance (Ω)', state.relayCoilOhms,
      'e.g. 80') +
    '</div><p data-comfort25-relay-result></p>' +
    '<p class="muted">Duty cycle — on-time per cycle, and average ' +
    'current/power for PWM heaters and cycled motors.</p>' +
    '<div class="row">' +
    numInput('dutyOnSeconds', 'On time (s)', state.dutyOnSeconds,
      'e.g. 3') +
    numInput('dutyCycleSeconds', 'Cycle time (s)', state.dutyCycleSeconds,
      'e.g. 10') +
    numInput('peakAmps', 'Peak amps (A)', state.peakAmps, 'e.g. 5') +
    numInput('dutyPctVal', 'Or duty % directly', state.dutyPctVal,
      'e.g. 30') +
    numInput('fullPowerWatts', 'Full power (W)', state.fullPowerWatts,
      'e.g. 60') +
    '</div><p data-comfort25-duty-result></p></div>' +

    '<div class="card"><h3>🔐 Central locking</h3>' +
    noteCards(LOCKING) + '</div>' +
    '<div class="card"><h3>🪟 Electric windows</h3>' +
    noteCards(WINDOWS) + '</div>' +
    '<div class="card"><h3>🪞 Mirrors, seats &amp; column</h3>' +
    noteCards(MIRRORS_SEATS) + '</div>' +
    '<div class="card"><h3>🎛️ Cabin electrics</h3>' +
    noteCards(CABIN) + '</div>' +
    '<div class="card"><h3>📡 Body systems &amp; networks</h3>' +
    noteCards(BODY) + '</div>' +
    '<div class="card"><h3>🩺 Fault checklist</h3>' + faultHtml + '</div>' +
    '<div class="card"><h3>✅ Checklist</h3>' +
    '<p class="muted">Tick what is done; ticks go into the copied ' +
    'summary.</p>' + checkHtml + '</div>' +
    '<div class="card"><h3>⚠️ Safety</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes<input type="text" maxlength="500" ' +
    'data-comfort25-field="notes" value="' + esc(state.notes) +
    '" placeholder="e.g. motor amps, drain mA, which door/window"></label>' +
    '<div class="btnrow">' +
    '<button type="button" data-comfort25-copy>Copy summary</button>' +
    '<button type="button" data-comfort25-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-comfort25-preview>' + esc(summaryText(state)) +
    '</pre></details></div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-comfort25-msg]'); if (m) m.textContent = t; }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function refreshResults() {
    var fuse = motorFuseVerdict(state.motorAmps, state.fuseAmps);
    var mPower = motorPowerWatts(state.motorVolts, state.motorAmps);
    var mEl = q('[data-comfort25-motor-result]');
    if (mEl) mEl.textContent = 'Motor vs fuse: ' + (fuse == null
      ? '— enter measured motor amps + your fuse rating (manual)'
      : fuse.label) +
      (mPower == null ? '' : ' Motor power = ' + mPower + ' W.');
    var heater = heaterPowerFromResistance(state.heaterVolts,
      state.heaterOhms);
    var heaterR = heaterResistanceFromPower(state.heaterVolts,
      state.heaterWatts);
    var hEl = q('[data-comfort25-heater-result]');
    if (hEl) hEl.textContent = 'Heater: ' + (heater == null
      ? '— enter heater volts + element ohms (GENERIC—VERIFY).'
      : heater.label) +
      (heaterR == null ? ''
        : ' Entered rating implies ' + heaterR + ' Ω.');
    var drop = voltageDropBody(state.dropAmps, state.dropOhms,
      state.supplyVolts);
    var dEl = q('[data-comfort25-drop-result]');
    if (dEl) dEl.textContent = 'Voltage drop: ' + (drop == null
      ? '— enter amps + segment ohms (+ supply volts) ' +
        '(GENERIC—VERIFY).'
      : drop.label);
    var drain = parasiticDrainBudget(state.drainMilliAmps,
      state.drainHours);
    var drainHrs = parasiticDrainHours(state.drainMilliAmps,
      state.drainBudgetAh);
    var pEl = q('[data-comfort25-drain-result]');
    if (pEl) pEl.textContent = 'Drain budget: ' + (drain == null
      ? '— enter measured mA + hours parked (GENERIC—VERIFY).'
      : drain.label) +
      (drainHrs == null ? ''
        : ' Entered Ah budget lasts ' + drainHrs + ' h at that drain.');
    var relay = relayCoilCurrent(state.relayVolts, state.relayCoilOhms);
    var rEl = q('[data-comfort25-relay-result]');
    if (rEl) rEl.textContent = 'Relay coil: ' + (relay == null
      ? '— enter coil volts + coil ohms (GENERIC—VERIFY).'
      : relay.label);
    var duty = dutyCycle(state.dutyOnSeconds, state.dutyCycleSeconds);
    var dutyPct = duty ? duty.dutyPct : state.dutyPctVal;
    var avgAmps = averageCurrentAmps(state.peakAmps, dutyPct);
    var avgWatts = averagePowerWatts(state.fullPowerWatts, dutyPct);
    var uEl = q('[data-comfort25-duty-result]');
    if (uEl) uEl.textContent = 'Duty cycle: ' + (duty == null
      ? '— enter on-seconds + cycle-seconds (or duty % directly)'
      : duty.label) +
      (avgAmps == null ? ''
        : ' Average current = ' + avgAmps + ' A at ' + dutyPct +
          '% duty.') +
      (avgWatts == null ? ''
        : ' Average power = ' + avgWatts + ' W.');
    var pre = q('[data-comfort25-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  var RANGES = {
    motorAmps: [0, 500], fuseAmps: [0, 500], motorVolts: [0, 60],
    heaterVolts: [0, 60], heaterOhms: [0, 100000],
    heaterWatts: [0, 5000],
    dropAmps: [0, 500], dropOhms: [0, 100000], supplyVolts: [0, 60],
    drainMilliAmps: [0, 100000], drainHours: [0, 100000],
    drainBudgetAh: [0, 10000],
    relayVolts: [0, 60], relayCoilOhms: [0, 100000],
    dutyOnSeconds: [0, 100000], dutyCycleSeconds: [0, 100000],
    peakAmps: [0, 500], dutyPctVal: [0, 100],
    fullPowerWatts: [0, 10000]
  };
  Array.prototype.forEach.call(el.querySelectorAll('[data-comfort25-field]'),
    function (input) {
      input.addEventListener('input', function () {
        var field = input.getAttribute('data-comfort25-field');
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

  Array.prototype.forEach.call(el.querySelectorAll('[data-comfort25-check]'),
    function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-comfort25-check');
        if (!CHECK_BY_ID[id]) return;
        if (box.checked) state.checks[id] = true;
        else delete state.checks[id];
        persist();
        refreshResults();
      });
    });

  var search = q('[data-comfort25-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(el.querySelectorAll('[data-comfort25-item]'),
      function (node) {
        var on = !!hits[node.getAttribute('data-comfort25-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80) ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-comfort25-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-comfort25-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderComfort25(el);
  });
}

var api = {
  renderComfort25: renderComfort25,
  LOCKING: LOCKING,
  WINDOWS: WINDOWS,
  MIRRORS_SEATS: MIRRORS_SEATS,
  CABIN: CABIN,
  BODY: BODY,
  FAULTS: FAULTS,
  CHECKS: CHECKS,
  SAFETY: SAFETY,
  COMFORT_KEY: COMFORT_KEY,
  TAB_ID: TAB_ID,
  ROOT_ID: ROOT_ID,
  GENERIC: GENERIC,
  motorFuseVerdict: motorFuseVerdict,
  motorPowerWatts: motorPowerWatts,
  heaterPowerFromResistance: heaterPowerFromResistance,
  heaterResistanceFromPower: heaterResistanceFromPower,
  voltageDropBody: voltageDropBody,
  parasiticDrainBudget: parasiticDrainBudget,
  parasiticDrainHours: parasiticDrainHours,
  relayCoilCurrent: relayCoilCurrent,
  dutyCycle: dutyCycle,
  averageCurrentAmps: averageCurrentAmps,
  averagePowerWatts: averagePowerWatts,
  sanitizeState: sanitizeState,
  searchItems: searchItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoComfort25 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
