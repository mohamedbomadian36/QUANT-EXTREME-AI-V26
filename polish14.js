'use strict';
/* MecanoData polish14 (v14) — LOCAL polish layer, no data, no network.
   1) Hash routing: #tab=<id> synced both ways with the existing tab buttons
      (app.js keeps owning tab switching + scroll; we only click the button
      or record the hash, validating against the real data-tab list).
   2) Diagram zoom: tap/click/Enter on any SVG in the diagrams tab opens a
      fullscreen overlay (pinch, buttons, wheel, double-tap, drag pan,
      Esc/button close, focus returns to the diagram). Diagram labels are
      ~5px on phones inline; this makes them readable. Generic templates
      stay generic — zooming changes nothing about the data.
   3) Wide tables auto-wrapped in horizontal scroll containers (fitment
      5-column table etc.), idempotently, incl. dynamically rendered ones.
   4) Label-wrapped hidden file inputs (garage import backup) made
      keyboard-focusable and Enter/Space activatable.
   Pure helpers first (tested in Node by test-polish14.mjs); every DOM
   feature is defensive try/catch so one failure cannot kill the others.
   Injects its own <style> (all classes p14- prefixed, safe-area aware,
   prefers-reduced-motion respected). No external assets. */
(function () {

var MIN_ZOOM = 1;
var MAX_ZOOM = 6;
var ZOOM_STEP = 1.4;
var TABLE_MIN_COLS = 3;      /* wrap tables with at least this many columns */
var TABLE_COL_PX = 112;      /* min-width budget per column inside wrapper */

/* ---------------- pure helpers ---------------- */

function isTabId(s) {
  return typeof s === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(s);
}

/* '#tab=diagrams' -> 'diagrams'. Extra params tolerated ('#tab=oil&x=1').
   If validIds (array) is given, unknown ids -> null. Anything else -> null. */
function parseTabHash(hash, validIds) {
  if (typeof hash !== 'string' || !hash) return null;
  var m = /(?:^#|[#&])tab=([^&#]+)/.exec(hash);
  if (!m) return null;
  var id;
  try { id = decodeURIComponent(m[1]); } catch (e) { id = m[1]; }
  id = String(id).trim();
  if (!isTabId(id)) return null;
  if (validIds && validIds.length && validIds.indexOf(id) === -1) return null;
  return id;
}

function buildTabHash(id) {
  return isTabId(id) ? '#tab=' + encodeURIComponent(id) : null;
}

function num(v, fallback) {
  v = Number(v);
  return isFinite(v) ? v : fallback;
}

function clampZoom(z, min, max) {
  min = num(min, MIN_ZOOM); max = num(max, MAX_ZOOM);
  if (max < min) max = min;
  z = num(z, min);
  return Math.min(max, Math.max(min, z));
}

/* Largest size with natW:natH aspect that fits view minus padding. */
function fitSize(natW, natH, viewW, viewH, padding) {
  natW = num(natW, 0); natH = num(natH, 0);
  viewW = Math.max(0, num(viewW, 0)); viewH = Math.max(0, num(viewH, 0));
  var pad = Math.max(0, num(padding, 0));
  var availW = Math.max(0, viewW - pad * 2);
  var availH = Math.max(0, viewH - pad * 2);
  if (!natW || !natH || !availW || !availH) return { w: availW, h: availH };
  var s = Math.min(availW / natW, availH / natH);
  return { w: natW * s, h: natH * s };
}

/* Pan is the translate (px) of the content's top-left corner inside the
   view, content rendered at content.w*zoom x content.h*zoom.
   Smaller than view -> centred; larger -> edges never leave a gap. */
function clampPan(pan, zoom, content, view) {
  pan = pan || {}; content = content || {}; view = view || {};
  var z = clampZoom(zoom);
  var cw = Math.max(0, num(content.w, 0)) * z;
  var ch = Math.max(0, num(content.h, 0)) * z;
  var vw = Math.max(0, num(view.w, 0));
  var vh = Math.max(0, num(view.h, 0));
  function axis(p, c, v) {
    p = num(p, 0);
    if (c <= v) return (v - c) / 2;
    return Math.min(0, Math.max(v - c, p));
  }
  return { x: axis(pan.x, cw, vw), y: axis(pan.y, ch, vh) };
}

function centrePan(zoom, content, view) {
  return clampPan({ x: 0, y: 0 }, zoom, content, view);
}

/* Zoom to newZoom keeping the content point under `focal` (view coords)
   under the focal point, then clamp. State: {zoom,x,y}. */
function zoomAtPoint(state, newZoom, focal, content, view) {
  state = state || {}; focal = focal || {};
  var oldZ = clampZoom(state.zoom);
  var z = clampZoom(newZoom);
  var fx = num(focal.x, num(view && view.w, 0) / 2);
  var fy = num(focal.y, num(view && view.h, 0) / 2);
  var px = (fx - num(state.x, 0)) / oldZ;   /* content coords under focal */
  var py = (fy - num(state.y, 0)) / oldZ;
  var pan = clampPan({ x: fx - px * z, y: fy - py * z }, z, content, view);
  return { zoom: z, x: pan.x, y: pan.y };
}

/* Pinch: zoom scales with finger distance ratio from gesture start. */
function pinchZoom(startZoom, startDist, curDist) {
  startDist = num(startDist, 0); curDist = num(curDist, 0);
  if (startDist <= 0 || curDist <= 0) return clampZoom(startZoom);
  return clampZoom(num(startZoom, MIN_ZOOM) * (curDist / startDist));
}

function pointDist(a, b) {
  if (!a || !b) return 0;
  var dx = num(a.x, 0) - num(b.x, 0);
  var dy = num(a.y, 0) - num(b.y, 0);
  return Math.sqrt(dx * dx + dy * dy);
}

function pointMid(a, b) {
  a = a || {}; b = b || {};
  return { x: (num(a.x, 0) + num(b.x, 0)) / 2, y: (num(a.y, 0) + num(b.y, 0)) / 2 };
}

/* rows: array of cell-counts (or arrays) -> widest row. */
function tableColumnCount(rows) {
  if (!rows || !rows.length) return 0;
  var max = 0;
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var c = (r && typeof r.length === 'number') ? r.length : num(r, 0);
    if (c > max) max = c;
  }
  return max;
}

function shouldWrapTable(colCount, minCols) {
  return num(colCount, 0) >= Math.max(2, num(minCols, TABLE_MIN_COLS));
}

function tableMinWidth(colCount) {
  var cols = Math.max(0, Math.floor(num(colCount, 0)));
  if (!cols) return 0;
  return Math.min(900, cols * TABLE_COL_PX);
}

/* ---------------- injected styles ---------------- */

var CSS = [
  '.p14-lock{overflow:hidden!important}',
  '.p14-zoomable{cursor:zoom-in}',
  '.p14-zoomable:focus-visible{outline:3px solid #7fc4ff;outline-offset:3px}',
  '.p14-tablewrap{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%;overscroll-behavior-x:contain}',
  '.p14-tablewrap:focus-visible{outline:3px solid #7fc4ff;outline-offset:2px}',
  '.p14-tablewrap>table{min-width:var(--p14-minw,540px)}',
  '.p14-filelabel:focus-visible{outline:3px solid #7fc4ff;outline-offset:2px}',
  '.p14-overlay{position:fixed;inset:0;z-index:200;background:#0b1118;color:#e8eef4;display:flex;flex-direction:column}',
  '.p14-overlay[hidden]{display:none!important}',
  '.p14-bar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:calc(8px + env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) 8px max(10px,env(safe-area-inset-left));background:#101820;border-bottom:1px solid #27394c}',
  '.p14-title{flex:1 1 140px;min-width:0;font-size:14px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
  '.p14-btn{min-width:48px;min-height:48px;padding:10px 14px;border-radius:12px;border:1px solid #33475c;background:#18222d;color:#e8eef4;font-size:17px;font-weight:700;cursor:pointer}',
  '.p14-btn:focus-visible{outline:3px solid #7fc4ff;outline-offset:2px}',
  '.p14-close{background:#7f1d1d;border-color:#7f1d1d}',
  '.p14-stage{position:relative;flex:1 1 auto;overflow:hidden;touch-action:none;overscroll-behavior:contain;margin-left:env(safe-area-inset-left);margin-right:env(safe-area-inset-right)}',
  '.p14-canvas{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform}',
  '.p14-canvas svg{width:100%!important;height:100%!important;max-width:none!important;display:block}',
  '.p14-hint{position:absolute;left:50%;transform:translateX(-50%);bottom:max(10px,env(safe-area-inset-bottom));background:#101820cc;color:#c6d4e2;font-size:12px;padding:6px 12px;border-radius:999px;pointer-events:none;white-space:nowrap}',
  '@media (prefers-reduced-motion:no-preference){.p14-overlay{animation:p14-fade .18s ease-out}@keyframes p14-fade{from{opacity:0}to{opacity:1}}}',
  '@media (prefers-reduced-motion:reduce){.p14-overlay{animation:none}.p14-canvas{transition:none!important}}',
  '@media print{.p14-overlay{display:none!important}.p14-tablewrap{overflow:visible}.p14-tablewrap>table{min-width:0}}'
].join('\n');

function ensureStyles(doc) {
  doc = doc || (typeof document !== 'undefined' ? document : null);
  if (!doc || !doc.head) return null;
  var existing = doc.getElementById('p14-style');
  if (existing) return existing;
  var style = doc.createElement('style');
  style.id = 'p14-style';
  style.textContent = CSS;
  doc.head.appendChild(style);
  return style;
}

/* ---------------- DOM features ---------------- */

var state = null; /* set by initPolish14; null = not initialised */

function tabButtons(doc) {
  return Array.prototype.slice.call(doc.querySelectorAll('#tabs [data-tab], [data-tab]'))
    .filter(function (b, i, all) { return all.indexOf(b) === i; });
}
function tabIds(doc) {
  return tabButtons(doc).map(function (b) { return b.getAttribute('data-tab'); })
    .filter(isTabId);
}
function activeTabId(doc) {
  var b = doc.querySelector('#tabs [data-tab].active, [data-tab].active');
  return b ? b.getAttribute('data-tab') : null;
}

/* (1) hash routing */
function initHashRouting(doc, win, st) {
  function applyHash() {
    try {
      var id = parseTabHash(win.location.hash, tabIds(doc));
      if (!id || id === activeTabId(doc)) return false; /* unknown/same: ignore */
      var btn = doc.querySelector('[data-tab="' + id + '"]');
      if (!btn) return false;
      st.applyingHash = true;
      try { btn.click(); } finally { st.applyingHash = false; }
      return true;
    } catch (e) { return false; }
  }
  function recordHash(id) {
    var hash = buildTabHash(id);
    if (!hash || win.location.hash === hash) return;
    try { win.history.pushState(null, '', hash); }
    catch (e) {
      try { win.location.hash = hash; } catch (e2) { /* sandboxed: routing off */ }
    }
  }
  st.onTabClick = function (ev) {
    try {
      if (st.applyingHash) return;               /* loop guard */
      var t = ev.target;
      var btn = t && t.closest ? t.closest('[data-tab]') : null;
      if (!btn) return;
      var id = btn.getAttribute('data-tab');
      if (tabIds(doc).indexOf(id) !== -1) recordHash(id);
    } catch (e) { /* never break the existing tab handler */ }
  };
  st.onHashChange = function () { applyHash(); };
  /* Delegated (bubble): app.js onclick on the button runs first and keeps
     owning switching/scroll; programmatic .click() from ux2/catalog/etc.
     is recorded too. */
  doc.addEventListener('click', st.onTabClick);
  win.addEventListener('hashchange', st.onHashChange);
  win.addEventListener('popstate', st.onHashChange);
  /* Initial: honour a deep link; seed an empty hash with the active tab
     (replaceState: no extra history entry, no scroll jump). Unknown
     hashes are left untouched. */
  if (!applyHash() && !win.location.hash) {
    var current = buildTabHash(activeTabId(doc));
    if (current) {
      try { win.history.replaceState(null, '', current); } catch (e) { /* ignore */ }
    }
  }
  st.applyHash = applyHash;
}

/* (3) wide-table wrappers */
function wrapTables(doc) {
  var tables = doc.querySelectorAll('table');
  var wrapped = 0;
  Array.prototype.forEach.call(tables, function (table) {
    try {
      var parent = table.parentNode;
      if (!parent || !parent.insertBefore) return;
      if (parent.classList && (parent.classList.contains('p14-tablewrap') ||
          parent.classList.contains('tablewrap'))) return;      /* idempotent */
      if (table.closest && table.closest('#printSheet,.p14-overlay')) return;
      var rows = table.querySelectorAll('tr');
      var counts = [];
      Array.prototype.forEach.call(rows, function (r) {
        counts.push(r.querySelectorAll('th,td').length);
      });
      var cols = tableColumnCount(counts);
      if (!shouldWrapTable(cols)) return;
      var wrap = doc.createElement('div');
      wrap.className = 'p14-tablewrap';
      wrap.setAttribute('tabindex', '0');
      wrap.setAttribute('role', 'region');
      wrap.setAttribute('aria-label', 'Scrollable table');
      wrap.style.setProperty('--p14-minw', tableMinWidth(cols) + 'px');
      parent.insertBefore(wrap, table);
      wrap.appendChild(table);
      wrapped++;
    } catch (e) { /* one bad table must not stop the rest */ }
  });
  return wrapped;
}

/* (2a) mark diagram SVGs as zoomable */
function enhanceDiagrams(doc) {
  var svgs = doc.querySelectorAll('#tab-diagrams svg');
  Array.prototype.forEach.call(svgs, function (svg) {
    try {
      if (svg.getAttribute('data-p14-zoom') === '1') return;
      svg.setAttribute('data-p14-zoom', '1');
      if (svg.classList) svg.classList.add('p14-zoomable');
      if (!svg.hasAttribute('tabindex')) svg.setAttribute('tabindex', '0');
      var label = svg.getAttribute('aria-label') || 'Diagram';
      if (!/zoom/i.test(label)) {
        svg.setAttribute('aria-label', label + ' — tap or press Enter to zoom');
      }
    } catch (e) { /* ignore */ }
  });
}

/* (4) label-wrapped hidden file inputs */
function enhanceFileLabels(doc, win) {
  var inputs = doc.querySelectorAll('label input[type="file"]');
  Array.prototype.forEach.call(inputs, function (input) {
    try {
      var label = input.closest ? input.closest('label') : null;
      if (!label || label.getAttribute('data-p14-file') === '1') return;
      var hidden = input.hasAttribute('hidden') ||
        (input.style && input.style.display === 'none');
      if (!hidden && win && win.getComputedStyle) {
        try { hidden = win.getComputedStyle(input).display === 'none'; } catch (e) {}
      }
      if (!hidden) return;               /* visible input is already reachable */
      label.setAttribute('data-p14-file', '1');
      if (label.classList) label.classList.add('p14-filelabel');
      if (!label.hasAttribute('tabindex')) label.setAttribute('tabindex', '0');
      if (!label.hasAttribute('role')) label.setAttribute('role', 'button');
      if (!label.hasAttribute('aria-label')) {
        var text = (label.textContent || '').replace(/\s+/g, ' ').trim();
        if (text) label.setAttribute('aria-label', text);
      }
      label.addEventListener('keydown', function (ev) {
        try {
          if (ev.key !== 'Enter' && ev.key !== ' ' && ev.key !== 'Spacebar') return;
          if (ev.repeat) return;
          ev.preventDefault();           /* Space must not scroll the page */
          input.click();                 /* garage.js onchange still owns it */
        } catch (e) { /* ignore */ }
      });
    } catch (e) { /* ignore */ }
  });
}

/* (2b) fullscreen zoom overlay */
function initDiagramZoom(doc, win, st) {
  var overlay = null, stage = null, canvas = null, titleEl = null, pctEl = null;
  var view = { w: 0, h: 0 }, content = { w: 0, h: 0 }, nat = { w: 760, h: 430 };
  var zs = { zoom: 1, x: 0, y: 0 };
  var pointers = {};
  var gesture = null;      /* {startDist,startZoom,startMid,lastMid,dragging} */
  var lastTap = { t: 0, x: 0, y: 0 };

  function build() {
    overlay = doc.createElement('div');
    overlay.className = 'p14-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Diagram zoom');
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="p14-bar"><span class="p14-title"></span>' +
      '<button type="button" class="p14-btn" data-p14-act="out" aria-label="Zoom out">−</button>' +
      '<button type="button" class="p14-btn" data-p14-act="reset" aria-label="Reset zoom"><span class="p14-pct" aria-live="polite">100%</span></button>' +
      '<button type="button" class="p14-btn" data-p14-act="in" aria-label="Zoom in">+</button>' +
      '<button type="button" class="p14-btn p14-close" data-p14-act="close" aria-label="Close diagram zoom">✕</button></div>' +
      '<div class="p14-stage"><div class="p14-canvas"></div>' +
      '<div class="p14-hint">Pinch / drag · double-tap to zoom · Esc to close</div></div>';
    doc.body.appendChild(overlay);
    stage = overlay.querySelector('.p14-stage');
    canvas = overlay.querySelector('.p14-canvas');
    titleEl = overlay.querySelector('.p14-title');
    pctEl = overlay.querySelector('.p14-pct');
    overlay.addEventListener('click', function (ev) {
      try {
        var btn = ev.target.closest ? ev.target.closest('[data-p14-act]') : null;
        if (!btn) return;
        var act = btn.getAttribute('data-p14-act');
        var centre = { x: view.w / 2, y: view.h / 2 };
        if (act === 'close') close();
        else if (act === 'in') setZoom(zoomAtPoint(zs, zs.zoom * ZOOM_STEP, centre, content, view));
        else if (act === 'out') setZoom(zoomAtPoint(zs, zs.zoom / ZOOM_STEP, centre, content, view));
        else if (act === 'reset') reset();
      } catch (e) { /* ignore */ }
    });
    overlay.addEventListener('keydown', onOverlayKey);
    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerup', onPointerUp);
    stage.addEventListener('pointercancel', onPointerUp);
    stage.addEventListener('wheel', function (ev) {
      try {
        ev.preventDefault();
        var p = stagePoint(ev);
        var factor = ev.deltaY < 0 ? 1.15 : 1 / 1.15;
        setZoom(zoomAtPoint(zs, zs.zoom * factor, p, content, view));
      } catch (e) { /* ignore */ }
    }, { passive: false });
    stage.addEventListener('dblclick', function (ev) {
      try { toggleZoom(stagePoint(ev)); } catch (e) { /* ignore */ }
    });
  }

  function stagePoint(ev) {
    var r = stage.getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  }
  function render() {
    canvas.style.width = content.w + 'px';
    canvas.style.height = content.h + 'px';
    canvas.style.transform =
      'translate(' + zs.x + 'px,' + zs.y + 'px) scale(' + zs.zoom + ')';
    if (pctEl) pctEl.textContent = Math.round(zs.zoom * 100) + '%';
  }
  function setZoom(next) {
    var pan = clampPan(next, next.zoom, content, view);
    zs = { zoom: clampZoom(next.zoom), x: pan.x, y: pan.y };
    render();
  }
  function reset() {
    var pan = centrePan(1, content, view);
    zs = { zoom: 1, x: pan.x, y: pan.y };
    render();
  }
  function toggleZoom(p) {
    if (zs.zoom > 1.01) reset();
    else setZoom(zoomAtPoint(zs, 2.5, p, content, view));
  }
  function refit() {
    view = { w: stage.clientWidth || win.innerWidth || 0,
             h: stage.clientHeight || win.innerHeight || 0 };
    content = fitSize(nat.w, nat.h, view.w, view.h, 8);
    setZoom(zs);
  }

  function pointerList() {
    return Object.keys(pointers).map(function (k) { return pointers[k]; });
  }
  function onPointerDown(ev) {
    try {
      stage.setPointerCapture && stage.setPointerCapture(ev.pointerId);
      pointers[ev.pointerId] = stagePoint(ev);
      var pts = pointerList();
      if (pts.length === 2) {
        gesture = { startDist: pointDist(pts[0], pts[1]), startZoom: zs.zoom,
                    startState: { zoom: zs.zoom, x: zs.x, y: zs.y },
                    startMid: pointMid(pts[0], pts[1]), lastMid: pointMid(pts[0], pts[1]) };
      } else if (pts.length === 1) {
        gesture = { lastMid: pts[0], moved: 0, t: Date.now() };
        var now = Date.now();
        if (now - lastTap.t < 320 && pointDist(pts[0], lastTap) < 40 &&
            ev.pointerType === 'touch') {
          toggleZoom(pts[0]);
          lastTap.t = 0;
        } else {
          lastTap = { t: now, x: pts[0].x, y: pts[0].y };
        }
      }
    } catch (e) { /* ignore */ }
  }
  function onPointerMove(ev) {
    try {
      if (!pointers[ev.pointerId] || !gesture) return;
      pointers[ev.pointerId] = stagePoint(ev);
      var pts = pointerList();
      if (pts.length >= 2 && gesture.startDist) {
        var mid = pointMid(pts[0], pts[1]);
        var z = pinchZoom(gesture.startZoom, gesture.startDist,
                          pointDist(pts[0], pts[1]));
        /* zoom around the gesture-start midpoint, then follow midpoint drift */
        var next = zoomAtPoint(gesture.startState, z, gesture.startMid, content, view);
        next.x += mid.x - gesture.startMid.x;
        next.y += mid.y - gesture.startMid.y;
        setZoom(next);
      } else if (pts.length === 1) {
        var dx = pts[0].x - gesture.lastMid.x;
        var dy = pts[0].y - gesture.lastMid.y;
        gesture.moved = (gesture.moved || 0) + Math.abs(dx) + Math.abs(dy);
        gesture.lastMid = pts[0];
        if (zs.zoom > 1) setZoom({ zoom: zs.zoom, x: zs.x + dx, y: zs.y + dy });
      }
    } catch (e) { /* ignore */ }
  }
  function onPointerUp(ev) {
    try {
      delete pointers[ev.pointerId];
      var pts = pointerList();
      if (pts.length === 1) gesture = { lastMid: pts[0], moved: 0, t: Date.now() };
      else if (!pts.length) gesture = null;
    } catch (e) { /* ignore */ }
  }

  function onOverlayKey(ev) {
    try {
      var centre = { x: view.w / 2, y: view.h / 2 };
      if (ev.key === 'Escape') { ev.preventDefault(); close(); }
      else if (ev.key === '+' || ev.key === '=') {
        ev.preventDefault();
        setZoom(zoomAtPoint(zs, zs.zoom * ZOOM_STEP, centre, content, view));
      } else if (ev.key === '-' || ev.key === '_') {
        ev.preventDefault();
        setZoom(zoomAtPoint(zs, zs.zoom / ZOOM_STEP, centre, content, view));
      } else if (ev.key === '0') { ev.preventDefault(); reset(); }
      else if (ev.key.indexOf('Arrow') === 0) {
        ev.preventDefault();
        var step = 48;
        var dx = ev.key === 'ArrowLeft' ? step : ev.key === 'ArrowRight' ? -step : 0;
        var dy = ev.key === 'ArrowUp' ? step : ev.key === 'ArrowDown' ? -step : 0;
        setZoom({ zoom: zs.zoom, x: zs.x + dx, y: zs.y + dy });
      } else if (ev.key === 'Tab') {
        /* simple focus trap among the overlay buttons */
        var btns = Array.prototype.slice.call(overlay.querySelectorAll('button'));
        if (!btns.length) return;
        var i = btns.indexOf(doc.activeElement);
        ev.preventDefault();
        var next = ev.shiftKey
          ? btns[(i <= 0 ? btns.length : i) - 1]
          : btns[(i + 1) % btns.length];
        next.focus();
      }
    } catch (e) { /* ignore */ }
  }

  function naturalSize(svg) {
    try {
      var vb = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
      if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) return { w: vb[2], h: vb[3] };
      var r = svg.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return { w: r.width, h: r.height };
    } catch (e) { /* fall through */ }
    return { w: 760, h: 430 };
  }

  function open(svg) {
    if (!overlay) build();
    st.returnFocus = (doc.activeElement && doc.activeElement !== doc.body)
      ? doc.activeElement : svg;
    nat = naturalSize(svg);
    var label = (svg.getAttribute('aria-label') || 'Diagram')
      .replace(/\s*—\s*tap or press Enter to zoom\s*$/i, '');
    titleEl.textContent = label;
    overlay.setAttribute('aria-label', 'Diagram zoom: ' + label);
    var clone = svg.cloneNode(true);
    clone.removeAttribute('id');
    clone.removeAttribute('tabindex');
    clone.removeAttribute('data-p14-zoom');
    if (clone.classList) clone.classList.remove('p14-zoomable');
    Array.prototype.forEach.call(clone.querySelectorAll('[id]'), function (n) {
      n.removeAttribute('id');
    });
    canvas.innerHTML = '';
    canvas.appendChild(clone);
    overlay.hidden = false;
    if (doc.body.classList) doc.body.classList.add('p14-lock');
    zs = { zoom: 1, x: 0, y: 0 };
    refit(); reset();
    var closeBtn = overlay.querySelector('[data-p14-act="close"]');
    if (closeBtn) closeBtn.focus();
    st.zoomOpen = true;
  }

  function close() {
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    canvas.innerHTML = '';
    pointers = {}; gesture = null;
    if (doc.body.classList) doc.body.classList.remove('p14-lock');
    st.zoomOpen = false;
    var back = st.returnFocus;
    st.returnFocus = null;
    try {
      if (back && doc.contains(back) && back.focus) back.focus();
      else {
        var tab = doc.querySelector('[data-tab="diagrams"]');
        if (tab) tab.focus();
      }
    } catch (e) { /* ignore */ }
  }

  st.openDiagramZoom = function (svg) { try { open(svg); } catch (e) {} };
  st.closeDiagramZoom = function () { try { close(); } catch (e) {} };
  st.onResize = function () {
    try { if (overlay && !overlay.hidden) refit(); } catch (e) { /* ignore */ }
  };
  win.addEventListener('resize', st.onResize);
  win.addEventListener('orientationchange', st.onResize);

  st.onDiagramClick = function (ev) {
    try {
      if (overlay && !overlay.hidden) return;
      var t = ev.target;
      if (!t || !t.closest) return;
      if (t.closest('a,button')) return;
      var svg = t.closest('#tab-diagrams svg');
      if (svg) open(svg);
    } catch (e) { /* ignore */ }
  };
  st.onDiagramKey = function (ev) {
    try {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      var t = ev.target;
      if (!t || !t.closest) return;
      var svg = t.closest('#tab-diagrams svg[data-p14-zoom="1"]');
      if (!svg || t !== svg) return;
      ev.preventDefault();
      open(svg);
    } catch (e) { /* ignore */ }
  };
  doc.addEventListener('click', st.onDiagramClick);
  doc.addEventListener('keydown', st.onDiagramKey);
}

