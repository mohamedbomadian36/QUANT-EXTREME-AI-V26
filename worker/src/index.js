// QUANT EXTREME AI V67 — email OTP auth, profile/portfolio, robot trade email alerts (Cloudflare Workers, free tier)
// Secrets (never in code): RESEND_API_KEY, OTP_PEPPER, CMC_API_KEY  -> wrangler secret put
// Vars: RESEND_FROM_EMAIL, ALLOWED_ORIGIN (optional override)
// KV binding: OTP_KV

const ALLOWED_ORIGINS = new Set([
  'https://mohamedbomadian36.github.io',
  'https://quant-extreme.pages.dev',
  'http://localhost:8000',
  'http://127.0.0.1:8000',
]);

const OTP_TTL_SECONDS = 10 * 60; // code valid 10 minutes
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days
const MAX_REQUESTS_PER_HOUR = 5; // per email
const MAX_VERIFY_ATTEMPTS = 5; // per code
const MAX_TRADE_ALERTS_PER_HOUR = 20; // per email
const MAX_PRICE_ALERTS_PER_HOUR = 20; // per email
const MAX_PRICE_ALERTS = 20; // stored per account
const SYMBOLS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'ADAUSDT', 'DOGEUSDT', 'SHIBUSDT'];

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const extra = env.ALLOWED_ORIGIN ? env.ALLOWED_ORIGIN.split(',').map((s) => s.trim()) : [];
  const allowed = ALLOWED_ORIGINS.has(origin) || extra.includes(origin);
  return {
    'Access-Control-Allow-Origin': allowed ? origin : 'https://mohamedbomadian36.github.io',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function json(request, env, status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(request, env) },
  });
}

const enc = new TextEncoder();
const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const b64url = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return toHex(await crypto.subtle.sign('HMAC', key, enc.encode(message)));
}

async function hmacB64url(secret, message) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(message)));
}

// Constant-time-ish comparison for equal-length hex strings.
function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function normalizeEmail(raw) {
  if (typeof raw !== 'string') return null;
  const email = raw.trim().toLowerCase();
  // Basic shape check only; delivery is the real verification.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) return null;
  return email;
}

function generateCode() {
  const n = new Uint32Array(1);
  crypto.getRandomValues(n);
  return String(n[0] % 1_000_000).padStart(6, '0');
}

async function sendOtpEmail(env, email, code) {
  const from = env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: `QUANT EXTREME AI <${from}>`,
      to: [email],
      subject: `${code} is your QUANT EXTREME AI login code`,
      text: `Your QUANT EXTREME AI login code is: ${code}\n\nIt expires in 10 minutes. If you did not request it, ignore this email.`,
      html: `<p>Your <b>QUANT EXTREME AI</b> login code is:</p><p style="font-size:28px;letter-spacing:4px"><b>${code}</b></p><p>It expires in 10 minutes. If you did not request it, ignore this email.</p>`,
    }),
  });
  return res.ok;
}

const escapeHtml = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
async function sendResendEmail(env, email, subject, text, html) {
  const from = env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: `QUANT EXTREME AI V67 <${from}>`, to: [email], subject, text, html }),
  });
  return res.ok;
}

async function requestOtp(request, env) {
  let body;
  try { body = await request.json(); } catch { return json(request, env, 400, { error: 'Invalid JSON' }); }
  const email = normalizeEmail(body.email);
  if (!email) return json(request, env, 400, { error: 'Enter a valid email address.' });
  if (!env.RESEND_API_KEY || !env.OTP_PEPPER) return json(request, env, 500, { error: 'Server not configured.' });

  // Basic rate limit: max N code requests per email per hour (KV counter).
  const rlKey = `rl:${email}`;
  const count = Number((await env.OTP_KV.get(rlKey)) || 0);
  if (count >= MAX_REQUESTS_PER_HOUR) {
    return json(request, env, 429, { error: 'Too many codes requested. Try again later.' });
  }
  await env.OTP_KV.put(rlKey, String(count + 1), { expirationTtl: 3600 });

  const code = generateCode();
  const hash = await hmacHex(env.OTP_PEPPER, `${email}:${code}`);
  await env.OTP_KV.put(`otp:${email}`, JSON.stringify({ hash, attempts: 0 }), {
    expirationTtl: OTP_TTL_SECONDS,
  });

  const sent = await sendOtpEmail(env, email, code);
  if (!sent) {
    await env.OTP_KV.delete(`otp:${email}`);
    return json(request, env, 502, { error: 'Could not send the email. Check the sender setup and try again.' });
  }
  // Never return the code in the response.
  return json(request, env, 200, { ok: true, message: 'Code sent. Check your email.' });
}

async function makeSessionToken(env, email) {
  const payload = b64url(enc.encode(JSON.stringify({
    sub: email,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  })));
  const sig = await hmacB64url(env.OTP_PEPPER, payload);
  return `${payload}.${sig}`;
}

