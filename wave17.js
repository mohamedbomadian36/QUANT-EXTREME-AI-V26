'use strict';
/* MecanoData v17 — Oscilloscope / signal guide.
   EVERY pattern, voltage, frequency and scope setting here is
   GENERIC — NOT OEM: orientation only, it varies with make, model,
   year, engine, sensor design and ECU strategy. No model-specific
   specification is invented. Verify against the official manual /
   waveform library for the exact engine before condemning a part.
   Pure helpers are exported for Node tests; DOM runs only when called.
   No network calls. */
(function () {

var GENERIC = 'GENERIC — NOT OEM';
var VERIFY = 'Verify against the official manual / waveform library for the exact make, model, year and engine before work.';
var esc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
};
function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

/* shape = key into waveformPoints(); hazard = extra safety emphasis.
   range / scope are generic starting points only — labelled as such. */
var SIGNALS = [
  { id: 'crank-inductive', name: 'Crankshaft sensor — inductive (VR)', darija: 'حساس الكرنك مغناطيسي',
    type: 'Inductive / variable-reluctance, 2-wire (often shielded)', shape: 'sine-gap', hazard: false,
    pattern: 'Generic: AC sine-like wave, one pulse per reluctor tooth, with a longer gap at the missing-tooth / reference position. Amplitude grows with engine speed.',
    range: 'Generic typical only: often a few tenths of a volt AC at cranking rising to several volts (sometimes tens of volts) at speed — verify for the exact engine.',
    scope: 'Generic starting point: 2–5 V/div, 5–20 ms/div at idle; AC or DC coupling per manual; adjust so the missing-tooth gap is visible.',
    steps: ['Back-probe the signal wire (do not pierce sealed wiring if avoidable); scope earth on a clean engine/battery earth.', 'Crank, then idle: look for a regular tooth pattern plus one reference gap per revolution.', 'Raise RPM gently: frequency and amplitude should rise smoothly, no drop-outs.', 'Wiggle the harness/connector while watching for glitches.'],
    faults: ['No signal: open/short, wrong air gap, damaged reluctor, metal debris on sensor tip.', 'Low / uneven amplitude: excessive air gap, cracked reluctor, weak sensor, wiring resistance.', 'Random drop-outs: connector fretting, chafed shield/earth, interference.'],
    safety: 'Keep leads clear of belts, fans and hot exhaust. Never probe airbag (SRS) circuits with a scope or meter.',
    keys: 'crank ckp vr inductive reluctor missing tooth كرنك حساس' },
  { id: 'crank-hall', name: 'Crankshaft sensor — Hall effect', darija: 'حساس الكرنك هول',
    type: 'Hall-effect digital, usually 3-wire (supply, earth, signal)', shape: 'square-gap', hazard: false,
    pattern: 'Generic: clean square wave switching between near earth and a pulled-up level, with a wider gap at the reference (missing-tooth) position. Amplitude stays roughly constant with speed; only frequency changes.',
    range: 'Generic typical only: signal often switches ~0 V to ~5 V or ~0 V to battery voltage depending on design — verify supply and pull-up for the exact engine.',
    scope: 'Generic starting point: 2–5 V/div, 5–20 ms/div at idle, DC coupling, trigger on rising edge.',
    steps: ['Confirm supply and earth at the sensor first (values per manual).', 'Back-probe signal: crank/idle and check a regular square wave with one reference gap.', 'Check edges are sharp and the low level pulls close to earth.', 'Wiggle harness and watch for drop-outs.'],
    faults: ['Stuck high/low: missing supply/earth, open signal, failed sensor, short to supply/earth.', 'Rounded / slow edges: poor earth, high resistance, wrong sensor type fitted.', 'Missing reference gap: reluctor damage or wrong part.'],
    safety: 'Do not short the supply pin while probing. Keep leads clear of moving parts. Never probe airbag (SRS) circuits.',
    keys: 'crank ckp hall digital square كرنك هول' },
  { id: 'cam-hall', name: 'Camshaft sensor — Hall effect', darija: 'حساس الكام / لاربراكام',
    type: 'Hall-effect digital, usually 3-wire', shape: 'cam', hazard: false,
    pattern: 'Generic: square wave with one or a few pulses per camshaft revolution (pattern depends on the trigger wheel); used with crank for cylinder identification / VVT position. Best judged against the crank signal on a second channel.',
    range: 'Generic typical only: often ~0 V to ~5 V or ~0 V to battery voltage switching — verify for the exact engine.',
    scope: 'Generic starting point: 2–5 V/div, 20–50 ms/div at idle; channel 2 on crank for correlation if available.',
    steps: ['Confirm supply/earth, then back-probe the signal.', 'Idle: check regular pulses, sharp edges, stable low/high levels.', 'Compare cam vs crank relationship only against the known-good pattern for that exact engine.', 'Wiggle harness; check connector for oil ingress.'],
    faults: ['No pulses: supply/earth/signal fault or failed sensor.', 'Correlation fault with good signals: timing/VVT mechanical issue — do not condemn the sensor on pattern alone.', 'Intermittent: connector, oil in plug, harness damage.'],
    safety: 'Keep leads clear of belts/fans. Never probe airbag (SRS) circuits.',
    keys: 'cam cmp hall vvt correlation لاربراكام كام' },
  { id: 'maf-analogue', name: 'MAF sensor — analogue voltage', darija: 'حساس الهواء ديبيمتر',
    type: 'Analogue voltage output (some MAFs are frequency/digital instead — verify type)', shape: 'analogue-step', hazard: false,
    pattern: 'Generic: smooth DC voltage that rises with airflow; small rise at idle, clear rise on a snap throttle, then settles. No sharp steps or drop-outs on a healthy sensor.',
    range: 'Generic typical only: often under ~1 V key-on/engine-off, roughly ~1–2 V at warm idle, rising towards ~4–5 V at high airflow on many 5 V designs — verify; some designs differ a lot.',
    scope: 'Generic starting point: 1 V/div, 500 ms–1 s/div, DC coupling; or use scanner g/s alongside.',
    steps: ['Confirm supply, earth and (if fitted) 5 V reference per manual.', 'Key on, engine off: note the rest voltage.', 'Idle, then snap throttle: voltage should rise smoothly and return without sticking.', 'Compare with scanner MAF g/s and fuel trims before condemning.'],
    faults: ['Flat / stuck: supply/earth/signal fault or failed sensor.', 'Low reading under load with positive trims: contamination, intake leak after the MAF, wrong part.', 'Spikes/drop-outs: connector or wiring fault.'],
    safety: 'Do not spray cleaners into a hot-film sensor unless the manual allows it. Keep leads clear of the intake/fan. Never probe airbag (SRS) circuits.',
    keys: 'maf airflow debitmetre air mass هواء ديبيمتر' },
  { id: 'map', name: 'MAP sensor — manifold pressure', darija: 'حساس ضغط المانيفولد',
    type: 'Analogue voltage (usually 5 V reference, earth, signal)', shape: 'analogue-step', hazard: false,
    pattern: 'Generic: smooth DC voltage tracking manifold absolute pressure: high (near barometric) key-on/engine-off, drops at petrol idle (vacuum), rises with throttle/boost.',
    range: 'Generic typical only: many 5 V MAPs sit roughly ~4–5 V at atmospheric pressure and ~1–2 V at petrol warm idle — verify; diesel/turbo idle is near barometric.',
    scope: 'Generic starting point: 1 V/div, 500 ms–1 s/div, DC coupling.',
    steps: ['Check 5 V reference and earth first.', 'Key on, engine off: signal should reflect barometric pressure.', 'Start and idle, then snap throttle: smooth fall/rise, no steps.', 'Cross-check scanner MAP kPa vs barometric PID.'],
    faults: ['Stuck high/low: reference/earth/signal fault, blocked sensing port/hose.', 'Slow response: blocked hose/port, contamination.', 'Implausible vs throttle/RPM: vacuum leak, wrong sensor range fitted.'],
    safety: 'Do not apply unregulated pressure/vacuum to the sensor. Never probe airbag (SRS) circuits.',
    keys: 'map manifold pressure vacuum boost مانيفولد ضغط' },
  { id: 'lambda-narrowband', name: 'Lambda / O2 sensor — narrowband (zirconia)', darija: 'حساس الأوكسجين لامبدا عادية',
    type: 'Narrowband zirconia, heated (heater + signal; some designs need a bias check per manual)', shape: 'lambda', hazard: false,
    pattern: 'Generic: warm, closed loop, the signal switches between low (lean) and high (rich) around the middle, crossing regularly at idle/cruise. Post-cat sensor is much steadier.',
    range: 'Generic typical only: switching roughly ~0.1–0.9 V, crossing ~0.45 V, often about 1–3 switches per second at warm idle on many petrol engines — verify; strategy varies.',
    scope: 'Generic starting point: 200 mV/div, 500 ms–1 s/div, DC coupling. Allow full warm-up first.',
    steps: ['Warm the engine fully; confirm closed loop on the scanner.', 'Back-probe signal (identify heater wires first — do not scope the heater as signal).', 'Watch switching at idle and steady raised RPM; force rich/lean only by approved manual methods.', 'Check heater supply/earth separately if switching is lazy when cold.'],
    faults: ['Stuck low: lean condition, exhaust leak before sensor, dead/cold sensor, wiring.', 'Stuck high: rich condition, contamination, short to voltage.', 'Slow/lazy switching: aged sensor, heater fault, low exhaust temperature.'],
    safety: 'Exhaust and sensor are very hot — burn risk. Keep leads off the exhaust. Never probe airbag (SRS) circuits.',
    keys: 'lambda o2 oxygen narrowband zirconia لامبدا أوكسجين' },
  { id: 'lambda-wideband', name: 'Lambda / O2 sensor — wideband (pump cell) ⚠ caution', darija: 'لامبدا واسعة النطاق',
    type: 'Wideband / air-fuel ratio sensor with pump cell + heater (ECU-controlled current)', shape: 'wideband', hazard: true,
    pattern: 'Generic: NO narrowband-style 0.1–0.9 V switching. The ECU drives a pump current and holds a reference voltage; judging it needs scanner lambda/AFR and commanded-vs-actual data, not a simple voltage swing.',
    range: 'Generic typical only: scanner lambda ≈ 1.00 at warm steady closed loop on petrol (often ~0.98–1.02); pin voltages are design-specific — verify, do not guess from pin voltage.',
    scope: 'Generic starting point: prefer scanner lambda data. If scoping per manual only: 1 V/div, 500 ms/div, DC — and only on the pins the manual names.',
    steps: ['Use scanner lambda/AFR, fuel trims and heater data first.', 'Check heater supply/earth and connector condition per manual.', 'Do NOT apply voltage, resistance-test the pump cell, or swap pins to “test” it.', 'Follow the manual test for the exact sensor type before replacing.'],
    faults: ['Lambda stuck off-target: heater fault, contamination, exhaust leak, fuel/air fault — prove which.', 'Heater circuit fault: open heater, supply/relay/earth fault.', 'Wrong sensor type fitted can give plausible-but-wrong readings.'],
    safety: '⚠ Pump-cell caution: probing or powering the wrong pins can damage the sensor/ECU. Hot exhaust — burn risk. Never probe airbag (SRS) circuits.',
    keys: 'wideband lambda afr pump cell لامبدا واسعة' },
  { id: 'tps', name: 'Throttle position sensor (TPS)', darija: 'حساس البابيون',
    type: 'Analogue potentiometer / Hall tracks, often dual-track (verify design)', shape: 'sweep', hazard: false,
    pattern: 'Generic: smooth voltage sweep as the throttle opens, no steps, spikes or drop-outs; dual tracks move in a defined relationship (often opposite directions).',
    range: 'Generic typical only: many tracks sweep roughly ~0.5 V closed towards ~4.5 V open (or the reverse on the second track) on a 5 V reference — verify exact values.',
    scope: 'Generic starting point: 1 V/div, 1–2 s/div, DC coupling; slow sweep key-on/engine-off if the manual allows throttle movement.',
    steps: ['Check 5 V reference(s) and earth(s) first.', 'Sweep slowly closed→open→closed; watch for glitches at the usual cruise position.', 'Compare both tracks and scanner % together.', 'Wiggle connector/harness during the sweep.'],
    faults: ['Drop-out/spike at one angle: worn track, connector fault.', 'Both tracks implausible: reference/earth fault.', 'Stuck: mechanical throttle fault or failed sensor — split mechanical vs electrical first.'],
    safety: 'Electronic throttle can move unexpectedly — keep fingers/tools clear of the plate. Never force the plate unless the manual allows it. Never probe airbag (SRS) circuits.',
    keys: 'tps throttle papillon بابيون' },
  { id: 'app-pedal', name: 'Accelerator pedal position (APP)', darija: 'حساس البيدال / الكسيراتور',
    type: 'Dual-track analogue/Hall pedal sensor (verify design)', shape: 'sweep', hazard: false,
    pattern: 'Generic: two smooth tracks sweeping together in a defined relationship (often one about half the other, or opposite) as the pedal is pressed; no steps or drop-outs.',
    range: 'Generic typical only: tracks often start around ~0.5–1 V released and rise towards ~2–4.5 V pressed on a 5 V reference, track-dependent — verify exact values.',
    scope: 'Generic starting point: 1 V/div, 1–2 s/div, DC coupling, key on engine off, slow pedal sweep.',
    steps: ['Check references/earths per manual.', 'Sweep the pedal slowly several times; watch both tracks if two channels available.', 'Compare with scanner APP % values.', 'Check for water ingress / connector damage at the pedal.'],
    faults: ['One track drop-out: worn track, connector, wiring.', 'Tracks disagree: reference/earth fault or failed pedal assembly.', 'Stuck value: mechanical pedal obstruction — check the simple things first.'],
    safety: 'Test key-on/engine-off where possible; vehicle in neutral/park, handbrake on. Never probe airbag (SRS) circuits.',
    keys: 'app pedal accelerator كسيراتور بيدال' },
  { id: 'injector-voltage', name: 'Petrol injector — voltage (port injection)', darija: 'إنجيكتور البنزين فولطاج',
    type: 'ECU-switched solenoid injector (supply + ECU earth-side driver on many designs — verify)', shape: 'injector-voltage', hazard: false,
    pattern: 'Generic: sits at supply voltage, pulled near earth for the injection pulse (pulse width grows with load), then a flyback spike when the driver switches off, settling back to supply. A small “hump” can mark pintle closing on some designs.',
    range: 'Generic typical only: supply often battery voltage (~12–14 V running) on port systems; pulse width often ~2–6 ms at warm idle, longer under load — verify; direct-injection systems are very different.',
    scope: 'Generic starting point: 5–10 V/div (allow for the spike), 2–5 ms/div, DC coupling, trigger falling edge.',
    steps: ['Identify supply vs driver wire from the wiring diagram first.', 'Back-probe the driver wire at idle; check a regular pulse each cycle.', 'Snap throttle: pulse width should widen briefly.', 'Compare all cylinders before condemning one injector.'],
    faults: ['No pulse: supply missing, driver/wiring fault, ECU not commanding (check crank signal/immobiliser data).', 'Pulse present, no fuel: blocked/failed injector, fuel pressure — prove mechanically.', 'No flyback spike: open injector coil or wiring (generic hint).'],
    safety: 'Fuel vapour/fire risk — no sparks, ventilate. Direct-injection circuits can use much higher voltages: verify system type first. Never probe airbag (SRS) circuits.',
    keys: 'injector petrol voltage pulse إنجيكتور بنزين' },
  { id: 'injector-current', name: 'Injector — current clamp', darija: 'إنجيكتور بالتيار كلامب',
    type: 'Current clamp around one injector wire (non-intrusive)', shape: 'injector-current', hazard: false,
    pattern: 'Generic: current ramps up when the injector opens, may show a small kink as the pintle moves, holds (or peak-and-hold steps down on some designs), then falls sharply at switch-off.',
    range: 'Generic typical only: port petrol injectors often peak around ~1–2 A; peak-and-hold and direct/diesel systems differ widely — verify for the exact system.',
    scope: 'Generic starting point: clamp scale per clamp maker (e.g. 100 mV/A), 2–5 ms/div, zero the clamp before measuring.',
    steps: ['Zero/degauss the clamp away from the wire, then clamp ONE wire only.', 'Idle: capture several pulses; compare cylinders back-to-back.', 'Check ramp shape and peak are similar across cylinders.', 'Pair with voltage trace if available for the full picture.'],
    faults: ['No current with voltage pulse: open coil/wiring.', 'Much higher current: shorted turns/wiring — stop and investigate before driver damage.', 'Different ramp on one cylinder: injector or wiring resistance difference (generic hint).'],
    safety: 'Clamp only — do not open fuel lines to test. High-pressure diesel/direct systems: manual procedure only. Never probe airbag (SRS) circuits.',
    keys: 'injector current clamp amp إنجيكتور تيار' },
  { id: 'ignition-primary', name: 'Ignition primary (coil driver)', darija: 'بوبينة الإشعال بريمير',
    type: 'Coil primary switched by ECU/module (dwell-controlled)', shape: 'ignition-primary', hazard: true,
    pattern: 'Generic: supply voltage, pulled near earth during dwell while current builds, then a sharp flyback spike at firing, followed by damped ringing and the burn period reflected from the secondary.',
    range: 'Generic typical only: dwell often a few ms at idle; primary flyback spike often a few hundred volts — verify, and use a probe rated for it.',
    scope: 'Generic starting point: 50–100 V/div with a suitably rated (often 10:1/20:1) probe, 2–5 ms/div, DC coupling.',
    steps: ['Confirm coil supply and earth; identify the driver wire from the diagram.', 'Use only a probe/attenuator rated above the expected spike.', 'Idle: check regular dwell + firing spike per cycle; compare cylinders.', 'Snap throttle: dwell/burn behaviour changes — compare, do not judge on one number.'],
    faults: ['No dwell: supply/earth/driver/command fault (check crank/cam sync data).', 'Dwell but weak/no spike: coil, wiring, or secondary-side fault pulling it down.', 'Very short burn: plug gap/fouling, lead/coil secondary fault (generic hints).'],
    safety: '⚠ Primary flyback is hundreds of volts — rated probe only, insulated clips, one hand clear. Secondary side is far higher (see next signal). Never probe airbag (SRS) circuits.',
    keys: 'ignition primary coil dwell bobine بوبينة إشعال' },
  { id: 'ignition-secondary', name: 'Ignition secondary ⚠ high voltage', darija: 'إشعال سيكوندير فولطاج عالي',
    type: 'Spark plug secondary — capacitive/inductive pickup only, never direct probe', shape: 'ignition-secondary', hazard: true,
    pattern: 'Generic: a tall firing spike, then a flatter burn line while the spark lasts, then damped oscillations. Firing voltage rises with cylinder pressure/plug gap; burn time shortens under load.',
    range: 'Generic typical only: firing often in the ~5–25 kV region and burn line roughly ~1–3 kV for ~1–2 ms on many petrol systems — verify with the correct pickup and library pattern.',
    scope: 'Generic starting point: dedicated secondary pickup + kV scale per scope maker, 1–2 ms/div. NO ordinary probe on the HT lead/plug.',
    steps: ['Use only the scope maker secondary pickup, fitted exactly as instructed.', 'Idle, then snap throttle: firing spike should rise under load, burn line stay reasonably flat.', 'Compare all cylinders; swap-test components only per manual and with ignition off.', 'Check plug condition/gap (engine cold, manual torque) before condemning coils.'],
    faults: ['Very high firing + short burn: wide plug gap, lean mixture, high resistance lead/plug.', 'Low firing + long burn: fouled plug, rich, low compression (generic hints — prove it).', 'No firing spike: coil/driver/supply or open secondary path.'],
    safety: '⚠⚠ HIGH VOLTAGE: secondary can be tens of thousands of volts — can injure and damage equipment. Pickup only, dry hands, insulated tools, no direct probing, keep clear of fuel vapour. Never probe airbag (SRS) circuits.',
    keys: 'ignition secondary spark kv ht plug شرارة بوجي' },
  { id: 'abs-passive', name: 'ABS wheel speed — passive inductive', darija: 'حساس ABS مغناطيسي',
    type: 'Passive inductive 2-wire wheel-speed sensor + tone ring', shape: 'sine', hazard: false,
    pattern: 'Generic: AC sine-like wave whose frequency AND amplitude rise with wheel speed; at hand-spin speed it is small but should be regular, with no missing pulses.',
    range: 'Generic typical only: often a few tenths of a volt AC at slow spin rising to several volts at road speed — verify for the exact vehicle.',
    scope: 'Generic starting point: 0.5–2 V/div, 10–50 ms/div while spinning the wheel by hand (vehicle safely supported).',
    steps: ['Support the vehicle safely; spin the wheel by hand at a steady speed.', 'Scope across the sensor (or back-probe per manual): regular sine, no drop-outs.', 'Spin faster: amplitude and frequency rise together.', 'Compare all four wheels; inspect tone ring and air gap.'],
    faults: ['No/low signal: open/short, excessive air gap, damaged tone ring, debris.', 'Missing pulses at one point: cracked/damaged tone ring or bearing issue.', 'Signal good at sensor, fault remains: wiring to module / connector.'],
    safety: 'Jack stands / lift safety first — never rely on a jack alone. Keep leads clear of the rotating wheel. Never probe airbag (SRS) circuits.',
    keys: 'abs wheel speed passive inductive رويضة' },
  { id: 'abs-active', name: 'ABS wheel speed — active Hall / magneto-resistive', darija: 'حساس ABS أكتيف',
    type: 'Active sensor, usually 2-wire current-modulated or 3-wire digital (verify design)', shape: 'square', hazard: false,
    pattern: 'Generic: square-wave switching whose frequency tracks wheel speed and works down to near-zero speed; amplitude/current steps are set by the design, not by speed.',
    range: 'Generic typical only: 2-wire types often switch current between two low mA levels (seen as small voltage steps across the module input); 3-wire types switch a voltage — verify design before judging levels.',
    scope: 'Generic starting point: 1–2 V/div (or current clamp where the manual says), 10–50 ms/div, hand-spin the wheel.',
    steps: ['Identify 2-wire vs 3-wire design from the diagram first.', 'Confirm supply/earth (or module feed) per manual.', 'Hand-spin: regular square wave, frequency follows speed, no drop-outs.', 'Compare wheels; check magnetic encoder ring/bearing and air gap.'],
    faults: ['No switching: supply/earth/module feed, failed sensor, damaged encoder.', 'Drop-outs at one point: encoder damage, bearing play, debris.', 'Wrong sensor type fitted: plausible plug, wrong signal — check part number.'],
    safety: 'Support the vehicle safely before spinning wheels. Do not apply external voltage to a 2-wire active sensor unless the manual says so. Never probe airbag (SRS) circuits.',
    keys: 'abs wheel speed active hall encoder رويضة' },
  { id: 'can-bus', name: 'CAN bus — CAN-H / CAN-L', darija: 'كان باص CAN',
    type: 'Differential twisted pair (high-speed CAN assumed; verify bus type/speed)', shape: 'can', hazard: false,
    pattern: 'Generic: recessive = both lines near the same mid voltage; dominant = CAN-H rises and CAN-L falls by roughly equal amounts, mirror images, in bursts of frames with quiet gaps.',
    range: 'Generic typical only: high-speed CAN recessive often ~2.5 V both lines, dominant roughly CAN-H ~3.5 V / CAN-L ~1.5 V — verify bus type; fault-tolerant/low-speed CAN differs.',
    scope: 'Generic starting point: 1 V/div both channels, 50–200 µs/div, DC coupling, earth at battery negative; maths H−L if available.',
    steps: ['Scope CAN-H and CAN-L together at an accessible point (diagram first).', 'Key on: look for mirror-image bursts, clean recessive level between frames.', 'Check for one line stuck, shorted to supply/earth, or both lines moving together (earth/noise issue).', 'Resistance checks only power-off, per manual (termination values are design-specific).'],
    faults: ['One line flat: open/short on that line, module pulling it down.', 'No activity: bus asleep, power/earth to modules, gateway issue — check wake-up first.', 'Distorted/rounded: termination, wiring repair quality, water ingress.'],
    safety: 'Do not short CAN lines to supply/earth “to test”. Power off before resistance tests. Never probe airbag (SRS) circuits or their bus wiring.',
    keys: 'can can-h can-l bus network differential كان' },
  { id: 'lin-bus', name: 'LIN bus', darija: 'لين باص LIN',
    type: 'Single-wire LIN, master/slave (verify which LIN network)', shape: 'lin', hazard: false,
    pattern: 'Generic: single line idling near battery voltage, pulled near earth in bursts (header from master, response from slave), with quiet recessive gaps between frames.',
    range: 'Generic typical only: recessive near battery voltage (~12 V system), dominant near earth (under ~1–2 V) — verify for the exact network.',
    scope: 'Generic starting point: 5 V/div, 1–5 ms/div, DC coupling.',
    steps: ['Identify the LIN wire and master module from the diagram.', 'Key on / function active: look for regular frame bursts.', 'Line stuck low/high: disconnect nodes one at a time only per manual procedure.', 'Check slave power/earth before condemning the bus wire.'],
    faults: ['Stuck low: short to earth or a slave holding the line down.', 'Stuck high, no frames: master not sending, open wire, slave power/earth missing.', 'Frames present, function dead: slave internal/mechanical fault.'],
    safety: 'Do not apply battery voltage to the LIN line. Never probe airbag (SRS) circuits.',
    keys: 'lin bus single wire لين' },
  { id: 'alternator-ripple', name: 'Alternator ripple (charging)', darija: 'ألترناتور ريبل الشحن',
    type: 'AC ripple on battery/charging voltage (diode/rectifier check)', shape: 'ripple', hazard: false,
    pattern: 'Generic: small regular AC ripple riding on charging voltage, repeating evenly with alternator rotation; a failed diode/phase makes a bigger, uneven pattern with a missing hump.',
    range: 'Generic typical only: healthy ripple is usually small (often well under ~0.5 V AC peak-to-peak at the battery, load/speed dependent) — verify; smart-charging voltage itself varies by strategy.',
    scope: 'Generic starting point: AC coupling, 100–200 mV/div, 2–5 ms/div at the battery, engine running with loads on.',
    steps: ['Check battery terminals/earths and belt first; note DC charging voltage.', 'Scope AC-coupled across the battery at idle, then ~2000 rpm with electrical loads on.', 'Look for even humps vs a repeating missing/uneven hump.', 'Confirm with a charging-system tester/manual before replacing the alternator.'],
    faults: ['Large uneven ripple: diode/rectifier or stator phase fault (generic hint).', 'Ripple fine but voltage low/high: regulator, wiring voltage drop, battery, smart-charge control.', 'Noise only: poor earths/connections can mimic ripple — clean and retest.'],
    safety: 'Keep leads clear of belt/pulleys. Never disconnect the battery with the engine running. Never probe airbag (SRS) circuits.',
    keys: 'alternator ripple charging diode شحن ألترناتور' },
  { id: 'starter-current', name: 'Starter motor current (clamp)', darija: 'ديمارور تيار الستارتر',
    type: 'High-current clamp around starter main cable (relative compression hint)', shape: 'starter', hazard: true,
    pattern: 'Generic: a high inrush peak as the starter engages, then a repeating hump pattern as each cylinder comes on compression; even humps suggest even compression, one low hump hints at a weak cylinder (relative test only).',
    range: 'Generic typical only: cranking current often in the ~100–300 A region on many car engines, inrush higher — verify; engine size, temperature and battery state change it a lot.',
    scope: 'Generic starting point: high-current clamp (scale per maker), 5–10 s capture or 500 ms/div, zero the clamp first; disable fuel/ignition only per manual if a long crank is needed.',
    steps: ['Battery fully charged and terminals clean first — a weak battery invalidates the test.', 'Zero the clamp, clamp the starter main cable only, crank and capture.', 'Compare hump height/spacing; repeat once to confirm the pattern.', 'Follow up any uneven result with a proper compression/leak-down test.'],
    faults: ['Very high current, slow crank: seized/tight engine, starter fault, poor main earth/cable voltage drop.', 'Low current, fast/uneven crank: low compression, starter pinion/ring gear issue.', 'One repeated low hump: one weak cylinder (relative hint only — prove mechanically).'],
    safety: '⚠ High current: rated clamp only, secure cables, vehicle in neutral/park with handbrake, nobody in front of the vehicle. Hot cables/starter after cranking. Never probe airbag (SRS) circuits.',
    keys: 'starter current cranking compression ديمارور ستارتر' }
];

function signalById(id) {
  for (var i = 0; i < SIGNALS.length; i++) if (SIGNALS[i].id === id) return SIGNALS[i];
  return null;
}
function searchSignals(query) {
  var q = String(query == null ? '' : query).trim().toLowerCase();
  if (!q) return SIGNALS.slice();
  return SIGNALS.filter(function (s) {
    return (s.id + ' ' + s.name + ' ' + s.darija + ' ' + s.type + ' ' + s.keys)
      .toLowerCase().indexOf(q) !== -1;
  });
}
function summaryText(sig) {
  if (!sig) return '';
  return [
    '📈 ' + sig.name + ' — ' + sig.darija,
    GENERIC + '. ' + VERIFY,
    'Type: ' + sig.type,
    'Pattern (generic): ' + sig.pattern,
    'Range (generic typical only): ' + sig.range,
    'Scope starting point (generic): ' + sig.scope,
    'Steps: ' + sig.steps.join(' '),
    'Common faults: ' + sig.faults.join(' '),
    'Safety: ' + sig.safety
  ].join('\n');
}

/* Deterministic normalized waveform, y in 0..1 (1 = top of screen).
   Approximations for recognition only — not measured OEM waveforms. */
function frac(x) { return x - Math.floor(x); }
function shapeY(shape, t) {
  var p, v;
  switch (shape) {
    case 'sine': return 0.5 + 0.38 * Math.sin(2 * Math.PI * 6 * t);
    case 'sine-gap': /* tooth sine with one missing-tooth gap */
      p = frac(t * 3);
      if (p > 0.86) return 0.5;
      return 0.5 + 0.38 * Math.sin(2 * Math.PI * 18 * t);
    case 'square': return frac(t * 6) < 0.5 ? 0.82 : 0.18;
    case 'square-gap':
      p = frac(t * 3);
      if (p > 0.86) return 0.82;
      return frac(t * 18) < 0.5 ? 0.82 : 0.18;
    case 'cam': p = frac(t * 2); return (p < 0.18 || (p > 0.45 && p < 0.55)) ? 0.82 : 0.18;
    case 'analogue-step': /* rest -> idle -> snap -> settle, smooth */
      v = 0.25 + 0.55 / (1 + Math.exp(-(t - 0.35) * 18)) - 0.35 / (1 + Math.exp(-(t - 0.75) * 18));
      return clamp(v, 0.05, 0.95);
    case 'lambda': return 0.5 + 0.36 * Math.sin(2 * Math.PI * 3 * t) + 0.04 * Math.sin(2 * Math.PI * 9 * t);
    case 'wideband': return 0.55 + 0.05 * Math.sin(2 * Math.PI * 3 * t);
    case 'sweep': return 0.12 + 0.76 * (t < 0.5 ? t * 2 : (1 - t) * 2);
    case 'injector-voltage':
      p = frac(t * 3);
      if (p < 0.30) return 0.12;                    /* pulled to earth: pulse on */
      if (p < 0.34) return 0.12 + (p - 0.30) / 0.04 * 0.86; /* flyback spike up */
      if (p < 0.40) return 0.98 - (p - 0.34) / 0.06 * 0.23; /* settle to supply */
      return 0.75;
    case 'injector-current':
      p = frac(t * 3);
      if (p < 0.30) return 0.10 + 0.68 * (1 - Math.exp(-p * 22)) + (p > 0.08 && p < 0.11 ? -0.05 : 0);
      if (p < 0.35) return 0.78 - (p - 0.30) / 0.05 * 0.68;
      return 0.10;
    case 'ignition-primary':
      p = frac(t * 3);
      if (p < 0.35) return 0.14;                    /* dwell */
      if (p < 0.39) return 0.14 + (p - 0.35) / 0.04 * 0.84; /* flyback spike */
      if (p < 0.70) return 0.55 + 0.20 * Math.exp(-(p - 0.39) * 9) * Math.sin((p - 0.39) * 90);
      return 0.72;
    case 'ignition-secondary':
      p = frac(t * 3);
      if (p < 0.04) return 0.10 + p / 0.04 * 0.88;  /* firing spike */
      if (p < 0.30) return 0.42 - (p - 0.04) * 0.25; /* burn line */
      if (p < 0.55) return 0.30 + 0.16 * Math.exp(-(p - 0.30) * 10) * Math.sin((p - 0.30) * 80);
      return 0.12;
    case 'can': /* bursts of fast square, recessive gaps */
      p = frac(t * 4);
      if (p > 0.62) return 0.50;
      return frac(t * 48) < 0.5 ? 0.72 : 0.28;
    case 'lin': /* bursts pulled low from battery-level idle */
      p = frac(t * 3);
      if (p > 0.55) return 0.85;
      return frac(t * 24) < 0.5 ? 0.85 : 0.15;
    case 'ripple': return 0.5 + 0.16 * Math.abs(Math.sin(Math.PI * 9 * t)) - 0.08;
    case 'starter':
      v = 0.22 + 0.55 * Math.exp(-t * 14);          /* inrush decay */
      v += 0.16 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 5 * t - 1.2)) * (t > 0.08 ? 1 : t / 0.08);
      return clamp(v, 0.05, 0.97);
    default: return 0.5;
  }
}
function waveformPoints(id, n) {
  var sig = signalById(id);
  var count = Math.floor(Number(n));
  if (!isFinite(count) || count < 2) count = 240;
  count = clamp(count, 2, 2000);
  var pts = [];
  for (var i = 0; i < count; i++) {
    var t = count === 1 ? 0 : i / (count - 1);
    pts.push(sig ? clamp(shapeY(sig.shape, t), 0, 1) : 0.5);
  }
  return pts;
}

