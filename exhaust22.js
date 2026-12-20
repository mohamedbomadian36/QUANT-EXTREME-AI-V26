'use strict';
/* MecanoData exhaust22 (v22) — LOCAL ONLY, no network, nothing sent.
   💨 Exhaust & emissions pro generic guide (GENERIC — NOT OEM).
   Manifold/flex/cat/GPF/DPF/SCR/mufflers, lambda control and fuel
   trims, readiness monitors, APK/ITV emissions-test concept,
   DPF/GPF soot vs ash and regeneration, EGR, AdBlue/SCR, lambda
   and NOx sensors, smoke/odour mapping and leak finding. Every
   value is GENERIC—VERIFY: emission limits, soot/pressure
   thresholds, regeneration procedures, sensor specs and torques
   only from the official manual / test rules for the exact car.
   This guide never invents an OEM specification or an official
   test limit — calculators only convert or compare numbers the
   user enters, with generic bands labelled verify. Never delete
   or bypass DPF/GPF/EGR/SCR/cat: illegal and an inspection fail.
   State lives in localStorage key mecano_exhaust22_v1 (this device
   only). Pure helpers first (tested in Node by
   test-exhaust22.mjs); DOM rendering is defensive (guarded
   localStorage, esc() on all user text). */
(function () {

var EXHAUST_KEY = 'mecano_exhaust22_v1';
var GENERIC = 'GENERIC — NOT OEM';

function part(id, en, darija, note) {
  return { id: id, en: en, darija: darija, note: note };
}

/* ---------------- exhaust components ---------------- */

var COMPONENTS = [
  part('comp-manifold', 'Exhaust manifold: collect and route gas',
    'مجمع العادم كيجمع الغاز',
    'GENERIC—VERIFY: the manifold collects exhaust pulses from ' +
    'each cylinder into one pipe toward the turbo/cat. Cracks, ' +
    'warped flanges and broken studs tick/chuff when cold and may ' +
    'quiet when hot as metal expands. Soot tracks at a joint mark ' +
    'a leak path. Studs snap easily — penetrating oil, heat ' +
    'judgement and manual torque/sequence only.'),
  part('comp-turbo-downpipe', 'Turbo outlet / downpipe concept',
    'أنبوب الخروج من التيربو',
    'GENERIC—VERIFY: on turbo cars the downpipe leaves the ' +
    'turbine outlet, often straight into a close-coupled cat/DPF ' +
    'so aftertreatment heats fast. Leaks here lose boost control ' +
    'accuracy, upset lambda/pressure readings and can cook nearby ' +
    'wiring. Heat shields are functional, not decoration — refit ' +
    'them all.'),
  part('comp-flex', 'Flex section (flexible joint)',
    'الوصلة المرنة ديال الشاكمان',
    'GENERIC—VERIFY: the braided/bellows flex absorbs engine ' +
    'rocking so the rest of the exhaust is not shaken apart. A ' +
    'torn flex blows loudly, smells in the cabin and can set ' +
    'lambda/trim faults if it leaks before sensors. Check engine ' +
    'mounts too: excess engine movement kills the new flex again. ' +
    'Weld-in or clamp replacements must keep alignment/length.'),
  part('comp-cat', 'Catalytic converter (cat) function',
    'المحفز كينقي الغاز',
    'GENERIC—VERIFY: a three-way petrol cat converts CO, HC and ' +
    'NOx when hot and fed near lambda 1; a diesel oxidation cat ' +
    'mainly handles CO/HC and helps DPF/SCR chemistry. Misfire, ' +
    'oil/coolant burning, rich running or leaded/contaminated ' +
    'fuel can melt or poison it. Rattle = broken substrate; ' +
    'efficiency codes need diagnosis, not automatic replacement.'),
  part('comp-gpf-dpf', 'GPF / DPF particulate filter function',
    'فلتر الجسيمات ديال الديزل والبنزين',
    'GENERIC—VERIFY: DPF (diesel) and GPF/OPF (petrol) trap soot ' +
    'particles in a wall-flow filter and burn them off in ' +
    'regeneration. They are filters, so some pressure drop is ' +
    'normal and rises with soot/ash load. Removal or hollowing ' +
    'is illegal in most markets, fails APK/ITV-type inspection ' +
    'and can set faults — never offer or do it.'),
  part('comp-scr', 'SCR catalyst + AdBlue injector function',
    'محفز SCR وحقن الأدبلو',
    'GENERIC—VERIFY: selective catalytic reduction injects ' +
    'AdBlue (urea solution) into hot exhaust; it forms ammonia ' +
    'which converts NOx to nitrogen and water in the SCR brick. ' +
    'Needs correct fluid, dosing, temperature and NOx feedback. ' +
    'Crystals, a blocked injector or wrong fluid set NOx/quality ' +
    'faults and eventually a no-start countdown.'),
  part('comp-mufflers', 'Centre/rear mufflers (silencers) and resonator',
    'كاتمات الصوت الوسطى والخلفية',
    'GENERIC—VERIFY: mufflers cut noise with chambers, ' +
    'perforated tubes and packing; a resonator targets drone at ' +
    'a certain rpm. Internal collapse/blockage strangles power ' +
    'and raises backpressure; external rust-through blows and ' +
    'fails inspection. A louder note after a bang/rattle often ' +
    'means loose internals, not a tuning gain.'),
  part('comp-hangers', 'Rubber hangers, brackets and heat shields',
    'علاقات المطاط ودروع الحرارة',
    'GENERIC—VERIFY: rubber hangers carry the system weight and ' +
    'isolate vibration; perished/stretched rubbers let pipes ' +
    'sag, knock the floor/axle, strain flex and flanges, and ' +
    'misalign the tailpipe. Heat shields stop floor, fuel/brake ' +
    'lines and wiring cooking — a rattling shield needs fixing, ' +
    'not removal.'),
  part('comp-gaskets-clamps', 'Gaskets, V-band/clamps and sealing rings',
    'الجوانات والمشابك ديال الشاكمان',
    'GENERIC—VERIFY: exhaust joints seal with crush gaskets, ' +
    'fire rings or V-band clamps on clean flat faces. Reusing a ' +
    'crushed gasket or clamping over rust/scale leaves a leak ' +
    'that ticks, soots and can pull in air before a lambda ' +
    'sensor. Renew gaskets/nuts as the manual states; exhaust ' +
    'paste is not a substitute for a flat joint.'),
  part('comp-tailpipe', 'Tailpipe: soot, water and what is normal',
    'طرف الشاكمان: السخام والماء',
    'GENERIC—VERIFY: light dry soot (diesel without/with tired ' +
    'DPF), clean grey-brown (healthy petrol) and water drips on ' +
    'cold start from condensation are commonly normal. Thick ' +
    'wet black soot, blue/white smoke, a sweet smell or heavy ' +
    'oil at the tip are not — map smoke colour/odour below and ' +
    'diagnose the engine, not just the pipe.')
];

/* ---------------- emissions concepts ---------------- */

var EMISSIONS = [
  part('emis-lambda-control', 'Lambda control: closed loop around lambda 1',
    'التحكم في لامبدا حول واحد',
    'GENERIC—VERIFY: lambda = actual air-fuel ratio divided by ' +
    'the stoichiometric ratio for that fuel. Petrol three-way ' +
    'cats work best near lambda 1, so the ECU trims fuel using ' +
    'the upstream lambda sensor in closed loop once warm. Cold ' +
    'start, full load enrichment and overrun cut-off are open-' +
    'loop exceptions by design, not faults.'),
  part('emis-fuel-trims', 'Short/long fuel trims: reading the sign',
    'تصحيحات الوقود القصيرة والطويلة',
    'GENERIC—VERIFY: positive trim = ECU adding fuel because it ' +
    'sees lean (air leak, low fuel pressure, MAF under-reading, ' +
    'exhaust leak before sensor); negative trim = removing fuel ' +
    'because it sees rich (leaking injector, high pressure, MAF ' +
    'over-reading, purge fault). Judge total trim and whether it ' +
    'changes with rpm/load; maker limits decide, not a universal ' +
    'number.'),
  part('emis-trim-rpm-pattern', 'Trim pattern idle vs raised rpm',
    'التصحيح في الرالانتي ولا مع الدورات',
    'GENERIC—VERIFY: lean trim worst at idle and improving with ' +
    'rpm classically fits a small unmetered air leak (its share ' +
    'of total air shrinks as airflow rises). Lean trim growing ' +
    'with load fits fuel delivery/MAF range problems. Record ' +
    'trims at idle and steady raised rpm before touching parts; ' +
    'clearing codes resets learned trim and hides evidence.'),
  part('emis-readiness', 'Readiness monitors concept (OBD)',
    'مراقبات الجاهزية ديال OBD',
    'GENERIC—VERIFY: readiness monitors are ECU self-tests ' +
    '(cat, lambda, EGR, evap, DPF/SCR and more) that run only ' +
    'when enabling conditions are met. Incomplete after code-' +
    'clearing or battery disconnect is normal until drive cycles ' +
    'complete; inspections may check readiness so clearing codes ' +
    'just before APK/ITV can fail or defer the test.'),
  part('emis-apk-itv-concept', 'APK / ITV emissions test concept',
    'فحص الانبعاثات في APK وITV',
    'GENERIC—VERIFY: periodic inspections typically check for ' +
    'leaks, missing/tampered aftertreatment, warning lamps/OBD ' +
    'faults and tailpipe gas or smoke opacity against the ' +
    'official limit for that car/fuel/age. This guide states no ' +
    'official limit: enter the limit from the test rules/report ' +
    'into the calculator and compare only against that.'),
  part('emis-gas-meanings', 'CO, HC, NOx, O2, CO2 at the tailpipe',
    'معنى غازات العادم',
    'GENERIC—VERIFY: high CO suggests rich/incomplete combustion; ' +
    'high HC suggests misfire, rich or oil burning; high NOx ' +
    'suggests hot lean combustion or EGR/SCR problems; O2 high ' +
    'with lean signs suggests air leak/misfire dilution. CO2 is ' +
    'the combustion-efficiency companion gas. Always interpret ' +
    'the set together at the stated rpm/temperature.'),
  part('emis-obd-lamp', 'Emissions warning lamp / MIL concept',
    'لمبة تحذير الانبعاثات',
    'GENERIC—VERIFY: the engine/emissions lamp means the ECU ' +
    'stored a fault affecting emissions or aftertreatment; ' +
    'flashing on many petrol cars means active misfire that can ' +
    'overheat the cat — reduce load and diagnose promptly. ' +
    'Reading codes without freeze-frame/live data, or clearing ' +
    'and hoping, wastes the evidence the car recorded.'),
  part('emis-warm-up', 'Why aftertreatment needs heat (light-off)',
    'المحفز خاصو يسخن باش يخدم',
    'GENERIC—VERIFY: cats, DPF regen and SCR dosing only work ' +
    'above maker-set exhaust temperatures (light-off/working ' +
    'window). Short cold trips, a stuck-open thermostat, exhaust ' +
    'leaks cooling gas, or a dead temperature sensor can keep ' +
    'the system cold, failing emissions/regen even with good ' +
    'hardware. Verify coolant/exhaust temperatures in live data.'),
  part('emis-tamper-illegal', 'Deleting/bypassing emissions kit is illegal',
    'حذف أنظمة الانبعاثات ممنوع قانونيا',
    'GENERIC—VERIFY: removing or bypassing DPF/GPF, cat, EGR or ' +
    'SCR, fitting emulators, or remapping to hide faults is ' +
    'illegal in the EU/UK and many other markets, fails APK/ITV, ' +
    'can void insurance/warranty and harms air quality. Diagnose ' +
    'and repair the root cause; refuse delete work plainly.')
];

/* ---------------- DPF / GPF ---------------- */

var DPF = [
  part('dpf-soot-vs-ash', 'Soot vs ash: burnable vs permanent',
    'السخام كيتحرق والرماد كيبقى',
    'GENERIC—VERIFY: soot is carbon that regeneration burns to ' +
    'gas; ash is incombustible residue from oil additives/fuel ' +
    'that stays and slowly fills the filter over its life. High ' +
    'ash needs professional cleaning or replacement per maker ' +
    'criteria — more regenerations do not remove ash. Wrong oil ' +
    'spec raises ash rate.'),
  part('dpf-passive-regen', 'Passive regeneration concept',
    'التجديد السلبي أثناء السير',
    'GENERIC—VERIFY: during sustained hotter running (steady ' +
    'road/motorway load) exhaust heat plus NO2 chemistry can ' +
    'oxidise soot continuously without a special event. It needs ' +
    'temperature and time; gentle short trips rarely provide ' +
    'either, so soot climbs even though nothing is broken yet.'),
  part('dpf-active-regen', 'Active regeneration concept',
    'التجديد النشط بأمر من الكمبيوتر',
    'GENERIC—VERIFY: when modelled soot reaches a maker ' +
    'threshold the ECU deliberately raises exhaust temperature ' +
    '(late/post injection, throttle/EGR strategy, glow or ' +
    'dosing help) to burn soot. Signs can include raised idle, ' +
    'fans running, hot smell and worse economy. Interrupting it ' +
    'repeatedly by switching off leaves soot and can dilute oil.'),
  part('dpf-service-regen', 'Service/forced regeneration: workshop only',
    'التجديد القسري غير في الورشة',
    'GENERIC—VERIFY: a scan-tool service regeneration is a ' +
    'controlled workshop procedure with preconditions (faults ' +
    'fixed, oil level/quality, fuel, temperatures, safe area). ' +
    'Never force one on an overloaded, oil-diluted, leaking or ' +
    'faulty car, indoors, or near flammables: exhaust gets ' +
    'extremely hot and a cracked/leaking system is a fire risk. ' +
    'Follow the exact maker procedure or do not run it.'),
  part('dpf-diff-pressure', 'Differential pressure sensor concept',
    'حساس فرق الضغط ديال الفلتر',
    'GENERIC—VERIFY: hoses before/after the filter feed a ' +
    'differential-pressure sensor; the ECU infers soot load from ' +
    'pressure drop at a given flow/rpm. Split/blocked hoses, ' +
    'water in lines, swapped pipes or sensor drift fake a full ' +
    'or empty filter. A pressure number means little without ' +
    'rpm/load and the maker test conditions.'),
  part('dpf-short-trips', 'Why short trips clog a DPF/GPF',
    'المشاوير القصيرة كتسد الفلتر',
    'GENERIC—VERIFY: cold starts make more soot and exhaust ' +
    'never stays hot long enough for passive burn or to finish ' +
    'an active regen; each aborted regen can add fuel to oil. ' +
    'The fix pattern is regular fully-warm longer runs as the ' +
    'handbook describes, fixing thermostat/sensor faults, and ' +
    'correct oil — not repeated forced regens.'),
  part('dpf-oil-dilution', 'Oil dilution warning during regen',
    'تخفيف الزيت بالوقود خطر',
    'GENERIC—VERIFY: post-injected fuel for active regen can ' +
    'wash past rings into the sump, raising oil level and ' +
    'thinning it, especially with repeated aborted regens. ' +
    'Rising oil level, diesel smell on dipstick or an oil-' +
    'service warning after regen trouble means check level/' +
    'quality now and change oil/filter per manual before more ' +
    'regens — diluted oil wears bearings and turbos.'),
  part('dpf-temp-sensors', 'Exhaust temperature sensors and regen',
    'حساسات حرارة العادم والتجديد',
    'GENERIC—VERIFY: temperature sensors before/after turbo, ' +
    'cat and filter let the ECU control and protect regen. A ' +
    'sensor reading implausibly low/high, open circuit or slow ' +
    'can block regen, abort it, or set over-temperature faults. ' +
    'Compare sensors cold (all near ambient) then during warm-up ' +
    'before condemning the filter itself.'),
  part('dpf-gpf-petrol', 'Petrol GPF differences (generic)',
    'فلتر البنزين GPF',
    'GENERIC—VERIFY: petrol particulate filters usually ' +
    'regenerate more easily because petrol exhaust runs hotter ' +
    'and overrun fuel cut gives oxygen to burn soot. They still ' +
    'suffer from misfire/oil burning, short-trip use and sensor ' +
    'faults, and some use pressure sensing like a DPF. Maker ' +
    'procedure decides; do not copy diesel routines blindly.'),
  part('dpf-root-cause', 'A full filter is often a symptom',
    'الفلتر المسدود غالبا عرض ماشي سبب',
    'GENERIC—VERIFY: excess soot comes from boost leaks, EGR/' +
    'injector/MAF faults, thermostat stuck open, wrong oil, ' +
    'misfire or driving pattern. Cleaning/replacing a DPF ' +
    'without fixing the root cause guarantees a comeback. Record ' +
    'soot/ash values, differential pressure at stated rpm, fault ' +
    'codes and regen history before and after repair.')
];

/* ---------------- EGR + AdBlue/SCR ---------------- */

var EGRSCR = [
  part('egr-job', 'EGR job: lower NOx with inert gas',
    'خدمة EGR: تنقيص أكاسيد النيتروجين',
    'GENERIC—VERIFY: exhaust gas recirculation routes a ' +
    'controlled amount of exhaust back into intake air, lowering ' +
    'peak combustion temperature and NOx. It is normally closed ' +
    'at idle/full load on many designs and active at part load. ' +
    'Stuck open: rough idle, smoke, stalling. Stuck closed/' +
    'blocked: NOx faults, possible knock/pinking on petrol.'),
  part('egr-high-pressure', 'High-pressure EGR route',
    'EGR ديال الضغط العالي',
    'GENERIC—VERIFY: high-pressure EGR takes gas before the ' +
    'turbo (manifold side) to the intake manifold, often through ' +
    'an EGR cooler. It responds fast but carries hotter, dirtier ' +
    'gas, so valve/cooler carbon and cooler leaks are common. ' +
    'Coolant loss with white smoke can be an EGR cooler leak — ' +
    'prove it before condemning head gasket/turbo.'),
  part('egr-low-pressure', 'Low-pressure EGR route',
    'EGR ديال الضغط المنخفض',
    'GENERIC—VERIFY: low-pressure EGR takes cleaned gas after ' +
    'DPF/aftertreatment and feeds it before the turbo/compressor. ' +
    'Gas is cleaner/cooler but the long route can condense ' +
    'moisture, ice or foul sensors/compressor, and needs ' +
    'pressure control (often an exhaust flap). Many modern ' +
    'diesels use both routes under ECU strategy.'),
  part('egr-carbon-cooler', 'Carbon fouling and EGR cooler faults',
    'الكربون ومبرد EGR',
    'GENERIC—VERIFY: soot + oil vapour bakes into carbon that ' +
    'sticks valves, narrows passages and upsets MAF/pressure ' +
    'readings; cleaning must not push debris into the engine or ' +
    'damage coatings. A cracked cooler can leak coolant into ' +
    'exhaust/intake or exhaust into coolant. Pressure-test and ' +
    'follow manual cleaning limits.'),
  part('adblue-what', 'AdBlue: what it is and is not',
    'الأدبلو شنو هو',
    'GENERIC—VERIFY: AdBlue is a urea-in-water solution dosed ' +
    'into the exhaust for SCR; it is not fuel additive and never ' +
    'goes in the diesel tank. Wrong fluid, contamination, old/' +
    'heat-degraded fluid or crystallised residue causes quality/' +
    'dosing faults. Use sealed in-date fluid of the stated ' +
    'standard and keep filler area clean.'),
  part('adblue-consumption', 'AdBlue consumption concept',
    'استهلاك الأدبلو',
    'GENERIC—VERIFY: AdBlue use is a small percentage of diesel ' +
    'use and varies with NOx load, driving and maker strategy, ' +
    'so range estimates need the user-entered percentage from ' +
    'that car history. A sudden change can mean dosing, NOx ' +
    'sensor, leak or quality problems — or simply different ' +
    'journeys. The calculator estimates only from your inputs.'),
  part('adblue-crystallisation', 'Crystallisation and injector deposits',
    'تبلور الأدبلو ورواسب الحاقن',
    'GENERIC—VERIFY: spilled/leaking AdBlue dries to white ' +
    'crystals; deposits around the injector/nozzle, mixer or ' +
    'filler can block dosing and distort spray. Crystals ' +
    'dissolve in warm water, but internal system cleaning, ' +
    'filter/pump/injector work and any priming follow the manual ' +
    '— never poke the nozzle or add water to the tank.'),
  part('adblue-quality-nostart', 'Quality sensor and no-start countdown',
    'حساس الجودة وعد التنازلي لعدم التشغيل',
    'GENERIC—VERIFY: level/temperature/quality (urea ' +
    'concentration) sensing plus NOx feedback let the ECU judge ' +
    'SCR health. Empty tank, wrong fluid or persistent NOx ' +
    'faults trigger warnings then a distance countdown to no-' +
    'restart on many cars — a legal anti-tamper design. Refill ' +
    'correctly early; after faults, a reset/drive procedure per ' +
    'manual may be needed.'),
  part('scr-never-bypass', 'Never bypass/delete SCR or AdBlue',
    'ما تحذفش SCR ولا الأدبلو أبدا',
    'GENERIC—VERIFY: emulators, delete maps or draining/"water ' +
    'instead" tricks are illegal tampering, fail APK/ITV, can ' +
    'strand the car at no-start and leave NOx uncontrolled. ' +
    'Repair dosing, sensors, heater (AdBlue freezes in cold), ' +
    'pump/filter and wiring properly, and document fluid/fault ' +
    'history for the owner.')
];

/* ---------------- sensors ---------------- */

var SENSORS = [
  part('sensor-lambda-narrow', 'Narrowband lambda sensor concept',
    'حساس لامبدا الضيق',
    'GENERIC—VERIFY: a narrowband (switching) sensor swings ' +
    'roughly low/high voltage either side of lambda 1, telling ' +
    'the ECU rich or lean but not how much. Slow switching, ' +
    'stuck voltage or heater faults upset closed loop. It needs ' +
    'heat (built-in heater) and a clean reference-air path; ' +
    'contamination from silicone/oil/coolant can poison it.'),
  part('sensor-lambda-wide', 'Wideband lambda (air-fuel ratio) sensor',
    'حساس لامبدا الواسع',
    'GENERIC—VERIFY: a wideband sensor measures lambda over a ' +
    'broad range via a pumped sensing cell and controller, ' +
    'giving the ECU a real number for lean/rich control and DPF/' +
    'SCR strategies. Wiring, connector resistance, calibration ' +
    'resistor (where fitted) and exhaust leaks before it matter ' +
    'greatly — test by maker procedure, not narrowband rules.'),
  part('sensor-lambda-up-down', 'Upstream vs downstream lambda roles',
    'الحساس قبل المحفز وبعده',
    'GENERIC—VERIFY: upstream (pre-cat) drives fuel control; ' +
    'downstream (post-cat) mainly monitors cat oxygen storage/' +
    'efficiency and fine trim on some systems. A downstream ' +
    'signal mirroring upstream switching suggests a tired cat — ' +
    'after proving sensors, leaks, misfire and fuel control. ' +
    'Swapping sensor positions/connectors creates false faults.'),
  part('sensor-lambda-heater-wiring', 'Lambda heater, wiring and leak traps',
    'سخان الحساس والأسلاك والتسريبات',
    'GENERIC—VERIFY: heater circuit faults delay or prevent ' +
    'closed loop and set codes; check fuse, feed, ground and ' +
    'heater resistance per manual. An exhaust leak before the ' +
    'sensor pulses in fresh air, faking lean and driving rich ' +
    'trim. Oil in connectors, chafed looms near hot pipes and ' +
    'wrong universal sensors are classic repeat faults.'),
  part('sensor-nox', 'NOx sensor concept (SCR feedback)',
    'حساس أكاسيد النيتروجين NOx',
    'GENERIC—VERIFY: NOx sensors (often upstream/downstream of ' +
    'SCR) measure nitrogen oxides so the ECU can dose AdBlue ' +
    'and judge conversion efficiency. They have heaters, ' +
    'electronics in the connector/module and dew-point enable ' +
    'conditions. Drift, soot/water damage or wiring faults fake ' +
    'high NOx and trigger quality/countdown warnings.'),
  part('sensor-temp-pressure', 'Exhaust temp/pressure sensors together',
    'حساسات الحرارة والضغط مع بعض',
    'GENERIC—VERIFY: DPF/SCR control blends differential ' +
    'pressure, exhaust temperatures, lambda/NOx and modelled ' +
    'soot. One lying sensor corrupts the model. Plausibility-' +
    'check cold readings, compare related sensors in live data, ' +
    'inspect hoses/pipes for splits, blockage and water, and ' +
    'only then judge filter/cat hardware.'),
  part('sensor-replacement-coding', 'Sensor replacement: match and adapt',
    'تبديل الحساس: المطابقة والتكييف',
    'GENERIC—VERIFY: fit the exact sensor type/length/connector ' +
    'for the application, torque per manual with correct thread ' +
    'treatment, route wiring away from heat/moving parts, and ' +
    'run any adaptation/reset/drive cycle the maker requires ' +
    '(lambda, NOx, DPF pressure/ash counters). Clearing codes ' +
    'alone is not adaptation.')
];

/* ---------------- smoke / odour / leaks ---------------- */

var SMOKE = [
  part('smoke-black', 'Black smoke mapping',
    'الدخان الأسود',
    'GENERIC—VERIFY: black = soot from too much fuel or too ' +
    'little air: boost leak, blocked intake/DPF, injector fault, ' +
    'MAF/EGR errors, over-fuelling remap. On a DPF car visible ' +
    'black smoke also questions filter integrity. Note when it ' +
    'happens (tip-in, full load, regen) and check boost/MAF live ' +
    'data before parts.'),
  part('smoke-blue', 'Blue smoke mapping (oil burning)',
    'الدخان الأزرق ديال الزيت',
    'GENERIC—VERIFY: blue/blue-grey = oil burning: valve seals ' +
    '(puff after idle/overrun), rings/bore wear (under load), ' +
    'turbo seals, blocked PCV/breather, overfilled/diluted oil. ' +
    'Oil ash poisons cat/DPF/GPF, so fix oil consumption before ' +
    'replacing aftertreatment. Check oil level/consumption rate ' +
    'and breather system first.'),
  part('smoke-white', 'White smoke: steam vs fuel vs coolant',
    'الدخان الأبيض',
    'GENERIC—VERIFY: thin white that clears as it warms is ' +
    'often condensation. Dense white with sweet smell and ' +
    'coolant loss suggests coolant entering combustion/exhaust ' +
    '(head gasket, EGR cooler, cracked casting). White/grey ' +
    'with diesel smell and rough running suggests unburnt fuel ' +
    '(injector, compression, timing, glow/cold fault).'),
  part('smoke-grey-regen', 'Grey haze / hot smell during regeneration',
    'ضباب رمادي ورائحة سخونة في التجديد',
    'GENERIC—VERIFY: a brief hot/burning smell, raised idle, ' +
    'fans and light haze can accompany active DPF regen as soot ' +
    'burns. Heavy smoke, warning lamps, repeated regens or ' +
    'smell of fuel/oil are not "normal regen" — record codes, ' +
    'soot/pressure data and oil level, and diagnose. Never park ' +
    'a regenerating car over dry grass/leaves.'),
  part('odour-mapping', 'Odour mapping: rotten egg, sweet, fuel, ammonia',
    'روائح العادم وشنو كتعني',
    'GENERIC—VERIFY: rotten-egg/sulphur can follow rich running ' +
    'overloading the cat; sweet = coolant; raw fuel = rich/' +
    'misfire/leak (fire risk — find it); sharp ammonia can mean ' +
    'AdBlue over-dosing or SCR slip; exhaust smell in cabin = ' +
    'leak into body/HVAC path, a carbon-monoxide risk. Treat ' +
    'cabin fumes as urgent, ventilate and do not drive drowsy.'),
  part('leak-finding-visual', 'Finding exhaust leaks: look and listen',
    'قلب على تسريب الشاكمان بالنظر والسمع',
    'GENERIC—VERIFY: cold start ticking/chuffing that changes ' +
    'with heat, soot tracks at joints, rust holes, cracked ' +
    'manifold/flex and loose clamps are the visual map. Listen ' +
    'with a hose/stethoscope (careful: hot, moving belts/fans), ' +
    'feel near — never on — joints for pulsing air, and use a ' +
    'helper to briefly raise rpm.'),
  part('leak-finding-rag-smoke', 'Rag test and smoke-machine concept',
    'اختبار الخرقة وآلة الدخان',
    'GENERIC—VERIFY: briefly restricting the tailpipe with a ' +
    'rag on a cold/cool system can make leaks hiss louder — ' +
    'briefly only, never seal a hot/running system or stall ' +
    'against a blocked DPF. A workshop smoke machine (engine ' +
    'off, correct adapter/pressure) shows leak paths safely. ' +
    'Follow tool/maker instructions; do not pressurise blindly.'),
  part('leak-effects', 'Why small leaks cause big faults',
    'التسريب الصغير كيدير أعطال كبيرة',
    'GENERIC—VERIFY: leaks before lambda/NOx/pressure sensors ' +
    'dilute or pulse the sample, faking lean/NOx/pressure and ' +
    'driving wrong trim/dosing/regen decisions. Leaks also ' +
    'cool aftertreatment, fail APK/ITV, drone, and can feed ' +
    'fumes into the cabin. Fix leaks before judging sensors, ' +
    'cat efficiency or DPF load.')
];

/* ---------------- fault checklist ---------------- */

function fault(id, en, darija, cause, next) {
  return { id: id, en: en, darija: darija, cause: cause, next: next };
}

var FAULTS = [
  fault('fault-dpf-lamp', 'DPF/GPF lamp on, regen requests often',
    'لمبة الفلتر شاعلة والتجديد كيتعاود',
    'Likely soot load from short trips, aborted regens, ' +
    'thermostat/sensor faults, boost/EGR/injector soot, or ash ' +
    'end-of-life (generic).',
    'Read codes/freeze frame, soot+ash values, differential ' +
    'pressure at stated rpm, temperatures and oil level; fix ' +
    'root cause, then handbook drive or maker service procedure.'),
  fault('fault-limp-power', 'Limp mode / power loss with exhaust faults',
    'الطوموبيل في وضع الطوارئ والقوة ناقصة',
    'Likely blocked DPF/cat, backpressure, boost control upset ' +
    'by exhaust restriction, NOx/SCR countdown strategy or ' +
    'sensor plausibility faults (generic).',
    'Codes + live data first; compare demanded/actual boost, ' +
    'differential pressure and temperatures; do not keep driving ' +
    'hard against a blocked exhaust.'),
  fault('fault-cat-efficiency', 'Catalyst efficiency code',
    'كود كفاءة المحفز',
    'Likely tired/poisoned/melted cat, but also exhaust leaks, ' +
    'lazy downstream lambda, misfire, rich running or oil/' +
    'coolant burning (generic).',
    'Prove fuel control, misfire counters, leaks and both ' +
    'lambda signals; check oil/coolant consumption before ' +
    'condemning the cat.'),
  fault('fault-lean-trim', 'Lean codes / high positive fuel trim',
    'أكواد الفقر وتصحيح موجب كبير',
    'Likely intake/exhaust leak before lambda, low fuel ' +
    'pressure/volume, MAF under-reading, purge or injector ' +
    'restriction (generic).',
    'Record trims idle vs raised rpm, smoke-test intake/exhaust ' +
    'joints, test fuel pressure/volume and MAF plausibility.'),
  fault('fault-rich-trim', 'Rich codes / high negative fuel trim',
    'أكواد الغنى وتصحيح سالب كبير',
    'Likely leaking injector, high fuel pressure, MAF over-' +
    'reading, purge valve stuck, coolant-temp sensor lying cold ' +
    'or lambda bias (generic).',
    'Check temperature plausibility, fuel pressure, injector ' +
    'leak/balance, purge control and lambda response; inspect ' +
    'plugs/oil for fuel dilution.'),
  fault('fault-egr-flow', 'EGR flow / position faults, rough idle',
    'أعطال EGR ورالانتي ماشي مستقر',
    'Likely carbon-stuck valve, blocked passages/cooler, ' +
    'position-sensor or vacuum/electric actuator faults, MAF/' +
    'pressure feedback errors (generic).',
    'Command vs actual position in live data, inspect carbon ' +
    'and cooler leaks, test actuator/wiring per manual; clean ' +
    'only by allowed methods.'),
  fault('fault-adblue-countdown', 'AdBlue warning / no-start countdown',
    'تحذير الأدبلو وعد عدم التشغيل',
    'Likely empty/low fluid, wrong/contaminated fluid, dosing/' +
    'pump/heater/injector fault, crystallisation, NOx sensor ' +
    'drift or SCR efficiency fault (generic).',
    'Check level/fluid quality/date, leaks/crystals, codes and ' +
    'NOx in/out live data; refill correctly and run maker reset/' +
    'drive procedure — never bypass.'),
  fault('fault-nox-efficiency', 'NOx / SCR efficiency faults',
    'أعطال NOx وكفاءة SCR',
    'Likely AdBlue dosing/quality, blocked injector/mixer, ' +
    'exhaust temperature too low, NOx sensor drift, EGR fault ' +
    'raising engine-out NOx or aged SCR brick (generic).',
    'Compare upstream/downstream NOx warm at steady load, ' +
    'dosing quantity test per manual, temperatures, EGR ' +
    'operation and fluid quality before replacing brick/sensors.'),
  fault('fault-exhaust-blow', 'Blowing / ticking exhaust noise',
    'صوت نفخ ولا طقطقة في الشاكمان',
    'Likely manifold crack/studs, gasket, flex tear, rusted ' +
    'muffler/pipe, loose clamp or hanger letting joints strain ' +
    '(generic).',
    'Cold-start listen, soot-track inspection, smoke test if ' +
    'needed; renew gaskets/hardware and check mounts/hangers.'),
  fault('fault-rattle-drone', 'Rattle / drone / knock from exhaust',
    'رنين ولا طقطقة من الشاكمان',
    'Likely loose heat shield, broken cat/DPF substrate, ' +
    'collapsed muffler internals, perished hangers or pipe ' +
    'touching body/axle (generic).',
    'Tap test cold, inspect shields/hangers/clearances, check ' +
    'backpressure/substrate if rattle is inside a brick; refit ' +
    'shields, never delete them.'),
  fault('fault-smoke-visible', 'Visible smoke at tailpipe',
    'دخان باين من الشاكمان',
    'Colour maps the system: black soot/air-fuel, blue oil, ' +
    'white coolant/unburnt fuel/condensation, grey regen haze ' +
    '(generic).',
    'Use smoke/odour mapping, note temperature/load when it ' +
    'happens, check levels/consumption, codes and live data ' +
    'before replacing exhaust parts.'),
  fault('fault-cabin-fumes', 'Exhaust smell inside cabin',
    'ريحة العادم داخل الطوموبيل',
    'Likely manifold/flex/joint leak, tailgate/body seal path, ' +
    'missing grommets/shields or leak drawn in by HVAC ' +
    '(generic). Carbon-monoxide risk.',
    'Ventilate, do not drive drowsy/headachy, leak-test whole ' +
    'system and body sealing; fix before returning car to use.')
];

/* ---------------- checklist ---------------- */

function check(id, en, darija) {
  return { id: id, en: en, darija: darija };
}

var CHECKS = [
  check('check-codes-freeze', 'Codes + freeze frame recorded before clearing',
    'الأكواد مسجلين قبل المسح'),
  check('check-live-data', 'Live data: lambda/trims/temps/pressures plausible',
    'البيانات الحية معقولة'),
  check('check-leaks', 'Whole exhaust leak-checked, joints/shields sound',
    'الشاكمان كامل بلا تسريب'),
  check('check-hangers', 'Hangers/brackets/heat shields refitted, clearance ok',
    'العلاقات ودروع الحرارة راكبين'),
  check('check-oil-level', 'Oil level/quality/spec checked (dilution/ash risk)',
    'مستوى ونوع الزيت متشافين'),
  check('check-coolant-thermostat', 'Coolant level + thermostat warm-up proven',
    'الماء والترموستات خدامين'),
  check('check-dpf-data', 'DPF/GPF soot, ash, diff pressure + rpm recorded',
    'بيانات الفلتر مسجلة'),
  check('check-egr', 'EGR command/actual + cooler checked',
    'EGR والمبرد متفحصين'),
  check('check-adblue', 'AdBlue level/quality/date, no crystals/leaks',
    'الأدبلو صحيح وبلا تبلور'),
  check('check-sensors', 'Lambda/NOx/temp/pressure sensors + wiring proven',
    'الحساسات والأسلاك سليمين'),
  check('check-readiness', 'Readiness monitors / drive cycle status noted',
    'حالة الجاهزية مسجلة'),
  check('check-road-test', 'Road test: power, smoke, smell, lamps, regen behaviour',
    'تجربة الطريق: قوة ودخان ولمبات')
];

/* ---------------- safety ---------------- */

var SAFETY = [
  { id: 'safety-generic', darija: 'الحدود والإجراءات غير من الدليل الرسمي',
    en: 'Emission limits, soot/pressure thresholds, regeneration ' +
      'procedures, sensor specs and torques only from the ' +
      'official manual / test rules for the exact car — this ' +
      'guide is GENERIC—VERIFY, not OEM, and states no official ' +
      'APK/ITV limit.' },
  { id: 'safety-hot-exhaust', darija: 'الشاكمان سخون بزاف، احذر الحروق',
    en: 'Exhaust, cat, DPF and turbo stay burn-hot long after ' +
      'switch-off, and regeneration makes them far hotter. Let ' +
      'cool, use gloves/eye protection, keep wiring/fuel/plastic ' +
      'clear, and never work under a car held only by a jack.' },
  { id: 'safety-regen-fire', darija: 'التجديد القسري فيه خطر الحريق',
    en: 'Never force a regeneration indoors, near fuel/flammables/' +
      'dry vegetation, or on a car with exhaust leaks, oil ' +
      'dilution, misfire or unresolved faults. Service regen is ' +
      'a maker-procedure workshop job with a safe clear area and ' +
      'fire watch — or it does not run.' },
  { id: 'safety-co-fumes', darija: 'غاز العادم يقدر يقتل، هوّي المكان',
    en: 'Exhaust contains carbon monoxide: never run an engine ' +
      'in a closed garage, ventilate, and treat cabin fumes, ' +
      'headache or drowsiness as stop-and-get-fresh-air urgent. ' +
      'A CO alarm in the workshop is cheap insurance.' },
  { id: 'safety-no-delete', darija: 'ما تحذفش الفلتر ولا EGR ولا SCR',
    en: 'Never delete, hollow, bypass or emulate DPF/GPF, cat, ' +
      'EGR or SCR/AdBlue, and never remap to hide emissions ' +
      'faults: illegal tampering, APK/ITV failure, possible ' +
      'insurance/warranty loss. Repair the root cause.' },
  { id: 'safety-adblue-handling', darija: 'تعامل مع الأدبلو بنظافة وحذر',
    en: 'AdBlue only in its own tank with clean sealed fluid; ' +
      'never in fuel, never topped with water. Wash spills with ' +
      'water, protect eyes/skin, and keep crystals/debris out of ' +
      'filler, lines and injector.' },
  { id: 'safety-support-lifting', darija: 'سند الطوموبيل مزيان قبل الخدمة',
    en: 'Support the car properly on stands on solid ground, ' +
      'wheels chocked, before exhaust work underneath. Rusty ' +
      'pipes/mufflers are heavy and sharp; control the drop when ' +
      'cutting or unclamping sections.' },
  { id: 'safety-road-test', darija: 'جرب في بلاصة آمنة بعد الخدمة',
    en: 'Road-test safely after exhaust/emissions work: power, ' +
      'smoke, odour, cabin fumes, warning lamps, readiness and ' +
      'regen behaviour. Tell the driver plainly about any ' +
      'countdown, lamp or do-not-drive finding.' }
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

/* Generic CO2 factors, labelled generic: burning 1 litre petrol
   yields about 2.31 kg CO2, 1 litre diesel about 2.65 kg CO2, so
   per 100 km the g/km factor is kg/L * 10. Blend/ethanol content
   and maker figures vary — verify, never an official rating. */
var CO2_FACTORS = { petrol: 23.1, diesel: 26.5 };

function co2FactorFor(fuelType) {
  var f = cleanText(fuelType, 20).toLowerCase();
  return Object.prototype.hasOwnProperty.call(CO2_FACTORS, f)
    ? CO2_FACTORS[f] : null;
}

/* lambdaFromAfr(afr, stoichAfr) -> afr / stoichAfr. Stoich is
   USER-ENTERED for the fuel in use; this guide supplies none as a
   specification. Null for junk/zero/absurd. */
function lambdaFromAfr(afr, stoichAfr) {
  var a = parseNum(afr), s = parseNum(stoichAfr);
  if (a == null || s == null) return null;
  if (a <= 0 || a > 60 || s <= 0 || s > 30) return null;
  return round3(a / s);
}

/* afrFromLambda(lambda, stoichAfr) -> lambda * stoichAfr.
   Inverse of lambdaFromAfr. Null for junk/zero/absurd. */
function afrFromLambda(lambda, stoichAfr) {
  var l = parseNum(lambda), s = parseNum(stoichAfr);
  if (l == null || s == null) return null;
  if (l <= 0 || l > 3 || s <= 0 || s > 30) return null;
  return round2(l * s);
}

/* lambdaVerdict(lambda) -> generic rich/stoich/lean flag only.
   Bands are a teaching flag, not a maker target: cold start,
   full-load enrichment, lean-burn and diesel operation all run
   away from lambda 1 by design. Verify against manual/live data
   at the stated operating condition. Null junk/out of range. */
function lambdaVerdict(lambda) {
  var l = parseNum(lambda);
  if (l == null || l <= 0 || l > 3) return null;
  var code, label;
  if (l < 0.95) {
    code = 'rich';
    label = 'Lambda ' + round3(l) + ' — rich side (generic flag ' +
      'only); normal only where maker strategy enriches (cold/' +
      'full load), otherwise check fuel control (GENERIC—VERIFY)';
  } else if (l < 0.99) {
    code = 'slightly-rich';
    label = 'Lambda ' + round3(l) + ' — slightly rich (generic ' +
      'flag only); judge with trims, temperature and load ' +
      '(GENERIC—VERIFY)';
  } else if (l <= 1.01) {
    code = 'near-stoich';
    label = 'Lambda ' + round3(l) + ' — near stoichiometric ' +
      '(generic flag only), where a petrol three-way cat works ' +
      'best when warm (GENERIC—VERIFY)';
  } else if (l <= 1.05) {
    code = 'slightly-lean';
    label = 'Lambda ' + round3(l) + ' — slightly lean (generic ' +
      'flag only); judge with trims, leaks and load — diesel/' +
      'lean-burn may run lean by design (GENERIC—VERIFY)';
  } else {
    code = 'lean';
    label = 'Lambda ' + round3(l) + ' — lean side (generic flag ' +
      'only); on a warm petrol closed-loop car check air/exhaust ' +
      'leaks, fuel delivery and MAF (GENERIC—VERIFY)';
  }
  return { lambda: round3(l), code: code, label: label, generic: GENERIC };
}

/* co2FromConsumption(litresPer100Km, fuelType) -> {gPerKm, factor,
   fuelType, label, generic} using the generic factor above:
   g/km = L/100km * factor. Estimate only, not an official CO2
   rating. Null for junk/zero/unknown fuel. */
function co2FromConsumption(litresPer100Km, fuelType) {
  var c = parseNum(litresPer100Km);
  var f = cleanText(fuelType, 20).toLowerCase();
  var factor = co2FactorFor(f);
  if (c == null || factor == null) return null;
  if (c <= 0 || c > 60) return null;
  var g = round1(c * factor);
  return {
    litresPer100Km: round2(c), fuelType: f, factor: factor,
    gPerKm: g,
    label: c + ' L/100km ' + f + ' ≈ ' + g + ' g/km CO2 using ' +
      'generic factor ' + factor + ' — estimate only, not an ' +
      'official rating (GENERIC—VERIFY)',
    generic: GENERIC
  };
}

function co2GPerKm(litresPer100Km, fuelType) {
  var v = co2FromConsumption(litresPer100Km, fuelType);
  return v ? v.gPerKm : null;
}

/* adblueUsePer1000Km(fuelLPer100Km, adbluePctOfFuel) -> litres of
   AdBlue per 1000 km from USER-ENTERED fuel use and AdBlue-as-%-
   of-fuel. Null junk/zero/absurd. */
function adblueUsePer1000Km(fuelLPer100Km, adbluePctOfFuel) {
  var fuel = parseNum(fuelLPer100Km), pct = parseNum(adbluePctOfFuel);
  if (fuel == null || pct == null) return null;
  if (fuel <= 0 || fuel > 60 || pct <= 0 || pct > 30) return null;
  return round2(fuel * 10 * pct / 100);
}

/* adblueRangeKm(tankLitres, fuelLPer100Km, adbluePctOfFuel) ->
   estimated range on a full AdBlue tank from user inputs only:
   AdBlue L/100km = fuel * pct/100; range = tank / that * 100.
   Real range varies with NOx load/driving; refill early, never
   run to no-start. Null junk/zero/absurd. */
function adblueRangeKm(tankLitres, fuelLPer100Km, adbluePctOfFuel) {
  var tank = parseNum(tankLitres), fuel = parseNum(fuelLPer100Km);
  var pct = parseNum(adbluePctOfFuel);
  if (tank == null || fuel == null || pct == null) return null;
  if (tank <= 0 || tank > 200 || fuel <= 0 || fuel > 60 ||
      pct <= 0 || pct > 30) return null;
  var per100 = fuel * pct / 100;
  var range = Math.round(tank / per100 * 100);
  return {
    tankLitres: round2(tank), fuelLPer100Km: round2(fuel),
    adbluePctOfFuel: round2(pct),
    adblueLPer100Km: round3(per100),
    adblueLPer1000Km: adblueUsePer1000Km(fuel, pct),
    rangeKm: range,
    label: 'Estimated AdBlue range ≈ ' + range + ' km from ' +
      tank + ' L at ' + pct + '% of ' + fuel + ' L/100km fuel ' +
      '(user inputs, generic estimate) — refill well before ' +
      'empty/no-start (GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* dpfSootVerdict(sootPct) -> generic flag from USER-ENTERED soot
   %. What 100% means is maker-defined (modelled load, regen
   threshold or physical fill differ), so bands only prompt
   checking maker data. Null junk/negative/absurd (>200). */
function dpfSootVerdict(sootPct) {
  var p = parseNum(sootPct);
  if (p == null || p < 0 || p > 200) return null;
  var code, label;
  if (p < 50) {
    code = 'lower';
    label = 'Soot ' + round1(p) + '% — lower generic band; still ' +
      'judge only by maker definition/thresholds for this car ' +
      '(GENERIC—VERIFY)';
  } else if (p < 80) {
    code = 'rising';
    label = 'Soot ' + round1(p) + '% — rising generic band; ' +
      'maker definition/thresholds decide — plan fully-warm ' +
      'running per handbook and check why regen has not ' +
      'completed (GENERIC—VERIFY)';
  } else if (p <= 100) {
    code = 'high';
    label = 'Soot ' + round1(p) + '% — high generic band; ' +
      'diagnose root cause, oil level and fault codes before ' +
      'any regen (GENERIC—VERIFY)';
  } else {
    code = 'over-full-suspect';
    label = 'Soot ' + round1(p) + '% — over 100% generic flag; ' +
      'maker definition decides, but treat as overloaded suspect: ' +
      'no forced regen until faults/oil/leaks proven safe ' +
      '(GENERIC—VERIFY)';
  }
  return { sootPct: round1(p), code: code, label: label, generic: GENERIC };
}

/* dpfPressureVerdict(diffMbar) -> generic flag from USER-ENTERED
   differential pressure in mbar. Meaningless without rpm/load/
   flow and maker test conditions; bands only prompt checking.
   Null junk/negative/absurd. */
function dpfPressureVerdict(diffMbar) {
  var p = parseNum(diffMbar);
  if (p == null || p < 0 || p > 1000) return null;
  var code, label;
  if (p < 20) {
    code = 'lower';
    label = 'Differential pressure ' + round1(p) + ' mbar — ' +
      'lower generic band at the stated rpm/load only; compare ' +
      'with maker test conditions (GENERIC—VERIFY)';
  } else if (p <= 50) {
    code = 'check';
    label = 'Differential pressure ' + round1(p) + ' mbar — ' +
      'check generic band; verify hoses/sensor, soot/ash data ' +
      'and maker conditions at stated rpm (GENERIC—VERIFY)';
  } else {
    code = 'high-suspect';
    label = 'Differential pressure ' + round1(p) + ' mbar — ' +
      'high generic flag; suspect loaded/blocked filter or ' +
      'hose/sensor fault, prove with maker procedure before ' +
      'regen/replacement (GENERIC—VERIFY)';
  }
  return { diffMbar: round1(p), code: code, label: label, generic: GENERIC };
}

/* backpressureVerdict(kPa) -> generic flag from USER-ENTERED
   exhaust backpressure in kPa at a stated rpm/load. Turbo,
   aftertreatment and test point change everything; bands only
   prompt maker-procedure checking, never a limit.
   Null junk/negative/absurd. */
function backpressureVerdict(kPa) {
  var p = parseNum(kPa);
  if (p == null || p < 0 || p > 200) return null;
  var code, label;
  if (p <= 15) {
    code = 'lower';
    label = 'Backpressure ' + round1(p) + ' kPa — lower generic ' +
      'band at stated rpm/load/test point only; maker procedure ' +
      'decides (GENERIC—VERIFY)';
  } else if (p <= 30) {
    code = 'check';
    label = 'Backpressure ' + round1(p) + ' kPa — check generic ' +
      'band; compare maker value at same rpm/load/point and ' +
      'inspect cat/DPF/muffler restriction (GENERIC—VERIFY)';
  } else {
    code = 'high-suspect';
    label = 'Backpressure ' + round1(p) + ' kPa — high generic ' +
      'flag; suspect blocked cat/DPF/GPF or collapsed muffler, ' +
      'prove by section testing per manual (GENERIC—VERIFY)';
  }
  return { kPa: round1(p), code: code, label: label, generic: GENERIC };
}

/* emissionsVerdict(measured, userLimit) -> comparison against a
   USER-ENTERED limit only (from test rules/report for that car).
   This guide supplies no official APK/ITV limit. Returns ratio
   and under/at/over. Null junk/negative/zero limit. */
function emissionsVerdict(measured, userLimit) {
  var m = parseNum(measured), lim = parseNum(userLimit);
  if (m == null || lim == null) return null;
  if (m < 0 || m > 100000 || lim <= 0 || lim > 100000) return null;
  var ratio = round3(m / lim);
  var code = m < lim ? 'under-user-limit'
    : (m === lim ? 'at-user-limit' : 'over-user-limit');
  var label = 'Measured ' + m + ' vs your entered limit ' + lim +
    ' = ' + ratio + '× limit — ' +
    (code === 'under-user-limit' ? 'under that entered limit'
      : code === 'at-user-limit' ? 'exactly at that entered limit'
      : 'over that entered limit') +
    '; official result only from the actual test rules/report ' +
    '(GENERIC—VERIFY)';
  return {
    measured: m, userLimit: lim, ratio: ratio,
    pctOfLimit: round1(m / lim * 100),
    code: code, label: label, generic: GENERIC
  };
}

/* fuelTrimVerdict(shortPct, longPct) -> total trim (approx sum)
   with generic flag only. Maker criteria, operating condition
   and trim definition decide. Null junk/absurd. */
function fuelTrimVerdict(shortPct, longPct) {
  var s = parseNum(shortPct), l = parseNum(longPct);
  if (s == null || l == null) return null;
  if (s < -60 || s > 60 || l < -60 || l > 60) return null;
  var total = round1(s + l);
  var abs = Math.abs(total);
  var code, label;
  if (abs <= 10) {
    code = 'within-generic-band';
    label = 'Total trim ≈ ' + total + '% — within generic ' +
      '±10% teaching band; maker criteria and condition still ' +
      'decide (GENERIC—VERIFY)';
  } else if (abs <= 20) {
    code = 'investigate';
    label = 'Total trim ≈ ' + total + '% — ' +
      (total > 0 ? 'lean-side (ECU adding fuel)' :
        'rich-side (ECU removing fuel)') +
      ', investigate generic flag; compare idle vs raised rpm ' +
      '(GENERIC—VERIFY)';
  } else {
    code = 'large-correction';
    label = 'Total trim ≈ ' + total + '% — large ' +
      (total > 0 ? 'lean-side' : 'rich-side') +
      ' correction generic flag; diagnose leaks, fuel delivery, ' +
      'MAF, injectors and lambda before parts (GENERIC—VERIFY)';
  }
  return {
    shortPct: round1(s), longPct: round1(l), totalPct: total,
    code: code, label: label, generic: GENERIC
  };
}

/* readinessSummary(completeCount, totalCount) -> completion % of
   USER-ENTERED monitor counts. Null junk/non-integer/impossible. */
function readinessSummary(completeCount, totalCount) {
  var c = parseNum(completeCount), t = parseNum(totalCount);
  if (c == null || t == null) return null;
  if (Math.floor(c) !== c || Math.floor(t) !== t) return null;
  if (t <= 0 || t > 50 || c < 0 || c > t) return null;
  var pct = round1(c / t * 100);
  return {
    complete: c, total: t, incomplete: t - c, pct: pct,
    code: c === t ? 'all-complete' : 'incomplete',
    label: c + '/' + t + ' readiness monitors complete (' + pct +
      '%)' + (c === t ? ' (GENERIC—VERIFY)'
        : ' — incomplete monitors may affect inspection; complete ' +
          'drive cycles per manual (GENERIC—VERIFY)'),
    generic: GENERIC
  };
}

/* ---------------- state (local only) ---------------- */

var CHECK_BY_ID = {};
CHECKS.forEach(function (c) { CHECK_BY_ID[c.id] = c; });

function emptyState() {
  return {
    version: 1,
    afr: null, stoichAfr: null, lambda: null,
    consumptionL100: null, fuelType: 'petrol',
    adblueTankL: null, adblueFuelL100: null, adbluePct: null,
    sootPct: null, diffMbar: null, backpressureKpa: null,
    measured: null, userLimit: null,
    trimShort: null, trimLong: null,
    readinessComplete: null, readinessTotal: null,
    checks: {}, notes: ''
  };
}

function cleanRange(v, lo, hi) {
  var n = parseNum(v);
  if (n == null || n < lo || n > hi) return null;
  return round2(n);
}

function cleanInt(v, lo, hi) {
  var n = parseNum(v);
  if (n == null || n < lo || n > hi || Math.floor(n) !== n) return null;
  return n;
}

function sanitizeState(raw) {
  var out = emptyState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  out.afr = cleanRange(raw.afr, 0, 60);
  out.stoichAfr = cleanRange(raw.stoichAfr, 0, 30);
  out.lambda = cleanRange(raw.lambda, 0, 3);
  out.consumptionL100 = cleanRange(raw.consumptionL100, 0, 60);
  var ft = cleanText(raw.fuelType, 20).toLowerCase();
  out.fuelType = co2FactorFor(ft) != null ? ft : 'petrol';
  out.adblueTankL = cleanRange(raw.adblueTankL, 0, 200);
  out.adblueFuelL100 = cleanRange(raw.adblueFuelL100, 0, 60);
  out.adbluePct = cleanRange(raw.adbluePct, 0, 30);
  out.sootPct = cleanRange(raw.sootPct, 0, 200);
  out.diffMbar = cleanRange(raw.diffMbar, 0, 1000);
  out.backpressureKpa = cleanRange(raw.backpressureKpa, 0, 200);
  out.measured = cleanRange(raw.measured, 0, 100000);
  out.userLimit = cleanRange(raw.userLimit, 0, 100000);
  out.trimShort = cleanRange(raw.trimShort, -60, 60);
  out.trimLong = cleanRange(raw.trimLong, -60, 60);
  out.readinessComplete = cleanInt(raw.readinessComplete, 0, 50);
  out.readinessTotal = cleanInt(raw.readinessTotal, 0, 50);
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
  var lam = lambdaFromAfr(s.afr, s.stoichAfr);
  var afrBack = afrFromLambda(s.lambda, s.stoichAfr);
  var lamVerdict = lambdaVerdict(lam != null ? lam : s.lambda);
  var co2 = co2FromConsumption(s.consumptionL100, s.fuelType);
  var adblue = adblueRangeKm(s.adblueTankL, s.adblueFuelL100, s.adbluePct);
  var soot = dpfSootVerdict(s.sootPct);
  var diff = dpfPressureVerdict(s.diffMbar);
  var back = backpressureVerdict(s.backpressureKpa);
  var emis = emissionsVerdict(s.measured, s.userLimit);
  var trim = fuelTrimVerdict(s.trimShort, s.trimLong);
  var ready = readinessSummary(s.readinessComplete, s.readinessTotal);
  var lines = [];
  lines.push('MecanoData — Exhaust & emissions (GENERIC—VERIFY — NOT OEM)');
  lines.push('Emission limits, soot/pressure thresholds, regen ' +
    'procedures and sensor specs only from the official manual / ' +
    'test rules for this exact car. No official APK/ITV limit is ' +
    'stated here.');
  lines.push('');
  lines.push('Lambda from AFR: ' + (lam == null
    ? '— enter AFR and stoich AFR for the fuel in use'
    : 'AFR ' + s.afr + ' / stoich ' + s.stoichAfr + ' = lambda ' + lam));
  lines.push('AFR from lambda: ' + (afrBack == null
    ? '— enter lambda and stoich AFR'
    : 'lambda ' + s.lambda + ' × stoich ' + s.stoichAfr +
      ' = AFR ' + afrBack));
  lines.push('Lambda flag: ' + (lamVerdict == null
    ? '— enter AFR/stoich or lambda' : lamVerdict.label));
  lines.push('CO2 estimate: ' + (co2 == null
    ? '— enter consumption L/100km and fuel type' : co2.label));
  lines.push('AdBlue range: ' + (adblue == null
    ? '— enter tank L, fuel L/100km and AdBlue % of fuel'
    : adblue.label));
  lines.push('DPF/GPF soot: ' + (soot == null
    ? '— enter user-read soot %' : soot.label));
  lines.push('DPF differential pressure: ' + (diff == null
    ? '— enter mbar at stated rpm/load' : diff.label));
  lines.push('Exhaust backpressure: ' + (back == null
    ? '— enter kPa at stated rpm/load/test point' : back.label));
  lines.push('Emissions vs entered limit: ' + (emis == null
    ? '— enter measured value and the limit from test rules/report'
    : emis.label));
  lines.push('Fuel trims: ' + (trim == null
    ? '— enter short and long trim %' : trim.label));
  lines.push('Readiness: ' + (ready == null
    ? '— enter complete and total monitor counts' : ready.label));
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
  COMPONENTS.forEach(function (it) { push('component', it, it.en + ' ' + it.note); });
  EMISSIONS.forEach(function (it) { push('emissions', it, it.en + ' ' + it.note); });
  DPF.forEach(function (it) { push('dpf', it, it.en + ' ' + it.note); });
  EGRSCR.forEach(function (it) { push('egr-scr', it, it.en + ' ' + it.note); });
  SENSORS.forEach(function (it) { push('sensor', it, it.en + ' ' + it.note); });
  SMOKE.forEach(function (it) { push('smoke', it, it.en + ' ' + it.note); });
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
    var raw = lsRaw(EXHAUST_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(EXHAUST_KEY, JSON.stringify(sanitizeState(state)));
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
  return '<div class="card" data-exhaust22-item="' + esc(it.id) + '">' +
    '<p><strong>' + esc(it.en) + '</strong></p>' + darijaHtml(it.darija) +
    bodyHtml + '</div>';
}

function noteCards(list) {
  return list.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');
}

/* renderExhaust22(el) — parent integrates tab exhaust22 /
   root exhaust22Root; defensive, local only. */
function renderExhaust22(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var faultHtml = FAULTS.map(function (it) {
    return cardHtml(it,
      '<p class="muted"><strong>Likely cause:</strong> ' + esc(it.cause) +
      '</p><p class="muted"><strong>Next check:</strong> ' + esc(it.next) +
      '</p>');
  }).join('');

  var checkHtml = CHECKS.map(function (it) {
    return '<div class="card" data-exhaust22-item="' + esc(it.id) + '">' +
      '<label><input type="checkbox" data-exhaust22-check="' + esc(it.id) +
      '"' + (state.checks[it.id] ? ' checked' : '') + '> <strong>' +
      esc(it.en) + '</strong></label>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (it) {
    return '<div class="card" data-exhaust22-item="' + esc(it.id) + '">' +
      '<p>⚠️ ' + esc(it.en) + '</p>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  function numInput(field, label, value, ph) {
    return '<label>' + label +
      '<input type="number" inputmode="decimal" step="0.1" ' +
      'data-exhaust22-field="' + field + '" value="' +
      esc(value == null ? '' : value) + '" placeholder="' + ph +
      '"></label>';
  }

  el.innerHTML =
    '<div class="card"><h3>💨 Exhaust &amp; emissions</h3>' +
    '<p><span class="badge warnb">GENERIC—VERIFY — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Generic exhaust/emissions guide only — ' +
    'not OEM data and no official APK/ITV limit. <strong>' +
    'Limits, soot/pressure thresholds, regen procedures and ' +
    'sensor specs only from the official manual / test rules ' +
    'for the exact car. Never delete/bypass DPF/GPF, cat, EGR ' +
    'or SCR.</strong> Saved on this device only.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-exhaust22-search placeholder="e.g. DPF, AdBlue, الدخان">' +
    '</label>' +
    '<p class="muted" data-exhaust22-msg role="status" ' +
    'aria-live="polite"></p></div>' +

    '<div class="card"><h3>🧮 Calculators</h3>' +
    '<p class="muted">Lambda ↔ AFR: stoich AFR is entered by ' +
    'you for the fuel in use — this guide supplies no spec.</p>' +
    '<div class="row">' +
    numInput('afr', 'AFR (measured/entered)', state.afr, 'e.g. 14.7') +
    numInput('stoichAfr', 'Stoich AFR (your fuel)', state.stoichAfr,
      'manual/fuel value') +
    numInput('lambda', 'Lambda', state.lambda, 'e.g. 1.00') +
    '</div><p data-exhaust22-lambda-result></p>' +
    '<p class="muted">CO2 estimate from consumption — generic ' +
    'factor, not an official rating.</p><div class="row">' +
    numInput('consumptionL100', 'Consumption (L/100km)',
      state.consumptionL100, 'e.g. 6.5') +
    '<label>Fuel type<select data-exhaust22-field="fuelType">' +
    '<option value="petrol"' +
    (state.fuelType === 'petrol' ? ' selected' : '') +
    '>Petrol (generic factor 23.1)</option>' +
    '<option value="diesel"' +
    (state.fuelType === 'diesel' ? ' selected' : '') +
    '>Diesel (generic factor 26.5)</option></select></label>' +
    '</div><p data-exhaust22-co2-result></p>' +
    '<p class="muted">AdBlue range from your tank, fuel use and ' +
    'AdBlue % of fuel (from this car history).</p><div class="row">' +
    numInput('adblueTankL', 'AdBlue tank (L)', state.adblueTankL,
      'e.g. 17') +
    numInput('adblueFuelL100', 'Fuel use (L/100km)',
      state.adblueFuelL100, 'e.g. 6.0') +
    numInput('adbluePct', 'AdBlue (% of fuel)', state.adbluePct,
      'e.g. 5') +
    '</div><p data-exhaust22-adblue-result></p>' +
    '<p class="muted">DPF/GPF flags — generic bands only, state ' +
    'rpm/load; maker definition/thresholds decide.</p>' +
    '<div class="row">' +
    numInput('sootPct', 'Soot load (%)', state.sootPct, 'e.g. 65') +
    numInput('diffMbar', 'Diff. pressure (mbar)', state.diffMbar,
      'at stated rpm') +
    numInput('backpressureKpa', 'Backpressure (kPa)',
      state.backpressureKpa, 'at stated rpm/load') +
    '</div><p data-exhaust22-dpf-result></p>' +
    '<p data-exhaust22-backpressure-result></p>' +
    '<p class="muted">Emissions: compare only against the limit ' +
    'YOU enter from the test rules/report.</p><div class="row">' +
    numInput('measured', 'Measured value', state.measured,
      'from tester/report') +
    numInput('userLimit', 'Your entered limit', state.userLimit,
      'from test rules') +
    '</div><p data-exhaust22-emissions-result></p>' +
    '<p class="muted">Fuel trims + readiness monitors.</p>' +
    '<div class="row">' +
    numInput('trimShort', 'Short trim (%)', state.trimShort, 'e.g. 4') +
    numInput('trimLong', 'Long trim (%)', state.trimLong, 'e.g. 8') +
    numInput('readinessComplete', 'Monitors complete',
      state.readinessComplete, 'e.g. 7') +
    numInput('readinessTotal', 'Monitors total',
      state.readinessTotal, 'e.g. 9') +
    '</div><p data-exhaust22-trim-result></p>' +
    '<p data-exhaust22-readiness-result></p></div>' +

    '<div class="card"><h3>💨 Exhaust components</h3>' +
    noteCards(COMPONENTS) + '</div>' +
    '<div class="card"><h3>🌫️ Emissions concepts</h3>' +
    noteCards(EMISSIONS) + '</div>' +
    '<div class="card"><h3>🧱 DPF / GPF &amp; regeneration</h3>' +
    noteCards(DPF) + '</div>' +
    '<div class="card"><h3>♻️ EGR, AdBlue &amp; SCR</h3>' +
    noteCards(EGRSCR) + '</div>' +
    '<div class="card"><h3>📡 Lambda &amp; NOx sensors</h3>' +
    noteCards(SENSORS) + '</div>' +
    '<div class="card"><h3>🎨 Smoke, odour &amp; leak finding</h3>' +
    noteCards(SMOKE) + '</div>' +
    '<div class="card"><h3>🩺 Fault checklist</h3>' + faultHtml + '</div>' +
    '<div class="card"><h3>✅ Checklist</h3>' +
    '<p class="muted">Tick what is done; ticks go into the copied ' +
    'summary.</p>' + checkHtml + '</div>' +
    '<div class="card"><h3>⚠️ Safety</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes<input type="text" maxlength="500" ' +
    'data-exhaust22-field="notes" value="' + esc(state.notes) +
    '" placeholder="e.g. codes, soot/ash, trims, rpm conditions"></label>' +
    '<div class="btnrow">' +
    '<button type="button" data-exhaust22-copy>Copy summary</button>' +
    '<button type="button" data-exhaust22-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-exhaust22-preview>' + esc(summaryText(state)) +
    '</pre></details></div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-exhaust22-msg]'); if (m) m.textContent = t; }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function setText(sel, text) {
    var node = q(sel);
    if (node) node.textContent = text;
  }
  function refreshResults() {
    var lam = lambdaFromAfr(state.afr, state.stoichAfr);
    var afrBack = afrFromLambda(state.lambda, state.stoichAfr);
    var lamVerdict = lambdaVerdict(lam != null ? lam : state.lambda);
    setText('[data-exhaust22-lambda-result]',
      'Lambda: ' + (lam == null
        ? '— enter AFR + stoich AFR'
        : 'AFR ' + state.afr + ' / stoich ' + state.stoichAfr +
          ' = lambda ' + lam) +
      ' · ' + (afrBack == null
        ? 'enter lambda + stoich for AFR'
        : 'lambda ' + state.lambda + ' = AFR ' + afrBack) +
      (lamVerdict ? ' · ' + lamVerdict.label : ''));
    var co2 = co2FromConsumption(state.consumptionL100, state.fuelType);
    setText('[data-exhaust22-co2-result]', 'CO2: ' + (co2 == null
      ? '— enter consumption L/100km' : co2.label));
    var adblue = adblueRangeKm(state.adblueTankL,
      state.adblueFuelL100, state.adbluePct);
    setText('[data-exhaust22-adblue-result]', 'AdBlue: ' +
      (adblue == null
        ? '— enter tank L, fuel L/100km and AdBlue % of fuel'
        : adblue.label));
    var soot = dpfSootVerdict(state.sootPct);
    var diff = dpfPressureVerdict(state.diffMbar);
    setText('[data-exhaust22-dpf-result]', 'DPF/GPF: ' +
      (soot == null ? '— enter soot %' : soot.label) + ' · ' +
      (diff == null ? 'enter diff. pressure mbar at stated rpm'
        : diff.label));
    var back = backpressureVerdict(state.backpressureKpa);
    setText('[data-exhaust22-backpressure-result]',
      'Backpressure: ' + (back == null
        ? '— enter kPa at stated rpm/load/test point' : back.label));
    var emis = emissionsVerdict(state.measured, state.userLimit);
    setText('[data-exhaust22-emissions-result]', 'Emissions: ' +
      (emis == null
        ? '— enter measured value + your limit from test rules/report'
        : emis.label));
    var trim = fuelTrimVerdict(state.trimShort, state.trimLong);
    setText('[data-exhaust22-trim-result]', 'Fuel trims: ' +
      (trim == null ? '— enter short and long trim %' : trim.label));
    var ready = readinessSummary(state.readinessComplete,
      state.readinessTotal);
    setText('[data-exhaust22-readiness-result]', 'Readiness: ' +
      (ready == null ? '— enter complete and total monitor counts'
        : ready.label));
    var pre = q('[data-exhaust22-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  var RANGES = {
    afr: [0, 60], stoichAfr: [0, 30], lambda: [0, 3],
    consumptionL100: [0, 60],
    adblueTankL: [0, 200], adblueFuelL100: [0, 60], adbluePct: [0, 30],
    sootPct: [0, 200], diffMbar: [0, 1000], backpressureKpa: [0, 200],
    measured: [0, 100000], userLimit: [0, 100000],
    trimShort: [-60, 60], trimLong: [-60, 60]
  };
  Array.prototype.forEach.call(el.querySelectorAll('[data-exhaust22-field]'),
    function (input) {
      input.addEventListener('input', function () {
        var field = input.getAttribute('data-exhaust22-field');
        if (field === 'notes') {
          state.notes = cleanText(input.value, 500);
        } else if (field === 'fuelType') {
          state.fuelType = co2FactorFor(input.value) != null
            ? cleanText(input.value, 20).toLowerCase() : 'petrol';
        } else if (field === 'readinessComplete' ||
                   field === 'readinessTotal') {
          state[field] = cleanInt(input.value, 0, 50);
        } else if (RANGES[field]) {
          state[field] = cleanRange(input.value, RANGES[field][0],
            RANGES[field][1]);
        } else {
          return;
        }
        persist();
        refreshResults();
      });
      input.addEventListener('change', function () {
        var field = input.getAttribute('data-exhaust22-field');
        if (field === 'fuelType') {
          state.fuelType = co2FactorFor(input.value) != null
            ? cleanText(input.value, 20).toLowerCase() : 'petrol';
          persist();
          refreshResults();
        }
      });
    });

  Array.prototype.forEach.call(el.querySelectorAll('[data-exhaust22-check]'),
    function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-exhaust22-check');
        if (!CHECK_BY_ID[id]) return;
        if (box.checked) state.checks[id] = true;
        else delete state.checks[id];
        persist();
        refreshResults();
      });
    });

  var search = q('[data-exhaust22-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(el.querySelectorAll('[data-exhaust22-item]'),
      function (node) {
        var on = !!hits[node.getAttribute('data-exhaust22-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80) ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-exhaust22-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-exhaust22-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderExhaust22(el);
  });
}

var api = {
  renderExhaust22: renderExhaust22,
  COMPONENTS: COMPONENTS,
  EMISSIONS: EMISSIONS,
  DPF: DPF,
  EGRSCR: EGRSCR,
  SENSORS: SENSORS,
  SMOKE: SMOKE,
  FAULTS: FAULTS,
  CHECKS: CHECKS,
  SAFETY: SAFETY,
  EXHAUST_KEY: EXHAUST_KEY,
  GENERIC: GENERIC,
  CO2_FACTORS: CO2_FACTORS,
  co2FactorFor: co2FactorFor,
  lambdaFromAfr: lambdaFromAfr,
  afrFromLambda: afrFromLambda,
  lambdaVerdict: lambdaVerdict,
  co2FromConsumption: co2FromConsumption,
  co2GPerKm: co2GPerKm,
  adblueUsePer1000Km: adblueUsePer1000Km,
  adblueRangeKm: adblueRangeKm,
  dpfSootVerdict: dpfSootVerdict,
  dpfPressureVerdict: dpfPressureVerdict,
  backpressureVerdict: backpressureVerdict,
  emissionsVerdict: emissionsVerdict,
  fuelTrimVerdict: fuelTrimVerdict,
  readinessSummary: readinessSummary,
  sanitizeState: sanitizeState,
  searchItems: searchItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoExhaust22 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
