'use strict';
/* MecanoData body25 (v25) — LOCAL ONLY, no network, nothing sent.
   🚪 Body, doors, glass & seals generic guide (GENERIC — NOT OEM).
   Panel gaps/alignment concept, hinges/check straps/latches/
   strikers, door adjustment concept, seals/weatherstrips, water
   leaks and drains, wind noise, glass types/markings, windscreen
   replacement and ADAS recalibration note, mirror housings,
   bumpers/trim clips, corrosion and rust treatment concept,
   paint codes, underbody protection, jacking/towing/roof-load
   concepts, child locks, tailgate struts, bonnet safety catch,
   fuel flap, number-plate mounting, stone chips and dents,
   12-fault checklist. Every value is GENERIC—VERIFY: gap and
   flushness targets, adjustment order, torques, seal/glass/
   paint/underbody materials, jacking/towing/roof limits and
   procedures only from the official manual for the exact car.
   This guide never invents an OEM specification — calculators
   only do arithmetic on numbers the user enters, with generic
   teaching approximations labelled verify.
   SRS/airbag and seatbelt pretensioners: never probe, specialist
   only, no repair instructions here. See safety section.
   Parent integration: tab id body25, root element id
   body25Root, window.MecanoBody25.renderBody25(rootEl).
   State lives in localStorage key mecano_body25_v1 (this device
   only). Pure helpers first (tested in Node by
   test-body25.mjs); DOM rendering is defensive (guarded
   localStorage, esc() on all user text). */
