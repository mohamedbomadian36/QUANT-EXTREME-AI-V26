'use strict';
/* MecanoData brakes20 (v20) — LOCAL ONLY, no network, nothing sent anywhere.
   🛑 Brakes & ABS/ESC pro generic guide (GENERIC — NOT OEM).
   Disc/pad wear, brake fluid, bleeding, EPB, ABS/ESC, fault themes
   and safety. Every value is GENERIC—VERIFY: minimum disc thickness,
   pad limits, fluid specification, bleeding order, EPB procedure,
   torques and test values only from the disc stamp / official manual
   for the exact car. Nothing here invents an OEM specification:
   disc/pad limits are user-entered values from the stamp/manual.
   State lives in localStorage key mecano_brakes20_v1 (this device only).
   Pure helpers first (tested in Node by test-brakes20.mjs); DOM rendering
   is defensive (guarded localStorage, esc() on all user text). */
(function () {

var BRAKES_KEY = 'mecano_brakes20_v1';
var GENERIC = 'GENERIC — NOT OEM';

function part(id, en, darija, note) {
  return { id: id, en: en, darija: darija, note: note };
}

/* ---------------- disc & pad wear ---------------- */

var WEAR = [
  part('wear-measure-disc', 'Measure disc thickness with a micrometer',
    'قيس سمك القرص بالميكرومتر',
    'GENERIC—VERIFY: measure the swept friction ring at several ' +
    'points around the disc, away from the outer lip and any deep ' +
    'groove; the lowest reading counts. A vernier caliper over a ' +
    'lip over-reads — use a micrometer (or caliper with spacers) ' +
    'and compare only with the minimum stamped on that disc / in ' +
    'the manual. This guide never supplies that minimum.'),
  part('wear-min-stamp', 'Minimum thickness is stamped on the disc',
    'الحد الأدنى للسمك مكتوب على القرص',
    'GENERIC—VERIFY: most discs carry a MIN TH / minimum-thickness ' +
    'stamp on the edge or hub face (often hard to read under rust). ' +
    'That stamped value, or the official manual for the exact car, ' +
    'is the only valid limit. If you cannot read it, the verdict ' +
    'is unknown — do not guess a number from another car.'),
  part('wear-lip', 'Outer lip / ridge on the disc edge',
    'حافة بارزة على جنب القرص',
    'GENERIC—VERIFY: an unworn ridge at the outer edge shows how ' +
    'much material the pad has removed, but lip height alone is ' +
    'not a pass/fail test. A heavy lip plus thickness near the ' +
    'stamped minimum, cracking, or deep scoring points to ' +
    'replacement; measure properly before deciding.'),
  part('wear-scoring', 'Scoring, grooves and rust bands',
    'خدوش وصدأ على سطح القرص',
    'GENERIC—VERIFY: light circular marks are normal; deep ' +
    'grooves, a rust band where the pad does not sweep, pitting ' +
    'or a pad-shaped rust imprint after standing all cut braking ' +
    'area and can cause judder/noise. Clean rust off the hub face ' +
    'and disc seat — a disc sitting on rust runs out of true.'),
  part('wear-runout', 'Disc runout (lateral wobble) concept',
    'اعوجاج القرص كيسبب اهتزاز',
    'GENERIC—VERIFY: runout is side-to-side wobble of the disc ' +
    'face, checked with a dial gauge on a clean, correctly seated ' +
    'disc with the wheel bolts torqued to the manual value. ' +
    'Excess runout knocks the pads back, varies disc thickness ' +
    'over time and is a classic judder cause. The allowed limit ' +
    'is manual-only — this guide gives no number.'),
  part('wear-thickness-variation', 'Thickness variation vs runout',
    'اختلاف السمك ماشي هو الاعوجاج',
    'GENERIC—VERIFY: pedal pulsation under braking is usually ' +
    'disc thickness variation (thick/thin spots around the ring), ' +
    'which often grows out of runout, uneven pad deposits or a ' +
    'sticking caliper — not simply a "warped disc". Measure ' +
    'thickness at many points and check caliper slide/piston ' +
    'freedom before condemning parts.'),
  part('wear-pad-measure', 'Measure pad friction material only',
    'قيس غير مادة الاحتكاك ديال البلاكيط',
    'GENERIC—VERIFY: pad thickness means friction material only, ' +
    'excluding the steel backing plate. Check inner and outer ' +
    'pads on both sides — the inner pad often wears faster and ' +
    'hides behind the caliper. Uneven inner/outer or left/right ' +
    'wear means find the cause (slides, piston, hose, EPB) ' +
    'before fitting new pads.'),
  part('wear-sensor-loop', 'Pad wear sensor — wire loop type',
    'حساس تآكل البلاكيط بسلك',
    'GENERIC—VERIFY: a wire embedded in the pad wears through / ' +
    'earths against the disc at the wear limit and lights the ' +
    'dash warning. The sensor is normally replaced with the pads; ' +
    'a warning with thick pads means check the sensor wire and ' +
    'connector for chafing or corrosion first.'),
  part('wear-sensor-contact', 'Pad wear sensor — contact / acoustic types',
    'حساس التآكل وأنواع أخرى ديال التنبيه',
    'GENERIC—VERIFY: some cars use a contact that must be renewed ' +
    'and the system reset per manual; others have a simple ' +
    'acoustic squeal shim that touches the disc when worn. No ' +
    'sensor at all is also common — then eyes and measurement on ' +
    'a service interval are the only warning.'),
  part('wear-axle-pairs', 'Replace pads/discs in axle pairs',
    'بدل البلاكيط والأقراص بجوج في نفس المحور',
    'GENERIC—VERIFY: pads and discs are replaced as an axle set ' +
    '(both sides together) with the same make/compound, so left ' +
    'and right brake evenly. One new side and one worn side is a ' +
    'pulling / imbalance risk. Follow the manual on whether new ' +
    'pads may go on serviceable used discs.'),
  part('wear-caliper-checks', 'Caliper, slides, boots and hoses while apart',
    'شوف الكاليبر والمنزلقات والخراطيم',
    'GENERIC—VERIFY: with pads out, check slide pins move freely, ' +
    'piston pushes back smoothly (EPB rules below), dust boots are ' +
    'intact, and flexi hoses are not cracked, chafed or ballooning ' +
    'under pedal pressure. A dragging caliper overheats one wheel ' +
    'and ruins new pads/discs quickly.'),
  part('wear-drum-note', 'Rear drums / drum-in-disc parking brake note',
    'فرامل الطبلة وفرامل اليد داخل القرص',
    'GENERIC—VERIFY: some cars still use rear drums, or a small ' +
    'drum inside the rear disc for the parking brake. Shoes, ' +
    'adjusters and return springs hide inside — a weak handbrake ' +
    'with good rear pads often lives in there. Strip, clean and ' +
    'adjust only per the manual for the exact car.')
];

/* ---------------- brake fluid (generic standard minima) ---------------- */

/* Generic FMVSS-style minimum boiling points, GENERIC — NOT OEM.
   The fluid specification for the exact car is on the reservoir
   cap / in the manual; a higher DOT number is not automatically
   an upgrade the maker allows. */
var FLUID_TABLE = [
  ['DOT3', 205, 140, 'glycol'],
  ['DOT4', 230, 155, 'glycol'],
  ['DOT5', 260, 180, 'silicone'],
  ['DOT5.1', 260, 180, 'glycol']
];

var FLUID_TYPES = FLUID_TABLE.map(function (row) {
  var code = row[0];
  return {
    id: 'fluid-' + code.toLowerCase().replace('.', '-'),
    code: code, dryC: row[1], wetC: row[2], base: row[3],
    en: code + ' — ' + row[3] + ', dry ≥' + row[1] + ' °C / wet ≥' +
      row[2] + ' °C (generic minima)',
    darija: 'زيت الفرامل ' + code + ' نقطة الغليان الجافة ' + row[1] +
      ' والرطبة ' + row[2] + ' درجة',
    note: 'GENERIC—VERIFY: generic minimum boiling points only. ' +
      (code === 'DOT5'
        ? 'DOT5 is silicone-based and must NEVER be mixed with ' +
          'glycol fluids (DOT3/DOT4/DOT5.1); it is not a drop-in ' +
          'upgrade for a normal car system.'
        : code + ' is glycol-based and hygroscopic (absorbs water). ' +
          'Use only the specification the cap/manual states for ' +
          'the exact car.') +
      ' Dry = fresh fluid, wet = fluid with absorbed water.'
  };
});

var FLUID = [
  part('fluid-spec-cap', 'Fluid specification — cap and manual first',
    'نوع زيت الفرامل من الغطاء والدليل',
    'GENERIC—VERIFY: the required specification is printed on the ' +
    'reservoir cap and in the manual (often a maker spec, not ' +
    'just a DOT number). Fill with that spec from a sealed ' +
    'container; do not assume DOT5.1 may replace DOT4, or the ' +
    'reverse, without the maker saying so.'),
  part('fluid-never-mix-dot5', 'Never mix DOT5 silicone with glycol fluid',
    'ما تخلطش DOT5 السيليكون مع الزيوت الأخرى',
    'GENERIC—VERIFY: DOT5 (silicone) and DOT3/DOT4/DOT5.1 (glycol) ' +
    'do not mix and the combination can damage seals and braking. ' +
    'DOT5.1 is glycol despite the similar name — the ".1" matters. ' +
    'If the wrong fluid went in, stop and follow the manual / ' +
    'maker procedure; do not just bleed and hope.'),
  part('fluid-hygroscopic', 'Glycol fluid is hygroscopic — it absorbs water',
    'زيت الفرامل كيمتص الماء مع الوقت',
    'GENERIC—VERIFY: DOT3/DOT4/DOT5.1 absorb moisture through ' +
    'hoses and the reservoir vent. Water lowers the boiling ' +
    'point (wet column in the table) and corrodes calipers, ABS ' +
    'valves and steel lines from inside. Dark colour alone does ' +
    'not measure water content.'),
  part('fluid-boiling', 'Boiling fluid = vapour = pedal to the floor',
    'غليان الزيت كيخلي الدواسة تهبط',
    'GENERIC—VERIFY: liquid brake fluid barely compresses; vapour ' +
    'bubbles from boiled, water-laden fluid compress easily, so ' +
    'the pedal goes long/soft exactly when brakes are hottest ' +
    '(long descent, repeated stops). This is why wet boiling ' +
    'point and change interval matter more than colour.'),
  part('fluid-interval', 'Change interval — generic guidance only',
    'تبديل زيت الفرامل كل مدة حسب الدليل',
    'GENERIC—VERIFY: many makers specify a fluid change about ' +
    'every 2 years (some test-and-change instead) — the manual ' +
    'for the exact car decides. Record the date; "topped up" is ' +
    'not "changed", because the old fluid stays in calipers and ' +
    'the ABS unit.'),
  part('fluid-tester', 'Fluid tester concept (boiling-point / water %)',
    'جهاز قياس ماء زيت الفرامل',
    'GENERIC—VERIFY: testers either heat a sample to find its ' +
    'boiling point or estimate water content electrically. Test ' +
    'at the reservoir and know its limit: reservoir fluid can look ' +
    'better than fluid at a hot caliper. Follow the tester and ' +
    'car maker criteria; when in doubt, change the fluid.'),
  part('fluid-level-drop', 'Falling level: pad wear or a leak?',
    'نقص مستوى الزيت: تآكل ولا تسريب',
    'GENERIC—VERIFY: level falls slowly as pads wear and pistons ' +
    'sit further out — check pad thickness before topping up, or ' +
    'new pads will push fluid out of the reservoir. A fast drop, ' +
    'a wet wheel/arch, or a warning lamp means find the leak; ' +
    'never just top up and send the car out.'),
  part('fluid-handling', 'Handling: paint, skin, sealed containers',
    'زيت الفرامل كيدمر الصباغة',
    'GENERIC—VERIFY: glycol fluid strips paint and irritates ' +
    'skin/eyes — wash spills off paintwork with water at once, ' +
    'wear eye protection, and only use fluid from a sealed ' +
    'container. An old open bottle has already absorbed water. ' +
    'Dispose of old fluid as chemical waste, never down a drain.')
];

/* ---------------- bleeding ---------------- */

var BLEEDING = [
  part('bleed-why', 'Why bleed: air compresses, fluid does not',
    'الهواء في النظام كيخلي الدواسة رخوة',
    'GENERIC—VERIFY: any air in the hydraulics makes a long, ' +
    'spongy pedal because air compresses under pressure. Bleeding ' +
    'pushes fluid through until only bubble-free fluid leaves ' +
    'each bleed nipple. If air keeps coming, find where it enters ' +
    '(loose union, master cylinder, caliper seal) instead of ' +
    'bleeding forever.'),
  part('bleed-order', 'Bleeding order concept — manual decides',
    'ترتيب تنفيس الفرامل من الدليل',
    'GENERIC—VERIFY: the classic concept is start at the wheel ' +
    'furthest from the master cylinder and work closer, but ' +
    'diagonal-split circuits and ABS units change the correct ' +
    'sequence on many cars. The order, and whether the engine / ' +
    'ignition state matters, is manual-only for the exact car.'),
  part('bleed-reservoir', 'Never let the reservoir run empty',
    'ما تخليش خزان الزيت يفرغ',
    'GENERIC—VERIFY: if the reservoir empties mid-bleed, air ' +
    'enters the master cylinder (and possibly the ABS pump) and ' +
    'you start again — sometimes with a scan-tool procedure. Top ' +
    'up between wheels, keep the cap area clean, and use only ' +
    'the specified fluid.'),
  part('bleed-two-person', 'Two-person pedal method concept',
    'طريقة التنفيس بجوج أشخاص',
    'GENERIC—VERIFY: helper presses and holds the pedal, nipple ' +
    'opens, fluid/air exits into a clear tube and jar, nipple ' +
    'closes before the pedal is released — repeat until clear. ' +
    'Never release the pedal with the nipple open. On old master ' +
    'cylinders, full pedal strokes can damage seals — another ' +
    'reason pressure/vacuum methods are often preferred.'),
  part('bleed-pressure', 'Pressure bleeding concept',
    'التنفيس بالضغط من الخزان',
    'GENERIC—VERIFY: a pressure bleeder pressurises the reservoir ' +
    'with fresh fluid so one person can open each nipple in turn. ' +
    'Use the pressure the tool/car maker allows — excess pressure ' +
    'can damage the reservoir or seals. Keep the bleeder supply ' +
    'full so it never pushes air.'),
  part('bleed-vacuum', 'Vacuum bleeding concept',
    'التنفيس بالشفط من صمام التنفيس',
    'GENERIC—VERIFY: a vacuum pump draws fluid out at the nipple. ' +
    'Bubbles in the tube may be air leaking past the nipple ' +
    'threads, not air in the system — seal threads per tool ' +
    'instructions and judge by pedal feel and bubble-free flow. ' +
    'Watch the reservoir level constantly.'),
  part('bleed-abs-pump', 'ABS pump bleeding may need a scan tool',
    'تنفيس مضخة ABS كيحتاج جهاز تشخيص',
    'GENERIC—VERIFY: air trapped in the ABS hydraulic unit often ' +
    'will not come out with wheel bleeding alone; many makers ' +
    'require a scan-tool routine that cycles the pump and valves ' +
    'while bleeding. If the pedal stays spongy after a correct ' +
    'wheel bleed, suspect ABS air and follow the manual routine ' +
    '— do not keep pumping the pedal.'),
  part('bleed-nipples', 'Bleed nipples: seized, snapped, dust caps',
    'صمامات التنفيس والصدأ',
    'GENERIC—VERIFY: soak corroded nipples, use the correct ' +
    'spanner size and steady force — a snapped nipple turns a ' +
    'fluid change into a caliper job. Refit dust caps afterwards; ' +
    'an open nipple bore fills with road dirt and seizes solid. ' +
    'Close to the manual torque feel: snug, not forced.'),
  part('bleed-after-work', 'Bleed after opening the hydraulics',
    'نفس النظام بعد أي فتح للهيدروليك',
    'GENERIC—VERIFY: opening a caliper, hose, pipe or master ' +
    'cylinder admits air — bleed the affected circuit (often the ' +
    'whole system) afterwards and prove a firm pedal before any ' +
    'road test. Clamping a flexi hose to limit fluid loss can ' +
    'damage it internally; only clamp where the manual allows.')
];

/* ---------------- EPB & piston wind-back ---------------- */

var EPB = [
  part('epb-service-mode', 'EPB service mode before rear pad work',
    'وضع الصيانة لفرامل اليد الكهربائية',
    'GENERIC—VERIFY: electric parking brake calipers must be put ' +
    'into service/maintenance mode (scan tool, or a maker button ' +
    'sequence) before pads are removed, so the motor winds the ' +
    'piston back. Forcing a piston against an EPB mechanism can ' +
    'destroy the caliper. The exact procedure is manual-only.'),
  part('epb-never-force', 'Never force an EPB piston',
    'ما تفرضش على مكبس فرامل اليد الكهربائية',
    'GENERIC—VERIFY: if an EPB piston will not retract in service ' +
    'mode, stop: check power, connector, motor and fault codes ' +
    'instead of bigger tools. Some designs allow manual wind-back ' +
    'only by a stated method; guessing the method breaks gears ' +
    'and thrust bearings inside the caliper.'),
  part('epb-after-pads', 'After EPB pads: exit service mode, prove holding',
    'بعد تبديل البلاكيط جرب فرامل اليد',
    'GENERIC—VERIFY: exit service mode per manual, let the system ' +
    're-apply/re-learn, pump the foot pedal to seat pads first ' +
    'where the procedure says so, then prove the parking brake ' +
    'holds and releases on both sides with no warning lamp. ' +
    'One-sided holding means one side is not working.'),
  part('epb-battery', 'EPB, battery voltage and jump-start caution',
    'فرامل اليد الكهربائية والبطارية',
    'GENERIC—VERIFY: EPB motors draw real current and low system ' +
    'voltage can leave a brake applied or half-applied. Keep the ' +
    'battery supported during EPB work where the manual requires ' +
    'it, and know the maker emergency-release procedure before ' +
    'you need it — it is manual-only.'),
  part('epb-cable-type', 'Cable-pull EPB (motor pulls cables) concept',
    'فرامل يد كهربائية بالكابلات',
    'GENERIC—VERIFY: not every EPB is caliper-motor: some use one ' +
    'motor unit pulling conventional cables to drum or caliper ' +
    'mechanisms. Pad/shoe work, cable adjustment and service ' +
    'mode differ completely between the two designs — identify ' +
    'which is fitted before touching anything.'),
  part('windback-screw', 'Screw wind-back rear pistons (manual handbrake)',
    'مكبس خلفي كيتلف باش يرجع',
    'GENERIC—VERIFY: many rear calipers with a cable handbrake ' +
    'have pistons that must be wound back with rotation (correct ' +
    'direction and tool per manual) while pressing — pushing ' +
    'straight in damages the internal screw mechanism. Front ' +
    'pistons normally push straight back; verify, do not assume.'),
  part('windback-reservoir', 'Pushing pistons back raises fluid level',
    'رجوع المكابس كيطلع مستوى الزيت',
    'GENERIC—VERIFY: retracting pistons for thick new pads pushes ' +
    'fluid back to the reservoir. If it was topped up with worn ' +
    'pads, it can overflow onto paintwork — draw off excess with ' +
    'a clean syringe first, and check the fluid condition while ' +
    'you are there.'),
  part('epb-auto-hold', 'Auto-hold vs parking brake — different jobs',
    'الثبات التلقائي ماشي هو فرامل اليد',
    'GENERIC—VERIFY: auto-hold / hill-hold usually holds hydraulic ' +
    'pressure (or applies EPB after a time) for traffic stops; ' +
    'the parking brake is the mechanical lock for parking. A ' +
    'car that holds on auto-hold but rolls on EPB still has a ' +
    'parking-brake fault to fix.')
];

/* ---------------- ABS / ESC ---------------- */

var ABS_ESC = [
  part('abs-purpose', 'ABS purpose: steer while braking hard',
    'ABS كيخليك توجه الطوموبيل وانت كتفرمل',
    'GENERIC—VERIFY: ABS prevents wheel lock under hard braking ' +
    'so the tyres keep some grip and steering. It does not ' +
    'shorten every stop (loose gravel/snow can differ) and it ' +
    'cannot create grip the tyres do not have. Pedal pulsation ' +
    'and pump noise during an ABS stop are normally the system ' +
    'working.'),
  part('abs-sensor-passive', 'Passive wheel-speed sensor (inductive)',
    'حساس سرعة العجلة السلبي',
    'GENERIC—VERIFY: a coil and magnet watching a toothed tone ' +
    'ring; output is an AC signal whose voltage/frequency rise ' +
    'with wheel speed, and it cannot read standstill or ' +
    'direction. Typical checks: resistance and AC output while ' +
    'spinning the wheel, air gap, damaged teeth, metal debris on ' +
    'the tip — values are manual-only.'),
  part('abs-sensor-active', 'Active wheel-speed sensor (Hall / MR)',
    'حساس سرعة العجلة النشط',
    'GENERIC—VERIFY: a powered electronic sensor reading a ' +
    'magnetic encoder ring (often in the wheel bearing seal); ' +
    'output is a digital square wave, readable down to near-zero ' +
    'speed, sometimes with direction. It needs its supply/earth; ' +
    'a bearing fitted the wrong way round puts the encoder away ' +
    'from the sensor and kills the signal.'),
  part('abs-tone-ring', 'Tone ring / encoder ring faults',
    'حلقة الأسنان ولا الحلقة المغناطيسية',
    'GENERIC—VERIFY: cracked, corroded or missing-tooth tone ' +
    'rings and damaged magnetic encoders cause dropouts at a ' +
    'certain wheel position/speed — classic low-speed ABS ' +
    'activation just before stopping. Inspect the ring, not only ' +
    'the sensor; rust swelling under a ring can crack it.'),
  part('abs-air-gap', 'Sensor air gap and mounting',
    'المسافة بين الحساس والحلقة',
    'GENERIC—VERIFY: rust under the sensor flange, a bent ' +
    'bracket, or the wrong sensor length changes the air gap and ' +
    'weakens/erraticises the signal. Clean the seat, seat the ' +
    'sensor fully, route the cable away from moving/hot parts, ' +
    'and torque the bolt per manual — a loose sensor is an ' +
    'intermittent fault.'),
  part('abs-hydraulic-unit', 'ABS pump / valve block (hydraulic unit)',
    'مضخة وصمامات ABS',
    'GENERIC—VERIFY: the hydraulic unit holds a pump, accumulator ' +
    'effect and inlet/outlet valves per wheel that hold, release ' +
    'and re-apply pressure many times per second. Internal valve ' +
    'or pump faults, and air/contamination inside, need maker ' +
    'diagnosis; opening hydraulics on it usually means a ' +
    'scan-tool bleed afterwards.'),
  part('abs-esc', 'ESC / ESP stability control concept',
    'نظام الثبات ESC كيصحح الانزلاق',
    'GENERIC—VERIFY: ESC compares steering angle, yaw rate, ' +
    'lateral acceleration and wheel speeds, then brakes ' +
    'individual wheels (and may cut engine torque) to stop a ' +
    'skid developing. It needs correct tyre sizes, alignment and ' +
    'steering-angle calibration after related work — wrong sizes ' +
    'or a mis-centred steering wheel can upset it.'),
  part('abs-brake-assist', 'Brake assist concept',
    'مساعدة الفرامل في الطوارئ',
    'GENERIC—VERIFY: brake assist detects a panic pedal ' +
    'application (speed/force of pedal movement) and applies ' +
    'full braking pressure faster than most drivers do. A pedal ' +
    'that suddenly goes hard-then-strong in an emergency stop ' +
    'may be assist working, not a fault — verify with fault ' +
    'codes and the manual description.'),
  part('abs-hill-hold', 'Hill hold / hill-start assist concept',
    'مساعدة الانطلاق في العقبة',
    'GENERIC—VERIFY: hill hold keeps brake pressure for a short ' +
    'time after the pedal is released on a slope, giving time to ' +
    'move to the accelerator. It depends on incline/yaw sensing ' +
    'and correct clutch/gear signals; it is a convenience, not a ' +
    'parking brake — never rely on it to park.'),
  part('abs-ebd', 'EBD electronic brake-force distribution concept',
    'توزيع قوة الفرامل إلكترونيا',
    'GENERIC—VERIFY: EBD uses the ABS hardware to balance front/' +
    'rear braking with load, replacing the old mechanical ' +
    'proportioning valve on many cars. Rear wheels locking early, ' +
    'or an ABS/EBD warning, can mean the distribution is in a ' +
    'fallback mode — treat the warning lamp as a brake fault, ' +
    'not just an electronics fault.'),
  part('abs-fault-one-wheel', 'Fault theme: one wheel speed drops out',
    'سرعة عجلة وحدة كتختفي',
    'GENERIC—VERIFY: live-data road test: one wheel reading ' +
    'dropping to zero, spiking, or lagging the others points to ' +
    'that corner — sensor, ring/encoder, wiring flexing with ' +
    'steering/suspension, connector water, or bearing play ' +
    'changing the gap. Compare all four at steady speed before ' +
    'replacing anything.'),
  part('abs-fault-implausible', 'Fault theme: implausible signal / tyre sizes',
    'إشارة غير منطقية ولا مقاسات مختلفة',
    'GENERIC—VERIFY: mismatched tyre sizes, one very worn tyre, ' +
    'or a space-saver spare make wheel speeds disagree and can ' +
    'log implausibility faults or upset ESC. Check sizes, ' +
    'pressures and tread depths first — it is the cheapest ' +
    '"sensor fault" there is. Clear codes only after the cause ' +
    'is fixed, then road-test.'),
  part('abs-warning-lamp', 'ABS/ESC warning lamp = diagnose, do not ignore',
    'ضوء ABS يعني خاص التشخيص',
    'GENERIC—VERIFY: with the lamp on, ABS/ESC assistance is ' +
    'usually disabled while basic hydraulic braking remains — ' +
    'but some faults (EBD, fluid level, EPB) affect basic ' +
    'braking too. Read codes, check fluid level and all four ' +
    'wheel-speed live data, and tell the driver plainly what is ' +
    'and is not working.')
];

/* ---------------- fault checklist ---------------- */

function fault(id, en, darija, cause, next) {
  return { id: id, en: en, darija: darija, cause: cause, next: next };
}

var FAULTS = [
  fault('fault-soft-pedal', 'Soft / spongy pedal, long travel',
    'دواسة رخوة ومسافة طويلة',
    'Likely air in the hydraulics, boiled/wet fluid, a ballooning ' +
    'flexi hose, or pads knocked back by runout/bearing play ' +
    '(generic).',
    'Check fluid level/condition, bleed correctly (ABS routine if ' +
    'needed), watch hoses under pressure, check runout and bearing ' +
    'play; prove a firm pedal before road test.'),
  fault('fault-pedal-sinks', 'Pedal slowly sinks under steady pressure',
    'الدواسة كتهبط بشوية تحت الضغط',
    'Likely master-cylinder internal seal bypass, or an external ' +
    'leak somewhere in the circuit (generic). This is a ' +
    'do-not-drive fault until proven otherwise.',
    'Hold pressure and inspect every union, hose, caliper and the ' +
    'master cylinder/servo area for fluid; if no external leak, ' +
    'suspect the master cylinder per manual tests.'),
  fault('fault-pulling', 'Pulling to one side under braking',
    'الطوموبيل كتجر لجهة وحدة في الفرملة',
    'Likely one caliper/piston/slide seized or lazy, a blocked or ' +
    'collapsed hose, contaminated pads on one side, or tyre/' +
    'alignment causes that braking exposes (generic).',
    'Compare pad wear and disc temperature side to side, check ' +
    'slides/pistons/hoses, swap-check tyres/pressures; fix the ' +
    'cause and replace contaminated pads as an axle set.'),
  fault('fault-judder', 'Judder / vibration / pedal pulsation braking',
    'اهتزاز في الفرملة والدواسة كتنبض',
    'Likely disc thickness variation, runout from rust under the ' +
    'disc/hub, uneven pad deposits, or a sticking caliper ' +
    'overheating one disc (generic). Wheel imbalance usually ' +
    'vibrates without braking too.',
    'Measure disc thickness around the ring and runout on a clean ' +
    'seat, check caliper freedom and hub face; do not just fit ' +
    'new discs onto a dirty hub.'),
  fault('fault-squeal', 'Squeal / squeak when braking lightly',
    'صفير في الفرملة الخفيفة',
    'Likely pad vibration: worn pads near the acoustic shim, ' +
    'missing/damaged anti-squeal shims or clips, glazed pads, or ' +
    'dry pad contact points (generic).',
    'Inspect pad thickness and hardware; refit correct shims/' +
    'clips and lubricate only the points the manual specifies — ' +
    'never friction faces or disc.'),
  fault('fault-grinding', 'Grinding / metal-on-metal noise',
    'صوت طحن المعدن على المعدن',
    'Likely pads worn through to the backing plate, a stone ' +
    'trapped against the disc, or a bent dust shield touching ' +
    'the disc (generic). Stop driving on worn-through pads — ' +
    'the disc is being destroyed.',
    'Strip and inspect both sides of the axle; expect discs as ' +
    'well as pads if backing plates have scored them; find why ' +
    'the wear warning did not happen.'),
  fault('fault-dragging', 'Dragging brake / one hot wheel',
    'عجلة سخونة والفرملة شادة',
    'Likely seized caliper piston/slides, EPB or handbrake not ' +
    'releasing, a hose acting as a one-way valve, or no pedal ' +
    'free play / servo pushrod issue holding pressure (generic).',
    'Compare wheel temperatures after a gentle drive, jack up and ' +
    'check each wheel spins free, crack a bleed nipple to test ' +
    'for trapped pressure per manual; fix before heat ruins ' +
    'bearings, fluid and pads.'),
  fault('fault-handbrake-weak', 'Handbrake / EPB weak, lever travel long',
    'فرامل اليد ضعيفة',
    'Likely stretched/seized cables, worn drum shoes or ' +
    'drum-in-disc shoes, seized caliper handbrake mechanism, or ' +
    'EPB fault on one side (generic).',
    'Prove each rear wheel holds and releases; inspect cables, ' +
    'shoes/adjusters and caliper mechanisms; adjust only per ' +
    'manual after the friction parts are serviceable.'),
  fault('fault-hard-pedal', 'Hard pedal, poor stopping, high effort',
    'دواسة قاصحة والفرملة ضعيفة',
    'Likely servo assistance lost (vacuum hose/pump, servo, ' +
    'check valve) or glazed/contaminated pads (generic). ' +
    'Stopping distances grow a lot without assistance.',
    'Test servo function per manual (pedal feel engine off vs ' +
    'started), inspect vacuum supply; warn the driver plainly ' +
    'until assistance is restored.'),
  fault('fault-warning-lamps', 'Brake / ABS / ESC warning lamp on',
    'ضوء تحذير الفرامل ولا ABS شاعل',
    'Could be fluid level, pad wear, EPB, ABS/ESC sensor or ' +
    'hydraulic fault — the lamp alone does not say which ' +
    '(generic). Red brake lamp: treat as basic-brake fault.',
    'Check fluid level and leaks first, then read fault codes ' +
    'and wheel-speed live data; do not clear codes and hope.')
];

/* ---------------- checklist ---------------- */

function check(id, en, darija) {
  return { id: id, en: en, darija: darija };
}

var CHECKS = [
  check('check-pedal-firm', 'Pedal firm, travel normal, does not sink',
    'الدواسة قاصحة وما كتهبطش'),
  check('check-fluid-level', 'Fluid level/spec checked, cap seal sound',
    'مستوى ونوع الزيت متشافين'),
  check('check-pads-measured', 'Pad friction thickness measured, inner+outer',
    'سمك البلاكيط مقاس من الداخل والخارج'),
  check('check-discs-measured', 'Disc thickness vs stamped/manual minimum',
    'سمك القرص مقارن مع الحد المكتوب'),
  check('check-axle-pairs', 'Pads/discs replaced in axle pairs, same type',
    'التبديل بجوج في نفس المحور'),
  check('check-calipers-free', 'Pistons, slides, boots, hoses checked free',
    'الكاليبر والمنزلقات والخراطيم سليمين'),
  check('check-epb-mode', 'EPB service mode used and exited correctly',
    'وضع صيانة فرامل اليد مستعمل صح'),
  check('check-bleed-done', 'Bled bubble-free, reservoir never emptied',
    'التنفيس سالا بلا هواء'),
  check('check-handbrake-holds', 'Parking brake holds + releases both sides',
    'فرامل اليد شادة وكتطلق من الجوج'),
  check('check-lamps-out', 'Brake/ABS/ESC lamps out, codes checked',
    'أضواء التحذير طافية'),
  check('check-wheel-torque', 'Wheel torque to manual Nm, star pattern',
    'براغي العجلة بعزم الدليل'),
  check('check-road-test', 'Road test done: straight, quiet, no judder',
    'تجربة الطريق سالات بلا مشاكل')
];

/* ---------------- safety ---------------- */

var SAFETY = [
  { id: 'safety-generic', darija: 'الحدود والنوع غير من القرص والدليل الرسمي',
    en: 'Minimum disc thickness, pad limits, fluid spec, bleed ' +
      'order, EPB procedure and torques only from the disc stamp / ' +
      'official manual for the exact car — this guide is ' +
      'GENERIC—VERIFY, not OEM.' },
  { id: 'safety-dust', darija: 'غبار الفرامل خطير على الرئة',
    en: 'Brake dust is harmful: never blow it out with an airline. ' +
      'Use brake cleaner / wet methods and extraction, wear a ' +
      'mask, and treat old dust as potentially asbestos-containing ' +
      'on very old vehicles (GENERIC—VERIFY local rules).' },
  { id: 'safety-hot', darija: 'الفرامل كتسخن بزاف ما تلمسهاش',
    en: 'Brakes get extremely hot in use — do not touch discs, ' +
      'pads or calipers after driving, and keep flammable cleaner ' +
      'away from hot parts. A dragging brake can boil fluid and ' +
      'cook a wheel bearing.' },
  { id: 'safety-support', darija: 'سند الطوموبيل مزيان قبل ما تخدم',
    en: 'Support the car properly on stands on solid ground, ' +
      'wheels chocked, never rely on a jack alone. Release the ' +
      'parking brake only when the car is secured and the job ' +
      'requires it.' },
  { id: 'safety-pedal-before-move', darija: 'ضغط الدواسة قبل ما تحرك الطوموبيل',
    en: 'After any pad/caliper work, pump the pedal until firm ' +
      'BEFORE moving the car — the first pedal press after ' +
      'pushing pistons back can go to the floor with almost no ' +
      'braking.' },
  { id: 'safety-bedding', darija: 'تليين البلاكيط الجداد بشوية',
    en: 'Bedding-in (GENERIC—VERIFY pad maker instructions): new ' +
      'pads/discs need gentle, progressive stops to lay an even ' +
      'transfer film; avoid hard stops and holding the pedal down ' +
      'on hot new brakes at a standstill, which can imprint the ' +
      'disc and cause judder.' },
  { id: 'safety-road-test', darija: 'جرب الفرامل في بلاصة آمنة',
    en: 'Road-test in a safe place: gentle stops first, check it ' +
      'pulls straight, no judder, grinding or warning lamps, then ' +
      'firmer stops. Recheck fluid level and wheel torque per ' +
      'manual after the test.' },
  { id: 'safety-do-not-drive', darija: 'دواسة كتهبط ولا تسريب يعني ما تسوقش',
    en: 'Sinking pedal, fluid leak, red brake warning, grinding ' +
      'metal-on-metal or a dragging overheating wheel = do not ' +
      'drive until fixed. Tell the driver plainly; a short tow ' +
      'is cheaper than a crash.' }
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

/* speedMs(speedKmh) -> m/s, null for junk/out of range. */
function speedMs(speedKmh) {
  var v = parseNum(speedKmh);
  if (v == null || v < 0 || v > 400) return null;
  return round2(v / 3.6);
}

/* reactionDistanceM(speedKmh, reactionS): distance travelled at
   constant speed during the reaction time. Generic physics only. */
function reactionDistanceM(speedKmh, reactionS) {
  var v = parseNum(speedKmh), r = parseNum(reactionS);
  if (v == null || r == null) return null;
  if (v < 0 || v > 400 || r < 0 || r > 10) return null;
  return round1((v / 3.6) * r);
}

/* brakingDistanceM(speedKmh, decelMs2): v^2 / (2a), constant
   deceleration to a stop. Real stops vary with tyres, surface,
   gradient, load and brake condition — GENERIC—VERIFY. */
function brakingDistanceM(speedKmh, decelMs2) {
  var v = parseNum(speedKmh), a = parseNum(decelMs2);
  if (v == null || a == null) return null;
  if (v < 0 || v > 400 || a <= 0 || a > 20) return null;
  var ms = v / 3.6;
  return round1((ms * ms) / (2 * a));
}

/* stoppingDistanceM(speedKmh, reactionS, decelMs2) -> total metres
   (reaction + braking), rounded to 0.1 m, null for invalid input.
   reactionS defaults to 1 s and decelMs2 to 7 m/s^2 ONLY when
   omitted (undefined) as generic illustrations; an explicit junk
   value returns null. Never throws. */
function stoppingDistanceM(speedKmh, reactionS, decelMs2) {
  var b = stoppingBreakdown(speedKmh, reactionS, decelMs2);
  return b ? b.totalM : null;
}

function stoppingBreakdown(speedKmh, reactionS, decelMs2) {
  var v = parseNum(speedKmh);
  var r = reactionS === undefined ? 1 : parseNum(reactionS);
  var a = decelMs2 === undefined ? 7 : parseNum(decelMs2);
  if (v == null || r == null || a == null) return null;
  if (v < 0 || v > 400 || r < 0 || r > 10 || a <= 0 || a > 20) return null;
  var ms = v / 3.6;
  var reactionM = ms * r;
  var brakingM = (ms * ms) / (2 * a);
  return {
    speedKmh: v, speedMs: round2(ms),
    reactionS: r, decelMs2: a,
    reactionM: round1(reactionM),
    brakingM: round1(brakingM),
    totalM: round1(reactionM + brakingM),
    note: 'GENERIC—VERIFY: constant-deceleration physics only. ' +
      'Real stopping distance depends on tyres, surface, weather, ' +
      'gradient, load and brake condition.'
  };
}

/* padWearPct(newMm, nowMm, minMm) -> % of usable friction material
   used, 0..100, using ONLY user-entered new/min values (manual /
   pad maker). Null for junk, new<=min, or now>new (measurement
   error). now below min clamps to 100. */
function padWearPct(newMm, nowMm, minMm) {
  var n = parseNum(newMm), now = parseNum(nowMm), min = parseNum(minMm);
  if (n == null || now == null || min == null) return null;
  if (n <= 0 || n > 40 || now < 0 || now > 40 || min < 0 || min > 40) return null;
  if (n <= min || now > n) return null;
  var pct = (n - now) / (n - min) * 100;
  if (pct < 0) pct = 0;
  if (pct > 100) pct = 100;
  return round1(pct);
}

function padRemainingPct(newMm, nowMm, minMm) {
  var used = padWearPct(newMm, nowMm, minMm);
  return used == null ? null : round1(100 - used);
}

/* discVerdict(measuredMm, minMm) -> {code, label, marginMm}
   code: 'ok' | 'replace' | 'unknown'. minMm is the user-entered
   stamped/manual minimum — never invented here. At or below the
   minimum = replace. Missing/junk input = unknown. */
function discVerdict(measuredMm, minMm) {
  var m = parseNum(measuredMm), min = parseNum(minMm);
  if (m == null || min == null || m <= 0 || m > 80 || min <= 0 || min > 80) {
    return { code: 'unknown', marginMm: null,
      label: '— enter measured thickness AND the minimum stamped ' +
        'on the disc / in the manual (GENERIC—VERIFY)' };
  }
  var margin = round2(m - min);
  if (m <= min) {
    return { code: 'replace', marginMm: margin,
      label: 'At/below the entered minimum (' + margin +
        ' mm margin) — replace discs (axle pair) and pads per ' +
        'manual (GENERIC—VERIFY)' };
  }
  return { code: 'ok', marginMm: margin,
    label: 'Above the entered minimum by ' + margin +
      ' mm — still check scoring, lip, runout, cracking and ' +
      'pad condition (GENERIC—VERIFY)' };
}

function discMarginMm(measuredMm, minMm) {
  return discVerdict(measuredMm, minMm).marginMm;
}

/* fluidBoiling(type) -> generic table row copy or null.
   Accepts 'DOT4', 'dot 4', 'DOT 5.1', '5.1', 'DOT5' etc. */
function normalizeFluidCode(type) {
  if (type == null) return null;
  var s = String(type).trim().toUpperCase().replace(/[\s_-]+/g, '');
  if (s.indexOf('DOT') === 0) s = s.slice(3);
  if (s === '3') return 'DOT3';
  if (s === '4') return 'DOT4';
  if (s === '5') return 'DOT5';
  if (s === '5.1' || s === '51') return 'DOT5.1';
  return null;
}

var FLUID_BY_CODE = {};
FLUID_TYPES.forEach(function (f) { FLUID_BY_CODE[f.code] = f; });

function fluidBoiling(type) {
  var code = normalizeFluidCode(type);
  if (!code || !FLUID_BY_CODE[code]) return null;
  var f = FLUID_BY_CODE[code];
  return {
    id: f.id, code: f.code, base: f.base,
    dryC: f.dryC, wetC: f.wetC,
    en: f.en, darija: f.darija, note: f.note,
    generic: GENERIC
  };
}

/* fluidBoilingC(type, 'dry'|'wet') -> °C generic minimum or null. */
function fluidBoilingC(type, kind) {
  var f = fluidBoiling(type);
  if (!f) return null;
  var k = cleanText(kind, 10).toLowerCase();
  if (k === 'dry') return f.dryC;
  if (k === 'wet') return f.wetC;
  return null;
}

/* fluidMixVerdict(a, b): silicone vs glycol is the hard rule;
   glycol-to-glycol still needs the maker specification. */
function fluidMixVerdict(a, b) {
  var fa = fluidBoiling(a), fb = fluidBoiling(b);
  if (!fa || !fb) {
    return { code: 'unknown',
      label: '— enter both fluid types (GENERIC—VERIFY)' };
  }
  if (fa.code === fb.code) {
    return { code: 'same',
      label: 'Same type (' + fa.code + ') — still use fresh fluid ' +
        'from a sealed container, spec per cap/manual ' +
        '(GENERIC—VERIFY)' };
  }
  if (fa.base !== fb.base) {
    return { code: 'never-mix',
      label: 'NEVER MIX: ' + fa.code + ' (' + fa.base + ') with ' +
        fb.code + ' (' + fb.base + ') — stop and follow the ' +
        'maker procedure (GENERIC—VERIFY)' };
  }
  return { code: 'verify-spec',
    label: fa.code + ' and ' + fb.code + ' are both glycol, but ' +
      'only mix/use what the cap/manual specification allows for ' +
      'the exact car (GENERIC—VERIFY)' };
}

/* brakeForceSplit(totalForceN, frontPct) -> {frontN, rearN, ...}
   Concept math only: how a total braking force divides at a given
   front share. The real split is set by the maker / EBD and load
   transfer — GENERIC—VERIFY, never adjust by this calculator. */
function brakeForceSplit(totalForceN, frontPct) {
  var total = parseNum(totalForceN), pct = parseNum(frontPct);
  if (total == null || pct == null) return null;
  if (total < 0 || total > 1000000 || pct < 0 || pct > 100) return null;
  var frontN = round1(total * pct / 100);
  return {
    totalN: round1(total), frontPct: round1(pct),
    rearPct: round1(100 - pct),
    frontN: frontN, rearN: round1(total - frontN),
    note: 'GENERIC—VERIFY: concept split only. Real front/rear ' +
      'balance is set by the maker and EBD/ABS with load transfer ' +
      'under braking — not adjustable from this number.'
  };
}

/* axleSplitPct(frontN, rearN) -> {frontPct, rearPct} or null. */
function axleSplitPct(frontN, rearN) {
  var f = parseNum(frontN), r = parseNum(rearN);
  if (f == null || r == null || f < 0 || r < 0) return null;
  var total = f + r;
  if (total <= 0) return null;
  var frontPct = round1(f / total * 100);
  return { frontPct: frontPct, rearPct: round1(100 - frontPct) };
}

/* ---------------- state (local only) ---------------- */

var CHECK_BY_ID = {};
CHECKS.forEach(function (c) { CHECK_BY_ID[c.id] = c; });

function emptyState() {
  return {
    version: 1,
    speedKmh: null, reactionS: null, decelMs2: null,
    padNewMm: null, padNowMm: null, padMinMm: null,
    discMeasuredMm: null, discMinMm: null,
    fluidType: '', frontPct: null, totalForceN: null,
    checks: {}, notes: ''
  };
}

function cleanRange(v, lo, hi) {
  var n = parseNum(v);
  if (n == null || n < lo || n > hi) return null;
  return round2(n);
}

function cleanFluid(v) {
  var code = normalizeFluidCode(v);
  return code || '';
}

function sanitizeState(raw) {
  var out = emptyState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  out.speedKmh = cleanRange(raw.speedKmh, 0, 400);
  out.reactionS = cleanRange(raw.reactionS, 0, 10);
  out.decelMs2 = cleanRange(raw.decelMs2, 0, 20);
  out.padNewMm = cleanRange(raw.padNewMm, 0, 40);
  out.padNowMm = cleanRange(raw.padNowMm, 0, 40);
  out.padMinMm = cleanRange(raw.padMinMm, 0, 40);
  out.discMeasuredMm = cleanRange(raw.discMeasuredMm, 0, 80);
  out.discMinMm = cleanRange(raw.discMinMm, 0, 80);
  out.fluidType = cleanFluid(raw.fluidType);
  out.frontPct = cleanRange(raw.frontPct, 0, 100);
  out.totalForceN = cleanRange(raw.totalForceN, 0, 1000000);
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
  var stop = (s.speedKmh == null || s.reactionS == null || s.decelMs2 == null)
    ? null : stoppingBreakdown(s.speedKmh, s.reactionS, s.decelMs2);
  var padUsed = padWearPct(s.padNewMm, s.padNowMm, s.padMinMm);
  var disc = discVerdict(s.discMeasuredMm, s.discMinMm);
  var fluid = fluidBoiling(s.fluidType);
  var split = brakeForceSplit(s.totalForceN, s.frontPct);
  var lines = [];
  lines.push('MecanoData — Brakes & ABS/ESC (GENERIC—VERIFY — NOT OEM)');
  lines.push('Minimum disc thickness, pad limits, fluid spec, ' +
    'bleed order, EPB procedure and torques only from the disc ' +
    'stamp / official manual for this exact car.');
  lines.push('');
  lines.push('Stopping distance (generic physics): ' + (stop
    ? stop.totalM + ' m at ' + stop.speedKmh + ' km/h (reaction ' +
      stop.reactionM + ' m in ' + stop.reactionS + ' s + braking ' +
      stop.brakingM + ' m at ' + stop.decelMs2 + ' m/s²)'
    : '— enter speed, reaction time and deceleration'));
  lines.push('Pad wear: ' + (padUsed == null
    ? '— enter new / now / minimum pad mm (manual values)'
    : padUsed + '% used, ' + padRemainingPct(s.padNewMm, s.padNowMm,
      s.padMinMm) + '% remaining (new ' + s.padNewMm + ' mm, now ' +
      s.padNowMm + ' mm, min ' + s.padMinMm + ' mm)'));
  lines.push('Disc: ' + (s.discMeasuredMm == null ? '—' :
    s.discMeasuredMm + ' mm measured') + ' vs entered minimum ' +
    (s.discMinMm == null ? '— (read the stamp/manual)' :
      s.discMinMm + ' mm') + ' — ' + disc.label);
  lines.push('Fluid: ' + (fluid
    ? fluid.code + ' (' + fluid.base + '), generic boiling minima ' +
      'dry ' + fluid.dryC + ' °C / wet ' + fluid.wetC +
      ' °C — spec per cap/manual'
    : '— not entered'));
  lines.push('Brake-force split (concept): ' + (split
    ? split.frontPct + '% front (' + split.frontN + ' N) / ' +
      split.rearPct + '% rear (' + split.rearN + ' N) of ' +
      split.totalN + ' N'
    : '— enter total force and front %'));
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
  WEAR.forEach(function (it) { push('wear', it, it.en + ' ' + it.note); });
  FLUID_TYPES.forEach(function (it) { push('fluid-type', it, it.en + ' ' + it.note); });
  FLUID.forEach(function (it) { push('fluid', it, it.en + ' ' + it.note); });
  BLEEDING.forEach(function (it) { push('bleeding', it, it.en + ' ' + it.note); });
  EPB.forEach(function (it) { push('epb', it, it.en + ' ' + it.note); });
  ABS_ESC.forEach(function (it) { push('abs-esc', it, it.en + ' ' + it.note); });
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
    var raw = lsRaw(BRAKES_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(BRAKES_KEY, JSON.stringify(sanitizeState(state)));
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
  return '<div class="card" data-brakes20-item="' + esc(it.id) + '">' +
    '<p><strong>' + esc(it.en) + '</strong></p>' + darijaHtml(it.darija) +
    bodyHtml + '</div>';
}

function noteCards(list) {
  return list.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');
}

/* renderBrakes20(el) — parent integrates the tab; defensive, local only. */
function renderBrakes20(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var fluidHtml = FLUID_TYPES.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');

  var faultHtml = FAULTS.map(function (it) {
    return cardHtml(it,
      '<p class="muted"><strong>Likely cause:</strong> ' + esc(it.cause) +
      '</p><p class="muted"><strong>Next check:</strong> ' + esc(it.next) +
      '</p>');
  }).join('');

  var checkHtml = CHECKS.map(function (it) {
    return '<div class="card" data-brakes20-item="' + esc(it.id) + '">' +
      '<label><input type="checkbox" data-brakes20-check="' + esc(it.id) +
      '"' + (state.checks[it.id] ? ' checked' : '') + '> <strong>' +
      esc(it.en) + '</strong></label>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (it) {
    return '<div class="card" data-brakes20-item="' + esc(it.id) + '">' +
      '<p>⚠️ ' + esc(it.en) + '</p>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  function numInput(field, label, value, ph) {
    return '<label>' + label +
      '<input type="number" inputmode="decimal" step="0.1" ' +
      'data-brakes20-field="' + field + '" value="' +
      esc(value == null ? '' : value) + '" placeholder="' + ph +
      '"></label>';
  }

  el.innerHTML =
    '<div class="card"><h3>🛑 Brakes &amp; ABS/ESC</h3>' +
    '<p><span class="badge warnb">GENERIC—VERIFY — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Generic brake guide only — not OEM data. ' +
    '<strong>Minimum disc thickness, pad limits, fluid spec, ' +
    'bleed order, EPB procedure and torques only from the disc ' +
    'stamp / official manual for the exact car.</strong> ' +
    'Saved on this device only.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-brakes20-search placeholder="e.g. EPB, judder, زيت الفرامل">' +
    '</label>' +
    '<p class="muted" data-brakes20-msg role="status" ' +
    'aria-live="polite"></p></div>' +

    '<div class="card"><h3>🧮 Calculators</h3>' +
    '<p class="muted">Stopping distance is generic physics ' +
    '(reaction + v²/2a) — real stops depend on tyres, surface ' +
    'and brake condition.</p><div class="row">' +
    numInput('speedKmh', 'Speed (km/h)', state.speedKmh, 'e.g. 50') +
    numInput('reactionS', 'Reaction (s)', state.reactionS, 'e.g. 1') +
    numInput('decelMs2', 'Decel (m/s²)', state.decelMs2, 'e.g. 7') +
    '</div><p data-brakes20-stop-result></p>' +
    '<p class="muted">Pad/disc limits are YOUR entered values ' +
    'from the pad maker / disc stamp / manual — this guide ' +
    'invents none.</p><div class="row">' +
    numInput('padNewMm', 'Pad new (mm)', state.padNewMm, 'e.g. 10') +
    numInput('padNowMm', 'Pad now (mm)', state.padNowMm, 'e.g. 6') +
    numInput('padMinMm', 'Pad min (mm)', state.padMinMm, 'manual') +
    '</div><p data-brakes20-pad-result></p>' +
    '<div class="row">' +
    numInput('discMeasuredMm', 'Disc measured (mm)',
      state.discMeasuredMm, 'e.g. 22.4') +
    numInput('discMinMm', 'Disc min stamped (mm)',
      state.discMinMm, 'stamp/manual') +
    '</div><p data-brakes20-disc-result></p>' +
    '<label>Fluid type<input type="text" maxlength="12" ' +
    'data-brakes20-field="fluidType" value="' + esc(state.fluidType) +
    '" placeholder="DOT4"></label>' +
    '<p data-brakes20-fluid-result></p>' +
    '<p class="muted">Brake-force split is a concept only — ' +
    'real balance is maker/EBD set.</p><div class="row">' +
    numInput('totalForceN', 'Total force (N)', state.totalForceN,
      'e.g. 10000') +
    numInput('frontPct', 'Front share (%)', state.frontPct, 'e.g. 70') +
    '</div><p data-brakes20-split-result></p></div>' +

    '<div class="card"><h3>💿 Disc &amp; pad wear</h3>' +
    noteCards(WEAR) + '</div>' +
    '<div class="card"><h3>🧪 Brake fluid types (generic minima)</h3>' +
    fluidHtml + '</div>' +
    '<div class="card"><h3>🧪 Brake fluid care</h3>' +
    noteCards(FLUID) + '</div>' +
    '<div class="card"><h3>🫧 Bleeding</h3>' +
    noteCards(BLEEDING) + '</div>' +
    '<div class="card"><h3>🅿️ EPB &amp; wind-back pistons</h3>' +
    noteCards(EPB) + '</div>' +
    '<div class="card"><h3>📡 ABS / ESC</h3>' +
    noteCards(ABS_ESC) + '</div>' +
    '<div class="card"><h3>🩺 Fault checklist</h3>' + faultHtml + '</div>' +
    '<div class="card"><h3>✅ Checklist</h3>' +
    '<p class="muted">Tick what is done; ticks go into the copied ' +
    'summary.</p>' + checkHtml + '</div>' +
    '<div class="card"><h3>⚠️ Safety</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes<input type="text" maxlength="500" ' +
    'data-brakes20-field="notes" value="' + esc(state.notes) +
    '" placeholder="e.g. pad/disc mm per corner, fluid date"></label>' +
    '<div class="btnrow">' +
    '<button type="button" data-brakes20-copy>Copy summary</button>' +
    '<button type="button" data-brakes20-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-brakes20-preview>' + esc(summaryText(state)) +
    '</pre></details></div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-brakes20-msg]'); if (m) m.textContent = t; }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function refreshResults() {
    var stop = (state.speedKmh == null || state.reactionS == null ||
      state.decelMs2 == null) ? null
      : stoppingBreakdown(state.speedKmh, state.reactionS, state.decelMs2);
    var sEl = q('[data-brakes20-stop-result]');
    if (sEl) sEl.textContent = stop
      ? 'Stopping: ' + stop.totalM + ' m at ' + stop.speedKmh +
        ' km/h (reaction ' + stop.reactionM + ' m + braking ' +
        stop.brakingM + ' m). ' + stop.note
      : 'Stopping: — enter speed, reaction time and deceleration';
    var padUsed = padWearPct(state.padNewMm, state.padNowMm, state.padMinMm);
    var pEl = q('[data-brakes20-pad-result]');
    if (pEl) pEl.textContent = padUsed == null
      ? 'Pad wear: — enter new / now / minimum mm from manual values'
      : 'Pad wear: ' + padUsed + '% used, ' +
        padRemainingPct(state.padNewMm, state.padNowMm, state.padMinMm) +
        '% of usable material remaining (GENERIC—VERIFY).';
    var dEl = q('[data-brakes20-disc-result]');
    if (dEl) dEl.textContent = 'Disc: ' +
      discVerdict(state.discMeasuredMm, state.discMinMm).label;
    var fluid = fluidBoiling(state.fluidType);
    var fEl = q('[data-brakes20-fluid-result]');
    if (fEl) fEl.textContent = fluid
      ? 'Fluid: ' + fluid.code + ' (' + fluid.base +
        '), generic boiling minima dry ' + fluid.dryC + ' °C / wet ' +
        fluid.wetC + ' °C. Spec per cap/manual (GENERIC—VERIFY).'
      : 'Fluid: — enter DOT3, DOT4, DOT5 or DOT5.1';
    var split = brakeForceSplit(state.totalForceN, state.frontPct);
    var spEl = q('[data-brakes20-split-result]');
    if (spEl) spEl.textContent = split
      ? 'Split (concept): front ' + split.frontN + ' N (' +
        split.frontPct + '%) / rear ' + split.rearN + ' N (' +
        split.rearPct + '%). ' + split.note
      : 'Split: — enter total force (N) and front share (%)';
    var pre = q('[data-brakes20-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  var RANGES = {
    speedKmh: [0, 400], reactionS: [0, 10], decelMs2: [0, 20],
    padNewMm: [0, 40], padNowMm: [0, 40], padMinMm: [0, 40],
    discMeasuredMm: [0, 80], discMinMm: [0, 80],
    frontPct: [0, 100], totalForceN: [0, 1000000]
  };
  Array.prototype.forEach.call(el.querySelectorAll('[data-brakes20-field]'),
    function (input) {
      input.addEventListener('input', function () {
        var field = input.getAttribute('data-brakes20-field');
        if (field === 'fluidType') {
          state.fluidType = cleanFluid(input.value);
        } else if (field === 'notes') {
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

  Array.prototype.forEach.call(el.querySelectorAll('[data-brakes20-check]'),
    function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-brakes20-check');
        if (!CHECK_BY_ID[id]) return;
        if (box.checked) state.checks[id] = true;
        else delete state.checks[id];
        persist();
        refreshResults();
      });
    });

  var search = q('[data-brakes20-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(el.querySelectorAll('[data-brakes20-item]'),
      function (node) {
        var on = !!hits[node.getAttribute('data-brakes20-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80) ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-brakes20-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-brakes20-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderBrakes20(el);
  });
}

var api = {
  renderBrakes20: renderBrakes20,
  WEAR: WEAR,
  FLUID_TYPES: FLUID_TYPES,
  FLUID: FLUID,
  BLEEDING: BLEEDING,
  EPB: EPB,
  ABS_ESC: ABS_ESC,
  FAULTS: FAULTS,
  CHECKS: CHECKS,
  SAFETY: SAFETY,
  BRAKES_KEY: BRAKES_KEY,
  GENERIC: GENERIC,
  speedMs: speedMs,
  reactionDistanceM: reactionDistanceM,
  brakingDistanceM: brakingDistanceM,
  stoppingDistanceM: stoppingDistanceM,
  stoppingBreakdown: stoppingBreakdown,
  padWearPct: padWearPct,
  padRemainingPct: padRemainingPct,
  discVerdict: discVerdict,
  discMarginMm: discMarginMm,
  normalizeFluidCode: normalizeFluidCode,
  fluidBoiling: fluidBoiling,
  fluidBoilingC: fluidBoilingC,
  fluidMixVerdict: fluidMixVerdict,
  brakeForceSplit: brakeForceSplit,
  axleSplitPct: axleSplitPct,
  sanitizeState: sanitizeState,
  searchItems: searchItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoBrakes20 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
