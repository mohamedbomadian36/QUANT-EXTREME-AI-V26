'use strict';
/* MecanoData parts28 (v28) — LOCAL ONLY, no network, nothing sent.
   🧩 Parts identification, quality & ordering (generic)
   (GENERIC — NOT OEM). OE/OEM/aftermarket/remanufactured/used
   concepts, reading labels and OE numbers, cross-references,
   left/right and axle-pair rules, supersessions, core charge,
   counterfeit red flags, ordering and receiving checks.
   No OEM numbers, specifications, prices or brand rankings are
   given and none are invented: fitment, torque, fluid/filter
   specifications and procedures only from the official manual
   and parts catalogue for the exact car (verify by VIN and
   engine code). Calculators only do arithmetic on numbers the
   user enters. Ordering notes (part, user-entered OE number,
   car, status) live in localStorage key mecano_parts28_v1 on
   this device only.
   Parent integration: tab id parts28, root element id
   parts28Root, window.MecanoParts28.renderParts28(rootEl).
   Pure helpers first (tested in Node by test-parts28.mjs);
   DOM rendering is defensive (guarded localStorage, esc() on
   all user text). */
(function () {

var PARTS_KEY = 'mecano_parts28_v1';
var TAB_ID = 'parts28';
var ROOT_ID = 'parts28Root';
var GENERIC = 'GENERIC — NOT OEM';
var ORDER_STATUSES = ['ordered', 'received', 'checked', 'fitted'];
var MAX_ORDERS = 100;

function part(id, en, darija, note) {
  return { id: id, en: en, darija: darija, ar: darija, note: note };
}

/* ---------------- part types & quality ---------------- */

var TYPES = [
  part('type-oe', 'OE part: supplied through the vehicle maker channel',
    'قطعة OE الأصلية من عند المصنع',
    'GENERIC—VERIFY: an OE (original equipment) part conceptually ' +
    'is the part supplied through the vehicle maker parts channel ' +
    'under the maker OE number for that exact car. It is the ' +
    'reference the manual and catalogue describe, but even an OE ' +
    'box must be checked against the VIN, engine code and ' +
    'production date, because the same model can take different ' +
    'parts across split points.'),
  part('type-oem', 'OEM part: made by the original supplier',
    'قطعة OEM من المورد الأصلي',
    'GENERIC—VERIFY: an OEM (original equipment manufacturer) ' +
    'part conceptually comes from a supplier that also supplies ' +
    'the vehicle maker, sold under the supplier own number. The ' +
    'same supplier name does not by itself prove the same ' +
    'revision, material, calibration or included accessories as ' +
    'the OE version; verify the cross-reference and fitment for ' +
    'the exact car in the catalogue/manual data before ordering.'),
  part('type-aftermarket', 'Aftermarket part: independent maker',
    'قطعة بديلة من السوق',
    'GENERIC—VERIFY: an aftermarket part conceptually is made by ' +
    'an independent maker to fit a listed application, in grades ' +
    'from matching-quality claims to budget lines. This guide ' +
    'invents no brand rankings: judge by documented fitment for ' +
    'the exact VIN/engine, traceable maker and batch, warranty ' +
    'and returns terms, and comparison with the old part. ' +
    'Safety-critical parts need manual/catalogue-grade evidence.'),
  part('type-remanufactured', 'Remanufactured part: rebuilt and tested',
    'قطعة معاد تصنيعها ومختبرة',
    'GENERIC—VERIFY: a remanufactured part conceptually is an old ' +
    'unit (the core) stripped, cleaned, fitted with renewed wear ' +
    'parts, reassembled and tested to a stated specification, ' +
    'usually sold on exchange with a core charge. Ask what was ' +
    'renewed, what test was done and what warranty applies, and ' +
    'confirm the manual/catalogue accepts an exchange unit for ' +
    'that system before ordering.'),
  part('type-used-reconditioned', 'Used vs reconditioned: ask what was done',
    'مستعملة ولا مجددة: سول شنو تصلح',
    'GENERIC—VERIFY: a used part conceptually is removed from ' +
    'another car with its history and remaining life unknown, ' +
    'while reconditioned is a vague word that can mean anything ' +
    'from cleaned to partly repaired. Ask exactly what was ' +
    'inspected, replaced and tested, get it in writing, and ' +
    'weigh the manual risk: used safety, SRS, brake-hydraulic ' +
    'and HV parts are specialist/manual territory, not bargains.'),
  part('type-new-old-stock', 'New old stock: unused but aged on the shelf',
    'جديدة ولكن قديمة في المخزن',
    'GENERIC—VERIFY: new old stock conceptually is an unused ' +
    'genuine or branded part that has sat in storage, possibly ' +
    'for years. Rubber seals, belts, tyres, batteries, fluids ' +
    'and electronics age on the shelf, so check date markings, ' +
    'storage condition and the manual/catalogue shelf-life or ' +
    'revision status; an old revision may also have been ' +
    'superseded for a reason.'),
  part('type-unknown-origin', 'Unknown origin / unbranded part',
    'قطعة مجهولة المصدر',
    'GENERIC—VERIFY: a part with no traceable maker, batch, ' +
    'fitment documentation or invoice trail conceptually cannot ' +
    'be verified against the manual or catalogue, and warranty ' +
    'or recall handling becomes impossible. Treat unknown origin ' +
    'as a quality risk in itself, especially for brakes, ' +
    'steering, suspension, SRS and fuel parts, however cheap ' +
    'the offer looks.'),
  part('type-quality-evidence', 'Quality evidence: documents, not claims',
    'الجودة بالوثائق ماشي بالكلام',
    'GENERIC—VERIFY: quality evidence conceptually is paperwork ' +
    'you can check — maker identity, batch/date marking, ' +
    'fitment listing for the exact VIN/engine, test or ' +
    'certification documents the seller can show, written ' +
    'warranty and returns terms, and an invoice. A logo, a ' +
    'hologram sticker or a verbal promise is not evidence; the ' +
    'manual and catalogue define what the part must be.')
];

/* ---------------- identification & fitment ---------------- */

var IDENT = [
  part('ident-oe-number', 'Reading the OE number on label and part',
    'قراءة رقم OE في الملصق والقطعة',
    'GENERIC—VERIFY: copy the OE number character for character, ' +
    'including letters, suffixes and revision marks, from the ' +
    'label and from the marking on the old part itself — one ' +
    'changed character can be a different variant. Photograph ' +
    'both before ordering, and verify the number against the ' +
    'catalogue for the exact VIN and engine code; this guide ' +
    'invents no OE numbers.'),
  part('ident-cross-reference', 'Cross-references: a claim to verify',
    'الأرقام المتقاطعة: خاصها التحقق',
    'GENERIC—VERIFY: a cross-reference conceptually claims that ' +
    'a supplier number replaces a listed OE number, but one OE ' +
    'number can map to several variants (side, options, split ' +
    'date) and catalogue errors happen. Verify the cross-' +
    'reference both ways — OE to supplier and supplier fitment ' +
    'list back to your VIN/engine/options — in catalogue/manual ' +
    'data before paying.'),
  part('ident-vin-engine-date', 'Verify by VIN, engine code, production date',
    'التحقق برقم الهيكل وكود المحرك وتاريخ الإنتاج',
    'GENERIC—VERIFY: model and year alone conceptually do not ' +
    'identify a part: production split points, engine code, ' +
    'gearbox type and market equipment change parts mid-model. ' +
    'Order from the VIN, engine code and production date as ' +
    'shown on the car documents/labels and decoded in the ' +
    'catalogue/manual, and keep those details with the order ' +
    'note so a wrong part can be traced.'),
  part('ident-options-pr-codes', 'Options / PR codes concept',
    'كودات التجهيزات والخيارات',
    'GENERIC—VERIFY: many cars carry equipment/option codes ' +
    '(PR codes on some makes) on a vehicle data label and in ' +
    'the service book, conceptually listing fitted options such ' +
    'as brake size, suspension type or electrical equipment. ' +
    'The same model with different codes can take different ' +
    'parts, so quote the codes to the seller and check them in ' +
    'the catalogue/manual instead of guessing from trim level.'),
  part('ident-supersession', 'Supersessions: old number replaced by new',
    'استبدال الرقم القديم برقم جديد',
    'GENERIC—VERIFY: a supersession conceptually means the maker ' +
    'replaced an OE number with a newer number, sometimes with ' +
    'conditions — extra seals, brackets, software, or a pair ' +
    'that must be changed together. Follow the whole supersession ' +
    'chain in the catalogue/manual and ask what else is required; ' +
    'ordering the old number from old stock can reintroduce the ' +
    'fault the new number fixed.'),
  part('ident-left-right-front-rear', 'Left/right and front/rear naming',
    'اليسار واليمين والأمام والخلف',
    'GENERIC—VERIFY: left and right on a car conceptually are ' +
    'normally named from the seated driver facing forward ' +
    '(vehicle left, vehicle right), and front/rear by the axle ' +
    'or end of the car — but catalogues do not all define it the ' +
    'same way. Confirm the catalogue definition and the side ' +
    'marking on the old part before ordering handed parts such ' +
    'as lamps, mirrors, calipers and suspension arms.'),
  part('ident-handedness-lhd-rhd', 'Handedness: driver side LHD vs RHD confusion',
    'جهة السائق: قيادة يسار ولا يمين',
    'GENERIC—VERIFY: driver side changes with left-hand-drive ' +
    'versus right-hand-drive cars, so ordering by driver or ' +
    'passenger side conceptually breaks when the catalogue, the ' +
    'seller or the car market uses the other convention. Order ' +
    'by vehicle left/right plus LHD/RHD as the catalogue/manual ' +
    'states, and compare the old part shape and connectors on ' +
    'arrival.'),
  part('ident-axle-pair', 'Axle-pair rules: matched parts on one axle',
    'قاعدة الزوج في نفس المحور',
    'GENERIC—VERIFY: brakes, dampers, springs, tyres and some ' +
    'steering/suspension parts conceptually are renewed as a ' +
    'matched axle pair so both sides behave the same; one new ' +
    'and one worn side can pull, fade or handle unevenly. The ' +
    'manual decides which parts must be paired on the exact ' +
    'car — check before ordering a single side to save money.'),
  part('ident-dimensions-connectors', 'Dimensions and connector identity',
    'الأبعاد وشكل الفيشة',
    'GENERIC—VERIFY: measure the old part where it matters — ' +
    'mounting holes, overall size, shaft/thread, hose or pipe ' +
    'ends — and record connector shape, keying, seal and number ' +
    'of terminals, because look-alike parts differ in exactly ' +
    'these details. Compare with catalogue/manual data and the ' +
    'new part on arrival; never force a connector or re-drill a ' +
    'mounting to make a wrong part fit.'),
  part('ident-photos-old-part', 'Photos and markings of the old part',
    'صور وعلامات القطعة القديمة',
    'GENERIC—VERIFY: photograph the old part in place, its ' +
    'label and cast/stamped markings, connector faces and any ' +
    'side marks before removal, conceptually giving the seller ' +
    'and yourself a check that survives memory. Keep the old ' +
    'part until the new one is fitted and proven, both for ' +
    'comparison and for core return or warranty evidence; the ' +
    'manual shows correct orientation.')
];

/* ---------------- ordering ---------------- */

var ORDERING = [
  part('order-checklist-overview', 'Ordering checklist overview',
    'قائمة التحقق قبل الطلب',
    'GENERIC—VERIFY: before ordering conceptually have ready the ' +
    'VIN, engine code, production date, option/PR codes, side ' +
    'and axle, quantity or pair/set, the exact OE number copied ' +
    'from the old part, and the manual/catalogue fitment ' +
    'confirmation. Use the tick checklist and per-part order ' +
    'notes below so every order can be traced from ordered to ' +
    'fitted.'),
  part('order-quantity-pack', 'Quantity, pair, set and pack contents',
    'الكمية والزوج والمجموعة',
    'GENERIC—VERIFY: check whether the price conceptually is ' +
    'each, per pair, per axle set or per pack, and what is in ' +
    'the box — seals, clips, bolts, grease, instructions or ' +
    'nothing. A cheap single brake pad set or one damper can ' +
    'be the wrong quantity entirely; the manual/parts list ' +
    'defines the required quantity and single-use extras.'),
  part('order-core-charge', 'Core charge / exchange concept',
    'مبلغ الضمان على القطعة القديمة',
    'GENERIC—VERIFY: a core charge conceptually is a refundable ' +
    'deposit added to an exchange part price, refunded when the ' +
    'old unit is returned complete, undamaged beyond the agreed ' +
    'condition and within the seller time limit. Get the core ' +
    'amount, return conditions and deadline in writing, keep ' +
    'the old unit complete, confirm the exchange listing in ' +
    'the catalogue/manual, and use the offer calculator with ' +
    'your entered core and refund numbers.'),
  part('order-counterfeit-flags', 'Counterfeit red flags',
    'علامات القطعة المزورة',
    'GENERIC—VERIFY: red flags conceptually include a price far ' +
    'below every traceable seller, misspelled labels, missing ' +
    'or copied batch markings, no invoice, no fitment ' +
    'documentation, pressure to pay outside normal channels and ' +
    'packaging that imitates a maker without traceability. ' +
    'Counterfeit brake, steering, SRS and fuel parts can fail ' +
    'without warning; verify seller and part against manual/' +
    'catalogue channels.'),
  part('order-seller-questions', 'Questions to settle before paying',
    'أسئلة قبل ما تخلص',
    'GENERIC—VERIFY: settle in writing conceptually: fitment ' +
    'confirmed for this VIN/engine/options, side and quantity, ' +
    'what is included, core terms, delivery time, total price ' +
    'with shipping and tax treatment, returns if wrong, and ' +
    'warranty length and conditions. Written answers protect ' +
    'you if the wrong part arrives; verbal promises do not. ' +
    'Manual/catalogue data is the reference for every answer.'),
  part('order-delivery', 'Delivery: address, timing and damage',
    'التوصيل والضرر في النقل',
    'GENERIC—VERIFY: confirm delivery address, timing against ' +
    'the job booking and who signs, conceptually so the car is ' +
    'not stripped waiting for a part that is still in transit. ' +
    'Photograph damaged packaging before opening, note damage ' +
    'with the carrier/seller promptly, and do not book ramp ' +
    'time until the part is received and checked against the ' +
    'manual/catalogue identification.'),
  part('order-returns-warranty', 'Returns and warranty concepts',
    'الإرجاع والضمان',
    'GENERIC—VERIFY: returns conceptually depend on seller terms ' +
    'and part type — unopened wrong parts are usually easier ' +
    'than fitted, painted, filled or electrical parts, which ' +
    'may be excluded. Warranty normally covers the part itself ' +
    'under stated conditions, not automatically labour or ' +
    'consequential damage. Read the terms before ordering, ' +
    'keep invoice, packaging and old part, and keep the ' +
    'catalogue/manual identification with the paperwork.'),
  part('order-warranty-claim', 'Warranty claim: evidence chain',
    'طلب الضمان: الأدلة',
    'GENERIC—VERIFY: a warranty claim conceptually needs the ' +
    'invoice, part/batch identification, fitting date and ' +
    'mileage, diagnosis showing the part failed rather than ' +
    'being killed by another fault, and often the failed part ' +
    'returned for inspection. Record these in the order note ' +
    'and keep the old part; manual test results are stronger ' +
    'evidence than a guess.'),
  part('order-single-use', 'Single-use fasteners and seals: order with the part',
    'براغي وجوانات الاستعمال الواحد',
    'GENERIC—VERIFY: many bolts, nuts, clips, gaskets, seals ' +
    'and washers conceptually are single-use — stretch bolts, ' +
    'crush washers and disturbed seals may not clamp or seal ' +
    'again. Order the manual-listed replacements with the main ' +
    'part, and take every torque and angle only from the manual ' +
    'for the exact fastener; this guide invents no torque.'),
  part('order-fluids-filters', 'Fluids and filters: specification from manual only',
    'السوائل والفلاتر: المواصفة من الدليل فقط',
    'GENERIC—VERIFY: oil, coolant, brake fluid, gearbox fluid ' +
    'and filter choice conceptually follow the exact ' +
    'specification/approval in the manual for that engine and ' +
    'system, not colour, habit or a generic grade. This guide ' +
    'invents no fluid specification: copy the manual spec, ' +
    'match it on the container label, and check filter ' +
    'dimensions and seals against the old filter.')
];

/* ---------------- receiving & fitting checks ---------------- */

var RECEIVING = [
  part('receive-label-vs-order', 'Delivered label vs what was ordered',
    'ملصق القطعة مقابل الطلب',
    'GENERIC—VERIFY: on arrival conceptually compare the ' +
    'delivered label, maker number and OE cross-reference with ' +
    'the order confirmation and the OE number copied from the ' +
    'old part, character for character. A picking error caught ' +
    'now is a return; caught after stripping the car it is lost ' +
    'ramp time. Catalogue/manual identification decides.'),
  part('receive-compare-old-new', 'Compare old vs new side by side',
    'قارن القديمة مع الجديدة',
    'GENERIC—VERIFY: lay old and new side by side conceptually ' +
    'and compare shape, mounting points, orientation marks, ' +
    'ports, brackets and included accessories before anything ' +
    'is fitted or the old part is scrapped. Small differences ' +
    'can be a genuine supersession or the wrong variant — ' +
    'resolve them from catalogue/manual data, not by hoping.'),
  part('receive-connectors', 'Connectors, keying and seals',
    'الفيشات والمفاتيح والجوانات',
    'GENERIC—VERIFY: check connector housing shape, keying ' +
    'ribs, latch, seal presence and terminal count/layout ' +
    'against the old part and harness conceptually, without ' +
    'plugging in under power. A connector that needs force is ' +
    'the wrong connector; forcing it spreads terminals and ' +
    'creates the next intermittent fault. Manual wiring data ' +
    'governs any repinning question.'),
  part('receive-dimensions', 'Measure critical dimensions',
    'قياس الأبعاد المهمة',
    'GENERIC—VERIFY: measure the dimensions that decide fit — ' +
    'hole spacing, diameter, length, thread, hose end — on old ' +
    'and new with the same tool conceptually, and compare with ' +
    'manual/catalogue data where given. Record the numbers in ' +
    'the note if a return argument is possible; eyes alone miss ' +
    'small variant differences.'),
  part('receive-damage-contamination', 'Damage, caps, plugs and cleanliness',
    'الضرر والأغطية والنظافة',
    'GENERIC—VERIFY: inspect for transit damage, bent brackets, ' +
    'cracked housings, missing protective caps/plugs and dirt ' +
    'in ports conceptually, especially on hydraulic, fuel, A/C ' +
    'and engine-internal parts. Keep caps on until fitting, ' +
    'work clean per the manual, and reject or query a part that ' +
    'arrives open and contaminated.'),
  part('receive-completeness', 'Kit completeness against the parts list',
    'اكتمال المجموعة مقابل قائمة القطع',
    'GENERIC—VERIFY: check the box contents against the ' +
    'catalogue/manual parts list conceptually — seals, clips, ' +
    'single-use bolts, washers, grease sachets, instructions ' +
    'and any supersession extras. Discovering a missing seal ' +
    'with the system open turns a planned job into a second ' +
    'order and a car stuck on the ramp.'),
  part('receive-test-fit', 'Dry test-fit before fluids, paint or power',
    'تجربة التركيب قبل السوائل والكهرباء',
    'GENERIC—VERIFY: offer the part up dry conceptually — ' +
    'mountings aligned, connector reachable, hoses/pipes ' +
    'routing naturally — before filling fluids, painting, ' +
    'coding or applying power, because those steps can void ' +
    'returns. If it does not sit naturally, stop and re-verify ' +
    'identification in the catalogue/manual instead of forcing.'),
  part('receive-keep-old-packaging', 'Keep old part and packaging until proven',
    'خلي القطعة القديمة والتغليف حتى تثبت',
    'GENERIC—VERIFY: keep the old part, box, labels and invoice ' +
    'conceptually until the new part is fitted, tested and the ' +
    'core or warranty position is closed. The old unit may be ' +
    'the core refund, the warranty evidence or the only proof ' +
    'of what was originally fitted; manual disposal rules ' +
    'apply to fluids and hazardous parts.'),
  part('receive-wrong-part-stop', 'Wrong part: stop, do not modify to fit',
    'قطعة غلاطة: وقف وما تعدلش باش تركب',
    'GENERIC—VERIFY: if identification, dimensions or ' +
    'connectors do not match conceptually, stop: do not grind, ' +
    're-drill, bend, rewire or seal a wrong part into place, ' +
    'especially on brakes, steering, suspension, SRS or fuel ' +
    'systems. Photograph the mismatch, contact the seller with ' +
    'the VIN/OE and catalogue/manual evidence and arrange ' +
    'return/exchange per terms.'),
  part('receive-record-status', 'Record status: received, checked, fitted',
    'سجل الحالة: وصلت، تفحصت، تركبت',
    'GENERIC—VERIFY: update the per-part order note below ' +
    'conceptually as the part moves ordered, received, checked ' +
    'and fitted, with the user-entered OE number and car, so ' +
    'anyone can see what is still awaited, what is safe to fit ' +
    'and what is already on the car. Notes stay on this device; ' +
    'the manual/catalogue remains the fitment authority.')
];

/* ---------------- fault / mistake checklist (12) ---------------- */

function fault(id, en, darija, cause, next) {
  return { id: id, en: en, darija: darija, ar: darija,
    cause: cause, next: next };
}

var FAULTS = [
  fault('fault-wrong-side', 'Wrong side delivered (left vs right)',
    'وصلت الجهة الغلاطة',
    'Likely side naming taken from driver/passenger or a ' +
    'catalogue with the opposite left/right definition ' +
    '(generic).',
    'Compare with the old part and catalogue side definition, ' +
    'photograph markings, arrange exchange before fitting; ' +
    're-order by vehicle left/right plus LHD/RHD.'),
  fault('fault-driver-side-confusion', 'Driver-side order on LHD/RHD mismatch',
    'خلط جهة السائق بين القيادة اليسرى واليمنى',
    'Likely driver side assumed the same across markets; LHD ' +
    'and RHD cars swap it (generic).',
    'State vehicle left/right and LHD/RHD from the car ' +
    'documents, confirm against catalogue/manual, and check ' +
    'connector/shape against the old part.'),
  fault('fault-single-axle-part', 'Only one side of an axle pair renewed',
    'تبدلت غير جهة وحدة من المحور',
    'Likely cost saving on a part the manual pairs per axle: ' +
    'brakes, dampers, springs or tyres (generic).',
    'Check the manual axle-pair rule for the exact car; renew ' +
    'the matched pair/set and re-check alignment/brake balance ' +
    'as the manual requires.'),
  fault('fault-crossref-blind', 'Cross-reference trusted without VIN check',
    'الثقة في الرقم المتقاطع بلا تحقق',
    'Likely catalogue cross-reference mapped to a variant for ' +
    'different options, side or split date (generic).',
    'Verify OE number, VIN, engine code, production date and ' +
    'option codes in catalogue/manual data; return the wrong ' +
    'variant unopened if possible.'),
  fault('fault-supersession-missed', 'Supersession extras missed',
    'نسيان إضافات استبدال الرقم',
    'Likely new OE number needs extra seals, bracket, pair ' +
    'change or software that was not ordered (generic).',
    'Follow the full supersession chain in the catalogue/' +
    'manual, order the listed extras, and do not fit the new ' +
    'part half-equipped.'),
  fault('fault-core-thrown', 'Old core thrown away before refund',
    'ترمات القطعة القديمة قبل استرجاع الضمان',
    'Likely core charge conditions not read; old unit scrapped, ' +
    'stripped or returned late/incomplete (generic).',
    'Contact the seller with invoice and photos, accept the ' +
    'core loss if terms say so, and keep every future core ' +
    'complete until refunded.'),
  fault('fault-counterfeit-part', 'Counterfeit or unknown-origin part fitted',
    'تركبت قطعة مزورة ولا مجهولة',
    'Likely too-cheap untraceable offer, copied labels, no ' +
    'invoice or batch marking (generic).',
    'Remove from safety-critical service, source a traceable ' +
    'part verified by VIN/catalogue, keep evidence and report ' +
    'the seller through normal channels.'),
  fault('fault-connector-forced', 'Connector forced onto wrong part',
    'الفيشة تركبت بالقوة',
    'Likely look-alike part with different keying/terminal ' +
    'layout forced to mate (generic).',
    'Inspect terminals for spread/damage, verify part identity ' +
    'and manual wiring data, replace damaged terminals/' +
    'connector parts per manual, fit the correct part.'),
  fault('fault-single-use-reused', 'Single-use bolt/seal reused',
    'برغي ولا جوان الاستعمال الواحد تعاود',
    'Likely stretch bolt, crush washer or disturbed seal ' +
    'reused to save an order (generic).',
    'Replace with the manual-listed new fastener/seal, torque ' +
    'and angle only from the manual, and re-check for leaks/' +
    'clamp loss after the manual test.'),
  fault('fault-fluid-spec-guessed', 'Fluid/filter specification guessed',
    'مواصفة السائل ولا الفلتر تخمنت',
    'Likely grade chosen by colour/habit instead of the manual ' +
    'specification/approval for that engine/system (generic).',
    'Drain/replace with the exact manual-spec fluid and ' +
    'correct filter if already filled; if not fitted yet, ' +
    'exchange before opening.'),
  fault('fault-fitted-before-check', 'Fitted before comparing old vs new',
    'تركبت قبل المقارنة مع القديمة',
    'Likely receiving check skipped; wrong variant discovered ' +
    'after fluids/power/paint voided the return (generic).',
    'Stop, document the mismatch, ask the seller about ' +
    'exchange anyway, and dry-compare every future delivery ' +
    'before fitting.'),
  fault('fault-split-date-missed', 'Production split point missed',
    'فات تاريخ تغيير الإنتاج',
    'Likely ordered by model/year while the part changed at a ' +
    'production date or engine-code split (generic).',
    'Re-identify from VIN, engine code and production date in ' +
    'catalogue/manual data, exchange the part, and record the ' +
    'split detail in the order note.')
];

/* ---------------- checklist (persisted, 12) ---------------- */

function check(id, en, darija) {
  return { id: id, en: en, darija: darija, ar: darija };
}

var CHECKS = [
  check('check-vin-recorded', 'VIN recorded from car documents/label',
    'رقم الهيكل مسجل من وثائق السيارة'),
  check('check-engine-code', 'Engine code (and gearbox where relevant) recorded',
    'كود المحرك مسجل'),
  check('check-production-date', 'Production date / split point checked',
    'تاريخ الإنتاج متفحص'),
  check('check-option-codes', 'Option / PR codes checked for this equipment',
    'كودات التجهيزات متفحصة'),
  check('check-side-axle', 'Side (vehicle left/right, LHD/RHD) and axle confirmed',
    'الجهة والمحور مؤكدين'),
  check('check-oe-copied', 'OE number copied exactly from old part/label',
    'رقم OE منسوخ بالضبط من القطعة القديمة'),
  check('check-crossref-verified', 'Cross-reference verified both ways in catalogue',
    'الرقم المتقاطع متحقق منه في الكتالوج'),
  check('check-quantity-pair', 'Quantity / pair / set and box contents confirmed',
    'الكمية والزوج ومحتوى العلبة مؤكدين'),
  check('check-core-terms', 'Core charge amount, conditions and deadline in writing',
    'شروط ضمان القطعة القديمة مكتوبة'),
  check('check-returns-warranty', 'Returns and warranty terms read before paying',
    'شروط الإرجاع والضمان مقروءة'),
  check('check-receiving-compare', 'Receiving check done: label, old vs new, connectors, dimensions',
    'فحص الاستلام تم: الملصق والمقارنة والفيشات والأبعاد'),
  check('check-old-kept', 'Old part, packaging and invoice kept until fitted/proven',
    'القطعة القديمة والتغليف والفاتورة محفوظين')
];

/* ---------------- safety ---------------- */

var SAFETY = [
  { id: 'safety-generic', darija: 'المواصفات غير من الدليل والكتالوج الرسمي',
    ar: 'المواصفات غير من الدليل والكتالوج الرسمي',
    en: 'Fitment, OE numbers, torque, fluid/filter ' +
      'specifications and procedures only from the official ' +
      'manual and parts catalogue for the exact car, verified ' +
      'by VIN and engine code — this guide is GENERIC—VERIFY, ' +
      'not OEM, and invents no number, specification or price.' },
  { id: 'safety-counterfeit-critical', darija: 'القطع المزورة في الفرامل والتوجيه خطيرة',
    ar: 'القطع المزورة في الفرامل والتوجيه خطيرة',
    en: 'Counterfeit or unknown-origin brake, steering, ' +
      'suspension, SRS and fuel parts can fail without ' +
      'warning: use traceable parts with documented fitment ' +
      'and an invoice, however cheap the alternative looks.' },
  { id: 'safety-single-use-torque', darija: 'الشد غير من الدليل والبراغي الجديدة',
    ar: 'الشد غير من الدليل والبراغي الجديدة',
    en: 'Single-use bolts, nuts and seals must be renewed as ' +
      'the manual lists, and torque/angle taken only from the ' +
      'manual for the exact fastener — never guessed, never ' +
      'copied from a similar car.' },
  { id: 'safety-fluids-spec', darija: 'مواصفة السوائل غير من الدليل',
    ar: 'مواصفة السوائل غير من الدليل',
    en: 'Fluids and filters only to the exact specification/' +
      'approval in the manual for that engine/system; colour ' +
      'or habit is not a specification, and mixing wrong ' +
      'fluids can damage the system.' },
  { id: 'safety-srs-hv-parts', darija: 'قطع الوسائد والكهرباء العالية: متخصص فقط',
    ar: 'قطع الوسائد والكهرباء العالية: متخصص فقط',
    en: 'SRS airbag and HV orange-cable system parts: ' +
      'specialist only, correct part identity and manual ' +
      'procedure including any coding; never fit used or ' +
      'unknown-origin SRS/HV parts.' },
  { id: 'safety-no-modify-fit', darija: 'ما تعدلش قطعة غلاطة باش تركب',
    ar: 'ما تعدلش قطعة غلاطة باش تركب',
    en: 'Never grind, re-drill, bend, rewire or force a wrong ' +
      'part to fit, especially brakes, steering, suspension ' +
      'or fuel parts: stop, document the mismatch and ' +
      'exchange it.' },
  { id: 'safety-axle-pair', darija: 'الفرامل والممتصات في أزواج متطابقة',
    ar: 'الفرامل والممتصات في أزواج متطابقة',
    en: 'Renew axle-paired parts (brakes, dampers, springs, ' +
      'tyres where the manual requires) as matched pairs on ' +
      'one axle; one new and one worn side can pull or fade ' +
      'unevenly.' },
  { id: 'safety-disposal-core', darija: 'التخلص من السوائل والقطع القديمة بأمان',
    ar: 'التخلص من السوائل والقطع القديمة بأمان',
    en: 'Keep the old part until core refund/warranty is ' +
      'closed, then dispose of fluids, filters, batteries ' +
      'and hazardous parts through proper channels, never ' +
      'in household waste or drains.' }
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

function round2(n) { return Math.round(n * 100) / 100; }
function round4(n) { return Math.round(n * 10000) / 10000; }

/* Money the user entered; null junk/negative/absurd. Optional
   fields (shipping/core/refund) default to 0 when absent. */
function moneyField(v, required) {
  if (v == null || v === '') return required ? null : 0;
  var n = parseNum(v);
  if (n == null || n < 0 || n > 10000000) return null;
  return round2(n);
}

function offerTotal(offer) {
  if (!offer || typeof offer !== 'object') return null;
  var price = moneyField(offer.price, true);
  var shipping = moneyField(offer.shipping, false);
  var core = moneyField(offer.core, false);
  var refund = moneyField(offer.coreRefund, false);
  if (price == null || shipping == null || core == null ||
      refund == null) return null;
  if (refund > core) return null;
  return {
    price: price, shipping: shipping, core: core,
    coreRefund: refund,
    total: round2(price + shipping + core - refund)
  };
}

/* compareOffers(a, b) — each {price, shipping, core,
   coreRefund} in the user own money units. Total per offer =
   price + shipping + core − core refund. Prices are user-
   entered only; none are invented. Null junk/absurd, or a
   core refund larger than the core charge. */
function compareOffers(a, b) {
  var oa = offerTotal(a), ob = offerTotal(b);
  if (oa == null || ob == null) return null;
  var diff = round2(Math.abs(oa.total - ob.total));
  var cheaper = oa.total === ob.total ? 'equal'
    : (oa.total < ob.total ? 'A' : 'B');
  var verdict = cheaper === 'equal'
    ? 'both offers total the same'
    : 'offer ' + cheaper + ' is cheaper by ' + diff;
  return {
    a: oa, b: ob, aTotal: oa.total, bTotal: ob.total,
    cheaper: cheaper, difference: diff, verdict: verdict,
    label: 'Offer comparison: your entered A total = ' +
      oa.price + ' + shipping ' + oa.shipping + ' + core ' +
      oa.core + ' − core refund ' + oa.coreRefund + ' = ' +
      oa.total + '; B total = ' + ob.price + ' + shipping ' +
      ob.shipping + ' + core ' + ob.core + ' − core refund ' +
      ob.coreRefund + ' = ' + ob.total + '; ' + verdict +
      ' (your entered numbers only, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* vatConvert(amount, vatPercent, direction) — direction 'add'
   (excl → incl) or 'remove' (incl → excl); aliases
   'excl-to-incl' / 'incl-to-excl'. VAT percent is user-entered;
   no country rate is assumed. Null junk/absurd. */
function vatConvert(amount, vatPercent, direction) {
  var amt = moneyField(amount, true);
  var pct = parseNum(vatPercent);
  if (amt == null || pct == null || pct < 0 || pct > 100) return null;
  var d = cleanText(direction, 20).toLowerCase()
    .replace(/[\s_]+/g, '-');
  var excl, incl;
  if (d === 'add' || d === 'excl-to-incl' || d === 'excl') {
    excl = amt;
    incl = round2(amt * (1 + pct / 100));
    d = 'add';
  } else if (d === 'remove' || d === 'incl-to-excl' || d === 'incl') {
    incl = amt;
    excl = round2(amt / (1 + pct / 100));
    d = 'remove';
  } else return null;
  var vat = round2(incl - excl);
  return {
    inputAmount: amt, vatPercent: round2(pct), direction: d,
    exclVat: excl, vatAmount: vat, inclVat: incl,
    label: 'VAT conversion: your entered ' + amt + ' at your ' +
      'entered ' + round2(pct) + '% VAT = ' + excl +
      ' excl. VAT + ' + vat + ' VAT = ' + incl +
      ' incl. VAT (your entered percent only, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* markupMargin(cost, sell) — profit, markup % on cost and
   margin % on selling price, from user-entered numbers.
   Null junk, zero/negative cost or sell. */
function markupMargin(cost, sell) {
  var c = parseNum(cost), s = parseNum(sell);
  if (c == null || s == null) return null;
  if (c <= 0 || c > 10000000 || s <= 0 || s > 10000000) return null;
  var profit = round2(s - c);
  var markup = round2((s - c) / c * 100);
  var margin = round2((s - c) / s * 100);
  return {
    cost: round2(c), sell: round2(s), profit: profit,
    markupPercent: markup, marginPercent: margin,
    label: 'Markup/margin: your entered cost ' + round2(c) +
      ' → sell ' + round2(s) + ' = profit ' + profit +
      ', markup ' + markup + '% on cost, margin ' + margin +
      '% on selling price (your entered numbers only, ' +
      'GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* priceFromMargin(cost, marginPercent) — selling price that
   leaves the user-entered margin % of the selling price:
   sell = cost / (1 − margin/100). Margin must be 0 to <100. */
function priceFromMargin(cost, marginPercent) {
  var c = parseNum(cost), m = parseNum(marginPercent);
  if (c == null || m == null) return null;
  if (c <= 0 || c > 10000000 || m < 0 || m >= 100) return null;
  var sell = round2(c / (1 - m / 100));
  var profit = round2(sell - c);
  var markup = round2((sell - c) / c * 100);
  return {
    cost: round2(c), marginPercent: round2(m), sell: sell,
    profit: profit, markupPercent: markup,
    label: 'Price from margin: your entered cost ' + round2(c) +
      ' at your entered ' + round2(m) + '% margin = sell ' +
      sell + ' (profit ' + profit + ', markup ' + markup +
      '% on cost; your entered numbers only, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* priceFromMarkup(cost, markupPercent) — selling price =
   cost × (1 + markup/100), with the resulting margin %. */
function priceFromMarkup(cost, markupPercent) {
  var c = parseNum(cost), mk = parseNum(markupPercent);
  if (c == null || mk == null) return null;
  if (c <= 0 || c > 10000000 || mk < 0 || mk > 10000) return null;
  var sell = round2(c * (1 + mk / 100));
  var profit = round2(sell - c);
  var margin = sell > 0 ? round2((sell - c) / sell * 100) : 0;
  return {
    cost: round2(c), markupPercent: round2(mk), sell: sell,
    profit: profit, marginPercent: margin,
    label: 'Price from markup: your entered cost ' + round2(c) +
      ' at your entered ' + round2(mk) + '% markup = sell ' +
      sell + ' (profit ' + profit + ', margin ' + margin +
      '% on selling price; your entered numbers only, ' +
      'GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* discountCalc(price, discountPercent) — amount off and final
   price from user-entered numbers. Percent 0–100. */
function discountCalc(price, discountPercent) {
  var p = moneyField(price, true);
  var pct = parseNum(discountPercent);
  if (p == null || pct == null || pct < 0 || pct > 100) return null;
  var off = round2(p * pct / 100);
  var finalPrice = round2(p - off);
  return {
    price: p, discountPercent: round2(pct),
    discountAmount: off, finalPrice: finalPrice,
    label: 'Discount: your entered ' + p + ' − your entered ' +
      round2(pct) + '% (' + off + ' off) = ' + finalPrice +
      ' (your entered numbers only, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* quantityTotal(unitPrice, quantity) — line total for a
   user-entered unit price × quantity (items or litres). */
function quantityTotal(unitPrice, quantity) {
  var u = moneyField(unitPrice, true);
  var q = parseNum(quantity);
  if (u == null || q == null || q <= 0 || q > 1000000) return null;
  var total = round2(u * q);
  return {
    unitPrice: u, quantity: round4(q), total: total,
    label: 'Quantity total: your entered ' + u + ' × your ' +
      'entered quantity ' + round4(q) + ' = ' + total +
      ' (your entered numbers only, GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* unitPrice(totalPrice, amount) — price per item or per litre
   = total ÷ amount, user-entered numbers only. */
function unitPrice(totalPrice, amount) {
  var t = moneyField(totalPrice, true);
  var a = parseNum(amount);
  if (t == null || a == null || a <= 0 || a > 1000000) return null;
  var per = round4(t / a);
  return {
    totalPrice: t, amount: round4(a), perUnit: per,
    label: 'Unit price: your entered total ' + t + ' ÷ your ' +
      'entered amount ' + round4(a) + ' = ' + per +
      ' per item/litre (your entered numbers only, ' +
      'GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* breakEven(fixedCosts, pricePerUnit, variableCostPerUnit) —
   units to cover fixed costs: fixed ÷ (price − variable).
   Null junk/absurd, or price not above variable cost (never
   breaks even). User-entered numbers only. */
function breakEven(fixedCosts, pricePerUnit, variableCostPerUnit) {
  var f = moneyField(fixedCosts, true);
  var p = moneyField(pricePerUnit, true);
  var v = moneyField(variableCostPerUnit, true);
  if (f == null || p == null || v == null) return null;
  var contribution = round2(p - v);
  if (contribution <= 0) return null;
  var exact = f / contribution;
  var units = Math.ceil(exact);
  var revenue = round2(units * p);
  var totalCost = round2(f + units * v);
  var profit = round2(revenue - totalCost);
  return {
    fixedCosts: f, pricePerUnit: p, variableCostPerUnit: v,
    contributionPerUnit: contribution,
    exactQuantity: round4(exact), breakEvenQuantity: units,
    revenueAtBreakEven: revenue, totalCostAtBreakEven: totalCost,
    profitAtBreakEven: profit,
    label: 'Break-even: your entered fixed ' + f + ' ÷ (your ' +
      'entered price ' + p + ' − variable ' + v + ' = ' +
      contribution + ' contribution) = ' + round4(exact) +
      ' units, so ' + units + ' whole unit(s) to break even ' +
      '(revenue ' + revenue + ', total cost ' + totalCost +
      ', profit ' + profit + '; your entered numbers only, ' +
      'GENERIC—VERIFY)',
    generic: GENERIC
  };
}

/* ---------------- ordering notes (persisted) ---------------- */

function cleanStatus(v) {
  var s = cleanText(v, 20).toLowerCase();
  return ORDER_STATUSES.indexOf(s) !== -1 ? s : 'ordered';
}

function cleanOrderId(v) {
  var s = cleanText(v, 40).toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
  return s;
}

/* sanitizeOrder(raw, index) — one order note {id, part, oeNr,
   car, status}; null when the part name is empty. OE number
   and car are user-entered text only, never invented. */
function sanitizeOrder(raw, index) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  var partName = cleanText(raw.part, 120);
  if (!partName) return null;
  var id = cleanOrderId(raw.id) ||
    'order-' + ((typeof index === 'number' ? index : 0) + 1);
  return {
    id: id,
    part: partName,
    oeNr: cleanText(raw.oeNr, 80),
    car: cleanText(raw.car, 120),
    status: cleanStatus(raw.status)
  };
}

function sanitizeOrders(raw) {
  var out = [];
  if (!Array.isArray(raw)) return out;
  var seen = {};
  raw.slice(0, MAX_ORDERS * 2).forEach(function (item, i) {
    if (out.length >= MAX_ORDERS) return;
    var o = sanitizeOrder(item, i);
    if (!o) return;
    if (seen[o.id]) {
      var k = 2;
      while (seen[o.id + '-' + k]) k++;
      o.id = o.id + '-' + k;
    }
    seen[o.id] = true;
    out.push(o);
  });
  return out;
}

/* addOrder(orders, entry) — new sanitized list with the entry
   appended (unique id assigned when absent); null when the
   entry has no part name. Pure: input list is not mutated. */
function addOrder(orders, entry) {
  var list = sanitizeOrders(orders);
  var o = sanitizeOrder(entry, list.length);
  if (!o) return null;
  if (list.length >= MAX_ORDERS) return null;
  var seen = {};
  list.forEach(function (x) { seen[x.id] = true; });
  if (seen[o.id]) {
    var k = 2;
    while (seen[o.id + '-' + k]) k++;
    o.id = o.id + '-' + k;
  }
  list.push(o);
  return list;
}

function removeOrder(orders, id) {
  var target = cleanOrderId(id);
  return sanitizeOrders(orders).filter(function (o) {
    return o.id !== target;
  });
}

function setOrderStatus(orders, id, status) {
  var target = cleanOrderId(id);
  var st = cleanStatus(status);
  return sanitizeOrders(orders).map(function (o) {
    if (o.id === target) o.status = st;
    return o;
  });
}

/* ---------------- state (local only) ---------------- */

var CHECK_BY_ID = {};
CHECKS.forEach(function (c) { CHECK_BY_ID[c.id] = c; });

function emptyState() {
  return {
    version: 1,
    offerAPrice: null, offerAShipping: null,
    offerACore: null, offerACoreRefund: null,
    offerBPrice: null, offerBShipping: null,
    offerBCore: null, offerBCoreRefund: null,
    vatValue: null, vatPercent: null, vatDirection: 'add',
    costPrice: null, sellPrice: null, targetMarginPercent: null,
    discountPrice: null, discountPercent: null,
    quantityUnitPrice: null, quantityCount: null,
    unitTotalPrice: null, unitAmount: null,
    breakFixed: null, breakPrice: null, breakVariable: null,
    orders: [], checks: {}, notes: ''
  };
}

function cleanRange(v, lo, hi) {
  var n = parseNum(v);
  if (n == null || n < lo || n > hi) return null;
  return round4(n);
}

function sanitizeState(raw) {
  var out = emptyState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  var money = [
    'offerAPrice', 'offerAShipping', 'offerACore',
    'offerACoreRefund', 'offerBPrice', 'offerBShipping',
    'offerBCore', 'offerBCoreRefund', 'vatValue', 'costPrice',
    'sellPrice', 'discountPrice', 'quantityUnitPrice',
    'unitTotalPrice', 'breakFixed', 'breakPrice', 'breakVariable'
  ];
  money.forEach(function (f) {
    out[f] = cleanRange(raw[f], 0, 10000000);
  });
  out.vatPercent = cleanRange(raw.vatPercent, 0, 100);
  out.targetMarginPercent = cleanRange(raw.targetMarginPercent, 0, 100);
  out.discountPercent = cleanRange(raw.discountPercent, 0, 100);
  out.quantityCount = cleanRange(raw.quantityCount, 0, 1000000);
  out.unitAmount = cleanRange(raw.unitAmount, 0, 1000000);
  var d = cleanText(raw.vatDirection, 20).toLowerCase()
    .replace(/[\s_]+/g, '-');
  out.vatDirection = (d === 'remove' || d === 'incl-to-excl' ||
    d === 'incl') ? 'remove' : 'add';
  out.orders = sanitizeOrders(raw.orders);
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
  var offers = compareOffers(
    { price: s.offerAPrice, shipping: s.offerAShipping,
      core: s.offerACore, coreRefund: s.offerACoreRefund },
    { price: s.offerBPrice, shipping: s.offerBShipping,
      core: s.offerBCore, coreRefund: s.offerBCoreRefund });
  var vat = vatConvert(s.vatValue, s.vatPercent, s.vatDirection);
  var mm = markupMargin(s.costPrice, s.sellPrice);
  var pm = priceFromMargin(s.costPrice, s.targetMarginPercent);
  var disc = discountCalc(s.discountPrice, s.discountPercent);
  var qty = quantityTotal(s.quantityUnitPrice, s.quantityCount);
  var unit = unitPrice(s.unitTotalPrice, s.unitAmount);
  var be = breakEven(s.breakFixed, s.breakPrice, s.breakVariable);
  var lines = [];
  lines.push('MecanoData — Parts identification, quality & ' +
    'ordering (GENERIC—VERIFY — NOT OEM)');
  lines.push('Fitment, OE numbers, torque, fluid/filter ' +
    'specifications and procedures only from the official ' +
    'manual and parts catalogue for this exact car, verified ' +
    'by VIN and engine code; no OEM numbers, specifications ' +
    'or prices are given. Never force or modify a wrong part ' +
    'to fit. SRS/HV parts: specialist only.');
  lines.push('');
  lines.push('Offers: ' + (offers == null
    ? '— enter both offer prices (shipping/core optional)'
    : offers.label));
  lines.push('VAT: ' + (vat == null
    ? '— enter amount + your VAT percent + direction'
    : vat.label));
  lines.push('Markup/margin: ' + (mm == null
    ? '— enter cost + sell price' : mm.label));
  lines.push('Price from margin: ' + (pm == null
    ? '— enter cost + target margin percent' : pm.label));
  lines.push('Discount: ' + (disc == null
    ? '— enter price + discount percent' : disc.label));
  lines.push('Quantity total: ' + (qty == null
    ? '— enter unit price + quantity' : qty.label));
  lines.push('Unit price: ' + (unit == null
    ? '— enter total price + amount (items/litres)'
    : unit.label));
  lines.push('Break-even: ' + (be == null
    ? '— enter fixed costs, price and variable cost per unit'
    : be.label));
  lines.push('Order notes (' + s.orders.length + '):');
  if (!s.orders.length) lines.push('- none');
  s.orders.forEach(function (o) {
    lines.push('- [' + o.status + '] ' + o.part +
      (o.oeNr ? ' | OE nr (user-entered): ' + o.oeNr : '') +
      (o.car ? ' | car: ' + o.car : ''));
  });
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
    out.push({ id: it.id, kind: kind, en: it.en,
      darija: it.darija, ar: it.ar, text: text || it.en });
  }
  TYPES.forEach(function (it) { push('type', it, it.en + ' ' + it.note); });
  IDENT.forEach(function (it) { push('ident', it, it.en + ' ' + it.note); });
  ORDERING.forEach(function (it) {
    push('ordering', it, it.en + ' ' + it.note);
  });
  RECEIVING.forEach(function (it) {
    push('receiving', it, it.en + ' ' + it.note);
  });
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
    var raw = lsRaw(PARTS_KEY);
    if (raw == null) return emptyState();
    return sanitizeState(JSON.parse(raw));
  } catch (e) { return emptyState(); }
}

function saveState(state) {
  return lsSet(PARTS_KEY, JSON.stringify(sanitizeState(state)));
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
  return '<div class="card" data-parts28-item="' + esc(it.id) + '">' +
    '<p><strong>' + esc(it.en) + '</strong></p>' + darijaHtml(it.darija) +
    bodyHtml + '</div>';
}

function noteCards(list) {
  return list.map(function (it) {
    return cardHtml(it, '<p class="muted">' + esc(it.note) + '</p>');
  }).join('');
}

function statusOptions(value) {
  return ORDER_STATUSES.map(function (st) {
    return '<option value="' + st + '"' +
      (value === st ? ' selected' : '') + '>' + st + '</option>';
  }).join('');
}

/* renderParts28(rootEl) — parent integrates tab parts28 with
   root element id parts28Root; defensive, local only. */
function renderParts28(el) {
  if (!el || typeof document === 'undefined') return;
  var state = loadState();

  var faultHtml = FAULTS.map(function (it) {
    return cardHtml(it,
      '<p class="muted"><strong>Likely cause:</strong> ' + esc(it.cause) +
      '</p><p class="muted"><strong>Next check:</strong> ' + esc(it.next) +
      '</p>');
  }).join('');

  var checkHtml = CHECKS.map(function (it) {
    return '<div class="card" data-parts28-item="' + esc(it.id) + '">' +
      '<label><input type="checkbox" data-parts28-check="' + esc(it.id) +
      '"' + (state.checks[it.id] ? ' checked' : '') + '> <strong>' +
      esc(it.en) + '</strong></label>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  var safetyHtml = SAFETY.map(function (it) {
    return '<div class="card" data-parts28-item="' + esc(it.id) + '">' +
      '<p>⚠️ ' + esc(it.en) + '</p>' + darijaHtml(it.darija) + '</div>';
  }).join('');

  var ordersHtml = state.orders.length
    ? state.orders.map(function (o) {
        return '<div class="card" data-parts28-order-row="' +
          esc(o.id) + '"><p><strong>' + esc(o.part) + '</strong>' +
          (o.oeNr ? '<br>OE nr (user-entered): ' + esc(o.oeNr) : '') +
          (o.car ? '<br>Car: ' + esc(o.car) : '') + '</p>' +
          '<div class="row"><label>Status<select ' +
          'data-parts28-order-status="' + esc(o.id) + '">' +
          statusOptions(o.status) + '</select></label>' +
          '<button type="button" data-parts28-delete-order="' +
          esc(o.id) + '">Delete</button></div></div>';
      }).join('')
    : '<p class="muted">No order notes yet — add the part, ' +
      'your entered OE number, car and status below.</p>';

  function numInput(field, label, value, ph) {
    return '<label>' + label +
      '<input type="number" inputmode="decimal" step="any" min="0" ' +
      'data-parts28-field="' + field + '" value="' +
      esc(value == null ? '' : value) + '" placeholder="' + ph +
      '"></label>';
  }

  el.innerHTML =
    '<div class="card"><h3>🧩 Parts identification, quality ' +
    '&amp; ordering (generic)</h3>' +
    '<p><span class="badge warnb">GENERIC—VERIFY — NOT OEM</span> ' +
    '<span class="badge">LOCAL ONLY</span></p>' +
    '<p class="muted">Generic parts guide only — not OEM data, ' +
    'no invented OE numbers, specifications, prices or brand ' +
    'rankings. <strong>Fitment, torque and fluid/filter ' +
    'specifications only from the official manual and parts ' +
    'catalogue for the exact car, verified by VIN and engine ' +
    'code. Never force or modify a wrong part to fit. SRS/HV ' +
    'parts: specialist only.</strong> Saved on this device ' +
    'only.</p>' +
    '<label>Search / قلب<input type="search" maxlength="80" ' +
    'data-parts28-search placeholder="e.g. core, counterfeit, ' +
    'الضمان"></label>' +
    '<p class="muted" data-parts28-msg role="status" ' +
    'aria-live="polite"></p></div>' +

    '<div class="card"><h3>🧮 Calculators (your entered ' +
    'numbers only)</h3>' +
    '<p class="muted">Compare two offers — total = price + ' +
    'shipping + core − core refund, per offer.</p>' +
    '<div class="row">' +
    numInput('offerAPrice', 'Offer A price', state.offerAPrice,
      'your price') +
    numInput('offerAShipping', 'A shipping', state.offerAShipping,
      'your shipping') +
    numInput('offerACore', 'A core charge', state.offerACore,
      'your core') +
    numInput('offerACoreRefund', 'A core refund',
      state.offerACoreRefund, 'your refund') +
    '</div><div class="row">' +
    numInput('offerBPrice', 'Offer B price', state.offerBPrice,
      'your price') +
    numInput('offerBShipping', 'B shipping', state.offerBShipping,
      'your shipping') +
    numInput('offerBCore', 'B core charge', state.offerBCore,
      'your core') +
    numInput('offerBCoreRefund', 'B core refund',
      state.offerBCoreRefund, 'your refund') +
    '</div><p data-parts28-offers-result></p>' +
    '<p class="muted">VAT incl./excl. conversion at your ' +
    'entered VAT percent — no country rate assumed.</p>' +
    '<div class="row">' +
    numInput('vatValue', 'Amount', state.vatValue, 'your amount') +
    numInput('vatPercent', 'VAT % (yours)', state.vatPercent,
      'your percent') +
    '<label>Direction<select data-parts28-field="vatDirection">' +
    '<option value="add"' +
    (state.vatDirection === 'add' ? ' selected' : '') +
    '>excl. → incl. VAT</option>' +
    '<option value="remove"' +
    (state.vatDirection === 'remove' ? ' selected' : '') +
    '>incl. → excl. VAT</option></select></label>' +
    '</div><p data-parts28-vat-result></p>' +
    '<p class="muted">Markup/margin — cost → sell, plus sell ' +
    'price from your target margin %.</p>' +
    '<div class="row">' +
    numInput('costPrice', 'Cost', state.costPrice, 'your cost') +
    numInput('sellPrice', 'Sell price', state.sellPrice,
      'your sell price') +
    numInput('targetMarginPercent', 'Target margin %',
      state.targetMarginPercent, 'your percent') +
    '</div><p data-parts28-margin-result></p>' +
    '<p class="muted">Discount % and quantity total.</p>' +
    '<div class="row">' +
    numInput('discountPrice', 'Price before discount',
      state.discountPrice, 'your price') +
    numInput('discountPercent', 'Discount %',
      state.discountPercent, 'your percent') +
    numInput('quantityUnitPrice', 'Unit price',
      state.quantityUnitPrice, 'your unit price') +
    numInput('quantityCount', 'Quantity', state.quantityCount,
      'your quantity') +
    '</div><p data-parts28-discount-result></p>' +
    '<p class="muted">Unit price per item/litre and break-even ' +
    'quantity.</p>' +
    '<div class="row">' +
    numInput('unitTotalPrice', 'Total price', state.unitTotalPrice,
      'your total') +
    numInput('unitAmount', 'Amount (items/litres)',
      state.unitAmount, 'your amount') +
    numInput('breakFixed', 'Fixed costs', state.breakFixed,
      'your fixed costs') +
    numInput('breakPrice', 'Price per unit', state.breakPrice,
      'your price') +
    numInput('breakVariable', 'Variable cost per unit',
      state.breakVariable, 'your variable cost') +
    '</div><p data-parts28-unit-result></p></div>' +

    '<div class="card"><h3>📦 Order notes (saved on this ' +
    'device)</h3>' +
    '<p class="muted">One note per part: part name, OE number ' +
    'you entered, car, status ordered / received / checked / ' +
    'fitted. No prices are invented or stored here.</p>' +
    ordersHtml +
    '<div class="row">' +
    '<label>Part<input type="text" maxlength="120" ' +
    'data-parts28-order-field="part" ' +
    'placeholder="part name"></label>' +
    '<label>OE nr (user-entered)<input type="text" ' +
    'maxlength="80" data-parts28-order-field="oeNr" ' +
    'placeholder="copied from old part"></label>' +
    '<label>Car<input type="text" maxlength="120" ' +
    'data-parts28-order-field="car" ' +
    'placeholder="car / engine"></label>' +
    '<label>Status<select data-parts28-order-field="status">' +
    statusOptions('ordered') + '</select></label>' +
    '</div><div class="btnrow">' +
    '<button type="button" data-parts28-add-order>Add order ' +
    'note</button></div></div>' +

    '<div class="card"><h3>🏷️ Part types &amp; quality</h3>' +
    noteCards(TYPES) + '</div>' +
    '<div class="card"><h3>🔎 Identification &amp; fitment</h3>' +
    noteCards(IDENT) + '</div>' +
    '<div class="card"><h3>🛒 Ordering</h3>' +
    noteCards(ORDERING) + '</div>' +
    '<div class="card"><h3>📥 Receiving &amp; fitting checks</h3>' +
    noteCards(RECEIVING) + '</div>' +
    '<div class="card"><h3>⚠️ Fault / mistake checklist</h3>' +
    faultHtml + '</div>' +
    '<div class="card"><h3>✅ Ordering checklist</h3>' +
    '<p class="muted">Tick what is done; ticks go into the copied ' +
    'summary.</p>' + checkHtml + '</div>' +
    '<div class="card"><h3>⚠️ Safety</h3>' + safetyHtml + '</div>' +

    '<div class="card"><h3>📋 Summary</h3>' +
    '<label>Notes<input type="text" maxlength="500" ' +
    'data-parts28-field="notes" value="' + esc(state.notes) +
    '" placeholder="e.g. seller, delivery date, core deadline">' +
    '</label>' +
    '<div class="btnrow">' +
    '<button type="button" data-parts28-copy>Copy summary</button>' +
    '<button type="button" data-parts28-reset>Reset</button>' +
    '</div>' +
    '<details><summary>Preview summary</summary>' +
    '<pre data-parts28-preview>' + esc(summaryText(state)) +
    '</pre></details></div>';

  function q(sel) { return el.querySelector(sel); }
  function msg(t) { var m = q('[data-parts28-msg]'); if (m) m.textContent = t; }
  function persist() {
    if (!saveState(state)) {
      msg('⚠️ Could not save on this device (storage full/blocked).');
    }
  }
  function refreshResults() {
    var offers = compareOffers(
      { price: state.offerAPrice, shipping: state.offerAShipping,
        core: state.offerACore, coreRefund: state.offerACoreRefund },
      { price: state.offerBPrice, shipping: state.offerBShipping,
        core: state.offerBCore, coreRefund: state.offerBCoreRefund });
    var oEl = q('[data-parts28-offers-result]');
    if (oEl) oEl.textContent = 'Offers: ' + (offers == null
      ? '— enter both offer prices (GENERIC—VERIFY).'
      : offers.label);
    var vat = vatConvert(state.vatValue, state.vatPercent,
      state.vatDirection);
    var vEl = q('[data-parts28-vat-result]');
    if (vEl) vEl.textContent = 'VAT: ' + (vat == null
      ? '— enter amount + your VAT percent (GENERIC—VERIFY).'
      : vat.label);
    var mm = markupMargin(state.costPrice, state.sellPrice);
    var pm = priceFromMargin(state.costPrice,
      state.targetMarginPercent);
    var mEl = q('[data-parts28-margin-result]');
    if (mEl) mEl.textContent =
      'Markup/margin: ' + (mm == null
        ? '— enter cost + sell price.' : mm.label) +
      ' From margin: ' + (pm == null
        ? '— enter cost + target margin %.' : pm.label);
    var disc = discountCalc(state.discountPrice,
      state.discountPercent);
    var qty = quantityTotal(state.quantityUnitPrice,
      state.quantityCount);
    var dEl = q('[data-parts28-discount-result]');
    if (dEl) dEl.textContent =
      'Discount: ' + (disc == null
        ? '— enter price + discount %.' : disc.label) +
      ' Quantity: ' + (qty == null
        ? '— enter unit price + quantity.' : qty.label);
    var unit = unitPrice(state.unitTotalPrice, state.unitAmount);
    var be = breakEven(state.breakFixed, state.breakPrice,
      state.breakVariable);
    var uEl = q('[data-parts28-unit-result]');
    if (uEl) uEl.textContent =
      'Unit price: ' + (unit == null
        ? '— enter total + amount.' : unit.label) +
      ' Break-even: ' + (be == null
        ? '— enter fixed, price and variable cost (price must ' +
          'exceed variable cost).' : be.label);
    var pre = q('[data-parts28-preview]');
    if (pre) pre.textContent = summaryText(state);
  }
  refreshResults();

  var RANGES = {
    offerAPrice: [0, 10000000], offerAShipping: [0, 10000000],
    offerACore: [0, 10000000], offerACoreRefund: [0, 10000000],
    offerBPrice: [0, 10000000], offerBShipping: [0, 10000000],
    offerBCore: [0, 10000000], offerBCoreRefund: [0, 10000000],
    vatValue: [0, 10000000], vatPercent: [0, 100],
    costPrice: [0, 10000000], sellPrice: [0, 10000000],
    targetMarginPercent: [0, 100],
    discountPrice: [0, 10000000], discountPercent: [0, 100],
    quantityUnitPrice: [0, 10000000],
    quantityCount: [0, 1000000],
    unitTotalPrice: [0, 10000000], unitAmount: [0, 1000000],
    breakFixed: [0, 10000000], breakPrice: [0, 10000000],
    breakVariable: [0, 10000000]
  };
  Array.prototype.forEach.call(
    el.querySelectorAll('[data-parts28-field]'),
    function (input) {
      function onChange() {
        var field = input.getAttribute('data-parts28-field');
        if (field === 'notes') {
          state.notes = cleanText(input.value, 500);
        } else if (field === 'vatDirection') {
          state.vatDirection = input.value === 'remove'
            ? 'remove' : 'add';
        } else if (RANGES[field]) {
          state[field] = cleanRange(input.value, RANGES[field][0],
            RANGES[field][1]);
        } else {
          return;
        }
        persist();
        refreshResults();
      }
      input.addEventListener('input', onChange);
      input.addEventListener('change', onChange);
    });

  Array.prototype.forEach.call(
    el.querySelectorAll('[data-parts28-check]'),
    function (box) {
      box.addEventListener('change', function () {
        var id = box.getAttribute('data-parts28-check');
        if (!CHECK_BY_ID[id]) return;
        if (box.checked) state.checks[id] = true;
        else delete state.checks[id];
        persist();
        refreshResults();
      });
    });

  var addBtn = q('[data-parts28-add-order]');
  if (addBtn) addBtn.addEventListener('click', function () {
    var entry = {};
    Array.prototype.forEach.call(
      el.querySelectorAll('[data-parts28-order-field]'),
      function (input) {
        entry[input.getAttribute('data-parts28-order-field')] =
          input.value;
      });
    var next = addOrder(state.orders, entry);
    if (next == null) {
      msg('⚠️ Enter at least the part name to add an order note.');
      return;
    }
    state.orders = next;
    persist();
    renderParts28(el);
  });

  Array.prototype.forEach.call(
    el.querySelectorAll('[data-parts28-order-status]'),
    function (select) {
      select.addEventListener('change', function () {
        state.orders = setOrderStatus(state.orders,
          select.getAttribute('data-parts28-order-status'),
          select.value);
        persist();
        refreshResults();
      });
    });

  Array.prototype.forEach.call(
    el.querySelectorAll('[data-parts28-delete-order]'),
    function (btn) {
      btn.addEventListener('click', function () {
        state.orders = removeOrder(state.orders,
          btn.getAttribute('data-parts28-delete-order'));
        persist();
        renderParts28(el);
      });
    });

  var search = q('[data-parts28-search]');
  if (search) search.addEventListener('input', function () {
    var hits = {};
    searchItems(search.value).forEach(function (it) { hits[it.id] = true; });
    var shown = 0;
    Array.prototype.forEach.call(
      el.querySelectorAll('[data-parts28-item]'),
      function (node) {
        var on = !!hits[node.getAttribute('data-parts28-item')];
        node.style.display = on ? '' : 'none';
        if (on) shown++;
      });
    msg(cleanText(search.value, 80) ? shown + ' item(s) match.' : '');
  });

  var copyBtn = q('[data-parts28-copy]');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(summaryText(state), function (okCopy) {
      msg(okCopy ? 'Summary copied.'
        : 'Copy failed — open Preview and copy manually.');
    });
  });

  var resetBtn = q('[data-parts28-reset]');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state = emptyState();
    persist();
    renderParts28(el);
  });
}

var api = {
  renderParts28: renderParts28,
  TYPES: TYPES,
  IDENT: IDENT,
  ORDERING: ORDERING,
  RECEIVING: RECEIVING,
  FAULTS: FAULTS,
  CHECKS: CHECKS,
  SAFETY: SAFETY,
  PARTS_KEY: PARTS_KEY,
  TAB_ID: TAB_ID,
  ROOT_ID: ROOT_ID,
  GENERIC: GENERIC,
  ORDER_STATUSES: ORDER_STATUSES,
  compareOffers: compareOffers,
  vatConvert: vatConvert,
  markupMargin: markupMargin,
  priceFromMargin: priceFromMargin,
  priceFromMarkup: priceFromMarkup,
  discountCalc: discountCalc,
  quantityTotal: quantityTotal,
  unitPrice: unitPrice,
  breakEven: breakEven,
  sanitizeOrder: sanitizeOrder,
  sanitizeOrders: sanitizeOrders,
  addOrder: addOrder,
  removeOrder: removeOrder,
  setOrderStatus: setOrderStatus,
  sanitizeState: sanitizeState,
  searchItems: searchItems,
  summaryText: summaryText
};
if (typeof window !== 'undefined') window.MecanoParts28 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