(function () {

var BODY_KEY = 'mecano_body25_v1';
var TAB_ID = 'body25';
var ROOT_ID = 'body25Root';
var GENERIC = 'GENERIC — NOT OEM';

function part(id, en, darija, note) {
  return { id: id, en: en, darija: darija, note: note };
}

/* ---------------- panels, doors, latches ---------------- */

var PANELS = [
  part('panel-gap-alignment', 'Panel gaps and alignment concept',
    'الفراغات بين الأجزاء والمحاذاة',
    'GENERIC—VERIFY: a panel gap is the visible space between ' +
    'adjacent panels; alignment also includes flushness (one ' +
    'panel standing proud or low versus its neighbour) and ' +
    'whether the gap stays even along its length. Compare side ' +
    'to side and along the panel before adjusting anything: an ' +
    'uneven or tapering gap can mean hinge/latch position, a ' +
    'bent panel or mounting, worn hinges, or previous accident ' +
    'repair. Target gaps, flushness, measuring points and ' +
    'adjustment order are manual data for the exact car — this ' +
    'guide supplies none; the calculators only compare YOUR ' +
    'measured gap with YOUR entered target and tolerance.'),
  part('panel-door-hinges', 'Door hinges: wear, pins, bushes, lubrication',
    'مفصلات الباب',
    'GENERIC—VERIFY: hinges carry the door weight and define its ' +
    'swing axis; worn pins/bushes or loose hinge-to-body/door ' +
    'fixings let the latch end drop and move, so the door ' +
    'clunks, needs lifting to latch, or rubs the sill/wing. ' +
    'Lift the open door gently at its rear edge and feel for ' +
    'play, compare with the other side, and inspect for cracks ' +
    'around mountings. Lubricant type, hinge replacement and ' +
    'fixing torques are manual data; support the door before ' +
    'loosening any hinge fixing so it cannot fall or twist.'),
  part('panel-check-strap', 'Door check straps / check links',
    'محدد فتح الباب',
    'GENERIC—VERIFY: the check strap (check link) limits how far ' +
    'the door opens and holds it at detent positions against ' +
    'wind and slope. A worn, loose or broken check strap gives ' +
    'clicking/clunking on opening, a door that will not stay ' +
    'open, or over-travel that strains hinges, wiring loom and ' +
    'the A-pillar mounting. Inspect both mountings for loose ' +
    'fixings and cracked metal; replacement and torques follow ' +
    'the manual, and control the door in wind at all times.'),
  part('panel-latch', 'Door latch: claw, pawl, interior/exterior handles',
    'قفل الباب والمقبض',
    'GENERIC—VERIFY: the latch claw wraps the striker and a ' +
    'pawl locks it, usually with a secondary safety position so ' +
    'a partly closed door does not fly open; handles, cables/' +
    'rods, lock barrel, central-locking actuator and latch ' +
    'switches all act on the same unit. A door that bounces ' +
    'back, only catches on the safety position, or will not ' +
    'release points to latch, striker position, cable/handle ' +
    'travel or ice/dirt — prove which before forcing anything. ' +
    'Latch internals, actuator tests and replacement follow the ' +
    'manual; never drive with a door held only on its safety ' +
    'catch.'),
  part('panel-striker', 'Strikers: position, wear marks, adjustment concept',
    'مسمار إغلاق الباب',
    'GENERIC—VERIFY: the striker on the body pillar is what the ' +
    'latch claw grips; its position sets how tightly the door ' +
    'pulls onto its seal and whether the panel sits flush. ' +
    'Shiny wear on one side of the striker, a door needing a ' +
    'slam, wind noise, water leaks or a proud/low door edge ' +
    'can all follow striker position — but moving the striker ' +
    'to mask worn hinges or a bent door makes things worse. ' +
    'Mark the original position, adjust only by the manual ' +
    'method and torque, and recheck latch safety position, ' +
    'seal compression and flushness afterwards.'),
  part('panel-door-adjustment', 'Door adjustment concept: hinges first, striker last',
    'ضبط الباب: المفصلات قبل القفل',
    'GENERIC—VERIFY: generically, door fit is set in an order: ' +
    'sound hinges and mountings first, door position in the ' +
    'aperture (gaps and flushness) next, and striker position ' +
    'last so the latch pulls the correctly placed door onto ' +
    'its seal. Adjusting the striker first to drag a dropped ' +
    'door up loads the latch and seal unevenly. The exact ' +
    'sequence, shim use, slotted-hole ranges, targets and ' +
    'torques are manual data for the exact car; support the ' +
    'door, protect paint edges, and make small changes with a ' +
    'recheck of gaps, latch and seal after each one.'),
  part('panel-door-drop', 'Door drop / sag measurement concept',
    'هبوط الباب وكيفاش يتقاس',
    'GENERIC—VERIFY: door drop is how far the latch end of the ' +
    'door sits below where it should, felt as lifting the door ' +
    'to latch or seen as a tapering gap and a low rear edge. ' +
    'Measure YOUR way consistently (for example a marked ' +
    'reference height at the latch edge, door open versus ' +
    'lifted to take up hinge play) and compare sides; the ' +
    'calculator only judges YOUR measured drop against YOUR ' +
    'entered tolerance from the manual. Cause is usually hinge ' +
    'wear/looseness or mounting damage, not the striker — ' +
    'manual limits and repair method decide.'),
  part('panel-bumpers-trim-clips', 'Bumpers and trim clips: fixings, breakage, refit',
    'الصدامات وكليبس الزينة',
    'GENERIC—VERIFY: bumper covers and trim are held by a mix ' +
    'of screws, bolts, expanding rivets and push clips, often ' +
    'hidden behind wheel-arch liners and under trays; clips ' +
    'age, go brittle and break on removal, and a cover refitted ' +
    'with missing clips flaps, gaps unevenly and can detach. ' +
    'Use the manual removal order and trim tools, renew broken ' +
    'clips with the correct type, and check parking sensors, ' +
    'lamps and wiring behind the cover before refitting. ' +
    'Pedestrian-protection and airbag-related parts behind ' +
    'bumpers are specialist/manual territory only.'),
  part('panel-mirror-housings', 'Mirror housings: folding joint, caps, glass retention',
    'هيكل المرايات الجانبية',
    'GENERIC—VERIFY: the mirror housing carries the glass, ' +
    'adjustment motors, heating, indicator, puddle lamp and ' +
    'sometimes cameras/sensors, and it folds at a sprung joint ' +
    'that can wear loose or be knocked out of its detent so ' +
    'the whole mirror vibrates or sits at a wrong angle. A ' +
    'loose cap, cracked housing or glass that will not stay ' +
    'clipped points to broken retaining clips from an impact. ' +
    'Glass type, cap removal, folding-motor and camera/' +
    'calibration work follow the manual; a vibrating mirror ' +
    'is a visibility fault, not just cosmetic.'),
  part('panel-dent-concept', 'Dents: crease, paint damage, panel access concept',
    'الضربات والانبعاجات في الهيكل',
    'GENERIC—VERIFY: a shallow dent with unbroken paint in an ' +
    'accessible single-skin panel is a different job from a ' +
    'sharp crease, stretched metal, dented swage line, ' +
    'double-skin area or cracked paint, which risks corrosion ' +
    'and usually needs professional repair. Paintless dent ' +
    'methods, pulling, filling and refinishing all have limits ' +
    'by panel material (steel, aluminium, plastic) and by what ' +
    'sits behind the panel — wiring, airbags, side-impact ' +
    'beams and sound deadening. Manual/specialist assessment ' +
    'first; never push or pull blindly behind trim where SRS ' +
    'parts may live.')
];

/* ---------------- seals, leaks, wind noise ---------------- */

var SEALS = [
  part('seal-weatherstrips', 'Seals and weatherstrips: types and failure modes',
    'جوانات الأبواب والعزل',
    'GENERIC—VERIFY: door, boot, bonnet and glass seals are ' +
    'hollow or sponge rubber profiles that compress against a ' +
    'flange to keep water and wind out; they fail by flattening ' +
    'with age, splitting at corners, shrinking away from joints, ' +
    'tearing from ice or trapped grit, or coming off their ' +
    'retaining lip. A seal that looks present but no longer ' +
    'springs back will leak and whistle. Correct profile, ' +
    'joint position, adhesive and fitting method are manual/' +
    'parts data; keep seals clean and treat only with products ' +
    'the manual allows.'),
  part('seal-compression', 'Seal compression concept (user-entered thicknesses)',
    'ضغط الجوان وكيفاش يتحسب',
    'GENERIC—VERIFY: seal compression is how much the free ' +
    'profile is squeezed when the door closes: generically, ' +
    'compression percent equals free thickness minus closed ' +
    'gap, divided by free thickness. Too little compression ' +
    'leaks and whistles; too much makes the door hard to close ' +
    'and overloads latch and hinges. This guide gives no target ' +
    'compression — the calculator only turns YOUR measured ' +
    'free thickness and YOUR measured closed gap into a ' +
    'percent to compare with manual data for the exact car.'),
  part('seal-water-leak-hose-test', 'Water leak diagnosis: controlled hose test concept',
    'تشخيص تسرب الماء باختبار الخرطوم',
    'GENERIC—VERIFY: prove a leak path with a gentle, ' +
    'controlled hose test, not a pressure washer: dry the ' +
    'inside first, put a helper inside with a torch watching ' +
    'the suspect area, wet one small zone at a time from low ' +
    'to high, and wait between zones because water tracks ' +
    'along seams and trim before it drips. Note exactly where ' +
    'water first appears, not where it ends up. Manual for ' +
    'trim removal and seal/drain layout; protect electrics and ' +
    'airbag parts from water while testing.'),
  part('seal-door-drains', 'Door drains and membrane / vapour barrier',
    'مصارف الماء داخل الباب',
    'GENERIC—VERIFY: water normally passes the window waist ' +
    'seal into the door shell and must leave through drain ' +
    'slots at the door bottom; blocked drains fill the door, ' +
    'slosh, corrode the shell and overflow past the inner ' +
    'membrane (vapour barrier) into the footwell. A torn, ' +
    'unstuck or missing membrane also lets door water reach ' +
    'the cabin. Clear drains gently without damaging paint, ' +
    'and reseal/replace the membrane by the manual method ' +
    'after any regulator or latch work.'),
  part('seal-sunroof-drains', 'Sunroof drains: tubes, blockage, overflow',
    'مصارف فتحة السقف',
    'GENERIC—VERIFY: most sunroofs are not watertight at the ' +
    'glass seal; water entering the frame channel leaves via ' +
    'drain tubes down the pillars to outside. A blocked, ' +
    'kinked or disconnected tube overflows into the headlining, ' +
    'pillars and footwells, often after heavy rain or parking ' +
    'on a slope. Test each drain with a small measured amount ' +
    'of water and watch for exit flow; clearing method and ' +
    'tube routing are manual data — high-pressure air can blow ' +
    'a tube off its stub inside the pillar.'),
  part('seal-wind-noise', 'Wind noise: seals, gaps, mirrors, roof bars',
    'صوت الريح أثناء السياقة',
    'GENERIC—VERIFY: wind noise that rises with road speed ' +
    'comes from air leaking past a seal or tripping over a ' +
    'proud panel, mirror, roof bar, aerial or trim edge. ' +
    'Localise it generically: compare sides, note the speed ' +
    'and wind direction, check seal contact all round (a ' +
    'trapped paper strip pulled at intervals shows weak spots), ' +
    'and temporarily tape a suspect joint for a short test ' +
    'drive to see if the noise changes. Fix the cause — seal, ' +
    'door position, trim clip — by the manual; tape is a test, ' +
    'not a repair.'),
  part('seal-boot-tailgate-leak', 'Boot / tailgate leaks: seal, lamps, seams, vents',
    'تسرب الماء في الصندوق الخلفي',
    'GENERIC—VERIFY: water in the boot or spare-wheel well can ' +
    'enter past the tailgate/boot seal, lamp gaskets, number-' +
    'plate fixings, wiring grommets, body seams, rear screen ' +
    'bonding or the cabin pressure-relief vents behind the ' +
    'bumper, then track far from the entry point. Dry ' +
    'everything, dust suspect paths or lay paper to show first ' +
    'wetting, and hose-test zone by zone. Manual for seal, ' +
    'lamp and trim removal; check for corrosion under wet ' +
    'carpets and around the well while it is dry and visible.'),
  part('seal-scuttle-plenum-drains', 'Scuttle / plenum drains and pollen-filter housing',
    'مصارف أسفل الزجاج الأمامي',
    'GENERIC—VERIFY: the scuttle (plenum) panel below the ' +
    'windscreen collects rain from the glass and must drain ' +
    'it away through outlets that block with leaves and silt; ' +
    'a flooded plenum overflows through the heater/pollen-' +
    'filter housing into the footwells and can drown blower ' +
    'motors and electrics. Wet front carpets after rain with ' +
    'a dry door area point here. Clear debris and prove drain ' +
    'flow by the manual access method, and renew a water-' +
    'damaged pollen filter.'),
  part('seal-footwell-water', 'Water in footwells: entry paths and drying',
    'الماء في أرضية السيارة',
    'GENERIC—VERIFY: footwell water can come from door ' +
    'membranes/drains, sunroof drains, scuttle drains, ' +
    'windscreen bonding, body seams/grommets, a leaking ' +
    'heater matrix (sweet smell, coolant loss) or air-' +
    'conditioning condensate drain blockage — prove which ' +
    'before sealing anything. Lift carpets to dry the floor ' +
    'and sound deadening fully or corrosion and mould follow, ' +
    'and check wiring, connectors and any under-seat SRS parts ' +
    'for water damage by manual/specialist inspection; never ' +
    'probe SRS wiring.'),
  part('seal-glass-seals-bonding', 'Glass seals, bonding and trim retention',
    'جوانات الزجاج واللصق',
    'GENERIC—VERIFY: older or opening glass may sit in a rubber ' +
    'seal, while most modern windscreens and many side/rear ' +
    'glasses are bonded to the body flange with structural ' +
    'adhesive and are part of body stiffness and airbag ' +
    'deployment behaviour. A leaking bonded screen, wind ' +
    'whistle at one corner, or loose exterior trim usually ' +
    'means bonding/trim failure needing specialist removal ' +
    'and rebonding with the specified system and cure time ' +
    'from the manual — surface sealant smeared over the edge ' +
    'is not a structural repair.')
];

/* ---------------- glass ---------------- */

var GLASS = [
  part('glass-tempered', 'Tempered (toughened) glass concept',
    'الزجاج المقسى',
    'GENERIC—VERIFY: tempered glass is heat-treated so it is ' +
    'stronger and, when it breaks, shatters into many small ' +
    'relatively blunt granules instead of long shards; it is ' +
    'commonly used for side and rear glass. It cannot be cut ' +
    'or drilled after tempering, edge damage weakens it, and a ' +
    'hard point impact (stone, tool, seatbelt buckle swung ' +
    'into it) can shatter it without warning. Replacement ' +
    'glass type, thickness, tint and fitting follow the manual/' +
    'parts data for the exact car; handle broken tempered ' +
    'glass with gloves and eye protection.'),
  part('glass-laminated', 'Laminated glass concept',
    'الزجاج المصفح',
    'GENERIC—VERIFY: laminated glass is two glass layers bonded ' +
    'to a plastic interlayer, so a cracked pane tends to stay ' +
    'in place as a sheet; windscreens are laminated, and some ' +
    'side glass is too for security/acoustic reasons. Chips, ' +
    'cracks, edge delamination (milky creeping from the edge) ' +
    'and interlayer damage affect strength, vision and sensor ' +
    'performance. Repair-versus-replace limits depend on ' +
    'damage size/position and local inspection rules — this ' +
    'guide gives none; manual/specialist assessment decides.'),
  part('glass-markings', 'Glass markings concept: maker, type, date codes',
    'علامات الزجاج ورموزها',
    'GENERIC—VERIFY: the etched/printed marking in a glass ' +
    'corner typically identifies the maker, approval mark, ' +
    'glass type (tempered/laminated), tint/acoustic/Heads-Up ' +
    'or heated variants and a production date code — useful ' +
    'to prove whether glass is original, matched side to side, ' +
    'or the correct variant for rain/light sensors and ' +
    'cameras. Decoding tables differ by maker, so read the ' +
    'marking against manual/parts data for the exact car rather than ' +
    'guessing; a wrong-variant screen can defeat sensors even ' +
    'if it fits the hole.'),
  part('glass-windscreen-replacement', 'Windscreen replacement concept',
    'تبديل الزجاج الأمامي',
    'GENERIC—VERIFY: bonded windscreen replacement is ' +
    'specialist work: trim, wipers, mirror/sensor/camera ' +
    'units and sometimes headlining edges come off, the old ' +
    'bond is cut without damaging paint/flange (bare metal ' +
    'must be primed or the flange corrodes), the specified ' +
    'adhesive system is applied, and the car must not be ' +
    'driven until the manual/adhesive cure condition is met ' +
    'because the screen supports passenger-airbag deployment ' +
    'and body stiffness. Glass variant, adhesive, primers and ' +
    'cure rules are manual/specialist data only.'),
  part('glass-adas-recalibration', 'ADAS recalibration note after glass/camera work',
    'معايرة أنظمة المساعدة بعد تبديل الزجاج',
    'GENERIC—VERIFY: a forward camera behind the windscreen ' +
    'serves lane, sign, auto high-beam and emergency-braking ' +
    'functions, and its aim depends on glass position/optics ' +
    'and mounting; windscreen, camera, mirror, suspension or ' +
    'alignment work can require static and/or dynamic ' +
    'calibration with targets and diagnostic equipment per ' +
    'the manual before those systems can be trusted. Rain/' +
    'light sensors likewise need correct gel pads and coding. ' +
    'Do not assume systems work because no warning shows — ' +
    'calibration status is a manual/diagnostic check.'),
  part('glass-stone-chips', 'Stone chips in glass: repair window concept',
    'ضربات الحصى في الزجاج',
    'GENERIC—VERIFY: a small stone chip in laminated glass can ' +
    'spread into a crack with temperature change, body flex ' +
    'or a pothole, especially near an edge; resin repair, ' +
    'where allowed, works best before dirt and moisture enter ' +
    'the break. Keep the chip dry and clean, avoid slamming ' +
    'doors with windows shut and blasting a cold screen with ' +
    'full hot demist, and get specialist assessment promptly. ' +
    'Repairable size/position limits and inspection rules are ' +
    'local/manual data — this guide states none.'),
  part('glass-side-window-regulator', 'Side glass, regulator and run channels concept',
    'زجاج الباب وآلية الرفع',
    'GENERIC—VERIFY: side glass is clamped or bolted to a ' +
    'regulator (cable, scissor or rail type) driven by a ' +
    'motor, guided by run channels, and sealed by waist and ' +
    'frame seals; slow, tilting, noisy or dropping glass ' +
    'points to regulator cable/mechanism wear, dry/damaged ' +
    'channels, glass clamp looseness or motor/module anti-' +
    'pinch behaviour. Initialisation/anti-pinch learning ' +
    'after battery or regulator work follows the manual, and ' +
    'hands must stay clear of a glass that can drop suddenly ' +
    'when its clamp is released.'),
  part('glass-rear-heated-aerial', 'Rear glass: heater grid, aerials, wiper mount',
    'الزجاج الخلفي والسخان والهوائي',
    'GENERIC—VERIFY: rear glass often carries the demister ' +
    'grid, radio/GPS aerial elements, high-level brake lamp ' +
    'and sometimes the rear wiper spindle, all connected at ' +
    'the glass edges where connectors corrode and tracks get ' +
    'scratched by cargo. One dead band, poor radio or a ' +
    'leaking wiper mount is diagnosed at those connections ' +
    'and tracks per manual before condemning the glass; ' +
    'repair paints/methods only where the manual allows, and ' +
    'never scrape the inside face with metal tools or stickers.'),
  part('glass-scratches-wear', 'Glass scratches, wiper wear and night glare',
    'خدوش الزجاج والوهج في الليل',
    'GENERIC—VERIFY: grit under wiper blades, dry wiping and ' +
    'worn blade edges arc-scratch the swept area; fine ' +
    'scratches and pitting scatter oncoming headlamp light at ' +
    'night even when the screen looks clear by day. Deep ' +
    'scratches in the driver view or camera window, and ' +
    'damage that distorts vision, are replacement criteria ' +
    'under manual/inspection rules. Polishing glass removes ' +
    'material and can distort optics and coatings — specialist ' +
    'assessment only; prevention is clean glass and sound ' +
    'blades, covered in the lighting/visibility guide.'),
  part('glass-handling-storage', 'Glass handling and storage concept',
    'التعامل مع الزجاج وتخزينه',
    'GENERIC—VERIFY: carry glass with suction handles rated ' +
    'for the pane, gloves and eye protection, keep edges ' +
    'protected (edge chips weaken tempered glass and start ' +
    'laminated cracks), store panes upright on padded supports ' +
    'never flat under load, and keep bonding faces clean and ' +
    'untouched once prepared. A dropped or edge-knocked pane ' +
    'is scrap even if it looks whole. Manual/specialist ' +
    'handling and bonding preparation decide; broken glass ' +
    'goes in rigid containment, never loose in a bin bag.')
];

/* ---------------- corrosion and paint ---------------- */

var CORROSION = [
  part('corr-surface', 'Surface corrosion concept',
    'الصدأ السطحي',
    'GENERIC—VERIFY: surface corrosion is oxidation of exposed ' +
    'metal where paint is chipped/scratched or a coating has ' +
    'failed, showing as discolouration and light rust that has ' +
    'not yet thinned the panel. Caught early it is cleaned ' +
    'back to sound metal, treated, primed and refinished by ' +
    'the manual/product method; left alone it creeps under ' +
    'paint and becomes pitting and perforation. Judge depth ' +
    'after cleaning, not by the stain size, and check the back ' +
    'face where access allows.'),
  part('corr-seam', 'Seam corrosion and paint bubbling',
    'صدأ اللحامات وفقاعات الصباغة',
    'GENERIC—VERIFY: seam corrosion starts inside folded ' +
    'edges, spot-welded flanges and hemmed door/boot/bonnet ' +
    'edges where moisture and dirt sit in the joint; paint ' +
    'bubbling along a seam, rust weeping from a joint or ' +
    'swollen folded edges mean corrosion is expanding inside ' +
    'the seam and pushing it apart. Surface treatment over a ' +
    'bubbling seam only hides it. Manual/specialist assessment ' +
    'decides between seam opening/repair, panel replacement ' +
    'and cavity protection; probe gently — perforated seams ' +
    'are sharp and weak.'),
  part('corr-perforation', 'Perforation and structural corrosion concept',
    'الصدأ الثاقب والهيكلي',
    'GENERIC—VERIFY: perforation is corrosion through the ' +
    'metal thickness; in sills, pillars, floor, subframe ' +
    'mounts, suspension/seatbelt anchorages and other ' +
    'structural areas it weakens crash and load paths and is ' +
    'an inspection/safety failure, not cosmetic. Filler over ' +
    'perforation is not a repair. Extent must be proven by ' +
    'cleaning and inspection per manual/inspection rules, and ' +
    'structural welding is specialist work with SRS, fuel, ' +
    'wiring and trim protection rules from the manual.'),
  part('corr-rust-treatment', 'Rust treatment concept: clean, treat, prime, protect',
    'معالجة الصدأ خطوة بخطوة',
    'GENERIC—VERIFY: generically, lasting rust treatment ' +
    'removes loose corrosion back to sound metal, degreases, ' +
    'applies the specified converter/etch or epoxy primer ' +
    'system to bare metal within its recoat window, then ' +
    'seam-sealer, stone-chip coating, topcoat and cavity wax ' +
    'as the area requires. Converters over loose scale, ' +
    'primer over damp/dirty metal, or topcoat without primer ' +
    'fail quickly. Products, preparation grades, drying and ' +
    'safety data come from the manual and product labels; ' +
    'mask electrics, glass and trim before grinding or spraying.'),
  part('corr-paint-codes', 'Paint codes concept: label, variant, matching',
    'رمز لون الصباغة',
    'GENERIC—VERIFY: the paint code on the car data label ' +
    '(location varies) identifies the colour formula, but ' +
    'variants, fade, previous repairs and application change ' +
    'the match, so painters spray test cards and blend into ' +
    'adjacent panels. Record the code and any variant data ' +
    'exactly as shown and confirm against parts/manual data ' +
    'for the exact car; a code from another model year or a ' +
    'photograph of the colour is not a match. Plastic, metal ' +
    'and previously painted panels can read differently under ' +
    'the same code.'),
  part('corr-stone-chips-paint', 'Stone chips in paint: touch-in before rust',
    'ضربات الحصى في الصباغة',
    'GENERIC—VERIFY: a stone chip through paint to primer or ' +
    'bare metal on bonnet, wings, sills and wheel-arch edges ' +
    'is a rust start point; clean, degrease, treat any rust, ' +
    'prime bare metal and touch in colour (and clear where ' +
    'the system needs it) in thin layers by the product/manual ' +
    'method. Chips on arch lips and sill edges also need the ' +
    'back face checked. Widespread chipping, cracked paint or ' +
    'rust under the film needs refinishing assessment, not ' +
    'dabs of colour over corrosion.'),
  part('corr-underbody-protection', 'Underbody protection: coatings, trays, inspection',
    'حماية أسفل السيارة',
    'GENERIC—VERIFY: underbody protection combines factory ' +
    'e-coat/primer, seam sealer, stone-chip/underseal coatings, ' +
    'cavity wax and plastic trays/liners; damage from jacking, ' +
    'grounding, stone impact and tray fixings tearing out ' +
    'exposes metal at sills, floor edges, subframes and arch ' +
    'lips. Inspect on a lift/stands per manual, clean before ' +
    'judging, and renew coatings with the specified system — ' +
    'thick underseal over active rust traps moisture and ' +
    'hides perforation. Never work under a car supported only ' +
    'by a jack.'),
  part('corr-cavity-wax-drains', 'Cavity wax and body drain holes',
    'شمع التجاويف وثقوب التصريف',
    'GENERIC—VERIFY: closed sections (sills, pillars, door ' +
    'bottoms, chassis rails) rely on cavity wax coverage and ' +
    'open drain holes to shed condensation and leaked water; ' +
    'blocked drains, missing grommets, or wax/underseal ' +
    'bridging a drain hole fill the section and corrode it ' +
    'from inside. Prove drains are open after any underbody ' +
    'or cavity treatment, keep grommets sound, and apply wax ' +
    'only by the manual/product method with trim and SRS ' +
    'parts protected. Sloshing in a sill means water is ' +
    'already trapped — find the entry and drain path.'),
  part('corr-area-estimate', 'Corrosion area estimate concept',
    'تقدير مساحة الصدأ',
    'GENERIC—VERIFY: estimating corroded area helps scope ' +
    'preparation, materials and whether damage is local or ' +
    'widespread: measure the length and width of the affected ' +
    'zone and enter YOUR estimate of what percent of that ' +
    'rectangle is actually corroded; the calculator only ' +
    'multiplies those entered numbers into an area. Hidden ' +
    'corrosion under paint, inside seams and on back faces ' +
    'always makes the true area larger after cleaning — ' +
    'manual/specialist assessment decides repair versus ' +
    'panel replacement, especially in structural areas.')
];

/* ---------------- body systems and access ---------------- */

var SYSTEMS = [
  part('sys-child-locks', 'Child locks: door-edge switch concept',
    'قفل الأطفال في الأبواب الخلفية',
    'GENERIC—VERIFY: child locks disable the interior rear-door ' +
    'handles so a child cannot open the door from inside; ' +
    'they are set by a small lever/switch on the door edge or ' +
    'electronically from the driver controls depending on ' +
    'design, and the exterior handle still opens the door ' +
    'when unlocked. A rear door that will not open from ' +
    'inside but opens from outside is usually the child lock, ' +
    'not a latch fault. Setting method and any electronic ' +
    'lockout logic are manual data; tell rear passengers how ' +
    'to get out in an emergency.'),
  part('sys-tailgate-struts', 'Boot / tailgate / bonnet gas struts',
    'مساعدات الغاز للصندوق والغطاء',
    'GENERIC—VERIFY: gas struts assist lifting and hold the ' +
    'tailgate/boot/bonnet open; weak struts let the panel ' +
    'drift down, slam, or fall in cold weather, and a ' +
    'detached or wrong-force strut can twist hinges and ' +
    'crack trim. Replace in pairs where the manual says so, ' +
    'with the correct force/length/fittings, and always prop ' +
    'the panel securely before unclipping a strut — never ' +
    'trust the remaining strut or your head/back to hold it. ' +
    'Powered tailgate drives and pinch protection are ' +
    'manual/diagnostic territory.'),
  part('sys-bonnet-latch-safety', 'Bonnet latch and safety catch',
    'قفل غطاء المحرك وقفل الأمان',
    'GENERIC—VERIFY: the bonnet is held by a primary latch ' +
    'released from inside the car and a secondary safety catch ' +
    'released by hand at the front, so a failed primary latch ' +
    'or cable does not let the bonnet fly open at speed. A ' +
    'bonnet sitting high, rattling, hard to close, or a ' +
    'release lever with no resistance points to latch/cable/' +
    'striker/bump-stop condition. Keep the latch clean and ' +
    'lubricated per manual, prove the safety catch engages, ' +
    'and never drive with a bonnet that is not fully latched ' +
    'on both catches.'),
  part('sys-fuel-flap', 'Fuel flap: hinge, lock actuator, emergency release',
    'غطاء خزان الوقود',
    'GENERIC—VERIFY: the fuel flap is hinged, sprung to pop ' +
    'open, and on many cars locked by an actuator with the ' +
    'central locking; a flap that will not open can be a ' +
    'failed actuator, broken hinge/spring, ice, or the car ' +
    'simply being locked, and many designs have an emergency ' +
    'release inside the boot/trim. A flap that will not stay ' +
    'shut risks damage and dirt/water at the filler. ' +
    'Emergency-release location and actuator replacement are ' +
    'manual data; never lever a locked flap with a tool ' +
    'against paintwork.'),
  part('sys-number-plate-mounting', 'Number-plate mounting and legality concept',
    'تركيب لوحة التسجيل',
    'GENERIC—VERIFY: plates must be securely fixed, legible, ' +
    'lit at the rear, and not obscured by trim, tow bars or ' +
    'bike carriers; fixings through the plate, adhesive pads ' +
    'and frames all fail with age/heat and a lost plate is an ' +
    'offence in most places. Screw holes into a tailgate/boot ' +
    'are also water-entry and corrosion points if unsealed. ' +
    'Plate size, position, characters and fixing rules are ' +
    'local-law/manual data — this guide states none; seal any ' +
    'body holes by the manual method when refitting.'),
  part('sys-jacking-points', 'Jacking points concept (manual only)',
    'نقاط رفع السيارة بالرافعة',
    'GENERIC—VERIFY: jacking and support points are defined ' +
    'reinforced locations — sill pinch-weld points, subframe/' +
    'crossmember points or designated pads depending on the ' +
    'car — and lifting on floor pans, sills away from the ' +
    'point, suspension arms or battery trays (electric cars) ' +
    'crushes structure and coatings and can drop the car. ' +
    'This guide gives no jacking locations: manual only for ' +
    'the exact car, level firm ground, wheels chocked, and ' +
    'axle stands at manual points before any part of you goes ' +
    'under the car — never rely on a jack alone.'),
  part('sys-towing-eye', 'Towing eye / recovery point concept',
    'حلقة السحب ونقطة الإنقاذ',
    'GENERIC—VERIFY: many cars have a screw-in towing eye ' +
    'stored with the tools that threads into a reinforced ' +
    'front/rear point behind a bumper cap, for recovery ' +
    'loading and short tows under strict manual conditions ' +
    '(gearbox state, speed/distance, steering lock, brake/' +
    'steering assistance loss). A bent, corroded or cross-' +
    'threaded eye or mounting must not be used, and trim, ' +
    'suspension or subframe parts are not tow points. Manual ' +
    'only for location, thread direction, conditions and ' +
    'whether towing is allowed at all for the exact car.'),
  part('sys-roof-loads', 'Roof loads concept: bars, box, dynamic limit',
    'حمولة السقف وقضبان التحميل',
    'GENERIC—VERIFY: roof carrying is limited by the car ' +
    'maker dynamic roof limit, the bar/rack maker limit and ' +
    'the load itself, whichever is lowest, and the carrier ' +
    'weight counts inside the total; a high, heavy or badly ' +
    'secured load raises the centre of gravity, catches side ' +
    'winds and can tear fixings out under braking. The ' +
    'calculator only adds YOUR entered load and carrier ' +
    'weights and compares with YOUR entered limit from the ' +
    'manual/rack instructions. Fixing method, torque, load ' +
    'position and speed guidance are manual/rack data.'),
  part('sys-door-wiring-loom', 'Door / tailgate wiring looms and grommets',
    'أسلاك الباب والصندوق والمطاط',
    'GENERIC—VERIFY: wiring for locks, windows, mirrors, ' +
    'speakers, lamps and cameras flexes at door/tailgate ' +
    'hinges inside rubber bellows; broken conductors, chafed ' +
    'insulation and split bellows cause intermittent faults ' +
    'that change as the panel moves, plus water entry into ' +
    'pillars and footwells. Inspect the bellows and harness ' +
    'movement before condemning motors or modules, and repair ' +
    'with correct wire, sealed joints and refitted grommets ' +
    'per manual. SRS wiring in doors/pillars is specialist ' +
    'only — never probe it.')
];

/* ---------------- fault checklist (12) ---------------- */

function fault(id, en, darija, cause, next) {
  return { id: id, en: en, darija: darija, cause: cause, next: next };
}

var FAULTS = [
  fault('fault-door-wont-latch', 'Door will not latch / bounces back',
    'الباب ما كيتسدش وكيرد',
    'Likely latch claw/pawl stuck or damaged, striker position ' +
    'far out, door dropped on worn hinges, seal/trim trapped, ' +
    'or ice/dirt in the latch (generic).',
    'Check the claw moves and resets by the manual method, ' +
    'compare gaps/drop with the other side, inspect striker ' +
    'wear marks, and never slam harder or drive on the safety ' +
    'catch alone.'),
  fault('fault-door-drops', 'Door drops / needs lifting to close',
    'الباب هابط وخاصك ترفعو باش يتسد',
    'Likely worn hinge pins/bushes, loose hinge fixings, or ' +
    'cracked hinge mountings letting the latch end sag ' +
    '(generic).',
    'Feel for play lifting the open door rear edge, compare ' +
    'sides, measure drop and judge it against YOUR manual ' +
    'tolerance in the calculator, then repair hinges/mountings ' +
    'per manual — do not mask it with the striker.'),
  fault('fault-water-footwell', 'Water in a footwell after rain',
    'الماء في أرضية السيارة بعد الشتا',
    'Likely door membrane/drains, sunroof drain, scuttle ' +
    'drains, windscreen bonding, body seam/grommet, heater ' +
    'matrix or A/C condensate drain (generic).',
    'Dry the area, note which corner wets first, hose-test one ' +
    'zone at a time low to high with a helper inside, check ' +
    'all drains, and dry carpets/deadening fully once fixed.'),
  fault('fault-boot-leak', 'Water in boot / spare-wheel well',
    'الماء في الصندوق ولا بلاصة العجلة الاحتياطية',
    'Likely tailgate/boot seal, lamp gasket, plate fixings, ' +
    'wiring grommet, body seam, rear glass bonding or cabin ' +
    'vent behind the bumper (generic).',
    'Dry everything, lay paper to show first wetting, hose-test ' +
    'zone by zone, inspect seals/gaskets/grommets, and check ' +
    'for corrosion under wet trim before refitting.'),
  fault('fault-wind-noise', 'Wind whistle / roar at speed',
    'صفير الريح في السرعة',
    'Likely seal not compressing evenly, door sitting proud, ' +
    'loose trim/mirror cap, roof bars, or a glass seal/bonding ' +
    'gap (generic).',
    'Compare sides, paper-strip test seal contact, check panel ' +
    'flushness and trim clips, tape-test a suspect joint for ' +
    'one short drive, then fix the cause per manual.'),
  fault('fault-glass-slow-tilt', 'Side glass slow, tilting or dropping',
    'زجاج الباب بطيء ولا كيميل ولا كيهبط',
    'Likely regulator cable/mechanism wear, dry or damaged run ' +
    'channels, loose glass clamp, weak motor or anti-pinch ' +
    'intervention (generic).',
    'Compare with the other side, listen for cable crunch, ' +
    'inspect channels/clamps per manual trim removal, support ' +
    'the glass before releasing clamps, and relearn anti-pinch ' +
    'by the manual procedure.'),
  fault('fault-tailgate-falls', 'Tailgate / bonnet will not stay up',
    'الصندوق ولا الغطاء ما كيبقاش مفتوح',
    'Likely weak gas struts (worse in cold), detached strut ' +
    'clips, wrong-force replacements, or powered-drive fault ' +
    '(generic).',
    'Prop the panel securely first, inspect strut clips and ' +
    'mountings, replace struts as the manual specifies ' +
    '(usually pairs, correct force), and never work under an ' +
    'unpropped panel.'),
  fault('fault-bonnet-wont-open', 'Bonnet will not open / release feels slack',
    'غطاء المحرك ما كيتحلش',
    'Likely stretched/broken release cable, seized primary ' +
    'latch, mis-set striker/bump stops, or safety catch ' +
    'corrosion (generic).',
    'Have a helper press/release the bonnet while operating ' +
    'the lever, inspect cable/latch access per manual, and ' +
    'after opening clean, lubricate and prove both primary ' +
    'latch and safety catch before driving.'),
  fault('fault-fuel-flap-stuck', 'Fuel flap will not open (or stay shut)',
    'غطاء الوقود عالق',
    'Likely lock actuator failure, broken hinge/spring, ice, ' +
    'car locked, or distorted flap/trim (generic).',
    'Confirm the car is unlocked, use the manual emergency ' +
    'release if fitted, inspect hinge/actuator per manual, ' +
    'and never lever against paintwork with a tool.'),
  fault('fault-rust-bubbling', 'Paint bubbling / rust at seams and arches',
    'فقاعات الصباغة والصدأ في اللحامات',
    'Likely seam corrosion expanding inside a folded joint, ' +
    'stone-chip rust creeping under paint, or blocked drains ' +
    'corroding from inside (generic).',
    'Clean a small area to judge depth, check back faces and ' +
    'drains, estimate area with the calculator, and get ' +
    'manual/specialist assessment — filler over bubbling ' +
    'seams or perforation is not a repair.'),
  fault('fault-uneven-gaps', 'Uneven panel gaps after repair / impact',
    'فراغات غير متساوية بعد التصليح',
    'Likely panel/hinge/latch position, bent mountings, wrong ' +
    'or missing clips/shims, or deeper body misalignment from ' +
    'impact (generic).',
    'Measure gaps/flushness both sides and along each panel, ' +
    'compare with YOUR manual targets in the calculator, ' +
    'check clips and mountings, and have structural alignment ' +
    'assessed if doors/bonnet/boot all sit wrong.'),
  fault('fault-mirror-loose', 'Mirror housing loose / vibrating',
    'المراية مرخية وكترجف',
    'Likely folding joint knocked out of detent or worn, broken ' +
    'cap/glass clips from impact, or loose door mounting ' +
    '(generic).',
    'Check the fold detent and glass retention by the manual ' +
    'method, inspect housing/mounting for cracks, and treat ' +
    'camera/sensor mirrors as calibration work after repair.')
];

/* ---------------- checklist (persisted, 12) ---------------- */

function check(id, en, darija) {
  return { id: id, en: en, darija: darija };
}

var CHECKS = [
  check('check-gaps-flushness', 'Panel gaps + flushness compared side to side',
    'الفراغات والمحاذاة متقارنة من الجهتين'),
  check('check-hinges-checkstraps', 'Hinges and check straps checked for play/damage',
    'المفصلات ومحددات الباب متفحصة'),
  check('check-latches-strikers', 'Latches, strikers and safety catches proved',
    'الأقفال وقفل الأمان متجربة'),
  check('check-seals-contact', 'Seals inspected and contact checked all round',
    'الجوانات متفحصة والاتصال متأكد'),
  check('check-drains-clear', 'Door, sunroof and scuttle drains proved clear',
    'المصارف متأكدة أنها مفتوحة'),
  check('check-leak-hose-test', 'Leak hose test done zone by zone (if leaking)',
    'اختبار تسرب الماء منطقة بمنطقة'),
  check('check-glass-markings', 'Glass type/markings and sensor variants verified',
    'نوع الزجاج وعلاماته متأكدة'),
  check('check-adas-calibration', 'ADAS/sensor calibration status checked after glass work',
    'معايرة الأنظمة متفحصة بعد خدمة الزجاج'),
  check('check-corrosion-survey', 'Corrosion survey: seams, arches, sills, underbody',
    'فحص الصدأ في اللحامات والعتبات والأسفل'),
  check('check-struts-propped', 'Tailgate/bonnet struts hold panel (propped while working)',
    'مساعدات الغاز شادة والغطاء مدعوم'),
  check('check-childlocks-flap-plate', 'Child locks, fuel flap and plate fixings checked',
    'قفل الأطفال وغطاء الوقود واللوحة متفحصة'),
  check('check-jacking-roof-tow', 'Jacking/towing/roof limits confirmed from manual',
    'حدود الرفع والسحب والسقف مؤكدة من الدليل')
];

/* ---------------- safety ---------------- */

var SAFETY = [
  { id: 'safety-generic', darija: 'الحدود والإجراءات غير من الدليل الرسمي',
    en: 'Gap/flushness targets, adjustment order, torques, seal/' +
      'glass/paint/underbody materials, jacking/towing/roof ' +
      'limits and procedures only from the official manual for ' +
      'the exact car — this guide is GENERIC—VERIFY, not OEM.' },
  { id: 'safety-srs-airbag', darija: 'الوسائد الهوائية: ممنوع اللمس، غير المختص',
    en: 'SRS/airbag and seatbelt pretensioners: never probe, ' +
      'test, repair or dismantle them, and never work blindly ' +
      'behind trim, pillars, seats or bumpers where they may ' +
      'live. Specialist only, by the manual procedure — this ' +
      'guide gives no airbag or pretensioner repair ' +
      'instructions at all.' },
  { id: 'safety-glass-handling', darija: 'تعامل مع الزجاج بالقفازات وحماية العينين',
    en: 'Glass handling: gloves and eye protection, suction ' +
      'handles rated for the pane, protect edges, store upright ' +
      'padded, and contain broken glass rigidly. A bonded ' +
      'windscreen is structural and supports airbag deployment ' +
      '— replacement, adhesive and cure time are specialist/' +
      'manual only; do not drive before the cure condition.' },
  { id: 'safety-support-tailgate', darija: 'ادعم الصندوق والغطاء قبل ما تحيد المساعدات',
    en: 'Support the tailgate, boot lid and bonnet securely ' +
      'with a prop before unclipping gas struts or hinges, and ' +
      'never trust a weak strut, the remaining strut, or your ' +
      'head/back to hold a heavy panel. A falling tailgate ' +
      'crushes; a bonnet not latched on primary latch and ' +
      'safety catch can fly open at speed.' },
  { id: 'safety-jacking', darija: 'ما تخدمش تحت سيارة شادها غير الرافعة',
    en: 'Jacking only at manual points on level firm ground ' +
      'with wheels chocked, and axle stands at manual points ' +
      'before any part of you goes under the car — never rely ' +
      'on a jack alone, and never lift on floor pans, sills ' +
      'away from the point, or a traction-battery tray.' },
  { id: 'safety-roof-towing', darija: 'احترم حدود حمولة السقف والسحب من الدليل',
    en: 'Roof loads and towing only within the lowest of the ' +
      'manual car limit, carrier limit and load: carrier weight ' +
      'counts, secure the load against braking and side winds, ' +
      'and use only the manual towing eye/conditions — trim ' +
      'and suspension parts are not tow points.' },
  { id: 'safety-corrosion-chemicals', darija: 'غبار الصدأ والمواد الكيميائية خطيرة',
    en: 'Corrosion/paint work: eye, skin and breathing ' +
      'protection for grinding dust, rust treatment, primers ' +
      'and solvents; follow product safety labels, ventilate, ' +
      'keep sparks/welding away from fuel, wiring, trim and SRS ' +
      'parts, and treat perforated metal edges as sharp and ' +
      'structurally weak.' },
  { id: 'safety-doors-children', darija: 'انتبه للأبواب والأطفال وقفل الأطفال',
    en: 'Doors in wind slam and trap fingers; check straps and ' +
      'child locks must work, rear passengers must know how to ' +
      'exit in an emergency, and a door held only on its ' +
      'secondary safety catch must never be driven on — repair ' +
      'latch, hinges or striker first.' }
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

/* panelGapVerdict(measuredMm, targetMm, toleranceMm) ->
   difference of a USER-MEASURED gap from a USER-ENTERED target
   (from the manual) judged against a USER-ENTERED tolerance.
   This guide supplies no gap target or tolerance.
   Null junk/negative/absurd. */
function panelGapVerdict(measuredMm, targetMm, toleranceMm) {
  var m = parseNum(measuredMm), t = parseNum(targetMm);
  var tol = parseNum(toleranceMm);
  if (m == null || t == null || tol == null) return null;
  if (m < 0 || m > 200 || t < 0 || t > 200 || tol < 0 || tol > 100) return null;
  var diff = round2(m - t);
  var within = Math.abs(diff) <= tol;
  var verdict = within ? 'within your entered tolerance'
    : (diff > 0 ? 'wider than your entered target + tolerance'
      : 'narrower than your entered target - tolerance');
  return {
    measuredMm: round2(m), targetMm: round2(t),
    toleranceMm: round2(tol), differenceMm: diff,
    absDifferenceMm: round2(Math.abs(diff)), within: within,
    verdict: verdict,
    label: 'Panel gap measured ' + round2(m) + ' mm vs your ' +
      'entered target ' + round2(t) + ' mm ± ' + round2(tol) +
      ' mm: difference ' + (diff > 0 ? '+' : '') + diff +
      ' mm — ' + verdict + ' (target/tolerance only from the ' +
      'manual for this car, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* gapDifferenceMm(leftMm, rightMm) -> side-to-side difference
   of two USER-MEASURED gaps. Arithmetic only; allowed
   difference is manual data. Null junk/negative/absurd. */
function gapDifferenceMm(leftMm, rightMm) {
  var l = parseNum(leftMm), r = parseNum(rightMm);
  if (l == null || r == null) return null;
  if (l < 0 || l > 200 || r < 0 || r > 200) return null;
  var diff = round2(l - r);
  return {
    leftMm: round2(l), rightMm: round2(r),
    differenceMm: diff, absDifferenceMm: round2(Math.abs(diff)),
    label: 'Gap left ' + round2(l) + ' mm vs right ' +
      round2(r) + ' mm: side-to-side difference ' +
      round2(Math.abs(diff)) + ' mm (allowed difference is ' +
      'manual data, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* sealCompressionPct(freeThicknessMm, closedGapMm) ->
   (free - closed) / free x 100 for USER-MEASURED seal free
   thickness and USER-MEASURED closed gap. Negative means the
   closed gap exceeds free thickness: no compression. No
   target compression is supplied. Null junk/zero free/absurd. */
function sealCompressionPct(freeThicknessMm, closedGapMm) {
  var f = parseNum(freeThicknessMm), g = parseNum(closedGapMm);
  if (f == null || g == null) return null;
  if (f <= 0 || f > 200 || g < 0 || g > 200) return null;
  var pct = round1((f - g) / f * 100);
  var squeeze = round2(f - g);
  return {
    freeThicknessMm: round2(f), closedGapMm: round2(g),
    squeezeMm: squeeze, compressionPct: pct,
    label: 'Seal free ' + round2(f) + ' mm, closed gap ' +
      round2(g) + ' mm: squeeze ' + squeeze + ' mm = ' + pct +
      '% compression' + (pct < 0
        ? ' (negative: gap exceeds free thickness, seal not ' +
          'compressing)' : '') +
      ' (your measurements; target compression is manual ' +
      'data, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* roofLoadCheck(loadKg, carrierKg, limitKg) -> total of
   USER-ENTERED load + carrier weights vs a USER-ENTERED limit
   (lowest of manual car limit and carrier limit). This guide
   supplies no roof limit. Null junk/negative/zero limit/absurd. */
function roofLoadCheck(loadKg, carrierKg, limitKg) {
  var load = parseNum(loadKg), carrier = parseNum(carrierKg);
  var limit = parseNum(limitKg);
  if (load == null || carrier == null || limit == null) return null;
  if (load < 0 || load > 1000 || carrier < 0 || carrier > 1000 ||
      limit <= 0 || limit > 1000) return null;
  var total = round1(load + carrier);
  var remaining = round1(limit - total);
  var within = total <= limit;
  return {
    loadKg: round1(load), carrierKg: round1(carrier),
    limitKg: round1(limit), totalKg: total,
    remainingKg: remaining,
    overByKg: within ? 0 : round1(total - limit),
    within: within,
    verdict: within ? 'within your entered limit'
      : 'over your entered limit',
    label: 'Roof load ' + round1(load) + ' kg + carrier ' +
      round1(carrier) + ' kg = ' + total + ' kg vs your ' +
      'entered limit ' + round1(limit) + ' kg: ' +
      (within ? remaining + ' kg remaining'
        : round1(total - limit) + ' kg over') +
      ' — ' + (within ? 'within your entered limit'
        : 'over your entered limit') +
      ' (limit only from manual/carrier instructions, ' +
      'GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* corrosionAreaEstimate(lengthCm, widthCm, coveragePct) ->
   affected area from USER-MEASURED length/width and a
   USER-ENTERED coverage percent of that rectangle. Teaching
   estimate only; hidden corrosion enlarges the true area.
   Null junk/negative/over-100/absurd. */
function corrosionAreaEstimate(lengthCm, widthCm, coveragePct) {
  var l = parseNum(lengthCm), w = parseNum(widthCm);
  var p = parseNum(coveragePct);
  if (l == null || w == null || p == null) return null;
  if (l <= 0 || l > 1000 || w <= 0 || w > 1000 || p < 0 || p > 100) return null;
  var rect = l * w;
  var area = round1(rect * p / 100);
  return {
    lengthCm: round1(l), widthCm: round1(w),
    coveragePct: round1(p), rectangleCm2: round1(rect),
    areaCm2: area, areaM2: round3(area / 10000),
    label: 'Corrosion zone ' + round1(l) + ' cm x ' +
      round1(w) + ' cm at your entered ' + round1(p) +
      '% coverage ≈ ' + area + ' cm² (' + round3(area / 10000) +
      ' m²) (teaching estimate on your inputs; hidden ' +
      'corrosion under paint/seams enlarges it, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* doorDropVerdict(measuredDropMm, toleranceMm) -> USER-MEASURED
   door drop judged against a USER-ENTERED tolerance from the
   manual. No drop limit is supplied here.
   Null junk/negative/absurd. */
function doorDropVerdict(measuredDropMm, toleranceMm) {
  var d = parseNum(measuredDropMm), tol = parseNum(toleranceMm);
  if (d == null || tol == null) return null;
  if (d < 0 || d > 200 || tol < 0 || tol > 100) return null;
  var within = d <= tol;
  var excess = within ? 0 : round2(d - tol);
  return {
    measuredDropMm: round2(d), toleranceMm: round2(tol),
    within: within, excessMm: excess,
    verdict: within ? 'within your entered tolerance'
      : 'over your entered tolerance',
    label: 'Door drop measured ' + round2(d) + ' mm vs your ' +
      'entered tolerance ' + round2(tol) + ' mm: ' +
      (within ? 'within your entered tolerance'
        : excess + ' mm over your entered tolerance') +
      ' (tolerance only from the manual; check hinge wear/' +
      'mountings before adjusting, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* leakRateMlPerMin(volumeMl, minutes) -> water collected in a
   USER-TIMED hose/rain test as ml per minute and litres per
   hour. Arithmetic only; any acceptable rate is not judged —
   a body leak should be found and fixed. Null junk/absurd. */
function leakRateMlPerMin(volumeMl, minutes) {
  var v = parseNum(volumeMl), m = parseNum(minutes);
  if (v == null || m == null) return null;
  if (v < 0 || v > 1000000 || m <= 0 || m > 100000) return null;
  var perMin = round2(v / m);
  return {
    volumeMl: round1(v), minutes: round2(m),
    mlPerMin: perMin, litresPerHour: round3(perMin * 60 / 1000),
    label: 'Leak collected ' + round1(v) + ' ml in ' +
      round2(m) + ' min = ' + perMin + ' ml/min (' +
      round3(perMin * 60 / 1000) + ' L/h) (your test figures; ' +
      'find and fix the entry path, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* mmToInch(mm) / inchToMm(inch): exact unit conversions
   (1 inch = 25.4 mm) on USER-ENTERED lengths, e.g. feeler
   gauge or gap readings. Null junk/negative/absurd. */
function mmToInch(mm) {
  var v = parseNum(mm);
  if (v == null || v < 0 || v > 100000) return null;
  return round3(v / 25.4);
}

function inchToMm(inch) {
  var v = parseNum(inch);
  if (v == null || v < 0 || v > 10000) return null;
  return round3(v * 25.4);
}

/* ---------------- state (local only) ---------------- */

var CHECK_BY_ID = {};
CHECKS.forEach(function (c) { CHECK_BY_ID[c.id] = c; });

function emptyState() {
  return {
    version: 1,
    gapMeasuredMm: null, gapTargetMm: null, gapToleranceMm: null,
    gapLeftMm: null, gapRightMm: null,
    sealFreeMm: null, sealClosedGapMm: null,
    roofLoadKg: null, roofCarrierKg: null, roofLimitKg: null,
    corrLengthCm: null, corrWidthCm: null, corrCoveragePct: null,
    doorDropMm: null, doorDropToleranceMm: null,
    leakVolumeMl: null, leakMinutes: null,
    lengthMm: null, lengthInch: null,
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
  out.gapMeasuredMm = cleanRange(raw.gapMeasuredMm, 0, 200);
  out.gapTargetMm = cleanRange(raw.gapTargetMm, 0, 200);
  out.gapToleranceMm = cleanRange(raw.gapToleranceMm, 0, 100);
  out.gapLeftMm = cleanRange(raw.gapLeftMm, 0, 200);
  out.gapRightMm = cleanRange(raw.gapRightMm, 0, 200);
  out.sealFreeMm = cleanRange(raw.sealFreeMm, 0, 200);
  out.sealClosedGapMm = cleanRange(raw.sealClosedGapMm, 0, 200);
  out.roofLoadKg = cleanRange(raw.roofLoadKg, 0, 1000);
  out.roofCarrierKg = cleanRange(raw.roofCarrierKg, 0, 1000);
  out.roofLimitKg = cleanRange(raw.roofLimitKg, 0, 1000);
  out.corrLengthCm = cleanRange(raw.corrLengthCm, 0, 1000);
  out.corrWidthCm = cleanRange(raw.corrWidthCm, 0, 1000);
  out.corrCoveragePct = cleanRange(raw.corrCoveragePct, 0, 100);
  out.doorDropMm = cleanRange(raw.doorDropMm, 0, 200);
  out.doorDropToleranceMm = cleanRange(raw.doorDropToleranceMm, 0, 100);
  out.leakVolumeMl = cleanRange(raw.leakVolumeMl, 0, 1000000);
  out.leakMinutes = cleanRange(raw.leakMinutes, 0, 100000);
  out.lengthMm = cleanRange(raw.lengthMm, 0, 100000);
  out.lengthInch = cleanRange(raw.lengthInch, 0, 10000);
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
  var gap = panelGapVerdict(s.gapMeasuredMm, s.gapTargetMm,
    s.gapToleranceMm);
  var gapDiff = gapDifferenceMm(s.gapLeftMm, s.gapRightMm);
  var seal = sealCompressionPct(s.sealFreeMm, s.sealClosedGapMm);
  var roof = roofLoadCheck(s.roofLoadKg, s.roofCarrierKg,
    s.roofLimitKg);
  var corr = corrosionAreaEstimate(s.corrLengthCm, s.corrWidthCm,
    s.corrCoveragePct);
  var drop = doorDropVerdict(s.doorDropMm, s.doorDropToleranceMm);
  var leak = leakRateMlPerMin(s.leakVolumeMl, s.leakMinutes);
  var inch = mmToInch(s.lengthMm);
  var mm = inchToMm(s.lengthInch);
  var lines = [];
  lines.push('MecanoData — Body, doors, glass & seals (GENERIC—VERIFY — NOT OEM)');
  lines.push('Gap/flushness targets, adjustment order, torques, ' +
    'seal/glass/paint/underbody materials, jacking/towing/roof ' +
    'limits and procedures only from the official manual for ' +
    'this exact car. SRS/airbag and seatbelt pretensioners: ' +
    'never probe — specialist only.');
  lines.push('');
  lines.push('Panel gap verdict: ' + (gap == null
    ? '— enter measured gap, YOUR target and YOUR tolerance ' +
      'from the manual'
    : gap.label));
  if (gapDiff != null) {
    lines.push('Side-to-side gap difference: ' + gapDiff.label);
  }
  lines.push('Seal compression: ' + (seal == null
    ? '— enter seal free thickness and closed gap (mm)'
    : seal.label));
  lines.push('Roof load: ' + (roof == null
    ? '— enter load kg, carrier kg and YOUR limit kg from ' +
      'manual/carrier instructions'
    : roof.label));
  lines.push('Corrosion area estimate: ' + (corr == null
    ? '— enter zone length cm, width cm and your coverage %'
    : corr.label));
  lines.push('Door drop verdict: ' + (drop == null
    ? '— enter measured drop and YOUR tolerance from the manual'
    : drop.label));
  if (leak != null) {
    lines.push('Leak rate: ' + leak.label);
  }
  if (inch != null) {
    lines.push('Length conversion: ' + s.lengthMm + ' mm = ' +
      inch + ' inch (GENERIC—VERIFY)');
  }
  if (mm != null) {
    lines.push('Length conversion: ' + s.lengthInch + ' inch = ' +
      mm + ' mm (GENERIC—VERIFY)');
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
  PANELS.forEach(function (it) { push('panel', it, it.en + ' ' + it.note); });
  SEALS.forEach(function (it) { push('seal', it, it.en + ' ' + it.note); });
  GLASS.forEach(function (it) { push('glass', it, it.en + ' ' + it.note); });
  CORROSION.forEach(function (it) { push('corrosion', it, it.en + ' ' + it.note); });
  SYSTEMS.forEach(function (it) { push('system', it, it.en + ' ' + it.note); });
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
    var raw = lsRaw(BODY_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(BODY_KEY, JSON.stringify(sanitizeState(state)));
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
  return '<div class="card" data-body25-item="' + esc(it.id) + '">' +
    '<p><strong>' + esc(it.en) + '</strong></p>' + darijaHtml(it.darija) +
    bodyHtml + '</div>';
}

function noteCards(list) {
  return list.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');
}

/* renderBody25(rootEl) — parent integrates tab body25 with
   root element id body25Root; defensive, local only. */
function renderBody25(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var faultHtml = FAULTS.map(function (it) {
    return cardHtml(it,
      '<p class="muted"><strong>Likely cause:</strong> ' + esc(it.cause) +
      '</p><p class="muted"><strong>Next check:</strong> ' + esc(it.next) +
      '</p>');
  }).join('');

  var checkHtml = CHECKS.map(function (it) {
    return '<div class="card" data-body25-item="' + esc(it.id) + '">' +
      '<label><input type="checkbox" data-body25-check="' + esc(it.id) +
      '"' + (state.checks[it.id] ? ' checked' : '') + '> <strong>' +
      esc(it.en) + '</strong></label>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (it) {
    return '<div class="card" data-body25-item="' + esc(it.id) + '">' +
      '<p>⚠️ ' + esc(it.en) + '</p>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  function numInput(field, label, value, ph) {
    return '<label>' + label +
      '<input type="number" inputmode="decimal" step="any" ' +
      'data-body25-field="' + field + '" value="' +
      esc(value == null ? '' : value) + '" placeholder="' + ph +
      '"></label>';
  }

  el.innerHTML =
    '<div class="card"><h3>🚪 Body, doors, glass &amp; seals</h3>' +
    '<p><span class="badge warnb">GENERIC—VERIFY — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Generic body/doors/glass/seals guide only — not ' +
    'OEM data. <strong>Gap/flushness targets, adjustment order, ' +
    'torques, seal/glass/paint/underbody materials, jacking/towing/' +
    'roof limits and procedures only from the official manual for ' +
    'the exact car. SRS/airbag and seatbelt pretensioners: never ' +
    'probe — specialist only.</strong> Saved on this device only.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-body25-search placeholder="e.g. water leak, striker, الصدأ">' +
    '</label>' +
    '<p class="muted" data-body25-msg role="status" ' +
    'aria-live="polite"></p></div>' +

    '<div class="card"><h3>🧮 Calculators</h3>' +
    '<p class="muted">Panel gap verdict — your measured gap against ' +
    'YOUR target and tolerance from the manual; this guide supplies ' +
    'no gap specification. Plus side-to-side gap difference.</p>' +
    '<div class="row">' +
    numInput('gapMeasuredMm', 'Measured gap (mm)', state.gapMeasuredMm,
      'measured mm') +
    numInput('gapTargetMm', 'Your target gap (mm, manual)',
      state.gapTargetMm, 'manual value') +
    numInput('gapToleranceMm', 'Your tolerance ± (mm, manual)',
      state.gapToleranceMm, 'manual value') +
    numInput('gapLeftMm', 'Left gap (mm)', state.gapLeftMm, 'measured mm') +
    numInput('gapRightMm', 'Right gap (mm)', state.gapRightMm,
      'measured mm') +
    '</div><p data-body25-gap-result></p>' +
    '<p class="muted">Seal compression — your free thickness and ' +
    'closed gap; target compression is manual data.</p>' +
    '<div class="row">' +
    numInput('sealFreeMm', 'Seal free thickness (mm)', state.sealFreeMm,
      'measured mm') +
    numInput('sealClosedGapMm', 'Closed gap (mm)', state.sealClosedGapMm,
      'measured mm') +
    '</div><p data-body25-seal-result></p>' +
    '<p class="muted">Roof load — your load plus carrier weight ' +
    'against YOUR limit (lowest of manual car limit and carrier ' +
    'limit).</p>' +
    '<div class="row">' +
    numInput('roofLoadKg', 'Load (kg)', state.roofLoadKg, 'your load kg') +
    numInput('roofCarrierKg', 'Carrier/bars (kg)', state.roofCarrierKg,
      'carrier kg') +
    numInput('roofLimitKg', 'Your limit (kg, manual/carrier)',
      state.roofLimitKg, 'manual value') +
    '</div><p data-body25-roof-result></p>' +
    '<p class="muted">Corrosion area estimate — your zone length, ' +
    'width and coverage percent; teaching estimate only.</p>' +
    '<div class="row">' +
    numInput('corrLengthCm', 'Zone length (cm)', state.corrLengthCm,
      'measured cm') +
    numInput('corrWidthCm', 'Zone width (cm)', state.corrWidthCm,
      'measured cm') +
    numInput('corrCoveragePct', 'Your coverage %', state.corrCoveragePct,
      'your estimate %') +
    '</div><p data-body25-corr-result></p>' +
    '<p class="muted">Door drop verdict — your measured drop against ' +
    'YOUR tolerance from the manual.</p>' +
    '<div class="row">' +
    numInput('doorDropMm', 'Measured door drop (mm)', state.doorDropMm,
      'measured mm') +
    numInput('doorDropToleranceMm', 'Your tolerance (mm, manual)',
      state.doorDropToleranceMm, 'manual value') +
    '</div><p data-body25-drop-result></p>' +
    '<p class="muted">Leak rate — water collected in your timed hose ' +
    'test; find and fix the entry path. And mm/inch conversion.</p>' +
    '<div class="row">' +
    numInput('leakVolumeMl', 'Water collected (ml)', state.leakVolumeMl,
      'measured ml') +
    numInput('leakMinutes', 'Test minutes', state.leakMinutes,
      'timed minutes') +
    numInput('lengthMm', 'Length (mm)', state.lengthMm, 'mm') +
    numInput('lengthInch', 'Length (inch)', state.lengthInch, 'inch') +
    '</div><p data-body25-leak-result></p></div>' +

    '<div class="card"><h3>🚪 Panels, doors &amp; latches</h3>' +
    noteCards(PANELS) + '</div>' +
    '<div class="card"><h3>💧 Seals, leaks &amp; wind noise</h3>' +
    noteCards(SEALS) + '</div>' +
    '<div class="card"><h3>🪟 Glass</h3>' +
    noteCards(GLASS) + '</div>' +
    '<div class="card"><h3>🟠 Corrosion &amp; paint</h3>' +
    noteCards(CORROSION) + '</div>' +
    '<div class="card"><h3>🔑 Body systems &amp; access</h3>' +
    noteCards(SYSTEMS) + '</div>' +
    '<div class="card"><h3>🩺 Fault checklist</h3>' + faultHtml + '</div>' +
    '<div class="card"><h3>✅ Checklist</h3>' +
    '<p class="muted">Tick what is done; ticks go into the copied ' +
    'summary.</p>' + checkHtml + '</div>' +
    '<div class="card"><h3>⚠️ Safety</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes<input type="text" maxlength="500" ' +
    'data-body25-field="notes" value="' + esc(state.notes) +
    '" placeholder="e.g. gap readings, leak zone, paint code as shown"></label>' +
    '<div class="btnrow">' +
    '<button type="button" data-body25-copy>Copy summary</button>' +
    '<button type="button" data-body25-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-body25-preview>' + esc(summaryText(state)) +
    '</pre></details></div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-body25-msg]'); if (m) m.textContent = t; }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function refreshResults() {
    var gap = panelGapVerdict(state.gapMeasuredMm, state.gapTargetMm,
      state.gapToleranceMm);
    var gapDiff = gapDifferenceMm(state.gapLeftMm, state.gapRightMm);
    var gEl = q('[data-body25-gap-result]');
    if (gEl) gEl.textContent = 'Panel gap: ' + (gap == null
      ? '— enter measured gap + your target/tolerance from manual'
      : gap.label) +
      (gapDiff == null ? '' : ' ' + gapDiff.label);
    var seal = sealCompressionPct(state.sealFreeMm,
      state.sealClosedGapMm);
    var sEl = q('[data-body25-seal-result]');
    if (sEl) sEl.textContent = 'Seal compression: ' + (seal == null
      ? '— enter free thickness + closed gap in mm (GENERIC—VERIFY).'
      : seal.label);
    var roof = roofLoadCheck(state.roofLoadKg, state.roofCarrierKg,
      state.roofLimitKg);
    var rEl = q('[data-body25-roof-result]');
    if (rEl) rEl.textContent = 'Roof load: ' + (roof == null
      ? '— enter load + carrier + your limit in kg (GENERIC—VERIFY).'
      : roof.label);
    var corr = corrosionAreaEstimate(state.corrLengthCm,
      state.corrWidthCm, state.corrCoveragePct);
    var cEl = q('[data-body25-corr-result]');
    if (cEl) cEl.textContent = 'Corrosion area: ' + (corr == null
      ? '— enter length + width in cm and your coverage % ' +
        '(GENERIC—VERIFY).'
      : corr.label);
    var drop = doorDropVerdict(state.doorDropMm,
      state.doorDropToleranceMm);
    var dEl = q('[data-body25-drop-result]');
    if (dEl) dEl.textContent = 'Door drop: ' + (drop == null
      ? '— enter measured drop + your tolerance from manual ' +
        '(GENERIC—VERIFY).'
      : drop.label);
    var leak = leakRateMlPerMin(state.leakVolumeMl, state.leakMinutes);
    var inch = mmToInch(state.lengthMm);
    var mm = inchToMm(state.lengthInch);
    var lEl = q('[data-body25-leak-result]');
    if (lEl) lEl.textContent = 'Leak rate: ' + (leak == null
      ? '— enter collected ml + timed minutes'
      : leak.label) +
      (inch == null ? '' : ' ' + state.lengthMm + ' mm = ' + inch +
        ' inch.') +
      (mm == null ? '' : ' ' + state.lengthInch + ' inch = ' + mm +
        ' mm.') +
      ' (GENERIC—VERIFY).';
    var pre = q('[data-body25-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  var RANGES = {
    gapMeasuredMm: [0, 200], gapTargetMm: [0, 200],
    gapToleranceMm: [0, 100], gapLeftMm: [0, 200],
    gapRightMm: [0, 200], sealFreeMm: [0, 200],
    sealClosedGapMm: [0, 200], roofLoadKg: [0, 1000],
    roofCarrierKg: [0, 1000], roofLimitKg: [0, 1000],
    corrLengthCm: [0, 1000], corrWidthCm: [0, 1000],
    corrCoveragePct: [0, 100], doorDropMm: [0, 200],
    doorDropToleranceMm: [0, 100], leakVolumeMl: [0, 1000000],
    leakMinutes: [0, 100000], lengthMm: [0, 100000],
    lengthInch: [0, 10000]
  };
  Array.prototype.forEach.call(el.querySelectorAll('[data-body25-field]'),
    function (input) {
      input.addEventListener('input', function () {
        var field = input.getAttribute('data-body25-field');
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

  Array.prototype.forEach.call(el.querySelectorAll('[data-body25-check]'),
    function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-body25-check');
        if (!CHECK_BY_ID[id]) return;
        if (box.checked) state.checks[id] = true;
        else delete state.checks[id];
        persist();
        refreshResults();
      });
    });

  var search = q('[data-body25-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(el.querySelectorAll('[data-body25-item]'),
      function (node) {
        var on = !!hits[node.getAttribute('data-body25-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80) ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-body25-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-body25-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderBody25(el);
  });
}

var api = {
  renderBody25: renderBody25,
  PANELS: PANELS,
  SEALS: SEALS,
  GLASS: GLASS,
  CORROSION: CORROSION,
  SYSTEMS: SYSTEMS,
  FAULTS: FAULTS,
  CHECKS: CHECKS,
  SAFETY: SAFETY,
  BODY_KEY: BODY_KEY,
  TAB_ID: TAB_ID,
  ROOT_ID: ROOT_ID,
  GENERIC: GENERIC,
  panelGapVerdict: panelGapVerdict,
  gapDifferenceMm: gapDifferenceMm,
  sealCompressionPct: sealCompressionPct,
  roofLoadCheck: roofLoadCheck,
  corrosionAreaEstimate: corrosionAreaEstimate,
  doorDropVerdict: doorDropVerdict,
  leakRateMlPerMin: leakRateMlPerMin,
  mmToInch: mmToInch,
  inchToMm: inchToMm,
  sanitizeState: sanitizeState,
  searchItems: searchItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoBody25 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
