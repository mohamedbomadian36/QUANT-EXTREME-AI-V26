'use strict';
/* MecanoData pwa16 (v16) — offline PWA shell, install + update UI.
   Registers sw.js (same folder). The shell precaches HTML/CSS/JS only;
   live APIs are never cached by the worker, so offline lookups fail
   honestly instead of serving stale data. Garage/dossier data stays in
   localStorage on this device; nothing is sent anywhere by this module.
   Pure helpers first (Node-tested); DOM code is defensive. */
(function () {

var SHELL_CACHE = 'mecano-shell-v16';

/* What works with no signal once the shell is cached — stated in the UI
   so nobody expects live RDW/NHTSA data offline. */
var OFFLINE_WORKS = [
  '📴 DTC offline library (398 generic codes)',
  '🩺 Guided diagnostics (both Diagnose tabs)',
  '🧩 Diagrams / fuse templates (generic, not OEM)',
  '📐 Mechanic data, ⚡ Electric/EV guides & calculators',
  '💡 Bulbs/battery fitment, 📟 PID formulas',
  '🧰 Garage cars, job cards, estimates (saved on this device)',
  '🗂️ Dossier, maintenance-due tracker, backup export'
];
var OFFLINE_NEEDS_NET = [
  '🇳🇱 Plate NL / APK / recalls (RDW live)',
  '🔢 VIN decode, vehicle & catalog search (NHTSA / AutoTools live)',
  '⚠️ DTC live lookup, 🔩 torque, 🛢️ oil (AutoTools live)',
  '⛽ Fuel prices, 📍 Nearby, currency, weather (live sources)'
];

function isStandalone(win) {
  if (!win) return false;
  try {
    if (win.matchMedia && win.matchMedia('(display-mode: standalone)').matches) return true;
  } catch (e) {}
  return !!(win.navigator && win.navigator.standalone === true); /* iOS */
}
function isIos(nav) {
  if (!nav) return false;
  var ua = String(nav.userAgent || '');
  return /iphone|ipad|ipod/i.test(ua) ||
    (nav.platform === 'MacIntel' && (nav.maxTouchPoints || 0) > 1);
}
function fmtBytes(n) {
  if (typeof n !== 'number' || !isFinite(n) || n < 0) return '—';
  if (n < 1024) return Math.round(n) + ' B';
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}
/* status: {supported, registered, controlled, waiting, standalone, ios, installable} */
function statusText(s) {
  s = s || {};
  if (!s.supported) return '⚠️ This browser has no service-worker support — MecanoData works online, but the offline shell cannot be saved here.';
  if (s.waiting) return '🆕 A new MecanoData version is downloaded and waiting. Tap “Update now” to switch (your garage data stays).';
  if (s.controlled) return '✅ Offline shell active (' + SHELL_CACHE + '). Offline tabs below open with no signal; live lookups still need internet and are never served stale.';
  if (s.registered) return '⏳ Offline shell saved. Reload once (or reopen the app) and it will be active.';
  return '⏳ Saving the offline shell… keep this page open a few seconds with internet.';
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

var state = { supported: false, registered: false, controlled: false,
  waiting: false, standalone: false, ios: false, installable: false };
var deferredPrompt = null;
var waitingWorker = null;
var reloading = false;
var rootEl = null;

function render() {
  if (!rootEl) return;
  var installBtn = '';
  if (state.standalone) {
    installBtn = '<p class="muted">📱 Installed — you are running the app version.</p>';
  } else if (state.installable) {
    installBtn = '<div class="btnrow"><button type="button" id="pwaInstall" class="primary">📲 Install MecanoData on this phone</button></div>';
  } else if (state.ios) {
    installBtn = '<p class="muted">📲 iPhone/iPad: tap <strong>Share</strong> → <strong>Add to Home Screen</strong> to install. Then it opens full-screen and offline tabs work with no signal.</p>';
  } else {
    installBtn = '<p class="muted">📲 To install: browser menu → <strong>Install app / Add to Home screen</strong> (appears after the offline shell is saved; needs HTTPS).</p>';
  }
  var updateBtn = state.waiting
    ? '<div class="btnrow"><button type="button" id="pwaUpdate" class="primary">🆕 Update now</button></div>' : '';
  rootEl.innerHTML =
    '<div class="card"><h3>📱 App &amp; offline shell — v16</h3>' +
    '<p id="pwaStatus" aria-live="polite">' + esc(statusText(state)) + '</p>' +
    updateBtn + installBtn +
    '<div class="btnrow"><button type="button" id="pwaCheck">🔄 Check for update</button>' +
    '<button type="button" id="pwaPersist">💾 Protect saved data from auto-cleanup</button></div>' +
    '<p class="muted" id="pwaStorage"></p></div>' +
    '<div class="card"><h3>✅ Works offline (after one online open)</h3><ul>' +
    OFFLINE_WORKS.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
    '<h3>🌐 Needs internet (never faked from cache)</h3><ul>' +
    OFFLINE_NEEDS_NET.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
    '<p class="muted">Live APIs (RDW, NHTSA, AutoTools…) are never cached, so an offline lookup fails honestly instead of showing old plate/recall data as live. ' +
    'Garage cars, job cards and dossier data live only in this browser — export a backup (🗂️ Dossier tab) before changing phone or clearing site data. ' +
    'Generic diagrams/codes are templates, <strong>not OEM data</strong>.</p></div>';

  var ib = rootEl.querySelector('#pwaInstall');
  if (ib) ib.addEventListener('click', function () {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    if (deferredPrompt.userChoice) deferredPrompt.userChoice.then(function () {
      deferredPrompt = null; state.installable = false; render();
    });
  });
  var ub = rootEl.querySelector('#pwaUpdate');
  if (ub) ub.addEventListener('click', function () {
    if (waitingWorker) waitingWorker.postMessage({ type: 'SKIP_WAITING' });
  });
  var cb = rootEl.querySelector('#pwaCheck');
  if (cb) cb.addEventListener('click', function () {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (reg) return reg.update();
    }).then(function () { refreshStorage('Checked just now. '); })
      .catch(function () { refreshStorage('Update check failed (offline?). '); });
  });
  var pb = rootEl.querySelector('#pwaPersist');
  if (pb) pb.addEventListener('click', function () {
    if (!(navigator.storage && navigator.storage.persist)) {
      refreshStorage('This browser cannot promise persistent storage. '); return;
    }
    navigator.storage.persist().then(function (granted) {
      refreshStorage(granted ? 'Persistent storage granted. ' :
        'Browser did not grant persistent storage — keep backups exported. ');
    }).catch(function () { refreshStorage('Persistent-storage request failed. '); });
  });
  refreshStorage('');
}

function refreshStorage(prefix) {
  if (!rootEl) return;
  var el = rootEl.querySelector('#pwaStorage');
  if (!el) return;
  if (!(navigator.storage && navigator.storage.estimate)) {
    el.textContent = (prefix || '') + 'Storage estimate not available in this browser.';
    return;
  }
  navigator.storage.estimate().then(function (est) {
    var persisted = (navigator.storage.persisted)
      ? navigator.storage.persisted() : Promise.resolve(false);
    return persisted.then(function (p) {
      el.textContent = (prefix || '') + 'Saved on this device: ~' + fmtBytes(est.usage || 0) +
        (est.quota ? ' of ~' + fmtBytes(est.quota) : '') +
        (p ? ' · persistent ✓' : ' · not persistent yet (browser may clean up under storage pressure)');
    });
  }).catch(function () { el.textContent = (prefix || '') + 'Storage estimate failed.'; });
}

function watchRegistration(reg) {
  function noteWaiting() {
    if (reg.waiting && navigator.serviceWorker.controller) {
      waitingWorker = reg.waiting; state.waiting = true; render();
    }
  }
  noteWaiting();
  reg.addEventListener('updatefound', function () {
    var nw = reg.installing;
    if (!nw) return;
    nw.addEventListener('statechange', function () {
      if (nw.state === 'installed') {
        if (navigator.serviceWorker.controller) { noteWaiting(); }
        else { state.registered = true; render(); } /* first install: offline ready */
      }
    });
  });
}

function initPwa16(el) {
  rootEl = el || null;
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
  state.standalone = isStandalone(window);
  state.ios = isIos(navigator);
  state.supported = 'serviceWorker' in navigator;
  render();
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferredPrompt = e; state.installable = true; render();
  });
  window.addEventListener('appinstalled', function () {
    deferredPrompt = null; state.installable = false; state.standalone = true; render();
  });
  if (!state.supported) return;
  state.controlled = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (reloading) return;
    /* Only auto-reload when the user accepted an update (waitingWorker set);
       first-install claim must not yank the page away mid-work. */
    if (waitingWorker) { reloading = true; window.location.reload(); return; }
    state.controlled = true; state.registered = true; render();
  });
  /* file:// or plain-http LAN previews cannot register a worker — say so
     via statusText (supported stays true but registration rejects). */
  navigator.serviceWorker.register('sw.js').then(function (reg) {
    state.registered = true;
    state.controlled = !!navigator.serviceWorker.controller;
    watchRegistration(reg);
    render();
  }).catch(function () {
    state.supported = false; render();
  });
}

function renderPwa16(el) { initPwa16(el); }

var api = { renderPwa16: renderPwa16, initPwa16: initPwa16,
  isStandalone: isStandalone, isIos: isIos, fmtBytes: fmtBytes,
  statusText: statusText, OFFLINE_WORKS: OFFLINE_WORKS,
  OFFLINE_NEEDS_NET: OFFLINE_NEEDS_NET, SHELL_CACHE: SHELL_CACHE };
if (typeof window !== 'undefined') window.MecanoPwa16 = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;

})();
