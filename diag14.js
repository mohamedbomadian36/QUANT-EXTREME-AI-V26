'use strict';
/* MecanoData v14 — NEW guided symptom trees (LOCAL ONLY, not deployed).
   Honest labelling: GENERIC workshop decision trees from general practice.
   This is NOT OEM / Autodata / HaynesPro guided diagnostics: no licensed
   OEM procedures, specs, wiring diagrams or labour times are included.
   Every numeric range below is a GENERIC orientation value — verify the
   exact spec for the engine/gearbox code before condemning a part.
   Likely causes are ranked POSSIBILITIES to test, never a certainty.
   Avoids duplicating workshop.js trees (no-start, misfire, overheating,
   battery drain, DPF, ABS/ESP, AC, general noise): these trees go deeper
   on different symptoms. Pure helpers exported for Node tests; DOM only
   in renderDiag14. IDs prefixed d14. */
(function () {

var esc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
};

/* ---------- node constructors (keep tree data compact + uniform) ----------
   Q: question node. options = [[label, nextNodeId], ...]
      extra.measure = {prompt, generic} measurement prompt w/ generic range
      extra.help = extra explanation, extra.safety = safety note on node
   E: terminal node. causes = ranked possibilities (most likely first),
      checks = next tests to confirm, parts = parts-search query suggestion,
      extra.stop = true => safety stop (do not drive / do not continue)   */
function Q(q, options, extra) {
  var n = { type: 'q', q: q, options: options.map(function (o) {
    return { label: o[0], next: o[1] };
  }) };
  if (extra) { n.help = extra.help || ''; n.measure = extra.measure || null; n.safety = extra.safety || ''; }
  return n;
}
function E(title, causes, checks, parts, extra) {
  var n = { type: 'end', title: title, causes: causes, checks: checks, parts: parts,
    stop: !!(extra && extra.stop), safety: (extra && extra.safety) || '' };
  return n;
}
var GENERIC = 'GENERIC range — verify exact spec for this engine/vehicle code before replacing parts.';

/* ================= TREES ================= */
var TREES = [

/* ---- 1. Clutch ---- */
{ id: 'clutch-slip-judder', icon: '⚙️',
  title: 'Clutch slip / judder / drag',
  darija: 'لومبرياج كيزلق ولا كيرجف',
  keywords: 'clutch slip judder drag bite point embrayage patine broute لومبرياج كيزلق كيرجف دواسة',
  safety: 'Road test only where safe. A slipping clutch overheats fast — short tests, no repeated full-throttle slips.',
  parts: 'clutch kit DMF flywheel release bearing',
  start: 'symptom',
  nodes: {
    symptom: Q('What is the main clutch complaint?', [
      ['Revs rise, speed does not (slip)', 'slipWhen'],
      ['Shudder/judder pulling away', 'judderWhen'],
      ['Gears crunch / hard to engage, car creeps with pedal down (drag)', 'dragPedal'],
      ['Pedal feel wrong (soft, spongy, stays down, very high/low bite)', 'pedalFeel']
    ]),
    slipWhen: Q('When does it slip?', [
      ['Only high gear, full throttle / uphill', 'slipConfirm'],
      ['Every gear, even gentle driving', 'slipSevere'],
      ['Only when hot / after long drive', 'slipHot']
    ], { help: 'Classic test (generic): steady speed in a high gear, full throttle briefly — revs flare without speed = slip. Do it once, not repeatedly.' }),
    slipConfirm: E('Clutch slip confirmed pattern (high-gear load)',
      ['Worn friction disc (most common at high km)', 'Weak pressure plate springs', 'Oil contamination of disc (rear main / gearbox input seal)', 'DMF wear adding judder + slip feel'],
      ['Check for oil leak at bellhousing drain hole', 'Note bite point height + pedal free play vs similar car', 'If gearbox comes off: always inspect DMF play, rear main seal, input shaft seal'],
      'clutch kit 3-piece DMF flywheel rear main seal'),
    slipSevere: E('Severe slip in all gears — do not keep driving',
      ['Disc worn to rivets / broken pressure plate', 'Heavy oil contamination', 'Release mechanism holding clutch partly open (hydraulic/cable fault)'],
      ['Check pedal fully returns + free play exists', 'Check bellhousing for oil', 'Plan gearbox removal; quote kit + DMF inspection together'],
      'clutch kit DMF flywheel', { stop: true, safety: 'STOP: severe slip can leave the car stranded and overheats the flywheel. Recover / short gentle drive only.' }),
    slipHot: E('Slip only when hot',
      ['Hydraulic release not fully returning (master/slave, hose, fluid)', 'Disc/pressure plate at wear limit, heat finishes it', 'Wrong / contaminated fluid swelling seals'],
      ['When hot + slipping: crack bleed nipple briefly (catch fluid) — if slip stops, hydraulics are holding pressure', 'Check fluid colour/level, pedal return spring'],
      'clutch master cylinder slave cylinder clutch hose'),
    judderWhen: Q('Judder happens…', [
      ['Only pulling away in 1st/reverse, worse cold or on a hill', 'judderMounts'],
      ['Also vibration at idle / rattling that changes with pedal', 'judderDmf'],
      ['After recent clutch work', 'judderRecent']
    ]),
    judderMounts: E('Pull-away judder',
      ['Contaminated or glazed disc (oil, overheating)', 'Worn DMF (dual-mass flywheel) springs', 'Broken/soft engine or gearbox mounts', 'Uneven pressure plate / flywheel hot spots'],
      ['Lever-test mounts for excess movement', 'Check bellhousing oil leak', 'Idle rattle test: pedal up vs down (DMF/release bearing)'],
      'DMF flywheel clutch kit engine mount gearbox mount'),
    judderDmf: E('Idle rattle/vibration changing with pedal',
      ['DMF wear (rattle at idle, quieter with pedal down or slight revs)', 'Release bearing (noise starts when pedal pressed)', 'Input shaft bearing (noise in neutral, pedal up, stops pedal down)'],
      ['Listen: neutral, pedal up/down, slight revs — note exactly which state is noisy', 'Scan for misfire first: rough idle imitates DMF judder'],
      'DMF flywheel release bearing clutch kit'),
    judderRecent: E('Judder after recent clutch work',
      ['Disc fitted wrong way round / not centred', 'Flywheel not skimmed/replaced with hot spots', 'Mounts/subframe not torqued, driveshaft not seated', 'Hydraulics not bled (drag + judder)'],
      ['Re-check basics before stripping: mounts, shafts, bleed, pedal travel', 'Ask what was replaced: kit only, or DMF too?'],
      'clutch kit DMF flywheel'),
    dragPedal: Q('With pedal fully down, engine idling in gear on flat ground…', [
      ['Car creeps forward', 'dragHyd'],
      ['No creep, but 1st/reverse crunch at standstill', 'dragHyd'],
      ['Only one gear crunches, others fine', 'dragGear']
    ], { safety: 'Test on flat ground, foot ready on brake, nobody in front of the car.' }),
    dragHyd: Q('Pedal travel / fluid?', [
      ['Pedal soft/spongy or fluid low/dark', 'dragBleed'],
      ['Pedal firm, fluid ok, bite very low near floor', 'dragMech']
    ], { measure: { prompt: 'Measure pedal travel + bite point height from floor; compare before/after bleeding.', generic: 'No universal mm value — ' + GENERIC } }),
    dragBleed: E('Clutch drag — hydraulics first',
      ['Air in hydraulics / leaking slave or master cylinder', 'Old fluid, swollen hose', 'Pedal linkage / master pushrod wear'],
      ['Inspect slave + master for leaks (peel boot back)', 'Bleed with fresh correct fluid, retest creep', 'If bleed fixes it briefly then returns: a cylinder is drawing air'],
      'clutch slave cylinder master cylinder brake fluid'),
    dragMech: E('Clutch drag — mechanical',
      ['Disc sticking on input shaft splines (rust/dry)', 'Warped disc / broken disc springs', 'Pilot bearing seized (input shaft keeps turning)', 'Pressure plate fault'],
      ['Gearbox-off job: inspect splines, disc, pilot bearing, release fork/bearing travel'],
      'clutch kit pilot bearing release bearing'),
    dragGear: E('One gear crunches — suspect that synchro, not the clutch',
      ['Worn synchro ring on that gear', 'Wrong/old gearbox oil', 'Linkage/cable adjustment (gear not fully engaging)'],
      ['Check gearbox oil level + spec, linkage adjustment first', 'See the gearbox shifting tree'],
      'gearbox oil synchro ring'),
    pedalFeel: Q('Pedal problem is…', [
      ['Spongy / sinks slowly when held', 'dragBleed'],
      ['Stays on floor, must lift by hand', 'pedalStays'],
      ['Very heavy / stiff', 'pedalHeavy']
    ]),
    pedalStays: E('Pedal stays down',
      ['Master cylinder seals bypassing', 'Slave cylinder leak (fluid loss)', 'Broken pedal return / over-centre spring, seized release bearing'],
      ['Check fluid level first — low = find the leak before topping up', 'Look inside bellhousing / under gearbox for fluid'],
      'clutch master cylinder slave cylinder'),
    pedalHeavy: E('Heavy clutch pedal',
      ['Worn pressure plate fingers / dry release bearing guide', 'Seized cable (cable-operated cars)', 'Disc at end of life (geometry changes as it wears)'],
      ['Compare with similar car; check cable routing if fitted', 'Heavy + high bite + slip together = clutch kit time'],
      'clutch kit clutch cable')
  } },

/* ---- 2. Gearbox ---- */
{ id: 'gearbox-shifting', icon: '🕹️',
  title: 'Gearbox shifting (manual + auto generic)',
  darija: 'علبة السرعة صعيبة ولا كتضرب',
  keywords: 'gearbox shifting gears crunch automatic harsh shift delayed engagement boite vitesse علبة السرعة كتضرب تأخير',
  safety: 'Auto gearbox: never rev in neutral then drop into D. Hot ATF burns — gloves, eye protection.',
  parts: 'gearbox oil ATF filter',
  start: 'type',
  nodes: {
    type: Q('Which gearbox?', [
      ['Manual', 'manSymptom'],
      ['Automatic / DSG / CVT (generic path)', 'autoSymptom'],
      ['Not sure', 'typeHelp']
    ]),
    typeHelp: E('Identify the gearbox first',
      ['PRND selector = automatic/DSG/CVT type', 'Clutch pedal + H-pattern = manual'],
      ['Check selector + pedals, then restart this tree with the right type', 'Note gearbox code from sticker/manual before ordering oil'],
      'gearbox identification'),
    manSymptom: Q('Manual: main symptom?', [
      ['Crunch into one gear', 'manOneGear'],
      ['Hard into all gears, worse cold', 'manAllCold'],
      ['Hard into all gears, worse hot / at standstill', 'manDrag'],
      ['Jumps out of gear', 'manJump'],
      ['Whine / rumble that follows road speed or gear', 'manNoise']
    ]),
    manOneGear: E('Crunch in one gear (manual)',
      ['Synchro ring worn on that gear', 'Wrong oil viscosity/spec', 'Linkage not fully engaging that gear'],
      ['Oil level + correct spec first (cheapest test)', 'Check linkage/cables for play + adjustment', 'Double-declutch test: crunch gone = synchro confirmed pattern'],
      'gearbox oil synchro ring gear linkage cable'),
    manAllCold: Q('Does it free up when fully warm?', [
      ['Yes, fine when warm', 'manOil'],
      ['No, always stiff', 'manLinkage']
    ], { measure: { prompt: 'Check gearbox oil level with car level, at the filler/level plug.', generic: 'Level at plug edge on many boxes — procedure varies. ' + GENERIC } }),
    manOil: E('Stiff cold, fine warm (manual)',
      ['Old / wrong-spec gearbox oil (too thick cold)', 'Low oil level'],
      ['Change oil to exact spec for gearbox code; note what comes out (metal glitter = internal wear)', 'Retest cold next morning before deeper work'],
      'manual gearbox oil correct specification'),
    manLinkage: E('Stiff in all gears always (manual)',
      ['Worn/seized linkage, cables or selector mechanism', 'Clutch drag (see clutch tree)', 'Internal selector fork wear'],
      ['Disconnect linkage at gearbox: selector shaft moves freely by hand?', 'Clutch drag creep test before opening gearbox'],
      'gear linkage cable selector mechanism'),
    manDrag: E('Hard gears hot / at standstill (manual)',
      ['Clutch drag: disc not fully releasing', 'Hydraulics failing when hot'],
      ['Creep test + bleed test from clutch tree', 'If 1st engages easily engine-off but not running = clutch drag, not gearbox'],
      'clutch slave cylinder master cylinder'),
    manJump: E('Jumps out of gear (manual)',
      ['Worn synchro hub/dog teeth on that gear', 'Weak detent spring, worn selector fork', 'Mounts moving under load pulling linkage'],
      ['Check mounts + linkage adjustment first', 'Note: on load, on overrun, or both — write it on job card'],
      'gearbox synchro hub selector fork engine mount'),
    manNoise: Q('Noise behaviour?', [
      ['Whine in one gear only', 'manNoiseGear'],
      ['Rumble in neutral, stops with clutch pedal down', 'manNoiseInput'],
      ['Noise follows road speed in every gear incl. neutral coast', 'manNoiseFinal']
    ]),
    manNoiseGear: E('Whine in one gear (manual)',
      ['Worn gear pair / bearing for that gear', 'Low oil level starving top gears first'],
      ['Oil level + drain sample inspection for metal', 'Specialist gearbox assessment before strip'],
      'gearbox bearing set gearbox oil'),
    manNoiseInput: E('Neutral rumble, stops pedal-down (manual)',
      ['Input shaft bearing wear', 'Release bearing is the opposite pattern (noise pedal-down) — recheck'],
      ['Confirm pedal up/down pattern twice', 'Oil sample: metal = internal'],
      'gearbox input shaft bearing clutch kit'),
    manNoiseFinal: E('Road-speed noise in all gears (manual)',
      ['Final drive / differential bearings', 'Wheel bearing or tyre (see bearing-vs-tyre tree) — rule out first'],
      ['Swerve load test for wheel bearing', 'Lift + stethoscope on gearbox casing vs hubs (stands!)'],
      'differential bearing wheel bearing'),
    autoSymptom: Q('Automatic/DSG/CVT: main symptom?', [
      ['Harsh / jerky shifts', 'autoHarsh'],
      ['Delayed engagement D or R (pause, then thump)', 'autoDelay'],
      ['Slips / revs flare between shifts, or no drive', 'autoSlip'],
      ['Stuck in one gear / limp mode, warning light', 'autoLimp'],
      ['Shudder pulling away (DSG/CVT feel)', 'autoShudder']
    ], { help: 'Generic path only: DSG, CVT and torque-converter autos differ a lot inside. Scan codes + ATF level/condition before any parts.' }),
    autoHarsh: Q('Harsh shifts when?', [
      ['Cold only', 'autoFluid'],
      ['Hot only', 'autoFluid'],
      ['All the time, one shift worst', 'autoScan']
    ]),
    autoFluid: E('Harsh shifts cold or hot (auto generic)',
      ['ATF level wrong (low or overfilled) — temperature-dependent', 'Old/contaminated ATF, blocked filter', 'Adaptations need relearn after fluid/battery work'],
      ['Check ATF level at correct fluid temperature per procedure — level is meaningless cold on most autos', 'Scan codes + adaptation values', 'Fluid change + filter with exact spec ATF only'],
      'ATF automatic transmission fluid filter gasket',
      { measure: undefined }),
    autoScan: E('Harsh shift, one gear worst (auto generic)',
      ['Valve body / solenoid fault for that shift', 'Clutch pack wear for that gear', 'Engine torque signal wrong (MAF/throttle fault makes box shift harsh)'],
      ['Scan engine + gearbox codes together', 'Live data: commanded vs actual gear, slip rpm if available'],
      'valve body solenoid ATF filter'),
    autoDelay: E('Delayed engagement D/R (auto generic)',
      ['Low ATF level (most common)', 'Internal seal leak losing pressure, worse hot', 'Valve body / pump wear at high km'],
      ['ATF level at correct temperature first', 'Note delay seconds cold vs hot on job card', 'Burnt smell / dark fluid = internal wear evidence'],
      'ATF filter pan gasket'),
    autoSlip: E('Slip / flare / no drive (auto generic) — stop driving',
      ['Very low ATF / major leak', 'Worn clutch packs', 'Torque converter / pump failure'],
      ['Check for leaks + level before any road test', 'Scan codes; do not keep revving to move the car — heat destroys clutch packs'],
      'ATF gearbox specialist rebuild',
      { stop: true, safety: 'STOP: driving a slipping auto burns clutch packs in minutes. Recover if no drive.' }),
    autoLimp: E('Limp mode / stuck in gear (auto generic)',
      ['Sensor fault (speed, temperature, range switch)', 'Solenoid electrical fault', 'Low voltage / earth fault upsetting TCU'],
      ['Scan codes first — limp is the box protecting itself', 'Battery + charging check (see charging tree)', 'Check gearbox connector for oil ingress / corrosion'],
      'gearbox speed sensor range switch solenoid'),
    autoShudder: E('Pull-away shudder (DSG/CVT generic)',
      ['DSG clutch pack wear / adaptation drift', 'CVT belt/chain or start clutch issue', 'Engine misfire under light load imitating shudder', 'Worn mounts'],
      ['Scan engine for misfire counters first', 'DSG: clutch adaptation / basic settings per procedure (scanner)', 'Note shudder speed + throttle on job card'],
      'DSG clutch pack CVT fluid mounts')
  } },

/* ---- 3. Steering pull / vibration ---- */
{ id: 'steering-pull-vibration', icon: '🧭',
  title: 'Steering pull / vibration at speed',
  darija: 'السيارة كتمشي لجهة ولا كترجف فالسرعة',
  keywords: 'steering pull vibration wheel balance alignment tracking direction vibre كتمشي لجهة رجفة توازن عجلات',
  safety: 'Loose steering/suspension parts = do not road test at speed. Check wheel bolt torque first, always.',
  parts: 'wheel balancing alignment track rod end',
  start: 'symptom',
  nodes: {
    symptom: Q('Main complaint?', [
      ['Pulls to one side', 'pullWhen'],
      ['Vibration through steering wheel at speed', 'vibWheel'],
      ['Vibration through seat/floor, wheel fairly calm', 'vibSeat'],
      ['Steering wheel off-centre, car goes straight', 'offCentre'],
      ['Wander / vague, constant corrections', 'wander']
    ], { measure: { prompt: 'First: tyre pressures all round + sizes match per axle + wheel bolts torqued.', generic: 'Pressure = door label value, not a guess. ' + GENERIC } }),
    pullWhen: Q('Pull happens…', [
      ['All the time, even coasting', 'pullSwap'],
      ['Only under braking', 'pullBrake'],
      ['Only under acceleration', 'pullAccel']
    ]),
    pullSwap: Q('Swap front tyres left↔right (if not directional). Pull now…', [
      ['Pulls the other way / gone', 'pullTyre'],
      ['Same side as before', 'pullAlign']
    ], { help: 'Directional tyres: swap front↔rear same side instead, or test with known-good wheels.' }),
    pullTyre: E('Pull follows the tyre',
      ['Tyre conicity / internal belt shift', 'Uneven wear from old alignment fault', 'Mismatched tyres on axle'],
      ['Inspect tyre for bulge, uneven wear, age', 'Replace in axle pairs; alignment check after'],
      'tyre pair wheel alignment'),
    pullAlign: E('Pull stays same side after tyre swap',
      ['Alignment: camber/caster split side to side', 'Bent suspension arm / shifted subframe (kerb damage)', 'Brake dragging on pull side', 'Ride height difference (broken spring)'],
      ['Jack up: compare wheel spin drag side to side (brake drag)', 'Measure ride height both sides', '4-wheel alignment with printout — compare camber/caster split, not just toe'],
      'wheel alignment suspension arm coil spring'),
    pullBrake: E('Pull only under braking — see brake tree too',
      ['Seized caliper / slider on one side', 'Collapsed brake hose acting as one-way valve', 'Contaminated pads one side'],
      ['Compare disc temperatures after gentle drive (careful: hot) — cold side not working, hot side dragging', 'Strip + inspect both front brakes'],
      'brake caliper slider pins brake hose pads'),
    pullAccel: E('Pull under acceleration (torque steer / driveline)',
      ['Worn lower arm bushes letting geometry change under load', 'Driveshaft / CV joint fault', 'Engine/gearbox mounts soft or broken', 'Unequal driveshaft angles after lowering'],
      ['Lever-test arm bushes + mounts', 'Check for play in CV joints, intermediate bearing'],
      'lower arm bush engine mount driveshaft CV joint'),
    vibWheel: Q('Steering wheel vibration speed range?', [
      ['Starts ~80-100 km/h, may fade faster', 'vibBalance'],
      ['Worse under braking from speed', 'vibBrake'],
      ['At all speeds, worse with load/acceleration', 'vibShaft']
    ]),
    vibBalance: E('Speed-window steering vibration',
      ['Front wheel balance / lost weight', 'Bent rim or tyre out-of-round / flat spot', 'Wheel not centred on hub (wrong spigot, rust on hub face)'],
      ['Balance + road-force if available; spin wheel and watch rim edge for buckle', 'Clean hub face, correct centring rings'],
      'wheel balancing rim tyre'),
    vibBrake: E('Vibration under braking',
      ['Disc thickness variation / runout (often hub rust, not warped disc)', 'Uneven pad deposits', 'Loose caliper / worn bearing adding runout'],
      ['Dial gauge disc runout on hub; clean hub face first', 'Measure disc thickness at 8 points'],
      'brake discs pads wheel bearing',
      { }),
    vibShaft: E('Vibration under load at all speeds',
      ['Inner CV joint wear (tripod) — classic accel vibration', 'Driveshaft bent / balance weight lost', 'Mounts letting engine sit wrong'],
      ['Road test: vibration on throttle, gone on coast at same speed?', 'Inspect inner CV boots for grease loss'],
      'driveshaft inner CV joint engine mount'),
    vibSeat: E('Seat/floor vibration, wheel calm',
      ['Rear wheel balance / bent rear rim', 'Propshaft (RWD/AWD): centre bearing, UJ, balance', 'Rear tyre out-of-round'],
      ['Swap wheels front↔rear: vibration moves to steering = wheel/tyre', 'Propshaft: check centre bearing rubber + UJ play (stands!)'],
      'wheel balancing propshaft centre bearing tyre'),
    offCentre: E('Wheel off-centre, car tracks straight',
      ['Toe set without centring wheel at last alignment', 'Track rod adjusted one side only', 'Subframe shifted / steering rack not centred'],
      ['Alignment with wheel locked straight; equalise track rod lengths', 'Check rack centre: lock-to-lock turns equal both ways'],
      'wheel alignment track rod end'),
    wander: E('Wander / vague steering',
      ['Play: track rod ends, rack, column joint, ball joints, bearings', 'Toe-out or too little caster', 'Tyre pressures / mismatched tyres', 'Worn arm bushes'],
      ['Dry-park test: assistant rocks wheel, feel each joint', 'Alignment printout: toe + caster values'],
      'track rod end ball joint steering rack wheel alignment',
      { safety: 'Any real play in steering joints: repair before speed road test.' })
  } },

/* ---- 4. Brake pedal / pulling ---- */
{ id: 'brake-pedal-pull', icon: '🛑',
  title: 'Brake pedal soft / long / pulling',
  darija: 'دواسة الفران رخوة ولا السيارة كتمشي لجهة فالفران',
  keywords: 'brake pedal soft spongy long travel pulling sinking frein فران دواسة رخوة',
  safety: 'BRAKES: if pedal goes to floor or fluid is leaking, do not drive. Recover the car.',
  parts: 'brake pads discs caliper brake fluid',
  start: 'symptom',
  nodes: {
    symptom: Q('Main brake complaint?', [
      ['Pedal soft / spongy', 'softCheck'],
      ['Pedal sinks slowly when held at lights', 'sinkCheck'],
      ['Long pedal travel, then brakes work', 'longCheck'],
      ['Pulls to one side braking', 'pullCheck'],
      ['Pedal hard, poor braking, lots of leg effort', 'hardCheck'],
      ['Fluid level dropping / leak seen', 'leakStop']
    ]),
    leakStop: E('Brake fluid leak — safety stop',
      ['Hose, pipe, caliper, wheel cylinder or master cylinder leak'],
      ['Do not drive. Find leak: reservoir, master, pipes (rust!), hoses, each caliper/cylinder', 'After repair: bleed full system, pedal firm before moving'],
      'brake hose brake pipe caliper master cylinder',
      { stop: true, safety: 'STOP: hydraulic leak = pedal can go to floor without warning. Recover, do not top up and drive.' }),
    softCheck: Q('Recent brake work / fluid change?', [
      ['Yes, since then soft', 'softAir'],
      ['No, came on gradually', 'softFluid']
    ], { measure: { prompt: 'Test brake fluid moisture with tester; check level + colour.', generic: 'Moisture above roughly 3% = change fluid (generic tester scale). ' + GENERIC } }),
    softAir: E('Spongy after brake work',
      ['Air left in system (bleed order / ABS modulator needs scanner bleed)', 'Caliper fitted wrong side: bleed nipple not at top', 'Pads not seated / sliders seized giving flex feel'],
      ['Check nipple position on each caliper first — free fix', 'Bleed in correct sequence; ABS bleed function on scanner if pedal stays soft'],
      'brake fluid bleed kit'),
    softFluid: E('Spongy, gradual',
      ['Old fluid absorbed moisture (boils easier, pedal goes soft hot)', 'Flexible hose ballooning under pressure', 'Master cylinder seals starting to bypass'],
      ['Fluid moisture test + hose inspection while assistant presses pedal', 'Change fluid fully, retest before condemning master'],
      'brake fluid brake hose master cylinder'),
    sinkCheck: Q('Hold firm pedal 30 seconds, engine running. It…', [
      ['Sinks slowly toward floor, no leak visible', 'sinkMaster'],
      ['Sinks and fluid level drops', 'leakStop'],
      ['Stays firm — sinking was with engine off / vacuum change', 'sinkNormal']
    ], { safety: 'Stationary test only, handbrake on.' }),
    sinkMaster: E('Pedal sinks, no external leak',
      ['Master cylinder internal seal bypass (fluid slips past piston)', 'ABS modulator internal leak (rarer)'],
      ['Clamp test / blanking plugs per procedure to isolate master vs rest — only if trained + equipped', 'Replace master, bench bleed, full bleed'],
      'brake master cylinder brake fluid'),
    sinkNormal: E('Pedal behaviour may be normal vacuum effect',
      ['Pedal rises/falls slightly with engine start/stop = servo working', 'Slow sink only engine-off can be vacuum reserve emptying'],
      ['Compare with similar car; road test braking performance safely', 'Still check fluid age + pad wear'],
      'brake fluid pads'),
    longCheck: Q('Long travel: pumping pedal…', [
      ['Pumping brings pedal up firm', 'longAir'],
      ['Still long, handbrake travel also long (rear drums?)', 'longRear'],
      ['Long after pad change, improving with miles', 'longBed']
    ]),
    longAir: E('Long travel, pumps up',
      ['Air in hydraulics', 'Excess pad knock-back: warped disc / worn bearing pushing pads back', 'Rear caliper handbrake mechanism not adjusting'],
      ['Bleed first; if returns, check disc runout + bearing play', 'Check rear caliper lever movement + cable adjustment'],
      'brake fluid wheel bearing rear caliper'),
    longRear: E('Long pedal + long handbrake (drums)',
      ['Rear shoes worn / self-adjuster seized', 'Wheel cylinder leaking inside drum'],
      ['Drums off: shoe thickness, adjuster, cylinder boots for fluid', 'Adjust + bleed, retest pedal'],
      'brake shoes wheel cylinder adjuster kit'),
    longBed: E('Long pedal bedding in new pads',
      ['Pads not yet bedded / discs with lip', 'Piston pushed back, pads seating'],
      ['Gentle bedding stops per pad maker guidance', 'If not firm within short drive: re-inspect, do not just keep driving'],
      'brake pads discs'),
    pullCheck: Q('Pull under braking + any wheel hotter/colder after drive?', [
      ['One front disc much hotter', 'pullDrag'],
      ['One front disc much colder', 'pullDead'],
      ['Temperatures even, still pulls', 'pullOther']
    ], { help: 'Compare disc temps with IR thermometer after gentle drive — never touch discs.' }),
    pullDrag: E('Pull + one disc hot (dragging brake)',
      ['Seized caliper piston or sliders on hot side', 'Hose collapsed internally holding pressure', 'Handbrake cable/mechanism sticking (rear)'],
      ['Jack up (stands): wheel spin drag? Crack bleed nipple: frees = hose/hydraulic, still tight = caliper mechanical'],
      'brake caliper slider pins brake hose'),
    pullDead: E('Pull + one disc cold (brake not working that side)',
      ['Seized piston not applying', 'Pad seized in carrier / contaminated', 'Blocked hose/pipe to that caliper'],
      ['Strip both sides, compare pad wear', 'Pressure test per procedure if needed'],
      'brake caliper pads brake hose'),
    pullOther: E('Braking pull, temps even',
      ['Tyre pressure/size difference', 'Alignment / suspension bush movement under braking', 'Pad friction mismatch side to side (mixed pads)'],
      ['Pressures + tyre match first', 'Lever-test arm bushes; alignment check'],
      'tyre wheel alignment lower arm bush'),
    hardCheck: Q('Hard pedal: servo test — pump pedal engine off until hard, hold, start engine. Pedal…', [
      ['Drops slightly as engine starts', 'hardPads'],
      ['Stays rock hard, no drop', 'hardServo']
    ]),
    hardPads: E('Servo works, still poor braking',
      ['Glazed / wrong-compound pads', 'Seized sliders/pistons reducing clamp', 'Contaminated discs (oil/grease)'],
      ['Strip, inspect pad surface + disc condition both sides', 'Check all pistons move freely'],
      'brake pads discs caliper'),
    hardServo: E('No servo assistance',
      ['Vacuum hose split / non-return valve fault', 'Vacuum pump fault (diesel / direct injection)', 'Servo diaphragm leak (hiss at pedal)'],
      ['Check vacuum supply at servo hose with gauge', 'Listen for hiss pedal pressed/released'],
      'brake servo vacuum hose non-return valve vacuum pump',
      { safety: 'Without servo, stopping distances grow a lot — gentle drive to workshop only, or recover.' })
  } },

/* ---- 5. Turbo / smoke ---- */
{ id: 'turbo-boost-smoke', icon: '💨',
  title: 'Turbo low boost / smoke colours',
  darija: 'التوربو ضعيف ولا دخان ملون',
  keywords: 'turbo boost low power smoke black blue white intercooler wastegate توربو دخان اسود ازرق ابيض ضعف',
  safety: 'Turbo + exhaust are burn-hot. Oil-fed turbo runaway (diesel revving on its own oil): stall in gear / block intake — never put hands near intake.',
  parts: 'turbocharger intercooler hose boost sensor',
  start: 'symptom',
  nodes: {
    symptom: Q('Main symptom?', [
      ['Low power / limp, little or no smoke', 'boostScan'],
      ['Black smoke under acceleration', 'smokeBlack'],
      ['Blue smoke', 'smokeBlue'],
      ['White smoke / steam', 'smokeWhite'],
      ['Whistle / siren / whoosh noise + power loss', 'turboNoise']
    ]),
    boostScan: Q('Scanner: boost requested vs actual under load?', [
      ['Actual well below requested', 'boostLeak'],
      ['Actual above requested (overboost codes)', 'boostOver'],
      ['Boost ok, still low power', 'boostOther'],
      ['No scanner available', 'boostVisual']
    ], { measure: { prompt: 'Log requested vs actual boost + MAF on a loaded pull (passenger operates scanner).', generic: 'No universal bar value — compare requested vs actual on THIS car. ' + GENERIC } }),
    boostLeak: E('Underboost pattern',
      ['Boost leak: split intercooler hose, loose clamp, cracked intercooler', 'Wastegate/VNT actuator stuck open or vacuum leak', 'Turbo worn (shaft play, damaged compressor wheel)', 'Boost pressure sensor reading wrong'],
      ['Pressure/smoke test intake tract', 'Actuator rod movement test with vacuum pump / scanner output test', 'Intake pipe off: shaft play + wheel damage (engine off, cold)'],
      'intercooler hose boost pipe turbo actuator'),
    boostOver: E('Overboost pattern',
      ['VNT vanes sticking with soot (diesel)', 'Wastegate actuator / control solenoid fault', 'Boost sensor under-reading'],
      ['Actuator travel test full range, note sticking points', 'Check vacuum supply + solenoid duty on scanner'],
      'turbo actuator boost control solenoid VNT cleaning'),
    boostOther: E('Boost ok but low power — look elsewhere',
      ['Fuel delivery (filter, pump, injectors)', 'Blocked exhaust / DPF back-pressure', 'MAF under-reading, EGR stuck open', 'Clutch slip imitating low power (revs flare)'],
      ['Fuel pressure live data under load', 'Exhaust back-pressure / DPF diff pressure', 'Clutch slip test from clutch tree'],
      'fuel filter MAF sensor EGR valve'),
    boostVisual: E('No scanner: visual underboost checks',
      ['Split/oily boost hoses (oil mist marks leaks)', 'Intercooler damage, loose clamps', 'Vacuum hoses perished, actuator rod disconnected'],
      ['Torch + mirror every boost joint; oily joint = leaking joint', 'Get codes read before buying a turbo — turbos are often replaced for a split hose'],
      'intercooler hose clamp vacuum hose'),
    smokeBlack: Q('Black smoke: diesel or petrol?', [
      ['Diesel, under load', 'blackDiesel'],
      ['Petrol, under load / rich smell', 'blackPetrol']
    ]),
    blackDiesel: E('Black smoke diesel (too much fuel / too little air)',
      ['Boost leak (air escaping after MAF)', 'EGR stuck open', 'Injector over-fuelling / worn nozzles', 'Blocked air filter, MAF fault'],
      ['Boost leak test first — cheapest, most common', 'Injector correction values on scanner', 'Air filter + intake restriction check'],
      'intercooler hose EGR valve injector air filter'),
    blackPetrol: E('Black smoke petrol (rich running)',
      ['MAF / MAP fault, coolant temp sensor reading cold', 'Leaking injector, fuel pressure too high', 'Boost leak on turbo petrol (metered air lost)'],
      ['Fuel trims live data: large negative = ECU pulling fuel out', 'Temp sensor live value vs actual engine temp'],
      'MAF sensor coolant temperature sensor injector'),
    smokeBlue: Q('Blue smoke when?', [
      ['On start-up after standing, clears', 'blueStart'],
      ['Under acceleration / boost', 'blueBoost'],
      ['On overrun / after long idle, puff pulling away', 'blueOverrun']
    ]),
    blueStart: E('Blue smoke on start-up only',
      ['Valve stem seals hardening (oil seeps down overnight)', 'Turbo seal seeping when standing'],
      ['Oil consumption log (see oil tree)', 'Plugs: oil fouling pattern per cylinder'],
      'valve stem seals turbocharger'),
    blueBoost: E('Blue smoke under boost',
      ['Turbo oil seals / worn turbo bearing', 'Crankcase ventilation (PCV) pushing oil into intake', 'Worn rings / bore wear (blow-by)'],
      ['Intercooler pipe: pooled oil quantity', 'Turbo shaft play check, PCV test', 'Compression + leak-down if blow-by heavy'],
      'turbocharger PCV valve breather hose'),
    blueOverrun: E('Blue puff after idle/overrun',
      ['Valve stem seals (vacuum draws oil down guides)', 'PCV fault', 'Turbo seals'],
      ['Stem seals vs rings: leak-down + plug reading', 'PCV check before engine strip'],
      'valve stem seals PCV valve'),
    smokeWhite: Q('White smoke: smell + coolant level?', [
      ['Sweet smell, coolant dropping', 'whiteCoolant'],
      ['Diesel smell, cold start, clears warm', 'whiteDiesel'],
      ['No smell, cold morning, clears quickly', 'whiteNormal']
    ], { safety: 'Never open expansion cap hot. White smoke + overheating = stop (see overheating tree).' }),
    whiteCoolant: E('White smoke + coolant loss',
      ['Head gasket / cracked head letting coolant into cylinder', 'EGR cooler leak (diesel)', 'Turbo coolant seal (water-cooled turbo, rarer)'],
      ['CO2 block test, cooling pressure test cold', 'See coolant-loss tree'],
      'head gasket set EGR cooler'),
    whiteDiesel: E('White/grey diesel smoke cold',
      ['Glow plug(s) failed / relay fault', 'Injector dribble, low compression one cylinder', 'Injection timing / rail pressure low cranking'],
      ['Glow plug resistance/current test each plug', 'See hard-start tree'],
      'glow plugs glow relay injector'),
    whiteNormal: E('Normal condensation steam',
      ['Water vapour in exhaust on cold start — normal if clears and no fluid loss'],
      ['Monitor coolant + oil levels for a week; return if smoke persists warm'],
      'coolant'),
    turboNoise: Q('Noise type?', [
      ['Whoosh / hiss under boost', 'boostLeak'],
      ['Siren/whine rising with revs, new + loud', 'turboSiren'],
      ['Rattle on shutdown / overrun', 'turboRattle']
    ]),
    turboSiren: E('Turbo siren whine',
      ['Compressor wheel damage (foreign object) / bearing wear', 'Boost leak at gasket making whistle (check first)'],
      ['Intake pipe off cold: wheel damage, shaft play, oil', 'Find where the foreign object came from (filter/airbox)'],
      'turbocharger air filter intake hose'),
    turboRattle: E('Turbo rattle on overrun/shutdown',
      ['Wastegate flap / actuator rod play', 'Heat shield loose (imitator)', 'Bearing wear advanced'],
      ['Rod play check cold; heat shields tap test', 'Shaft play check'],
      'turbo actuator wastegate heat shield')
  } },

/* ---- 6. Coolant loss, no visible leak ---- */
{ id: 'coolant-loss-no-leak', icon: '💧',
  title: 'Coolant loss, no visible leak',
  darija: 'الماء كينقص بلا ما يبان تسرب',
  keywords: 'coolant loss no leak water level dropping head gasket EGR cooler ماء كينقص تسرب جوان',
  safety: 'Never open the expansion cap hot — scalding coolant under pressure. Pressure-test cold only.',
  parts: 'expansion cap thermostat housing water pump',
  start: 'rate',
  nodes: {
    rate: Q('How fast is coolant dropping (cold level, marked)?', [
      ['Slow: top-up every few weeks', 'slowCheck'],
      ['Fast: days, or level drops on one drive', 'fastCheck'],
      ['Only drops after long/fast drive, fine in town', 'loadCheck']
    ], { measure: { prompt: 'Mark cold level with tape, photograph, recheck cold after set km.', generic: 'Judge loss cold-to-cold only; hot level always reads higher. ' + GENERIC } }),
    slowCheck: Q('Any pink/white crusty deposits (dried coolant) at joints?', [
      ['Yes — hose ends / thermostat housing / pump area', 'crustLeak'],
      ['No deposits anywhere, undertray dry', 'hiddenCheck']
    ]),
    crustLeak: E('Slow external leak found by deposits',
      ['Hose clip / O-ring weep only under pressure', 'Thermostat housing or water pump seal weep', 'Radiator end tank seam weep'],
      ['Pressure test cold at cap rating, torch + mirror', 'Replace seals/hoses, not just tighten old clips'],
      'coolant hose O-ring thermostat housing water pump'),
    hiddenCheck: Q('Heater / cabin signs? Sweet smell, misting screen, damp carpet?', [
      ['Yes', 'heaterMatrix'],
      ['No', 'internalCheck']
    ]),
    heaterMatrix: E('Heater matrix leak pattern',
      ['Heater matrix / its O-rings leaking inside cabin'],
      ['Check carpets + matrix pipes; pressure test and watch inside', 'Bypass test only as diagnosis, not a repair'],
      'heater matrix O-ring set'),
    internalCheck: Q('Oil filler cap / dipstick: mayonnaise emulsion? Oil level rising?', [
      ['Yes emulsion or rising oil', 'oilMix'],
      ['No, oil clean', 'gasCheck']
    ], { help: 'Short-trip condensation also makes cap mayo — judge with coolant loss rate + oil level together.' }),
    oilMix: E('Coolant into oil pattern',
      ['Head gasket failure', 'Oil cooler leak (coolant/oil exchanger)', 'Cracked head/block (rarer)'],
      ['Oil cooler pressure test / bypass isolation per procedure', 'CO2 block test; do not keep driving on emulsified oil'],
      'oil cooler head gasket set',
      { safety: 'Emulsified oil does not lubricate properly — limit driving until diagnosed.' }),
    gasCheck: Q('Cold start: rough/misfire first seconds + white smoke? Bubbles in expansion tank running?', [
      ['Yes, one or more', 'headGasket'],
      ['No', 'capCheck']
    ]),
    headGasket: E('Combustion gas into coolant pattern',
      ['Head gasket leaking cylinder→coolant', 'Cracked head', 'EGR cooler leaking (diesel, similar signs)'],
      ['CO2 block (sniffer) test on expansion tank', 'Cylinder leak-down with cap off: bubbles = that cylinder', 'EGR cooler isolation test on diesel before head removal'],
      'head gasket set head bolts EGR cooler'),
    capCheck: Q('Expansion cap + overflow: coolant stains around cap/neck?', [
      ['Yes', 'capFault'],
      ['No', 'egrCheck']
    ]),
    capFault: E('Cap venting coolant',
      ['Weak cap seal/spring venting below rating', 'Overfilled system pushing out excess (check cold fill level)', 'Combustion pressure pushing coolant out (test if new cap does not cure)'],
      ['New correct-rating cap (cheap test)', 'Recheck marked cold level over set km'],
      'expansion tank cap'),
    egrCheck: E('No external, no oil mix, no gas signs yet',
      ['EGR cooler internal leak (diesel) burning coolant slowly', 'Turbo coolant seal', 'Very slow head gasket seep only under load'],
      ['Pressure test hot-soak + overnight hold, recheck level', 'Borescope cylinders after pressure hold: wet piston crown = coolant entry', 'UV dye in coolant + drive cycle, then UV torch'],
      'EGR cooler UV dye coolant'),
    fastCheck: Q('Fast loss: steam, puddle, or nothing seen?', [
      ['Steam / spray under bonnet', 'fastExternal'],
      ['Nothing seen, temperature rising', 'fastInternal']
    ], { safety: 'Temperature in red = stop, cool down, do not drive on. Warped head costs more than recovery.' }),
    fastExternal: E('Fast external leak',
      ['Split hose, radiator, pump seal failure, plastic housing cracked'],
      ['Cold pressure test to pinpoint; replace failed part + inspect neighbours same age', 'Refill + bleed correctly, road test, recheck cold'],
      'coolant hose radiator water pump thermostat housing'),
    fastInternal: E('Fast loss, nothing external, temp rising — stop',
      ['Head gasket major failure', 'EGR cooler ruptured', 'Cracked head/block'],
      ['Do not drive. CO2 test + pressure test cold', 'Check oil for emulsion before cranking much (hydrolock risk if cylinder full)'],
      'head gasket set EGR cooler',
      { stop: true, safety: 'STOP: fast coolant loss + rising temperature. Cool fully, recover if needed.' }),
    loadCheck: Q('Loss only under load/speed: cap stains or overflow wet?', [
      ['Yes', 'loadPressure'],
      ['No', 'egrCheck']
    ]),
    loadPressure: E('Coolant pushed out under load',
      ['Combustion pressure entering coolant under load (head gasket lifting)', 'Cap weak', 'Thermostat / circulation fault causing local boiling'],
      ['CO2 test after a loaded drive', 'Cap test/replace, thermostat operation check'],
      'expansion cap thermostat head gasket set')
  } },

/* ---- 7. Oil consumption ---- */
{ id: 'oil-consumption', icon: '🛢️',
  title: 'Oil consumption / burning oil',
  darija: 'الزيت كينقص / كيحرق الزيت',
  keywords: 'oil consumption burning blue smoke PCV valve stem seals rings زيت كينقص كيحرق',
  safety: 'Low oil pressure light = stop engine immediately. Check level before any consumption test.',
  parts: 'PCV valve valve stem seals piston rings',
  start: 'measureFirst',
  nodes: {
    measureFirst: Q('Have you measured consumption properly (level, km, top-up litres)?', [
      ['Yes — I know litres per 1000 km', 'rate'],
      ['No — level just seems to drop', 'measureHow']
    ]),
    measureHow: E('Measure first, then diagnose',
      ['Apparent loss can be: external leak, wrong dipstick reading (slope/hot), overfill burning off'],
      ['Flat ground, cold or per handbook wait time; fill to max, note km', 'Recheck same conditions after 1000 km; record litres added', 'Inspect for external leaks (undertray hides a lot)'],
      'engine oil correct specification'),
    rate: Q('Measured rate?', [
      ['Under ~0.5 L / 1000 km, no smoke', 'rateLow'],
      ['0.5–1 L / 1000 km or light blue smoke', 'smokeWhen'],
      ['Over 1 L / 1000 km, obvious smoke / fouled plugs', 'smokeWhen']
    ], { measure: { prompt: 'Record L/1000 km on job card with oil spec + km.', generic: 'Many makers allow up to roughly 0.5–1 L/1000 km in handbooks — that is their limit, not “healthy”. ' + GENERIC } }),
    rateLow: E('Low consumption, no smoke',
      ['Normal for many engines, especially high km / turbo', 'Slight external weep adding to apparent use'],
      ['Fix weeps, correct oil spec, monitor each service', 'Advise customer check interval in writing'],
      'engine oil sump gasket rocker cover gasket'),
    smokeWhen: Q('Blue smoke timing?', [
      ['Start-up puff, clears', 'stemSeals'],
      ['Acceleration / boost', 'ringsTurbo'],
      ['Overrun / after idle', 'stemSeals'],
      ['No smoke, but level drops + leaks seen', 'externalLeak']
    ]),
    stemSeals: E('Valve stem seal pattern',
      ['Stem seals hardened with age/heat', 'Valve guide wear'],
      ['Plug reading per cylinder', 'Compression usually good with stem seals — good compression + start-up smoke points here'],
      'valve stem seals rocker cover gasket'),
    ringsTurbo: Q('Turbo engine? Oil pooled in intercooler pipes?', [
      ['Turbo, lots of oil in pipes', 'turboPcv'],
      ['Turbo, pipes fairly dry', 'ringsCheck'],
      ['Non-turbo', 'ringsCheck']
    ]),
    turboPcv: E('Oil through turbo/intake path',
      ['PCV/breather fault pressurising crankcase, pushing oil past turbo seals', 'Turbo bearing/seal wear', 'Blocked oil return from turbo'],
      ['PCV test/replace first (cheap) — new turbo on bad PCV fails again', 'Turbo shaft play + return pipe check'],
      'PCV valve breather hose turbocharger'),
    ringsCheck: Q('Compression / leak-down result?', [
      ['Low, improves with oil squirt (wet test)', 'rings'],
      ['Compression good all cylinders', 'pcvCheck'],
      ['Not tested yet', 'testFirst']
    ], { measure: { prompt: 'Dry then wet compression, all cylinders, throttle open, warm, battery strong.', generic: 'Compare cylinders: spread over roughly 10–15% between highest/lowest deserves investigation. ' + GENERIC } }),
    rings: E('Piston ring / bore wear pattern',
      ['Worn or stuck oil control rings (carbon, long oil intervals)', 'Bore wear / glazing'],
      ['Leak-down: air at oil filler = rings', 'Engine strip decision: quote honestly vs replacement engine'],
      'piston ring set engine gasket set'),
    pcvCheck: E('Good compression but burning oil',
      ['PCV valve stuck open drawing oil mist into intake', 'Oil control rings stuck while compression rings still seal', 'Wrong oil viscosity too thin'],
      ['PCV inspection/replace, intake oil check', 'Confirm oil spec vs handbook'],
      'PCV valve engine oil correct specification'),
    testFirst: E('Test before parts',
      ['Stem seals, rings, PCV and turbo all burn oil — tests separate them'],
      ['Compression dry/wet + leak-down', 'Plug reading, PCV check, intercooler pipe check (turbo)', 'Then restart tree with results'],
      'compression tester leak-down tester'),
    externalLeak: E('External oil leak, not burning',
      ['Rocker cover, sump, crank seals, oil filter housing, turbo feed/return'],
      ['Clean engine, UV dye, drive, UV torch to pinpoint', 'Fix topmost leak first — oil runs down and back'],
      'rocker cover gasket crankshaft seal oil filter housing gasket')
  } },

/* ---- 8. Hard start diesel vs petrol ---- */
{ id: 'hard-start', icon: '🔑',
  title: 'Hard start (long cranking) diesel vs petrol',
  darija: 'التشغيل صعب، كيدور بزاف قبل ما يبدا',
  keywords: 'hard start long cranking cold start diesel petrol glow plugs fuel pressure تشغيل صعب بارد',
  safety: 'Diesel high-pressure fuel can penetrate skin — never crack HP lines cranking. Petrol: no smoking, fuel vapour.',
  parts: 'glow plugs fuel filter crank sensor',
  start: 'fuel',
  nodes: {
    fuel: Q('Fuel type? (Cranks normally but takes long to fire — for no-crank use workshop no-start tree.)', [
      ['Diesel', 'dieselWhen'],
      ['Petrol', 'petrolWhen']
    ]),
    dieselWhen: Q('Diesel hard start when?', [
      ['Cold only, fine warm', 'dieselCold'],
      ['Hot only, fine cold', 'dieselHot'],
      ['After standing hours/days, fine if used daily', 'dieselStanding'],
      ['Always, getting worse', 'dieselAlways']
    ]),
    dieselCold: Q('Glow plug light behaviour + white smoke cranking?', [
      ['Light normal, white smoke, eventually fires rough', 'glowCheck'],
      ['Light very short / flashing / fault codes', 'glowCheck'],
      ['No smoke at all while cranking', 'dieselNoFuel']
    ], { measure: { prompt: 'Glow plug current/resistance each plug; battery voltage while cranking.', generic: 'Cranking voltage should stay above roughly 9.6 V; slow crank = weak battery/starter/earth. ' + GENERIC } }),
    glowCheck: E('Diesel cold start: glow system first',
      ['One or more glow plugs failed', 'Glow relay / fuse / wiring voltage drop', 'Coolant temp sensor reading warm when cold (short glow time)'],
      ['Test each plug (current clamp or resistance), not just the easy ones', 'Live coolant temp vs ambient on cold engine'],
      'glow plugs glow plug relay'),
    dieselNoFuel: E('No smoke cranking = fuel not reaching cylinders',
      ['Air ingress: filter seals, leak-off pipes, primer bulb', 'Fuel filter blocked / waxed (winter)', 'Rail pressure too low cranking: injector leak-off excessive, HP pump, pressure regulator'],
      ['Scanner rail pressure while cranking vs requested', 'Injector leak-off test', 'Transparent pipe / primer check for air bubbles'],
      'fuel filter leak-off pipe injector'),
    dieselHot: E('Diesel hard start hot only',
      ['Injector leak-off excessive when hot (rail pressure cannot build)', 'Crank/cam sensor failing hot', 'HP pump wear'],
      ['Rail pressure cranking hot vs cold — compare', 'Leak-off test hot', 'Live RPM signal while cranking hot'],
      'injector crankshaft sensor high pressure pump'),
    dieselStanding: E('Diesel hard start after standing',
      ['Fuel draining back: air leak at filter head, leak-off pipes perished', 'Non-return valve fault'],
      ['Primer bulb soft after standing?', 'Inspect/replace leak-off pipes + filter seals as set'],
      'leak-off pipe fuel filter primer bulb'),
    dieselAlways: E('Diesel hard start always, worsening',
      ['Low compression (wear, timing)', 'Injector wear / spray pattern', 'Rail pressure marginal: pump, regulator, filter'],
      ['Compression test, rail pressure log, injector corrections', 'Timing check if belt/chain history unknown'],
      'injector fuel filter timing kit'),
    petrolWhen: Q('Petrol hard start when?', [
      ['Cold only', 'petrolCold'],
      ['Hot restart (after short stop)', 'petrolHot'],
      ['After standing days', 'petrolStanding'],
      ['Always + rough running / fuel smell', 'petrolRich']
    ]),
    petrolCold: Q('Cold petrol: scanner coolant temp on cold engine ≈ ambient?', [
      ['Reads much warmer than ambient', 'tempSensor'],
      ['Reads correct', 'petrolColdFuel']
    ]),
    tempSensor: E('Coolant temp sensor lying',
      ['Sensor reading warm = ECU gives no cold enrichment'],
      ['Live data cold vs ambient + resistance check', 'Replace sensor, retest next cold morning'],
      'coolant temperature sensor'),
    petrolColdFuel: E('Petrol cold start, temp sensor ok',
      ['Fuel pressure low / pump weak, filter blocked', 'Weak spark: plugs, coils, battery voltage cranking', 'Compression low / timing out'],
      ['Fuel pressure gauge: prime + cranking + hold pressure', 'Spark tester each cylinder'],
      'fuel pump fuel filter spark plugs ignition coil'),
    petrolHot: E('Petrol hot restart hard',
      ['Fuel pressure bleeding down: pump non-return, leaking injector flooding one cylinder', 'Vapour lock / heat soak (older systems)', 'Crank sensor failing hot'],
      ['Fuel pressure hold test after shutdown', 'Plug check after failed hot start: wet plug = flooding cylinder', 'Live RPM cranking hot'],
      'fuel pump injector crankshaft sensor'),
    petrolStanding: E('Petrol hard start after standing',
      ['Fuel pressure lost over days (pump check valve, small leak)', 'Battery self-discharge / slow crank'],
      ['Prime test: key on/off twice before crank — starts easy = pressure loss', 'Battery test + parasitic draw (workshop drain tree)'],
      'fuel pump battery'),
    petrolRich: E('Petrol hard start + rich/rough',
      ['Leaking injector(s)', 'MAF/MAP fault, temp sensor fault', 'EVAP purge valve stuck open (fuel vapour flooding)'],
      ['Fuel trims + plug reading', 'Purge valve test: clamp hose, retry start'],
      'injector MAF sensor purge valve')
  } },

/* ---- 9. Charging warning ---- */
{ id: 'charging-warning', icon: '⚡',
  title: 'Charging warning light / low voltage',
  darija: 'ضوء الشحن / الدينامو ما كيشحنش',
  keywords: 'charging light alternator battery voltage dynamo شحن دينامو بطارية ضوء',
  safety: 'Never disconnect battery with engine running. EV/hybrid orange cables = high voltage: stop, qualified person only.',
  parts: 'alternator drive belt battery',
  start: 'hvCheck',
  nodes: {
    hvCheck: Q('Is it EV / hybrid with orange high-voltage cables?', [
      ['Yes', 'hvStop'],
      ['No — normal 12V petrol/diesel', 'lightWhen']
    ]),
    hvStop: E('High voltage system — safety stop',
      ['12V charging on EV/hybrid comes from DC-DC converter inside HV system'],
      ['Do not touch orange cables/components without HV qualification + procedure', '12V battery itself can be tested; charging fault = HV specialist'],
      '12V battery test',
      { stop: true, safety: 'STOP: high-voltage system. Only HV-qualified work with correct isolation procedure.' }),
    lightWhen: Q('Warning light behaviour?', [
      ['On steady, engine running', 'measureCharge'],
      ['Flickers / comes on at high revs or with loads', 'beltCheck'],
      ['On before start, goes out running — but battery keeps going flat', 'flatCheck'],
      ['Light never comes on, even ignition on engine off', 'bulbCheck']
    ]),
    measureCharge: Q('Voltage at battery, engine running ~2000 rpm, loads on?', [
      ['Below ~13.5 V', 'lowCharge'],
      ['13.8–14.6 V approx', 'chargeOkLight'],
      ['Above ~15 V', 'overCharge'],
      ['Not measured yet', 'measureHow']
    ], { measure: { prompt: 'Multimeter on battery posts (not clamps), idle + 2000 rpm, loads on/off. Note all values.', generic: 'Typical charging roughly 13.8–14.6 V; smart-charge systems vary on purpose. ' + GENERIC } }),
    measureHow: E('Measure before parts',
      ['Light alone cannot separate belt, alternator, wiring, battery'],
      ['Resting voltage after standing, cranking voltage, charging voltage loads on', 'Then restart tree with numbers'],
      'multimeter battery tester'),
    lowCharge: Q('Drive belt + alternator pulley turning normally, no squeal?', [
      ['Belt slipping / damaged / tensioner weak', 'beltFault'],
      ['Belt fine', 'altCheck']
    ]),
    beltFault: E('Belt drive fault',
      ['Worn/stretched belt, weak tensioner, seized pulley (alternator freewheel clutch)', 'Oil/coolant contamination on belt'],
      ['Inspect all pulleys + freewheel clutch operation', 'Replace belt + tensioner as needed; fix leak contaminating it'],
      'drive belt tensioner alternator pulley'),
    beltCheck: E('Flickering charge light',
      ['Belt slip under load/high revs', 'Worn alternator brushes / slip rings intermittent', 'Loose/corroded main connections, earth strap'],
      ['Voltage drop test: alternator B+ to battery +, engine earth to battery −, loads on', 'Wiggle test harness while watching voltage'],
      'drive belt alternator earth strap',
      { measure: undefined }),
    altCheck: Q('Voltage drop alternator B+ → battery positive, loads on?', [
      ['Big drop (over ~0.3 V generic)', 'wiringDrop'],
      ['Small drop, alternator output itself low', 'alternatorFault']
    ], { measure: { prompt: 'Voltage-drop test both positive and earth sides under load.', generic: 'Roughly under 0.2–0.3 V per side is healthy on most cars. ' + GENERIC } }),
    wiringDrop: E('Charging wiring voltage drop',
      ['Corroded/loose B+ terminal, fusible link, earth strap'],
      ['Clean/replace terminals, retest drop', 'Check main fuse/fusible link condition'],
      'battery terminal earth strap fusible link'),
    alternatorFault: E('Alternator not charging (wiring proven)',
      ['Brushes/regulator worn', 'Diode pack failure (also AC ripple, possible drain)', 'Rotor/stator fault', 'ECU-controlled alternator: LIN/control signal missing — scan first on smart-charge cars'],
      ['Scan codes on smart-charge systems before replacing', 'Ripple test if scope available', 'Confirm exact alternator type/rating before ordering'],
      'alternator voltage regulator'),
    chargeOkLight: E('Charging voltage ok but light on',
      ['Warning lamp circuit / instrument fault', 'Smart-charge ECU fault code stored', 'Intermittent fault not present during test'],
      ['Scan engine/body codes', 'Road test with voltage logger / live data'],
      'alternator instrument cluster diagnostic'),
    overCharge: E('Overcharging — stop, battery damage risk',
      ['Regulator failed full-field', 'Sense wire fault making regulator think voltage is low', 'Wrong alternator fitted'],
      ['Do not keep driving: battery gassing, electronics at risk', 'Check sense/earth wiring, then regulator/alternator'],
      'alternator voltage regulator battery',
      { stop: true, safety: 'STOP: overvoltage can boil battery and damage ECUs. Short drive only, loads on, or recover.' }),
    flatCheck: E('Charges ok, battery still goes flat',
      ['Battery itself failed (capacity loss)', 'Parasitic drain (workshop battery-drain tree)', 'Short-trip use never refilling battery'],
      ['Battery conductance/load test after full charge', 'Parasitic draw test after sleep'],
      'battery'),
    bulbCheck: E('Charge light never on',
      ['Bulb/LED or cluster fault — on some cars lamp circuit excites alternator: no lamp = no charge', 'Ignition feed fuse to cluster/alternator'],
      ['Measure charging voltage running', 'Check fuses + cluster lamp test'],
      'fuse instrument cluster alternator')
  } },

/* ---- 10. Wheel bearing vs tyre noise ---- */
{ id: 'bearing-vs-tyre-noise', icon: '🔊',
  title: 'Wheel bearing vs tyre noise',
  darija: 'صوت رولمان ولا صوت العجلات؟',
  keywords: 'wheel bearing hum tyre noise road noise roulement رولمان صوت عجلات طنين',
  safety: 'Road test swerves: gentle, empty road. Jacked-up checks on stands, never jack alone.',
  parts: 'wheel bearing tyre',
  start: 'noiseType',
  nodes: {
    noiseType: Q('Noise character?', [
      ['Hum/drone rising with road speed', 'swerveTest'],
      ['Rumble/roar changes a lot with road surface', 'tyreSurface'],
      ['Clicking on full lock turns', 'cvClick'],
      ['Grinding, worse braking', 'brakeGrind']
    ]),
    swerveTest: Q('Gentle swerve at speed: noise louder turning…', [
      ['Louder turning left (right side loaded)', 'bearingRight'],
      ['Louder turning right (left side loaded)', 'bearingLeft'],
      ['No change with swerving', 'surfaceTest']
    ], { help: 'Loaded bearing usually gets louder: turn left → weight on right wheels → right bearing louder. Confirm on lift before ordering.' }),
    bearingRight: E('Right-side bearing pattern',
      ['Right wheel bearing worn (front or rear — locate on lift)', 'Tyre on right imitating (swap test rules out)'],
      ['Lift: spin each right wheel, feel roughness; compare left', 'Play check 12-6 o’clock; stethoscope on hub carrier', 'Swap wheels side to side if unsure: noise stays = bearing'],
      'wheel bearing hub assembly'),
    bearingLeft: E('Left-side bearing pattern',
      ['Left wheel bearing worn (front or rear — locate on lift)', 'Tyre on left imitating (swap test rules out)'],
      ['Lift: spin each left wheel, feel roughness; compare right', 'Play check 12-6 o’clock; stethoscope on hub carrier'],
      'wheel bearing hub assembly'),
    surfaceTest: Q('Noise changes with road surface (smooth vs coarse tarmac)?', [
      ['Yes, big change', 'tyreSurface'],
      ['No, same on all surfaces', 'liftCheck']
    ]),
    tyreSurface: E('Tyre noise pattern',
      ['Sawtooth/feathered tread wear (alignment, worn dampers)', 'Old hardened tyres, budget tread pattern', 'Mismatched tyres'],
      ['Hand test tread blocks for feathering (careful: wires if worn through)', 'Swap front↔rear: noise moves with tyre?', 'Alignment + damper check to stop new tyres wearing same way'],
      'tyre pair wheel alignment shock absorber'),
    liftCheck: E('Speed hum, no swerve/surface change — lift checks',
      ['Bearing early wear (quiet unloaded on lift is common)', 'Differential / gearbox output bearing', 'Tyre internal belt damage'],
      ['Spin + stethoscope each hub; compare sides', 'Known-good wheel swap test if available', 'Check diff/gearbox oil level + condition'],
      'wheel bearing differential oil'),
    cvClick: E('Clicking on full lock — CV joint, not bearing',
      ['Outer CV joint worn (clicks on lock, worse accelerating)'],
      ['Inspect boots for splits/grease loss', 'Which side: usually louder turning away from faulty side — confirm on lift'],
      'CV joint driveshaft boot kit'),
    brakeGrind: E('Grinding under braking — brakes first',
      ['Pads worn to metal, stone trapped, backing plate touching disc'],
      ['Wheels off, inspect pads/discs both sides before bearing work'],
      'brake pads discs')
  } },

/* ---- 11. Suspension knock ---- */
{ id: 'suspension-knock', icon: '🛞',
  title: 'Suspension knock / clunk',
  darija: 'صوت ضرب فالتعليق / المساعدات',
  keywords: 'suspension knock clunk drop link ball joint top mount amortisseur صوت ضرب تعليق مساعد',
  safety: 'Broken spring / loose ball joint = do not drive. Spring stored energy can kill — correct compressor only.',
  parts: 'drop link ball joint top mount shock absorber',
  start: 'when',
  nodes: {
    when: Q('Knock happens…', [
      ['Over small bumps / rough road, light rattle-knock', 'dropLink'],
      ['Over big bumps / speed humps, heavy clunk', 'bigBump'],
      ['Turning steering, stationary or slow (creak/clunk)', 'steerNoise'],
      ['Pulling away / braking, one clunk', 'loadClunk'],
      ['Constant rattle from one corner', 'cornerRattle']
    ]),
    dropLink: Q('Which end, and does it change with one wheel vs both over bump?', [
      ['Front, worse one-wheel bumps', 'frontLink'],
      ['Rear, worse one-wheel bumps', 'rearLink'],
      ['Both wheels together same noise', 'arbBush']
    ], { help: 'One-wheel bump twists anti-roll bar → drop links/ARB bushes work. Both-wheel bump → bar barely twists.' }),
    frontLink: E('Front drop link pattern',
      ['Front anti-roll bar drop link ball joints worn (very common)', 'ARB bushes', 'Top mount bearing'],
      ['Lever/rock test link joints; disconnect one link + short test drive over bumps (safe road) — noise gone confirms', 'Replace links in pairs'],
      'front drop link anti-roll bar bush'),
    rearLink: E('Rear drop link pattern',
      ['Rear drop links worn', 'Rear ARB bushes', 'Shock absorber top/bottom bush'],
      ['Rock test links; disconnect test as front', 'Check shock mounts for play'],
      'rear drop link shock absorber bush'),
    arbBush: E('ARB bush / both-wheel knock',
      ['ARB bushes worn (bar knocks in brackets)', 'Shock absorber internal wear / loose top nut', 'Spring broken / not seated'],
      ['Lever bar at bushes; check top nut torque per spec', 'Torch spring coils top + bottom for break'],
      'anti-roll bar bush shock absorber coil spring'),
    bigBump: Q('Big-bump clunk + ride height / bounce?', [
      ['Corner sits low', 'springBroken'],
      ['Bounces more than once after push-down', 'damperWorn'],
      ['Height + bounce normal', 'bumpStop']
    ]),
    springBroken: E('Low corner — broken spring suspect, safety',
      ['Coil spring broken (often bottom coil, hard to see)', 'Spring seat collapsed / corrosion'],
      ['Torch + mirror full coil; compare sides', 'Replace springs in axle pairs; new top mount/bearing while apart'],
      'coil spring pair top mount',
      { safety: 'Broken spring can puncture tyre / drop corner: gentle drive only or recover.' }),
    damperWorn: E('Worn damper pattern',
      ['Shock absorber worn/leaking', 'Top mount collapsed'],
      ['Leak check, bounce test compare sides', 'Replace dampers in axle pairs; alignment after'],
      'shock absorber pair top mount'),
    bumpStop: E('Big-bump clunk, height ok',
      ['Bump stop missing/perished — suspension bottoming metal to metal', 'Subframe / arm bush worn allowing contact', 'Exhaust hitting body over bumps (imitator)'],
      ['Inspect bump stops + witness marks', 'Lever bushes; shake exhaust cold'],
      'bump stop suspension bush exhaust mount'),
    steerNoise: Q('Steering noise: spring twang / creak / clunk?', [
      ['Spring twang, wheel turns in steps', 'topBearing'],
      ['Creak over bumps + steering', 'ballJoint'],
      ['Clunk lock to lock', 'rackMount']
    ]),
    topBearing: E('Top mount bearing seized pattern',
      ['Strut top bearing seized: spring winds up then releases (twang)'],
      ['Assistant turns wheel slowly, hand on spring feel judder (careful)', 'Replace top mount + bearing; alignment after'],
      'top mount bearing strut mount'),
    ballJoint: E('Ball joint creak — safety check',
      ['Lower ball joint dry/worn (creak = warning before play)', 'Arm bush creak'],
      ['Lever test joint for play with suspension loaded/unloaded per procedure', 'Any play: replace before driving far'],
      'ball joint lower arm',
      { safety: 'Worn ball joint can separate. Play found = repair now, no speed road test.' }),
    rackMount: E('Clunk lock to lock',
      ['Track rod inner joint play', 'Rack mounts / subframe bolts', 'Column intermediate joint'],
      ['Dry-park rock test feeling each joint', 'Torque check subframe/rack bolts per spec'],
      'track rod inner joint steering rack mount'),
    loadClunk: Q('One clunk on pull-away/braking: also felt through floor?', [
      ['Yes, whole car thump', 'mountClunk'],
      ['One corner only', 'armBush']
    ]),
    mountClunk: E('Engine/gearbox mount clunk',
      ['Mount broken/soft: engine rocks, exhaust or shaft contacts body'],
      ['Brake-torque test gently (auto) / lever mounts; look for torn rubber + witness marks'],
      'engine mount gearbox mount'),
    armBush: E('Arm bush movement clunk',
      ['Lower arm bush torn: arm shifts under brake/accel load', 'Caliper / pad movement clunk (imitator, often after pad change)'],
      ['Lever-test bushes; check pad fit in carrier'],
      'lower arm bush brake pad fitting kit'),
    cornerRattle: E('Constant corner rattle',
      ['Drop link (most common)', 'Loose brake backing plate / stone in disc', 'Loose trim, undertray, heat shield imitating suspension'],
      ['Tap test shields/plates; rock drop link', 'Short drive with link disconnected only if safe + legal to test'],
      'drop link heat shield')
  } },

/* ---- 12. Water ingress / electrical gremlins ---- */
{ id: 'water-ingress-electrical', icon: '🌧️',
  title: 'Water ingress / electrical gremlins',
  darija: 'الماء كيدخل / مشاكل كهرباء غريبة',
  keywords: 'water leak ingress wet carpet electrical gremlins corrosion earth ground ماء يدخل كهرباء صدأ',
  safety: 'Airbag/SRS wiring (yellow connectors): do not probe. Disconnect battery + wait per procedure before SRS work. HV orange = stop.',
  parts: 'door seal scuttle drain earth strap connector',
  start: 'symptom',
  nodes: {
    symptom: Q('Main problem?', [
      ['Wet carpet / water inside after rain', 'wetWhere'],
      ['Random electrical faults, warning lights, modules offline', 'gremlinStart'],
      ['Faults started after rain / washing / flood', 'afterRain'],
      ['Musty smell, misting windows, no visible water', 'hiddenWet']
    ]),
    wetWhere: Q('Wettest area?', [
      ['Front footwell(s)', 'frontFootwell'],
      ['Rear footwell / boot / spare wheel well', 'rearWet'],
      ['Headlining / A-pillar / sunroof area', 'roofWet'],
      ['Door sill / door pocket water', 'doorWet']
    ]),
    frontFootwell: Q('Sunroof fitted? Scuttle (under windscreen) drains checked?', [
      ['Sunroof yes', 'sunroofDrain'],
      ['No sunroof', 'scuttleCheck']
    ]),
    sunroofDrain: E('Sunroof drain pattern',
      ['Blocked/kinked sunroof drain tubes (water backs up into A-pillar/footwell)', 'Drain tube disconnected at sunroof tray'],
      ['Pour small water into sunroof tray corners: should exit behind front wheels promptly', 'Clear drains gently (soft line, low pressure air — high pressure blows tubes off)'],
      'sunroof drain tube'),
    scuttleCheck: E('Scuttle / pollen filter housing leak',
      ['Blocked scuttle drains: water rises into heater intake / pollen filter housing', 'Windscreen seal leak', 'Bulkhead grommet / wiring pass-through seal'],
      ['Remove scuttle panel, clear leaves + drains', 'Hose test low pressure, assistant inside with torch — never pressure washer at seals'],
      'pollen filter housing seal scuttle drain'),
    rearWet: E('Rear water ingress',
      ['Rear light cluster seals', 'Boot seal / rear screen seal', 'Rear sunroof drains, aerial base, spoiler fixings'],
      ['Dry boot, dust talc around seals, hose test, talc tracks show entry', 'Spare wheel well: check drain plugs + seam sealer'],
      'rear light seal boot seal'),
    roofWet: E('Roof/headlining water',
      ['Sunroof drains blocked/disconnected', 'Roof aerial base seal', 'Roof rail fixings, windscreen top seal'],
      ['Hose test one area at a time, headlining edge inspection', 'Dry fully before refitting — mould + corrosion continue hidden'],
      'aerial base seal sunroof drain'),
    doorWet: E('Door water ingress',
      ['Door membrane/vapour barrier torn or unsealed (classic: water over sill into footwell)', 'Blocked door drain holes'],
      ['Clear drain holes bottom of door', 'Door card off: membrane sealed all round? Reseal/replace'],
      'door membrane seal butyl tape'),
    hiddenWet: E('Hidden damp pattern',
      ['Slow leak under carpet underlay (holds litres invisibly)', 'Heater matrix seep (sweet smell)', 'AC drain blocked: condensate into footwell'],
      ['Lift carpet edges, feel underlay; moisture meter if available', 'AC drain tube check under car with AC running: should drip outside'],
      'AC drain tube heater matrix'),
    gremlinStart: Q('Gremlins: pattern?', [
      ['Many unrelated systems at once', 'voltageEarth'],
      ['One system intermittent (windows, locks, lights)', 'oneSystem'],
      ['After battery change / jump start', 'afterBattery']
    ], { measure: { prompt: 'Battery resting + charging voltage; voltage drop main earth strap under load.', generic: 'Resting roughly 12.6 V full; earth drop roughly under 0.2 V loaded. ' + GENERIC } }),
    voltageEarth: E('Multi-system gremlins = power/earth first',
      ['Low system voltage: weak battery, charging fault', 'Corroded main earth points (body/engine)', 'Water in fuse box / module connectors'],
      ['Battery + charging test (charging tree)', 'Earth points: unbolt, clean to bright metal, protect, retest drop', 'Scan all modules: low-voltage codes everywhere confirms supply problem'],
      'battery earth strap fuse box'),
    oneSystem: Q('Fault moves/changes when wiggling harness or door loom?', [
      ['Yes', 'loomBreak'],
      ['No, but worse wet/cold mornings', 'connectorCorrosion'],
      ['No pattern', 'scanFirst']
    ]),
    loomBreak: E('Broken wires in flex loom',
      ['Door / tailgate hinge loom wires fatigue-broken inside insulation'],
      ['Continuity test while flexing; repair with solder + heatshrink, correct wire gauge', 'Check other side same age'],
      'wiring repair kit door loom'),
    connectorCorrosion: E('Connector corrosion pattern',
      ['Green/white corrosion in connectors (water ingress, road salt)', 'Pins spread / fretting corrosion'],
      ['Disconnect battery first; inspect, clean with contact cleaner, pin drag test', 'Find + fix water source or it returns'],
      'contact cleaner connector pins dielectric grease'),
    scanFirst: E('Scan before stripping',
      ['Module fault, sensor fault and wiring fault imitate each other'],
      ['Full module scan, save codes + freeze frame', 'Live data for the faulty system while fault present'],
      'diagnostic scan'),
    afterRain: Q('After rain/wash: which systems + water found inside?', [
      ['Water in footwell/fuse box area', 'wetWhere'],
      ['No water inside, faults under bonnet', 'bonnetWater'],
      ['Flood / deep water driven through', 'floodStop']
    ]),
    bonnetWater: E('Under-bonnet water faults',
      ['Fuse/relay box lid seal, connector seals missing', 'ECU / module in scuttle sitting in water (blocked drains)', 'Ignition components wet (petrol misfire)'],
      ['Dry + inspect connectors for green corrosion', 'Clear scuttle drains; check module mounting area for tide marks'],
      'fuse box seal contact cleaner scuttle drain'),
    floodStop: E('Flood water — safety + insurance stop',
      ['Water in modules, connectors, bearings, gearbox breather — damage appears over weeks'],
      ['Do not keep powering up wet modules; disconnect battery', 'Document water height with photos for insurance before cleaning', 'SRS/airbag components wet = specialist replacement, do not dry and reuse'],
      'diagnostic scan module inspection',
      { stop: true, safety: 'STOP: flood + SRS/HV components. Battery disconnect, specialist assessment.' }),
    afterBattery: E('Gremlins after battery work',
      ['Steering angle / window / throttle adaptations lost (normal relearn)', 'Voltage spike damage (jump start wrong order)', 'Terminal loose/corroded after refit'],
      ['Relearn procedures per handbook/scanner', 'Terminal clean + torque, voltage tests', 'Scan + clear codes, road test, rescan'],
      'battery terminal')
  } }
];

/* ---------- pure helpers ---------- */
function treeById(id) {
  for (var i = 0; i < TREES.length; i++) if (TREES[i].id === id) return TREES[i];
  return null;
}
function normalize(s) {
  var t = String(s == null ? '' : s).toLowerCase();
  if (t.normalize) t = t.normalize('NFD').replace(/[̀-ͯ]/g, '');
  return t.replace(/\s+/g, ' ').trim();
}
function searchTrees(query) {
  var q = normalize(query);
  if (!q) return TREES.slice();
  var tokens = q.split(' ');
  return TREES.filter(function (t) {
    var hay = normalize(t.title + ' ' + t.darija + ' ' + t.keywords + ' ' + t.id);
    return tokens.every(function (tok) { return hay.indexOf(tok) >= 0; });
  });
}
function nodeOf(tree, nodeId) {
  return (tree && tree.nodes && tree.nodes[nodeId]) || null;
}
/* Longest question-path from a node to a terminal (cycle-safe). */
function maxDepthFrom(tree, nodeId, seen) {
  var n = nodeOf(tree, nodeId);
  if (!n) return 0;
  if (n.type === 'end') return 0;
  seen = seen || {};
  if (seen[nodeId]) return 0;
  seen[nodeId] = true;
  var best = 0;
  n.options.forEach(function (o) {
    var d = 1 + maxDepthFrom(tree, o.next, Object.assign({}, seen));
    if (d > best) best = d;
  });
  return best;
}
function reachableNodes(tree) {
  var seen = {}, stack = [tree.start];
  while (stack.length) {
    var id = stack.pop();
    if (seen[id]) continue;
    seen[id] = true;
    var n = nodeOf(tree, id);
    if (n && n.type === 'q') n.options.forEach(function (o) { stack.push(o.next); });
  }
  return Object.keys(seen);
}
/* Structural validation: returns array of problem strings (empty = valid). */
function validateTree(tree) {
  var problems = [];
  if (!tree || !tree.id || !tree.title || !tree.nodes) return ['tree missing id/title/nodes'];
  if (!nodeOf(tree, tree.start)) problems.push(tree.id + ': start node missing');
  var reach = reachableNodes(tree);
  Object.keys(tree.nodes).forEach(function (id) {
    var n = tree.nodes[id];
    if (reach.indexOf(id) < 0) problems.push(tree.id + '/' + id + ': unreachable');
    if (n.type === 'q') {
      if (!n.q) problems.push(tree.id + '/' + id + ': empty question');
      if (!n.options || n.options.length < 2) problems.push(tree.id + '/' + id + ': needs >=2 options');
      (n.options || []).forEach(function (o) {
        if (!o.label) problems.push(tree.id + '/' + id + ': empty option label');
        if (!nodeOf(tree, o.next)) problems.push(tree.id + '/' + id + ': dead end -> ' + o.next);
      });
      if (n.measure && !/GENERIC|generic/.test(n.measure.generic || ''))
        problems.push(tree.id + '/' + id + ': measure not labelled generic');
    } else if (n.type === 'end') {
      if (!n.title) problems.push(tree.id + '/' + id + ': terminal without title');
      if (!n.causes || !n.causes.length) problems.push(tree.id + '/' + id + ': terminal without causes');
      if (!n.checks || !n.checks.length) problems.push(tree.id + '/' + id + ': terminal without checks');
      if (!n.parts) problems.push(tree.id + '/' + id + ': terminal without parts query');
      if (n.stop && !n.safety) problems.push(tree.id + '/' + id + ': safety stop without safety text');
    } else {
      problems.push(tree.id + '/' + id + ': unknown node type ' + n.type);
    }
  });
  /* cycle check via DFS colours */
  var colour = {};
  function dfs(id) {
    colour[id] = 1;
    var n = nodeOf(tree, id);
    if (n && n.type === 'q') n.options.forEach(function (o) {
      if (colour[o.next] === 1) problems.push(tree.id + ': cycle at ' + o.next);
      else if (!colour[o.next]) dfs(o.next);
    });
    colour[id] = 2;
  }
  if (nodeOf(tree, tree.start)) dfs(tree.start);
  return problems;
}
function validateAll() {
  var out = [], ids = {};
  TREES.forEach(function (t) {
    if (ids[t.id]) out.push('duplicate tree id ' + t.id);
    ids[t.id] = true;
    out = out.concat(validateTree(t));
  });
  return out;
}

/* Branching: pure next-step. Returns null on any invalid input. */
function nextNode(treeId, nodeId, optionIndex) {
  var tree = treeById(treeId), n = nodeOf(tree, nodeId);
  if (!tree || !n || n.type !== 'q') return null;
  var o = n.options[optionIndex];
  if (!o) return null;
  var next = nodeOf(tree, o.next);
  if (!next) return null;
  return { treeId: treeId, from: nodeId, label: o.label, nodeId: o.next,
    node: next, done: next.type === 'end' };
}

/* Session = {treeId, nodeId, history:[{nodeId,question,label,nextId}]}.
   All transitions pure: return a NEW session, never mutate input. */
function createSession(treeId) {
  var tree = treeById(treeId);
  if (!tree) return null;
  return { treeId: treeId, nodeId: tree.start, history: [] };
}
function answer(session, optionIndex) {
  if (!session) return null;
  var step = nextNode(session.treeId, session.nodeId, optionIndex);
  if (!step) return null;
  var cur = nodeOf(treeById(session.treeId), session.nodeId);
  return { treeId: session.treeId, nodeId: step.nodeId,
    history: session.history.concat([{ nodeId: session.nodeId,
      question: cur.q, label: step.label, nextId: step.nodeId }]) };
}
function back(session) {
  if (!session || !session.history.length) return session;
  var h = session.history.slice(0, -1);
  var last = session.history[session.history.length - 1];
  return { treeId: session.treeId, nodeId: last.nodeId, history: h };
}
function restart(session) {
  return session ? createSession(session.treeId) : null;
}
function isDone(session) {
  if (!session) return false;
  var n = nodeOf(treeById(session.treeId), session.nodeId);
  return !!(n && n.type === 'end');
}
function progress(session) {
  if (!session) return { step: 0, maxSteps: 0, percent: 0, done: false };
  var tree = treeById(session.treeId);
  var maxSteps = maxDepthFrom(tree, tree.start);
  var step = session.history.length;
  var done = isDone(session);
  var percent = done ? 100 : (maxSteps ? Math.min(95, Math.round(step / maxSteps * 100)) : 0);
  return { step: step, maxSteps: maxSteps, percent: percent, done: done };
}
function partsQuery(sessionOrTreeId, vehicle) {
  var tree = null, node = null;
  if (typeof sessionOrTreeId === 'string') tree = treeById(sessionOrTreeId);
  else if (sessionOrTreeId) {
    tree = treeById(sessionOrTreeId.treeId);
    node = nodeOf(tree, sessionOrTreeId.nodeId);
  }
  if (!tree) return '';
  var base = (node && node.type === 'end' && node.parts) ? node.parts : tree.parts;
  var v = String(vehicle || '').trim();
  return (v ? v + ' ' : '') + base;
}
/* Plain-text job-card summary (copy/paste). Honest labels included. */
function buildSummary(session, vehicle) {
  if (!session) return '';
  var tree = treeById(session.treeId);
  if (!tree) return '';
  var node = nodeOf(tree, session.nodeId);
  var lines = ['MecanoData guided diagnosis (GENERIC — not OEM data, verify specs)'];
  if (vehicle && String(vehicle).trim()) lines.push('Vehicle: ' + String(vehicle).trim());
  lines.push('Symptom tree: ' + tree.title);
  if (tree.safety) lines.push('Safety: ' + tree.safety);
  lines.push('Answers:');
  if (!session.history.length) lines.push('- (none yet)');
  session.history.forEach(function (h, i) {
    lines.push((i + 1) + '. ' + h.question + ' -> ' + h.label);
  });
  if (node && node.type === 'end') {
    lines.push((node.stop ? 'SAFETY STOP: ' : 'Result (possibilities, not certainty): ') + node.title);
    if (node.safety) lines.push('Safety: ' + node.safety);
    lines.push('Likely causes to test (ranked):');
    node.causes.forEach(function (c, i) { lines.push('  ' + (i + 1) + '. ' + c); });
    lines.push('Next checks:');
    node.checks.forEach(function (c) { lines.push('  - ' + c); });
  } else if (node) {
    lines.push('Current question: ' + node.q);
  }
  lines.push('Parts search: ' + partsQuery(session, vehicle));
  return lines.join('\n');
}

/* localStorage guarded (private mode / Node safe) */
var STORE_KEY = 'mecano_diag14_session_v1';
function saveSession(session) {
  try {
    if (typeof localStorage === 'undefined') return false;
    if (!session) { localStorage.removeItem(STORE_KEY); return true; }
    localStorage.setItem(STORE_KEY, JSON.stringify(
      { treeId: session.treeId, answers: session.history.map(function (h) { return h.label; }) }));
    return true;
  } catch (e) { return false; }
}
function loadSession() {
  try {
    if (typeof localStorage === 'undefined') return null;
    var raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    var data = JSON.parse(raw);
    var s = createSession(data && data.treeId);
    if (!s || !Array.isArray(data.answers)) return null;
    for (var i = 0; i < data.answers.length; i++) {
      var node = nodeOf(treeById(s.treeId), s.nodeId);
      if (!node || node.type !== 'q') return null;
      var idx = -1;
      node.options.forEach(function (o, j) { if (o.label === data.answers[i]) idx = j; });
      if (idx < 0) return null;
      s = answer(s, idx);
      if (!s) return null;
    }
    return s;
  } catch (e) { return null; }
}

/* ---------- rendering ---------- */
function renderDiag14(el) {
  if (!el) return;
  var session = loadSession();
  el.innerHTML =
    '<h2>🩺 Guided diagnosis v14 — تشخيص موجه (new symptom trees)</h2>' +
    '<p class="source"><strong>GENERIC</strong> workshop decision trees — ' +
    '<strong>not OEM / Autodata data</strong>. Ranges are generic orientation: ' +
    'verify exact spec for the engine code. Causes are ranked ' +
    '<strong>possibilities to test</strong>, never certainty. Scan codes + live data first.</p>' +
    '<div class="card"><label for="d14Search">Search symptom — قلب على العرض ' +
    '(EN / Darija: clutch, فران, turbo, دخان…)' +
    '<input id="d14Search" autocomplete="off" placeholder="e.g. clutch / لومبرياج / دخان"></label>' +
    '<div id="d14List" class="chips" aria-live="polite"></div></div>' +
    '<div id="d14Session" aria-live="polite"></div>';
  if (!el.querySelector) return;
  var listEl = el.querySelector('#d14List');
  var sessEl = el.querySelector('#d14Session');
  var searchEl = el.querySelector('#d14Search');
  if (!listEl || !sessEl) return;

  function drawList() {
    var trees = searchTrees(searchEl ? searchEl.value : '');
    listEl.innerHTML = trees.length ? trees.map(function (t) {
      return '<button type="button" data-d14tree="' + esc(t.id) + '">' +
        esc(t.icon + ' ' + t.title) + ' — ' + esc(t.darija) + '</button>';
    }).join('') : '<p class="muted">No tree matches — try: clutch, brake, turbo, دخان, فران…</p>';
    Array.prototype.forEach.call(listEl.querySelectorAll('[data-d14tree]'), function (b) {
      b.addEventListener('click', function () {
        session = createSession(b.getAttribute('data-d14tree'));
        saveSession(session);
        drawSession();
      });
    });
  }

  function drawSession() {
    if (!session) {
      sessEl.innerHTML = '<div class="card"><p class="muted">Pick a symptom above to start — ' +
        'questions branch step by step, with Back / Restart and a copyable job-card summary.</p></div>';
      return;
    }
    var tree = treeById(session.treeId);
    var node = nodeOf(tree, session.nodeId);
    var p = progress(session);
    var html = '<div class="card"><h3>' + esc(tree.icon + ' ' + tree.title) +
      ' — ' + esc(tree.darija) + '</h3>' +
      '<p class="muted">Step ' + p.step + ' · progress ' + p.percent + '% (max ~' +
      p.maxSteps + ' questions)</p>' +
      '<div style="height:8px;background:var(--border,#ccc);border-radius:4px">' +
      '<div style="height:8px;width:' + p.percent + '%;background:var(--accent,#2563eb);border-radius:4px"></div></div>' +
      '<div class="card warn"><strong>⚠️ Safety:</strong> ' + esc(tree.safety) + '</div>';
    if (session.history.length) {
      html += '<ol>' + session.history.map(function (h) {
        return '<li>' + esc(h.question) + ' → <strong>' + esc(h.label) + '</strong></li>';
      }).join('') + '</ol>';
    }
    if (node.type === 'q') {
      html += '<h4>' + esc(node.q) + '</h4>';
      if (node.help) html += '<p class="muted">' + esc(node.help) + '</p>';
      if (node.measure) html += '<div class="card"><strong>📏 Measure:</strong> ' +
        esc(node.measure.prompt) + '<br><span class="muted">' + esc(node.measure.generic) + '</span></div>';
      if (node.safety) html += '<div class="card warn">⚠️ ' + esc(node.safety) + '</div>';
      html += '<div class="chips">' + node.options.map(function (o, i) {
        return '<button type="button" data-d14opt="' + i + '">' + esc(o.label) + '</button>';
      }).join('') + '</div>';
    } else {
      html += (node.stop
        ? '<div class="card err"><h4>⛔ SAFETY STOP: ' + esc(node.title) + '</h4>' +
          (node.safety ? '<p>' + esc(node.safety) + '</p>' : '') + '</div>'
        : '<h4>Result: ' + esc(node.title) + '</h4>' +
          (node.safety ? '<div class="card warn">⚠️ ' + esc(node.safety) + '</div>' : ''));
      html += '<p><strong>Likely causes — possibilities to test, ranked:</strong></p><ol>' +
        node.causes.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ol>' +
        '<p><strong>Next checks:</strong></p><ul>' +
        node.checks.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' +
        '<p><strong>Parts search:</strong> <code>' + esc(partsQuery(session)) + '</code></p>';
    }
    html += '<div class="chips">' +
      (session.history.length ? '<button type="button" id="d14Back">← Back</button>' : '') +
      '<button type="button" id="d14Restart">↺ Restart tree</button>' +
      '<button type="button" id="d14Copy">📋 Copy job-card summary</button></div>' +
      '<label for="d14Summary">Job-card summary<textarea id="d14Summary" rows="8" readonly>' +
      esc(buildSummary(session)) + '</textarea></label>' +
      '<div id="d14CopyOut" aria-live="polite"></div></div>';
    sessEl.innerHTML = html;

    Array.prototype.forEach.call(sessEl.querySelectorAll('[data-d14opt]'), function (b) {
      b.addEventListener('click', function () {
        var next = answer(session, Number(b.getAttribute('data-d14opt')));
        if (next) { session = next; saveSession(session); drawSession(); }
      });
    });
    var backBtn = sessEl.querySelector('#d14Back');
    if (backBtn) backBtn.addEventListener('click', function () {
      session = back(session); saveSession(session); drawSession();
    });
    var restartBtn = sessEl.querySelector('#d14Restart');
    if (restartBtn) restartBtn.addEventListener('click', function () {
      session = restart(session); saveSession(session); drawSession();
    });
    var copyBtn = sessEl.querySelector('#d14Copy');
    if (copyBtn) copyBtn.addEventListener('click', function () {
      var text = buildSummary(session);
      var out = sessEl.querySelector('#d14CopyOut');
      function done(ok) {
        if (out) out.innerHTML = '<p class="muted">' + (ok
          ? '✅ Copied — paste into job card.'
          : 'Select the summary text above and copy manually.') + '</p>';
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); },
          function () { done(false); });
      } else {
        var ta = sessEl.querySelector('#d14Summary');
        if (ta && ta.select) { ta.select(); }
        done(false);
      }
    });
  }

  if (searchEl) searchEl.addEventListener('input', drawList);
  drawList();
  drawSession();
}

var api = {
  renderDiag14: renderDiag14, TREES: TREES, esc: esc,
  treeById: treeById, searchTrees: searchTrees, normalize: normalize,
  nodeOf: nodeOf, maxDepthFrom: maxDepthFrom, reachableNodes: reachableNodes,
  validateTree: validateTree, validateAll: validateAll,
  nextNode: nextNode, createSession: createSession, answer: answer,
  back: back, restart: restart, isDone: isDone, progress: progress,
  partsQuery: partsQuery, buildSummary: buildSummary,
  saveSession: saveSession, loadSession: loadSession
};
if (typeof window !== 'undefined') window.MecanoDiag14 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
