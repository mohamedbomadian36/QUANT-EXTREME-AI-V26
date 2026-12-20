'use strict';
/* MecanoData can26 (v26) — LOCAL ONLY, no network, nothing sent.
   🔌 CAN/LIN network diagnostics generic guide (GENERIC — NOT OEM).
   CAN-H/CAN-L, dominant/recessive, termination, baud rates,
   gateway, LIN master/slave, FlexRay/Ethernet concepts, twisted
   pair repair, scope/multimeter generic checks, common faults
   (bus-off, one module offline, module not sleeping / parasitic
   drain, water in connector) and a 12-fault checklist. Every
   value is GENERIC—VERIFY: exact baud rate, topology, termination,
   voltages, wiring, connector identification and coding only from
   the official manual for the exact car. No OEM pinout is given
   and none is invented — calculators only do arithmetic on numbers
   the user enters, with generic teaching approximations labelled
   verify. Never probe SRS/airbag circuits. HV orange cables:
   specialist only.
   Parent integration: tab id can26, root element id can26Root,
   window.MecanoCan26.renderCan26(rootEl).
   State lives in localStorage key mecano_can26_v1 (this device
   only). Pure helpers first (tested in Node by test-can26.mjs);
   DOM rendering is defensive (guarded localStorage, esc() on all
   user text). */
