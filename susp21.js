'use strict';
/* MecanoData susp21 (v21) — LOCAL ONLY, no network, nothing sent anywhere.
   🌀 Suspension & steering pro generic guide (GENERIC — NOT OEM).
   Dampers, springs, MacPherson struts, wishbones/bushes, ball joints,
   anti-roll bar/drop links, wheel bearings, steering rack (hydraulic
   PAS + EPS), alignment concepts, ride height, air suspension and
   subframe mounts, plus fault themes and safety. Every value is
   GENERIC—VERIFY: alignment angles (toe/camber/caster), ride heights,
   torques, fluid specifications, pressures and test limits only from
   the official manual / alignment database for the exact car. This
   guide never invents an OEM specification — calculators only convert
   or compare numbers the user enters. State lives in localStorage key
   mecano_susp21_v1 (this device only). Pure helpers first (tested in
   Node by test-susp21.mjs); DOM rendering is defensive (guarded
   localStorage, esc() on all user text). */
(function () {

var SUSP_KEY = 'mecano_susp21_v1';
var GENERIC = 'GENERIC — NOT OEM';

function part(id, en, darija, note) {
  return { id: id, en: en, darija: darija, note: note };
}

/* ---------------- dampers / shock absorbers ---------------- */

var DAMPERS = [
  part('damper-job', 'Damper job: control the spring, not carry the car',
    'الممتص كيتحكم في النابض ماشي كيحمل الطوموبيل',
    'GENERIC—VERIFY: the spring carries the weight and sets ride ' +
    'height; the damper (shock absorber) controls how fast the ' +
    'spring compresses and rebounds by forcing oil through valves. ' +
    'A weak damper lets the wheel bounce and lose contact with the ' +
    'road, lengthening braking and upsetting steering, even when ' +
    'ride height still looks normal.'),
  part('damper-bounce-test', 'Bounce test — and its limits',
    'اختبار الضغط على الركن وحدوده',
    'GENERIC—VERIFY: push a corner down firmly, release, and count ' +
    'oscillations: a healthy corner usually settles in about one ' +
    'rebound. Limits: stiff springs, anti-roll bars, a seized ' +
    'damper, or pushing too gently can all hide a weak damper, and ' +
    'the test says nothing about damping at road speed. It is a ' +
    'screening check only, never a pass/fail specification.'),
  part('damper-leak-misting', 'Oil leak vs light misting',
    'تسريب الزيت ولا غير ضباب خفيف',
    'GENERIC—VERIFY: a light mist of oil/dust film near the rod ' +
    'seal can be normal seepage on many dampers; wet oil running ' +
    'down the body, drips, or oil flung around the arch means the ' +
    'seal has failed and damping will fade. Clean it, drive, and ' +
    're-inspect before condemning — and judge by the maker ' +
    'criteria for the exact damper where they exist.'),
  part('damper-gas-oil', 'Gas vs oil damper concept',
    'الفرق بين ممتص الغاز وممتص الزيت',
    'GENERIC—VERIFY: all dampers work with oil; "gas" dampers add ' +
    'pressurised nitrogen (twin-tube low pressure or monotube high ' +
    'pressure) to stop the oil foaming/cavitating under hard work. ' +
    'A gas damper rod pushes itself out when unloaded — that alone ' +
    'does not prove it is good, and a plain oil damper not pushing ' +
    'out is not automatically dead.'),
  part('damper-pairs', 'Replace dampers in axle pairs (generic)',
    'بدل الممتصات بجوج في نفس المحور',
    'GENERIC—VERIFY: dampers are normally replaced as an axle pair ' +
    '(both sides, same make/type) so left and right control the ' +
    'wheel equally; one new and one tired damper can make braking ' +
    'and cornering uneven. Check top mounts, bump stops and dust ' +
    'covers while apart, and follow the manual on any calibration ' +
    'for adaptive/electronic dampers.'),
  part('damper-rod-damage', 'Rod, body and mounting damage',
    'ضرر في قضيب وجسم الممتص',
    'GENERIC—VERIFY: a bent or pitted/scored piston rod destroys ' +
    'the seal, a dented body can jam the piston, and cracked or ' +
    'elongated mounting eyes/bushes knock and can tear out. Never ' +
    'grip the polished rod with pliers, never heat a gas damper, ' +
    'and never open one — stored pressure inside can injure.'),
  part('damper-uneven-tyre-wear', 'Cupped / scalloped tyre wear and dampers',
    'تآكل العجلة على شكل أكواب',
    'GENERIC—VERIFY: a weak damper lets the tyre patter, which can ' +
    'wear scallops/cupping around the tread. Cupping also comes ' +
    'from imbalance, worn bearings and alignment faults, so treat ' +
    'it as a clue to test the whole corner — damper, bearing play, ' +
    'balance, bushes — not proof the damper alone is at fault.'),
  part('damper-electronic', 'Electronic / adaptive dampers concept',
    'الممتصات الإلكترونية المتكيفة',
    'GENERIC—VERIFY: adaptive dampers change valve stiffness by ' +
    'solenoid or magnetorheological fluid under ECU control, with ' +
    'wiring, height sensors and fault codes. A warning lamp, one ' +
    'rock-hard corner or a disconnected plug is a diagnosis job ' +
    'first; replacement may need coding/calibration per manual, ' +
    'and a plain damper is not a substitute.'),
  part('damper-mounts-bumpstops', 'Bump stops and dust covers',
    'مصدات الصدمات وأغطية الغبار',
    'GENERIC—VERIFY: the bump stop limits suspension travel at ' +
    'full compression and on many struts acts as a progressive ' +
    'spring; a crumbled/missing one lets the damper bottom out ' +
    'and knock. The dust cover protects the rod from grit. Renew ' +
    'perished foam/rubber parts with the damper instead of ' +
    'refitting rubbish over a new unit.')
];

/* ---------------- springs, MacPherson strut, top mount ---------------- */

var SPRINGS = [
  part('spring-job', 'Coil spring job and rate concept',
    'خدمة النابض اللولبي',
    'GENERIC—VERIFY: the coil spring supports the car weight, sets ' +
    'ride height and absorbs bumps; its rate (stiffness) and free ' +
    'length are maker-chosen for that exact model/trim/options. ' +
    'A spring that looks the same can be wrong — match by part ' +
    'number/application, never by eye.'),
  part('spring-broken-signs', 'Broken coil spring signs',
    'علامات النابض المكسور',
    'GENERIC—VERIFY: a corner sitting low, a sharp broken end or ' +
    'missing coil tail (often at the seat, hidden by the cup), ' +
    'creaks/clunks over bumps or on steering lock, and a spring ' +
    'sitting crooked in its seat. A broken end can also gouge the ' +
    'tyre sidewall — inspect the inner sidewall before driving.'),
  part('spring-sag', 'Sagging springs and uneven ride height',
    'هبوط النوابض واختلاف الارتفاع',
    'GENERIC—VERIFY: springs can sag with age/corrosion so the car ' +
    'sits low or leans, changing alignment and headlamp aim. ' +
    'Compare ride heights side to side on level ground with ' +
    'correct tyre pressures, then judge only against the manual ' +
    'ride-height figure and measuring points for the exact car.'),
  part('spring-colour-code', 'Spring colour-code / paint marks concept',
    'ألوان النابض كتعرف النوع',
    'GENERIC—VERIFY: many makers paint colour dots/stripes on a ' +
    'coil to identify rate/application variants for the same ' +
    'model. The code meaning is maker-only information: record ' +
    'the colours and verify the replacement matches the parts ' +
    'catalogue for that VIN/trim — never decode colours from ' +
    'another brand or guess.'),
  part('spring-corrosion', 'Spring corrosion and coating damage',
    'صدأ النابض وتقشر الطلاء',
    'GENERIC—VERIFY: stone chips break the coating, rust pits the ' +
    'wire, and the pit becomes the stress point where the coil ' +
    'eventually snaps — common in salted-road regions. Heavy ' +
    'pitting/flaking is a replace-soon finding even before ' +
    'breakage; do not grind, weld or heat a spring to "repair" it.'),
  part('strut-macpherson', 'MacPherson strut concept',
    'دعامة ماكفرسون',
    'GENERIC—VERIFY: on a MacPherson layout the strut is a ' +
    'structural suspension link: damper + spring + top mount ' +
    'carry cornering/braking loads and locate the top of the ' +
    'hub carrier, so a bent strut changes camber/caster. After ' +
    'strut work the alignment must be checked; camber may be set ' +
    'by slotted holes/bolts only where the maker provides them.'),
  part('strut-top-mount', 'Top mount and strut bearing',
    'قاعدة الدعامة العلوية والمحمل',
    'GENERIC—VERIFY: the top mount rubber isolates noise and the ' +
    'bearing lets the strut/spring rotate with steering. Worn ' +
    'mounts knock over bumps; a seized/rough bearing makes the ' +
    'spring wind up and twang/clunk when steering, and can make ' +
    'the steering reluctant to self-centre. Renew mount/bearing ' +
    'with the strut when perished — labour is the same strip-down.'),
  part('spring-seats-insulators', 'Spring seats, insulators and orientation',
    'مقاعد النابض واتجاه التركيب',
    'GENERIC—VERIFY: rubber insulators and shaped seats locate ' +
    'the coil end; a spring fitted upside down, rotated wrongly ' +
    'or with a missing insulator sits at the wrong height and ' +
    'knocks/creaks. Photograph orientation before stripping and ' +
    'follow the manual diagram for the exact strut.')
];

/* ---------------- wishbones, bushes, ball joints, anti-roll bar ---------------- */

var ARMS = [
  part('arm-wishbone', 'Wishbone / control arm concept',
    'ذراع التحكم السفلي',
    'GENERIC—VERIFY: wishbones/control arms locate the hub ' +
    'carrier while letting it move up and down; their bushes and ' +
    'ball joint(s) define the geometry. A bent arm (kerb/pothole ' +
    'damage) shifts camber/caster/toe — compare side to side and ' +
    'check alignment readings instead of only looking for cracks.'),
  part('bush-cracks', 'Rubber bush cracks: surface vs failed',
    'تشققات جلب المطاط',
    'GENERIC—VERIFY: fine surface crazing in rubber can be age ' +
    'only; deep cracks reaching the inner sleeve, rubber tearing ' +
    'away from its bonded metal, oil-soaked swollen rubber, or ' +
    'the arm sitting off-centre in its bracket mean the bush is ' +
    'failing. Judge with a lever test and the maker criteria, ' +
    'not by looks alone.'),
  part('bush-play-bar', 'Checking bush/arm play with a bar',
    'فحص الخلوص بالرافعة',
    'GENERIC—VERIFY: with the car safely supported, lever ' +
    'gently between arm and subframe/bracket and watch/feel for ' +
    'movement, clunks or the bush sleeve shifting; compare with ' +
    'the other side. Force proves nothing — a big bar can flex ' +
    'good rubber. Any metal-to-metal movement or knock is a ' +
    'failure finding to confirm per manual method.'),
  part('bush-bonded-ride-height', 'Bonded bushes: tighten at ride height',
    'شد براغي الجلب في ارتفاع السير',
    'GENERIC—VERIFY: bonded rubber bushes twist with suspension ' +
    'movement and have a neutral position; if their pivot bolts ' +
    'are fully tightened with the suspension hanging at full ' +
    'droop, the rubber sits pre-twisted at ride height and tears ' +
    'early. Final-tighten such pivots with the suspension loaded ' +
    'to normal ride height, exactly as the manual states.'),
  part('ball-joint-job', 'Ball joint job and types',
    'المفصل الكروي وخدمته',
    'GENERIC—VERIFY: ball joints let the hub carrier steer and ' +
    'move with the suspension while carrying load (load-bearing ' +
    'or follower type depending on design). Wear shows as play ' +
    'and knocking over bumps/uneven roads; a separated joint can ' +
    'collapse the corner, so proven play is never a "watch it" ' +
    'item — confirm by the manual test method.'),
  part('ball-joint-check', 'Checking ball joint play correctly',
    'فحص خلوص المفصل الكروي صح',
    'GENERIC—VERIFY: whether the joint is loaded or unloaded ' +
    'during the test depends on where the spring acts, so the ' +
    'jack/support point and lever direction are manual-specific. ' +
    'Wrong method hides play or invents it. Also check the dust ' +
    'boot: a split boot lets grit in and grease out, and the ' +
    'joint then wears fast even if play is still small.'),
  part('arb-job', 'Anti-roll bar (sway bar) concept',
    'قضيب منع الميلان',
    'GENERIC—VERIFY: the anti-roll bar links left and right ' +
    'suspension through drop links; it twists to resist body ' +
    'roll in corners but does little when both wheels hit a bump ' +
    'together. Its mounting bushes (D-bushes) and links are ' +
    'wear items; a broken bar/link changes cornering balance, ' +
    'so replace like-for-like per application.'),
  part('arb-drop-links', 'Drop links (stabiliser links)',
    'وصلات قضيب منع الميلان',
    'GENERIC—VERIFY: drop links are the classic knock-over-small-' +
    'bumps culprit: small ball joints at each end wear and rattle ' +
    'on rough surfaces at low speed, often quiet on smooth roads. ' +
    'Check for play by hand/lever with the bar unloaded, inspect ' +
    'boots, and hold the stud correctly when undoing — spinning ' +
    'studs and rounded hexes turn a small job big.'),
  part('arb-d-bushes', 'Anti-roll bar D-bushes',
    'جلب قضيب منع الميلان',
    'GENERIC—VERIFY: worn/perished D-bushes let the bar knock ' +
    'and creak in its brackets, worst over speed bumps and in ' +
    'cold weather. Check the bar is centred, brackets are not ' +
    'cracked/rusted, and use only the lubricant (if any) the ' +
    'maker specifies — petroleum grease can attack some rubbers.'),
  part('arm-pressed-bushes-joints', 'Pressed bushes/joints vs complete arm',
    'جلب مضغوطة ولا ذراع كامل',
    'GENERIC—VERIFY: some arms take press-in bushes/ball joints, ' +
    'others are replaced complete (often alloy arms where the ' +
    'maker forbids pressing/heating). Pressing needs the correct ' +
    'support sleeves so the arm is not distorted, and orientation ' +
    'marks matter. Verify the maker method for the exact arm ' +
    'before ordering parts.')
];

/* ---------------- wheel bearings ---------------- */

var BEARINGS = [
  part('bearing-noise', 'Wheel bearing noise vs tyre noise',
    'صوت محمل العجلة ولا صوت الإطار',
    'GENERIC—VERIFY: a worn bearing typically hums/growls with ' +
    'road speed and changes when cornering loads/unloads that ' +
    'side (louder when loaded); tyre noise changes more with road ' +
    'surface and tread pattern. Swapping wheels front-to-rear, ' +
    'checking pressures/tread, and a careful road test separate ' +
    'the two before parts are ordered.'),
  part('bearing-play', 'Bearing play check (rocking the wheel)',
    'فحص خلوص محمل العجلة',
    'GENERIC—VERIFY: with the wheel off the ground, rock at ' +
    '12-and-6 and 3-and-9 o\'clock and spin by hand feeling for ' +
    'roughness/grumble. Movement at 3-and-9 can be steering ' +
    'joints, at 12-and-6 ball joints — have a helper watch/feel ' +
    'where the movement is. Many modern hub bearings show noise ' +
    'long before measurable play.'),
  part('bearing-press-in', 'Press-in bearing concept',
    'محمل مضغوط في المحور',
    'GENERIC—VERIFY: a press-in bearing is pressed into the hub ' +
    'carrier and the hub flange pressed into it; pressing through ' +
    'the wrong race brinells/damages the new bearing before it ' +
    'ever turns. Use correct press sleeves, support the carrier ' +
    'properly, keep everything surgically clean, and renew seals/' +
    'circlips and the hub nut per manual.'),
  part('bearing-hub-unit', 'Bolt-on hub unit concept',
    'وحدة محور كاملة بالبراغي',
    'GENERIC—VERIFY: many cars use a sealed hub unit bolted to ' +
    'the carrier — no press needed, but the mating faces must be ' +
    'clean/flat, bolts renewed/torqued per manual (often ' +
    'stretch bolts, angle-tightened), and the ABS connector/' +
    'encoder orientation correct. A hub sitting on rust runs out ' +
    'of true and can upset ABS and brake feel.'),
  part('bearing-abs-ring', 'ABS encoder ring in the bearing seal',
    'حلقة ABS في ختم المحمل',
    'GENERIC—VERIFY: on many hub bearings the magnetic ABS ' +
    'encoder is built into one seal face; fitting the bearing ' +
    'the wrong way round puts the encoder away from the sensor ' +
    'and kills the wheel-speed signal. Identify the encoder side ' +
    'by the maker marking/method, keep magnets and steel tools ' +
    'off it, and verify live wheel-speed data after the job.'),
  part('bearing-hub-nut', 'Hub nut torque and staking concept',
    'عزم صامولة المحور',
    'GENERIC—VERIFY: hub nut/bolt torque (often torque-plus-angle) ' +
    'sets bearing clamp/preload on many designs — too loose ' +
    'hammers the bearing, too tight overheats it. Use the exact ' +
    'manual procedure, a new nut where specified, stake/lock as ' +
    'designed, and never drive the car with the driveshaft/hub ' +
    'nut loosened "just to move it" unless the manual allows.'),
  part('bearing-heat-cause', 'Bearing overheating causes',
    'أسباب سخونة محمل العجلة',
    'GENERIC—VERIFY: a dragging brake, over-tight hub nut, ' +
    'wrong/missing spacer, water ingress past a damaged seal, or ' +
    'a bearing damaged during pressing can overheat and destroy ' +
    'a bearing quickly. If a new bearing fails early, find the ' +
    'cause — heat discolouration, seal state and brake drag ' +
    'tell the story — instead of fitting another one blind.')
];


/* ---------------- steering rack, PAS, EPS, tie rods ---------------- */

var STEERING = [
  part('rack-job', 'Steering rack and pinion concept',
    'علبة التوجيه المسننة',
    'GENERIC—VERIFY: the pinion on the steering column drives a ' +
    'toothed rack bar side to side; inner tie rods connect the ' +
    'rack to the outer track-rod ends at the hub carriers. Play ' +
    'anywhere in that chain is steering free play and toe change ' +
    'on the road. Rack mount bushes/brackets also wear and let ' +
    'the whole rack shift — check mounts before condemning ' +
    'the rack internals.'),
  part('rack-hydraulic-pas', 'Hydraulic PAS concept',
    'التوجيه الهيدروليكي المساعد',
    'GENERIC—VERIFY: a belt/electric pump supplies pressurised ' +
    'fluid; a rotary valve in the pinion housing directs it to ' +
    'one side of a piston on the rack to assist. Symptoms split ' +
    'by cause: heavy both ways (pump, belt, fluid level, ' +
    'blockage), heavy one way (valve/seal), noise/foaming (air, ' +
    'low fluid, suction leak), leaks at gaiters (rack seals).'),
  part('pas-fluid-caution', 'PAS fluid: specification caution',
    'زيت التوجيه: احذر النوع',
    'GENERIC—VERIFY: power-steering fluids are NOT all the same: ' +
    'some systems take ATF-type fluid, others a specific ' +
    'synthetic/hydraulic fluid, and the wrong fluid can damage ' +
    'seals and the pump. Use only the specification in the ' +
    'manual/on the reservoir for the exact car, fill/bleed by ' +
    'the maker method, and never run the pump dry.'),
  part('eps-concept', 'EPS electric power steering concept',
    'التوجيه الكهربائي المساعد',
    'GENERIC—VERIFY: EPS uses an electric motor (on the column, ' +
    'pinion or rack) driven by an ECU reading driver torque, ' +
    'steering angle and road speed — more assist parking, less ' +
    'at speed. No fluid or pump, but it depends on battery/' +
    'charging voltage, earths, and correct angle/torque sensor ' +
    'calibration; heavy steering can be an electrical fault.'),
  part('eps-torque-sensor', 'EPS torque sensor concept',
    'حساس عزم التوجيه الكهربائي',
    'GENERIC—VERIFY: the torque sensor measures how hard the ' +
    'driver twists a torsion bar in the column/pinion and tells ' +
    'the ECU which way and how much to assist. A faulty/offset ' +
    'sensor can cause assist pulling to one side, uneven weight ' +
    'left vs right, or warning lamps — diagnosis and zero-point ' +
    'calibration are scan-tool/manual procedures.'),
  part('steering-angle-sensor', 'Steering angle sensor and calibration',
    'حساس زاوية التوجيه ومعايرته',
    'GENERIC—VERIFY: ESC and EPS need to know true straight-' +
    'ahead. After alignment, rack/column work, or a flat battery ' +
    'on some cars, the steering angle sensor may need ' +
    'calibration per manual. A steering wheel off-centre after ' +
    'alignment is not fixed by moving the wheel on its splines ' +
    'unless the maker says so — centre the rack and set toe ' +
    'evenly first.'),
  part('tie-rod-inner', 'Inner tie rod (axial joint) wear',
    'المفصل الداخلي لقضيب التوجيه',
    'GENERIC—VERIFY: the inner tie rod ball joint hides inside ' +
    'the rack gaiter; wear shows as play when rocking the wheel ' +
    'at 3-and-9 with a hand on the tie rod feeling the knock ' +
    'through the gaiter. It is screwed into the rack end ' +
    '(sometimes with locking compound/tab) — hold the rack ' +
    'correctly per manual so force does not damage pinion teeth.'),
  part('tie-rod-outer', 'Outer tie rod end (track rod end)',
    'رأس قضيب التوجيه الخارجي',
    'GENERIC—VERIFY: the outer track-rod end is the toe ' +
    'adjuster: screwing it in/out on the tie rod changes toe on ' +
    'that side. Count turns / measure before removal only as a ' +
    'starting point — alignment must still be checked after. ' +
    'Check boot, play and taper seating; a loose taper in the ' +
    'steering arm knocks and can fret the hole oval.'),
  part('rack-gaiters', 'Rack gaiters (bellows boots)',
    'أغطية علبة التوجيه المطاطية',
    'GENERIC—VERIFY: gaiters keep grit/water off the rack bar ' +
    'and inner joints. A split gaiter on a hydraulic rack with ' +
    'fluid inside means rack seals are leaking; on any rack, a ' +
    'split gaiter left open wears the bar/joint fast. Renew ' +
    'gaiter and clips, check for fluid/play inside, and re-check ' +
    'toe afterwards.'),
  part('column-uj-intermediate', 'Column universal joints / intermediate shaft',
    'مفاصل عمود التوجيه',
    'GENERIC—VERIFY: seized or notchy column UJs cause tight/' +
    'loose spots as the wheel turns, poor self-centring and ' +
    'creaks; worn UJs knock and add free play. Check with the ' +
    'front wheels off the ground turning lock to lock, and ' +
    'respect airbag/clock-spring rules and column collapse ' +
    'designs — never hammer a column shaft.'),
  part('steering-lock-to-lock', 'Lock-to-lock turns and steering ratio concept',
    'عدد لفات المقود من القفل للقفل',
    'GENERIC—VERIFY: lock-to-lock turns count steering-wheel ' +
    'travel stop to stop; divided by the steering ratio it gives ' +
    'road-wheel angle travel. Ratio and lock angles are maker ' +
    'data for the exact car — the calculator here only converts ' +
    'turns and a user-entered ratio, it does not supply either. ' +
    'Unequal lock left vs right suggests rack not centred.')
];

/* ---------------- alignment concepts ---------------- */

var ALIGNMENT = [
  part('align-toe', 'Toe-in / toe-out explained',
    'التقارب والتباعد ديال العجلات',
    'GENERIC—VERIFY: toe is whether the front edges of a pair of ' +
    'wheels point slightly in (toe-in) or out (toe-out) viewed ' +
    'from above. Toe is the biggest tyre-wear angle: wrong toe ' +
    'scrubs tread sideways every metre. Target toe (degrees or ' +
    'mm at a stated rim size) comes only from the alignment ' +
    'database/manual for the exact car.'),
  part('align-camber', 'Camber explained',
    'ميلان العجلة من الفوق',
    'GENERIC—VERIFY: camber is the inward/outward tilt of the ' +
    'wheel viewed from the front: top leaning in is negative ' +
    'camber, top out is positive. It affects cornering grip and ' +
    'inner/outer shoulder wear. Many cars have no camber ' +
    'adjustment — an out-of-spec reading then means bent/worn ' +
    'parts or shifted subframe, not a screw to turn.'),
  part('align-caster', 'Caster explained',
    'زاوية الكاستر والثبات',
    'GENERIC—VERIFY: caster is the fore-aft tilt of the steering ' +
    'axis viewed from the side; positive caster gives self-' +
    'centring and straight-line stability like a shopping-trolley ' +
    'wheel trailing behind its pivot. Too little feels nervous/' +
    'wandery; unequal caster side to side can cause a pull. ' +
    'Often non-adjustable — wrong values point to bent arms, ' +
    'struts or subframe position.'),
  part('align-kpi', 'KPI / steering axis inclination explained',
    'ميلان محور التوجيه',
    'GENERIC—VERIFY: kingpin inclination (steering axis ' +
    'inclination) is the inward tilt of the steering axis viewed ' +
    'from the front; with camber it sets scrub radius and ' +
    'steering feel/return. It is a built-in geometry angle, not ' +
    'an adjustment: KPI wrong on one side after a knock is ' +
    'evidence of bent strut/carrier/arm components.'),
  part('align-thrust-angle', 'Thrust angle explained',
    'زاوية الدفع الخلفي',
    'GENERIC—VERIFY: thrust angle is the direction the rear axle ' +
    'points relative to the car centreline, from rear toe. A ' +
    'non-zero thrust angle makes the car crab (dog-track) and ' +
    'the steering wheel sit off-centre even if front toe is ' +
    '"correct". Four-wheel alignment sets front toe relative ' +
    'to the thrust line; rear toe adjustment depends on design.'),
  part('align-tyre-wear-patterns', 'Tyre wear patterns → likely cause',
    'أشكال تآكل الإطار وأسبابها',
    'GENERIC—VERIFY: both shoulders worn = under-inflation; ' +
    'centre worn = over-inflation; one shoulder smooth = camber ' +
    'or bent parts; feathered/saw-tooth tread blocks = toe ' +
    'scrub; cupping = damper/balance/bearing patter; one tyre ' +
    'only = that corner (joint, bush, bearing, brake drag). ' +
    'Patterns are clues — measure alignment and check joints ' +
    'before adjusting anything.'),
  part('align-wheel-off-centre', 'Steering wheel off-centre',
    'المقود ماشي في الوسط',
    'GENERIC—VERIFY: causes include toe set unevenly side to ' +
    'side, thrust angle from rear toe, rack not centred before ' +
    'alignment, or a shifted subframe/bent part. Correct fix is ' +
    'centre the rack/wheel, set rear then front alignment to ' +
    'spec, and calibrate the angle sensor if required — not ' +
    'pulling the wheel off and refitting it crooked.'),
  part('align-pull-vs-drift', 'Pull vs drift',
    'الجر القوي ولا الانحراف الخفيف',
    'GENERIC—VERIFY: a pull is a definite tug needing constant ' +
    'steering correction; a drift is a gentle wander, and road ' +
    'camber alone causes mild drift toward the low side. Test ' +
    'on a flat, straight, safe road both directions, check tyre ' +
    'pressures/sizes and swap front tyres side to side (if not ' +
    'directional) to separate tyre pull (conicity) from ' +
    'alignment/brake causes.'),
  part('align-camber-bolts', 'Camber bolts concept',
    'براغي تعديل الكامبر',
    'GENERIC—VERIFY: some strut-to-carrier joints use an ' +
    'eccentric camber bolt (maker-fitted or approved kit) whose ' +
    'rotation moves the carrier in/out to set camber. Only use ' +
    'the bolt type/position the maker allows, torque per manual ' +
    'with the eccentric held, and re-check toe after any camber ' +
    'change — camber and toe interact.'),
  part('align-before-adjust', 'Before alignment: pressures, load, joints',
    'قبل ضبط الزوايا: الضغط والحمل والمفاصل',
    'GENERIC—VERIFY: alignment readings are meaningless with ' +
    'wrong tyre pressures/sizes, a boot full of load, worn ball ' +
    'joints/bushes/bearings, a broken spring or wrong ride ' +
    'height. Makers may specify load/fuel state and ride-height ' +
    'checks. Fix mechanical faults first, then align, then ' +
    'road-test — adjusting around worn parts wastes tyres.'),
  part('align-after-parts', 'Alignment after suspension/steering work',
    'ضبط الزوايا بعد تبديل القطع',
    'GENERIC—VERIFY: struts, arms, ball joints, tie rods, rack, ' +
    'subframe movement and even some bearing/hub jobs can shift ' +
    'toe/camber. Plan a four-wheel alignment check after such ' +
    'work and tell the customer before, not after, if it is ' +
    'extra. Keep the before/after printout with the job card.'),
  part('align-degrees-mm', 'Degrees vs millimetres for toe',
    'الدرجات ولا المليمترات في التو',
    'GENERIC—VERIFY: toe can be quoted as an angle (degrees/' +
    'minutes, per wheel or total) or as mm measured at a stated ' +
    'rim diameter — the same mm means different angles on ' +
    'different rim sizes. Always state per-wheel vs total and ' +
    'the rim diameter when converting; the calculator here ' +
    'converts only the numbers entered, targets stay manual-only.')
];

/* ---------------- ride height, air suspension, subframe ---------------- */

var CHASSIS = [
  part('ride-height-measure', 'Measuring ride height',
    'قياس ارتفاع الطوموبيل',
    'GENERIC—VERIFY: measure on level ground, correct tyre ' +
    'pressures, normal load, suspension settled after rolling/' +
    'bouncing, at the exact points the manual states (often hub ' +
    'centre to arch lip, or subframe/body points). Arch-lip ' +
    'measurements lie if panels were repaired. Compare side to ' +
    'side and only against the manual figure for that car.'),
  part('ride-height-low-cause', 'One corner / one side sitting low',
    'ركن واحد هابط',
    'GENERIC—VERIFY: broken/sagged spring, wrong spring fitted, ' +
    'collapsed top mount, air-suspension leak on that corner, ' +
    'bent arm/strut, or simply load/tyre pressure. A damper ' +
    'alone rarely sets height (except gas pressure effect is ' +
    'small, and height-adjustable/air units differ). Find the ' +
    'mechanical cause before aligning.'),
  part('air-suspension-concept', 'Air suspension concept',
    'التعليق الهوائي',
    'GENERIC—VERIFY: air springs (bellows) replace or assist ' +
    'coil springs; a compressor, valve block, reservoir, height ' +
    'sensors and ECU hold target heights and may self-level ' +
    'with load. Leaks make the compressor run long and overheat; ' +
    'a corner down overnight points to that bellows/valve/line. ' +
    'Diagnosis uses live height data and leak testing per manual.'),
  part('air-suspension-safety', 'Air suspension safety: depressurise, jack mode',
    'سلامة التعليق الهوائي: فرغ الضغط',
    'GENERIC—VERIFY: air springs and reservoirs store pressure ' +
    'that can move the car or burst a bellows when disturbed. ' +
    'Put the system in jack/service mode where provided, ' +
    'depressurise by the manual procedure before opening lines/' +
    'removing units, support the car on stands, and never work ' +
    'under an air-suspended car held up only by its air system.'),
  part('subframe-mounts', 'Subframe mounts / bushes',
    'جلب الإطار الفرعي',
    'GENERIC—VERIFY: the subframe carries suspension/steering ' +
    '(and sometimes engine) loads into the body through rubber ' +
    'mounts. Torn/collapsed mounts knock on acceleration/braking/' +
    'bumps, let geometry shift under load, and can make ' +
    'alignment readings change. Check mount rubber, bolt ' +
    'tightness/corrosion, and subframe alignment dowels/holes ' +
    'after any subframe drop.'),
  part('subframe-corrosion', 'Subframe and mounting-point corrosion',
    'صدأ الإطار الفرعي ونقاط التثبيت',
    'GENERIC—VERIFY: rust at subframe, arm brackets, spring ' +
    'seats and damper turrets is structural, not cosmetic: ' +
    'perforation or cracking around a suspension mount can fail ' +
    'inspection and, worst case, let a mount tear out. Probe ' +
    'suspect areas properly, photograph findings, and judge ' +
    'repair/weld only by maker/approved methods.'),
  part('geometry-bent-parts', 'Bent parts after kerb/pothole impact',
    'قطع معوجة بعد صدمة',
    'GENERIC—VERIFY: a hard kerb/pothole hit can bend a tie rod, ' +
    'arm, strut, carrier or wheel and shift the subframe, ' +
    'showing as off-centre wheel, pull, or one alignment angle ' +
    'far out while others are fine. Compare measurements side ' +
    'to side (wheelbase, setback, KPI/camber split) and replace ' +
    'bent safety parts — never straighten steering/suspension ' +
    'arms by heat or force.'),
  part('torque-angle-bolts', 'Suspension bolt torques and stretch bolts',
    'عزم براغي التعليق والبراغي الممتدة',
    'GENERIC—VERIFY: many suspension/steering bolts are ' +
    'torque-plus-angle stretch bolts that must be renewed, ' +
    'fitted dry/oiled exactly as specified, and tightened in ' +
    'sequence (some at ride height). Reusing a stretch bolt or ' +
    'guessing torque risks a joint loosening or snapping. All ' +
    'torques/angles are manual-only for the exact car.')
];

/* ---------------- fault checklist ---------------- */

function fault(id, en, darija, cause, next) {
  return { id: id, en: en, darija: darija, cause: cause, next: next };
}

var FAULTS = [
  fault('fault-knock-bumps', 'Knock / clunk over bumps',
    'طقطقة فوق الحفر',
    'Likely drop links, anti-roll bar D-bushes, top mount, ball ' +
    'joint, damper mount, or subframe mount (generic). Small ' +
    'sharp bumps at low speed point first to drop links.',
    'Road-test to reproduce, then lever/feel each joint and link ' +
    'on a lift, compare sides, check damper/top-mount fixings ' +
    'and subframe bolts; confirm play before replacing parts.'),
  fault('fault-creak', 'Creak / groan over bumps or steering',
    'صرير في الحفر ولا في التوجيه',
    'Likely dry/worn rubber bushes, anti-roll bar D-bushes, top ' +
    'mount bearing, ball joint drying out, or spring seating ' +
    '(generic). Cold/wet weather often changes the noise.',
    'Localise with a helper bouncing/steering while you listen ' +
    'and feel components; inspect boots/bushes; do not spray ' +
    'random lubricant into joints as a "fix".'),
  fault('fault-wander', 'Wandering / vague straight-line feel',
    'الطوموبيل كتتمايل في الطريق المستقيم',
    'Likely worn tie rods/rack mounts/bushes, too little toe-in ' +
    'or caster, wrong tyre pressures/sizes, weak dampers, or ' +
    'rear bush wear steering the axle (generic).',
    'Check pressures/sizes first, then play in steering and ' +
    'suspension joints, ride height, and a four-wheel alignment ' +
    'printout against spec before adjusting.'),
  fault('fault-pull', 'Pulling to one side driving',
    'الطوموبيل كتجر لجهة وحدة',
    'Likely tyre conicity/pressures, camber/caster split, ' +
    'thrust angle, dragging brake, bent parts, or EPS torque-' +
    'sensor offset (generic).',
    'Test both directions on flat road, swap front tyres side ' +
    'to side if allowed, check brake drag/temperatures, then ' +
    'alignment values side to side; read EPS codes if fitted.'),
  fault('fault-uneven-tyre-wear', 'Uneven tyre wear',
    'تآكل غير متساوي في الإطارات',
    'Likely toe scrub (feathering), camber/bent parts (one ' +
    'shoulder), pressures (both shoulders/centre), or damper/' +
    'bearing cupping (generic).',
    'Read the wear pattern, measure tread inner/centre/outer, ' +
    'check pressures, joints, bearings and dampers, then ' +
    'alignment; new tyres without fixing cause wear out again.'),
  fault('fault-heavy-steering', 'Heavy steering',
    'المقود ثقيل',
    'Likely PAS fluid level/spec/pump/belt, EPS voltage/fault, ' +
    'seized column UJ or top-mount bearing, low tyre pressures, ' +
    'or geometry (caster/KPI) after damage (generic).',
    'Check pressures, fluid level/condition or EPS codes/' +
    'voltage, feel for tight spots lock to lock with wheels ' +
    'raised, and inspect UJs/mount bearings before the rack.'),
  fault('fault-vibration', 'Vibration through wheel / body at speed',
    'اهتزاز في المقود ولا الجسم',
    'Likely wheel imbalance or bent wheel/tyre defect, bearing ' +
    'wear, driveshaft/CV issues, or loose/worn joints letting ' +
    'the wheel shimmy (generic). Braking-only vibration points ' +
    'more to brakes.',
    'Note speed range and whether braking/accelerating changes ' +
    'it, inspect tyres/wheels for damage and runout, check ' +
    'balance, bearing play/noise and joint play.'),
  fault('fault-bouncy', 'Bouncy / floaty ride, nose dive, roll',
    'الطوموبيل كتنقز وكتميل بزاف',
    'Likely weak dampers, broken/sagged springs, disconnected/' +
    'broken anti-roll bar link, or air suspension at wrong ' +
    'height (generic).',
    'Bounce-test each corner, inspect dampers for leaks, ' +
    'springs for breakage, links/bar connected, ride heights ' +
    'side to side; replace dampers in axle pairs.'),
  fault('fault-steering-noise', 'Noise when steering (whine, groan, twang)',
    'صوت عند تدوير المقود',
    'Whine/groan: PAS low fluid/air/pump or EPS motor load; ' +
    'spring twang/clunk: top-mount bearing seizing; knock: tie ' +
    'rod/rack mounts (generic).',
    'Check PAS fluid level/foam or EPS codes, listen at pump/' +
    'rack/column, watch springs rotate for wind-up, feel tie ' +
    'rods for play while a helper rocks the wheel.'),
  fault('fault-sitting-low', 'Car sitting low / leaning / corner down',
    'الطوموبيل هابطة ولا مائلة',
    'Likely broken/sagged spring, collapsed top mount, air ' +
    'leak/compressor/valve fault, wrong parts fitted, or load/' +
    'tyre pressure (generic).',
    'Measure ride heights on level ground, inspect springs/' +
    'seats/mounts, leak-test air system per manual; do not ' +
    'align until height is correct.')
];

/* ---------------- checklist ---------------- */

function check(id, en, darija) {
  return { id: id, en: en, darija: darija };
}

var CHECKS = [
  check('check-pressures-sizes', 'Tyre pressures and sizes correct, matched',
    'ضغط ومقاسات الإطارات صحيحة'),
  check('check-ride-height', 'Ride heights measured, compared to manual',
    'الارتفاع مقاس ومقارن مع الدليل'),
  check('check-dampers', 'Dampers checked: leaks, bounce, mounts, pairs',
    'الممتصات متشافين: تسريب وارتداد'),
  check('check-springs', 'Springs checked: broken coils, seats, corrosion',
    'النوابض متشافين: كسر وصدأ'),
  check('check-joints-bushes', 'Ball joints, bushes, drop links lever-checked',
    'المفاصل والجلب متفحصين بالرافعة'),
  check('check-bearings', 'Wheel bearings: noise, play, ABS signal proven',
    'محامل العجلات وإشارة ABS سليمين'),
  check('check-steering-play', 'Steering play, tie rods, gaiters, rack mounts',
    'خلوص التوجيه والقضبان والأغطية'),
  check('check-pas-eps', 'PAS fluid spec/level or EPS codes/calibration',
    'زيت التوجيه ولا أكواد EPS'),
  check('check-ride-height-tighten', 'Bonded bush pivots tightened at ride height',
    'براغي الجلب مشدودين في ارتفاع السير'),
  check('check-torques', 'All torques/angles to manual, stretch bolts renewed',
    'العزم حسب الدليل والبراغي الجداد'),
  check('check-alignment', 'Four-wheel alignment to spec, printout kept',
    'ضبط الزوايا حسب المواصفات'),
  check('check-road-test', 'Road test: straight, centred, quiet, no pull',
    'تجربة الطريق: مستقيمة وبلا جر')
];

/* ---------------- safety ---------------- */

var SAFETY = [
  { id: 'safety-generic', darija: 'الزوايا والعزم غير من الدليل الرسمي',
    en: 'Alignment angles, ride heights, torques, PAS fluid spec ' +
      'and test limits only from the official manual / alignment ' +
      'database for the exact car — this guide is GENERIC—VERIFY, ' +
      'not OEM.' },
  { id: 'safety-spring-compressor', darija: 'ضاغط النابض خطير بزاف',
    en: 'A compressed coil spring stores lethal energy. Use the ' +
      'correct spring compressor for the strut, seat it fully, ' +
      'compress evenly, keep hands/face out of the spring path, ' +
      'and never undo the top nut until the spring load is off ' +
      'the mount. If in doubt, use a caged/bench compressor or ' +
      'do not strip the strut.' },
  { id: 'safety-support', darija: 'سند الطوموبيل مزيان قبل ما تخدم',
    en: 'Support the car properly on stands on solid ground, ' +
      'wheels chocked, never rely on a jack alone — suspension ' +
      'work involves pulling/levering forces that can shift a ' +
      'car. Never work under a car held only by a jack or by ' +
      'its air suspension.' },
  { id: 'safety-air-suspension', darija: 'فرغ ضغط التعليق الهوائي قبل الخدمة',
    en: 'Air suspension: use jack/service mode and depressurise ' +
      'by the manual procedure before opening lines or removing ' +
      'units. Stored air pressure can move the car or burst a ' +
      'bellows without warning.' },
  { id: 'safety-gas-damper', darija: 'ما تسخنش وما تفتحش ممتص الغاز',
    en: 'Never heat, weld, drill or open a gas damper/strut — ' +
      'pressurised gas and oil inside can eject parts. Dispose ' +
      'of old dampers by the maker/local method.' },
  { id: 'safety-steering-airbag', darija: 'احذر الوسادة الهوائية في المقود',
    en: 'Steering column/wheel work involves the airbag and ' +
      'clock spring: follow the manual power-down procedure, ' +
      'keep the wheel/rack centred so the clock spring is not ' +
      'torn, and never probe airbag circuits with a test lamp/' +
      'multimeter.' },
  { id: 'safety-road-test', darija: 'جرب في بلاصة آمنة بعد الخدمة',
    en: 'Road-test in a safe place after suspension/steering ' +
      'work: gentle bumps and steering first, check straight-' +
      'line, wheel centre, noises and warning lamps, then normal ' +
      'speeds. Recheck wheel torque per manual.' },
  { id: 'safety-do-not-drive', darija: 'مفصل فيه خلوص يعني ما تسوقش',
    en: 'Proven ball-joint/tie-rod play, a broken spring gouging ' +
      'a tyre, a corner collapsed on air suspension, or steering ' +
      'that sticks/heavy with warning lamp = do not drive until ' +
      'fixed. Tell the driver plainly.' }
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

var DEG = Math.PI / 180;

/* rimInchToMm(inches) -> rim diameter mm (1 inch = 25.4 mm exact).
   Null for junk / zero / out of plausible car-rim range. */
function rimInchToMm(inches) {
  var v = parseNum(inches);
  if (v == null || v <= 0 || v > 30) return null;
  return round1(v * 25.4);
}

/* toeMmToDeg(toeMm, rimDiameterMm) -> toe angle in degrees for ONE
   wheel when toeMm is the linear offset measured across the stated
   rim diameter: angle = atan(toeMm / rimDiameterMm). Sign kept
   (positive = toe-in by the caller's convention). Null for junk,
   zero/negative rim, or absurd values. Conversion only — target
   toe is manual/alignment-database only. */
function toeMmToDeg(toeMm, rimDiameterMm) {
  var t = parseNum(toeMm), d = parseNum(rimDiameterMm);
  if (t == null || d == null) return null;
  if (t < -50 || t > 50 || d < 100 || d > 900) return null;
  return round3(Math.atan(t / d) / DEG);
}

/* toeDegToMm(toeDeg, rimDiameterMm) -> linear toe mm at the stated
   rim diameter for ONE wheel: mm = tan(angle) * rimDiameterMm.
   Inverse of toeMmToDeg. Null for junk / zero rim / absurd angle. */
function toeDegToMm(toeDeg, rimDiameterMm) {
  var a = parseNum(toeDeg), d = parseNum(rimDiameterMm);
  if (a == null || d == null) return null;
  if (a < -10 || a > 10 || d < 100 || d > 900) return null;
  return round2(Math.tan(a * DEG) * d);
}

/* totalToeDeg(leftDeg, rightDeg) -> sum (total toe angle).
   Null for junk/out of range. */
function totalToeDeg(leftDeg, rightDeg) {
  var l = parseNum(leftDeg), r = parseNum(rightDeg);
  if (l == null || r == null) return null;
  if (l < -10 || l > 10 || r < -10 || r > 10) return null;
  return round3(l + r);
}

/* angleDiffDeg(leftDeg, rightDeg) -> signed left-minus-right
   difference (e.g. cross-camber / cross-caster split). Null junk. */
function angleDiffDeg(leftDeg, rightDeg) {
  var l = parseNum(leftDeg), r = parseNum(rightDeg);
  if (l == null || r == null) return null;
  if (l < -30 || l > 30 || r < -30 || r > 30) return null;
  return round3(l - r);
}

/* degToDegMin(deg) -> {sign, degrees, minutes, totalMinutes, label}
   e.g. -1.5 -> sign -1, 1 degree, 30 minutes, "-1°30′".
   Minutes rounded to whole minutes with 60-minute carry.
   Null for junk or |deg| > 180. */
function degToDegMin(deg) {
  var v = parseNum(deg);
  if (v == null || v < -180 || v > 180) return null;
  var sign = v < 0 ? -1 : 1;
  var totalMinutes = Math.round(Math.abs(v) * 60);
  var degrees = Math.floor(totalMinutes / 60);
  var minutes = totalMinutes % 60;
  if (totalMinutes === 0) sign = 1;
  return {
    sign: sign, degrees: degrees, minutes: minutes,
    totalMinutes: sign * totalMinutes,
    label: (sign < 0 ? '-' : '') + degrees + '°' +
      (minutes < 10 ? '0' : '') + minutes + '′'
  };
}

/* degMinToDeg(degrees, minutes) -> decimal degrees.
   Sign comes from degrees (negative degrees subtract minutes);
   minutes must be 0..59.999. Null for junk/out of range.
   Note: -0 degrees cannot carry a sign in JS numbers, so values
   between -1 and 0 degrees should be entered as e.g. (-0.5 deg
   via degToDegMin inverse) — use minutes with degrees 0 only
   for positive angles. */
function degMinToDeg(degrees, minutes) {
  var d = parseNum(degrees), m = parseNum(minutes);
  if (d == null || m == null) return null;
  if (d < -180 || d > 180 || m < 0 || m >= 60) return null;
  var sign = d < 0 ? -1 : 1;
  return round3(sign * (Math.abs(d) + m / 60));
}

/* rideHeightVerdict(leftMm, rightMm) -> side-to-side comparison of
   USER-ENTERED ride heights. Generic flag only: <=5 mm 'even',
   <=15 mm 'check', >15 mm 'flag'. These flags are NOT OEM
   tolerances — the manual figure/points for the exact car decide.
   Null for junk/zero/absurd heights. */
function rideHeightVerdict(leftMm, rightMm) {
  var l = parseNum(leftMm), r = parseNum(rightMm);
  if (l == null || r == null) return null;
  if (l <= 0 || r <= 0 || l > 1000 || r > 1000) return null;
  var diff = round1(l - r);
  var abs = round1(Math.abs(l - r));
  var higher = diff > 0 ? 'left' : (diff < 0 ? 'right' : 'neither');
  var code = abs <= 5 ? 'even' : (abs <= 15 ? 'check' : 'flag');
  var label = code === 'even'
    ? 'Sides within ' + abs + ' mm (generic flag only) — still ' +
      'compare with the manual ride-height figure/points ' +
      '(GENERIC—VERIFY)'
    : code === 'check'
      ? 'Side-to-side difference ' + abs + ' mm, ' + higher +
        ' higher (generic flag only) — check load, pressures, ' +
        'springs/mounts and manual figure (GENERIC—VERIFY)'
      : 'Side-to-side difference ' + abs + ' mm, ' + higher +
        ' higher (generic flag only) — investigate broken/sagged ' +
        'spring, mount, air leak or bent parts before alignment ' +
        '(GENERIC—VERIFY)';
  return {
    leftMm: round1(l), rightMm: round1(r),
    diffMm: diff, absDiffMm: abs, higherSide: higher,
    code: code, label: label, generic: GENERIC
  };
}

function rideHeightDiffMm(leftMm, rightMm) {
  var v = rideHeightVerdict(leftMm, rightMm);
  return v ? v.diffMm : null;
}

/* damperBounceVerdict(bounces) -> generic bounce-test verdict.
   bounces = oscillations counted after releasing a pushed-down
   corner. 0: check test method/seized; 1: settles (generic ok);
   2: borderline/watch; >=3: weak suspect. Screening only, never
   an OEM pass/fail. Null for junk, negative, non-integer, >20. */
function damperBounceVerdict(bounces) {
  var b = parseNum(bounces);
  if (b == null || b < 0 || b > 20 || Math.floor(b) !== b) return null;
  var code, label;
  if (b === 0) {
    code = 'check-method';
    label = 'No oscillation counted — check test method, seized ' +
      'damper/bush or very stiff spring; bounce test alone proves ' +
      'nothing (GENERIC—VERIFY)';
  } else if (b === 1) {
    code = 'settles';
    label = 'Settles in about one rebound — generic screening ' +
      'sign of a controlling damper; still check leaks, mounts ' +
      'and road behaviour (GENERIC—VERIFY)';
  } else if (b === 2) {
    code = 'borderline';
    label = 'Two oscillations — borderline generic flag; compare ' +
      'the other side, check leaks/age/mileage and road test ' +
      '(GENERIC—VERIFY)';
  } else {
    code = 'weak-suspect';
    label = b + ' oscillations — damper control weak suspect ' +
      '(generic flag); inspect leaks/mounts, compare sides, ' +
      'replace in axle pairs if confirmed (GENERIC—VERIFY)';
  }
  return { bounces: b, code: code, label: label, generic: GENERIC };
}

/* steeringWheelTravelDeg(turnsLockToLock) -> total steering-wheel
   travel in degrees (turns * 360). Null junk/zero/absurd. */
function steeringWheelTravelDeg(turnsLockToLock) {
  var t = parseNum(turnsLockToLock);
  if (t == null || t <= 0 || t > 10) return null;
  return round1(t * 360);
}

/* avgRoadWheelAngleDeg(turnsLockToLock, steeringRatio) -> average
   road-wheel angle from centre to one lock, in degrees:
   (turns * 360 / 2) / ratio. Ratio is USER-ENTERED maker data —
   this guide supplies none. Real inner/outer wheel angles differ
   (Ackermann), so this is an average only. Null junk/zero. */
function avgRoadWheelAngleDeg(turnsLockToLock, steeringRatio) {
  var t = parseNum(turnsLockToLock), ratio = parseNum(steeringRatio);
  if (t == null || ratio == null) return null;
  if (t <= 0 || t > 10 || ratio <= 0 || ratio > 40) return null;
  return round2((t * 180) / ratio);
}

/* tyreWearVerdict(innerMm, outerMm) -> inner-vs-outer tread depth
   comparison from USER-ENTERED measurements. Generic flag only:
   <=0.5 mm 'even'; otherwise 'inner-wear'/'outer-wear', with
   'flag' severity above 2 mm difference. Suggests where to look
   (camber/toe/pressures/parts), never a diagnosis alone.
   Null for junk/negative/absurd depths. */
function tyreWearVerdict(innerMm, outerMm) {
  var i = parseNum(innerMm), o = parseNum(outerMm);
  if (i == null || o == null) return null;
  if (i < 0 || o < 0 || i > 30 || o > 30) return null;
  var diff = round2(i - o); /* positive: inner has MORE tread left */
  var abs = round2(Math.abs(i - o));
  var code, label;
  if (abs <= 0.5) {
    code = 'even';
    label = 'Inner/outer tread within ' + abs + ' mm (generic ' +
      'flag only) — still check pressures, feathering and ' +
      'alignment history (GENERIC—VERIFY)';
  } else if (diff < 0) {
    code = 'inner-wear';
    label = 'Inner shoulder worn ' + abs + ' mm more than outer ' +
      '(generic flag) — check camber/toe, bent/worn parts and ' +
      'pressures; measure alignment before new tyres ' +
      '(GENERIC—VERIFY)';
  } else {
    code = 'outer-wear';
    label = 'Outer shoulder worn ' + abs + ' mm more than inner ' +
      '(generic flag) — check camber/toe, cornering wear, ' +
      'pressures and worn joints; measure alignment ' +
      '(GENERIC—VERIFY)';
  }
  return {
    innerMm: round2(i), outerMm: round2(o),
    diffMm: diff, absDiffMm: abs,
    severity: abs <= 0.5 ? 'even' : (abs <= 2 ? 'check' : 'flag'),
    code: code, label: label, generic: GENERIC
  };
}

function tyreWearDiffMm(innerMm, outerMm) {
  var v = tyreWearVerdict(innerMm, outerMm);
  return v ? v.diffMm : null;
}

/* ---------------- state (local only) ---------------- */

var CHECK_BY_ID = {};
CHECKS.forEach(function (c) { CHECK_BY_ID[c.id] = c; });

function emptyState() {
  return {
    version: 1,
    toeMm: null, rimDiameterMm: null, toeDeg: null,
    angleDeg: null, angleDegPart: null, angleMinPart: null,
    rideLeftMm: null, rideRightMm: null,
    bounceCount: null,
    steeringTurns: null, steeringRatio: null,
    tyreInnerMm: null, tyreOuterMm: null,
    checks: {}, notes: ''
  };
}

function cleanRange(v, lo, hi) {
  var n = parseNum(v);
  if (n == null || n < lo || n > hi) return null;
  return round2(n);
}

function sanitizeState(raw) {
  var out = emptyState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  out.toeMm = cleanRange(raw.toeMm, -50, 50);
  out.rimDiameterMm = cleanRange(raw.rimDiameterMm, 100, 900);
  out.toeDeg = cleanRange(raw.toeDeg, -10, 10);
  out.angleDeg = cleanRange(raw.angleDeg, -180, 180);
  out.angleDegPart = cleanRange(raw.angleDegPart, -180, 180);
  out.angleMinPart = cleanRange(raw.angleMinPart, 0, 59.99);
  out.rideLeftMm = cleanRange(raw.rideLeftMm, 0, 1000);
  out.rideRightMm = cleanRange(raw.rideRightMm, 0, 1000);
  var b = parseNum(raw.bounceCount);
  out.bounceCount = (b == null || b < 0 || b > 20 ||
    Math.floor(b) !== b) ? null : b;
  out.steeringTurns = cleanRange(raw.steeringTurns, 0, 10);
  out.steeringRatio = cleanRange(raw.steeringRatio, 0, 40);
  out.tyreInnerMm = cleanRange(raw.tyreInnerMm, 0, 30);
  out.tyreOuterMm = cleanRange(raw.tyreOuterMm, 0, 30);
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
  var toeDegFromMm = toeMmToDeg(s.toeMm, s.rimDiameterMm);
  var toeMmFromDeg = toeDegToMm(s.toeDeg, s.rimDiameterMm);
  var dm = degToDegMin(s.angleDeg);
  var dec = degMinToDeg(s.angleDegPart, s.angleMinPart);
  var ride = rideHeightVerdict(s.rideLeftMm, s.rideRightMm);
  var bounce = damperBounceVerdict(s.bounceCount);
  var road = avgRoadWheelAngleDeg(s.steeringTurns, s.steeringRatio);
  var travel = steeringWheelTravelDeg(s.steeringTurns);
  var wear = tyreWearVerdict(s.tyreInnerMm, s.tyreOuterMm);
  var lines = [];
  lines.push('MecanoData — Suspension & steering (GENERIC—VERIFY — NOT OEM)');
  lines.push('Alignment angles, ride heights, torques, PAS fluid ' +
    'spec and test limits only from the official manual / ' +
    'alignment database for this exact car.');
  lines.push('');
  lines.push('Toe conversion (one wheel): ' + (toeDegFromMm == null
    ? '— enter toe mm and rim diameter mm'
    : s.toeMm + ' mm at ' + s.rimDiameterMm + ' mm rim = ' +
      toeDegFromMm + '°'));
  lines.push('Toe reverse: ' + (toeMmFromDeg == null
    ? '— enter toe degrees and rim diameter mm'
    : s.toeDeg + '° at ' + s.rimDiameterMm + ' mm rim = ' +
      toeMmFromDeg + ' mm'));
  lines.push('Angle deg→deg-min: ' + (dm == null
    ? '— enter decimal degrees'
    : s.angleDeg + '° = ' + dm.label));
  lines.push('Angle deg-min→deg: ' + (dec == null
    ? '— enter degrees and minutes'
    : s.angleDegPart + '° ' + s.angleMinPart + '′ = ' + dec + '°'));
  lines.push('Ride height side-to-side: ' + (ride == null
    ? '— enter left and right ride heights (manual points)'
    : 'left ' + ride.leftMm + ' mm, right ' + ride.rightMm +
      ' mm, difference ' + ride.absDiffMm + ' mm — ' + ride.label));
  lines.push('Damper bounce test: ' + (bounce == null
    ? '— enter oscillation count'
    : bounce.bounces + ' oscillation(s) — ' + bounce.label));
  lines.push('Steering: ' + (travel == null
    ? '— enter lock-to-lock turns'
    : s.steeringTurns + ' turns lock-to-lock = ' + travel +
      '° steering-wheel travel' + (road == null
        ? '; enter steering ratio for average road-wheel angle'
        : '; average road-wheel angle centre-to-lock ≈ ' + road +
          '° at entered ratio ' + s.steeringRatio + ':1 ' +
          '(GENERIC—VERIFY, Ackermann inner/outer differ)')));
  lines.push('Tyre wear inner/outer: ' + (wear == null
    ? '— enter inner and outer tread depths'
    : 'inner ' + wear.innerMm + ' mm, outer ' + wear.outerMm +
      ' mm, difference ' + wear.absDiffMm + ' mm — ' + wear.label));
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
  DAMPERS.forEach(function (it) { push('damper', it, it.en + ' ' + it.note); });
  SPRINGS.forEach(function (it) { push('spring', it, it.en + ' ' + it.note); });
  ARMS.forEach(function (it) { push('arm', it, it.en + ' ' + it.note); });
  BEARINGS.forEach(function (it) { push('bearing', it, it.en + ' ' + it.note); });
  STEERING.forEach(function (it) { push('steering', it, it.en + ' ' + it.note); });
  ALIGNMENT.forEach(function (it) { push('alignment', it, it.en + ' ' + it.note); });
  CHASSIS.forEach(function (it) { push('chassis', it, it.en + ' ' + it.note); });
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
    var raw = lsRaw(SUSP_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(SUSP_KEY, JSON.stringify(sanitizeState(state)));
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
  return '<div class="card" data-susp21-item="' + esc(it.id) + '">' +
    '<p><strong>' + esc(it.en) + '</strong></p>' + darijaHtml(it.darija) +
    bodyHtml + '</div>';
}

function noteCards(list) {
  return list.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');
}

/* renderSusp21(el) — parent integrates the tab; defensive, local only. */
function renderSusp21(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var faultHtml = FAULTS.map(function (it) {
    return cardHtml(it,
      '<p class="muted"><strong>Likely cause:</strong> ' + esc(it.cause) +
      '</p><p class="muted"><strong>Next check:</strong> ' + esc(it.next) +
      '</p>');
  }).join('');

  var checkHtml = CHECKS.map(function (it) {
    return '<div class="card" data-susp21-item="' + esc(it.id) + '">' +
      '<label><input type="checkbox" data-susp21-check="' + esc(it.id) +
      '"' + (state.checks[it.id] ? ' checked' : '') + '> <strong>' +
      esc(it.en) + '</strong></label>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (it) {
    return '<div class="card" data-susp21-item="' + esc(it.id) + '">' +
      '<p>⚠️ ' + esc(it.en) + '</p>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  function numInput(field, label, value, ph) {
    return '<label>' + label +
      '<input type="number" inputmode="decimal" step="0.1" ' +
      'data-susp21-field="' + field + '" value="' +
      esc(value == null ? '' : value) + '" placeholder="' + ph +
      '"></label>';
  }

  el.innerHTML =
    '<div class="card"><h3>🌀 Suspension &amp; steering</h3>' +
    '<p><span class="badge warnb">GENERIC—VERIFY — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Generic suspension/steering guide only — ' +
    'not OEM data. <strong>Alignment angles, ride heights, ' +
    'torques, PAS fluid spec and test limits only from the ' +
    'official manual / alignment database for the exact car.' +
    '</strong> Saved on this device only.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-susp21-search placeholder="e.g. toe, drop link, المقود">' +
    '</label>' +
    '<p class="muted" data-susp21-msg role="status" ' +
    'aria-live="polite"></p></div>' +

    '<div class="card"><h3>🧮 Calculators</h3>' +
    '<p class="muted">Toe conversion is for ONE wheel at the ' +
    'entered rim diameter — state per-wheel vs total and rim ' +
    'size. Targets are manual/database only.</p><div class="row">' +
    numInput('toeMm', 'Toe (mm, one wheel)', state.toeMm, 'e.g. 2') +
    numInput('rimDiameterMm', 'Rim diameter (mm)',
      state.rimDiameterMm, 'e.g. 406 (16")') +
    numInput('toeDeg', 'Toe (°, one wheel)', state.toeDeg, 'e.g. 0.3') +
    '</div><p data-susp21-toe-result></p>' +
    '<p class="muted">Camber/caster angle unit conversion.</p>' +
    '<div class="row">' +
    numInput('angleDeg', 'Decimal degrees (°)', state.angleDeg,
      'e.g. -1.5') +
    numInput('angleDegPart', 'Degrees part (°)', state.angleDegPart,
      'e.g. -1') +
    numInput('angleMinPart', 'Minutes (′)', state.angleMinPart,
      'e.g. 30') +
    '</div><p data-susp21-angle-result></p>' +
    '<p class="muted">Ride height: YOUR measured values at the ' +
    'manual points — generic side-to-side flag only.</p>' +
    '<div class="row">' +
    numInput('rideLeftMm', 'Ride height left (mm)',
      state.rideLeftMm, 'e.g. 360') +
    numInput('rideRightMm', 'Ride height right (mm)',
      state.rideRightMm, 'e.g. 358') +
    numInput('bounceCount', 'Bounce oscillations (count)',
      state.bounceCount, 'e.g. 1') +
    '</div><p data-susp21-ride-result></p>' +
    '<p data-susp21-bounce-result></p>' +
    '<p class="muted">Steering: ratio is maker data you enter — ' +
    'average road-wheel angle only (Ackermann differs).</p>' +
    '<div class="row">' +
    numInput('steeringTurns', 'Turns lock-to-lock',
      state.steeringTurns, 'e.g. 2.8') +
    numInput('steeringRatio', 'Steering ratio (:1)',
      state.steeringRatio, 'manual value') +
    '</div><p data-susp21-steering-result></p>' +
    '<p class="muted">Tyre tread inner vs outer (mm) — generic ' +
    'wear flag only.</p><div class="row">' +
    numInput('tyreInnerMm', 'Tread inner (mm)', state.tyreInnerMm,
      'e.g. 3.5') +
    numInput('tyreOuterMm', 'Tread outer (mm)', state.tyreOuterMm,
      'e.g. 5.5') +
    '</div><p data-susp21-wear-result></p></div>' +

    '<div class="card"><h3>🌀 Dampers / shock absorbers</h3>' +
    noteCards(DAMPERS) + '</div>' +
    '<div class="card"><h3>🌀 Springs &amp; MacPherson strut</h3>' +
    noteCards(SPRINGS) + '</div>' +
    '<div class="card"><h3>🦴 Wishbones, bushes, ball joints, ' +
    'anti-roll bar</h3>' + noteCards(ARMS) + '</div>' +
    '<div class="card"><h3>🎡 Wheel bearings</h3>' +
    noteCards(BEARINGS) + '</div>' +
    '<div class="card"><h3>🎯 Steering rack, PAS &amp; EPS</h3>' +
    noteCards(STEERING) + '</div>' +
    '<div class="card"><h3>📐 Alignment concepts</h3>' +
    noteCards(ALIGNMENT) + '</div>' +
    '<div class="card"><h3>📏 Ride height, air suspension, ' +
    'subframe</h3>' + noteCards(CHASSIS) + '</div>' +
    '<div class="card"><h3>🩺 Fault checklist</h3>' + faultHtml + '</div>' +
    '<div class="card"><h3>✅ Checklist</h3>' +
    '<p class="muted">Tick what is done; ticks go into the copied ' +
    'summary.</p>' + checkHtml + '</div>' +
    '<div class="card"><h3>⚠️ Safety</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes<input type="text" maxlength="500" ' +
    'data-susp21-field="notes" value="' + esc(state.notes) +
    '" placeholder="e.g. alignment printout values, heights"></label>' +
    '<div class="btnrow">' +
    '<button type="button" data-susp21-copy>Copy summary</button>' +
    '<button type="button" data-susp21-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-susp21-preview>' + esc(summaryText(state)) +
    '</pre></details></div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-susp21-msg]'); if (m) m.textContent = t; }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function refreshResults() {
    var toeDeg = toeMmToDeg(state.toeMm, state.rimDiameterMm);
    var toeMm = toeDegToMm(state.toeDeg, state.rimDiameterMm);
    var tEl = q('[data-susp21-toe-result]');
    if (tEl) tEl.textContent =
      'Toe: ' + (toeDeg == null
        ? '— enter toe mm + rim mm'
        : state.toeMm + ' mm at ' + state.rimDiameterMm +
          ' mm rim = ' + toeDeg + '° (one wheel)') +
      ' · ' + (toeMm == null
        ? 'enter toe ° + rim mm for mm'
        : state.toeDeg + '° = ' + toeMm + ' mm at that rim') +
      ' (GENERIC—VERIFY; target from manual/database).';
    var dm = degToDegMin(state.angleDeg);
    var dec = degMinToDeg(state.angleDegPart, state.angleMinPart);
    var aEl = q('[data-susp21-angle-result]');
    if (aEl) aEl.textContent =
      'Angle: ' + (dm == null ? '— enter decimal degrees'
        : state.angleDeg + '° = ' + dm.label) +
      ' · ' + (dec == null ? 'enter degrees + minutes'
        : state.angleDegPart + '° ' + state.angleMinPart +
          '′ = ' + dec + '°') + ' (GENERIC—VERIFY).';
    var ride = rideHeightVerdict(state.rideLeftMm, state.rideRightMm);
    var rEl = q('[data-susp21-ride-result]');
    if (rEl) rEl.textContent = 'Ride height: ' + (ride == null
      ? '— enter left and right heights at the manual points'
      : ride.label);
    var bounce = damperBounceVerdict(state.bounceCount);
    var bEl = q('[data-susp21-bounce-result]');
    if (bEl) bEl.textContent = 'Bounce test: ' + (bounce == null
      ? '— enter oscillation count' : bounce.label);
    var travel = steeringWheelTravelDeg(state.steeringTurns);
    var road = avgRoadWheelAngleDeg(state.steeringTurns,
      state.steeringRatio);
    var sEl = q('[data-susp21-steering-result]');
    if (sEl) sEl.textContent = 'Steering: ' + (travel == null
      ? '— enter lock-to-lock turns'
      : travel + '° wheel travel' + (road == null
        ? '; enter ratio for average road-wheel angle'
        : '; average road-wheel angle centre-to-lock ≈ ' + road +
          '°') + ' (GENERIC—VERIFY).');
    var wear = tyreWearVerdict(state.tyreInnerMm, state.tyreOuterMm);
    var wEl = q('[data-susp21-wear-result]');
    if (wEl) wEl.textContent = 'Tyre wear: ' + (wear == null
      ? '— enter inner and outer tread depths' : wear.label);
    var pre = q('[data-susp21-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  var RANGES = {
    toeMm: [-50, 50], rimDiameterMm: [100, 900], toeDeg: [-10, 10],
    angleDeg: [-180, 180], angleDegPart: [-180, 180],
    angleMinPart: [0, 59.99],
    rideLeftMm: [0, 1000], rideRightMm: [0, 1000],
    steeringTurns: [0, 10], steeringRatio: [0, 40],
    tyreInnerMm: [0, 30], tyreOuterMm: [0, 30]
  };
  Array.prototype.forEach.call(el.querySelectorAll('[data-susp21-field]'),
    function (input) {
      input.addEventListener('input', function () {
        var field = input.getAttribute('data-susp21-field');
        if (field === 'notes') {
          state.notes = cleanText(input.value, 500);
        } else if (field === 'bounceCount') {
          var b = parseNum(input.value);
          state.bounceCount = (b == null || b < 0 || b > 20 ||
            Math.floor(b) !== b) ? null : b;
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

  Array.prototype.forEach.call(el.querySelectorAll('[data-susp21-check]'),
    function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-susp21-check');
        if (!CHECK_BY_ID[id]) return;
        if (box.checked) state.checks[id] = true;
        else delete state.checks[id];
        persist();
        refreshResults();
      });
    });

  var search = q('[data-susp21-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(el.querySelectorAll('[data-susp21-item]'),
      function (node) {
        var on = !!hits[node.getAttribute('data-susp21-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80) ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-susp21-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-susp21-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderSusp21(el);
  });
}

var api = {
  renderSusp21: renderSusp21,
  DAMPERS: DAMPERS,
  SPRINGS: SPRINGS,
  ARMS: ARMS,
  BEARINGS: BEARINGS,
  STEERING: STEERING,
  ALIGNMENT: ALIGNMENT,
  CHASSIS: CHASSIS,
  FAULTS: FAULTS,
  CHECKS: CHECKS,
  SAFETY: SAFETY,
  SUSP_KEY: SUSP_KEY,
  GENERIC: GENERIC,
  rimInchToMm: rimInchToMm,
  toeMmToDeg: toeMmToDeg,
  toeDegToMm: toeDegToMm,
  totalToeDeg: totalToeDeg,
  angleDiffDeg: angleDiffDeg,
  degToDegMin: degToDegMin,
  degMinToDeg: degMinToDeg,
  rideHeightVerdict: rideHeightVerdict,
  rideHeightDiffMm: rideHeightDiffMm,
  damperBounceVerdict: damperBounceVerdict,
  steeringWheelTravelDeg: steeringWheelTravelDeg,
  avgRoadWheelAngleDeg: avgRoadWheelAngleDeg,
  tyreWearVerdict: tyreWearVerdict,
  tyreWearDiffMm: tyreWearDiffMm,
  sanitizeState: sanitizeState,
  searchItems: searchItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoSusp21 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