/* ---------------- init (idempotent) ---------------- */

function scanAll(doc, win) {
  try { wrapTables(doc); } catch (e) { /* feature-isolated */ }
  try { enhanceDiagrams(doc); } catch (e) { /* feature-isolated */ }
  try { enhanceFileLabels(doc, win); } catch (e) { /* feature-isolated */ }
}

function initPolish14(opts) {
  if (state) return state.handle;                 /* idempotent */
  opts = opts || {};
  var doc = opts.document || (typeof document !== 'undefined' ? document : null);
  var win = opts.window || (typeof window !== 'undefined' ? window : null);
  if (!doc || !win || !doc.body) return null;      /* Node / not ready */
  var st = { applyingHash: false, zoomOpen: false, returnFocus: null };
  state = st;
  try { ensureStyles(doc); } catch (e) { /* features still work unstyled-ish */ }
  try { initHashRouting(doc, win, st); } catch (e) { /* isolated */ }
  try { initDiagramZoom(doc, win, st); } catch (e) { /* isolated */ }
  scanAll(doc, win);
  /* Diagrams/tables/file inputs are re-rendered dynamically (diagram
     select, fitment render, async results) — keep enhancing new nodes.
     Scans are idempotent, so our own wrapping mutations terminate. */
  try {
    if (typeof MutationObserver !== 'undefined') {
      var queued = false;
      st.observer = new MutationObserver(function () {
        if (queued) return;
        queued = true;
        var run = function () { queued = false; scanAll(doc, win); };
        if (win.requestAnimationFrame) win.requestAnimationFrame(run);
        else setTimeout(run, 50);
      });
      st.observer.observe(doc.body, { childList: true, subtree: true });
    }
  } catch (e) { /* static scan already done */ }
  st.handle = {
    refresh: function () { scanAll(doc, win); },
    applyHash: function () { return st.applyHash ? st.applyHash() : false; },
    openDiagramZoom: function (svg) { if (st.openDiagramZoom) st.openDiagramZoom(svg); },
    closeDiagramZoom: function () { if (st.closeDiagramZoom) st.closeDiagramZoom(); },
    destroy: function () { destroy(doc, win); }
  };
  return st.handle;
}

