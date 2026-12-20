'use strict';
/* MecanoData UX2 — favorites/bookmarks, recent items, global search over the
   existing tabs, share/copy a result, print helper, offline notice.
   Pure logic first (tested in Node by test-ux2.mjs); DOM/localStorage are
   guarded so this file loads anywhere and never throws on blocked storage.
   No network, no keys, nothing sent anywhere: favorites/recents live only in
   this browser (keys below), separate from garage data and mecano_recent.
   Search index points at existing tabs/tools only — it adds no data and does
   not turn generic guides into OEM data. */
(function () {

var FAV_KEY = 'mecano_ux2_favorites_v1';
var RECENT_KEY = 'mecano_ux2_recent_v1';
var FAV_CAP = 50;
var RECENT_CAP = 12;

var STRINGS = {
  en: {
    search: 'Search all tools — oil, fuse, P0300, kenteken, remblokken…',
    searchLabel: 'Global search',
    favorites: '⭐ Favorites', recent: '🕘 Recent',
    noFavorites: 'No favorites yet — tap ☆ on a result to save it here.',
    noRecent: 'Nothing opened yet.',
    noResults: 'No tool matches that. Try: oil, fuse, brakes, kenteken, P0300.',
    clear: 'Clear', remove: 'Remove', share: 'Share', copy: 'Copy',
    copied: 'Copied ✓', shared: 'Shared ✓', copyFailed: 'Copy failed — select the text manually.',
    offline: '📴 You are offline. Live RDW / NHTSA / AutoTools lookups will not load; favorites, recents and garage data saved on this device still work.',
    online: '✅ Back online.'
  },
  ar: {
    search: 'قلب في جميع الأدوات — زيت، فيوز، P0300، بلاكة، فرانات…',
    searchLabel: 'بحث عام',
    favorites: '⭐ المفضلة', recent: '🕘 الأخير',
    noFavorites: 'ما كاينة حتى مفضلة — ضغط ☆ على نتيجة باش تحفظها هنا.',
    noRecent: 'ما تفتح حتى حاجة بعد.',
    noResults: 'ما لقينا حتى أداة. جرب: زيت، فيوز، فرانات، بلاكة، P0300.',
    clear: 'مسح', remove: 'حيد', share: 'شارك', copy: 'نسخ',
    copied: 'تنسخ ✓', shared: 'تشارك ✓', copyFailed: 'النسخ ما خدمش — حدد النص بيدك.',
    offline: '📴 ما كايناش الإنترنت. البحث المباشر RDW / NHTSA / AutoTools ما غاديش يخدم؛ المفضلة والأخير وبيانات الورشة المحفوظة في هاد الجهاز باقين خدامين.',
    online: '✅ رجعات الإنترنت.'
  }
};
function langOf(lang) { return lang === 'ar' ? 'ar' : 'en'; }
function t(lang, key) { return STRINGS[langOf(lang)][key] || STRINGS.en[key] || key; }

/* ---------------- text normalisation (pure) ---------------- */
function normalizeText(s) {
  return String(s == null ? '' : s)
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')        // strip accents: Citroën -> Citroen
    .replace(/[\u064b-\u065f\u0670\u0640]/g, '')              // Arabic harakat/hamza marks + tatweel
    .replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ')
    .trim().replace(/\s+/g, ' ');
}
function tokenize(s) { var n = normalizeText(s); return n ? n.split(' ') : []; }
function slug(s) { return normalizeText(s).replace(/ /g, '-') || 'item'; }
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

/* ---------------- global search index over existing tabs ----------------
   tab ids must match data-tab / #tab-<id> in index.html.
   inputId/query (optional): prefill that input on open, never auto-submit. */
var INDEX = [
  { id: 'tab:home', tab: 'home', kind: 'tab', title: '🏠 Home — workshop dashboard', titleAr: '🏠 الرئيسية', keywords: 'universal search dashboard active vehicle بحث عام سيارة نشطة' },
  { id: 'tab:vehicle', tab: 'vehicle', kind: 'tab', title: '🚗 Vehicle search', titleAr: '🚗 سيارة', keywords: 'car make model year engine recalls complaints safety سيارة ماركة موديل محرك استدعاء', inputId: 'vQ' },
  { id: 'tab:catalog', tab: 'catalog', kind: 'tab', title: '🌍 All cars — every make & model', titleAr: '🌍 جميع السيارات', keywords: 'catalog catalogue makes models rdw nhtsa citroen skoda dacia جميع الماركات الموديلات' },
  { id: 'tab:diagrams', tab: 'diagrams', kind: 'tab', title: '🧩 Diagrams / Fuse box', titleAr: '🧩 مخططات/فيوز', keywords: 'wiring diagram hose exploded fuse box layout مخطط أسلاك خراطيم علبة فيوزات' },
  { id: 'tab:electric', tab: 'electric', kind: 'tab', title: '⚡ Electric / EV & hybrid', titleAr: '⚡ كهرباء/EV', keywords: 'ev hybrid hv battery charging connector soh كهرباء هجين بطارية شحن' },
  { id: 'tab:mechanic', tab: 'mechanic', kind: 'tab', title: '📐 Mechanic data — generic reference', titleAr: '📐 بيانات الميكانيك', keywords: 'fluids pressures tyre load speed ac compression reference سوائل ضغط عجلات' },
  { id: 'tab:diag', tab: 'diag', kind: 'tab', title: '🩺 Guided diagnostics', titleAr: '🩺 تشخيص', keywords: 'diagnose fault symptoms decision tree تشخيص عطل أعراض' },
  { id: 'tab:service', tab: 'service', kind: 'tab', title: '🧴 Service & maintenance', titleAr: '🧴 صيانة', keywords: 'service interval maintenance apk inspection checklist صيانة فحص' },
  { id: 'tab:repair', tab: 'repair', kind: 'tab', title: '🔧 Repair guides (generic)', titleAr: '🔧 إصلاح', keywords: 'repair guide procedure how to إصلاح طريقة' },
  { id: 'tab:plate', tab: 'plate', kind: 'tab', title: '🇳🇱 Dutch plate — RDW', titleAr: '🇳🇱 بلاكة NL', keywords: 'kenteken plate rdw apk insurance recall nl بلاكة هولندا تأمين', inputId: 'plate' },
  { id: 'tab:vin', tab: 'vin', kind: 'tab', title: '🔢 VIN decode', titleAr: '🔢 VIN', keywords: 'vin chassis number decode wmi رقم الشاسي هيكل', inputId: 'vin' },
  { id: 'tab:dtc', tab: 'dtc', kind: 'tab', title: '⚠️ DTC / OBD-II codes', titleAr: '⚠️ أكواد DTC', keywords: 'dtc obd fault code p0300 p0171 p0420 u0100 check engine أكواد أعطال', inputId: 'dtcQ' },
  { id: 'tab:torque', tab: 'torque', kind: 'tab', title: '🔩 Torque specs', titleAr: '🔩 العزم', keywords: 'torque nm tightening wheel bolt عزم شد براغي العجلات' },
  { id: 'tab:oil', tab: 'oil', kind: 'tab', title: '🛢️ Oil specs', titleAr: '🛢️ الزيت', keywords: 'oil grade viscosity 5w30 capacity approval زيت لزوجة كمية' },
  { id: 'tab:learn', tab: 'learn', kind: 'tab', title: '📚 Parts encyclopedia', titleAr: '📚 البياسات', keywords: 'parts encyclopedia function symptoms test component بياسات قطع وظيفة' },
  { id: 'tab:eu', tab: 'eu', kind: 'tab', title: '🇪🇺 EU vehicles & recalls', titleAr: '🇪🇺 أوروبا', keywords: 'eu europe safety gate rapex euroncap recall أوروبا استدعاء' },
  { id: 'tab:fuse', tab: 'fuse', kind: 'tab', title: '⚡ Fuse, relay & wiring guide', titleAr: '⚡ فيوز/أسلاك', keywords: 'fuse relay wiring din terminal voltage drop parasitic drain فيوز ريلاي أسلاك تسرب' },
  { id: 'tab:labour', tab: 'labour', kind: 'tab', title: '⏱️ Labour estimator', titleAr: '⏱️ الوقت', keywords: 'labour labor time estimate quote hours rate وقت الخدمة تقدير ثمن' },
  { id: 'tab:fuel', tab: 'fuel', kind: 'tab', title: '⛽ Fuel economy — EPA', titleAr: '⛽ الوقود', keywords: 'fuel economy consumption mpg l/100km epa استهلاك وقود' },
  { id: 'tab:garage', tab: 'garage', kind: 'tab', title: '🧰 Garage — cars, job cards, estimates', titleAr: '🧰 الورشة', keywords: 'garage customer job card estimate invoice backup ورشة زبون فاتورة تقدير' },
  { id: 'tab:pids', tab: 'pids', kind: 'tab', title: '📟 OBD-II PIDs live data & sensors', titleAr: '📟 بيانات حية PID', keywords: 'pid live data obd sensor maf map lambda fuel trim حساس بيانات حية' },
  { id: 'tab:sources2', tab: 'sources2', kind: 'tab', title: '🆕 More free live sources — fuel, recalls, places', titleAr: '🆕 مصادر حية', keywords: 'fuel price recall rdw ademe places garage near bronnen وقود استدعاء' },
  { id: 'tab:dtcoffline', tab: 'dtcoffline', kind: 'tab', title: '📴 DTC library — offline generic codes', titleAr: '📴 أكواد بلا إنترنت', keywords: 'dtc offline codes library generic obd fault no internet أكواد أعطال بلا إنترنت' },
  { id: 'tab:fitment', tab: 'fitment', kind: 'tab', title: '💡 Bulbs, battery, wipers & fitment', titleAr: '💡 بولة/باتري', keywords: 'bulb lamp h7 battery accu agm efb wiper blade pcd offset et fitment بولة باتري مساحات' },
  { id: 'tab:nearby', tab: 'nearby', kind: 'tab', title: '📍 Nearby garages, fuel, charging, tyres, parts', titleAr: '📍 قريب مني', keywords: 'nearby near garage fuel charging tyres parts openstreetmap dichtbij قريب كراج بنزين' },
  { id: 'tab:diag14', tab: 'diag14', kind: 'tab', title: '🩺 Guided diagnostics v14 — clutch, gearbox, turbo, brakes', titleAr: '🩺 تشخيص v14', keywords: 'diagnose clutch gearbox turbo smoke brake pedal steering vibration coolant loss oil consumption hard start charging bearing suspension water ingress لومبرياج علبة السرعة دخان فران اهتزاز' },
  { id: 'tab:sources3', tab: 'sources3', kind: 'tab', title: '🆕 APK history, defect codes, recognised garages, holidays, currency', titleAr: '🆕 APK ومصادر', keywords: 'apk keuring defect gebrek rdw erkend garage holiday currency frankfurter weather frost pdok فحص عيوب عطلة عملة طقس' },
  { id: 'tab:dossier15', tab: 'dossier15', kind: 'tab', title: '🗂️ Vehicle dossier, maintenance due & full backup', titleAr: '🗂️ ملف السيارة والصيانة', keywords: 'dossier due maintenance reminder oil change apk expiry backup export import summary ملف صيانة تذكير زيت نسخة احتياطية' },
  { id: 'tab:inspect17', tab: 'inspect17', kind: 'tab', title: '🔍 Vehicle inspection pre-check APK ITV', titleAr: '🔍 فحص السيارة APK', keywords: 'inspection apk itv checklist pre-check brakes lights tyres فحص مراقبة تقنية فران ضو عجلات' },
  { id: 'tab:wave17', tab: 'wave17', kind: 'tab', title: '📈 Oscilloscope signal guide waveforms', titleAr: '📈 الأوسيلوسكوب', keywords: 'oscilloscope waveform signal crank cam lambda can bus injector ignition scope أوسيلوسكوب إشارة موجة' },
  { id: 'tab:ac18', tab: 'ac18', kind: 'tab', title: '❄️ AC climate refrigerant gauges', titleAr: '❄️ الكليما', keywords: 'ac air conditioning climate refrigerant R134a R1234yf R744 manifold gauges superheat subcooling leak nitrogen condenser evaporator F-gas الكليما غاز التبريد تسرب الضغط' },
  { id: 'tab:adas18', tab: 'adas18', kind: 'tab', title: '🎯 ADAS calibration camera radar', titleAr: '🎯 كاليبراسيون ADAS', keywords: 'adas calibration camera radar acc aeb blind spot parking 360 lidar windscreen alignment thrust toe static dynamic كاليبراسيون رادار كاميرا باربريز' },
  { id: 'tab:keys19', tab: 'keys19', kind: 'tab', title: '🔑 Keys immobilizer coding remote battery', titleAr: '🔑 المفاتيح والترميز', keywords: 'key keys immobilizer immobiliser transponder remote smart keyless coding adaptation relearn CR2032 sleutel startonderbreker مفتاح مفاتيح ترميز ريموت بطارية المفتاح' },
  { id: 'tab:tyres19', tab: 'tyres19', kind: 'tab', title: '🛞 Tyres wheels TPMS pressure DOT tread', titleAr: '🛞 العجلات وTPMS', keywords: 'tyre tire wheel tpms pressure dot tread load index speed symbol rotation winter 3pmsf runflat banden spanning عجلات بنوات ضغط العجلات' },
  { id: 'tab:brakes20', tab: 'brakes20', kind: 'tab', title: '🛑 Brakes ABS ESC fluid bleeding EPB', titleAr: '🛑 الفرامل وABS', keywords: 'brake brakes disc pad fluid dot4 bleeding epb abs esc caliper handbrake remmen remblokken remschijf الفرامل الفران ديسك بلاكيط زيت الفرامل' },
  { id: 'tab:engine20', tab: 'engine20', kind: 'tab', title: '⚙️ Engine mechanical compression leakdown timing turbo', titleAr: '⚙️ ميكانيك المحرك', keywords: 'engine compression leakdown timing belt chain turbo cooling oil pressure head gasket motor distributie compressie المحرك كومبريسيون تيربو كوروا التوقيت' },
  { id: 'tab:trans21', tab: 'trans21', kind: 'tab', title: '🔩 Gearbox clutch automatic CVT DCT DMF', titleAr: '🔩 علبة السرعة واللومبرياج', keywords: 'gearbox clutch manual automatic cvt dct dsg dmf flywheel atf synchromesh driveshaft cv joint versnellingsbak koppeling automaat علبة السرعة لومبرياج فيتاس أوتوماتيك' },
  { id: 'tab:susp21', tab: 'susp21', kind: 'tab', title: '🌀 Suspension steering alignment dampers springs', titleAr: '🌀 التعليق والتوجيه', keywords: 'suspension steering damper shock spring wishbone ball joint alignment toe camber caster rack eps bearing schokdemper veer uitlijning stuur التعليق التوجيه أمورتيسور روصور باراليل' },
  { id: 'tab:exhaust22', tab: 'exhaust22', kind: 'tab', title: '💨 Exhaust emissions DPF EGR AdBlue lambda', titleAr: '💨 العادم والتلوث', keywords: 'exhaust emissions dpf gpf egr adblue scr lambda nox catalyst regen soot ash uitlaat roetfilter العادم التلوث فيلتر الجسيمات أدبلو' },
  { id: 'tab:inject22', tab: 'inject22', kind: 'tab', title: '⛽ Fuel injection pump rail injectors diesel petrol', titleAr: '⛽ الوقود والحقن', keywords: 'fuel injection injector pump common rail gdi mpi leak-off misfuel brandstof injectie verstuiver الوقود الحقن البخاخات مضخة' },
  { id: 'tab:cool23', tab: 'cool23', kind: 'tab', title: '🌡️ Cooling heating radiator thermostat coolant overheating', titleAr: '🌡️ التبريد والتسخين', keywords: 'cooling radiator thermostat water pump coolant overheating heater matrix koeling radiateur التبريد الرادياتور سخونية' },
  { id: 'tab:start23', tab: 'start23', kind: 'tab', title: '🔋 Starting charging battery starter alternator parasitic drain', titleAr: '🔋 التشغيل والشحن', keywords: 'battery starter alternator charging parasitic drain jump start accu startmotor dynamo البطارية الديمارور الشحن' },
  { id: 'tab:lights24', tab: 'lights24', kind: 'tab', title: '💡 Lighting visibility headlamp wipers washer xenon LED aim', titleAr: '💡 الضو والرؤية', keywords: 'light lights headlamp bulb xenon hid led drl indicator wiper washer demist verlichting koplamp ruitenwisser الضو الفار لمبة مساحات رؤية' },
  { id: 'tab:oils24', tab: 'oils24', kind: 'tab', title: '🛢️ Lubrication fluids engine oil viscosity ACEA consumption', titleAr: '🛢️ الزيوت والسوائل', keywords: 'oil lubrication viscosity sae acea api consumption sludge atf brake fluid grease olie smering الزيت زيوت سوائل استهلاك الزيت' },
  { id: 'tab:body25', tab: 'body25', kind: 'tab', title: '🚪 Body doors glass seals corrosion water leak panel gap', titleAr: '🚪 الكاروسري والبيبان والزجاج', keywords: 'body door glass seal water leak corrosion rust panel gap windscreen tailgate carrosserie deur ruit lekkage roest الكاروسري باب زجاج تسرب الماء صدا جوان' },
  { id: 'tab:comfort25', tab: 'comfort25', kind: 'tab', title: '🪟 Comfort body electrics windows locking mirrors seats horn', titleAr: '🪟 الراحة وكهرباء الكاروسري', keywords: 'comfort central locking window mirror seat heated horn interior light parking sensor sunroof alarm centrale vergrendeling raam spiegel stoel قفل مركزي نافذة مرآة كرسي راحة' },
  { id: 'tab:can26', tab: 'can26', kind: 'tab', title: '🔌 CAN LIN network bus termination gateway module offline', titleAr: '🔌 شبكة CAN/LIN', keywords: 'can lin bus network termination gateway module offline communication canbus netwerk الشبكة كان لين موديل ما كيجاوبش' },
  { id: 'tab:safety26', tab: 'safety26', kind: 'tab', title: '🛡️ SRS airbag seatbelt pretensioner ISOFIX child seat warning lamp', titleAr: '🛡️ السلامة والوسائد الهوائية', keywords: 'srs airbag seatbelt pretensioner isofix child seat crash warning lamp veiligheid airbag gordel الوسادة الهوائية حزام السلامة كرسي الطفل' },
  { id: 'tab:tow27', tab: 'tow27', kind: 'tab', title: '🚚 Towing trailer towbar nose weight payload GTW caravan plug', titleAr: '🚚 الجر والمقطورة والحمولة', keywords: 'towing trailer towbar nose weight payload gtw caravan breakaway aanhanger trekhaak kogeldruk الجر المقطورة الكارافان الحمولة' },
  { id: 'tab:tools27', tab: 'tools27', kind: 'tab', title: '🧰 Tools measurement torque wrench multimeter calibration gauge', titleAr: '🧰 الأدوات والقياس', keywords: 'tools torque wrench multimeter calibration micrometer caliper gauge gereedschap momentsleutel الأدوات القياس مفتاح العزم الملتيميتر' },
  { id: 'tab:buy28', tab: 'buy28', kind: 'tab', title: '🔍 Used car buying pre-purchase check VIN documents road test', titleAr: '🔍 شراء سيارة مستعملة', keywords: 'used car buying purchase inspection vin documents apk road test tweedehands auto kopen occasion شراء سيارة مستعملة فحص قبل الشراء' },
  { id: 'tab:parts28', tab: 'parts28', kind: 'tab', title: '🧩 Parts identification OE OEM aftermarket ordering quality core', titleAr: '🧩 تعريف البياسات والطلب', keywords: 'parts oe number oem aftermarket remanufactured ordering counterfeit core charge onderdelen bestellen البياسات رقم القطعة الطلب الجودة' },
  { id: 'tab:pwa16', tab: 'pwa16', kind: 'tab', title: '📱 Install app & offline shell', titleAr: '📱 التطبيق بلا إنترنت', keywords: 'install app pwa offline shell home screen update storage تثبيت تطبيق بلا إنترنت' },
  /* guided diagnostics (workshop.js DIAG keys) */
  { id: 'diag:no-start', tab: 'diag', kind: 'guide', title: '🔑 No-start diagnosis', keywords: 'no start crank starter immobiliser ما كيديماريش ديمارور' },
  { id: 'diag:misfire', tab: 'diag', kind: 'guide', title: '⚠️ Misfire / rough running', keywords: 'misfire p0300 rough idle coil spark plug تقطيع بوجي كويل' },
  { id: 'diag:overheat', tab: 'diag', kind: 'guide', title: '🌡️ Overheating diagnosis', keywords: 'overheating coolant thermostat radiator fan سخونية ماء تبريد' },
  { id: 'diag:battery-drain', tab: 'diag', kind: 'guide', title: '🔋 Battery drain diagnosis', keywords: 'battery drain parasitic flat باتري كتفرغ تسرب' },
  { id: 'diag:dpf', tab: 'diag', kind: 'guide', title: '💨 DPF diagnosis', keywords: 'dpf particulate filter regeneration diesel فلتر جسيمات' },
  { id: 'diag:abs', tab: 'diag', kind: 'guide', title: '🛑 ABS / ESP diagnosis', keywords: 'abs esp wheel speed sensor فران حساس عجلة' },
  { id: 'diag:ac', tab: 'diag', kind: 'guide', title: '❄️ Air conditioning diagnosis', keywords: 'ac aircon climate compressor refrigerant كليم مكيف' },
  { id: 'diag:noise', tab: 'diag', kind: 'guide', title: '🔊 Noise diagnosis', keywords: 'noise rattle knock squeak صوت طقطقة' },
  /* repair guides (workshop.js REPAIR keys) */
  { id: 'repair:brakes', tab: 'repair', kind: 'guide', title: '🛑 Brakes — pads & discs', keywords: 'brakes pads discs remblokken remschijven فرانات بلاكيط ديسك' },
  { id: 'repair:battery', tab: 'repair', kind: 'guide', title: '🔋 Battery replacement', keywords: 'battery accu replacement باتري بطارية' },
  { id: 'repair:alternator', tab: 'repair', kind: 'guide', title: '⚡ Alternator', keywords: 'alternator dynamo charging دينامو شحن' },
  { id: 'repair:starter', tab: 'repair', kind: 'guide', title: '🔑 Starter motor', keywords: 'starter motor startmotor ديمارور' },
  { id: 'repair:cooling', tab: 'repair', kind: 'guide', title: '🌡️ Cooling system', keywords: 'cooling water pump thermostat radiator coolant مضخة ماء رادياتور' },
  { id: 'repair:clutch', tab: 'repair', kind: 'guide', title: '⚙️ Clutch', keywords: 'clutch koppeling flywheel أمبرياج كلتش' },
  { id: 'repair:suspension', tab: 'repair', kind: 'guide', title: '🌀 Suspension', keywords: 'suspension shock absorber schokdemper amortisseur ممتص صدمات' },
  { id: 'repair:wheel-bearing', tab: 'repair', kind: 'guide', title: '🎡 Wheel bearing', keywords: 'wheel bearing wiellager roulement رولمان عجلة' },
  /* tools inside tabs */
  { id: 'service:apk', tab: 'service', kind: 'tool', title: '✅ APK / inspection checklist', keywords: 'apk inspection checklist keuring فحص تقني' },
  { id: 'service:measurements', tab: 'diag', kind: 'tool', title: '📏 Measurements log', keywords: 'measurements log voltage compression قياسات' },
  { id: 'service:calculators', tab: 'service', kind: 'tool', title: '🧮 Workshop calculators', keywords: 'calculator torque pressure tyre conversion حساب تحويل' },
  { id: 'fuse:box-finder', tab: 'diagrams', kind: 'tool', title: '🧩 Fuse box finder', keywords: 'fuse box location layout opinautos علبة فيوزات مكان' },
  { id: 'fuse:voltage-drop', tab: 'fuse', kind: 'tool', title: '⚡ Voltage-drop calculator', keywords: 'voltage drop wire cable calculator هبوط فولت سلك' },
  { id: 'electric:charging', tab: 'electric', kind: 'tool', title: '🔌 EV charging calculator', keywords: 'charging time cost kwh connector شحن كهرباء' },
  { id: 'mechanic:tyres', tab: 'mechanic', kind: 'tool', title: '🛞 Tyre load & speed index', keywords: 'tyre tire load index speed pressure عجلات ضغط' },
  { id: 'garage:job-cards', tab: 'garage', kind: 'tool', title: '🧾 Job cards', keywords: 'job card werkorder customer complaint بطاقة خدمة' },
  { id: 'garage:estimate', tab: 'garage', kind: 'tool', title: '💶 Estimate / invoice builder', keywords: 'estimate invoice offerte factuur vat btw تقدير فاتورة' },
  { id: 'garage:parts', tab: 'garage', kind: 'tool', title: '🛒 Parts search (shops)', keywords: 'parts shop autodoc winparts oe number remblokken بياسات شراء' },
  { id: 'garage:backup', tab: 'garage', kind: 'tool', title: '💾 Garage backup / restore', keywords: 'backup export import erase json نسخة احتياطية' }
];

function sanitizeEntry(e) {
  if (!e || typeof e !== 'object') return null;
  var tab = String(e.tab || '').trim();
  var title = String(e.title || '').trim().slice(0, 120);
  if (!tab || !title) return null;
  return {
    id: String(e.id || (tab + ':' + slug(title))).slice(0, 160),
    tab: tab, kind: ['tab', 'tool', 'guide'].indexOf(e.kind) >= 0 ? e.kind : 'tool',
    title: title, titleAr: String(e.titleAr || '').slice(0, 120),
    keywords: String(e.keywords || '').slice(0, 400),
    inputId: e.inputId ? String(e.inputId) : undefined,
    query: e.query ? String(e.query).slice(0, 120) : undefined
  };
}
function buildIndex(extra) {
  var seen = {}, out = [];
  INDEX.concat(Array.isArray(extra) ? extra : []).forEach(function (e) {
    var s = sanitizeEntry(e);
    if (s && !seen[s.id]) { seen[s.id] = 1; out.push(s); }
  });
  return out;
}

/* ---------------- search ranking (pure) ---------------- */
function tokenScore(q, tokens, exact, prefix, substr) {
  var best = 0;
  for (var i = 0; i < tokens.length; i++) {
    var w = tokens[i];
    if (w === q) return exact;
    if (q.length >= 2 && w.indexOf(q) === 0) best = Math.max(best, prefix);
    /* substring: 4+ chars for Latin (oil must not match coil), 3+ for Arabic (زيت in الزيت) */
    else if ((q.length >= 4 || (q.length >= 3 && /[\u0600-\u06ff]/.test(q))) &&
             (w.indexOf(q) >= 0 || (w.length >= 3 && q.indexOf(w) >= 0))) best = Math.max(best, substr);
  }
  return best;
}
function scoreEntry(entry, query) {
  var qTokens = tokenize(query);
  if (!qTokens.length || !entry) return 0;
  var titleTokens = tokenize(entry.title).concat(tokenize(entry.titleAr));
  var kwTokens = tokenize(entry.keywords);
  var titleNorm = normalizeText(entry.title), phrase = normalizeText(query);
  var score = entry.kind === 'tab' ? 6 : entry.kind === 'tool' ? 3 : 0;
  var matched = 0;
  qTokens.forEach(function (q) {
    var s = Math.max(
      tokenScore(q, titleTokens, 50, 35, 22),
      tokenScore(q, kwTokens, 40, 28, 16),
      q === normalizeText(entry.tab) ? 30 : 0
    );
    if (/^[pbcu][0-9]{4}$/.test(q) && kwTokens.indexOf(q) >= 0) s += 50; // exact DTC code
    if (s > 0) matched++; else score -= 45;                               // missing token penalty
    score += s;
  });
  if (!matched) return 0;
  if (phrase && titleNorm === phrase) score += 80;
  else if (phrase && titleNorm.indexOf(phrase) === 0) score += 30;
  else if (phrase && titleNorm.indexOf(phrase) >= 0) score += 20;
  if (phrase && normalizeText(entry.keywords).indexOf(phrase) >= 0) score += 15;
  return score;
}
function searchIndex(query, opts) {
  opts = opts || {};
  var limit = Math.max(1, Math.min(50, opts.limit || 12));
  if (!normalizeText(query)) return [];
  var entries = opts.index
    ? opts.index.map(sanitizeEntry).filter(Boolean)   // caller-supplied index only
    : buildIndex(opts.extra);                          // built-in index + extras
  return entries
    .map(function (e, i) { return { entry: e, score: scoreEntry(e, query), order: i }; })
    .filter(function (r) { return r.score > 0; })
    .sort(function (a, b) { return b.score - a.score || a.order - b.order; })
    .slice(0, limit)
    .map(function (r) {
      var out = {}; for (var k in r.entry) out[k] = r.entry[k];
      out.score = r.score; return out;
    });
}

/* ---------------- favorites / recents (pure list logic) ---------------- */
function sanitizeItem(item) {
  if (typeof item === 'string') item = { title: item, tab: 'home', query: item };
  if (!item || typeof item !== 'object') return null;
  var title = String(item.title || item.query || '').trim().slice(0, 120);
  var tab = String(item.tab || 'home').trim() || 'home';
  if (!title) return null;
  return {
    id: String(item.id || (tab + ':' + slug(title + (item.query && item.query !== title ? ' ' + item.query : '')))).slice(0, 160),
    tab: tab, title: title,
    query: item.query ? String(item.query).slice(0, 120) : undefined,
    inputId: item.inputId ? String(item.inputId) : undefined,
    ts: isFinite(+item.ts) && +item.ts > 0 ? +item.ts : 0
  };
}
function sanitizeList(raw, cap) {
  var seen = {}, out = [];
  (Array.isArray(raw) ? raw : []).forEach(function (x) {
    var s = sanitizeItem(x);
    if (s && !seen[s.id]) { seen[s.id] = 1; out.push(s); }
  });
  return out.slice(0, cap || FAV_CAP);
}
function addToList(list, item, cap, now) {
  var s = sanitizeItem(item);
  var base = sanitizeList(list, cap);
  if (!s) return base;
  s.ts = isFinite(+now) && +now > 0 ? +now : (s.ts || Date.now());
  return [s].concat(base.filter(function (x) { return x.id !== s.id; })).slice(0, cap);
}
function addFavorite(list, item, cap, now) { return addToList(list, item, cap || FAV_CAP, now); }
function addRecent(list, item, cap, now) { return addToList(list, item, cap || RECENT_CAP, now); }
function removeFromList(list, idOrItem) {
  var id = typeof idOrItem === 'string' ? idOrItem : (sanitizeItem(idOrItem) || {}).id;
  return sanitizeList(list, FAV_CAP).filter(function (x) { return x.id !== id; });
}
function isFavorite(list, idOrItem) {
  var id = typeof idOrItem === 'string' ? idOrItem : (sanitizeItem(idOrItem) || {}).id;
  return sanitizeList(list, FAV_CAP).some(function (x) { return x.id === id; });
}
function toggleFavorite(list, item, cap, now) {
  var s = sanitizeItem(item);
  if (!s) return { list: sanitizeList(list, cap || FAV_CAP), active: false };
  if (isFavorite(list, s.id)) return { list: removeFromList(list, s.id), active: false };
  return { list: addFavorite(list, s, cap, now), active: true };
}
/* legacy app.js mecano_recent = plain strings, cap 6 — import, don't clash */
function legacyRecentItems(raw) {
  return sanitizeList((Array.isArray(raw) ? raw : [])
    .filter(function (q) { return typeof q === 'string' && q.trim(); })
    .map(function (q) { return { id: 'search:' + slug(q), tab: 'home', title: q.trim(), query: q.trim() }; }), RECENT_CAP);
}

/* ---------------- guarded storage ---------------- */
function createStore(backing) {
  var memory = {};
  var ls = backing;
  if (ls === undefined) { try { ls = typeof localStorage !== 'undefined' ? localStorage : null; } catch (e) { ls = null; } }
  return {
    persistent: !!ls,
    get: function (key, fallback) {
      try {
        var raw = ls ? ls.getItem(key) : (key in memory ? memory[key] : null);
        return raw == null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try {
        var raw = JSON.stringify(value);
        if (ls) ls.setItem(key, raw); else memory[key] = raw;
        return true;
      } catch (e) { try { memory[key] = JSON.stringify(value); } catch (e2) {} return false; }
    },
    remove: function (key) {
      try { if (ls) ls.removeItem(key); } catch (e) {}
      delete memory[key];
    }
  };
}
var defaultStore = null;
function store() { if (!defaultStore) defaultStore = createStore(); return defaultStore; }
function loadFavorites(st) { return sanitizeList((st || store()).get(FAV_KEY, []), FAV_CAP); }
function saveFavorites(list, st) { var clean = sanitizeList(list, FAV_CAP); (st || store()).set(FAV_KEY, clean); return clean; }
function loadRecent(st) { return sanitizeList((st || store()).get(RECENT_KEY, []), RECENT_CAP); }
function saveRecent(list, st) { var clean = sanitizeList(list, RECENT_CAP); (st || store()).set(RECENT_KEY, clean); return clean; }
function toggleFavoriteStored(item, st) {
  var r = toggleFavorite(loadFavorites(st), item);
  saveFavorites(r.list, st); return r;
}
function recordRecent(item, st) { return saveRecent(addRecent(loadRecent(st), item), st); }
function clearFavorites(st) { (st || store()).remove(FAV_KEY); return []; }
function clearRecent(st) { (st || store()).remove(RECENT_KEY); return []; }

/* ---------------- share / copy a result ---------------- */
function buildShareText(result, url) {
  result = result || {};
  var title = String(result.title || 'MecanoData').trim().slice(0, 160);
  var body = Array.isArray(result.lines) ? result.lines.join('\n') : String(result.body || result.text || '');
  body = body.trim();
  if (body.length > 1500) body = body.slice(0, 1500).trim() + '…';
  var link = String(url || result.url || '').trim();
  if (link && result.tab && link.indexOf('#') < 0) link += '#tab=' + encodeURIComponent(result.tab);
  return ['🔧 ' + title, body, link].filter(Boolean).join('\n');
}
function copyText(text, env) {
  env = env || {};
  var nav = env.navigator || (typeof navigator !== 'undefined' ? navigator : null);
  var doc = env.document || (typeof document !== 'undefined' ? document : null);
  if (nav && nav.clipboard && nav.clipboard.writeText) {
    return nav.clipboard.writeText(String(text))
      .then(function () { return { ok: true, method: 'clipboard' }; })
      .catch(function () { return copyFallback(text, doc); });
  }
  return Promise.resolve(copyFallback(text, doc));
}
function copyFallback(text, doc) {
  if (!doc || !doc.createElement || !doc.body) return { ok: false, method: 'none' };
  try {
    var ta = doc.createElement('textarea');
    ta.value = String(text); ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    doc.body.appendChild(ta); ta.select();
    var ok = !!(doc.execCommand && doc.execCommand('copy'));
    doc.body.removeChild(ta);
    return { ok: ok, method: ok ? 'fallback' : 'none' };
  } catch (e) { return { ok: false, method: 'none' }; }
}
function shareResult(result, env) {
  env = env || {};
  var nav = env.navigator || (typeof navigator !== 'undefined' ? navigator : null);
  var loc = env.location || (typeof location !== 'undefined' ? location : null);
  var text = buildShareText(result, env.url || (loc ? loc.href : ''));
  if (nav && typeof nav.share === 'function') {
    return nav.share({ title: String((result || {}).title || 'MecanoData'), text: text })
      .then(function () { return { ok: true, method: 'share', text: text }; })
      .catch(function (e) {
        if (e && e.name === 'AbortError') return { ok: false, method: 'share', cancelled: true, text: text };
        return copyText(text, env).then(function (r) { r.text = text; return r; });
      });
  }
  return copyText(text, env).then(function (r) { r.text = text; return r; });
}

/* ---------------- print helper ----------------
   Classes: .ux2-no-print (never printed), .ux2-print-only (print only),
   .ux2-print-area (black-on-white block), body.ux2-printing (sheet mode,
   mirrors garage.js body.printing but with its own sheet element). */
var PRINT_CSS = [
  '.ux2-print-only{display:none!important}',
  '.ux2-print-sheet{display:none}',
  '@media print{',
  ' .ux2-no-print{display:none!important}',
  ' .ux2-print-only{display:block!important}',
  ' .ux2-print-area{background:#fff!important;color:#000!important;border-color:#999!important}',
  ' .ux2-print-area a{color:#000!important;text-decoration:none}',
  ' body.ux2-printing>*{display:none!important}',
  ' body.ux2-printing>.ux2-print-sheet{display:block!important;color:#000;background:#fff;',
  '   font-family:Arial,sans-serif;padding:24px;line-height:1.5;overflow-wrap:anywhere}',
  ' .ux2-print-sheet h1{font-size:22px;margin:0 0 6px}.ux2-print-sheet h2{font-size:18px;margin:14px 0 8px}',
  ' .ux2-print-sheet table{width:100%;border-collapse:collapse;margin:10px 0}',
  ' .ux2-print-sheet th,.ux2-print-sheet td{border:1px solid #999;padding:7px;text-align:left;font-size:14px;color:#000}',
  ' .ux2-print-sheet .small{font-size:12px;color:#333}',
  ' @page{size:A4;margin:14mm}',
  '}'
].join('\n');
var UI_CSS = [
  '.ux2{margin:10px 0}.ux2 input[type=search]{width:100%;padding:13px;border-radius:10px;',
  ' border:1px solid #33475c;background:#131c26;color:#fff;font-size:16px}',
  '.ux2-row{display:flex;gap:6px;align-items:stretch;margin:6px 0}',
  '.ux2-open{flex:1;min-height:48px;text-align:start;padding:10px 12px;border-radius:12px;',
  ' border:1px solid #33475c;background:#18222d;color:#e8eef4;font-size:15px;cursor:pointer}',
  '.ux2-star,.ux2-mini{min-width:48px;min-height:48px;border-radius:12px;border:1px solid #33475c;',
  ' background:#24384d;color:#e8eef4;font-size:16px;cursor:pointer;padding:8px 10px}',
  '.ux2-star[aria-pressed=true]{background:#713f12;border-color:#b45309}',
  '.ux2 h3{margin:14px 0 4px;font-size:16px}.ux2 .ux2-muted{color:#9db1c4;font-size:13px}',
  '.ux2-offline{position:static;background:#713f12;color:#fff;padding:12px 14px;',
  ' font-size:14px;line-height:1.45;text-align:center}',
  '.ux2-offline[hidden]{display:none!important}'
].join('\n');
function ensureStyles(doc) {
  doc = doc || (typeof document !== 'undefined' ? document : null);
  if (!doc || doc.getElementById('mecano-ux2-style')) return false;
  var style = doc.createElement('style');
  style.id = 'mecano-ux2-style';
  style.textContent = UI_CSS + '\n' + PRINT_CSS;
  (doc.head || doc.documentElement).appendChild(style);
  return true;
}
function printHtml(html, opts) {
  opts = opts || {};
  var doc = opts.document || (typeof document !== 'undefined' ? document : null);
  var win = opts.window || (typeof window !== 'undefined' ? window : null);
  if (!doc || !win || typeof win.print !== 'function') return false;
  ensureStyles(doc);
  var sheet = doc.getElementById('ux2PrintSheet');
  if (!sheet) {
    sheet = doc.createElement('div');
    sheet.id = 'ux2PrintSheet'; sheet.className = 'ux2-print-sheet';
    sheet.setAttribute('aria-hidden', 'true');
    doc.body.appendChild(sheet);
  }
  sheet.innerHTML = (opts.title ? '<h1>' + esc(opts.title) + '</h1>' : '') + String(html || '');
  doc.body.classList.add('ux2-printing');
  var done = function () { doc.body.classList.remove('ux2-printing'); };
  if (win.addEventListener) win.addEventListener('afterprint', done, { once: true });
  win.print();
  setTimeout(done, 1000); // fallback if afterprint never fires
  return true;
}
function printElement(el, opts) {
  if (!el) return false;
  var clone = el.cloneNode(true);
  clone.querySelectorAll('.ux2-no-print,button,input,select,textarea').forEach(function (n) { n.remove(); });
  return printHtml(clone.innerHTML, opts);
}
function printText(title, text, opts) {
  opts = opts || {}; opts.title = title;
  return printHtml('<pre style="white-space:pre-wrap;font:inherit">' + esc(text) + '</pre>', opts);
}

/* ---------------- offline notice ---------------- */
function offlineState(online, lang) {
  return online
    ? { online: true, show: false, text: t(lang, 'online') }
    : { online: false, show: true, text: t(lang, 'offline') };
}
function watchOffline(opts) {
  opts = opts || {};
  var doc = opts.document || (typeof document !== 'undefined' ? document : null);
  var win = opts.window || (typeof window !== 'undefined' ? window : null);
  var nav = opts.navigator || (typeof navigator !== 'undefined' ? navigator : null);
  if (!doc || !win || !doc.body) return { el: null, update: function () {}, destroy: function () {} };
  ensureStyles(doc);
  var el = doc.getElementById('ux2Offline');
  if (!el) {
    el = doc.createElement('div');
    el.id = 'ux2Offline'; el.className = 'ux2-offline ux2-no-print';
    el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
    doc.body.insertBefore(el, doc.body.firstChild);
  }
  function currentLang() {
    return opts.lang || (doc.documentElement && doc.documentElement.lang === 'ar' ? 'ar' : 'en');
  }
  function update() {
    var st = offlineState(!nav || nav.onLine !== false, currentLang());
    el.textContent = st.text; el.hidden = !st.show;
    if (opts.onChange) opts.onChange(st);
    return st;
  }
  win.addEventListener('online', update);
  win.addEventListener('offline', update);
  update();
  return {
    el: el, update: update,
    destroy: function () {
      win.removeEventListener('online', update);
      win.removeEventListener('offline', update);
      if (el.parentNode) el.parentNode.removeChild(el);
    }
  };
}

/* ---------------- DOM: open / render / buttons ---------------- */
function goTo(entry, opts) {
  opts = opts || {};
  var doc = opts.document || (typeof document !== 'undefined' ? document : null);
  var item = sanitizeItem(entry);
  if (!item) return false;
  recordRecent(item, opts.store);
  if (!doc) return false;
  var btn = doc.querySelector('[data-tab="' + item.tab + '"]');
  if (btn) btn.click();
  if (item.inputId && item.query) {
    var input = doc.getElementById(item.inputId);
    if (input) input.value = item.query; // prefill only — user presses search
  }
  try {
    doc.dispatchEvent(new CustomEvent('mecano:ux2-open', { detail: item }));
  } catch (e) {}
  if (opts.onOpen) opts.onOpen(item);
  return !!btn;
}
function itemAttrs(item) {
  var s = sanitizeItem(item) || {};
  return ' data-ux2-id="' + esc(s.id) + '" data-ux2-tab="' + esc(s.tab) +
    '" data-ux2-title="' + esc(s.title) + '"' +
    (s.query ? ' data-ux2-query="' + esc(s.query) + '"' : '') +
    (s.inputId ? ' data-ux2-input="' + esc(s.inputId) + '"' : '');
}
function favoriteButtonHtml(item, active, lang) {
  return '<button type="button" class="ux2-star ux2-no-print" data-ux2-fav' + itemAttrs(item) +
    ' aria-pressed="' + !!active + '" aria-label="' + esc(t(lang, 'favorites')) + '">' +
    (active ? '⭐' : '☆') + '</button>';
}
function shareButtonsHtml(item, lang) {
  return '<span class="ux2-no-print">' +
    '<button type="button" class="ux2-mini" data-ux2-share' + itemAttrs(item) + '>📤 ' + esc(t(lang, 'share')) + '</button> ' +
    '<button type="button" class="ux2-mini" data-ux2-copy' + itemAttrs(item) + '>📋 ' + esc(t(lang, 'copy')) + '</button></span>';
}
function itemFromDataset(d) {
  return sanitizeItem({ id: d.ux2Id, tab: d.ux2Tab, title: d.ux2Title, query: d.ux2Query, inputId: d.ux2Input });
}
/* Delegated star/share/copy handling for any root (incl. other tabs' cards).
   opts: {store, lang, onChange(list,active,item), resultText(el,item)->string} */
function bind(root, opts) {
  opts = opts || {};
  if (!root || root._ux2Bound) return false;
  root._ux2Bound = true;
  root.addEventListener('click', function (ev) {
    if (ev._ux2Handled) return; // nested binds (container + body) must not double-toggle
    var fav = ev.target.closest && ev.target.closest('[data-ux2-fav]');
    if (fav) {
      ev._ux2Handled = true;
      var item = itemFromDataset(fav.dataset);
      var r = toggleFavoriteStored(item, opts.store);
      fav.setAttribute('aria-pressed', String(r.active));
      fav.textContent = r.active ? '⭐' : '☆';
      if (opts.onChange) opts.onChange(r.list, r.active, item);
      return;
    }
    var share = ev.target.closest && ev.target.closest('[data-ux2-share],[data-ux2-copy]');
    if (share) {
      ev._ux2Handled = true;
      var it = itemFromDataset(share.dataset) || {};
      var card = share.closest('.card,section,article') || share.parentElement;
      var body = opts.resultText ? opts.resultText(card, it)
        : (card ? card.innerText.replace(/📤[^\n]*|📋[^\n]*/g, '').trim().slice(0, 1500) : '');
      var result = { title: it.title, tab: it.tab, body: body };
      var p = share.hasAttribute('data-ux2-share') ? shareResult(result) : copyText(buildShareText(result, typeof location !== 'undefined' ? location.href : ''));
      p.then(function (res) {
        var old = share.textContent;
        share.textContent = res.ok ? (res.method === 'share' ? '✅' : t(opts.lang, 'copied')) : t(opts.lang, 'copyFailed');
        setTimeout(function () { share.textContent = old; }, 1800);
      });
    }
  });
  return true;
}

function render(container, opts) {
  opts = opts || {};
  var doc = opts.document || (typeof document !== 'undefined' ? document : null);
  if (!container || !doc) return null;
  if (container._ux2Handle) { container._ux2Handle.refresh(); return container._ux2Handle; }
  ensureStyles(doc);
  var lang = langOf(opts.lang || (doc.documentElement && doc.documentElement.lang));
  container.classList.add('ux2');
  container.innerHTML =
    '<label class="ux2-muted">' + esc(t(lang, 'searchLabel')) +
    '<input type="search" data-ux2-search enterkeyhint="search" autocomplete="off" placeholder="' + esc(t(lang, 'search')) + '"></label>' +
    '<div data-ux2-results aria-live="polite"></div>' +
    '<h3>' + esc(t(lang, 'favorites')) + '</h3><div data-ux2-favs></div>' +
    '<h3>' + esc(t(lang, 'recent')) +
    ' <button type="button" class="ux2-mini ux2-no-print" data-ux2-clear-recent>' + esc(t(lang, 'clear')) + '</button></h3>' +
    '<div data-ux2-recents></div>';
  var input = container.querySelector('[data-ux2-search]');
  var resultsEl = container.querySelector('[data-ux2-results]');
  var favsEl = container.querySelector('[data-ux2-favs]');
  var recentsEl = container.querySelector('[data-ux2-recents]');

  function row(item, extra) {
    return '<div class="ux2-row"><button type="button" class="ux2-open" data-ux2-open' + itemAttrs(item) + '>' +
      esc(item.title) + '</button>' + (extra || '') + '</div>';
  }
  function paintLists() {
    var favs = loadFavorites(opts.store), recents = loadRecent(opts.store);
    favsEl.innerHTML = favs.length
      ? favs.map(function (f) { return row(f, favoriteButtonHtml(f, true, lang)); }).join('')
      : '<p class="ux2-muted">' + esc(t(lang, 'noFavorites')) + '</p>';
    recentsEl.innerHTML = recents.length
      ? recents.map(function (r) { return row(r, favoriteButtonHtml(r, isFavorite(favs, r.id), lang)); }).join('')
      : '<p class="ux2-muted">' + esc(t(lang, 'noRecent')) + '</p>';
  }
  function paintResults() {
    var q = input.value.trim();
    if (!q) { resultsEl.innerHTML = ''; return; }
    var favs = loadFavorites(opts.store);
    var hits = searchIndex(q, { limit: opts.limit || 12, extra: opts.extra });
    resultsEl.innerHTML = hits.length
      ? hits.map(function (h) { return row(h, favoriteButtonHtml(h, isFavorite(favs, h.id), lang)); }).join('')
      : '<p class="ux2-muted">' + esc(t(lang, 'noResults')) + '</p>';
  }
  input.addEventListener('input', paintResults);
  container.addEventListener('click', function (ev) {
    var open = ev.target.closest && ev.target.closest('[data-ux2-open]');
    if (open) { goTo(itemFromDataset(open.dataset), opts); paintLists(); return; }
    if (ev.target.closest && ev.target.closest('[data-ux2-clear-recent]')) {
      clearRecent(opts.store); paintLists();
    }
  });
  bind(container, { store: opts.store, lang: lang, onChange: function () { paintLists(); paintResults(); } });
  paintLists();
  container._ux2Handle = { refresh: function () { paintLists(); paintResults(); }, input: input };
  return container._ux2Handle;
}

function init(opts) {
  opts = opts || {};
  ensureStyles(opts.document);
  var offline = watchOffline(opts);
  var ui = opts.container ? render(opts.container, opts) : null;
  if (opts.bindRoot) bind(opts.bindRoot, opts);
  return { offline: offline, ui: ui };
}

/* Offline banner works even before init(); UI mounts only where told to. */
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { watchOffline(); });
  } else watchOffline();
}