/* ---------------- UI ---------------- */
function drawWave(canvas, sig) {
  if (!canvas || !sig) return false;
  var ctx = null;
  try { ctx = canvas.getContext && canvas.getContext('2d'); } catch (e) { ctx = null; }
  if (!ctx) return false;
  var W = canvas.width, H = canvas.height;
  ctx.fillStyle = '#0b1118'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#27394c'; ctx.lineWidth = 1;
  var g;
  for (g = 1; g < 10; g++) { ctx.beginPath(); ctx.moveTo(W * g / 10, 0); ctx.lineTo(W * g / 10, H); ctx.stroke(); }
  for (g = 1; g < 8; g++) { ctx.beginPath(); ctx.moveTo(0, H * g / 8); ctx.lineTo(W, H * g / 8); ctx.stroke(); }
  var pts = waveformPoints(sig.id, 360);
  ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2.5; ctx.beginPath();
  for (var i = 0; i < pts.length; i++) {
    var x = i / (pts.length - 1) * (W - 8) + 4;
    var y = (1 - pts[i]) * (H - 16) + 8;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.fillStyle = '#9db1c4'; ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('generic shape only — not a measured waveform', 8, H - 6);
  return true;
}

function renderWave17(el) {
  if (!el) return;
  var current = SIGNALS[0];
  el.innerHTML =
    '<h2>📈 Oscilloscope / signal guide</h2>' +
    '<p class="warn"><strong>' + esc(GENERIC) + '.</strong> ' + esc(VERIFY) +
    ' Shapes below are generic recognition sketches, not measured OEM waveforms.</p>' +
    '<label>Search / قلب<input type="search" data-w17-q placeholder="crank, lambda, CAN, كرنك, لامبدا…" autocomplete="off"></label>' +
    '<div class="chips" data-w17-list></div>' +
    '<div data-w17-detail></div>';

  var q = el.querySelector('[data-w17-q]');
  var list = el.querySelector('[data-w17-list]');
  var detail = el.querySelector('[data-w17-detail]');

  function showDetail(sig) {
    current = sig;
    var li = function (arr) {
      return '<ul>' + arr.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>';
    };
    detail.innerHTML =
      '<div class="card"><h3>' + esc(sig.name) + '</h3>' +
      '<span class="badge">' + esc(sig.darija) + '</span>' +
      '<span class="badge warnb">' + esc(GENERIC) + '</span>' +
      (sig.hazard ? '<span class="badge bad">⚠ safety — read below</span>' : '') +
      '<p class="muted">' + esc(sig.type) + '</p>' +
      '<canvas data-w17-canvas width="640" height="240" ' +
      'style="width:100%;height:auto;background:#0b1118;border:1px solid #27394c;border-radius:12px" ' +
      'aria-label="Generic waveform sketch for ' + esc(sig.name) + '"></canvas>' +
      '<p><strong>Pattern (generic):</strong> ' + esc(sig.pattern) + '</p>' +
      '<p><strong>Range (generic typical only — verify):</strong> ' + esc(sig.range) + '</p>' +
      '<p><strong>Scope starting point (generic):</strong> ' + esc(sig.scope) + '</p>' +
      '<p><strong>Test steps</strong></p>' + li(sig.steps) +
      '<p><strong>Common faults</strong></p>' + li(sig.faults) +
      '<p class="warn"><strong>Safety:</strong> ' + esc(sig.safety) + '</p>' +
      '<div class="btnrow"><button type="button" data-w17-copy>Copy summary / نسخ</button></div>' +
      '<p class="muted" data-w17-msg></p></div>';
    drawWave(detail.querySelector('[data-w17-canvas]'), sig);
    var btn = detail.querySelector('[data-w17-copy]');
    var msg = detail.querySelector('[data-w17-msg]');
    if (btn) btn.addEventListener('click', function () {
      var text = summaryText(current);
      function done(ok) { if (msg) msg.textContent = ok ? 'Copied ✓' : 'Copy not available here — long-press to select the text above.'; }
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
        } else done(false);
      } catch (e) { done(false); }
    });
  }
  function showList() {
    var found = searchSignals(q ? q.value : '');
    if (!found.length) {
      list.innerHTML = '<p class="muted">No signal matches — try crank, lambda, CAN, كرنك…</p>';
      return;
    }
    list.innerHTML = found.map(function (s) {
      return '<button type="button" class="chipbtn" data-w17-id="' + esc(s.id) + '">' +
        esc(s.name) + ' · ' + esc(s.darija) + '</button>';
    }).join('');
    Array.prototype.forEach.call(list.querySelectorAll('[data-w17-id]'), function (b) {
      b.addEventListener('click', function () {
        var sig = signalById(b.getAttribute('data-w17-id'));
        if (sig) showDetail(sig);
      });
    });
  }
  if (q) q.addEventListener('input', showList);
  showList();
  showDetail(current);
}

var api = {
  renderWave17: renderWave17,
  SIGNALS: SIGNALS,
  GENERIC: GENERIC,
  VERIFY: VERIFY,
  signalById: signalById,
  searchSignals: searchSignals,
  waveformPoints: waveformPoints,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoWave17 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