// Exported for tests / future protected routes.
export async function verifySessionToken(env, token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = await hmacB64url(env.OTP_PEPPER, payload);
  if (!safeEqual(sig, expected)) return null;
  try {
    const data = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    if (!data.sub || data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch { return null; }
}

async function verifyOtp(request, env) {
  let body;
  try { body = await request.json(); } catch { return json(request, env, 400, { error: 'Invalid JSON' }); }
  const email = normalizeEmail(body.email);
  const code = typeof body.code === 'string' ? body.code.trim() : '';
  if (!email || !/^\d{6}$/.test(code)) return json(request, env, 400, { error: 'Enter your email and the 6-digit code.' });
  if (!env.OTP_PEPPER) return json(request, env, 500, { error: 'Server not configured.' });

  const raw = await env.OTP_KV.get(`otp:${email}`);
  if (!raw) return json(request, env, 400, { error: 'Code expired or not requested. Request a new code.' });
  const record = JSON.parse(raw);

  const hash = await hmacHex(env.OTP_PEPPER, `${email}:${code}`);
  if (!safeEqual(hash, record.hash)) {
    const attempts = (record.attempts || 0) + 1;
    if (attempts >= MAX_VERIFY_ATTEMPTS) {
      await env.OTP_KV.delete(`otp:${email}`);
      return json(request, env, 429, { error: 'Too many wrong attempts. Request a new code.' });
    }
    await env.OTP_KV.put(`otp:${email}`, JSON.stringify({ ...record, attempts }), {
      expirationTtl: OTP_TTL_SECONDS,
    });
    return json(request, env, 401, { error: 'Wrong code. Try again.' });
  }

  await env.OTP_KV.delete(`otp:${email}`); // one-time use
  const token = await makeSessionToken(env, email);
  return json(request, env, 200, { ok: true, token, email, expiresIn: SESSION_TTL_SECONDS });
}

// ---- Authenticated profile + paper portfolio (KV, per user) ----
const DEFAULT_PROFILE = { username: '', name: '', phone: '', country: '', avatar: '', leaderboardOptIn: false, copyTarget: '', copyEnabled: false };
const STARTING_BALANCE_USD = 10000; // every new account starts with $10,000 paper balance
const zeroSymbols = () => Object.fromEntries(SYMBOLS.map((sym) => [sym, 0]));
const DEFAULT_PORTFOLIO = { cash: STARTING_BALANCE_USD, startingBalance: STARTING_BALANCE_USD, positions: zeroSymbols(), entries: zeroSymbols(), trades: [], equity: [], robot: { on: false, amount: 100, stopLoss: 2, takeProfit: 4, maxPositions: 1, assets: 'BOTH', emailAlerts: false, soundAlerts: false, leverage: 1, cooldownMin: 15, sizingMode: 'fixed', sizePct: 2, dcaEnabled: false, requireConfirmation: true, trailingStopEnabled: false, trailingStopPct: 1.5, maxDrawdownPct: 10, dailyTradeLimit: 5, minRiskReward: 1.5, emergencyStop: false }, margins: zeroSymbols(), leverageBy: zeroSymbols(), robotLog: [], priceAlerts: [], risk: { riskPct: 1, stopDistancePct: 2, maxDailyLoss: 200, maxDailyLossEnabled: true }, peakValue: STARTING_BALANCE_USD, trailingPeaks: zeroSymbols(), lab: { whaleThresholdUsd: 50000, whaleMultiplier: 8, ensembleWeights: null, ensembleStats: null, ensembleSamples: 0, ensembleTrainedAt: 0 }, qex: { points: 0, lifetimeEarned: 0, lifetimeSpent: 0, awardedIds: [] }, nfts: { ownedIds: [], mintedAt: {} }, v67: { strategies: [], following: [], achievements: {}, drawings: [], paperAccounts: [{ id: 'main', name: 'Main', snapshot: null }], activePaperAccount: 'main' } };

async function requireAuth(request, env) {
  if (!env.OTP_PEPPER) return null;
  const header = request.headers.get('Authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) return null;
  const session = await verifySessionToken(env, token);
  return session ? session.sub : null;
}

const cleanText = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
// Username: 3-20 chars, letters/numbers/underscore. Empty = not set yet.
const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/;
// Avatar: small data-URL image (frontend resizes to 256px JPEG), capped ~100KB.
const MAX_AVATAR_CHARS = 140000; // base64 data URL length (~100KB binary)
const AVATAR_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
function sanitizeProfile(body) {
  if (!body || typeof body !== 'object') return null;
  const username = cleanText(body.username, 20);
  if (username !== '' && !USERNAME_RE.test(username)) return null;
  const avatar = typeof body.avatar === 'string' ? body.avatar.trim() : '';
  if (avatar !== '' && (avatar.length > MAX_AVATAR_CHARS || !AVATAR_RE.test(avatar))) return null;
  const copyTarget = cleanText(body.copyTarget, 20);
  if (copyTarget !== '' && !USERNAME_RE.test(copyTarget)) return null;
  return {
    username,
    name: cleanText(body.name, 80),
    phone: cleanText(body.phone, 32),
    country: cleanText(body.country, 56),
    avatar,
    leaderboardOptIn: body.leaderboardOptIn === true,
    copyTarget,
    copyEnabled: body.copyEnabled === true && copyTarget !== '',
  };
}
const cleanAmount = (v) => (Number.isFinite(+v) && +v >= 0 ? +v : null);
function sanitizePortfolio(body) {
  if (!body || typeof body !== 'object') return null;
  const cash = cleanAmount(body.cash);
  if (cash === null) return null;
  const positions = zeroSymbols();
  if (body.positions && typeof body.positions === 'object') {
    for (const sym of Object.keys(positions)) {
      if (body.positions[sym] === undefined) continue;
      const v = cleanAmount(body.positions[sym]);
      if (v === null) return null;
      positions[sym] = v;
    }
  }
  const trades = [];
  if (Array.isArray(body.trades)) {
    for (const t of body.trades.slice(0, 100)) {
      if (!t || typeof t !== 'object') continue;
      const amount = cleanAmount(t.amount), price = cleanAmount(t.price);
      if (amount === null || price === null) continue;
      if (!SYMBOLS.includes(t.s)) continue;
      const tags = [];
      if (Array.isArray(t.tags)) {
        for (const tag of t.tags.slice(0, 20)) {
          if (tags.length >= 5) break;
          const clean = cleanText(tag, 24);
          if (clean && !tags.some((x) => x.toLowerCase() === clean.toLowerCase())) tags.push(clean);
        }
      }
      trades.push({
        id: cleanText(t.id, 40) || ('t' + trades.length),
        ts: Number.isFinite(+t.ts) && +t.ts > 0 ? Math.round(+t.ts) : 0,
        time: cleanText(t.time, 40),
        s: t.s,
        side: t.side === 'SELL' ? 'SELL' : 'BUY',
        amount, price,
        pnl: Number.isFinite(+t.pnl) && t.pnl !== null && t.pnl !== undefined ? Math.round(+t.pnl * 100) / 100 : null,
        source: t.source === 'robot' ? 'robot' : 'manual',
        note: cleanText(t.note, 280),
        tags,
        leverage: Math.min(5, Math.max(1, Math.round(+t.leverage) || 1)),
        notional: cleanAmount(t.notional) ?? amount,
        margin: cleanAmount(t.margin) ?? amount,
      });
    }
  }
  const entries = zeroSymbols();
  if (body.entries && typeof body.entries === 'object') {
    for (const sym of Object.keys(entries)) {
      if (body.entries[sym] === undefined) continue;
      const v = cleanAmount(body.entries[sym]);
      if (v === null) return null;
      entries[sym] = v;
    }
  }
  const margins = zeroSymbols();
  if (body.margins && typeof body.margins === 'object') {
    for (const sym of Object.keys(margins)) {
      if (body.margins[sym] === undefined) continue;
      const v = cleanAmount(body.margins[sym]);
      if (v === null) return null;
      margins[sym] = v;
    }
  }
  const leverageBy = zeroSymbols();
  if (body.leverageBy && typeof body.leverageBy === 'object') {
    for (const sym of Object.keys(leverageBy)) {
      if (body.leverageBy[sym] === undefined) continue;
      leverageBy[sym] = Math.min(5, Math.max(0, Math.round(+body.leverageBy[sym]) || 0));
    }
  }
  const clamp = (v, lo, hi, dflt) => (Number.isFinite(+v) ? Math.min(hi, Math.max(lo, +v)) : dflt);
  const rb = body.robot && typeof body.robot === 'object' ? body.robot : {};
  const robot = {
    on: rb.on === true,
    amount: clamp(rb.amount, 10, 100000, 100),
    stopLoss: clamp(rb.stopLoss, 0.1, 90, 2),
    takeProfit: clamp(rb.takeProfit, 0.1, 500, 4),
    maxPositions: Math.round(clamp(rb.maxPositions, 1, 8, 1)),
    assets: ['ALL', 'BOTH', ...SYMBOLS].includes(rb.assets) ? rb.assets : 'BOTH',
    emailAlerts: rb.emailAlerts === true,
    soundAlerts: rb.soundAlerts === true,
    leverage: Math.round(clamp(rb.leverage, 1, 5, 1)),
    cooldownMin: Math.round(clamp(rb.cooldownMin, 15, 30, 15)),
    sizingMode: rb.sizingMode === 'percent' ? 'percent' : 'fixed',
    sizePct: clamp(rb.sizePct, 0.1, 100, 2),
    dcaEnabled: rb.dcaEnabled === true,
    requireConfirmation: rb.requireConfirmation !== false,
    trailingStopEnabled: rb.trailingStopEnabled === true,
    trailingStopPct: clamp(rb.trailingStopPct, 0.1, 50, 1.5),
    maxDrawdownPct: clamp(rb.maxDrawdownPct, 0.5, 90, 10),
    dailyTradeLimit: Math.round(clamp(rb.dailyTradeLimit, 1, 100, 5)),
    minRiskReward: clamp(rb.minRiskReward, 0, 10, 1.5),
    emergencyStop: rb.emergencyStop === true,
  };
  const robotLog = Array.isArray(body.robotLog)
    ? body.robotLog.slice(0, 50).filter((x) => typeof x === 'string').map((x) => x.slice(0, 200))
    : [];
  const equity = Array.isArray(body.equity)
    ? body.equity.slice(-200).filter((pt) => pt && Number.isFinite(+pt.v) && +pt.v >= 0)
        .map((pt) => ({ t: Number.isFinite(+pt.t) ? +pt.t : 0, v: Math.round(+pt.v * 100) / 100 }))
    : [];
  const priceAlerts = [];
  if (Array.isArray(body.priceAlerts)) {
    for (const a of body.priceAlerts.slice(0, MAX_PRICE_ALERTS)) {
      if (!a || typeof a !== 'object' || !SYMBOLS.includes(a.symbol)) continue;
      const price = cleanAmount(a.price);
      if (price === null || price === 0) continue;
      if (a.condition !== 'above' && a.condition !== 'below') continue;
      priceAlerts.push({
        id: cleanText(a.id, 40) || ('pa' + priceAlerts.length),
        symbol: a.symbol, condition: a.condition, price,
        active: a.active !== false,
        createdAt: Number.isFinite(+a.createdAt) ? +a.createdAt : 0,
      });
    }
  }
  const rk = body.risk && typeof body.risk === 'object' ? body.risk : {};
  const risk = {
    riskPct: clamp(rk.riskPct, 0.1, 10, 1),
    stopDistancePct: clamp(rk.stopDistancePct, 0.1, 50, 2),
    maxDailyLoss: clamp(rk.maxDailyLoss, 10, 100000, 200),
    maxDailyLossEnabled: rk.maxDailyLossEnabled !== false,
  };
  const trailingPeaks = zeroSymbols();
  if (body.trailingPeaks && typeof body.trailingPeaks === 'object') {
    for (const sym of Object.keys(trailingPeaks)) trailingPeaks[sym] = cleanAmount(body.trailingPeaks[sym]) ?? 0;
  }
  const peakValue = cleanAmount(body.peakValue) ?? STARTING_BALANCE_USD;
  // V67 lab: whale settings + ensemble weights learned from backtest (paper only)
  const lb = body.lab && typeof body.lab === 'object' ? body.lab : {};
  const ENSEMBLE_KEYS = ['rsi', 'ema', 'macd', 'bollinger', 'adx', 'volume', 'momentum'];
  let ensembleWeights = null;
  if (lb.ensembleWeights && typeof lb.ensembleWeights === 'object') {
    const raw = ENSEMBLE_KEYS.map((k) => clamp(lb.ensembleWeights[k], 0, 1, 0));
    const sum = raw.reduce((x, y) => x + y, 0);
    if (sum > 0) { ensembleWeights = {}; ENSEMBLE_KEYS.forEach((k, i) => { ensembleWeights[k] = Math.round(raw[i] / sum * 10000) / 10000; }); }
  }
  let ensembleStats = null;
  if (lb.ensembleStats && typeof lb.ensembleStats === 'object') {
    ensembleStats = {};
    for (const k of ENSEMBLE_KEYS) {
      const st = lb.ensembleStats[k];
      if (st && typeof st === 'object') ensembleStats[k] = {
        samples: Math.round(clamp(st.samples, 0, 100000, 0)),
        hitRate: st.hitRate === null || st.hitRate === undefined ? null : clamp(st.hitRate, 0, 100, 0),
        avgSignedReturnPct: clamp(st.avgSignedReturnPct, -100, 100, 0),
        weight: clamp(st.weight, 0, 1, 0),
      };
    }
    if (!Object.keys(ensembleStats).length) ensembleStats = null;
  }
  const lab = {
    whaleThresholdUsd: clamp(lb.whaleThresholdUsd, 1000, 10000000, 50000),
    whaleMultiplier: clamp(lb.whaleMultiplier, 2, 50, 8),
    ensembleWeights, ensembleStats,
    ensembleSamples: Math.round(clamp(lb.ensembleSamples, 0, 100000, 0)),
    ensembleTrainedAt: Number.isFinite(+lb.ensembleTrainedAt) && +lb.ensembleTrainedAt > 0 ? Math.round(+lb.ensembleTrainedAt) : 0,
  };
  // V67 QEX paper points (not a real token) + simulated NFT collection (not on a blockchain)
  const qx = body.qex && typeof body.qex === 'object' ? body.qex : {};
  const awardedIds = [];
  if (Array.isArray(qx.awardedIds)) for (const id of qx.awardedIds.slice(0, 400)) {
    const clean = cleanText(id, 60);
    if (clean && !awardedIds.includes(clean)) awardedIds.push(clean);
    if (awardedIds.length >= 200) break;
  }
  const qex = {
    points: Math.round(clamp(qx.points, 0, 10000000, 0) * 100) / 100,
    lifetimeEarned: Math.round(clamp(qx.lifetimeEarned, 0, 10000000, 0) * 100) / 100,
    lifetimeSpent: Math.round(clamp(qx.lifetimeSpent, 0, 10000000, 0) * 100) / 100,
    awardedIds,
  };
  const nf = body.nfts && typeof body.nfts === 'object' ? body.nfts : {};
  const ownedIds = [];
  if (Array.isArray(nf.ownedIds)) for (const v of nf.ownedIds.slice(0, 777)) {
    const id = Math.round(+v);
    if (id >= 1 && id <= 777 && !ownedIds.includes(id)) ownedIds.push(id);
  }
  ownedIds.sort((x, y) => x - y);
  const mintedAt = {};
  if (nf.mintedAt && typeof nf.mintedAt === 'object') for (const id of ownedIds) {
    const ts = +nf.mintedAt[id];
    if (Number.isFinite(ts) && ts > 0) mintedAt[id] = Math.round(ts);
  }
  const nfts = { ownedIds, mintedAt };
  // V67: strategies, following, achievements, drawings, multi-account paper portfolios
  const v7 = body.v67 && typeof body.v67 === 'object' ? body.v67 : {};
  const INDICATORS = ['rsi', 'emaSpread', 'macd', 'change24', 'momentum10', 'price'];
  const strategies = [];
  if (Array.isArray(v7.strategies)) for (const s of v7.strategies.slice(0, 20)) {
    if (!s || typeof s !== 'object' || !SYMBOLS.includes(s.symbol)) continue;
    const conditions = [];
    if (Array.isArray(s.conditions)) for (const c of s.conditions.slice(0, 5)) {
      if (!c || !INDICATORS.includes(c.indicator) || !['<', '>', '<=', '>='].includes(c.op) || !Number.isFinite(+c.value)) continue;
      conditions.push({ indicator: c.indicator, op: c.op, value: Math.round(+c.value * 10000) / 10000 });
    }
    if (!conditions.length) continue;
    strategies.push({ id: cleanText(s.id, 40) || ('st' + strategies.length), name: cleanText(s.name, 40) || 'My strategy',
      symbol: s.symbol, action: ['BUY', 'SELL', 'ALERT'].includes(s.action) ? s.action : 'ALERT', conditions,
      createdAt: Number.isFinite(+s.createdAt) ? Math.round(+s.createdAt) : 0 });
  }
  const following = [];
  if (Array.isArray(v7.following)) for (const u of v7.following.slice(0, 50)) {
    const clean = cleanText(u, 40);
    if (clean && !following.includes(clean)) following.push(clean);
  }
  const achievements = {};
  if (v7.achievements && typeof v7.achievements === 'object') for (const k of Object.keys(v7.achievements).slice(0, 30)) {
    const ts = +v7.achievements[k];
    if (/^[a-z0-9-]{1,40}$/.test(k) && Number.isFinite(ts) && ts > 0) achievements[k] = Math.round(ts);
  }
  const drawings = [];
  if (Array.isArray(v7.drawings)) for (const d of v7.drawings.slice(0, 100)) {
    if (!d || !SYMBOLS.includes(d.symbol) || !['trendline', 'hline', 'measure'].includes(d.type)) continue;
    const y1 = cleanAmount(d.y1), y2 = cleanAmount(d.y2);
    if (y1 === null || y2 === null) continue;
    drawings.push({ id: cleanText(d.id, 40) || ('dr' + drawings.length), symbol: d.symbol, type: d.type,
      t1: Number.isFinite(+d.t1) ? Math.round(+d.t1) : 0, y1, t2: Number.isFinite(+d.t2) ? Math.round(+d.t2) : 0, y2 });
  }
  const cleanSnapshot = (snap) => {
    if (!snap || typeof snap !== 'object') return null;
    const map = (src) => { const out = zeroSymbols(); if (src && typeof src === 'object') for (const sym of SYMBOLS) out[sym] = cleanAmount(src[sym]) ?? 0; return out; };
    const snapTrades = [];
    if (Array.isArray(snap.trades)) for (const tr of snap.trades.slice(0, 100)) {
      if (!tr || !SYMBOLS.includes(tr.s)) continue;
      const amount = cleanAmount(tr.amount), price = cleanAmount(tr.price);
      if (amount === null || price === null) continue;
      snapTrades.push({ id: cleanText(tr.id, 40) || ('t' + snapTrades.length), ts: Number.isFinite(+tr.ts) ? Math.round(+tr.ts) : 0,
        time: cleanText(tr.time, 40), s: tr.s, side: tr.side === 'SELL' ? 'SELL' : 'BUY', amount, price,
        pnl: Number.isFinite(+tr.pnl) && tr.pnl !== null && tr.pnl !== undefined ? Math.round(+tr.pnl * 100) / 100 : null,
        source: tr.source === 'robot' ? 'robot' : 'manual', note: cleanText(tr.note, 280),
        tags: Array.isArray(tr.tags) ? tr.tags.slice(0, 5).map((x) => cleanText(x, 24)).filter(Boolean) : [],
        leverage: Math.min(5, Math.max(1, Math.round(+tr.leverage) || 1)), notional: cleanAmount(tr.notional) ?? amount, margin: cleanAmount(tr.margin) ?? amount });
    }
    return { cash: cleanAmount(snap.cash) ?? STARTING_BALANCE_USD, units: map(snap.units), entries: map(snap.entries),
      margins: map(snap.margins), leverageBy: map(snap.leverageBy), trades: snapTrades,
      equity: Array.isArray(snap.equity) ? snap.equity.slice(-200).filter((pt) => pt && Number.isFinite(+pt.v)).map((pt) => ({ t: +pt.t || 0, v: Math.round(+pt.v * 100) / 100 })) : [],
      peakValue: cleanAmount(snap.peakValue) ?? STARTING_BALANCE_USD };
  };
  let paperAccounts = [];
  if (Array.isArray(v7.paperAccounts)) for (const a of v7.paperAccounts.slice(0, 6)) {
    if (!a || typeof a !== 'object') continue;
    const id = cleanText(a.id, 40);
    if (!id || paperAccounts.some((x) => x.id === id)) continue;
    paperAccounts.push({ id, name: cleanText(a.name, 24) || 'Account', snapshot: cleanSnapshot(a.snapshot) });
  }
  if (!paperAccounts.length) paperAccounts = [{ id: 'main', name: 'Main', snapshot: null }];
  const activePaperAccount = paperAccounts.some((a) => a.id === v7.activePaperAccount) ? v7.activePaperAccount : paperAccounts[0].id;
  const v67 = { strategies, following, achievements, drawings, paperAccounts, activePaperAccount };
  return { cash, startingBalance: STARTING_BALANCE_USD, positions, entries, margins, leverageBy, trades, equity, robot, robotLog, priceAlerts, risk, peakValue, trailingPeaks, lab, qex, nfts, v67 };
}

async function loadJson(env, key, fallback) {
  try {
    const raw = await env.OTP_KV.get(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : { ...fallback };
  } catch { return { ...fallback }; }
}
const getProfile = (env, email) => loadJson(env, `profile:${email}`, DEFAULT_PROFILE);
const getPortfolio = async (env, email) => {
  const p = await loadJson(env, `portfolio:${email}`, DEFAULT_PORTFOLIO);
  return sanitizePortfolio(p) || { ...DEFAULT_PORTFOLIO };
};

async function handleMe(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  const [profile, portfolio] = await Promise.all([getProfile(env, email), getPortfolio(env, email)]);
  return json(request, env, 200, { ok: true, email, profile, portfolio });
}
async function handleGetProfile(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  return json(request, env, 200, { ok: true, email, profile: await getProfile(env, email) });
}
async function handlePutProfile(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  let body; try { body = await request.json(); } catch { return json(request, env, 400, { error: 'Invalid JSON' }); }
  const profile = sanitizeProfile(body);
  if (!profile) return json(request, env, 400, { error: 'Invalid profile. Username must be 3-20 characters (letters, numbers or underscore) and avatar must be a small image.' });
  // Username uniqueness via KV index username:<lowercase> -> email.
  const current = await getProfile(env, email);
  const newKey = profile.username ? `username:${profile.username.toLowerCase()}` : null;
  if (newKey) {
    const owner = await env.OTP_KV.get(newKey);
    if (owner && owner !== email) return json(request, env, 409, { error: 'Username already taken. Choose another one.' });
  }
  const oldKey = current.username ? `username:${current.username.toLowerCase()}` : null;
  if (oldKey && oldKey !== newKey) {
    const owner = await env.OTP_KV.get(oldKey);
    if (owner === email) await env.OTP_KV.delete(oldKey);
  }
  if (newKey) await env.OTP_KV.put(newKey, email);
  await env.OTP_KV.put(`profile:${email}`, JSON.stringify(profile));
  return json(request, env, 200, { ok: true, email, profile });
}
async function handleGetPortfolio(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  return json(request, env, 200, { ok: true, email, portfolio: await getPortfolio(env, email) });
}
async function handlePutPortfolio(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  let body; try { body = await request.json(); } catch { return json(request, env, 400, { error: 'Invalid JSON' }); }
  const portfolio = sanitizePortfolio(body);
  if (!portfolio) return json(request, env, 400, { error: 'Invalid portfolio.' });
  await env.OTP_KV.put(`portfolio:${email}`, JSON.stringify(portfolio));
  return json(request, env, 200, { ok: true, email, portfolio });
}


// ---- Robot trade email alert (authenticated, rate-limited) ----
async function handleTradeAlert(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  if (!env.RESEND_API_KEY) return json(request, env, 500, { error: 'Server not configured.' });
  let body; try { body = await request.json(); } catch { return json(request, env, 400, { error: 'Invalid JSON' }); }
  const symbol = SYMBOLS.includes(body.symbol) ? body.symbol : null;
  const side = body.side === 'BUY' || body.side === 'SELL' ? body.side : null;
  const amount = cleanAmount(body.amount), price = cleanAmount(body.price);
  if (!symbol || !side || amount === null || price === null || amount === 0 || price === 0) {
    return json(request, env, 400, { error: 'Invalid trade alert.' });
  }
  const pnl = Number.isFinite(+body.pnl) && body.pnl !== null && body.pnl !== undefined ? +body.pnl : null;
  const balance = cleanAmount(body.balance);
  const reason = cleanText(body.reason, 60);
  // Rate limit: max N alerts per email per hour (KV counter).
  const rlKey = `alert-rl:${email}`;
  const count = Number((await env.OTP_KV.get(rlKey)) || 0);
  if (count >= MAX_TRADE_ALERTS_PER_HOUR) {
    return json(request, env, 429, { error: 'Too many trade alerts. Try again later.' });
  }
  await env.OTP_KV.put(rlKey, String(count + 1), { expirationTtl: 3600 });
  const money = (n) => '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const lines = [
    `Robot ${side} ${symbol} (PAPER MODE)`,
    `Amount: ${money(amount)} @ ${money(price)}`,
    pnl !== null ? `Realized P/L: ${pnl >= 0 ? '+' : '-'}${money(Math.abs(pnl))}` : null,
    reason ? `Reason: ${reason}` : null,
    balance !== null ? `Paper balance: ${money(balance)}` : null,
    'This was a simulated paper trade. No real money was used.',
  ].filter(Boolean);
  const sent = await sendResendEmail(
    env, email,
    `🤖 Robot ${side} ${symbol} — QUANT EXTREME AI V67 (paper)`,
    lines.join('\n'),
    '<p>' + lines.map((l) => escapeHtml(l)).join('<br>') + '</p>',
  );
  if (!sent) return json(request, env, 502, { error: 'Could not send the alert email.' });
  // Alert always goes to the session email, never an address from the body.
  return json(request, env, 200, { ok: true, message: 'Trade alert email sent.' });
}

// ---- Price alert email (authenticated, rate-limited, session email only) ----
async function handlePriceAlert(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  if (!env.RESEND_API_KEY) return json(request, env, 500, { error: 'Server not configured.' });
  let body; try { body = await request.json(); } catch { return json(request, env, 400, { error: 'Invalid JSON' }); }
  const symbol = SYMBOLS.includes(body.symbol) ? body.symbol : null;
  const condition = body.condition === 'above' || body.condition === 'below' ? body.condition : null;
  const target = cleanAmount(body.targetPrice), current = cleanAmount(body.currentPrice);
  if (!symbol || !condition || target === null || target === 0 || current === null || current === 0) {
    return json(request, env, 400, { error: 'Invalid price alert.' });
  }
  const rlKey = `price-alert-rl:${email}`;
  const count = Number((await env.OTP_KV.get(rlKey)) || 0);
  if (count >= MAX_PRICE_ALERTS_PER_HOUR) return json(request, env, 429, { error: 'Too many price alerts. Try again later.' });
  await env.OTP_KV.put(rlKey, String(count + 1), { expirationTtl: 3600 });
  const lines = [
    `Price alert triggered: ${symbol} is ${condition} your target.`,
    `Target: $${target} · Current price: $${current}`,
    'QUANT EXTREME AI V67 · PAPER MODE · not financial advice.',
  ];
  const sent = await sendResendEmail(env, email,
    `🔔 Price alert ${symbol} ${condition} $${target} — QUANT EXTREME AI V67`,
    lines.join('\n'), '<p>' + lines.map((l) => escapeHtml(l)).join('<br>') + '</p>');
  if (!sent) return json(request, env, 502, { error: 'Could not send the alert email.' });
  return json(request, env, 200, { ok: true, message: 'Price alert email sent.' });
}

// ---- Public leaderboard: opt-in only, username + P/L % only (never email) ----
async function handleLeaderboard(request, env) {
  let keys = [];
  try {
    if (env.OTP_KV && typeof env.OTP_KV.list === 'function') {
      const listed = await env.OTP_KV.list({ prefix: 'profile:', limit: 1000 });
      keys = (listed.keys || []).map((k) => k.name);
    }
  } catch { keys = []; }
  // Live prices for valuing open positions; fall back to last equity / cash.
  let prices = {};
  try {
    const url = 'https://api.binance.com/api/v3/ticker/price?symbols=' + encodeURIComponent(JSON.stringify(SYMBOLS));
    const res = await fetch(url);
    if (res.ok) for (const t of await res.json()) prices[t.symbol] = +t.price;
  } catch { prices = {}; }
  const rows = [];
  for (const key of keys) {
    const email = key.slice('profile:'.length);
    const profile = await getProfile(env, email);
    if (!profile.leaderboardOptIn || !profile.username) continue;
    const pf = await getPortfolio(env, email);
    let value = pf.cash;
    let priced = true;
    for (const sym of SYMBOLS) {
      const units = pf.positions[sym] || 0;
      if (units > 0) {
        if (prices[sym] > 0) {
          const entry = pf.entries[sym] || 0;
          const margin = pf.margins && pf.margins[sym] > 0 ? pf.margins[sym] : entry * units;
          value += Math.max(0, margin + (prices[sym] - entry) * units); // V67 paper leverage: equity, not notional
        } else priced = false;
      }
    }
    if (!priced && pf.equity.length) value = pf.equity[pf.equity.length - 1].v;
    const pnlPct = Math.round(((value - STARTING_BALANCE_USD) / STARTING_BALANCE_USD) * 10000) / 100;
    const sells = pf.trades.filter((x) => x.side === 'SELL' && Number.isFinite(+x.pnl));
    const wins = sells.filter((x) => +x.pnl > 0), losses = sells.filter((x) => +x.pnl < 0);
    const grossWin = wins.reduce((a, x) => a + (+x.pnl), 0), grossLoss = Math.abs(losses.reduce((a, x) => a + (+x.pnl), 0));
    let peak = STARTING_BALANCE_USD, maxDD = 0;
    for (const pt of pf.equity) { peak = Math.max(peak, pt.v); if (peak > 0) maxDD = Math.max(maxDD, (peak - pt.v) / peak * 100); }
    const stats = { closedTrades: sells.length, winRate: sells.length ? Math.round(wins.length / sells.length * 1000) / 10 : null,
      profitFactor: grossLoss > 0 ? Math.round(grossWin / grossLoss * 100) / 100 : null,
      expectancy: sells.length ? Math.round(sells.reduce((a, x) => a + (+x.pnl), 0) / sells.length * 100) / 100 : null,
      maxDrawdownPct: Math.round(maxDD * 100) / 100 };
    let riskScore = (pf.robot.leverage >= 5 ? 3 : pf.robot.leverage >= 4 ? 2 : pf.robot.leverage > 1 ? 1 : 0)
      + (maxDD >= 15 ? 3 : maxDD >= 8 ? 2 : maxDD >= 4 ? 1 : 0) + (pf.robot.dcaEnabled ? 1 : 0);
    rows.push({ username: profile.username, pnlPct, stats, riskRating: riskScore >= 5 ? 'High' : riskScore >= 3 ? 'Medium' : 'Low',
      robot: { amount: pf.robot.amount, stopLoss: pf.robot.stopLoss, takeProfit: pf.robot.takeProfit, maxPositions: pf.robot.maxPositions, assets: pf.robot.assets } });
  }
  rows.sort((a, b) => b.pnlPct - a.pnlPct);
  return json(request, env, 200, { ok: true, leaderboard: rows.slice(0, 20) });
}

// ---- V29/V31: crypto news RSS proxy (KV cached 15 min, no API key) ----
const NEWS_SOURCES = [
  { name: 'Cointelegraph', url: 'https://cointelegraph.com/rss' },
  { name: 'CoinDesk', url: 'https://www.coindesk.com/arc/outboundfeeds/rss/' },
];
const NEWS_CACHE_TTL = 15 * 60;
const FG_CACHE_TTL = 60 * 60;
const decodeEntities = (v) => String(v || '')
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ')
  .replace(/<[^>]+>/g, '').trim();
export function parseRss(xml, sourceName, limit = 12) {
  const items = [];
  const blocks = String(xml || '').match(/<item[\s>][\s\S]*?<\/item>/g) || [];
  for (const block of blocks) {
    const pick = (tag) => {
      const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
      return m ? decodeEntities(m[1]) : '';
    };
    const title = pick('title').slice(0, 220);
    const link = pick('link').slice(0, 500);
    if (!title || !/^https?:\/\//.test(link)) continue;
    items.push({ title, link, source: sourceName, publishedAt: pick('pubDate').slice(0, 60) });
    if (items.length >= limit) break;
  }
  return items;
}
async function handleNews(request, env) {
  try {
    const cached = await env.OTP_KV.get('news:v1');
    if (cached) {
      const data = JSON.parse(cached);
      return json(request, env, 200, { ok: true, cached: true, items: data.items || [], fetchedAt: data.fetchedAt || null });
    }
  } catch { /* fall through to live fetch */ }
  for (const src of NEWS_SOURCES) {
    try {
      const res = await fetch(src.url, { headers: { 'User-Agent': 'QUANT-EXTREME-AI-V67 news reader' } });
      if (!res.ok) continue;
      const items = parseRss(await res.text(), src.name);
      if (!items.length) continue;
      const payload = { items, fetchedAt: new Date().toISOString() };
      try { await env.OTP_KV.put('news:v1', JSON.stringify(payload), { expirationTtl: NEWS_CACHE_TTL }); } catch { /* cache best-effort */ }
      return json(request, env, 200, { ok: true, cached: false, ...payload });
    } catch { /* try next source */ }
  }
  return json(request, env, 200, { ok: false, items: [], message: 'News temporarily unavailable. Try again later.' });
}
// ---- V29/V31: Fear & Greed index proxy (alternative.me, free, KV cached 1h) ----
export function parseFearGreed(data) {
  const row = data && Array.isArray(data.data) ? data.data[0] : null;
  if (!row) return null;
  const value = Math.round(+row.value);
  if (!Number.isFinite(value) || value < 0 || value > 100) return null;
  return {
    value,
    classification: cleanText(row.value_classification, 40) || 'Unknown',
    timestamp: Number.isFinite(+row.timestamp) ? +row.timestamp : null,
  };
}
async function handleFearGreed(request, env) {
  try {
    const cached = await env.OTP_KV.get('fear-greed:v1');
    if (cached) return json(request, env, 200, { ok: true, cached: true, ...JSON.parse(cached) });
  } catch { /* live fetch */ }
  try {
    const res = await fetch('https://api.alternative.me/fng/?limit=1');
    if (!res.ok) throw new Error('fng unavailable');
    const parsed = parseFearGreed(await res.json());
    if (!parsed) throw new Error('fng parse failed');
    const payload = { ...parsed, fetchedAt: new Date().toISOString() };
    try { await env.OTP_KV.put('fear-greed:v1', JSON.stringify(payload), { expirationTtl: FG_CACHE_TTL }); } catch { /* best-effort */ }
    return json(request, env, 200, { ok: true, cached: false, ...payload });
  } catch {
    return json(request, env, 200, { ok: false, value: null, classification: 'Unavailable', message: 'Fear & Greed index temporarily unavailable.' });
  }
}

// ---- V67: CoinMarketCap proxy (key only in Worker secret CMC_API_KEY, never in code) ----
const CMC_SYMBOLS = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'ADA', 'DOGE', 'SHIB'];
const CMC_QUOTES_CACHE_TTL = 5 * 60; // 5 minutes
const CMC_GLOBAL_CACHE_TTL = 10 * 60; // 10 minutes
const cmcNum = (v) => (Number.isFinite(+v) && v !== null && v !== undefined && v !== '' ? +v : null);
export function parseCmcSymbols(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return [...CMC_SYMBOLS];
  const out = [];
  for (const part of raw.split(',')) {
    const sym = part.trim().toUpperCase();
    if (CMC_SYMBOLS.includes(sym) && !out.includes(sym)) out.push(sym);
    if (out.length >= CMC_SYMBOLS.length) break;
  }
  return out;
}
export function parseCmcQuotes(data, symbols) {
  const src = data && typeof data === 'object' ? data.data : null;
  if (!src || typeof src !== 'object') return {};
  const wanted = Array.isArray(symbols) && symbols.length ? symbols : CMC_SYMBOLS;
  const quotes = {};
  for (const sym of wanted) {
    let row = src[sym];
    if (Array.isArray(row)) row = row[0];
    if (!row || typeof row !== 'object') continue;
    const usd = row.quote && typeof row.quote === 'object' ? row.quote.USD : null;
    if (!usd || typeof usd !== 'object') continue;
    const rank = cmcNum(row.cmc_rank);
    quotes[sym] = {
      symbol: sym,
      name: cleanText(row.name, 60),
      rank: rank !== null && rank > 0 ? Math.round(rank) : null,
      price: cmcNum(usd.price),
      marketCap: cmcNum(usd.market_cap),
      volume24h: cmcNum(usd.volume_24h),
      percentChange24h: cmcNum(usd.percent_change_24h),
      circulatingSupply: cmcNum(row.circulating_supply),
      totalSupply: cmcNum(row.total_supply),
      maxSupply: cmcNum(row.max_supply),
      lastUpdated: cleanText(usd.last_updated || row.last_updated, 40) || null,
    };
  }
  return quotes;
}
export function parseCmcGlobal(data) {
  const src = data && typeof data === 'object' ? data.data : null;
  if (!src || typeof src !== 'object') return null;
  const usd = src.quote && typeof src.quote === 'object' ? src.quote.USD : null;
  if (!usd || typeof usd !== 'object') return null;
  const parsed = {
    btcDominance: cmcNum(src.btc_dominance),
    ethDominance: cmcNum(src.eth_dominance),
    totalMarketCap: cmcNum(usd.total_market_cap),
    totalVolume24h: cmcNum(usd.total_volume_24h),
    activeCryptocurrencies: cmcNum(src.active_cryptocurrencies),
    lastUpdated: cleanText(usd.last_updated || src.last_updated, 40) || null,
  };
  if (parsed.btcDominance === null && parsed.totalMarketCap === null && parsed.totalVolume24h === null) return null;
  return parsed;
}
async function cmcFetch(env, path) {
  const res = await fetch('https://pro-api.coinmarketcap.com' + path, {
    headers: { 'X-CMC_PRO_API_KEY': env.CMC_API_KEY, Accept: 'application/json' },
  });
  if (!res.ok) throw new Error('cmc unavailable');
  return res.json();
}
async function handleCmcQuotes(request, env, url) {
  const symbols = parseCmcSymbols(url.searchParams.get('symbols'));
  if (!symbols.length) {
    return json(request, env, 200, { ok: false, quotes: {}, message: 'No supported symbols requested.' });
  }
  const cacheKey = 'cmc:quotes:v1:' + symbols.join(',');
  try {
    const cached = await env.OTP_KV.get(cacheKey);
    if (cached) return json(request, env, 200, { ok: true, cached: true, source: 'CoinMarketCap', ...JSON.parse(cached) });
  } catch { /* live fetch */ }
  if (!env.CMC_API_KEY) {
    return json(request, env, 200, { ok: false, quotes: {}, message: 'CoinMarketCap data unavailable (server key not configured).' });
  }
  try {
    const data = await cmcFetch(env, '/v1/cryptocurrency/quotes/latest?symbol=' + encodeURIComponent(symbols.join(',')) + '&convert=USD');
    const quotes = parseCmcQuotes(data, symbols);
    if (!Object.keys(quotes).length) throw new Error('cmc parse failed');
    const payload = { quotes, fetchedAt: new Date().toISOString() };
    try { await env.OTP_KV.put(cacheKey, JSON.stringify(payload), { expirationTtl: CMC_QUOTES_CACHE_TTL }); } catch { /* best-effort */ }
    return json(request, env, 200, { ok: true, cached: false, source: 'CoinMarketCap', ...payload });
  } catch {
    return json(request, env, 200, { ok: false, quotes: {}, message: 'CoinMarketCap quotes temporarily unavailable.' });
  }
}
async function handleCmcGlobal(request, env) {
  try {
    const cached = await env.OTP_KV.get('cmc:global:v1');
    if (cached) return json(request, env, 200, { ok: true, cached: true, source: 'CoinMarketCap', ...JSON.parse(cached) });
  } catch { /* live fetch */ }
  if (!env.CMC_API_KEY) {
    return json(request, env, 200, { ok: false, global: null, message: 'CoinMarketCap data unavailable (server key not configured).' });
  }
  try {
    const data = await cmcFetch(env, '/v1/global-metrics/quotes/latest?convert=USD');
    const global = parseCmcGlobal(data);
    if (!global) throw new Error('cmc parse failed');
    const payload = { global, fetchedAt: new Date().toISOString() };
    try { await env.OTP_KV.put('cmc:global:v1', JSON.stringify(payload), { expirationTtl: CMC_GLOBAL_CACHE_TTL }); } catch { /* best-effort */ }
    return json(request, env, 200, { ok: true, cached: false, source: 'CoinMarketCap', ...payload });
  } catch {
    return json(request, env, 200, { ok: false, global: null, message: 'CoinMarketCap global metrics temporarily unavailable.' });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }
    if (request.method === 'POST' && url.pathname === '/auth/request-otp') return requestOtp(request, env);
    if (request.method === 'POST' && url.pathname === '/auth/verify-otp') return verifyOtp(request, env);
    if (request.method === 'GET' && url.pathname === '/health') return json(request, env, 200, { ok: true, version: 'V67' });
    if (request.method === 'GET' && url.pathname === '/auth/me') return handleMe(request, env);
    if (request.method === 'GET' && url.pathname === '/profile') return handleGetProfile(request, env);
    if (request.method === 'PUT' && url.pathname === '/profile') return handlePutProfile(request, env);
    if (request.method === 'GET' && url.pathname === '/portfolio') return handleGetPortfolio(request, env);
    if (request.method === 'PUT' && url.pathname === '/portfolio') return handlePutPortfolio(request, env);
    if (request.method === 'POST' && url.pathname === '/alerts/trade') return handleTradeAlert(request, env);
    if (request.method === 'POST' && url.pathname === '/alerts/price') return handlePriceAlert(request, env);
    if (request.method === 'GET' && url.pathname === '/leaderboard') return handleLeaderboard(request, env);
    if (request.method === 'GET' && url.pathname === '/news') return handleNews(request, env);
    if (request.method === 'GET' && url.pathname === '/fear-greed') return handleFearGreed(request, env);
    if (request.method === 'GET' && url.pathname === '/cmc/quotes') return handleCmcQuotes(request, env, url);
    if (request.method === 'GET' && url.pathname === '/cmc/global') return handleCmcGlobal(request, env);
    return json(request, env, 404, { error: 'Not found' });
  },
};