var api = {
  FAV_KEY: FAV_KEY, RECENT_KEY: RECENT_KEY, FAV_CAP: FAV_CAP, RECENT_CAP: RECENT_CAP,
  STRINGS: STRINGS, INDEX: INDEX, PRINT_CSS: PRINT_CSS,
  normalizeText: normalizeText, tokenize: tokenize, slug: slug, esc: esc,
  sanitizeEntry: sanitizeEntry, buildIndex: buildIndex,
  scoreEntry: scoreEntry, searchIndex: searchIndex, search: searchIndex,
  sanitizeItem: sanitizeItem, sanitizeList: sanitizeList,
  addFavorite: addFavorite, removeFavorite: removeFromList, toggleFavorite: toggleFavorite,
  isFavorite: isFavorite, addRecent: addRecent, removeRecent: removeFromList,
  legacyRecentItems: legacyRecentItems,
  createStore: createStore, loadFavorites: loadFavorites, saveFavorites: saveFavorites,
  loadRecent: loadRecent, saveRecent: saveRecent, toggleFavoriteStored: toggleFavoriteStored,
  recordRecent: recordRecent, clearFavorites: clearFavorites, clearRecent: clearRecent,
  buildShareText: buildShareText, copyText: copyText, shareResult: shareResult,
  ensureStyles: ensureStyles, printHtml: printHtml, printElement: printElement, printText: printText,
  offlineState: offlineState, watchOffline: watchOffline,
  goTo: goTo, favoriteButtonHtml: favoriteButtonHtml, shareButtonsHtml: shareButtonsHtml,
  bind: bind, render: render, init: init
};
if (typeof window !== 'undefined') window.MecanoUx2 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
