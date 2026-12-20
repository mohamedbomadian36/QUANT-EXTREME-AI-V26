'use strict';
/* MecanoData — OBD-II live data (Mode 01) PID reference + generic sensor tests.
   PID numbers and byte-decode formulas are the standard SAE J1979 / ISO 15031
   generic definitions (not manufacturer data). EVERY "typical" range here is
   GENERIC — NOT OEM: orientation only, it varies with engine, fuel, load,
   temperature and strategy. No model-specific specification is invented.
   Verify against the official manual / scanner data for the exact
   make, model, year and engine before condemning a part.
   Pure helpers are exported for Node tests; DOM runs only when called. */
(function () {

var GENERIC = 'GENERIC — NOT OEM';
var VERIFY = 'Verify in the official manual for the exact make, model, year and engine before work.';
var esc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
};
function num(v) { var n = Number(v); return isFinite(n) ? n : NaN; }
function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
function fmt(v, d) { return isFinite(v) ? Number(v).toFixed(d == null ? 2 : d) : '—'; }

/* ---------------- Mode 01 PID reference (generic) ----------------
   typical = generic orientation at warm idle / stated condition only. */
var CATEGORIES = [
  { id: 'all', label: 'All / الكل' },
  { id: 'engine', label: 'Engine / المحرك' },
  { id: 'fuel', label: 'Fuel & trim / البنزين والتريم' },
  { id: 'air', label: 'Air / الهواء' },
  { id: 'exhaust', label: 'Exhaust & lambda / العادم' },
  { id: 'diesel', label: 'Diesel / EGR / DPF / الديزل' },
  { id: 'electric', label: 'Electric / الكهرباء' },
  { id: 'other', label: 'Other / أخرى' }
];

var PIDS = [
  { pid: '04', name: 'Calculated engine load', ar: 'حمل المحرك', cat: 'engine', unit: '%',
    formula: 'A × 100 / 255', typical: 'Warm idle often ~15–35% (petrol); rises with throttle/load.',
    note: 'Calculated, not measured. Compare with throttle, MAP/MAF and RPM together.', keys: 'load charge moteur' },
  { pid: '05', name: 'Coolant temperature (ECT)', ar: 'حرارة ماء المحرك', cat: 'engine', unit: '°C',
    formula: 'A − 40', typical: 'Warm engine often ~80–105 °C; thermostat opening varies by engine.',
    note: 'Cold-soak check: before first start ECT ≈ IAT ≈ ambient. A stuck-low reading can keep enrichment on.', keys: 'coolant ect water temp thermostat حرارة الماء' },
  { pid: '06', name: 'Short-term fuel trim, bank 1 (STFT)', ar: 'تريم قصير بنك 1', cat: 'fuel', unit: '%',
    formula: '(A − 128) × 100 / 128', typical: 'Warm closed loop: swinging around 0%, often within ±10%.',
    note: 'Positive = ECU adding fuel (lean seen), negative = removing fuel (rich seen). Look at STFT + LTFT together.', keys: 'stft trim lean rich correction' },
  { pid: '07', name: 'Long-term fuel trim, bank 1 (LTFT)', ar: 'تريم طويل بنك 1', cat: 'fuel', unit: '%',
    formula: '(A − 128) × 100 / 128', typical: 'Often within ±10% on a healthy warm engine.',
    note: 'Learned correction. Big positive at idle that improves with RPM hints vacuum leak; big positive under load hints fuel delivery / MAF under-reading. Generic hints only.', keys: 'ltft trim lean rich learned' },
  { pid: '08', name: 'Short-term fuel trim, bank 2 (STFT)', ar: 'تريم قصير بنك 2', cat: 'fuel', unit: '%',
    formula: '(A − 128) × 100 / 128', typical: 'Warm closed loop: swinging around 0%, often within ±10%.',
    note: 'Bank 2 only on V / twin-bank engines. Compare bank 1 vs bank 2 to split common vs one-side faults.', keys: 'stft trim bank2 lean rich' },
  { pid: '09', name: 'Long-term fuel trim, bank 2 (LTFT)', ar: 'تريم طويل بنك 2', cat: 'fuel', unit: '%',
    formula: '(A − 128) × 100 / 128', typical: 'Often within ±10% on a healthy warm engine.',
    note: 'One bank far from the other points to that side (injector, exhaust leak before O2, intake leak on that bank). Generic hint only.', keys: 'ltft trim bank2 lean rich' },
  { pid: '0A', name: 'Fuel pressure (gauge)', ar: 'ضغط البنزين', cat: 'fuel', unit: 'kPa',
    formula: 'A × 3', typical: 'Port-injection petrol often ~250–450 kPa (2.5–4.5 bar) if this PID is supported at all.',
    note: 'Often not supported. Exact pressure is engine-specific — measure with a gauge and compare to the manual.', keys: 'fuel pressure pompe essence bar' },
  { pid: '0B', name: 'Intake manifold absolute pressure (MAP)', ar: 'ضغط الهواء فالمانيفولد', cat: 'air', unit: 'kPa abs',
    formula: 'A', typical: 'Key on engine off ≈ barometric (~95–103 kPa near sea level). Warm idle, naturally aspirated petrol often ~25–45 kPa; diesel/turbo idle near barometric.',
    note: 'Absolute pressure, not vacuum/boost gauge. Boost (gauge) ≈ MAP − barometric (PID 33).', keys: 'map manifold vacuum boost pression' },
  { pid: '0C', name: 'Engine RPM', ar: 'دورات المحرك', cat: 'engine', unit: 'rpm',
    formula: '((A × 256) + B) / 4', typical: 'Warm idle often ~600–900 rpm petrol, ~750–950 rpm diesel.',
    note: 'Cranking RPM with no start helps split crank-sensor / fuel / compression directions. Exact idle is ECU-controlled and varies.', keys: 'rpm revs speed moteur دورات' },
  { pid: '0D', name: 'Vehicle speed', ar: 'سرعة السيارة', cat: 'other', unit: 'km/h',
    formula: 'A', typical: 'Should track road speed / ABS wheel speeds closely.',
    note: 'A fixed 0 or jumpy value while driving points to speed signal path, not automatically the sensor.', keys: 'speed vitesse kmh' },
  { pid: '0E', name: 'Ignition timing advance, cylinder 1', ar: 'تقدم الشرارة', cat: 'engine', unit: '° BTDC',
    formula: 'A / 2 − 64', typical: 'Warm idle petrol often ~5–20° BTDC, moving with load/RPM/knock control.',
    note: 'ECU-commanded value. Retard under load can be knock, temperature or strategy — not a spec to set by hand on modern engines.', keys: 'timing advance ignition spark avance' },
  { pid: '0F', name: 'Intake air temperature (IAT)', ar: 'حرارة الهواء الداخل', cat: 'air', unit: '°C',
    formula: 'A − 40', typical: 'Near ambient when moving; heat-soaks higher at idle in a hot engine bay.',
    note: 'Cold-soak check: IAT ≈ ECT ≈ ambient before first start. Often built into the MAF sensor.', keys: 'iat intake air temp maf حرارة الهواء' },
  { pid: '10', name: 'Mass air flow (MAF)', ar: 'كمية الهواء الداخل', cat: 'air', unit: 'g/s',
    formula: '((A × 256) + B) / 100', typical: 'Warm idle small/medium petrol often ~2–7 g/s, rising strongly with RPM and load; bigger engines read more.',
    note: 'Rough sanity only: value must rise smoothly with throttle. A low reading with positive trims under load is a classic under-reading/contamination hint — prove it before replacing.', keys: 'maf airflow debitmetre air mass' },
  { pid: '11', name: 'Throttle position (absolute)', ar: 'فتحة البابيون', cat: 'air', unit: '%',
    formula: 'A × 100 / 255', typical: 'Idle often ~10–20% on this absolute scale (not 0%); full pedal near 80–100%.',
    note: 'Absolute scale includes the closed-stop offset. For pedal/throttle faults compare relative throttle (45) and pedal PIDs if supported.', keys: 'tps throttle papillon position' },
  { pid: '14', name: 'O2 sensor B1S1 voltage (narrowband)', ar: 'حساس الأوكسجين قبل الكاطا', cat: 'exhaust', unit: 'V',
    formula: 'A / 200 (byte B = its STFT, if present)', typical: 'Warm closed loop: switching roughly 0.1–0.9 V, crossing ~0.45 V regularly.',
    note: 'Stuck low = lean seen or dead/cold sensor; stuck high = rich seen. Wideband sensors do NOT behave like this — see PID 24/34.', keys: 'o2 lambda sonde oxygen narrowband' },
  { pid: '15', name: 'O2 sensor B1S2 voltage (post-cat)', ar: 'حساس الأوكسجين بعد الكاطا', cat: 'exhaust', unit: 'V',
    formula: 'A / 200 (byte B = its STFT, if present)', typical: 'Warm steady cruise: much steadier than B1S1, often ~0.5–0.8 V.',
    note: 'If B1S2 mirrors B1S1 switching, catalyst efficiency is suspect — confirm with the monitor/DTC and exhaust-leak check first.', keys: 'o2 lambda catalyst post cat sonde' },
  { pid: '1F', name: 'Run time since engine start', ar: 'وقت تشغيل المحرك', cat: 'other', unit: 's',
    formula: '(A × 256) + B', typical: 'Counts up from start; useful to judge warm-up speed.',
    note: 'Pair with ECT: a slow warm-up over many minutes hints thermostat stuck open (generic hint).', keys: 'runtime time warm up' },
  { pid: '21', name: 'Distance travelled with MIL on', ar: 'المسافة والتشيك شاعل', cat: 'other', unit: 'km',
    formula: '(A × 256) + B', typical: '0 when no MIL distance recorded.',
    note: 'Context for the customer conversation; freeze-frame data matters more for diagnosis.', keys: 'mil distance check engine' },
  { pid: '22', name: 'Fuel rail pressure (relative to manifold)', ar: 'ضغط رايل البنزين', cat: 'fuel', unit: 'kPa',
    formula: '((A × 256) + B) × 0.079', typical: 'Direct-injection petrol rail is tens of bar and varies with demand — no single generic number.',
    note: 'Compare commanded vs actual if both PIDs exist; a big gap under load is the signal, not the absolute value alone.', keys: 'rail pressure gdi direct injection' },
  { pid: '23', name: 'Fuel rail pressure (gauge / direct)', ar: 'ضغط الرايل العالي', cat: 'fuel', unit: 'kPa',
    formula: '((A × 256) + B) × 10', typical: 'Common-rail diesel idle often ~200–350 bar, rising to well over 1000 bar under load — strategy varies a lot.',
    note: 'Never open a high-pressure fuel line to “test” it. Use scanner commanded-vs-actual and the manual procedure.', keys: 'rail pressure diesel common rail haute pression' },
  { pid: '24', name: 'Wideband O2 B1S1 — lambda + voltage', ar: 'لامبدا واسعة النطاق', cat: 'exhaust', unit: 'λ (lambda)',
    formula: 'λ = ((A × 256) + B) × 2 / 65536; V = ((C × 256) + D) × 8 / 65536',
    typical: 'Warm closed loop λ ≈ 1.00 (often 0.98–1.02 at steady idle/cruise).',
    note: 'λ < 1 rich, λ > 1 lean. Petrol AFR ≈ λ × 14.7 (fuel-dependent). Diesel runs lean by design — λ well above 1 at idle is normal there.', keys: 'wideband lambda afr equivalence ratio' },
  { pid: '2C', name: 'Commanded EGR', ar: 'فتحة EGR المطلوبة', cat: 'diesel', unit: '%',
    formula: 'A × 100 / 255', typical: '0% at idle / full load on many strategies; part-load cruise often some opening. Strategy varies.',
    note: 'Commanded ≠ actual. Pair with EGR error (2D) / position feedback if supported before condemning the valve.', keys: 'egr commanded vanne' },
  { pid: '2D', name: 'EGR error', ar: 'خطأ EGR', cat: 'diesel', unit: '%',
    formula: '(A − 128) × 100 / 128', typical: 'Near 0% when actual follows commanded.',
    note: 'Large persistent error hints stuck valve, blocked passages/cooler or feedback fault — inspect, do not just replace.', keys: 'egr error stuck' },
  { pid: '2E', name: 'Commanded evaporative purge', ar: 'صمام بخار البنزين', cat: 'fuel', unit: '%',
    formula: 'A × 100 / 255', typical: '0% cold / at idle on many strategies; opens at warm cruise.',
    note: 'A purge valve stuck open can cause rich/rough idle and hard hot restart (generic hint).', keys: 'evap purge canister' },
  { pid: '2F', name: 'Fuel level input', ar: 'مستوى الوقود', cat: 'fuel', unit: '%',
    formula: 'A × 100 / 255', typical: 'Tracks the gauge roughly; damping/slosh make it approximate.',
    note: 'Useful context for misfire/lean faults: always ask how much fuel is really in the tank.', keys: 'fuel level gauge niveau' },
  { pid: '33', name: 'Barometric pressure', ar: 'الضغط الجوي', cat: 'air', unit: 'kPa abs',
    formula: 'A', typical: 'Near sea level ~95–103 kPa, lower at altitude (~80 kPa around 2000 m).',
    note: 'Key-on MAP (0B) should be close to this. Boost gauge pressure ≈ MAP − barometric.', keys: 'baro barometric altitude pression atmospherique' },
  { pid: '3C', name: 'Catalyst temperature B1S1 (modelled)', ar: 'حرارة الكاطاليزور', cat: 'exhaust', unit: '°C',
    formula: '((A × 256) + B) / 10 − 40', typical: 'Warm cruise often ~400–700 °C; sustained very high values risk catalyst damage.',
    note: 'Usually a calculated model, not a physical sensor. Misfire dumping raw fuel overheats the cat fast.', keys: 'catalyst cat temp temperature' },
  { pid: '42', name: 'Control module voltage', ar: 'فولطاج وحدة التحكم', cat: 'electric', unit: 'V',
    formula: '((A × 256) + B) / 1000', typical: 'Engine running often ~13.5–14.8 V on conventional charging; smart-charging cars vary wider.',
    note: 'Low system voltage creates phantom sensor/DTC faults. Prove battery, grounds and charging first.', keys: 'voltage battery charging alternator tension' },
  { pid: '43', name: 'Absolute load value', ar: 'الحمل المطلق', cat: 'engine', unit: '%',
    formula: '((A × 256) + B) × 100 / 255', typical: 'Idle often ~15–30%; can exceed 100% on boosted engines.',
    note: 'Air-charge based load. Compare with PID 04, MAP/MAF and throttle for plausibility.', keys: 'absolute load charge' },
  { pid: '44', name: 'Commanded equivalence ratio (lambda)', ar: 'لامبدا المطلوبة', cat: 'exhaust', unit: 'λ (lambda)',
    formula: '((A × 256) + B) × 2 / 65536', typical: 'Warm cruise λ ≈ 1.00 petrol; richer (λ < 1) under high load / component protection.',
    note: 'What the ECU asks for. Compare with measured wideband λ (24/34): commanded rich + measured lean = fuel/air problem.', keys: 'commanded lambda equivalence afr' },
  { pid: '45', name: 'Relative throttle position', ar: 'فتحة البابيون النسبية', cat: 'air', unit: '%',
    formula: 'A × 100 / 255', typical: 'Near 0% at idle (learned closed), rising to ~100% at full throttle.',
    note: 'Easier to read than absolute throttle (11). Jumps/dropouts while sweeping the pedal = track/wiring suspect.', keys: 'relative throttle tps papillon' },
  { pid: '46', name: 'Ambient air temperature', ar: 'حرارة الجو برا', cat: 'air', unit: '°C',
    formula: 'A − 40', typical: 'Close to real outside temperature once moving.',
    note: 'Cold-soak plausibility partner for ECT/IAT. A wild value skews several strategies.', keys: 'ambient outside temp exterieure' },
  { pid: '5C', name: 'Engine oil temperature', ar: 'حرارة زيت المحرك', cat: 'engine', unit: '°C',
    formula: 'A − 40', typical: 'Fully warm often ~90–120 °C in normal use; higher under sustained load.',
    note: 'Oil warms slower than coolant. Short-trip cars may never fully warm the oil — relevant for DPF regen and dilution.', keys: 'oil temp huile temperature' },
  { pid: '5E', name: 'Engine fuel rate', ar: 'استهلاك الوقود', cat: 'fuel', unit: 'L/h',
    formula: '((A × 256) + B) / 20', typical: 'Warm idle often ~0.5–1.5 L/h petrol, less for small diesels; accessories raise it.',
    note: 'Sanity check with injector/RPM data. Consumption complaints need a measured fill-to-fill test, not one PID.', keys: 'fuel rate consumption consommation' },
  { pid: '62', name: 'Actual engine torque', ar: 'عزم المحرك الحالي', cat: 'engine', unit: '%',
    formula: 'A − 125', typical: 'Idle small %; rises with load. % of reference torque (63).',
    note: 'Modelled torque. Nm ≈ % × reference torque / 100.', keys: 'torque couple actual' },
  { pid: '63', name: 'Engine reference torque', ar: 'عزم المحرك المرجعي', cat: 'engine', unit: 'Nm',
    formula: '(A × 256) + B', typical: 'Fixed per engine calibration — read it, do not assume it.',
    note: 'Denominator for torque % PIDs (61/62). Not a measured output on a dyno.', keys: 'reference torque couple nm' },
  { pid: '7A', name: 'DPF differential pressure (multi-byte)', ar: 'فرق ضغط الفيلتر DPF', cat: 'diesel', unit: 'kPa / mbar',
    formula: 'Multi-byte, support bits in byte A — use the scanner PID, decode varies',
    typical: 'GENERIC orientation: clean DPF at idle near 0 to a few mbar; tens of mbar under load. Persistently high / rising values suggest loading or restriction.',
    note: 'Hoses to the sensor melt/block and give false readings — check hoses and sensor zero (key on, engine off ≈ 0) before condemning the DPF. No universal pass/fail number.', keys: 'dpf differential pressure fap particule mbar' },
  { pid: '7C', name: 'DPF temperature (multi-byte)', ar: 'حرارة الفيلتر DPF', cat: 'diesel', unit: '°C',
    formula: 'Multi-byte, support bits in byte A — use the scanner PID, decode varies',
    typical: 'GENERIC orientation: normal driving often ~250–450 °C; active regeneration roughly ~550–650 °C.',
    note: 'Failed/short regens + rising differential pressure + oil dilution go together. Fix the cause (thermostat, EGR, boost leak, sensor) before forced regen.', keys: 'dpf temperature fap regeneration regen' }
];

/* ---------------- generic sensor / electrical tests ---------------- */
var SENSORS = [
  { name: '5 V reference', ar: 'مرجع 5 فولط', cat: 'electric',
    test: 'Back-probe reference pin to sensor ground, key on. Then unplug sensors one by one if it is dragged down.',
    typical: '≈ 5.0 V (generic check roughly 4.75–5.25 V) and stable.',
    warn: 'Low/shorted 5 V ref makes several sensors lie at once. A shorted sensor or chafed loom is more common than a dead ECU.',
    keys: '5v reference ref alimentation capteur' },
  { name: 'Sensor ground', ar: 'أرضي الحساس', cat: 'electric',
    test: 'Voltage-drop test: meter between sensor ground pin and battery negative, circuit working.',
    typical: 'Close to 0 V; generic aim under ~0.1 V drop on a sensor ground.',
    warn: 'Resistance/continuity beeps hide bad grounds — always voltage-drop under load.',
    keys: 'ground masse earth voltage drop' },
  { name: 'TPS / throttle potentiometer', ar: 'حساس البابيون', cat: 'air',
    test: 'Scope or slow sweep on scanner: signal must move smoothly, no dropouts, repeatable at closed throttle.',
    typical: 'Classic potentiometer roughly ~0.5 V closed → ~4.5 V open (dual tracks move opposite on many e-throttles).',
    warn: 'Exact voltages are model-specific. Dropouts/glitches matter more than the absolute number.',
    keys: 'tps throttle potentiometer papillon' },
  { name: 'Accelerator pedal (APP)', ar: 'حساس دواسة البنزين', cat: 'air',
    test: 'Compare both APP tracks on scanner through a slow full sweep; they must track in fixed relation.',
    typical: 'Dual redundant tracks, often one about half the other, both smooth 0→full.',
    warn: 'Mismatch = limp mode by design. Check connector/water ingress before the pedal.',
    keys: 'app pedal accelerator pedale' },
  { name: 'ECT / IAT (NTC thermistor)', ar: 'حساس الحرارة NTC', cat: 'engine',
    test: 'Cold soak: ECT, IAT and ambient should agree. Resistance falls as temperature rises; compare both sensors at same temp.',
    typical: 'Generic NTC shape: a few kΩ cold (around 20 °C) falling to a few hundred Ω fully hot — exact curve varies by sensor.',
    warn: 'Do not judge by one resistance number without the curve for that sensor. Plausibility + agreement is the generic test.',
    keys: 'ect iat ntc thermistor coolant temp resistance' },
  { name: 'MAP sensor', ar: 'حساس ضغط المانيفولد', cat: 'air',
    test: 'Key on engine off: MAP ≈ barometric. Start engine: petrol NA idle drops well below barometric; snap throttle = quick rise.',
    typical: 'Signal often ~0.5–4.5 V range on 5 V ref types, frequency/digital on others.',
    warn: 'Blocked pressure port / split hose mimics a dead sensor. Prove 5 V ref + ground first.',
    keys: 'map manifold pressure capteur pression' },
  { name: 'MAF sensor', ar: 'حساس كمية الهواء', cat: 'air',
    test: 'Scanner g/s must rise smoothly with RPM/load; check intake leaks after the MAF and air-filter state.',
    typical: 'Warm idle small/medium petrol often ~2–7 g/s (see PID 10). Voltage/frequency output type varies.',
    warn: 'Contaminated hot-film under-reads. No generic voltage table fits all MAFs — use plausibility vs MAP/RPM/trims.',
    keys: 'maf debitmetre airflow hot film' },
  { name: 'Crank sensor — inductive (2-wire)', ar: 'حساس الكرانك مغناطيسي', cat: 'engine',
    test: 'Scope AC waveform while cranking: regular teeth pattern + missing-tooth gap; amplitude rises with RPM.',
    typical: 'AC output from fractions of a volt at cranking to several volts running — amplitude is speed-dependent.',
    warn: 'Air gap, metallic debris on the tip and damaged reluctor teeth distort the pattern. Resistance alone proves little.',
    keys: 'crank ckp inductive rpm capteur vilebrequin' },
  { name: 'Crank / cam sensor — Hall (3-wire)', ar: 'حساس كرانك/كام هول', cat: 'engine',
    test: 'Prove supply + ground, then scope signal: clean square wave switching fully between low and high.',
    typical: 'Supply 5 V or 12 V depending on system; signal switches near 0 V ↔ near supply voltage.',
    warn: 'A signal stuck mid-voltage or slow edges = sensor, gap, reluctor or wiring — scope at sensor and at ECU to split.',
    keys: 'hall crank cam ckp cmp square wave' },
  { name: 'Cam sensor correlation', ar: 'تزامن الكام والكرانك', cat: 'engine',
    test: 'Scope crank + cam together and compare pattern repeatability; scanner sync status if available.',
    typical: 'Fixed repeating relation every cycle; VVT moves cam phase with command.',
    warn: 'Correlation DTCs are often timing-chain/belt stretch or VVT oil control — not automatically a bad sensor.',
    keys: 'cam correlation timing vvt synchronisation' },
  { name: 'Wheel speed — passive inductive', ar: 'حساس سرعة العجلة مغناطيسي', cat: 'other',
    test: 'Scope AC while spinning wheel; compare all four corners at same speed on scanner.',
    typical: 'AC amplitude/frequency rise with wheel speed; near-zero at standstill is normal.',
    warn: 'Rust jacking changes air gap; cracked tone rings give one dropout per revolution.',
    keys: 'abs wheel speed passive inductive roue' },
  { name: 'Wheel speed — active Hall / magneto-resistive', ar: 'حساس سرعة العجلة نشط', cat: 'other',
    test: 'Scanner live speeds on a straight slow drive: all four close together, no dropouts over bumps.',
    typical: 'Powered sensor, square-wave or current-modulated signal; can read down to near standstill and direction on some types.',
    warn: 'Magnetic encoder in the wheel bearing fails with bearing play/damage — sensor swap alone will not fix it.',
    keys: 'abs wheel speed active hall encoder bearing' },
  { name: 'O2 sensor + heater (narrowband)', ar: 'حساس الأوكسجين والسخان', cat: 'exhaust',
    test: 'Warm closed loop switching on scanner/scope (PID 14); heater feed + ground under load; heater element not open-circuit.',
    typical: 'Switching roughly 0.1–0.9 V. Heater resistance is a few Ω to low tens of Ω depending on type.',
    warn: 'Exhaust leak before the sensor pulls in air and fakes lean. Silicone/coolant contamination kills sensors — find why it died.',
    keys: 'o2 lambda heater sonde chauffage' },
  { name: 'Battery resting voltage', ar: 'فولطاج البطارية مرتاحة', cat: 'electric',
    test: 'Resting (no load, surface charge removed): measure at posts. Then cranking voltage and charging voltage.',
    typical: 'Generic lead-acid: ~12.6 V full, ~12.4 V ≈ 75%, ~12.2 V ≈ 50%, ~12.0 V low. Cranking usually stays above ~9.6 V.',
    warn: 'AGM/EFB and smart charging differ. A battery can show 12.6 V and still fail under load — load/conductance test decides.',
    keys: 'battery batterie resting soc charge' },
  { name: 'Charging system', ar: 'الشحن الدينامو', cat: 'electric',
    test: 'Running voltage at battery + voltage-drop on main positive and engine ground straps under electrical load.',
    typical: 'Conventional systems often ~13.8–14.7 V running. Smart charging deliberately varies wider (can sit low, then boost on overrun).',
    warn: 'Do not condemn an alternator for low voltage on a smart-charge car without checking command/strategy and battery sensor.',
    keys: 'alternator charging charge dynamo tension' },
  { name: 'DPF differential pressure sensor', ar: 'حساس فرق ضغط DPF', cat: 'diesel',
    test: 'Key on engine off reading ≈ 0; idle small; rises with exhaust flow. Inspect both hoses for melt/blockage/water.',
    typical: 'GENERIC: idle near 0 to a few mbar on a clean filter; tens of mbar under load.',
    warn: 'Reversed or blocked hoses give nonsense. Reset/learn after DPF or sensor replacement per manual.',
    keys: 'dpf differential pressure fap capteur' },
  { name: 'EGR position / feedback', ar: 'حساس موضع EGR', cat: 'diesel',
    test: 'Command EGR on scanner (where supported) and watch feedback follow smoothly; check for soot sticking.',
    typical: 'Feedback tracks commanded % with small error (PID 2D near 0%).',
    warn: 'Blocked cooler/passages can give correct valve movement but wrong flow — flow faults are not always valve faults.',
    keys: 'egr position feedback vanne' },
  { name: 'Injector resistance (petrol, generic)', ar: 'مقاومة الإنجكتور', cat: 'fuel',
    test: 'Compare all injectors at same temperature; look for the odd one out, open or shorted.',
    typical: 'High-impedance petrol injectors often ~10–16 Ω; low-impedance types ~2–4 Ω. Diesel piezo/solenoid: do not judge by generic Ω.',
    warn: 'Resistance only catches electrical death. Flow/spray/leak need proper testing; never probe diesel piezo injectors with a test light.',
    keys: 'injector resistance ohm injecteur' }
];

/* ---------------- pure helpers: search / filter ---------------- */
function normalizeText(s) {
  var t = String(s == null ? '' : s).toLowerCase();
  if (t.normalize) t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return t.replace(/\s+/g, ' ').trim();
}
function normalizePid(s) {
  var t = String(s == null ? '' : s).trim().toUpperCase();
  if (t.indexOf('0X') === 0) t = t.slice(2);
  if (/^[0-9A-F]$/.test(t)) t = '0' + t;
  return t;
}
function itemHaystack(item) {
  return normalizeText([item.pid || '', item.pid ? '0x' + item.pid : '', item.name || '',
    item.ar || '', item.cat || '', item.unit || '', item.keys || '',
    item.typical || '', item.note || item.warn || ''].join(' '));
}
function filterItems(list, query, category) {
  var q = normalizeText(query), cat = category || 'all';
  var pidQ = normalizePid(query);
  return (list || []).filter(function (item) {
    if (cat !== 'all' && item.cat !== cat) return false;
    if (!q) return true;
    if (item.pid && /^[0-9a-fx]+$/i.test(String(query).trim()) && normalizePid(item.pid) === pidQ) return true;
    var hay = itemHaystack(item);
    return q.split(' ').every(function (w) { return hay.indexOf(w) !== -1; });
  });
}
function searchPids(query, category) { return filterItems(PIDS, query, category); }
function searchSensors(query, category) { return filterItems(SENSORS, query, category); }
function pidByHex(pid) {
  var p = normalizePid(pid);
  for (var i = 0; i < PIDS.length; i++) if (PIDS[i].pid === p) return PIDS[i];
  return null;
}

/* ---------------- pure helpers: PID byte decoding ---------------- */
var DECODERS = {
  '04': { bytes: 1, unit: '%', fn: function (b) { return b[0] * 100 / 255; } },
  '05': { bytes: 1, unit: '°C', fn: function (b) { return b[0] - 40; } },
  '06': { bytes: 1, unit: '%', fn: function (b) { return (b[0] - 128) * 100 / 128; } },
  '07': { bytes: 1, unit: '%', fn: function (b) { return (b[0] - 128) * 100 / 128; } },
  '08': { bytes: 1, unit: '%', fn: function (b) { return (b[0] - 128) * 100 / 128; } },
  '09': { bytes: 1, unit: '%', fn: function (b) { return (b[0] - 128) * 100 / 128; } },
  '0A': { bytes: 1, unit: 'kPa', fn: function (b) { return b[0] * 3; } },
  '0B': { bytes: 1, unit: 'kPa abs', fn: function (b) { return b[0]; } },
  '0C': { bytes: 2, unit: 'rpm', fn: function (b) { return ((b[0] * 256) + b[1]) / 4; } },
  '0D': { bytes: 1, unit: 'km/h', fn: function (b) { return b[0]; } },
  '0E': { bytes: 1, unit: '° BTDC', fn: function (b) { return b[0] / 2 - 64; } },
  '0F': { bytes: 1, unit: '°C', fn: function (b) { return b[0] - 40; } },
  '10': { bytes: 2, unit: 'g/s', fn: function (b) { return ((b[0] * 256) + b[1]) / 100; } },
  '11': { bytes: 1, unit: '%', fn: function (b) { return b[0] * 100 / 255; } },
  '14': { bytes: 1, unit: 'V', fn: function (b) { return b[0] / 200; } },
  '15': { bytes: 1, unit: 'V', fn: function (b) { return b[0] / 200; } },
  '1F': { bytes: 2, unit: 's', fn: function (b) { return (b[0] * 256) + b[1]; } },
  '21': { bytes: 2, unit: 'km', fn: function (b) { return (b[0] * 256) + b[1]; } },
  '22': { bytes: 2, unit: 'kPa', fn: function (b) { return ((b[0] * 256) + b[1]) * 0.079; } },
  '23': { bytes: 2, unit: 'kPa', fn: function (b) { return ((b[0] * 256) + b[1]) * 10; } },
  '24': { bytes: 2, unit: 'λ (lambda)', fn: function (b) { return ((b[0] * 256) + b[1]) * 2 / 65536; } },
  '2C': { bytes: 1, unit: '%', fn: function (b) { return b[0] * 100 / 255; } },
  '2D': { bytes: 1, unit: '%', fn: function (b) { return (b[0] - 128) * 100 / 128; } },
  '2E': { bytes: 1, unit: '%', fn: function (b) { return b[0] * 100 / 255; } },
  '2F': { bytes: 1, unit: '%', fn: function (b) { return b[0] * 100 / 255; } },
  '33': { bytes: 1, unit: 'kPa abs', fn: function (b) { return b[0]; } },
  '3C': { bytes: 2, unit: '°C', fn: function (b) { return ((b[0] * 256) + b[1]) / 10 - 40; } },
  '42': { bytes: 2, unit: 'V', fn: function (b) { return ((b[0] * 256) + b[1]) / 1000; } },
  '43': { bytes: 2, unit: '%', fn: function (b) { return ((b[0] * 256) + b[1]) * 100 / 255; } },
  '44': { bytes: 2, unit: 'λ (lambda)', fn: function (b) { return ((b[0] * 256) + b[1]) * 2 / 65536; } },
  '45': { bytes: 1, unit: '%', fn: function (b) { return b[0] * 100 / 255; } },
  '46': { bytes: 1, unit: '°C', fn: function (b) { return b[0] - 40; } },
  '5C': { bytes: 1, unit: '°C', fn: function (b) { return b[0] - 40; } },
  '5E': { bytes: 2, unit: 'L/h', fn: function (b) { return ((b[0] * 256) + b[1]) / 20; } },
  '62': { bytes: 1, unit: '%', fn: function (b) { return b[0] - 125; } },
  '63': { bytes: 2, unit: 'Nm', fn: function (b) { return (b[0] * 256) + b[1]; } }
};
/* Parse "1A F8", "1A,F8" or "1AF8" into byte array; null on junk. */
function parseHexBytes(str) {
  var t = String(str == null ? '' : str).trim().toUpperCase().replace(/0X/g, ' ');
  if (!t) return null;
  var parts = t.split(/[\s,;]+/).filter(Boolean), out = [], i;
  if (parts.length === 1 && parts[0].length > 2) {
    if (!/^[0-9A-F]+$/.test(parts[0]) || parts[0].length % 2) return null;
    for (i = 0; i < parts[0].length; i += 2) out.push(parseInt(parts[0].slice(i, i + 2), 16));
    return out;
  }
  for (i = 0; i < parts.length; i++) {
    if (!/^[0-9A-F]{1,2}$/.test(parts[i])) return null;
    out.push(parseInt(parts[i], 16));
  }
  return out;
}
/* Decode Mode 01 data bytes. Returns {pid,name,value,unit} or null when the
   PID is unknown / multi-byte manufacturer-style (7A/7C) / bytes invalid. */
function decodePid(pid, bytes) {
  var p = normalizePid(pid), d = DECODERS[p];
  if (!d || !bytes || typeof bytes.length !== 'number' || bytes.length < d.bytes) return null;
  var b = [], i;
  for (i = 0; i < d.bytes; i++) {
    var v = Number(bytes[i]);
    if (!isFinite(v) || v < 0 || v > 255 || Math.floor(v) !== v) return null;
    b.push(v);
  }
  var info = pidByHex(p);
  return { pid: p, name: info ? info.name : 'PID ' + p, value: d.fn(b), unit: d.unit };
}

/* ---------------- pure helpers: unit calculators ---------------- */
/* factor = how many base units one unit is. Temp handled separately (affine). */
var UNITS = {
  pressure: { base: 'kPa', units: { 'kPa': 1, 'bar': 100, 'mbar': 0.1, 'psi': 6.894757, 'inHg': 3.386389, 'mmHg': 0.133322 } },
  torque: { base: 'Nm', units: { 'Nm': 1, 'lb-ft': 1.355818, 'kgf·m': 9.80665 } },
  speed: { base: 'km/h', units: { 'km/h': 1, 'mph': 1.609344, 'm/s': 3.6 } },
  massflow: { base: 'g/s', units: { 'g/s': 1, 'kg/h': 1 / 3.6, 'lb/min': 7.559873 } },
  length: { base: 'mm', units: { 'mm': 1, 'cm': 10, 'in': 25.4 } },
  volume: { base: 'L', units: { 'L': 1, 'gal (US)': 3.785412, 'gal (UK)': 4.54609 } }
};
var UNIT_LIST = [];
Object.keys(UNITS).forEach(function (g) {
  Object.keys(UNITS[g].units).forEach(function (u) { UNIT_LIST.push({ unit: u, group: g }); });
});
UNIT_LIST.push({ unit: '°C', group: 'temperature' }, { unit: '°F', group: 'temperature' }, { unit: 'K', group: 'temperature' });

function unitGroup(unit) {
  var u = String(unit == null ? '' : unit).trim();
  if (u === '°C' || u === '°F' || u === 'K' || u.toUpperCase() === 'C' || u.toUpperCase() === 'F') return 'temperature';
  for (var i = 0; i < UNIT_LIST.length; i++) if (UNIT_LIST[i].unit === u) return UNIT_LIST[i].group;
  return null;
}
function toCelsius(v, unit) {
  var u = String(unit).trim().toUpperCase().replace('°', '');
  if (u === 'C') return v;
  if (u === 'F') return (v - 32) * 5 / 9;
  if (u === 'K') return v - 273.15;
  return NaN;
}
function fromCelsius(c, unit) {
  var u = String(unit).trim().toUpperCase().replace('°', '');
  if (u === 'C') return c;
  if (u === 'F') return c * 9 / 5 + 32;
  if (u === 'K') return c + 273.15;
  return NaN;
}
/* Convert between compatible units; NaN when incompatible/invalid. */
function convertUnit(value, from, to) {
  var v = num(value), gf = unitGroup(from), gt = unitGroup(to);
  if (!isFinite(v) || !gf || gf !== gt) return NaN;
  if (gf === 'temperature') return fromCelsius(toCelsius(v, from), to);
  var f = UNITS[gf].units[String(from).trim()], t = UNITS[gt].units[String(to).trim()];
  if (!f || !t) return NaN;
  return v * f / t;
}
function l100ToMpg(l100, imperial) {
  var v = num(l100); if (!(v > 0)) return NaN;
  return (imperial ? 282.480936 : 235.214583) / v;
}
function mpgToL100(mpg, imperial) {
  var v = num(mpg); if (!(v > 0)) return NaN;
  return (imperial ? 282.480936 : 235.214583) / v;
}
/* Lambda <-> AFR. Stoich petrol ≈ 14.7, diesel ≈ 14.5 — fuel blend dependent. */
function lambdaToAfr(lambda, stoich) {
  var l = num(lambda), s = stoich == null ? 14.7 : num(stoich);
  if (!(l > 0) || !(s > 0)) return NaN;
  return l * s;
}
function afrToLambda(afr, stoich) {
  var a = num(afr), s = stoich == null ? 14.7 : num(stoich);
  if (!(a > 0) || !(s > 0)) return NaN;
  return a / s;
}
/* Total fuel trim is multiplicative, not a plain sum. */
function totalFuelTrim(stft, ltft) {
  var s = num(stft), l = num(ltft);
  if (!isFinite(s) || !isFinite(l)) return NaN;
  return ((1 + s / 100) * (1 + l / 100) - 1) * 100;
}
function assessTrim(totalPct) {
  var t = num(totalPct);
  if (!isFinite(t)) return null;
  var a = Math.abs(t);
  if (a <= 10) return { level: 'ok', note: 'Within the generic ±10% orientation band (' + GENERIC + ').' };
  if (a <= 20) return { level: 'warn', note: 'Outside ±10%: ' + (t > 0 ? 'ECU adding fuel — lean direction (air leak, fuel delivery, MAF/O2 under-read).'
    : 'ECU removing fuel — rich direction (fuel pressure, injector leak, purge, MAF/O2 over-read).') + ' Generic hint only.' };
  return { level: 'check', note: 'Large correction (' + fmt(t, 1) + '%): diagnose properly — freeze frame, smoke test, fuel pressure, sensor plausibility. Do not just clear and hope.' };
}
/* Generic resting-voltage state of charge (lead-acid), matches electric.js. */
function batterySoc(volts) {
  var v = num(volts); if (!isFinite(v)) return NaN;
  return clamp((v - 11.8) / (12.6 - 11.8) * 100, 0, 100);
}
function assessCharging(volts, smartCharging) {
  var v = num(volts); if (!isFinite(v)) return null;
  if (smartCharging) return { level: 'info', note: 'Smart charging varies voltage by strategy (' + GENERIC + ') — judge with scanner command + battery sensor, not one number.' };
  if (v >= 13.8 && v <= 14.7) return { level: 'ok', note: 'Inside the generic conventional-charging band 13.8–14.7 V.' };
  if (v < 13.8) return { level: 'check', note: 'Below the generic conventional band: check belt, main cables/grounds (voltage drop), battery and alternator control.' };
  return { level: 'check', note: 'Above the generic conventional band: overcharge risk — check regulator/control and battery type coding.' };
}
/* Boost (gauge) from absolute MAP minus barometric, both kPa. */
function boostGauge(mapKpa, baroKpa) {
  var m = num(mapKpa), b = num(baroKpa);
  if (!isFinite(m) || !isFinite(b)) return NaN;
  return m - b;
}

/* ---------------- rendering ---------------- */
function pidCard(p) {
  return '<article class="card" data-pid-card="' + esc(p.pid) + '">' +
    '<h3><span class="badge">PID ' + esc(p.pid) + '</span> ' + esc(p.name) + '</h3>' +
    '<p class="muted">' + esc(p.ar) + ' · ' + esc(p.unit) + ' · <span class="badge warnb">' + GENERIC + '</span></p>' +
    '<p><strong>Decode:</strong> ' + esc(p.formula) + '</p>' +
    '<p><strong>Typical (generic):</strong> ' + esc(p.typical) + '</p>' +
    '<p class="muted">' + esc(p.note) + '</p></article>';
}
function sensorCard(s) {
  return '<article class="card"><h3>' + esc(s.name) + '</h3>' +
    '<p class="muted">' + esc(s.ar) + ' · <span class="badge warnb">' + GENERIC + '</span></p>' +
    '<p><strong>Test / التيست:</strong> ' + esc(s.test) + '</p>' +
    '<p><strong>Typical (generic):</strong> ' + esc(s.typical) + '</p>' +
    '<p class="warn">⚠️ ' + esc(s.warn) + '</p></article>';
}
function unitOptions(selected) {
  return UNIT_LIST.map(function (u) {
    return '<option value="' + esc(u.unit) + '"' + (u.unit === selected ? ' selected' : '') + '>' +
      esc(u.unit) + ' (' + esc(u.group) + ')</option>';
  }).join('');
}

function renderPids(el) {
  var catOptions = CATEGORIES.map(function (c) {
    return '<option value="' + esc(c.id) + '">' + esc(c.label) + '</option>';
  }).join('');
  var html =
  '<section aria-label="OBD-II live data PID reference">' +
  '<p class="source">⚠️ <strong>' + GENERIC + '.</strong> PID numbers/formulas are the standard generic OBD-II (Mode 01) definitions. ' +
  'Every “typical” range is orientation only — it changes with engine, fuel, load and temperature. ' + VERIFY + '</p>' +
  '<p class="source">كيفاش تقرا: سخّن المحرك مزيان، قارن الحساسات مع بعضهم (ECT/IAT/الجو فالصباح قبل ما تشعّل)، وشوف التريم STFT+LTFT مجموعين. ' +
  'Read warm, compare sensors against each other, and judge trims together — never condemn a part on one number.</p>' +

  '<div class="card"><h3>🔎 Search PIDs / قلب على PID</h3>' +
  '<label for="pidSearch">Search — name, PID (0C, 0x0C), Darija…<input id="pidSearch" type="search" placeholder="rpm · 0C · lambda · حرارة · dpf" autocomplete="off" enterkeyhint="search"></label>' +
  '<label for="pidCat">Category / الصنف<select id="pidCat">' + catOptions + '</select></label>' +
  '<p id="pidCount" class="muted" aria-live="polite"></p></div>' +
  '<div id="pidList">' + PIDS.map(pidCard).join('') + '</div>' +

  '<h3>🧪 Generic sensor tests / تيست الحساسات (' + GENERIC + ')</h3>' +
  '<p class="source">5V reference, TPS, crank/cam, wheel speed, battery/charging, DPF/EGR. Prove supply + ground (voltage drop under load) before replacing any sensor. ' +
  'Airbag and HV orange cables: specialist only, no probing.</p>' +
  '<div id="pidSensorList">' + SENSORS.map(sensorCard).join('') + '</div>' +

  '<div class="card"><h3>🧮 PID byte decoder / فكّ البايتات</h3>' +
  '<p class="muted">Mode 01 data bytes after the PID, e.g. PID 0C with bytes 1A F8 = 1726 rpm.</p>' +
  '<div class="row"><label for="pidDecPid">PID (hex)<input id="pidDecPid" value="0C" maxlength="4" autocomplete="off"></label>' +
  '<label for="pidDecBytes">Data bytes (hex)<input id="pidDecBytes" value="1A F8" autocomplete="off"></label></div>' +
  '<button type="button" class="primary" id="pidDecBtn">Decode</button>' +
  '<p id="pidDecOut" aria-live="polite"></p></div>' +

  '<div class="card"><h3>🔁 Unit converter / تحويل الوحدات</h3>' +
  '<div class="row"><label for="pidConvVal">Value<input id="pidConvVal" inputmode="decimal" placeholder="100"></label>' +
  '<label for="pidConvFrom">From<select id="pidConvFrom">' + unitOptions('kPa') + '</select></label>' +
  '<label for="pidConvTo">To<select id="pidConvTo">' + unitOptions('bar') + '</select></label></div>' +
  '<button type="button" class="primary" id="pidConvBtn">Convert</button>' +
  '<p id="pidConvOut" aria-live="polite"></p>' +
  '<p class="muted">Pressure kPa/bar/mbar/psi, torque Nm/lb-ft, speed, MAF g/s↔kg/h, temperature °C/°F/K and more. ' +
  'Fuel: L/100km → mpg (US) = 235.21 ÷ value.</p></div>' +

  '<div class="card"><h3>λ Lambda ↔ AFR + total fuel trim</h3>' +
  '<div class="row"><label for="pidLambda">Lambda λ<input id="pidLambda" inputmode="decimal" placeholder="1.00"></label>' +
  '<label for="pidStoich">Stoich AFR (petrol ≈14.7, diesel ≈14.5)<input id="pidStoich" inputmode="decimal" value="14.7"></label></div>' +
  '<div class="row"><label for="pidStft">STFT %<input id="pidStft" inputmode="decimal" placeholder="4"></label>' +
  '<label for="pidLtft">LTFT %<input id="pidLtft" inputmode="decimal" placeholder="8"></label></div>' +
  '<button type="button" class="primary" id="pidTrimBtn">Calculate</button>' +
  '<p id="pidTrimOut" aria-live="polite"></p></div>' +

  '<div class="card"><h3>🔋 Battery / charging check (' + GENERIC + ')</h3>' +
  '<div class="row"><label for="pidBattV">Resting volts<input id="pidBattV" inputmode="decimal" placeholder="12.4"></label>' +
  '<label for="pidChargeV">Running volts<input id="pidChargeV" inputmode="decimal" placeholder="14.2"></label></div>' +
  '<label class="check" for="pidSmart"><input id="pidSmart" type="checkbox"> Smart charging car / شحن ذكي</label>' +
  '<button type="button" class="primary" id="pidBattBtn">Check</button>' +
  '<p id="pidBattOut" aria-live="polite"></p></div>' +

  '<p class="source">' + GENERIC + ' — ' + VERIFY + ' DPF/EGR/lambda ranges above are orientation, not pass/fail limits.</p>' +
  '</section>';

  if (el && typeof el === 'object') {
    el.innerHTML = html;
    if (el.querySelector) wire(el);
  }
  return html;
}

function val(el, id) { var n = el.querySelector('#' + id); return n ? num(n.value) : NaN; }
function raw(el, id) { var n = el.querySelector('#' + id); return n ? String(n.value || '') : ''; }
function setOut(el, id, text) { var n = el.querySelector('#' + id); if (n) n.textContent = text; }
function on(el, id, ev, fn) { var n = el.querySelector('#' + id); if (n && n.addEventListener) n.addEventListener(ev, fn); }

function wire(el) {
  var updateList = function () {
    var hits = searchPids(raw(el, 'pidSearch'), raw(el, 'pidCat') || 'all');
    var list = el.querySelector('#pidList');
    if (list) list.innerHTML = hits.length ? hits.map(pidCard).join('')
      : '<p class="card">No PID matches. Try rpm, 0C, lambda, dpf, حرارة…</p>';
    setOut(el, 'pidCount', hits.length + ' of ' + PIDS.length + ' PIDs shown. All ranges ' + GENERIC + '.');
    var sHits = searchSensors(raw(el, 'pidSearch'), raw(el, 'pidCat') || 'all');
    var sList = el.querySelector('#pidSensorList');
    if (sList) sList.innerHTML = sHits.length ? sHits.map(sensorCard).join('')
      : '<p class="card muted">No generic sensor test matches this filter.</p>';
  };
  on(el, 'pidSearch', 'input', updateList);
  on(el, 'pidCat', 'change', updateList);
  updateList();

  on(el, 'pidDecBtn', 'click', function () {
    var bytes = parseHexBytes(raw(el, 'pidDecBytes'));
    var r = bytes ? decodePid(raw(el, 'pidDecPid'), bytes) : null;
    setOut(el, 'pidDecOut', r
      ? 'PID ' + r.pid + ' ' + r.name + ' = ' + fmt(r.value, Math.abs(r.value) < 10 ? 3 : 1) + ' ' + r.unit + ' (' + GENERIC + ' decode)'
      : 'Cannot decode: check PID + hex bytes. Multi-byte PIDs 7A/7C (DPF) need the scanner PID — decode varies.');
  });
  on(el, 'pidConvBtn', 'click', function () {
    var v = val(el, 'pidConvVal'), from = raw(el, 'pidConvFrom'), to = raw(el, 'pidConvTo');
    var r = convertUnit(v, from, to);
    setOut(el, 'pidConvOut', isFinite(r)
      ? fmt(v, 3) + ' ' + from + ' = ' + fmt(r, Math.abs(r) < 1 ? 4 : 3) + ' ' + to
      : 'Pick two units from the same group (e.g. kPa → bar, °C → °F) and enter a number.');
  });
  on(el, 'pidTrimBtn', 'click', function () {
    var parts = [], afr = lambdaToAfr(val(el, 'pidLambda'), val(el, 'pidStoich'));
    if (isFinite(afr)) parts.push('λ ' + fmt(val(el, 'pidLambda'), 3) + ' ≈ AFR ' + fmt(afr, 2) + ':1');
    var total = totalFuelTrim(val(el, 'pidStft'), val(el, 'pidLtft'));
    if (isFinite(total)) {
      var a = assessTrim(total);
      parts.push('Total trim ≈ ' + (total >= 0 ? '+' : '') + fmt(total, 1) + '% — ' + (a ? a.note : ''));
    }
    setOut(el, 'pidTrimOut', parts.length ? parts.join(' · ') : 'Enter lambda and/or STFT + LTFT.');
  });
  on(el, 'pidBattBtn', 'click', function () {
    var parts = [], soc = batterySoc(val(el, 'pidBattV'));
    if (isFinite(soc)) parts.push('Resting ≈ ' + fmt(soc, 0) + '% charged (generic estimate)');
    var smart = el.querySelector('#pidSmart');
    var c = assessCharging(val(el, 'pidChargeV'), !!(smart && smart.checked));
    if (c) parts.push(c.note);
    setOut(el, 'pidBattOut', parts.length ? parts.join(' · ') : 'Enter resting and/or running volts, e.g. 12.4 and 14.2.');
  });
}

/* ---------------- exports ---------------- */
var api = {
  render: renderPids,
  renderPids: renderPids,
  PIDS: PIDS,
  SENSORS: SENSORS,
  CATEGORIES: CATEGORIES,
  UNIT_LIST: UNIT_LIST,
  searchPids: searchPids,
  searchSensors: searchSensors,
  filterItems: filterItems,
  pidByHex: pidByHex,
  normalizePid: normalizePid,
  parseHexBytes: parseHexBytes,
  decodePid: decodePid,
  convertUnit: convertUnit,
  l100ToMpg: l100ToMpg,
  mpgToL100: mpgToL100,
  lambdaToAfr: lambdaToAfr,
  afrToLambda: afrToLambda,
  totalFuelTrim: totalFuelTrim,
  assessTrim: assessTrim,
  batterySoc: batterySoc,
  assessCharging: assessCharging,
  boostGauge: boostGauge
};
if (typeof window !== 'undefined') window.MecanoPids = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