(function () {

var CAN_KEY = 'mecano_can26_v1';
var TAB_ID = 'can26';
var ROOT_ID = 'can26Root';
var GENERIC = 'GENERIC — NOT OEM';
/* Generic teaching approximation for copper at about 20 °C,
   labelled verify wherever used; alloy and temperature change it. */
var COPPER_RHO_OHM_M = 1.68e-8;
var COPPER_ALPHA_PER_C = 0.00393;

function part(id, en, darija, note) {
  return { id: id, en: en, darija: darija, note: note };
}

/* ---------------- CAN basics ---------------- */

var BASICS = [
  part('can-h-l-pair', 'CAN-H and CAN-L: the differential pair',
    'زوج أسلاك CAN-H و CAN-L',
    'GENERIC—VERIFY: high-speed CAN conceptually sends data as the ' +
    'voltage difference between two twisted wires, CAN-H and CAN-L, ' +
    'rather than one wire against ground, which helps reject ' +
    'electrical noise picked up equally by both wires. Which wires ' +
    'they are on a given car, their colours and routing are manual ' +
    'wiring-diagram data — never identify them by colour alone.'),
  part('can-dominant-recessive', 'Dominant and recessive states',
    'الحالة السائدة والحالة المتنحية',
    'GENERIC—VERIFY: conceptually a recessive bit is the idle state ' +
    'where CAN-H and CAN-L sit near each other (small difference) ' +
    'and a dominant bit is driven so CAN-H rises and CAN-L falls ' +
    '(larger difference); dominant wins arbitration. Exact voltages ' +
    'depend on transceiver type (high-speed and fault-tolerant CAN ' +
    'differ) — compare measurements only with the manual or a ' +
    'user-entered reference, never a memorised pass/fail value.'),
  part('can-differential', 'Differential voltage: CAN-H minus CAN-L',
    'فرق الجهد بين CAN-H و CAN-L',
    'GENERIC—VERIFY: the receiver conceptually reads CAN-H minus ' +
    'CAN-L, so noise that lifts both wires together mostly cancels ' +
    'while the driven difference remains. The calculator here only ' +
    'subtracts YOUR measured CAN-H and CAN-L volts and shows their ' +
    'average (common-mode); what those numbers should be on the ' +
    'exact car and bus is manual data.'),
  part('can-twisted-pair', 'Why the pair is twisted',
    'علاش الأسلاك ملويين على بعضهم',
    'GENERIC—VERIFY: twisting keeps both wires exposed to almost ' +
    'the same interference and keeps the loop area small, so ' +
    'differential signalling can reject noise. Long untwisted ' +
    'sections, parallel single-wire repairs or routing tight ' +
    'against ignition/inverter cables can corrupt communication. ' +
    'Repair twist, length and routing per the manual harness ' +
    'instructions for the exact car.'),
  part('can-baud-rates', 'Baud rate (bit rate) concept',
    'سرعة نقل البيانات',
    'GENERIC—VERIFY: baud/bit rate is bits per second on that bus; ' +
    'common generic teaching examples are 125, 250 and 500 kbit/s ' +
    'for classic CAN, but the exact rate of each bus on the exact ' +
    'car is manual data and every node on a bus must agree on it. ' +
    'A wrong-rate module cannot communicate and can disturb the ' +
    'bus. The bit-time calculator only converts YOUR entered rate.'),
  part('can-frame', 'Frame concept: identifier, data, CRC, ACK',
    'إطار الرسالة في الشبكة',
    'GENERIC—VERIFY: conceptually a CAN frame carries an identifier ' +
    '(which also sets arbitration priority), a data payload, a CRC ' +
    'check and an acknowledgement slot where receivers confirm ' +
    'reception, separated by inter-frame space. Exact identifiers, ' +
    'message lists and cycle times are manufacturer data this guide ' +
    'does not have — use the manual/diagnostic tool for the car. ' +
    'The frame-time calculator uses YOUR entered bits per frame.'),
  part('can-arbitration', 'Arbitration: dominant wins, loser retries',
    'التحكيم بين الوحدات',
    'GENERIC—VERIFY: if two nodes start together, conceptually the ' +
    'one sending dominant where the other sends recessive wins the ' +
    'bus and the loser stops and retries later, so higher-priority ' +
    'identifiers get through first without a central controller. ' +
    'Constant arbitration loss or error frames point to overload, ' +
    'a faulty node or wiring — diagnose per manual, do not change ' +
    'identifiers or coding outside manual procedures.'),
  part('can-error-busoff', 'Error frames and bus-off concept',
    'أخطاء الشبكة وانفصال الوحدة',
    'GENERIC—VERIFY: nodes that detect errors conceptually flag ' +
    'them, increment internal error counters, and a node with ' +
    'persistent transmit errors can go bus-off — it stops ' +
    'transmitting to protect the bus and may appear offline until ' +
    'conditions/manual recovery allow it back. Bus-off is a ' +
    'symptom: find the wiring, voltage, termination or node cause ' +
    'per manual instead of repeatedly clearing codes.'),
  part('can-termination', 'Termination resistance concept (~60 Ω measured, verify)',
    'مقاومة نهاية الشبكة',
    'GENERIC—VERIFY: classic high-speed CAN conceptually has a ' +
    'termination resistor at each physical end of the bus (a common ' +
    'teaching value is about 120 Ω each), so measuring across ' +
    'CAN-H/CAN-L power-off can read about 60 Ω because the two are ' +
    'in parallel. That ~60 Ω is a generic concept to verify, not an ' +
    'OEM specification: topology, split termination, gateway and ' +
    'other bus types differ — the manual value for the exact car ' +
    'and bus is the only pass/fail reference.'),
  part('can-topology-stubs', 'Topology, stubs and where terminators live',
    'شكل الشبكة وفروعها',
    'GENERIC—VERIFY: conceptually the bus is a main line with short ' +
    'stubs to each module and terminators at the two ends, which ' +
    'may live inside modules or in the harness. Long stubs, a ' +
    'terminator removed with a module, or an extra terminator added ' +
    'by a wrong replacement part can all distort signals. Topology ' +
    'and terminator locations are manual wiring-diagram data.')
];

/* ---------------- other networks ---------------- */

var NETWORKS = [
  part('net-gateway', 'Gateway: joining separate networks',
    'البوابة بين الشبكات',
    'GENERIC—VERIFY: a gateway module conceptually forwards selected ' +
    'messages between separate buses (for example powertrain, ' +
    'chassis, body and diagnostic networks) that may run at ' +
    'different rates. One whole network offline while others work ' +
    'can point to that bus, its power/ground or the gateway; ' +
    'gateway coding/replacement is manual/diagnostic work and ' +
    'security functions must never be bypassed.'),
  part('net-separate-buses', 'Separate buses by job and speed',
    'شبكات منفصلة حسب الوظيفة',
    'GENERIC—VERIFY: cars conceptually split communication into ' +
    'several networks so fast safety/powertrain traffic is not ' +
    'delayed by slow body traffic, and a fault on one bus need not ' +
    'kill the others. Always establish WHICH bus a dead module sits ' +
    'on from the manual topology before testing — testing the wrong ' +
    'pair gives meaningless readings.'),
  part('net-lin-master-slave', 'LIN master and slaves concept',
    'شبكة LIN: الرئيس والتابعون',
    'GENERIC—VERIFY: LIN conceptually uses one master that schedules ' +
    'all communication and slaves that only answer when asked, over ' +
    'a single signal wire with ground return — simpler and slower ' +
    'than CAN, often for local body functions. A dead LIN slave can ' +
    'be its power, ground, the single wire, the master or coding; ' +
    'exact layout and values are manual data.'),
  part('net-lin-schedule', 'LIN schedule, wake-up and sleep',
    'جدول LIN والنوم والاستيقاظ',
    'GENERIC—VERIFY: because the master polls slaves to a schedule, ' +
    'a missing master schedule or a slave holding the line can stop ' +
    'a whole LIN cluster, and LIN devices also sleep and wake on ' +
    'command or bus activity. A module that never sleeps can drain ' +
    'the battery. Sleep/wake behaviour and timing for the exact car ' +
    'are manual data; measure drain by the manual method.'),
  part('net-can-fd', 'CAN FD concept (faster data phase)',
    'CAN FD السريع',
    'GENERIC—VERIFY: CAN FD conceptually keeps classic arbitration ' +
    'then can switch to a faster rate for the data part and carry ' +
    'larger payloads. Classic-CAN-only tools or modules may not ' +
    'communicate correctly on an FD bus, and rates are manual data. ' +
    'The calculators here are plain bit arithmetic on YOUR entered ' +
    'rate and bits, whichever bus type you are studying.'),
  part('net-flexray', 'FlexRay concept (time-triggered, redundant)',
    'شبكة FlexRay',
    'GENERIC—VERIFY: FlexRay conceptually sends in fixed time slots ' +
    'and can use two channels for redundancy, aimed at fast, ' +
    'predictable chassis communication. It is not tested like CAN: ' +
    'termination, signal levels and repair rules differ and are ' +
    'manual data. Never apply CAN resistance or voltage ' +
    'expectations to a FlexRay pair.'),
  part('net-ethernet', 'Automotive Ethernet concept',
    'إيثرنت السيارة',
    'GENERIC—VERIFY: automotive Ethernet conceptually carries high ' +
    'data rates (cameras, infotainment, diagnostics on some cars) ' +
    'over a twisted pair with its own physical layer. It needs ' +
    'matching tools and manual procedures; CAN multimeter checks ' +
    'do not prove an Ethernet link. Cable type, connectors and ' +
    'repair limits are manual/parts data.'),
  part('net-most-fibre', 'Fibre-optic / MOST concept (brief)',
    'الألياف البصرية في السيارة',
    'GENERIC—VERIFY: some infotainment networks conceptually use ' +
    'fibre-optic ring links where light, not voltage, carries data; ' +
    'a break or dirty connector can silence the ring. Fibre is ' +
    'fragile, bend-sensitive and tested with manual-specific ' +
    'methods — no multimeter test proves it and no CAN method ' +
    'applies. Manual procedure only.'),
  part('net-diagnostic-access', 'Diagnostic access concept (no pinout given)',
    'منفذ التشخيص',
    'GENERIC—VERIFY: the diagnostic connector conceptually gives the ' +
    'scan tool power, ground and access to one or more networks, ' +
    'sometimes via the gateway. This guide gives no pinout and none ' +
    'should be guessed: identify every terminal from the manual ' +
    'wiring diagram for the exact car before connecting meters, ' +
    'scopes or breakout leads.'),
  part('net-sleep-wake', 'Module sleep and wake-up concept',
    'نوم الوحدات واستيقاظها',
    'GENERIC—VERIFY: after key-off, modules conceptually finish ' +
    'tasks, then sleep in stages while wake-up sources (doors, ' +
    'fob, timers, network activity) can wake them again. A module ' +
    'kept awake by a lying switch, network fault or water damage ' +
    'causes parasitic drain. Allowed drain, sleep time and wake ' +
    'sources are manual data — see also the start23 drain method.')
];

/* ---------------- testing ---------------- */

var TESTING = [
  part('test-scan-topology', 'Scan first: which modules answer, which do not',
    'الفحص بالجهاز أولا',
    'GENERIC—VERIFY: a full-system scan conceptually maps the ' +
    'network — all modules on one bus missing suggests that bus, ' +
    'its power/ground or gateway; one module missing suggests its ' +
    'own power, ground, stub, connector or the module; many ' +
    'communication codes with low voltage suggests supply first. ' +
    'Record codes before clearing and follow the manual test plan.'),
  part('test-power-ground-first', 'Module power and ground before bus blame',
    'الكهرباء والأرضي قبل الشبكة',
    'GENERIC—VERIFY: a module with low feed voltage or a ground ' +
    'voltage drop under load can drop offline, go bus-off or ' +
    'corrupt communication while the bus wires are perfect. Prove ' +
    'feed and ground by voltage-drop testing under load per manual ' +
    'before condemning CAN wiring or replacing modules. Battery ' +
    'state itself is part of network diagnosis.'),
  part('test-resistance-power-off', 'Multimeter resistance check: power off only',
    'قياس المقاومة والكهرباء مقطوعة',
    'GENERIC—VERIFY: resistance across CAN-H/CAN-L is conceptually ' +
    'measured with the system powered down and settled exactly as ' +
    'the manual directs, because an ohmmeter injects its own ' +
    'voltage and live modules distort the reading and can be ' +
    'damaged. Compare only with the manual value or YOUR entered ' +
    'expected reference; the generic ~60 Ω concept is verify-only.'),
  part('test-voltage-recessive', 'Multimeter voltage: average can mislead',
    'قياس الجهد بالميلتيميتر',
    'GENERIC—VERIFY: a DC voltmeter on a busy bus conceptually shows ' +
    'a time average of dominant and recessive states, so it can ' +
    'show activity exists but cannot prove waveform quality, bit ' +
    'timing or which node transmits. A wire stuck at supply or ' +
    'ground level is still useful evidence. Expected levels are ' +
    'manual/transceiver data, not a memorised number.'),
  part('test-scope-differential', 'Oscilloscope: differential CAN waveform',
    'الأوسيلوسكوب وإشارة CAN',
    'GENERIC—VERIFY: a scope conceptually shows CAN-H and CAN-L ' +
    'mirroring each other and their difference as clean dominant/' +
    'recessive steps; rounded edges, ringing, one wire flat or ' +
    'both wires moving together point to termination, shorts, ' +
    'opens or a faulty transceiver. Use a differential method and ' +
    'grounding exactly per scope and manual instructions.'),
  part('test-scope-ground-caution', 'Scope ground lead caution',
    'حذر أرضي الأوسيلوسكوب',
    'GENERIC—VERIFY: a bench scope ground clip conceptually ties ' +
    'whatever it touches to earth through the scope, so clipping it ' +
    'to anything but a proven ground can short circuits and damage ' +
    'modules or the scope. Prefer differential probes / isolated ' +
    'automotive scopes and follow the manual and scope maker ' +
    'instructions for the exact setup.'),
  part('test-short-open-checks', 'Shorts and opens: to power, ground, each other',
    'القصر والقطع في الأسلاك',
    'GENERIC—VERIFY: bus wires conceptually fail as shorted to each ' +
    'other, shorted to supply, shorted to ground, open-circuit, or ' +
    'high-resistance through corrosion. Isolate sections only by ' +
    'the manual method with power state as directed, and prove ' +
    'each wire end-to-end from the wiring diagram — never guess ' +
    'terminals and never test SRS or HV circuits this way.'),
  part('test-isolate-module', 'Isolating a suspect module (manual method)',
    'عزل الوحدة المشكوك فيها',
    'GENERIC—VERIFY: disconnecting nodes one at a time conceptually ' +
    'can reveal a module dragging the bus down, but it can also ' +
    'remove a terminator, break a gateway path or set many codes, ' +
    'and some modules must not be disconnected live. Only isolate ' +
    'in the order and power state the manual allows, recording ' +
    'what changes at each step.'),
  part('test-water-connector', 'Water in connector: corrosion and tracking',
    'الماء في الفيشة والتآكل',
    'GENERIC—VERIFY: water in a connector conceptually creates ' +
    'leakage paths between terminals, green/white corrosion, ' +
    'intermittent opens and modules that stay awake. Inspect with ' +
    'power state per manual, dry and repair seals/harness entry ' +
    'points, and replace damaged terminals per manual — cleaning ' +
    'alone rarely cures pitted terminals. Find the leak source.'),
  part('test-wiggle-intermittent', 'Intermittent faults: wiggle, heat, vibration',
    'الأعطال المتقطعة',
    'GENERIC—VERIFY: communication that fails over bumps, with ' +
    'door/boot movement or when hot conceptually points to ' +
    'flexing harness sections, connector terminal tension, cracked ' +
    'solder or chafed insulation. Monitor live communication while ' +
    'gently moving one section at a time per manual; do not pull ' +
    'harnesses hard or disturb SRS/HV wiring while hunting.')
];

/* ---------------- repair ---------------- */

var REPAIR = [
  part('repair-twisted-pair', 'Twisted-pair repair concept',
    'إصلاح الأسلاك الملويين',
    'GENERIC—VERIFY: repair CAN/LIN/Ethernet pairs conceptually with ' +
    'the correct wire size/type, keep the twist up to the joint, ' +
    'stagger splices so they do not form one stiff lump, seal ' +
    'against water and keep the original routing away from heat ' +
    'and sharp edges. Exact wire, splice method and any no-repair ' +
    'zones are manual harness instructions.'),
  part('repair-splice-joints', 'Splices and joints: resistance matters',
    'وصلات الأسلاك',
    'GENERIC—VERIFY: a poor splice conceptually adds resistance and ' +
    'a future corrosion point; on a bus it can also unbalance the ' +
    'pair. The wire-resistance calculator shows how little ' +
    'resistance a healthy copper length should add — a joint ' +
    'reading far above the wire arithmetic is suspect. Joint ' +
    'method and sealing are manual data.'),
  part('repair-connector-terminals', 'Connector terminals: tension, locks, seals',
    'أطراف الفيشات',
    'GENERIC—VERIFY: spread, backed-out or corroded terminals ' +
    'conceptually cause intermittents that a continuity beep can ' +
    'miss. Check terminal locks, seal condition and pin drag only ' +
    'with the correct test terminals per manual; never force meter ' +
    'probes into terminals and spread them further. Replacement ' +
    'terminals and crimp tools are parts/manual data.'),
  part('repair-harness-chafe', 'Harness chafing, routing and grommets',
    'احتكاك الأسلاك وتوجيهها',
    'GENERIC—VERIFY: bus wires conceptually chafe where harnesses ' +
    'cross brackets, pass through panels without grommets or flex ' +
    'at doors/boot/hinges. Repair the wire and the cause — ' +
    'clips, conduit, grommet and clearance — or the fault returns. ' +
    'Keep added wiring away from SRS and HV orange cables; those ' +
    'systems are specialist/manual territory.'),
  part('repair-module-replacement', 'Replacement module: coding and variants',
    'تبديل الوحدة والبرمجة',
    'GENERIC—VERIFY: a replacement module conceptually may need ' +
    'coding, configuration, software, security pairing and ' +
    'calibration before it communicates correctly, and a wrong ' +
    'variant can add/remove termination or speak the wrong rate. ' +
    'This guide gives no coding or security procedure — manual/' +
    'dealer/specialist work with proof of ownership.'),
  part('repair-battery-disconnect', 'Battery disconnect concept (manual first)',
    'فصل البطارية',
    'GENERIC—VERIFY: some network work conceptually needs the ' +
    'battery disconnected and a defined wait for modules to power ' +
    'down, while disconnecting can also lose adaptations/settings ' +
    'and need relearns afterwards. Whether, when and how to ' +
    'disconnect — and any auxiliary-battery or HV precautions — ' +
    'is manual procedure for the exact car only.'),
  part('repair-after-repair-verify', 'After repair: prove the whole network',
    'التأكد بعد الإصلاح',
    'GENERIC—VERIFY: after wiring or module work conceptually ' +
    're-scan every system, confirm all expected modules answer, ' +
    'clear codes only after recording them, road-test for ' +
    'intermittents and re-check sleep/drain if that was the ' +
    'complaint. A single cleared code is not proof. Manual ' +
    'calibration/relearn steps for disturbed systems still apply.'),
  part('repair-no-added-terminator', 'Do not add terminators or resistors as a fix',
    'ما تزيدش مقاومات من راسك',
    'GENERIC—VERIFY: adding a resistor conceptually changes bus ' +
    'loading and can mask an open or missing terminator while ' +
    'creating new signal problems; likewise removing one to make ' +
    'a reading match a memorised number is wrong. Restore the ' +
    'topology the manual specifies for the exact car and bus.'),
  part('repair-wire-size', 'Wire size (gauge) and resistance concept',
    'سمك السلك ومقاومته',
    'GENERIC—VERIFY: copper wire resistance conceptually rises with ' +
    'length and falls with cross-section area, which is why the ' +
    'calculator uses length, area/AWG and a generic copper ' +
    'resistivity approximation labelled verify. Replacement wire ' +
    'must match manual size/type; undersized wire adds drop and ' +
    'heat on power circuits and unbalances signal pairs.')
];

/* ---------------- fault checklist (12) ---------------- */

function fault(id, en, darija, cause, next) {
  return { id: id, en: en, darija: darija, cause: cause, next: next };
}

var FAULTS = [
  fault('fault-bus-off', 'Bus-off / many modules offline together',
    'الشبكة واقفة وبزاف الوحدات غايبين',
    'Likely bus-level cause: shorted/open pair, termination fault, ' +
    'one node dragging the bus down, gateway or common power/' +
    'ground loss (generic).',
    'Full scan to map which bus is down, check battery and common ' +
    'feeds/grounds, then manual bus tests (power-off resistance ' +
    'vs manual value, scope) and isolate nodes per manual.'),
  fault('fault-one-module-offline', 'One module offline, rest of bus fine',
    'وحدة واحدة غايبة والباقي خدام',
    'Likely local: module power/ground, its stub wires, connector ' +
    'water/corrosion, coding/variant, or the module itself ' +
    '(generic).',
    'Prove feed and ground voltage-drop under load at that module ' +
    'per manual diagram, inspect its connector, then bus signal ' +
    'at its stub before condemning the module.'),
  fault('fault-intermittent-comms', 'Intermittent communication (bumps/heat/doors)',
    'الاتصال كيقطع ويرجع',
    'Likely flexing harness, connector terminal tension, chafed ' +
    'insulation, cracked joints or water tracking (generic).',
    'Monitor live module presence while gently moving one harness ' +
    'section at a time per manual; inspect hinge/grommet areas ' +
    'and connector locks. Record conditions that trigger it.'),
  fault('fault-can-short-together', 'CAN-H and CAN-L shorted together (concept)',
    'قصر بين CAN-H و CAN-L',
    'Likely crushed/chafed pair, water in connector, or a failed ' +
    'transceiver pulling the pair together (generic).',
    'Power-off resistance across the pair vs the manual value, ' +
    'then isolate sections/modules only by the manual method ' +
    'until the short clears; repair wire and cause.'),
  fault('fault-can-short-power-ground', 'CAN wire shorted to power or ground',
    'سلك CAN مقصور مع الكهرباء ولا الأرضي',
    'Likely chafed insulation against a feed/ground/body, water ' +
    'tracking, or a faulty module output (generic).',
    'Identify which wire is pulled where with meter/scope per ' +
    'manual, isolate sections in manual order, inspect chafe ' +
    'points; never keep powering a hard short.'),
  fault('fault-can-open-one-wire', 'Open CAN-H or CAN-L (one wire)',
    'قطع في سلك واحد من الشبكة',
    'Likely broken conductor inside insulation, backed-out ' +
    'terminal, corrosion or a previous poor repair (generic).',
    'End-to-end continuity/resistance of each wire from the manual ' +
    'diagram (power state as directed), compare with wire-length ' +
    'arithmetic, inspect flex points and terminals.'),
  fault('fault-termination-wrong', 'Termination missing, extra or wrong',
    'مقاومة النهاية ناقصة ولا زايدة',
    'Likely terminator removed with a module, wrong replacement ' +
    'module, added resistor, or open bus splitting terminators ' +
    '(generic).',
    'Power-off measured resistance vs YOUR manual expected value ' +
    'with the termination calculator; restore manual topology — ' +
    'do not add/remove resistors to match a memorised number.'),
  fault('fault-gateway-one-network', 'Gateway fault: one network down, others work',
    'البوابة: شبكة واقفة وشبكات خدامين',
    'Likely that bus wiring/termination, gateway power/ground, ' +
    'gateway coding or the gateway itself (generic).',
    'Map buses from the manual topology, scan each network, prove ' +
    'gateway feeds/grounds, test the dead bus before replacing ' +
    'or coding anything (manual/dealer procedure).'),
  fault('fault-lin-slave-offline', 'LIN slave offline / whole LIN cluster dead',
    'وحدة LIN غايبة',
    'Likely slave power/ground, single LIN wire open/shorted, ' +
    'master not scheduling, water in connector or coding ' +
    '(generic).',
    'Establish master vs slave from the manual, prove slave ' +
    'feed/ground and LIN wire state per manual; one slave vs ' +
    'whole cluster separates local from master/common causes.'),
  fault('fault-module-not-sleeping', 'Parasitic drain: module not sleeping',
    'البطارية كتفرغ: وحدة ما كتنعسش',
    'Likely wake-up source lying (switch/latch), network fault ' +
    'keeping modules awake, water damage or accessory (generic).',
    'Manual sleep/drain method (see start23): budget YOUR measured ' +
    'mA over hours with the calculator, then isolate wake sources ' +
    'per manual. Allowed drain is manual data.'),
  fault('fault-water-connector', 'Water in connector / green corrosion',
    'الماء والتآكل في الفيشة',
    'Likely leak path, damaged seal, blocked drain or harness ' +
    'wicking water into the connector (generic).',
    'Inspect per manual power state, find and fix the water entry, ' +
    'replace pitted terminals/seals per manual, then re-scan and ' +
    're-check sleep behaviour.'),
  fault('fault-low-voltage-ground', 'Low supply voltage / ground drop mimicking bus fault',
    'جهد ناقص ولا أرضي ضعيف',
    'Likely flat/weak battery, charging fault, corroded main ' +
    'ground or module feed drop under load (generic).',
    'Prove battery/charge state and module feed/ground voltage ' +
    'drops under load first; re-scan at correct voltage before ' +
    'condemning bus wiring or modules.')
];

/* ---------------- checklist (persisted, 12) ---------------- */

function check(id, en, darija) {
  return { id: id, en: en, darija: darija };
}

var CHECKS = [
  check('check-full-scan-map', 'Full scan recorded: which modules/buses answer',
    'الفحص الكامل مسجل'),
  check('check-battery-supply', 'Battery/charge state proved before bus tests',
    'حالة البطارية والشحن متفحصة'),
  check('check-module-power-ground', 'Suspect module feed/ground voltage-dropped under load',
    'كهرباء وأرضي الوحدة متقاسين تحت الحمل'),
  check('check-bus-identified', 'Correct bus/pair identified from manual topology',
    'الشبكة الصحيحة معروفة من الدليل'),
  check('check-termination-measured', 'Termination measured power-off vs manual value',
    'مقاومة النهاية متقاسة والكهرباء مقطوعة'),
  check('check-shorts-opens', 'Shorts/opens checked: pair, power, ground, end-to-end',
    'القصر والقطع متفحصين'),
  check('check-scope-waveform', 'Scope waveform checked (differential, safe grounding)',
    'إشارة الأوسيلوسكوب متفحصة بأمان'),
  check('check-connectors-water', 'Connectors inspected: water, corrosion, terminal locks',
    'الفيشات متفحصة من الماء والتآكل'),
  check('check-harness-chafe-flex', 'Harness chafe/flex points and grommets inspected',
    'الأسلاك ونقاط الاحتكاك متفحصة'),
  check('check-gateway-lin', 'Gateway/LIN master-slave roles confirmed from manual',
    'أدوار البوابة و LIN مؤكدة من الدليل'),
  check('check-sleep-drain', 'Modules sleep; key-off drain within manual value',
    'الوحدات كتنعس والاستهلاك في حدود الدليل'),
  check('check-after-repair-rescan', 'After repair: re-scan all systems + road test',
    'بعد الإصلاح: فحص كامل وتجربة في الطريق')
];

/* ---------------- safety ---------------- */

var SAFETY = [
  { id: 'safety-generic', darija: 'الحدود والتوصيلات غير من الدليل الرسمي',
    en: 'Baud rates, topology, termination, voltages, wiring, ' +
      'connector identification and coding only from the official ' +
      'manual for the exact car — this guide is GENERIC—VERIFY, ' +
      'not OEM, and gives no pinout.' },
  { id: 'safety-srs', darija: 'الوسائد الهوائية: ما تقيسهاش أبدا',
    en: 'SRS airbags/pretensioners/sensors: specialist only, ' +
      'never probe, meter, power or repair SRS circuits, and ' +
      'follow the manual power-down procedure before work near ' +
      'them. A network fault code never justifies probing SRS.' },
  { id: 'safety-hv-orange', darija: 'الكابلات البرتقالية: خطر عالي',
    en: 'HV orange cables and hybrid/EV high-voltage systems: ' +
      'specialist only with manual HV isolation procedure and ' +
      'rated PPE/tools. Never probe, cut or repair orange ' +
      'cabling, and keep added wiring away from it.' },
  { id: 'safety-battery-disconnect', darija: 'فصل البطارية غير بإجراء الدليل',
    en: 'Battery disconnect only by the manual procedure for the ' +
      'exact car, including any wait time, auxiliary battery and ' +
      'relearns afterwards. Never disconnect or reconnect with ' +
      'modules mid-update or systems mid-cycle.' },
  { id: 'safety-ohmmeter-live', darija: 'ما تقيسش المقاومة والكهرباء خدامة',
    en: 'Never use an ohmmeter/continuity tester on a powered ' +
      'circuit, SRS circuit or HV circuit. Resistance checks ' +
      'only power-off and settled exactly as the manual directs; ' +
      'the meter injects voltage and readings otherwise lie.' },
  { id: 'safety-no-bridging', darija: 'ما توصلش أسلاك الشبكة ببعضها للتجربة',
    en: 'Never bridge CAN-H to CAN-L, bus wires to power/ground, ' +
      'or module outputs to battery as a test, and never add ' +
      'terminators/resistors to force a reading — module and ' +
      'harness damage and fire risk follow. Manual tests only.' },
  { id: 'safety-scope-ground', darija: 'أرضي الأوسيلوسكوب يقدر يدير قصر',
    en: 'Scope ground clips can short circuits to earth: connect ' +
      'only to a proven ground or use differential/isolated ' +
      'automotive scope methods per scope-maker and manual ' +
      'instructions. Prove the ground before clipping on.' },
  { id: 'safety-coding-security', darija: 'البرمجة والأمن غير للمتخصصين',
    en: 'Module coding, gateway configuration and any security/' +
      'immobiliser pairing: manual/dealer/specialist work with ' +
      'proof of ownership. No bypass or defeat procedure is ' +
      'given here, and wrong coding can disable safety systems.' }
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
function round6(n) { return Math.round(n * 1000000) / 1000000; }

/* baudBitTime(bitrateKbps) -> one bit period from a USER-ENTERED
   bit rate: period = 1 / rate. 500 kbit/s -> 2 µs. Exact bus
   rate is manual data. Null junk/zero/absurd. */
function baudBitTime(bitrateKbps) {
  var k = parseNum(bitrateKbps);
  if (k == null || k <= 0 || k > 100000) return null;
  var us = round4(1000 / k);
  var ns = round1(1000000 / k);
  return {
    bitrateKbps: round3(k), bitTimeUs: us, bitTimeNs: ns,
    label: 'Bit time at your entered ' + round3(k) + ' kbit/s: ' +
      '1/rate = ' + us + ' µs per bit (' + ns + ' ns) ' +
      '(exact bus rate is manual data, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* canFrameTime(bitrateKbps, bitsPerFrame) -> frame duration and
   theoretical max frames/s back-to-back, from USER-ENTERED rate
   and bits (include overhead/inter-frame bits in your bits if
   you want them counted). Null junk/zero/absurd. */
function canFrameTime(bitrateKbps, bitsPerFrame) {
  var k = parseNum(bitrateKbps), b = parseNum(bitsPerFrame);
  if (k == null || b == null) return null;
  if (k <= 0 || k > 100000 || b <= 0 || b > 100000) return null;
  var us = round2(b * 1000 / k);
  var ms = round4(us / 1000);
  var maxFps = round1(k * 1000 / b);
  return {
    bitrateKbps: round3(k), bitsPerFrame: round2(b),
    frameTimeUs: us, frameTimeMs: ms, maxFramesPerSecond: maxFps,
    label: 'Frame time: your entered ' + round2(b) + ' bits at ' +
      round3(k) + ' kbit/s = ' + us + ' µs (' + ms + ' ms) per ' +
      'frame, max ' + maxFps + ' frames/s back-to-back ' +
      '(arithmetic only; real frame length/overhead per manual/' +
      'protocol data, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* canBusLoad(bitrateKbps, framesPerSecond, bitsPerFrame) ->
   used kbit/s, load % and idle % from USER-ENTERED numbers.
   Over 100% is arithmetically impossible at those inputs.
   No OEM load limit is judged. Null junk/absurd. */
function canBusLoad(bitrateKbps, framesPerSecond, bitsPerFrame) {
  var k = parseNum(bitrateKbps), f = parseNum(framesPerSecond);
  var b = parseNum(bitsPerFrame);
  if (k == null || f == null || b == null) return null;
  if (k <= 0 || k > 100000 || f < 0 || f > 1000000 ||
      b <= 0 || b > 100000) return null;
  var usedKbps = round3(f * b / 1000);
  var loadPct = round2(f * b / (k * 1000) * 100);
  var idlePct = round2(100 - loadPct);
  var verdict = loadPct > 100
    ? 'OVER 100% — impossible at your entered numbers: frames ' +
      'would queue/be lost; re-check rate, bits and frames/s'
    : (loadPct === 100
      ? 'AT 100% — no idle time at all at your entered numbers'
      : 'below 100% at your entered numbers, leaving ' + idlePct +
        '% idle (acceptable load for the exact bus is manual/' +
        'design data, not judged here)');
  return {
    bitrateKbps: round3(k), framesPerSecond: round2(f),
    bitsPerFrame: round2(b), usedKbps: usedKbps,
    loadPct: loadPct, idlePct: idlePct, verdict: verdict,
    label: 'Bus load: your entered ' + round2(f) + ' frames/s x ' +
      round2(b) + ' bits = ' + usedKbps + ' kbit/s of ' +
      round3(k) + ' kbit/s = ' + loadPct + '% load: ' + verdict +
      ' (GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* framesPerSecondFromPeriod(periodMs) -> 1000 / period, for a
   USER-ENTERED message cycle time. Null junk/zero/absurd. */
function framesPerSecondFromPeriod(periodMs) {
  var p = parseNum(periodMs);
  if (p == null || p <= 0 || p > 1000000) return null;
  return round3(1000 / p);
}

/* terminationParallel(r1Ohms, r2Ohms) -> parallel resistance
   (r1*r2)/(r1+r2) of two USER-ENTERED terminators, e.g. the
   generic teaching pair 120 Ω || 120 Ω = 60 Ω. Whether those
   values belong on the exact bus is manual data.
   Null junk/zero/absurd. */
function terminationParallel(r1Ohms, r2Ohms) {
  var r1 = parseNum(r1Ohms), r2 = parseNum(r2Ohms);
  if (r1 == null || r2 == null) return null;
  if (r1 <= 0 || r1 > 100000 || r2 <= 0 || r2 > 100000) return null;
  var total = round3(r1 * r2 / (r1 + r2));
  return {
    r1Ohms: round3(r1), r2Ohms: round3(r2), totalOhms: total,
    label: 'Termination parallel: your entered ' + round3(r1) +
      ' Ω || ' + round3(r2) + ' Ω = ' + total + ' Ω measured ' +
      'across the pair (generic concept only — exact terminators ' +
      'and expected reading are manual data, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* terminationCheck(measuredOhms, expectedOhms, tolerancePct)
   -> difference between a USER-MEASURED power-off resistance
   and a USER-ENTERED expected value (from the manual). Pass/
   fail only against YOUR entered tolerance, if given.
   Null junk/negative/zero expected/absurd. */
function terminationCheck(measuredOhms, expectedOhms, tolerancePct) {
  var m = parseNum(measuredOhms), e = parseNum(expectedOhms);
  if (m == null || e == null) return null;
  if (m < 0 || m > 1000000 || e <= 0 || e > 1000000) return null;
  var tol = (tolerancePct == null || tolerancePct === '')
    ? null : parseNum(tolerancePct);
  if (tolerancePct != null && tolerancePct !== '' && tol == null) {
    return null;
  }
  if (tol != null && (tol < 0 || tol > 100)) return null;
  var diff = round3(m - e);
  var diffPct = round2((m - e) / e * 100);
  var verdict = tol == null
    ? 'no tolerance entered — difference only, no pass/fail judged'
    : (Math.abs(diffPct) <= tol
      ? 'within your entered ±' + round2(tol) + '% tolerance'
      : 'OUTSIDE your entered ±' + round2(tol) + '% tolerance — ' +
        'investigate topology/terminators per manual');
  return {
    measuredOhms: round3(m), expectedOhms: round3(e),
    diffOhms: diff, diffPct: diffPct,
    tolerancePct: tol == null ? null : round2(tol),
    verdict: verdict,
    label: 'Termination check: your measured ' + round3(m) +
      ' Ω (power-off) vs your entered expected ' + round3(e) +
      ' Ω = ' + diff + ' Ω (' + diffPct + '%): ' + verdict +
      ' (expected value/tolerance from manual only, ' +
      'GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* canDifferential(canHVolts, canLVolts) -> difference H-L and
   common-mode average (H+L)/2 from USER-MEASURED volts.
   Expected levels are manual/transceiver data, not judged.
   Null junk/absurd. */
function canDifferential(canHVolts, canLVolts) {
  var h = parseNum(canHVolts), l = parseNum(canLVolts);
  if (h == null || l == null) return null;
  if (h < -60 || h > 60 || l < -60 || l > 60) return null;
  var diff = round3(h - l);
  var common = round3((h + l) / 2);
  return {
    canHVolts: round3(h), canLVolts: round3(l),
    differentialVolts: diff, commonModeVolts: common,
    label: 'CAN differential: your measured CAN-H ' + round3(h) +
      ' V minus CAN-L ' + round3(l) + ' V = ' + diff +
      ' V difference, common-mode average ' + common + ' V ' +
      '(a DC meter averages dominant/recessive; expected levels ' +
      'are manual data, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* voltageDivider(vinVolts, r1Ohms, r2Ohms) -> Vout at the
   junction of R1 (top) and R2 (to ground): Vin*R2/(R1+R2),
   plus divider current. USER-ENTERED values; sensor/module
   divider values are manual data. Null junk/zero/absurd. */
function voltageDivider(vinVolts, r1Ohms, r2Ohms) {
  var v = parseNum(vinVolts), r1 = parseNum(r1Ohms);
  var r2 = parseNum(r2Ohms);
  if (v == null || r1 == null || r2 == null) return null;
  if (v < -60 || v > 60 || r1 < 0 || r1 > 10000000 ||
      r2 < 0 || r2 > 10000000 || (r1 + r2) <= 0) return null;
  var vout = round3(v * r2 / (r1 + r2));
  var ratio = round4(r2 / (r1 + r2));
  var ma = round3(v / (r1 + r2) * 1000);
  return {
    vinVolts: round3(v), r1Ohms: round3(r1), r2Ohms: round3(r2),
    voutVolts: vout, ratio: ratio, currentMilliAmps: ma,
    label: 'Voltage divider: your entered ' + round3(v) + ' V ' +
      'across R1 ' + round3(r1) + ' Ω + R2 ' + round3(r2) +
      ' Ω gives Vout = Vin×R2/(R1+R2) = ' + vout + ' V ' +
      '(ratio ' + ratio + ', divider current ' + ma + ' mA; ' +
      'correct values are manual data, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* awgToAreaMm2(awg) -> conductor area from AWG gauge using the
   standard AWG diameter definition d(mm)=0.127*92^((36-AWG)/39),
   area=pi*d^2/4. Generic conversion, verify wire type/stranding
   against manual/parts data. Null junk/out of range. */
function awgToAreaMm2(awg) {
  var a = parseNum(awg);
  if (a == null || a < -3 || a > 40) return null;
  var d = 0.127 * Math.pow(92, (36 - a) / 39);
  return round4(Math.PI * d * d / 4);
}

/* wireResistance(lengthM, areaMm2, conductors) -> copper wire
   resistance R = rho*L/A with generic rho approx 1.68e-8 ohm·m
   at about 20 °C (labelled verify). conductors 1 = one wire,
   2 = pair/loop; defaults to 1. Null junk/zero/absurd. */
function wireResistance(lengthM, areaMm2, conductors) {
  var len = parseNum(lengthM), area = parseNum(areaMm2);
  var cond = (conductors == null || conductors === '')
    ? 1 : parseNum(conductors);
  if (len == null || area == null || cond == null) return null;
  if (len < 0 || len > 10000 || area <= 0 || area > 1000) return null;
  if (cond !== Math.round(cond) || cond < 1 || cond > 4) return null;
  var ohms = round6(COPPER_RHO_OHM_M * len * cond / (area * 1e-6));
  return {
    lengthM: round3(len), areaMm2: round4(area),
    conductors: cond, resistanceOhms: ohms,
    label: 'Wire resistance: your entered ' + round3(len) + ' m x ' +
      cond + ' conductor(s) of ' + round4(area) + ' mm² copper ' +
      '≈ ' + ohms + ' Ω (R = rho×L/A, rho approx 1.68e-8 Ω·m ' +
      'at ~20 °C, generic teaching approximation — verify wire ' +
      'material/temperature/manual size, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* wireResistanceAwg(lengthM, awg, conductors) -> as above via
   AWG conversion. Null junk/absurd. */
function wireResistanceAwg(lengthM, awg, conductors) {
  var area = awgToAreaMm2(awg);
  if (area == null) return null;
  var r = wireResistance(lengthM, area, conductors);
  if (r == null) return null;
  r.awg = round2(parseNum(awg));
  return r;
}

/* wireVoltageDrop(amps, lengthM, areaMm2, conductors) ->
   V = I x R over the entered copper length. Allowed drop is
   manual data, not judged. Null junk/absurd. */
function wireVoltageDrop(amps, lengthM, areaMm2, conductors) {
  var a = parseNum(amps);
  var r = wireResistance(lengthM, areaMm2, conductors);
  if (a == null || r == null) return null;
  if (a < 0 || a > 1000) return null;
  var drop = round4(a * r.resistanceOhms);
  return {
    amps: round3(a), resistanceOhms: r.resistanceOhms,
    dropVolts: drop,
    label: 'Wire voltage drop: your entered ' + round3(a) + ' A ' +
      'through ' + r.resistanceOhms + ' Ω of entered copper = ' +
      drop + ' V drop (allowed drop is manual data, ' +
      'GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* resistanceAtTemp(resistance20Ohms, tempC) -> copper resistance
   temperature correction R = R20*(1+alpha*(T-20)), alpha approx
   0.00393/°C generic teaching approximation, labelled verify.
   Null junk/absurd. */
function resistanceAtTemp(resistance20Ohms, tempC) {
  var r = parseNum(resistance20Ohms), t = parseNum(tempC);
  if (r == null || t == null) return null;
  if (r < 0 || r > 1000000 || t < -60 || t > 300) return null;
  return round6(r * (1 + COPPER_ALPHA_PER_C * (t - 20)));
}

/* samplePointPct(tqBeforeSample, totalTq) -> sample point as a
   percent of the bit time from USER-ENTERED time quanta.
   Correct timing is manual/transceiver data, not judged.
   Null junk/before>total/absurd. */
function samplePointPct(tqBeforeSample, totalTq) {
  var before = parseNum(tqBeforeSample), total = parseNum(totalTq);
  if (before == null || total == null) return null;
  if (before < 0 || total <= 0 || before > total || total > 10000) {
    return null;
  }
  return round2(before / total * 100);
}

/* parasiticDrainBudget(milliAmps, hours) -> Ah used by a module
   not sleeping: (mA/1000) x hours, USER-ENTERED. Allowed drain
   and full method are manual/start23 data. Null junk/absurd. */
function parasiticDrainBudget(milliAmps, hours) {
  var ma = parseNum(milliAmps), h = parseNum(hours);
  if (ma == null || h == null) return null;
  if (ma < 0 || ma > 100000 || h < 0 || h > 100000) return null;
  var ah = round3(ma / 1000 * h);
  return {
    milliAmps: round2(ma), hours: round2(h), ampHours: ah,
    label: 'Parasitic drain budget: your entered ' + round2(ma) +
      ' mA for ' + round2(h) + ' h uses ' + ah + ' Ah ' +
      '(module-not-sleeping arithmetic only; allowed drain and ' +
      'battery reserve are manual/start23 data, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* ---------------- state (local only) ---------------- */

var CHECK_BY_ID = {};
CHECKS.forEach(function (c) { CHECK_BY_ID[c.id] = c; });

function emptyState() {
  return {
    version: 1,
    bitrateKbps: null, bitsPerFrame: null, framesPerSecond: null,
    periodMs: null,
    termR1: null, termR2: null,
    termMeasured: null, termExpected: null, termTolerancePct: null,
    canHVolts: null, canLVolts: null,
    dividerVin: null, dividerR1: null, dividerR2: null,
    wireLengthM: null, wireAreaMm2: null, wireAwg: null,
    wireConductors: null, wireAmps: null,
    drainMilliAmps: null, drainHours: null,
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
  out.bitrateKbps = cleanRange(raw.bitrateKbps, 0, 100000);
  out.bitsPerFrame = cleanRange(raw.bitsPerFrame, 0, 100000);
  out.framesPerSecond = cleanRange(raw.framesPerSecond, 0, 1000000);
  out.periodMs = cleanRange(raw.periodMs, 0, 1000000);
  out.termR1 = cleanRange(raw.termR1, 0, 100000);
  out.termR2 = cleanRange(raw.termR2, 0, 100000);
  out.termMeasured = cleanRange(raw.termMeasured, 0, 1000000);
  out.termExpected = cleanRange(raw.termExpected, 0, 1000000);
  out.termTolerancePct = cleanRange(raw.termTolerancePct, 0, 100);
  out.canHVolts = cleanRange(raw.canHVolts, -60, 60);
  out.canLVolts = cleanRange(raw.canLVolts, -60, 60);
  out.dividerVin = cleanRange(raw.dividerVin, -60, 60);
  out.dividerR1 = cleanRange(raw.dividerR1, 0, 10000000);
  out.dividerR2 = cleanRange(raw.dividerR2, 0, 10000000);
  out.wireLengthM = cleanRange(raw.wireLengthM, 0, 10000);
  out.wireAreaMm2 = cleanRange(raw.wireAreaMm2, 0, 1000);
  out.wireAwg = cleanRange(raw.wireAwg, -3, 40);
  out.wireConductors = cleanRange(raw.wireConductors, 1, 4);
  out.wireAmps = cleanRange(raw.wireAmps, 0, 1000);
  out.drainMilliAmps = cleanRange(raw.drainMilliAmps, 0, 100000);
  out.drainHours = cleanRange(raw.drainHours, 0, 100000);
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
  var bit = baudBitTime(s.bitrateKbps);
  var frame = canFrameTime(s.bitrateKbps, s.bitsPerFrame);
  var fpsFromPeriod = framesPerSecondFromPeriod(s.periodMs);
  var fps = s.framesPerSecond != null
    ? s.framesPerSecond : fpsFromPeriod;
  var load = canBusLoad(s.bitrateKbps, fps, s.bitsPerFrame);
  var termPar = terminationParallel(s.termR1, s.termR2);
  var termChk = terminationCheck(s.termMeasured, s.termExpected,
    s.termTolerancePct);
  var diff = canDifferential(s.canHVolts, s.canLVolts);
  var divider = voltageDivider(s.dividerVin, s.dividerR1,
    s.dividerR2);
  var awgArea = awgToAreaMm2(s.wireAwg);
  var area = s.wireAreaMm2 != null ? s.wireAreaMm2 : awgArea;
  var wire = wireResistance(s.wireLengthM, area, s.wireConductors);
  var wireDrop = wireVoltageDrop(s.wireAmps, s.wireLengthM, area,
    s.wireConductors);
  var drain = parasiticDrainBudget(s.drainMilliAmps, s.drainHours);
  var lines = [];
  lines.push('MecanoData — CAN/LIN network diagnostics ' +
    '(GENERIC—VERIFY — NOT OEM)');
  lines.push('Baud rates, topology, termination, voltages, ' +
    'wiring, connector identification and coding only from the ' +
    'official manual for this exact car; no pinout is given. ' +
    'Never probe SRS/airbag circuits. HV orange cables: ' +
    'specialist only.');
  lines.push('');
  lines.push('Bit time: ' + (bit == null
    ? '— enter bit rate kbit/s (manual value for this bus)'
    : bit.label));
  lines.push('Frame time: ' + (frame == null
    ? '— enter bit rate and bits per frame'
    : frame.label));
  if (fpsFromPeriod != null) {
    lines.push('Cycle period: your entered ' + s.periodMs +
      ' ms = ' + fpsFromPeriod + ' frames/s (GENERIC—VERIFY)');
  }
  lines.push('Bus load: ' + (load == null
    ? '— enter bit rate, frames/s (or period) and bits/frame'
    : load.label));
  lines.push('Termination parallel: ' + (termPar == null
    ? '— enter both terminator ohms (manual topology)'
    : termPar.label));
  lines.push('Termination check: ' + (termChk == null
    ? '— enter power-off measured ohms and YOUR expected ohms ' +
      'from the manual'
    : termChk.label));
  lines.push('CAN differential: ' + (diff == null
    ? '— enter measured CAN-H and CAN-L volts'
    : diff.label));
  lines.push('Voltage divider: ' + (divider == null
    ? '— enter Vin, R1 and R2'
    : divider.label));
  if (awgArea != null) {
    lines.push('Wire gauge: your entered AWG ' + s.wireAwg +
      ' ≈ ' + awgArea + ' mm² copper area (generic conversion, ' +
      'GENERIC—VERIFY)');
  }
  lines.push('Wire resistance: ' + (wire == null
    ? '— enter length m and area mm² (or AWG), conductors 1/2'
    : wire.label));
  if (wireDrop != null) {
    lines.push('Wire voltage drop: ' + wireDrop.label);
  }
  lines.push('Parasitic drain (module not sleeping): ' +
    (drain == null
      ? '— enter measured mA and hours (full method in start23)'
      : drain.label));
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
  BASICS.forEach(function (it) { push('basic', it, it.en + ' ' + it.note); });
  NETWORKS.forEach(function (it) {
    push('network', it, it.en + ' ' + it.note);
  });
  TESTING.forEach(function (it) {
    push('testing', it, it.en + ' ' + it.note);
  });
  REPAIR.forEach(function (it) { push('repair', it, it.en + ' ' + it.note); });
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
    var raw = lsRaw(CAN_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(CAN_KEY, JSON.stringify(sanitizeState(state)));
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
  return '<div class="card" data-can26-item="' + esc(it.id) + '">' +
    '<p><strong>' + esc(it.en) + '</strong></p>' + darijaHtml(it.darija) +
    bodyHtml + '</div>';
}

function noteCards(list) {
  return list.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');
}

/* renderCan26(rootEl) — parent integrates tab can26 with
   root element id can26Root; defensive, local only. */
function renderCan26(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var faultHtml = FAULTS.map(function (it) {
    return cardHtml(it,
      '<p class="muted"><strong>Likely cause:</strong> ' + esc(it.cause) +
      '</p><p class="muted"><strong>Next check:</strong> ' + esc(it.next) +
      '</p>');
  }).join('');

  var checkHtml = CHECKS.map(function (it) {
    return '<div class="card" data-can26-item="' + esc(it.id) + '">' +
      '<label><input type="checkbox" data-can26-check="' + esc(it.id) +
      '"' + (state.checks[it.id] ? ' checked' : '') + '> <strong>' +
      esc(it.en) + '</strong></label>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (it) {
    return '<div class="card" data-can26-item="' + esc(it.id) + '">' +
      '<p>⚠️ ' + esc(it.en) + '</p>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  function numInput(field, label, value, ph) {
    return '<label>' + label +
      '<input type="number" inputmode="decimal" step="any" ' +
      'data-can26-field="' + field + '" value="' +
      esc(value == null ? '' : value) + '" placeholder="' + ph +
      '"></label>';
  }

  el.innerHTML =
    '<div class="card"><h3>🔌 CAN/LIN network diagnostics</h3>' +
    '<p><span class="badge warnb">GENERIC—VERIFY — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Generic network guide only — not OEM data, ' +
    'no pinout given. <strong>Baud rates, topology, termination, ' +
    'voltages, wiring, connector identification and coding only ' +
    'from the official manual for the exact car. Never probe ' +
    'SRS/airbag circuits. HV orange cables: specialist ' +
    'only.</strong> Saved on this device only.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-can26-search placeholder="e.g. gateway, termination, البوابة">' +
    '</label>' +
    '<p class="muted" data-can26-msg role="status" ' +
    'aria-live="polite"></p></div>' +

    '<div class="card"><h3>🧮 Calculators</h3>' +
    '<p class="muted">Bit time, frame time and bus load — your ' +
    'entered bit rate (manual value for this bus), bits per frame ' +
    'and frames/s or cycle period. Arithmetic only; acceptable ' +
    'load is manual/design data.</p>' +
    '<div class="row">' +
    numInput('bitrateKbps', 'Bit rate (kbit/s, manual)',
      state.bitrateKbps, 'manual value') +
    numInput('bitsPerFrame', 'Bits per frame', state.bitsPerFrame,
      'e.g. 100') +
    numInput('framesPerSecond', 'Frames per second',
      state.framesPerSecond, 'e.g. 1000') +
    numInput('periodMs', 'Or cycle period (ms)', state.periodMs,
      'e.g. 10') +
    '</div><p data-can26-bus-result></p>' +
    '<p class="muted">Termination — parallel resistance of your ' +
    'entered terminators, and your power-off measured ohms vs ' +
    'YOUR expected ohms from the manual (generic ~60 Ω concept ' +
    'is verify-only, not a specification).</p>' +
    '<div class="row">' +
    numInput('termR1', 'Terminator 1 (Ω)', state.termR1, 'manual value') +
    numInput('termR2', 'Terminator 2 (Ω)', state.termR2, 'manual value') +
    numInput('termMeasured', 'Measured power-off (Ω)',
      state.termMeasured, 'your meter') +
    numInput('termExpected', 'Expected (Ω, manual)',
      state.termExpected, 'manual value') +
    numInput('termTolerancePct', 'Your tolerance ±%',
      state.termTolerancePct, 'optional') +
    '</div><p data-can26-term-result></p>' +
    '<p class="muted">CAN differential — your measured CAN-H and ' +
    'CAN-L volts; a DC meter averages dominant/recessive and ' +
    'expected levels are manual data.</p>' +
    '<div class="row">' +
    numInput('canHVolts', 'Measured CAN-H (V)', state.canHVolts,
      'your meter') +
    numInput('canLVolts', 'Measured CAN-L (V)', state.canLVolts,
      'your meter') +
    '</div><p data-can26-diff-result></p>' +
    '<p class="muted">Voltage divider — Vout = Vin×R2/(R1+R2) on ' +
    'your entered volts/ohms; correct values are manual data.</p>' +
    '<div class="row">' +
    numInput('dividerVin', 'Vin (V)', state.dividerVin, 'e.g. 5') +
    numInput('dividerR1', 'R1 top (Ω)', state.dividerR1, 'e.g. 1000') +
    numInput('dividerR2', 'R2 to ground (Ω)', state.dividerR2,
      'e.g. 1000') +
    '</div><p data-can26-divider-result></p>' +
    '<p class="muted">Wire resistance by length/gauge — copper ' +
    'R = rho×L/A, rho approx 1.68e-8 Ω·m at ~20 °C (generic ' +
    'approximation, verify). Conductors: 1 = one wire, 2 = pair. ' +
    'Enter area mm² or AWG.</p>' +
    '<div class="row">' +
    numInput('wireLengthM', 'Length (m)', state.wireLengthM, 'e.g. 5') +
    numInput('wireAreaMm2', 'Area (mm²)', state.wireAreaMm2,
      'e.g. 0.5') +
    numInput('wireAwg', 'Or AWG gauge', state.wireAwg, 'e.g. 22') +
    numInput('wireConductors', 'Conductors (1 or 2)',
      state.wireConductors, '1 or 2') +
    numInput('wireAmps', 'Amps for drop (A, optional)',
      state.wireAmps, 'optional') +
    '</div><p data-can26-wire-result></p>' +
    '<p class="muted">Parasitic drain — module not sleeping: ' +
    'your mA × hours into Ah (full sleep/drain method in ' +
    'start23, allowed drain is manual data).</p>' +
    '<div class="row">' +
    numInput('drainMilliAmps', 'Measured drain (mA)',
      state.drainMilliAmps, 'e.g. 200') +
    numInput('drainHours', 'Hours parked', state.drainHours,
      'e.g. 24') +
    '</div><p data-can26-drain-result></p></div>' +

    '<div class="card"><h3>🔌 CAN basics</h3>' +
    noteCards(BASICS) + '</div>' +
    '<div class="card"><h3>🌐 Gateway, LIN, FlexRay, Ethernet</h3>' +
    noteCards(NETWORKS) + '</div>' +
    '<div class="card"><h3>🔎 Scope &amp; multimeter checks</h3>' +
    noteCards(TESTING) + '</div>' +
    '<div class="card"><h3>🛠️ Wiring &amp; module repair</h3>' +
    noteCards(REPAIR) + '</div>' +
    '<div class="card"><h3>🩺 Fault checklist</h3>' + faultHtml + '</div>' +
    '<div class="card"><h3>✅ Checklist</h3>' +
    '<p class="muted">Tick what is done; ticks go into the copied ' +
    'summary.</p>' + checkHtml + '</div>' +
    '<div class="card"><h3>⚠️ Safety</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes<input type="text" maxlength="500" ' +
    'data-can26-field="notes" value="' + esc(state.notes) +
    '" placeholder="e.g. which bus, modules offline, measured ohms"></label>' +
    '<div class="btnrow">' +
    '<button type="button" data-can26-copy>Copy summary</button>' +
    '<button type="button" data-can26-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-can26-preview>' + esc(summaryText(state)) +
    '</pre></details></div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-can26-msg]'); if (m) m.textContent = t; }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function refreshResults() {
    var bit = baudBitTime(state.bitrateKbps);
    var frame = canFrameTime(state.bitrateKbps, state.bitsPerFrame);
    var fpsFromPeriod = framesPerSecondFromPeriod(state.periodMs);
    var fps = state.framesPerSecond != null
      ? state.framesPerSecond : fpsFromPeriod;
    var load = canBusLoad(state.bitrateKbps, fps, state.bitsPerFrame);
    var busEl = q('[data-can26-bus-result]');
    if (busEl) busEl.textContent =
      'Bit time: ' + (bit == null
        ? '— enter bit rate kbit/s (manual value).' : bit.label) +
      ' Frame: ' + (frame == null
        ? '— enter bits per frame.' : frame.label) +
      ' Load: ' + (load == null
        ? '— enter frames/s or period.' : load.label);
    var termPar = terminationParallel(state.termR1, state.termR2);
    var termChk = terminationCheck(state.termMeasured,
      state.termExpected, state.termTolerancePct);
    var termEl = q('[data-can26-term-result]');
    if (termEl) termEl.textContent =
      'Parallel: ' + (termPar == null
        ? '— enter both terminator ohms (manual topology).'
        : termPar.label) +
      ' Check: ' + (termChk == null
        ? '— enter power-off measured + your expected ohms (manual).'
        : termChk.label);
    var diff = canDifferential(state.canHVolts, state.canLVolts);
    var diffEl = q('[data-can26-diff-result]');
    if (diffEl) diffEl.textContent = 'Differential: ' + (diff == null
      ? '— enter measured CAN-H + CAN-L volts (GENERIC—VERIFY).'
      : diff.label);
    var divider = voltageDivider(state.dividerVin, state.dividerR1,
      state.dividerR2);
    var divEl = q('[data-can26-divider-result]');
    if (divEl) divEl.textContent = 'Divider: ' + (divider == null
      ? '— enter Vin, R1 and R2 (GENERIC—VERIFY).' : divider.label);
    var awgArea = awgToAreaMm2(state.wireAwg);
    var area = state.wireAreaMm2 != null ? state.wireAreaMm2 : awgArea;
    var wire = wireResistance(state.wireLengthM, area,
      state.wireConductors);
    var wireDrop = wireVoltageDrop(state.wireAmps, state.wireLengthM,
      area, state.wireConductors);
    var wireEl = q('[data-can26-wire-result]');
    if (wireEl) wireEl.textContent =
      'Wire: ' + (wire == null
        ? '— enter length + area mm² (or AWG) (GENERIC—VERIFY).'
        : wire.label) +
      (awgArea == null ? ''
        : ' AWG ' + state.wireAwg + ' ≈ ' + awgArea + ' mm².') +
      (wireDrop == null ? '' : ' ' + wireDrop.label);
    var drain = parasiticDrainBudget(state.drainMilliAmps,
      state.drainHours);
    var drainEl = q('[data-can26-drain-result]');
    if (drainEl) drainEl.textContent = 'Drain budget: ' +
      (drain == null
        ? '— enter measured mA + hours parked (GENERIC—VERIFY).'
        : drain.label);
    var pre = q('[data-can26-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  var RANGES = {
    bitrateKbps: [0, 100000], bitsPerFrame: [0, 100000],
    framesPerSecond: [0, 1000000], periodMs: [0, 1000000],
    termR1: [0, 100000], termR2: [0, 100000],
    termMeasured: [0, 1000000], termExpected: [0, 1000000],
    termTolerancePct: [0, 100],
    canHVolts: [-60, 60], canLVolts: [-60, 60],
    dividerVin: [-60, 60], dividerR1: [0, 10000000],
    dividerR2: [0, 10000000],
    wireLengthM: [0, 10000], wireAreaMm2: [0, 1000],
    wireAwg: [-3, 40], wireConductors: [1, 4],
    wireAmps: [0, 1000],
    drainMilliAmps: [0, 100000], drainHours: [0, 100000]
  };
  Array.prototype.forEach.call(el.querySelectorAll('[data-can26-field]'),
    function (input) {
      input.addEventListener('input', function () {
        var field = input.getAttribute('data-can26-field');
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

  Array.prototype.forEach.call(el.querySelectorAll('[data-can26-check]'),
    function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-can26-check');
        if (!CHECK_BY_ID[id]) return;
        if (box.checked) state.checks[id] = true;
        else delete state.checks[id];
        persist();
        refreshResults();
      });
    });

  var search = q('[data-can26-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(el.querySelectorAll('[data-can26-item]'),
      function (node) {
        var on = !!hits[node.getAttribute('data-can26-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80) ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-can26-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-can26-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderCan26(el);
  });
}

var api = {
  renderCan26: renderCan26,
  BASICS: BASICS,
  NETWORKS: NETWORKS,
  TESTING: TESTING,
  REPAIR: REPAIR,
  FAULTS: FAULTS,
  CHECKS: CHECKS,
  SAFETY: SAFETY,
  CAN_KEY: CAN_KEY,
  TAB_ID: TAB_ID,
  ROOT_ID: ROOT_ID,
  GENERIC: GENERIC,
  COPPER_RHO_OHM_M: COPPER_RHO_OHM_M,
  baudBitTime: baudBitTime,
  canFrameTime: canFrameTime,
  canBusLoad: canBusLoad,
  framesPerSecondFromPeriod: framesPerSecondFromPeriod,
  terminationParallel: terminationParallel,
  terminationCheck: terminationCheck,
  canDifferential: canDifferential,
  voltageDivider: voltageDivider,
  awgToAreaMm2: awgToAreaMm2,
  wireResistance: wireResistance,
  wireResistanceAwg: wireResistanceAwg,
  wireVoltageDrop: wireVoltageDrop,
  resistanceAtTemp: resistanceAtTemp,
  samplePointPct: samplePointPct,
  parasiticDrainBudget: parasiticDrainBudget,
  sanitizeState: sanitizeState,
  searchItems: searchItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoCan26 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
