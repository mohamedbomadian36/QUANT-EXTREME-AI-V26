'use strict';
/* MecanoData — offline generic DTC library (no network, no API, no scraping).
   Codes/titles below are well-known GENERIC SAE J1979 / ISO 15031 style
   definitions (mainly P0/P2, plus common generic U/C and a small restraint
   B set). They are GENERIC — NOT OEM: the same code can have extra
   manufacturer sub-faults, different enable criteria and different test
   procedures per make/model/year/engine. No model-specific specification
   is invented here. Verify in the official manual before condemning a part.
   Cylinder/module pattern codes (e.g. P0301–P0308) are expanded from the
   generic pattern and labelled as such in their title.
   Pure helpers are exported for Node tests; DOM runs only when called. */
(function () {

var GENERIC = 'GENERIC — NOT OEM';
var VERIFY = 'Verify in the official manual for the exact make, model, year and engine before work.';
var esc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
};

var CATEGORIES = [
  { id: 'all', label: 'All / الكل' },
  { id: 'engine', label: 'Engine & timing / المحرك والتوقيت' },
  { id: 'airfuel', label: 'Air & fuel / الهواء والوقود' },
  { id: 'ignition', label: 'Ignition & misfire / الشرارة والراطاج' },
  { id: 'exhaust', label: 'Exhaust, EGR, EVAP / العادم' },
  { id: 'transmission', label: 'Transmission / علبة السرعة' },
  { id: 'electrical', label: 'Electrical & modules / الكهرباء' },
  { id: 'network', label: 'Network CAN / التواصل بين الوحدات' },
  { id: 'chassis', label: 'Chassis ABS / الفرامل والشاسي' },
  { id: 'body', label: 'Body & airbag / الهيكل والإيرباغ' }
];
var SEVERITIES = {
  low: 'Low — fix soon, usually drivable / خفيف',
  medium: 'Medium — diagnose soon, may affect running/emissions / متوسط',
  high: 'High — safety or damage risk, limit driving / خطير',
  stop: 'STOP — do not keep driving, risk of engine/safety damage / وقّف'
};

/* Generic first-check templates. Orientation only, not a test procedure. */
var CK = {
  circuit: ['Check connector for corrosion, bent/loose pins and harness chafing',
    'Prove power, ground (and 5 V reference if fitted) by voltage-drop under load',
    'Compare the live value for plausibility before replacing the sensor'],
  low: ['Look for short-to-ground or open signal wire; inspect connector pins',
    'Prove 5 V reference and sensor ground — a dragged-down reference corrupts several sensors',
    'Compare live value key-on/engine-off and cold vs warm'],
  high: ['Look for short-to-voltage or open ground; inspect connector pins',
    'Prove sensor ground by voltage-drop under load',
    'Compare live value for plausibility (cold soak: ECT ≈ IAT ≈ ambient)'],
  range: ['Check live-data plausibility against related sensors (cold soak, key-on)',
    'Inspect connector, harness, mounting and air gap where relevant',
    'Look for a mechanical cause (leak, timing, blockage) before replacing the sensor'],
  heater: ['Check heater fuse, feed and ground under load',
    'Measure heater element: open circuit = failed; exact ohms only from the manual',
    'Inspect connector/wiring for heat damage and find why it failed'],
  lean: ['Check fuel trims STFT+LTFT together, idle vs raised RPM',
    'Smoke-test intake/vacuum leaks; check exhaust leak before the O2 sensor',
    'Check fuel pressure/volume and MAF plausibility under load'],
  rich: ['Check fuel trims STFT+LTFT together, idle vs raised RPM',
    'Check fuel pressure too high, leaking injector and purge valve stuck open',
    'Check MAF/O2 over-reading and coolant temperature stuck cold'],
  misfire: ['Swap coil/plug/injector with another cylinder — does the misfire move?',
    'Check plug condition, compression and injector delivery on that cylinder',
    'Flashing MIL = catalyst damage risk: limit driving until fixed'],
  coil: ['Swap the coil with another cylinder — does the code move with it?',
    'Prove coil power and ground; check plug gap/condition (worn plugs kill coils)',
    'Scope primary/secondary if available; inspect connector pins'],
  injector: ['Prove injector power feed and ECU-switched ground; check connector pins',
    'Compare injector resistance with the others (odd one out); exact value from manual',
    'Check for harness short/open before condemning the injector or ECU'],
  egr: ['Check EGR commanded vs actual/feedback on scanner where supported',
    'Inspect valve and passages/cooler for soot sticking or blockage',
    'Check vacuum/electrical control and connector before replacing the valve'],
  evap: ['Check fuel cap seal first, then hoses and canister for cracks/leaks',
    'Smoke-test the EVAP system; command purge/vent valves on scanner',
    'Do not overfill the tank; check purge valve is not stuck open'],
  cat: ['Fix misfire/lean/rich causes first — they kill catalysts',
    'Check for exhaust leaks and compare upstream vs downstream O2 behaviour',
    'Confirm with the catalyst monitor/freeze frame before replacing the cat'],
  network: ['Check battery voltage, main grounds and module power/grounds first',
    'Inspect CAN wiring/connectors for corrosion, water and chafing; check termination only per manual',
    'Scan ALL modules: which ones answer, which are missing? One dead module can drag the bus down'],
  lostcomm: ['Check that module\'s power, ground and connector before anything else',
    'Scan all modules and note exactly which are offline',
    'Check CAN wiring to that module; low system voltage causes phantom comms faults'],
  airbag: ['SPECIALIST ONLY: do not probe airbag wiring with a test light or multimeter',
    'Follow the manual: battery disconnect + waiting time before touching restraint parts',
    'Generic title is not enough — read the exact sub-fault with a capable scanner'],
  wheel: ['Compare all four wheel speeds live on a straight slow drive',
    'Inspect sensor, connector, tone ring/magnetic encoder and bearing play',
    'Check air gap and rust jacking; prove sensor power/ground if active type'],
  trans: ['Check fluid level/condition by the manual procedure (temperature matters)',
    'Read TCM codes and live data (input/output speed, gear commanded vs actual)',
    'Check connector for oil ingress and harness damage before internal work'],
  solenoid: ['Prove solenoid power feed and ground; check connector for oil ingress',
    'Compare solenoid resistance with the others; exact value only from the manual',
    'Check fluid level/condition and TCM live data before opening the box'],
  voltage: ['Measure battery resting, cranking and charging voltage at the posts',
    'Voltage-drop main positive and engine/body ground straps under load',
    'Low/unstable voltage creates phantom sensor and network faults — fix power first'],
  relay: ['Check fuse, relay feed/ground and control signal; swap relay only with identical type',
    'Voltage-drop the output side under load, not just continuity',
    'Inspect socket terminals for heat spread/corrosion'],
  module: ['Prove module powers and grounds by voltage-drop before condemning it',
    'Check for water ingress, connector corrosion and low system voltage',
    'Software/coding faults need the manual procedure and correct programming'],
  throttle: ['Compare pedal (APP) tracks and throttle (TPS) tracks through a slow sweep',
    'Inspect throttle body for carbon/sticking and connector pins',
    'Relearn/adaptation only by the manual procedure after repair'],
  fuelpress: ['Compare commanded vs actual rail pressure on scanner, idle and under load',
    'Check low-pressure supply, filter and tank level before high-pressure parts',
    'Never open a high-pressure fuel line to test it — manual procedure only'],
  temp: ['Cold soak: ECT, IAT and ambient should agree before first start',
    'Watch warm-up curve live; check thermostat behaviour and coolant level',
    'Prove sensor circuit (5 V/pull-up, ground, connector) before replacing'],
  speed: ['Compare vehicle speed live data with ABS wheel speeds/GPS',
    'Inspect sensor, tone ring, connector and harness routing',
    'Check tyre sizes match — wrong sizes corrupt speed/ABS plausibility'],
  generic: ['Read freeze frame and check whether the fault is present now or stored',
    'Prove power, ground and connector condition before replacing parts',
    'Compare related live data for plausibility; ' + VERIFY]
};

/* [code, EN title, Darija/Arabic gloss, category, severity, checksKey|array, keywords] */
var RAW = [
/* ---- cam timing / VVT ---- */
['P0010','A Camshaft Position Actuator Circuit (Bank 1)','صمام VVT كام بنك 1','engine','medium','circuit','vvt cam actuator solenoid'],
['P0011','A Camshaft Position — Timing Over-Advanced (Bank 1)','توقيت الكام متقدم بزاف بنك 1','engine','medium','range','vvt timing advanced cam'],
['P0012','A Camshaft Position — Timing Over-Retarded (Bank 1)','توقيت الكام متأخر بنك 1','engine','medium','range','vvt timing retarded cam'],
['P0013','B Camshaft Position Actuator Circuit (Bank 1)','صمام VVT كام B بنك 1','engine','medium','circuit','vvt cam actuator exhaust'],
['P0014','B Camshaft Position — Timing Over-Advanced (Bank 1)','توقيت كام B متقدم بنك 1','engine','medium','range','vvt timing advanced'],
['P0015','B Camshaft Position — Timing Over-Retarded (Bank 1)','توقيت كام B متأخر بنك 1','engine','medium','range','vvt timing retarded'],
['P0016','Crankshaft/Camshaft Position Correlation (Bank 1 Sensor A)','التزامن بين الكرانك والكام','engine','high',
  ['Check timing chain/belt stretch and marks before replacing sensors',
   'Scope crank + cam together and compare the repeating pattern',
   'Check VVT oil control, oil level/pressure and sensor air gaps'],'correlation timing chain crank cam'],
['P0017','Crankshaft/Camshaft Position Correlation (Bank 1 Sensor B)','تزامن كرانك/كام B بنك 1','engine','high','range','correlation timing cam'],
['P0018','Crankshaft/Camshaft Position Correlation (Bank 2 Sensor A)','تزامن كرانك/كام بنك 2','engine','high','range','correlation timing cam'],
['P0019','Crankshaft/Camshaft Position Correlation (Bank 2 Sensor B)','تزامن كرانك/كام B بنك 2','engine','high','range','correlation timing cam'],
['P0020','A Camshaft Position Actuator Circuit (Bank 2)','صمام VVT كام بنك 2','engine','medium','circuit','vvt cam actuator'],
['P0021','A Camshaft Position — Timing Over-Advanced (Bank 2)','توقيت الكام متقدم بنك 2','engine','medium','range','vvt timing advanced'],
['P0022','A Camshaft Position — Timing Over-Retarded (Bank 2)','توقيت الكام متأخر بنك 2','engine','medium','range','vvt timing retarded'],
['P0030','HO2S Heater Control Circuit (Bank 1 Sensor 1)','سخان حساس الأوكسجين قبل الكاطا','exhaust','medium','heater','o2 heater lambda sonde'],
['P0031','HO2S Heater Control Circuit Low (Bank 1 Sensor 1)','سخان الأوكسجين فولطاج ناقص','exhaust','medium','heater','o2 heater low'],
['P0032','HO2S Heater Control Circuit High (Bank 1 Sensor 1)','سخان الأوكسجين فولطاج زايد','exhaust','medium','heater','o2 heater high'],
['P0036','HO2S Heater Control Circuit (Bank 1 Sensor 2)','سخان حساس الأوكسجين بعد الكاطا','exhaust','low','heater','o2 heater post cat'],
['P0068','MAP/MAF — Throttle Position Correlation','عدم تطابق MAP/MAF مع البابيون','airfuel','medium','range','map maf throttle correlation'],
/* ---- fuel pressure / temperature sensors (P008x–P009x) ---- */
['P0087','Fuel Rail/System Pressure Too Low','ضغط الوقود ناقص فالرايل','airfuel','high','fuelpress','rail pressure low diesel gdi'],
['P0088','Fuel Rail/System Pressure Too High','ضغط الوقود زايد فالرايل','airfuel','high','fuelpress','rail pressure high'],
['P0089','Fuel Pressure Regulator Performance','منظم ضغط الوقود ما خدامش مزيان','airfuel','high','fuelpress','regulator pressure performance'],
['P0090','Fuel Pressure Regulator Control Circuit','دائرة منظم ضغط الوقود','airfuel','high','circuit','regulator control circuit'],
['P0091','Fuel Pressure Regulator Control Circuit Low','منظم الضغط فولطاج ناقص','airfuel','high','low','regulator low'],
['P0092','Fuel Pressure Regulator Control Circuit High','منظم الضغط فولطاج زايد','airfuel','high','high','regulator high'],
['P0096','Intake Air Temperature Sensor 2 Range/Performance','حساس حرارة الهواء 2','airfuel','medium','range','iat2 intake temp'],
['P0097','Intake Air Temperature Sensor 2 Circuit Low','حساس حرارة الهواء 2 ناقص','airfuel','medium','low','iat2 low'],
['P0098','Intake Air Temperature Sensor 2 Circuit High','حساس حرارة الهواء 2 زايد','airfuel','medium','high','iat2 high'],
/* ---- air / temperature / throttle sensors ---- */
['P0100','Mass Air Flow (MAF) Circuit','حساس كمية الهواء MAF','airfuel','medium','circuit','maf airflow debitmetre'],
['P0101','Mass Air Flow (MAF) Range/Performance','MAF كيقرا غلط','airfuel','medium','range','maf range performance'],
['P0102','Mass Air Flow (MAF) Circuit Low Input','MAF إشارة ناقصة','airfuel','medium','low','maf low'],
['P0103','Mass Air Flow (MAF) Circuit High Input','MAF إشارة زايدة','airfuel','medium','high','maf high'],
['P0105','Manifold Absolute Pressure (MAP) Circuit','حساس ضغط المانيفولد MAP','airfuel','medium','circuit','map manifold pressure'],
['P0106','Manifold Absolute Pressure (MAP) Range/Performance','MAP كيقرا غلط','airfuel','medium','range','map range'],
['P0107','Manifold Absolute Pressure (MAP) Circuit Low Input','MAP إشارة ناقصة','airfuel','medium','low','map low'],
['P0108','Manifold Absolute Pressure (MAP) Circuit High Input','MAP إشارة زايدة','airfuel','medium','high','map high'],
['P0110','Intake Air Temperature (IAT) Circuit','حساس حرارة الهواء الداخل','airfuel','medium','circuit','iat intake temp'],
['P0111','Intake Air Temperature (IAT) Range/Performance','IAT كيقرا غلط','airfuel','low','range','iat range'],
['P0112','Intake Air Temperature (IAT) Circuit Low Input','IAT إشارة ناقصة','airfuel','medium','low','iat low'],
['P0113','Intake Air Temperature (IAT) Circuit High Input','IAT إشارة زايدة','airfuel','medium','high','iat high'],
['P0115','Engine Coolant Temperature (ECT) Circuit','حساس حرارة ماء المحرك','engine','medium','circuit','ect coolant temp'],
['P0116','Engine Coolant Temperature (ECT) Range/Performance','ECT كيقرا غلط','engine','medium','temp','ect range thermostat'],
['P0117','Engine Coolant Temperature (ECT) Circuit Low Input','ECT إشارة ناقصة','engine','medium','low','ect low'],
['P0118','Engine Coolant Temperature (ECT) Circuit High Input','ECT إشارة زايدة','engine','medium','high','ect high'],
['P0120','Throttle Position Sensor A Circuit','حساس البابيون TPS','airfuel','high','throttle','tps throttle papillon'],
['P0121','Throttle Position Sensor A Range/Performance','TPS كيقرا غلط','airfuel','high','throttle','tps range'],
['P0122','Throttle Position Sensor A Circuit Low Input','TPS إشارة ناقصة','airfuel','high','low','tps low'],
['P0123','Throttle Position Sensor A Circuit High Input','TPS إشارة زايدة','airfuel','high','high','tps high'],
['P0125','Insufficient Coolant Temperature for Closed Loop','المحرك ما كيسخنش بما فيه الكفاية','engine','low','temp','closed loop coolant thermostat'],
['P0128','Coolant Thermostat — Temperature Below Regulating','الترموستات محلول / الحرارة ناقصة','engine','low','temp','thermostat coolant cold'],
/* ---- fuel trim ---- */
['P0170','Fuel Trim (Bank 1)','تريم الوقود بنك 1','airfuel','medium','range','trim bank1'],
['P0171','System Too Lean (Bank 1)','الخليط فقير بنك 1 — هواء زايد/وقود ناقص','airfuel','medium','lean','lean pauvre trim'],
['P0172','System Too Rich (Bank 1)','الخليط غني بنك 1 — وقود زايد','airfuel','medium','rich','rich riche trim'],
['P0173','Fuel Trim (Bank 2)','تريم الوقود بنك 2','airfuel','medium','range','trim bank2'],
['P0174','System Too Lean (Bank 2)','الخليط فقير بنك 2','airfuel','medium','lean','lean bank2'],
['P0175','System Too Rich (Bank 2)','الخليط غني بنك 2','airfuel','medium','rich','rich bank2'],
['P0180','Fuel Temperature Sensor A Circuit','حساس حرارة الوقود','airfuel','low','circuit','fuel temp sensor'],
['P0181','Fuel Temperature Sensor A Range/Performance','حساس حرارة الوقود كيقرا غلط','airfuel','low','range','fuel temp range'],
['P0182','Fuel Temperature Sensor A Circuit Low Input','حساس حرارة الوقود ناقص','airfuel','low','low','fuel temp low'],
['P0183','Fuel Temperature Sensor A Circuit High Input','حساس حرارة الوقود زايد','airfuel','low','high','fuel temp high'],
['P0190','Fuel Rail Pressure Sensor Circuit','حساس ضغط الرايل','airfuel','high','circuit','rail pressure sensor'],
['P0191','Fuel Rail Pressure Sensor Range/Performance','حساس ضغط الرايل كيقرا غلط','airfuel','high','range','rail pressure range'],
['P0192','Fuel Rail Pressure Sensor Circuit Low Input','حساس ضغط الرايل ناقص','airfuel','high','low','rail pressure low'],
['P0193','Fuel Rail Pressure Sensor Circuit High Input','حساس ضغط الرايل زايد','airfuel','high','high','rail pressure high'],
['P0196','Engine Oil Temperature Sensor Range/Performance','حساس حرارة الزيت كيقرا غلط','engine','low','range','oil temp sensor'],
['P0197','Engine Oil Temperature Sensor Circuit Low','حساس حرارة الزيت ناقص','engine','low','low','oil temp low'],
['P0198','Engine Oil Temperature Sensor Circuit High','حساس حرارة الزيت زايد','engine','low','high','oil temp high'],
/* ---- injectors / fuel pump / boost ---- */
['P0200','Injector Circuit/Open','دائرة الإنجكتورات مفتوحة','airfuel','high','injector','injector circuit open'],
['P0217','Engine Overtemperature Condition','المحرك سخن بزاف','engine','stop',
  ['STOP: switch off and let it cool; do not open a hot pressurised cap',
   'Check coolant level, leaks, fan operation and thermostat',
   'Check for combustion gas in coolant / head-gasket signs before driving again'],'overheat overheating temperature'],
['P0219','Engine Overspeed Condition','المحرك دار دورات زايدة على الحد','engine','high','generic','overspeed rpm'],
['P0220','Throttle Position Sensor B Circuit','حساس البابيون B','airfuel','high','throttle','tps b throttle'],
['P0222','Throttle Position Sensor B Circuit Low Input','TPS B إشارة ناقصة','airfuel','high','low','tps b low'],
['P0223','Throttle Position Sensor B Circuit High Input','TPS B إشارة زايدة','airfuel','high','high','tps b high'],
['P0230','Fuel Pump Primary Circuit','دائرة مضخة الوقود','airfuel','high','relay','fuel pump pompe circuit'],
['P0231','Fuel Pump Secondary Circuit Low','مضخة الوقود فولطاج ناقص','airfuel','high','low','fuel pump low'],
['P0232','Fuel Pump Secondary Circuit High','مضخة الوقود فولطاج زايد','airfuel','high','high','fuel pump high'],
['P0234','Engine Overboost Condition','ضغط التيربو زايد بزاف','engine','high',
  ['Check wastegate/VNT actuator movement and control hoses/solenoid',
   'Compare MAP/boost commanded vs actual live',
   'Check for stuck vanes or split control pipes before replacing the turbo'],'overboost turbo boost'],
['P0236','Turbocharger Boost Sensor A Range/Performance','حساس ضغط التيربو كيقرا غلط','engine','medium','range','boost sensor range turbo'],
['P0237','Turbocharger Boost Sensor A Circuit Low','حساس ضغط التيربو ناقص','engine','medium','low','boost sensor low'],
['P0238','Turbocharger Boost Sensor A Circuit High','حساس ضغط التيربو زايد','engine','medium','high','boost sensor high'],
['P0243','Turbocharger Wastegate Solenoid A','صمام ويستغيت التيربو','engine','medium','circuit','wastegate solenoid turbo'],
['P0245','Turbocharger Wastegate Solenoid A Low','ويستغيت فولطاج ناقص','engine','medium','low','wastegate low'],
['P0246','Turbocharger Wastegate Solenoid A High','ويستغيت فولطاج زايد','engine','medium','high','wastegate high'],
/* ---- misfire / crank / cam / knock ---- */
['P0300','Random/Multiple Cylinder Misfire Detected','راطاج فبزاف ديال السيلندرات','ignition','high','misfire','misfire random rate'],
['P0316','Misfire Detected on Startup (First 1000 Revolutions)','راطاج عند التشغيل','ignition','medium','misfire','misfire startup'],
['P0320','Ignition/Distributor Engine Speed Input Circuit','إشارة دورات المحرك للإشعال','ignition','high','circuit','ignition speed input crank'],
['P0325','Knock Sensor 1 Circuit (Bank 1)','حساس الطقطقة بنك 1','engine','medium','circuit','knock detonation capteur cliquetis'],
['P0326','Knock Sensor 1 Range/Performance (Bank 1)','حساس الطقطقة كيقرا غلط','engine','medium','range','knock range'],
['P0327','Knock Sensor 1 Circuit Low Input (Bank 1)','حساس الطقطقة ناقص','engine','medium','low','knock low'],
['P0328','Knock Sensor 1 Circuit High Input (Bank 1)','حساس الطقطقة زايد','engine','medium','high','knock high'],
['P0330','Knock Sensor 2 Circuit (Bank 2)','حساس الطقطقة بنك 2','engine','medium','circuit','knock bank2'],
['P0332','Knock Sensor 2 Circuit Low Input (Bank 2)','حساس الطقطقة 2 ناقص','engine','medium','low','knock low bank2'],
['P0333','Knock Sensor 2 Circuit High Input (Bank 2)','حساس الطقطقة 2 زايد','engine','medium','high','knock high bank2'],
['P0335','Crankshaft Position Sensor A Circuit','حساس الكرانك','engine','high','circuit','crank ckp vilebrequin'],
['P0336','Crankshaft Position Sensor A Range/Performance','حساس الكرانك كيقرا غلط','engine','high','range','crank range'],
['P0337','Crankshaft Position Sensor A Circuit Low Input','حساس الكرانك ناقص','engine','high','low','crank low'],
['P0338','Crankshaft Position Sensor A Circuit High Input','حساس الكرانك زايد','engine','high','high','crank high'],
['P0339','Crankshaft Position Sensor A Circuit Intermittent','حساس الكرانك كيقطع','engine','high','circuit','crank intermittent'],
['P0340','Camshaft Position Sensor A Circuit (Bank 1)','حساس الكام بنك 1','engine','high','circuit','cam cmp arbre cames'],
['P0341','Camshaft Position Sensor A Range/Performance (Bank 1)','حساس الكام كيقرا غلط','engine','high','range','cam range'],
['P0342','Camshaft Position Sensor A Circuit Low Input (Bank 1)','حساس الكام ناقص','engine','high','low','cam low'],
['P0343','Camshaft Position Sensor A Circuit High Input (Bank 1)','حساس الكام زايد','engine','high','high','cam high'],
['P0344','Camshaft Position Sensor A Circuit Intermittent (Bank 1)','حساس الكام كيقطع','engine','high','circuit','cam intermittent'],
['P0345','Camshaft Position Sensor A Circuit (Bank 2)','حساس الكام بنك 2','engine','high','circuit','cam bank2'],
['P0346','Camshaft Position Sensor A Range/Performance (Bank 2)','حساس الكام 2 كيقرا غلط','engine','high','range','cam range bank2'],
['P0350','Ignition Coil Primary/Secondary Circuit','دائرة بوبينة الإشعال','ignition','high','coil','coil bobine ignition'],
['P0365','Camshaft Position Sensor B Circuit (Bank 1)','حساس الكام B بنك 1','engine','high','circuit','cam b exhaust'],
['P0366','Camshaft Position Sensor B Range/Performance (Bank 1)','حساس الكام B كيقرا غلط','engine','high','range','cam b range'],
['P0370','Timing Reference High Resolution Signal A','إشارة توقيت عالية الدقة','engine','high','circuit','timing reference signal'],
['P0385','Crankshaft Position Sensor B Circuit','حساس الكرانك B','engine','high','circuit','crank b'],
['P0386','Crankshaft Position Sensor B Range/Performance','حساس الكرانك B كيقرا غلط','engine','high','range','crank b range'],
/* ---- EGR / secondary air / catalyst / EVAP ---- */
['P0400','Exhaust Gas Recirculation (EGR) Flow','تدفق EGR','exhaust','medium','egr','egr flow vanne'],
['P0401','EGR Flow Insufficient Detected','EGR مسدود / التدفق ناقص','exhaust','medium','egr','egr insufficient blocked'],
['P0402','EGR Flow Excessive Detected','تدفق EGR زايد','exhaust','medium','egr','egr excessive'],
['P0403','EGR Control Circuit','دائرة تحكم EGR','exhaust','medium','circuit','egr control circuit'],
['P0404','EGR Circuit Range/Performance','EGR كيخدم غلط','exhaust','medium','egr','egr range performance'],
['P0405','EGR Sensor A Circuit Low','حساس EGR ناقص','exhaust','medium','low','egr sensor low'],
['P0406','EGR Sensor A Circuit High','حساس EGR زايد','exhaust','medium','high','egr sensor high'],
['P0410','Secondary Air Injection System','نظام الهواء الثانوي','exhaust','low','circuit','secondary air injection'],
['P0411','Secondary Air Injection Incorrect Flow','تدفق الهواء الثانوي غلط','exhaust','low','range','secondary air flow'],
['P0420','Catalyst System Efficiency Below Threshold (Bank 1)','الكاطاليزور ضعيف بنك 1','exhaust','medium','cat','catalyst catalyseur efficiency'],
['P0421','Warm Up Catalyst Efficiency Below Threshold (Bank 1)','كاطا التسخين ضعيف بنك 1','exhaust','medium','cat','warm up catalyst'],
['P0430','Catalyst System Efficiency Below Threshold (Bank 2)','الكاطاليزور ضعيف بنك 2','exhaust','medium','cat','catalyst bank2'],
['P0431','Warm Up Catalyst Efficiency Below Threshold (Bank 2)','كاطا التسخين ضعيف بنك 2','exhaust','medium','cat','warm up catalyst bank2'],
['P0440','Evaporative Emission (EVAP) System','نظام بخار البنزين EVAP','exhaust','low','evap','evap canister'],
['P0441','EVAP Incorrect Purge Flow','تدفق تطهير EVAP غلط','exhaust','low','evap','evap purge flow'],
['P0442','EVAP Small Leak Detected','تسرب صغير ف EVAP','exhaust','low','evap','evap small leak fuite'],
['P0443','EVAP Purge Control Valve Circuit','صمام تطهير EVAP','exhaust','low','circuit','evap purge valve'],
['P0444','EVAP Purge Control Valve Circuit Open','صمام EVAP مفتوح الدائرة','exhaust','low','circuit','evap purge open'],
['P0445','EVAP Purge Control Valve Circuit Shorted','صمام EVAP فيه قصر','exhaust','low','circuit','evap purge short'],
['P0446','EVAP Vent Control Circuit','صمام تهوية EVAP','exhaust','low','circuit','evap vent'],
['P0450','EVAP Pressure Sensor','حساس ضغط EVAP','exhaust','low','circuit','evap pressure sensor'],
['P0451','EVAP Pressure Sensor Range/Performance','حساس ضغط EVAP كيقرا غلط','exhaust','low','range','evap pressure range'],
['P0452','EVAP Pressure Sensor Circuit Low Input','حساس ضغط EVAP ناقص','exhaust','low','low','evap pressure low'],
['P0453','EVAP Pressure Sensor Circuit High Input','حساس ضغط EVAP زايد','exhaust','low','high','evap pressure high'],
['P0455','EVAP Gross Leak / No Flow Detected','تسرب كبير ف EVAP','exhaust','low','evap','evap gross leak large'],
['P0456','EVAP Very Small Leak Detected','تسرب صغير بزاف ف EVAP','exhaust','low','evap','evap very small leak'],
['P0457','EVAP Leak Detected (Fuel Cap Loose/Off)','غطاء البنزين محلول','exhaust','low','evap','evap fuel cap loose'],
['P0460','Fuel Level Sensor A Circuit','حساس مستوى الوقود','airfuel','low','circuit','fuel level jauge'],
['P0461','Fuel Level Sensor A Range/Performance','حساس مستوى الوقود كيقرا غلط','airfuel','low','range','fuel level range'],
['P0462','Fuel Level Sensor A Circuit Low Input','حساس مستوى الوقود ناقص','airfuel','low','low','fuel level low'],
['P0463','Fuel Level Sensor A Circuit High Input','حساس مستوى الوقود زايد','airfuel','low','high','fuel level high'],
['P0470','Exhaust Pressure Sensor','حساس ضغط العادم','exhaust','medium','circuit','exhaust pressure sensor dpf'],
['P0471','Exhaust Pressure Sensor Range/Performance','حساس ضغط العادم كيقرا غلط','exhaust','medium','range','exhaust pressure range'],
['P0472','Exhaust Pressure Sensor Circuit Low','حساس ضغط العادم ناقص','exhaust','medium','low','exhaust pressure low'],
['P0473','Exhaust Pressure Sensor Circuit High','حساس ضغط العادم زايد','exhaust','medium','high','exhaust pressure high'],
['P0480','Cooling Fan 1 Control Circuit','مروحة التبريد 1','electrical','high','relay','fan ventilateur cooling'],
['P0481','Cooling Fan 2 Control Circuit','مروحة التبريد 2','electrical','high','relay','fan2 cooling'],
['P0482','Cooling Fan 3 Control Circuit','مروحة التبريد 3','electrical','medium','relay','fan3 cooling'],
/* ---- speed / idle / oil / voltage ---- */
['P0500','Vehicle Speed Sensor A','حساس سرعة السيارة','engine','medium','speed','speed vitesse vss'],
['P0501','Vehicle Speed Sensor A Range/Performance','حساس السرعة كيقرا غلط','engine','medium','speed','speed range'],
['P0502','Vehicle Speed Sensor A Circuit Low Input','حساس السرعة ناقص','engine','medium','low','speed low'],
['P0503','Vehicle Speed Sensor A Intermittent/Erratic/High','حساس السرعة كيقطع','engine','medium','speed','speed intermittent'],
['P0505','Idle Air Control System','نظام الرالونتي','engine','medium','throttle','idle ralenti iac'],
['P0506','Idle Air Control — RPM Lower Than Expected','الرالونتي ناقص','engine','medium','throttle','idle low rpm'],
['P0507','Idle Air Control — RPM Higher Than Expected','الرالونتي زايد','engine','medium','throttle','idle high rpm vacuum leak'],
['P0510','Closed Throttle Position Switch','مفتاح البابيون مسدود','airfuel','medium','circuit','closed throttle switch'],
['P0520','Engine Oil Pressure Sensor/Switch Circuit','حساس ضغط الزيت','engine','stop',
  ['STOP: check oil level now; do not drive with a red oil-pressure warning',
   'Prove real oil pressure with a mechanical gauge per manual',
   'Check sensor, connector and wiring only after pressure is proven safe'],'oil pressure huile'],
['P0521','Engine Oil Pressure Sensor Range/Performance','حساس ضغط الزيت كيقرا غلط','engine','high','range','oil pressure range'],
['P0522','Engine Oil Pressure Sensor Circuit Low Voltage','حساس ضغط الزيت ناقص','engine','high','low','oil pressure low voltage'],
['P0523','Engine Oil Pressure Sensor Circuit High Voltage','حساس ضغط الزيت زايد','engine','high','high','oil pressure high voltage'],
['P0530','A/C Refrigerant Pressure Sensor Circuit','حساس ضغط الكليم','electrical','low','circuit','ac refrigerant pressure clim'],
['P0532','A/C Refrigerant Pressure Sensor Circuit Low Input','حساس ضغط الكليم ناقص','electrical','low','low','ac pressure low'],
['P0533','A/C Refrigerant Pressure Sensor Circuit High Input','حساس ضغط الكليم زايد','electrical','low','high','ac pressure high'],
['P0560','System Voltage Malfunction','فولطاج النظام فيه مشكل','electrical','high','voltage','system voltage battery'],
['P0561','System Voltage Unstable','الفولطاج ما ثابت','electrical','high','voltage','voltage unstable'],
['P0562','System Voltage Low','الفولطاج ناقص','electrical','high','voltage','voltage low charging alternator'],
['P0563','System Voltage High','الفولطاج زايد','electrical','high','voltage','voltage high overcharge'],
['P0571','Cruise Control Brake Switch A Circuit','مفتاح الفرامل للكروز','electrical','medium','circuit','cruise brake switch'],
/* ---- modules / charging / relays ---- */
['P0600','Serial Communication Link Malfunction','رابط التواصل التسلسلي','network','high','network','serial communication link'],
['P0601','Internal Control Module Memory Check Sum Error','خطأ ذاكرة وحدة التحكم','electrical','high','module','ecm memory checksum'],
['P0602','Control Module Programming Error','خطأ برمجة وحدة التحكم','electrical','high','module','programming error ecm'],
['P0603','Internal Control Module Keep Alive Memory (KAM) Error','ذاكرة KAM','electrical','medium','module','kam memory'],
['P0604','Internal Control Module Random Access Memory (RAM) Error','ذاكرة RAM ديال ECU','electrical','high','module','ram error ecm'],
['P0605','Internal Control Module Read Only Memory (ROM) Error','ذاكرة ROM ديال ECU','electrical','high','module','rom error ecm'],
['P0606','ECM/PCM Processor Fault','معالج ECU فيه عطل','electrical','high','module','ecm processor fault'],
['P0607','Control Module Performance','أداء وحدة التحكم','electrical','high','module','control module performance'],
['P0610','Control Module Vehicle Options Error','إعدادات وحدة التحكم غلط','electrical','medium','module','vehicle options coding'],
['P0620','Generator Control Circuit','دائرة تحكم الدينامو','electrical','high','circuit','generator alternator control'],
['P0621','Generator Lamp “L” Control Circuit','لمبة الشحن L','electrical','medium','circuit','generator lamp charge'],
['P0622','Generator Field “F” Control Circuit','دائرة إثارة الدينامو F','electrical','high','circuit','generator field alternator'],
['P0627','Fuel Pump Control Circuit/Open','تحكم مضخة الوقود مفتوح','airfuel','high','relay','fuel pump control open'],
['P0628','Fuel Pump Control Circuit Low','تحكم مضخة الوقود ناقص','airfuel','high','low','fuel pump control low'],
['P0629','Fuel Pump Control Circuit High','تحكم مضخة الوقود زايد','airfuel','high','high','fuel pump control high'],
['P0630','VIN Not Programmed or Incompatible','رقم VIN ما مبرمج','electrical','medium','module','vin not programmed'],
['P0645','A/C Clutch Relay Control Circuit','ريلي كلاتش الكليم','electrical','low','relay','ac clutch relay'],
['P0646','A/C Clutch Relay Control Circuit Low','ريلي الكليم ناقص','electrical','low','low','ac clutch low'],
['P0647','A/C Clutch Relay Control Circuit High','ريلي الكليم زايد','electrical','low','high','ac clutch high'],
['P0650','Malfunction Indicator Lamp (MIL) Control Circuit','لمبة التشيك MIL','electrical','medium','circuit','mil check engine lamp'],
['P0660','Intake Manifold Tuning Valve Control Circuit (Bank 1)','صمام المانيفولد المتغير','airfuel','low','circuit','intake manifold tuning valve'],
['P0670','Glow Plug Control Module Control Circuit','وحدة تحكم شمعات التسخين','engine','medium','circuit','glow plug module prechauffage'],
['P0685','ECM/PCM Power Relay Control Circuit/Open','ريلي تغذية ECU مفتوح','electrical','high','relay','ecm power relay'],
['P0686','ECM/PCM Power Relay Control Circuit Low','ريلي تغذية ECU ناقص','electrical','high','low','ecm relay low'],
['P0687','ECM/PCM Power Relay Control Circuit High','ريلي تغذية ECU زايد','electrical','high','high','ecm relay high'],
/* ---- transmission ---- */
['P0700','Transmission Control System (MIL Request)','علبة السرعة طلبات التشيك','transmission','high','trans','tcm transmission mil'],
['P0701','Transmission Control System Range/Performance','نظام علبة السرعة كيخدم غلط','transmission','high','trans','transmission range'],
['P0702','Transmission Control System Electrical','كهرباء علبة السرعة','transmission','high','trans','transmission electrical'],
['P0705','Transmission Range Sensor Circuit (PRNDL Input)','حساس وضعية علبة السرعة PRNDL','transmission','high','circuit','range sensor prndl'],
['P0706','Transmission Range Sensor Range/Performance','حساس PRNDL كيقرا غلط','transmission','high','range','range sensor performance'],
['P0707','Transmission Range Sensor Circuit Low Input','حساس PRNDL ناقص','transmission','high','low','range sensor low'],
['P0708','Transmission Range Sensor Circuit High Input','حساس PRNDL زايد','transmission','high','high','range sensor high'],
['P0710','Transmission Fluid Temperature Sensor A Circuit','حساس حرارة زيت علبة السرعة','transmission','medium','circuit','trans fluid temp'],
['P0711','Transmission Fluid Temperature Sensor A Range/Performance','حساس حرارة العلبة كيقرا غلط','transmission','medium','range','trans temp range'],
['P0712','Transmission Fluid Temperature Sensor A Circuit Low Input','حساس حرارة العلبة ناقص','transmission','medium','low','trans temp low'],
['P0713','Transmission Fluid Temperature Sensor A Circuit High Input','حساس حرارة العلبة زايد','transmission','medium','high','trans temp high'],
['P0715','Input/Turbine Speed Sensor A Circuit','حساس سرعة دخول العلبة','transmission','high','circuit','input turbine speed'],
['P0716','Input/Turbine Speed Sensor A Range/Performance','حساس سرعة الدخول كيقرا غلط','transmission','high','range','input speed range'],
['P0720','Output Speed Sensor Circuit','حساس سرعة خروج العلبة','transmission','high','circuit','output speed sensor'],
['P0721','Output Speed Sensor Range/Performance','حساس سرعة الخروج كيقرا غلط','transmission','high','range','output speed range'],
['P0725','Engine Speed Input Circuit (Transmission)','إشارة دورات المحرك للعلبة','transmission','high','circuit','engine speed input trans'],
['P0730','Incorrect Gear Ratio','نسبة السرعة غلط','transmission','high','trans','gear ratio incorrect'],
['P0731','Gear 1 Incorrect Ratio','نسبة السرعة 1 غلط','transmission','high','trans','gear 1 ratio'],
['P0732','Gear 2 Incorrect Ratio','نسبة السرعة 2 غلط','transmission','high','trans','gear 2 ratio'],
['P0733','Gear 3 Incorrect Ratio','نسبة السرعة 3 غلط','transmission','high','trans','gear 3 ratio'],
['P0734','Gear 4 Incorrect Ratio','نسبة السرعة 4 غلط','transmission','high','trans','gear 4 ratio'],
['P0735','Gear 5 Incorrect Ratio','نسبة السرعة 5 غلط','transmission','high','trans','gear 5 ratio'],
['P0736','Reverse Incorrect Ratio','نسبة المارش أريير غلط','transmission','high','trans','reverse ratio'],
['P0740','Torque Converter Clutch Circuit/Open','كلاتش محول العزم','transmission','medium','solenoid','torque converter clutch tcc'],
['P0741','Torque Converter Clutch Performance/Stuck Off','كلاتش محول العزم ما كيلصق','transmission','medium','trans','tcc stuck off'],
['P0742','Torque Converter Clutch Stuck On','كلاتش محول العزم لاصق','transmission','high','trans','tcc stuck on'],
['P0743','Torque Converter Clutch Circuit Electrical','كهرباء كلاتش محول العزم','transmission','medium','solenoid','tcc electrical'],
['P0745','Pressure Control Solenoid A','صمام ضغط العلبة A','transmission','high','solenoid','pressure control solenoid'],
['P0748','Pressure Control Solenoid A Electrical','كهرباء صمام الضغط A','transmission','high','solenoid','pressure solenoid electrical'],
['P0750','Shift Solenoid A','صمام تبديل السرعة A','transmission','high','solenoid','shift solenoid a'],
['P0753','Shift Solenoid A Electrical','كهرباء صمام التبديل A','transmission','high','solenoid','shift solenoid a electrical'],
['P0755','Shift Solenoid B','صمام تبديل السرعة B','transmission','high','solenoid','shift solenoid b'],
['P0758','Shift Solenoid B Electrical','كهرباء صمام التبديل B','transmission','high','solenoid','shift solenoid b electrical'],
['P0760','Shift Solenoid C','صمام تبديل السرعة C','transmission','high','solenoid','shift solenoid c'],
['P0763','Shift Solenoid C Electrical','كهرباء صمام التبديل C','transmission','high','solenoid','shift solenoid c electrical'],
['P0770','Shift Solenoid E','صمام تبديل السرعة E','transmission','high','solenoid','shift solenoid e'],
['P0780','Shift Error','خطأ فتبديل السرعة','transmission','high','trans','shift error'],
/* ---- P2 generic: throttle, O2 stuck, baro, EVAP pump, EGR ---- */
['P2100','Throttle Actuator Control Motor Circuit','محرك البابيون الإلكتروني','airfuel','high','throttle','throttle actuator motor'],
['P2101','Throttle Actuator Control Motor Range/Performance','محرك البابيون كيخدم غلط','airfuel','high','throttle','throttle actuator range'],
['P2102','Throttle Actuator Control Motor Circuit Low','محرك البابيون ناقص','airfuel','high','low','throttle motor low'],
['P2103','Throttle Actuator Control Motor Circuit High','محرك البابيون زايد','airfuel','high','high','throttle motor high'],
['P2104','Throttle Actuator Control System — Forced Idle','البابيون فرض الرالونتي','airfuel','high','throttle','forced idle limp'],
['P2105','Throttle Actuator Control System — Forced Engine Shutdown','البابيون فرض إيقاف المحرك','airfuel','high','throttle','forced shutdown'],
['P2106','Throttle Actuator Control System — Forced Limited Power','قوة محدودة مفروضة','airfuel','high','throttle','forced limited power limp'],
['P2111','Throttle Actuator Control System — Stuck Open','البابيون عالق محلول','airfuel','high','throttle','throttle stuck open'],
['P2112','Throttle Actuator Control System — Stuck Closed','البابيون عالق مسدود','airfuel','high','throttle','throttle stuck closed'],
['P2120','Throttle/Pedal Position Sensor D Circuit','حساس الدواسة D','airfuel','high','throttle','pedal sensor d app'],
['P2122','Throttle/Pedal Position Sensor D Circuit Low Input','حساس الدواسة D ناقص','airfuel','high','low','pedal d low'],
['P2123','Throttle/Pedal Position Sensor D Circuit High Input','حساس الدواسة D زايد','airfuel','high','high','pedal d high'],
['P2125','Throttle/Pedal Position Sensor E Circuit','حساس الدواسة E','airfuel','high','throttle','pedal sensor e app'],
['P2127','Throttle/Pedal Position Sensor E Circuit Low Input','حساس الدواسة E ناقص','airfuel','high','low','pedal e low'],
['P2128','Throttle/Pedal Position Sensor E Circuit High Input','حساس الدواسة E زايد','airfuel','high','high','pedal e high'],
['P2135','Throttle/Pedal Position Sensor A/B Voltage Correlation','عدم تطابق حساسات البابيون A/B','airfuel','high','throttle','tps correlation a b'],
['P2176','Throttle Actuator Control System — Idle Position Not Learned','موضع الرالونتي ما تعلم','airfuel','medium','throttle','idle not learned adaptation'],
['P2195','O2 Sensor Signal Stuck Lean (Bank 1 Sensor 1)','حساس الأوكسجين عالق فقير','exhaust','medium','lean','o2 stuck lean'],
['P2196','O2 Sensor Signal Stuck Rich (Bank 1 Sensor 1)','حساس الأوكسجين عالق غني','exhaust','medium','rich','o2 stuck rich'],
['P2197','O2 Sensor Signal Stuck Lean (Bank 2 Sensor 1)','أوكسجين بنك 2 عالق فقير','exhaust','medium','lean','o2 stuck lean bank2'],
['P2198','O2 Sensor Signal Stuck Rich (Bank 2 Sensor 1)','أوكسجين بنك 2 عالق غني','exhaust','medium','rich','o2 stuck rich bank2'],
['P2227','Barometric Pressure Sensor Range/Performance','حساس الضغط الجوي كيقرا غلط','airfuel','medium','range','barometric pressure range'],
['P2228','Barometric Pressure Sensor Circuit Low','حساس الضغط الجوي ناقص','airfuel','medium','low','baro low'],
['P2229','Barometric Pressure Sensor Circuit High','حساس الضغط الجوي زايد','airfuel','medium','high','baro high'],
['P2270','O2 Sensor Signal Stuck Lean (Bank 1 Sensor 2)','أوكسجين بعد الكاطا عالق فقير','exhaust','low','lean','o2 stuck lean post cat'],
['P2271','O2 Sensor Signal Stuck Rich (Bank 1 Sensor 2)','أوكسجين بعد الكاطا عالق غني','exhaust','low','rich','o2 stuck rich post cat'],
['P2299','Brake Pedal Position / Accelerator Pedal Position Incompatible','الفرامل والدواسة ما متطابقين','electrical','high','circuit','brake pedal accelerator incompatible'],
['P2400','EVAP Leak Detection Pump Control Circuit/Open','مضخة كشف تسرب EVAP','exhaust','low','circuit','evap leak detection pump'],
['P2401','EVAP Leak Detection Pump Control Circuit Low','مضخة EVAP ناقصة','exhaust','low','low','evap pump low'],
['P2402','EVAP Leak Detection Pump Control Circuit High','مضخة EVAP زايدة','exhaust','low','high','evap pump high'],
['P2413','Exhaust Gas Recirculation System Performance','أداء نظام EGR','exhaust','medium','egr','egr system performance'],
['P2422','EVAP Vent Valve Stuck Closed','صمام تهوية EVAP عالق مسدود','exhaust','low','evap','evap vent stuck closed'],
/* ---- B: small generic restraint set only (most B codes are OEM) ---- */
['B0001','Driver Frontal Stage 1 Deployment Control','إيرباغ السائق مرحلة 1','body','high','airbag','airbag driver deployment'],
['B0002','Driver Frontal Stage 2 Deployment Control','إيرباغ السائق مرحلة 2','body','high','airbag','airbag driver stage2'],
['B0010','Passenger Frontal Stage 1 Deployment Control','إيرباغ الراكب مرحلة 1','body','high','airbag','airbag passenger deployment'],
['B0028','Right Front Side Deployment Control','إيرباغ جانبي أمامي يمين','body','high','airbag','airbag side deployment'],
['B0051','Deployment Commanded','تم أمر نشر الإيرباغ','body','high','airbag','deployment commanded crash'],
['B0081','Passenger Presence System','نظام حضور الراكب','body','high','airbag','passenger presence seat'],
['B0090','Left Frontal Restraints Sensor','حساس صدمة أمامي يسار','body','high','airbag','restraints sensor frontal'],
['B0091','Left Side Restraints Sensor','حساس صدمة جانبي يسار','body','high','airbag','restraints sensor side'],
['B0092','Right Side Restraints Sensor','حساس صدمة جانبي يمين','body','high','airbag','restraints sensor side right'],
['B0100','Electronic Front End Sensor 1','حساس صدمة إلكتروني أمامي 1','body','high','airbag','front end sensor crash'],
['B0101','Electronic Front End Sensor 2','حساس صدمة إلكتروني أمامي 2','body','high','airbag','front end sensor 2'],
/* ---- C: chassis / ABS / steering ---- */
['C0035','Left Front Wheel Speed Sensor Circuit','حساس سرعة العجلة أمامي يسار','chassis','high','wheel','abs wheel speed left front'],
['C0040','Right Front Wheel Speed Sensor Circuit','حساس سرعة العجلة أمامي يمين','chassis','high','wheel','abs wheel speed right front'],
['C0045','Left Rear Wheel Speed Sensor Circuit','حساس سرعة العجلة خلفي يسار','chassis','high','wheel','abs wheel speed left rear'],
['C0050','Right Rear Wheel Speed Sensor Circuit','حساس سرعة العجلة خلفي يمين','chassis','high','wheel','abs wheel speed right rear'],
['C0110','ABS Pump Motor Circuit','محرك مضخة ABS','chassis','high','circuit','abs pump motor'],
['C0121','ABS Valve Relay Circuit','ريلي صمامات ABS','chassis','high','relay','abs valve relay'],
['C0131','ABS/TCS System Pressure Circuit','حساس ضغط نظام ABS','chassis','high','circuit','abs pressure circuit'],
['C0161','ABS/TCS Brake Switch Circuit','مفتاح الفرامل ABS','chassis','high','circuit','abs brake switch'],
['C0245','Wheel Speed Sensor Frequency Error','خطأ تردد حساس سرعة العجلة','chassis','high','wheel','wheel speed frequency error'],
['C0265','ABS Relay Circuit','ريلي ABS','chassis','high','relay','abs relay'],
['C0300','Rear Propshaft Speed Sensor','حساس سرعة عمود الدفع الخلفي','chassis','medium','circuit','propshaft speed rear'],
['C0305','Front Propshaft Speed Sensor','حساس سرعة عمود الدفع الأمامي','chassis','medium','circuit','propshaft speed front'],
['C0321','Transfer Case Lock Circuit','قفل علبة التحويل 4x4','chassis','medium','circuit','transfer case lock'],
['C0327','Transfer Case Encoder Circuit','مشفر علبة التحويل','chassis','medium','circuit','transfer case encoder'],
['C0359','Four Wheel Drive Low Range (4LO) Discrete Output Circuit','وضعية 4LO','chassis','medium','circuit','4lo four wheel drive'],
['C0455','Steering Angle Sensor Circuit','حساس زاوية المقود','chassis','high','circuit','steering angle sensor'],
['C0460','Steering Position Sensor','حساس موضع المقود','chassis','high','circuit','steering position sensor'],
['C0550','Electronic Control Unit (ECU) Malfunction (Chassis)','وحدة تحكم الشاسي','chassis','high','module','ecu malfunction chassis'],
['C0561','System Disabled Information Stored (Chassis)','النظام معطل — معلومة مخزنة','chassis','medium','generic','system disabled stored'],
['C0569','System Configuration Error (Chassis)','خطأ إعدادات النظام','chassis','medium','module','configuration error'],
['C0575','Left Front Actuator Circuit (Suspension)','مشغل تعليق أمامي يسار','chassis','medium','circuit','suspension actuator left front'],
['C0580','Right Front Actuator Circuit (Suspension)','مشغل تعليق أمامي يمين','chassis','medium','circuit','suspension actuator right front'],
['C0585','Left Rear Actuator Circuit (Suspension)','مشغل تعليق خلفي يسار','chassis','medium','circuit','suspension actuator left rear'],
['C0590','Right Rear Actuator Circuit (Suspension)','مشغل تعليق خلفي يمين','chassis','medium','circuit','suspension actuator right rear'],
['C0710','Steering Position Signal','إشارة موضع المقود','chassis','high','circuit','steering position signal'],
['C0800','Device Power #1 Circuit','تغذية الجهاز 1','chassis','high','voltage','device power circuit'],
/* ---- U: network ---- */
['U0001','High Speed CAN Communication Bus','ناقل CAN السريع','network','high','network','can bus high speed'],
['U0002','High Speed CAN Communication Bus Performance','أداء ناقل CAN','network','high','network','can bus performance'],
['U0003','High Speed CAN Communication Bus (+) Open','سلك CAN+ مفتوح','network','high','network','can open'],
['U0004','High Speed CAN Communication Bus (+) Low','CAN+ فولطاج ناقص','network','high','network','can low'],
['U0005','High Speed CAN Communication Bus (+) High','CAN+ فولطاج زايد','network','high','network','can high'],
['U0006','High Speed CAN Communication Bus (−) Open','سلك CAN− مفتوح','network','high','network','can open minus'],
['U0009','High Speed CAN Communication Bus (+) Shorted to Bus (−)','قصر بين CAN+ و CAN−','network','high','network','can shorted'],
['U0073','Control Module Communication Bus A Off','ناقل التواصل A طافي','network','high','network','bus off a'],
['U0074','Control Module Communication Bus B Off','ناقل التواصل B طافي','network','high','network','bus off b'],
['U0100','Lost Communication With ECM/PCM “A”','انقطع التواصل مع ECU المحرك','network','high','lostcomm','lost communication ecm pcm'],
['U0101','Lost Communication With TCM','انقطع التواصل مع وحدة العلبة','network','high','lostcomm','lost communication tcm'],
['U0103','Lost Communication With Gear Shift Module','انقطع التواصل مع وحدة تبديل السرعة','network','high','lostcomm','lost communication gear shift'],
['U0104','Lost Communication With Cruise Control Module','انقطع التواصل مع الكروز','network','medium','lostcomm','lost communication cruise'],
['U0105','Lost Communication With Fuel Injector Control Module','انقطع التواصل مع وحدة الإنجكتورات','network','high','lostcomm','lost communication injector'],
['U0106','Lost Communication With Glow Plug Control Module','انقطع التواصل مع وحدة التسخين','network','medium','lostcomm','lost communication glow plug'],
['U0107','Lost Communication With Throttle Actuator Control Module','انقطع التواصل مع وحدة البابيون','network','high','lostcomm','lost communication throttle'],
['U0109','Lost Communication With Fuel Pump Control Module','انقطع التواصل مع وحدة مضخة الوقود','network','high','lostcomm','lost communication fuel pump'],
['U0111','Lost Communication With Battery Energy Control Module “A”','انقطع التواصل مع وحدة البطارية','network','high','lostcomm','lost communication battery'],
['U0115','Lost Communication With ECM/PCM “B”','انقطع التواصل مع ECU B','network','high','lostcomm','lost communication ecm b'],
['U0121','Lost Communication With Anti-Lock Brake System (ABS) Control Module','انقطع التواصل مع ABS','network','high','lostcomm','lost communication abs'],
['U0122','Lost Communication With Vehicle Dynamics Control Module','انقطع التواصل مع ESP','network','high','lostcomm','lost communication esp dynamics'],
['U0123','Lost Communication With Yaw Rate Sensor Module','انقطع التواصل مع حساس الانحراف','network','high','lostcomm','lost communication yaw'],
['U0126','Lost Communication With Steering Angle Sensor Module','انقطع التواصل مع حساس المقود','network','high','lostcomm','lost communication steering angle'],
['U0127','Lost Communication With Tire Pressure Monitor Module','انقطع التواصل مع TPMS','network','medium','lostcomm','lost communication tpms tire'],
['U0128','Lost Communication With Park Brake Control Module','انقطع التواصل مع فرامل اليد الكهربائية','network','high','lostcomm','lost communication park brake'],
['U0131','Lost Communication With Power Steering Control Module','انقطع التواصل مع التوجيه المعزز','network','high','lostcomm','lost communication power steering'],
['U0140','Lost Communication With Body Control Module','انقطع التواصل مع BCM','network','high','lostcomm','lost communication bcm body'],
['U0146','Lost Communication With Gateway “A”','انقطع التواصل مع البوابة Gateway','network','high','lostcomm','lost communication gateway'],
['U0151','Lost Communication With Restraints Control Module','انقطع التواصل مع وحدة الإيرباغ','network','high','lostcomm','lost communication airbag restraints'],
['U0155','Lost Communication With Instrument Panel Cluster (IPC)','انقطع التواصل مع العدادات','network','medium','lostcomm','lost communication cluster ipc'],
['U0159','Lost Communication With Parking Assist Control Module','انقطع التواصل مع حساسات الركن','network','low','lostcomm','lost communication parking assist'],
['U0164','Lost Communication With HVAC Control Module','انقطع التواصل مع الكليم HVAC','network','low','lostcomm','lost communication hvac'],
['U0167','Lost Communication With Vehicle Immobilizer Control Module','انقطع التواصل مع الإيموبيلايزر','network','high','lostcomm','lost communication immobilizer'],
['U0168','Lost Communication With Vehicle Security Control Module','انقطع التواصل مع نظام الأمان','network','medium','lostcomm','lost communication security'],
['U0184','Lost Communication With Radio','انقطع التواصل مع الراديو','network','low','lostcomm','lost communication radio'],
['U0199','Lost Communication With Door Control Module “A”','انقطع التواصل مع وحدة الباب','network','low','lostcomm','lost communication door'],
['U0212','Lost Communication With Steering Column Control Module','انقطع التواصل مع عمود المقود','network','medium','lostcomm','lost communication steering column'],
['U0300','Internal Control Module Software Incompatibility','برنامج وحدة التحكم ما متوافق','network','high','module','software incompatibility'],
['U0301','Software Incompatibility With ECM/PCM','برنامج ECU ما متوافق','network','high','module','software incompatibility ecm'],
['U0302','Software Incompatibility With TCM','برنامج العلبة ما متوافق','network','high','module','software incompatibility tcm'],
['U0400','Invalid Data Received','معطيات غلط مستلمة','network','medium','network','invalid data received'],
['U0401','Invalid Data Received From ECM/PCM “A”','معطيات غلط من ECU','network','high','network','invalid data ecm'],
['U0402','Invalid Data Received From TCM','معطيات غلط من وحدة العلبة','network','high','network','invalid data tcm'],
['U0415','Invalid Data Received From ABS Control Module','معطيات غلط من ABS','network','high','network','invalid data abs'],
['U0416','Invalid Data Received From Vehicle Dynamics Control Module','معطيات غلط من ESP','network','high','network','invalid data esp'],
['U0422','Invalid Data Received From Body Control Module','معطيات غلط من BCM','network','medium','network','invalid data bcm'],
['U0428','Invalid Data Received From Steering Angle Sensor Module','معطيات غلط من حساس المقود','network','high','network','invalid data steering']
];

/* ---- generic pattern expansions (labelled in the title) ---- */
(function patterns() {
  var i, n;
  for (i = 1; i <= 8; i++) { /* P0301–P0308 cylinder misfire */
    RAW.push(['P030' + i, 'Cylinder ' + i + ' Misfire Detected (generic pattern P0301–P0308)',
      'راطاج سيلندر ' + i, 'ignition', 'high', 'misfire', 'misfire cylinder ' + i]);
  }
  for (i = 1; i <= 8; i++) { /* P0201–P0208 injector circuit */
    RAW.push(['P020' + i, 'Injector Circuit/Open — Cylinder ' + i + ' (generic pattern P0201–P0208)',
      'دائرة إنجكتور سيلندر ' + i, 'airfuel', 'high', 'injector', 'injector cylinder ' + i]);
  }
  for (i = 1; i <= 8; i++) { /* P0351–P0358 ignition coil */
    RAW.push(['P035' + i, 'Ignition Coil ' + 'ABCDEFGH'.charAt(i - 1) +
      ' Primary/Secondary Circuit (generic pattern P0351–P0358)',
      'بوبينة إشعال ' + i, 'ignition', 'high', 'coil', 'coil cylinder ' + i]);
  }
  for (i = 1; i <= 4; i++) { /* P0671–P0674 glow plug */
    RAW.push(['P067' + i, 'Cylinder ' + i + ' Glow Plug Circuit (generic pattern P0671–P0674)',
      'شمعة تسخين سيلندر ' + i, 'engine', 'medium', 'circuit', 'glow plug cylinder ' + i]);
  }
  /* O2 sensor families: B1S1 P0130–35, B1S2 P0136–41, B2S1 P0150–55, B2S2 P0156–61 */
  var o2 = [
    [130, 'Bank 1 Sensor 1', 'قبل الكاطا بنك 1'], [136, 'Bank 1 Sensor 2', 'بعد الكاطا بنك 1'],
    [150, 'Bank 2 Sensor 1', 'قبل الكاطا بنك 2'], [156, 'Bank 2 Sensor 2', 'بعد الكاطا بنك 2']
  ];
  var kinds = [
    [' Circuit', 'circuit', 'medium'], [' Circuit Low Voltage', 'low', 'medium'],
    [' Circuit High Voltage', 'high', 'medium'], [' Circuit Slow Response', 'range', 'medium'],
    [' Circuit No Activity Detected', 'circuit', 'medium'], [' Heater Circuit', 'heater', 'medium']
  ];
  o2.forEach(function (b) {
    kinds.forEach(function (k, j) {
      n = b[0] + j;
      RAW.push(['P0' + n, 'O2 Sensor' + k[0] + ' (' + b[1] + ')',
        'حساس الأوكسجين ' + b[2], 'exhaust', k[2], k[1], 'o2 lambda sonde oxygen ' + b[1].toLowerCase()]);
    });
  });
})();

var DTCS = RAW.map(function (r) {
  return {
    code: r[0], title: r[1], ar: r[2], cat: r[3], severity: r[4],
    checks: (Array.isArray(r[5]) ? r[5] : CK[r[5]] || CK.generic).slice(),
    keys: r[6] || '', generic: true
  };
}).sort(function (a, b) { return a.code < b.code ? -1 : a.code > b.code ? 1 : 0; });


/* ---------------- pure helpers: validate / normalise / explain ---------------- */
/* Accepts p0300, P-0300, "P 0300", " p0300 ". Returns 'P0300' or null.
   A bare number is rejected: the letter is part of the code. */
function normalizeCode(input) {
  var t = String(input == null ? '' : input).trim().toUpperCase().replace(/[\s\-_.]+/g, '');
  return /^[PBCU][0-9A-F]{4}$/.test(t) ? t : null;
}
function isValidCode(input) { return normalizeCode(input) !== null; }
/* Prefix form for search: 'p03', 'P-03', 'u01' -> 'P03'/'U01'; else null. */
function normalizePrefix(input) {
  var t = String(input == null ? '' : input).trim().toUpperCase().replace(/[\s\-_.]+/g, '');
  return /^[PBCU][0-9A-F]{0,4}$/.test(t) && t.length >= 2 ? t : null;
}

var LETTERS = {
  P: 'Powertrain — engine & transmission / المحرك وعلبة السرعة',
  B: 'Body — comfort, lighting, restraints/airbag / الهيكل والإيرباغ',
  C: 'Chassis — ABS, steering, suspension / الشاسي والفرامل',
  U: 'Network — communication between modules (CAN) / التواصل CAN'
};
var P_SUBSYSTEMS = {
  '0': 'Fuel/air metering and auxiliary emission controls',
  '1': 'Fuel/air metering',
  '2': 'Fuel/air metering (injector circuit area)',
  '3': 'Ignition system / misfire',
  '4': 'Auxiliary emission controls (EGR, catalyst, EVAP…)',
  '5': 'Vehicle speed, idle control and auxiliary inputs',
  '6': 'Computer and auxiliary outputs',
  '7': 'Transmission',
  '8': 'Transmission',
  '9': 'Transmission / hybrid (varies)',
  'A': 'Hybrid propulsion (varies)'
};
/* Explain the structure of a code. Returns null for invalid input.
   Scope digit: 0 (and P2) are standardised/generic; 1 and 3 are
   manufacturer-specific — the exact split varies by system letter,
   so this is stated as a rule of thumb, not a guarantee. */
function explainCode(input) {
  var code = normalizeCode(input);
  if (!code) return null;
  var letter = code.charAt(0), scope = code.charAt(1), sub = code.charAt(2);
  var generic = scope === '0' || (letter === 'P' && scope === '2');
  return {
    code: code,
    letter: letter,
    system: LETTERS[letter],
    scopeDigit: scope,
    generic: generic,
    scope: generic
      ? 'Standardised / generic (SAE) area — generic title usually applies, OEM sub-faults may still exist'
      : 'Manufacturer-specific area — generic title may NOT apply; use the manual for that make',
    subsystemDigit: sub,
    subsystem: letter === 'P'
      ? (P_SUBSYSTEMS[sub] || 'Subsystem area varies — check the manual')
      : 'Subsystem area for ' + letter + ' codes varies by standard/manufacturer — check the manual',
    faultDigits: code.slice(3),
    note: GENERIC + ' structure only. ' + VERIFY
  };
}

/* ---------------- pure helpers: search / filter ---------------- */
function normalizeText(s) {
  var t = String(s == null ? '' : s).toLowerCase();
  if (t.normalize) t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return t.replace(/\s+/g, ' ').trim();
}
function haystack(d) {
  return normalizeText([d.code, d.title, d.ar, d.cat, d.severity, d.keys,
    (d.checks || []).join(' ')].join(' '));
}
/* Search by code prefix (p03, P-030, u010), keyword EN/AR (all words must
   match), category id and/or letter P/B/C/U. Pure; no DOM, no network. */
function searchDtc(query, category, letter) {
  var q = String(query == null ? '' : query).trim();
  var cat = category || 'all';
  var letFilter = letter && letter !== 'all' ? String(letter).toUpperCase() : null;
  var prefix = normalizePrefix(q);
  var words = normalizeText(q).split(' ').filter(Boolean);
  return DTCS.filter(function (d) {
    if (cat !== 'all' && d.cat !== cat) return false;
    if (letFilter && d.code.charAt(0) !== letFilter) return false;
    if (!q) return true;
    if (prefix && d.code.indexOf(prefix) === 0) return true;
    var hay = haystack(d);
    return words.every(function (w) {
      return hay.indexOf(w.replace(/-/g, '')) !== -1 || hay.indexOf(w) !== -1;
    });
  });
}
function dtcByCode(input) {
  var code = normalizeCode(input);
  if (!code) return null;
  for (var i = 0; i < DTCS.length; i++) if (DTCS[i].code === code) return DTCS[i];
  return null;
}
function countByLetter() {
  var out = { P: 0, B: 0, C: 0, U: 0, total: DTCS.length };
  DTCS.forEach(function (d) { if (out[d.code.charAt(0)] != null) out[d.code.charAt(0)]++; });
  return out;
}

/* ---------------- rendering ---------------- */
var MAX_CARDS = 60; /* mobile: render a slice, search covers the whole library */
function dtcCard(d) {
  var checks = d.checks.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('');
  return '<article class="card" data-dtc-card="' + esc(d.code) + '">' +
    '<h3><span class="badge">' + esc(d.code) + '</span> ' + esc(d.title) + '</h3>' +
    '<p class="muted">' + esc(d.ar) + ' · <span class="badge warnb">' + GENERIC + '</span></p>' +
    '<p><strong>Severity hint / الخطورة:</strong> ' + esc(SEVERITIES[d.severity] || d.severity) + '</p>' +
    '<p><strong>Generic first checks / أول ما تقلب:</strong></p><ul>' + checks + '</ul></article>';
}

function renderDtcOffline(el) {
  var counts = countByLetter();
  var catOptions = CATEGORIES.map(function (c) {
    return '<option value="' + esc(c.id) + '">' + esc(c.label) + '</option>';
  }).join('');
  var html =
  '<section aria-label="Offline generic DTC library">' +
  '<p class="source">⚠️ <strong>' + GENERIC + '.</strong> Offline library of ' + counts.total +
  ' generic codes (P ' + counts.P + ' · B ' + counts.B + ' · C ' + counts.C + ' · U ' + counts.U +
  ') — works with no network. Generic titles/first checks only: the same code can have manufacturer ' +
  'sub-faults and different tests per car. ' + VERIFY + '</p>' +
  '<p class="source">كيفاش تقرا الكود: الحرف = النظام (P محرك/علبة، B هيكل/إيرباغ، C شاسي/ABS، U تواصل CAN)، ' +
  'الرقم الأول 0 (و P2) = عام generic، 1 و 3 = خاص بالصانع. Example: P0300 = powertrain, generic, ' +
  'ignition/misfire area. Most B codes are manufacturer-specific — only a small generic restraint set is ' +
  'listed here, and airbag work is specialist-only: never probe airbag wiring.</p>' +

  '<div class="card"><h3>🔎 Search codes / قلب على كود</h3>' +
  '<label for="dtcOffSearch">Code prefix or keyword EN/AR — p03, P-0300, lean, egr, راطاج…' +
  '<input id="dtcOffSearch" type="search" placeholder="P0300 · p04 · lean · can · راطاج" autocomplete="off" enterkeyhint="search"></label>' +
  '<div class="row"><label for="dtcOffCat">Category / الصنف<select id="dtcOffCat">' + catOptions + '</select></label>' +
  '<label for="dtcOffLetter">Letter / الحرف<select id="dtcOffLetter">' +
  '<option value="all">All / الكل</option><option value="P">P — Powertrain</option>' +
  '<option value="B">B — Body/airbag</option><option value="C">C — Chassis/ABS</option>' +
  '<option value="U">U — Network CAN</option></select></label></div>' +
  '<p id="dtcOffCount" class="muted" aria-live="polite"></p>' +
  '<p id="dtcOffExplain" aria-live="polite"></p></div>' +
  '<div id="dtcOffList">' + DTCS.slice(0, MAX_CARDS).map(dtcCard).join('') + '</div>' +
  '<p class="source">' + GENERIC + ' — ' + VERIFY +
  ' A code names a system/circuit to test, not a part to replace.</p>' +
  '</section>';

  if (el && typeof el === 'object') {
    el.innerHTML = html;
    if (el.querySelector) wire(el);
  }
  return html;
}

function raw(el, id) { var n = el.querySelector('#' + id); return n ? String(n.value || '') : ''; }
function setOut(el, id, text) { var n = el.querySelector('#' + id); if (n) n.textContent = text; }
function on(el, id, ev, fn) { var n = el.querySelector('#' + id); if (n && n.addEventListener) n.addEventListener(ev, fn); }

function wire(el) {
  var update = function () {
    var q = raw(el, 'dtcOffSearch');
    var hits = searchDtc(q, raw(el, 'dtcOffCat') || 'all', raw(el, 'dtcOffLetter') || 'all');
    var list = el.querySelector('#dtcOffList');
    if (list) list.innerHTML = hits.length ? hits.slice(0, MAX_CARDS).map(dtcCard).join('')
      : '<p class="card">No generic code matches. Try a prefix (p03, u01), lean, egr, can, راطاج… ' +
        'Manufacturer codes (P1xxx/P3xxx, most B codes) are not in this generic library — check the manual.</p>';
    setOut(el, 'dtcOffCount', 'Showing ' + Math.min(hits.length, MAX_CARDS) + ' of ' + hits.length +
      ' matching generic codes (' + DTCS.length + ' in library)' +
      (hits.length > MAX_CARDS ? ' — refine the search to see the rest' : '') + '. All ' + GENERIC + '.');
    var ex = explainCode(q);
    setOut(el, 'dtcOffExplain', ex
      ? ex.code + ': ' + ex.system + ' · ' + ex.scope + ' · ' + ex.subsystem +
        (dtcByCode(q) ? '' : ' · Not in this generic library — manufacturer definition may apply.')
      : '');
  };
  on(el, 'dtcOffSearch', 'input', update);
  on(el, 'dtcOffCat', 'change', update);
  on(el, 'dtcOffLetter', 'change', update);
  update();
}

/* ---------------- exports ---------------- */
var api = {
  render: renderDtcOffline,
  renderDtcOffline: renderDtcOffline,
  DTCS: DTCS,
  CATEGORIES: CATEGORIES,
  SEVERITIES: SEVERITIES,
  normalizeCode: normalizeCode,
  normalizePrefix: normalizePrefix,
  isValidCode: isValidCode,
  explainCode: explainCode,
  searchDtc: searchDtc,
  filterDtc: searchDtc,
  dtcByCode: dtcByCode,
  countByLetter: countByLetter,
  MAX_CARDS: MAX_CARDS
};
if (typeof window !== 'undefined') window.MecanoDtcOffline = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