function destroy(doc, win) {
  if (!state) return;
  var st = state;
  state = null;
  try { if (st.observer) st.observer.disconnect(); } catch (e) {}
  try { if (st.closeDiagramZoom) st.closeDiagramZoom(); } catch (e) {}
  try {
    if (st.onTabClick) doc.removeEventListener('click', st.onTabClick);
    if (st.onDiagramClick) doc.removeEventListener('click', st.onDiagramClick);
    if (st.onDiagramKey) doc.removeEventListener('keydown', st.onDiagramKey);
    if (st.onHashChange) {
      win.removeEventListener('hashchange', st.onHashChange);
      win.removeEventListener('popstate', st.onHashChange);
    }
    if (st.onResize) {
      win.removeEventListener('resize', st.onResize);
      win.removeEventListener('orientationchange', st.onResize);
    }
    var overlay = doc.querySelector('.p14-overlay');
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    var style = doc.getElementById('p14-style');
    if (style && style.parentNode) style.parentNode.removeChild(style);
    if (doc.body.classList) doc.body.classList.remove('p14-lock');
  } catch (e) { /* ignore */ }
}

var api = {
  MIN_ZOOM: MIN_ZOOM, MAX_ZOOM: MAX_ZOOM, ZOOM_STEP: ZOOM_STEP,
  TABLE_MIN_COLS: TABLE_MIN_COLS, CSS: CSS,
  isTabId: isTabId, parseTabHash: parseTabHash, buildTabHash: buildTabHash,
  clampZoom: clampZoom, fitSize: fitSize, clampPan: clampPan,
  centrePan: centrePan, zoomAtPoint: zoomAtPoint, pinchZoom: pinchZoom,
  pointDist: pointDist, pointMid: pointMid,
  tableColumnCount: tableColumnCount, shouldWrapTable: shouldWrapTable,
  tableMinWidth: tableMinWidth,
  ensureStyles: ensureStyles, wrapTables: wrapTables,
  enhanceDiagrams: enhanceDiagrams, enhanceFileLabels: enhanceFileLabels,
  initPolish14: initPolish14, init: initPolish14
};
if (typeof window !== 'undefined') window.MecanoPolish14 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

/* Auto-init in the browser (explicit initPolish14() call stays safe and
   idempotent); never in Node. */
if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      try { initPolish14(); } catch (e) { /* isolated */ }
    });
  } else {
    try { initPolish14(); } catch (e) { /* isolated */ }
  }
}
})();
