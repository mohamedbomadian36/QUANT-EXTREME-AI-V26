// QUANT EXTREME AI V134 — Punkz HD marketplace preview (future Shibarium mint planned only, no real mint) on V131 stronger paper robot (trend filter, pullback entries, ATR stops, out-of-sample backtest validation), paper only, no wallet/API keys/real orders; on V130 dashboard on load / no forced scroll, on V128 final audit (all views/buttons; frontend fixes) on V127 daily email digest + real browser notifications on V126 settings-sync/server-backups / accessibility/keyboard/screen-reader frontend on V124 performance/code-split / real chart/order-book on V120 audit / V119 mobile/PWA/offline on V118 real server backtest + real cached leaderboard + security hardening on V117 real data / V116 server robot (Cloudflare Workers, free tier)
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
const SYMBOLS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'ADAUSDT', 'DOGEUSDT', 'SHIBUSDT', 'TRXUSDT', 'LINKUSDT', 'AVAXUSDT', 'XLMUSDT', 'SUIUSDT', 'HBARUSDT', 'LTCUSDT', 'DOTUSDT', 'BCHUSDT', 'NEARUSDT', 'UNIUSDT', 'PEPEUSDT']; // V117 top-20 universe

const isAllowedOrigin118 = (origin, env) => {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  // Operator-configured extras must be https (or localhost http for dev) —
  // a typo'd env var must never open the API to an arbitrary http origin.
  const extra = env && env.ALLOWED_ORIGIN ? env.ALLOWED_ORIGIN.split(',').map((x) => x.trim()) : [];
  return extra.some((x) => x === origin && (/^https:\/\//.test(x) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(x)));
};
const SECURITY_HEADERS118 = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};
function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const headers = {
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
    ...SECURITY_HEADERS118,
  };
  // Only echo an allowlisted origin. Disallowed origins get no ACAO header
  // at all (browser blocks the read) instead of a misleading fallback.
  if (isAllowedOrigin118(origin, env)) headers['Access-Control-Allow-Origin'] = origin;
  return headers;
}
// Per-IP rate limit (hashed IP, never stored raw). Only applied when the
// platform actually reports a client IP, so local tests/dev are unaffected.
async function ipRateLimited118(request, env, bucket, maxPerHour) {
  const ip = request.headers.get('cf-connecting-ip') || (request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  if (!ip || !env.OTP_KV) return false;
  try {
    const digest = await crypto.subtle.digest('SHA-256', enc.encode(bucket + ':' + ip));
    const key = 'iprl:' + bucket + ':' + toHex(digest).slice(0, 32);
    const count = Number((await env.OTP_KV.get(key)) || 0);
    if (count >= maxPerHour) return true;
    await env.OTP_KV.put(key, String(count + 1), { expirationTtl: 3600 });
  } catch { return false; }
  return false;
}
// Bounded JSON body reader for small-payload endpoints.
async function readJson118(request, maxBytes = 65536) {
  const len = Number(request.headers.get('content-length') || 0);
  if (len > maxBytes) return { error: 413 };
  try {
    const text = await request.text();
    if (text.length > maxBytes) return { error: 413 };
    return { body: JSON.parse(text || '{}') };
  } catch { return { error: 400 }; }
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
  // Rejection sampling: 2^32 is not a multiple of 10^6, so plain modulo
  // would slightly favour low codes.
  const limit = Math.floor(0x100000000 / 1_000_000) * 1_000_000;
  const n = new Uint32Array(1);
  do { crypto.getRandomValues(n); } while (n[0] >= limit);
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
    body: JSON.stringify({ from: `QUANT EXTREME AI V134 <${from}>`, to: [email], subject, text, html }),
  });
  return res.ok;
}

async function requestOtp(request, env) {
  if (await ipRateLimited118(request, env, 'otp-request', 20)) return json(request, env, 429, { error: 'Too many code requests from this network. Try again later.' });
  const parsed = await readJson118(request, 4096);
  if (parsed.error) return json(request, env, parsed.error, { error: parsed.error === 413 ? 'Request too large.' : 'Invalid JSON' });
  const body = parsed.body;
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
  const nowSec = Math.floor(Date.now() / 1000);
  const payload = b64url(enc.encode(JSON.stringify({
    sub: email, typ: 'session', iat: nowSec, exp: nowSec + SESSION_TTL_SECONDS,
  })));
  const sig = await hmacB64url(env.OTP_PEPPER, payload);
  return `${payload}.${sig}`;
}

// Exported for tests / future protected routes.
export async function verifySessionToken(env, token) {
  if (!env.OTP_PEPPER || typeof token !== 'string' || token.length > 2048) return null;
  const parts = token.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const [payload, sig] = parts;
  const expected = await hmacB64url(env.OTP_PEPPER, payload);
  if (!safeEqual(sig, expected)) return null;
  try {
    const data = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    const nowSec = Math.floor(Date.now() / 1000);
    if (!normalizeEmail(data.sub) || data.sub !== normalizeEmail(data.sub)) return null;
    if (data.typ !== undefined && data.typ !== 'session') return null; // pre-V118 tokens have no typ
    if (!Number.isFinite(data.iat) || !Number.isFinite(data.exp)) return null;
    if (data.exp <= nowSec || data.iat > nowSec + 60) return null;
    if (data.exp - data.iat > SESSION_TTL_SECONDS + 60) return null; // no forged long-lived sessions
    return data;
  } catch { return null; }
}

async function verifyOtp(request, env) {
  if (await ipRateLimited118(request, env, 'otp-verify', 30)) return json(request, env, 429, { error: 'Too many attempts from this network. Try again later.' });
  const parsed = await readJson118(request, 4096);
  if (parsed.error) return json(request, env, parsed.error, { error: parsed.error === 413 ? 'Request too large.' : 'Invalid JSON' });
  const body = parsed.body;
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
const DEFAULT_PORTFOLIO = { cash: STARTING_BALANCE_USD, startingBalance: STARTING_BALANCE_USD, positions: zeroSymbols(), entries: zeroSymbols(), trades: [], equity: [], robot: { on: false, amount: 100, stopLoss: 2, takeProfit: 4, maxPositions: 1, assets: 'BOTH', emailAlerts: false, soundAlerts: false, leverage: 1, cooldownMin: 15, sizingMode: 'fixed', sizePct: 2, dcaEnabled: false, requireConfirmation: true, trailingStopEnabled: true, trailingStopPct: 1.5, trailingActivatePct: 1, maxDrawdownPct: 10, dailyTradeLimit: 5, minRiskReward: 1.5, emergencyStop: false, signalThreshold: 35, requirePullback: true, atrStopMult: 2, riskPerTradePct: 1, maxExposurePct: 40, maxConsecutiveLosses: 3 }, margins: zeroSymbols(), leverageBy: zeroSymbols(), robotRuntime: { lastRobotAt: {}, lastSignalKeys: {}, lastTickAt: 0, startedAt: 0 }, robotLog: [], priceAlerts: [], emailPrefs: { priceAlerts: true, robotTrades: false, dailyDigest: false, digestHourUtc: 7 }, risk: { riskPct: 1, stopDistancePct: 2, maxDailyLoss: 200, maxDailyLossEnabled: true }, peakValue: STARTING_BALANCE_USD, trailingPeaks: zeroSymbols(), lab: { whaleThresholdUsd: 50000, whaleMultiplier: 8, ensembleWeights: null, ensembleStats: null, ensembleSamples: 0, ensembleTrainedAt: 0 }, qex: { points: 0, lifetimeEarned: 0, lifetimeSpent: 0, awardedIds: [] }, nfts: { ownedIds: [], mintedAt: {} }, v67: { strategies: [], following: [], achievements: {}, drawings: [], paperAccounts: [{ id: 'main', name: 'Main', snapshot: null }], activePaperAccount: 'main' }, v68: { grid: { on: false, symbol: 'BTCUSDT', lower: 0, upper: 0, levels: 10, amountPerGrid: 100, mode: 'arithmetic', lastPrice: 0, held: [], fills: [], realizedPnl: 0, startedAt: 0 }, dca: { on: false, symbol: 'BTCUSDT', amount: 100, intervalHours: 24, dropPct: 2, maxOrders: 10, orders: [], lastAt: 0, totalInvested: 0, units: 0, avgEntry: 0, startedAt: 0 }, options: [], futures: [], taxYear: new Date().getUTCFullYear() }, v69: { rebalance: { targets: { CASH: 20, BTCUSDT: 35, ETHUSDT: 25, SOLUSDT: 10, BNBUSDT: 5, XRPUSDT: 2, ADAUSDT: 1, DOGEUSDT: 1, SHIBUSDT: 1 }, thresholdPct: 5, lastAt: 0 }, staking: [], lending: [], nftListings: [], nftSales: [], tournaments: {}, apiKeys: [], webhooks: [], webhookUrl: '' }, v70: { riskProfile: 'balanced', goal: 'growth', competition: { joinedAt: 0, startValue: STARTING_BALANCE_USD, claimed: false }, theme: { preset: 'dark', accent: '#a7f36b', bg: '#060b12', surface: '#0e1722', text: '#e9f1f9', radius: 16 } }, v71: { orders: [], margin: { balance: STARTING_BALANCE_USD, positions: [] }, predictions: [], launchpad: [], referral: { code: '', referredBy: '', bonusClaimed: false, invites: 0, earnedQex: 0 }, security: { sessions: [], checklist: {}, twoFaGuideRead: false } }, v72: { symbol: 'BTCUSDT', horizon: 24, watchlist: [] }, v73: { goals: [], compound: { principal: 10000, monthly: 200, annualRatePct: 8, years: 10, compoundsPerYear: 12 }, reportPeriod: 'daily', selectedTrader: '' }, v74: { completedLessons: [], quizBest: {}, scenario: 'crash', fxFrom: 'USD', fxTo: 'EUR', fxAmount: 100, riskCalc: { account: 10000, riskPct: 1, entry: 100, stop: 95, target: 115, leverage: 1, winRate: 55, avgWin: 150, avgLoss: 100 } }, v75: { notifications: [], notifFilter: 'all', watchlists: [{ id: 'main', name: 'My watchlist', symbols: ['BTCUSDT', 'ETHUSDT'] }, { id: 'alts', name: 'Alts', symbols: ['SOLUSDT', 'ADAUSDT', 'DOGEUSDT', 'SHIBUSDT'] }], activeWatchlist: 'main', screener: { minChange: -100, maxChange: 100, minRsi: 0, maxRsi: 100, signal: 'any', sort: 'changeDesc', onlyWatchlist: false }, calendarCategory: 'all', recentCommands: [] }, v76: { gridSymbols: ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT'], tapeWindowSec: 60, footprintCandles: 6, footprintRows: 8, profileBins: 24, valueAreaPct: 70 }, v77: { swingStrength: 3, srLevels: 6, fibDirection: 'auto', minConfidence: 40 }, v78: { hidden: 8, epochs: 60, popSize: 24, generations: 12, mcPaths: 1000, mcHorizon: 90, wfFolds: 4, kellyFraction: 0.5, seed: 42 }, v79: { chain: 'ethereum', walletConnected: false, walletLabel: '', walletAddress: '', signedMessage: '', balances: { ethereum: { USDT: 8000, ETH: 0.5, BTC: 0.02, SOL: 0, BNB: 0, XRP: 0, ADA: 0, DOGE: 0, SHIB: 0 }, arbitrum: { USDT: 1000, ETH: 0.1, BTC: 0, SOL: 0, BNB: 0, XRP: 0, ADA: 0, DOGE: 0, SHIB: 0 }, polygon: { USDT: 500, ETH: 0, BTC: 0, SOL: 0, BNB: 0, XRP: 0, ADA: 0, DOGE: 0, SHIB: 0 }, bnb: { USDT: 500, ETH: 0, BTC: 0, SOL: 0, BNB: 1, XRP: 0, ADA: 0, DOGE: 0, SHIB: 0 }, solana: { USDT: 500, ETH: 0, BTC: 0, SOL: 5, BNB: 0, XRP: 0, ADA: 0, DOGE: 0, SHIB: 0 } }, poolPositions: [], bridgeHistory: [], swapHistory: [], sniper: { rarity: 'rare', maxPriceQex: 400, minPower: 55, watchIds: [] }, gasAlertGwei: 30, gasUpdatedAt: 0 }, v80: { customHabits: [], checks: {}, reviews: [], benchmark: { btcStartPrice: 0, startValue: STARTING_BALANCE_USD, startedAt: 0 }, goal: '', exportCount: 0, lastExportAt: 0, coachNote: '' }, v81: { largeText: false, reduceMotion: false, highContrast: false, bottomNav: true, faqOpen: [], helpSeenAt: 0, offlineEvents: 0 }, v82: { overlays: ['ema'], oscillator: 'stochastic' }, v83: { depthLevels: 10, tradeWindow: 60, orderUsd: 1000, side: 'BUY', feeBps: 10, spreadHistory: [], executions: [] }, v84: { lookback: 100, swingStrength: 2, pairA: 'BTCUSDT', pairB: 'ETHUSDT', zEntry: 2, zExit: 0.5, zStop: 3.5, pairBudget: 1000, feeBps: 10, mrZ: 2, breakoutLookback: 20, pairsLog: [] }, v85: { symbol: 'BTCUSDT', days: 30, volPct: 60, ratePct: 2, strikePct: 100, skew: 0.35, curvature: 1.2, contracts: 1, ivType: 'call', ivMarketPrice: 0, straddleSide: 'long', strangleWidthPct: 10, condorWidthPct: 10, condorWingPct: 10, hedgeSteps: 10, hedgeMovePct: 2, feeBps: 10, log: [] }, v86: { lookback: 120, confidence: 95, horizonDays: 1, riskFreePct: 2, tau: 0.05, viewSymbol: 'BTCUSDT', viewReturnPct: 10, viewConfidence: 50, maxWeightPct: 60, frontierPoints: 12, log: [] }, v87: { symbol: 'BTCUSDT', folds: 4, mode: 'anchored', feeBps: 10, slippageBps: 5, clusterK: 3, seasonBy: 'weekday', log: [] }, v88: { region: 'US', scenario: 'base', summaryCount: 5, earningsDays: 30, seed: 88, log: [] }, v89: { platform: 'all', riskFilter: 'all', minScore: 0, seed: 89, focus: 'SIMDOGE', log: [] }, v90: { profile: 'balanced', capital: 10000, monthly: 300, years: 20, returnPct: 7, inflationPct: 2, taxRatePct: 20, goal: 250000, seed: 90, log: [] }, v91: { symbol: 'BTCUSDT', seed: 91, chips: 1000, round: 0, wins: 0, losses: 0, streak: 0, bestStreak: 0, battleRound: 0, battleWins: 0, battleLosses: 0, battleDraws: 0, playerScore: 0, aiScore: 0, dayKey: '', daily: { game: 0, battle: 0, spin: 0, treasure: 0, win: 0 }, claimedChallenges: [], lastSpinDay: '', spinCount: 0, lastSpinReward: 0, huntDay: '', dug: [], found: [], attempts: 0, seasonId: '', seasonScore: 0, claimedSeasons: [], log: [] }, v93: { seed: 93, voice: { lang: 'en-US', rate: 1, autoSpeak: true, log: [] }, report: { auto: true, hour: 8, lastDay: '', history: [] }, smartAlerts: [], alertLog: [], rules: [], ruleLog: [], webhook: { url: 'https://example.com/quant-hook', event: 'alert', log: [] }, telegram: { botName: 'QuantExtremeBot', chat: [] } }, v92: { seed: 92, avatar: { prompt: 'turbo mechanic robot with golden wrench', style: 'mechanic', seed: 92, name: '', generatedAt: 0 }, fused: [], fusionCount: 0, staked: [], totalStakedClaimed: 0, reminders: [], log: [] }, v95: { seed: 95, query: '', filter: 'all', auditRuns: 0, lastAuditAt: 0, log: [] }, v96: { seed: 96, copilotOpen: false, copilotLog: [], favorites: ['dashboard', 'trade', 'bots'], layout: 'classic', density: 'comfortable', layouts: [], recent: [], searchQuery: '', searchScope: 'all', timelineFilter: 'all', shortcutsSeen: false, log: [] } };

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

// V126: real user settings sync — UI preferences that used to live only in
// localStorage (theme, custom colours, language, timeframe, selected coin,
// layout density, accessibility) now sync to the account, sanitized here.
export function sanitizeUiSettings126(input) {
  const v = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const hex = (x, d) => (typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x) ? x.toLowerCase() : d);
  const ct = v.customTheme && typeof v.customTheme === 'object' ? v.customTheme : {};
  const a11y = v.a11y && typeof v.a11y === 'object' ? v.a11y : {};
  return {
    theme: ['dark', 'light', 'custom'].includes(v.theme) ? v.theme : 'dark',
    customTheme: {
      preset: ['dark','light','midnight','emerald','sunset','custom'].includes(ct.preset) ? ct.preset : 'dark',
      accent: hex(ct.accent, '#a7f36b'), bg: hex(ct.bg, '#060b12'),
      surface: hex(ct.surface, '#0e1722'), text: hex(ct.text, '#e9f1f9'),
      radius: Math.min(28, Math.max(0, Math.round(+ct.radius || 16))),
    },
    lang: ['en','fr','es','de'].includes(v.lang) ? v.lang : 'en',
    timeframe: ['1m','5m','15m','30m','1h','2h','4h','6h','12h','1d','3d','1w','1M'].includes(v.timeframe) ? v.timeframe : '1h',
    selected: SYMBOLS.includes(v.selected) ? v.selected : 'BTCUSDT',
    density: ['comfortable','compact'].includes(v.density) ? v.density : 'comfortable',
    layout: typeof v.layout === 'string' ? v.layout.slice(0, 40).replace(/[^a-z0-9-]/gi, '') || 'classic' : 'classic',
    a11y: { largeText: a11y.largeText === true, reduceMotion: a11y.reduceMotion === true, highContrast: a11y.highContrast === true, bottomNav: a11y.bottomNav !== false },
    updatedAt: Number.isFinite(+v.updatedAt) && +v.updatedAt > 0 ? Math.round(+v.updatedAt) : 0,
  };
}
export function backupHash126(text) {
  let h = 0x811c9dc5;
  const str = String(text || '');
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}
export function backupMeta126(b) {
  if (!b || typeof b !== 'object') return null;
  return { id: b.id, name: b.name, ts: b.ts, revision: b.revision, trades: b.trades, cash: b.cash, size: b.size, hash: b.hash, auto: b.auto === true };
}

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
    maxPositions: Math.round(clamp(rb.maxPositions, 1, 20, 1)),
    assets: ['ALL', 'BOTH', ...SYMBOLS].includes(rb.assets) ? rb.assets : 'BOTH',
    emailAlerts: rb.emailAlerts === true,
    soundAlerts: rb.soundAlerts === true,
    leverage: Math.round(clamp(rb.leverage, 1, 5, 1)),
    cooldownMin: Math.round(clamp(rb.cooldownMin, 15, 30, 15)),
    sizingMode: ['percent', 'risk'].includes(rb.sizingMode) ? rb.sizingMode : 'fixed',
    sizePct: clamp(rb.sizePct, 0.1, 100, 2),
    dcaEnabled: rb.dcaEnabled === true,
    requireConfirmation: rb.requireConfirmation !== false,
    trailingStopEnabled: rb.trailingStopEnabled !== false,
    trailingActivatePct: clamp(rb.trailingActivatePct, 0, 50, 1),
    trailingStopPct: clamp(rb.trailingStopPct, 0.1, 50, 1.5),
    maxDrawdownPct: clamp(rb.maxDrawdownPct, 0.5, 90, 10),
    dailyTradeLimit: Math.round(clamp(rb.dailyTradeLimit, 1, 100, 5)),
    minRiskReward: clamp(rb.minRiskReward, 0, 10, 1.5),
    emergencyStop: rb.emergencyStop === true,
    signalThreshold: Math.round(clamp(rb.signalThreshold, 20, 60, 35)),
    requirePullback: rb.requirePullback !== false,
    atrStopMult: clamp(rb.atrStopMult, 0, 4, 2),
    riskPerTradePct: clamp(rb.riskPerTradePct, 0.1, 5, 1),
    maxExposurePct: clamp(rb.maxExposurePct, 5, 100, 40),
    maxConsecutiveLosses: Math.round(clamp(rb.maxConsecutiveLosses, 0, 20, 3)),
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
        email: a.email !== false,
        createdAt: Number.isFinite(+a.createdAt) ? +a.createdAt : 0,
        triggeredAt: Number.isFinite(+a.triggeredAt) && +a.triggeredAt > 0 ? Math.round(+a.triggeredAt) : 0,
        notifiedAt: Number.isFinite(+a.notifiedAt) && +a.notifiedAt > 0 ? Math.round(+a.notifiedAt) : 0,
        attempts: Math.min(10, Math.max(0, Math.round(+a.attempts) || 0)),
        lastPrice: cleanAmount(a.lastPrice) ?? 0,
        note: cleanText(a.note, 80),
        repeatHours: [1, 6, 24].includes(Math.round(+a.repeatHours)) ? Math.round(+a.repeatHours) : 0,
        expiresAt: Number.isFinite(+a.expiresAt) && +a.expiresAt > 0 ? Math.round(+a.expiresAt) : 0,
        lastTriggeredAt: Number.isFinite(+a.lastTriggeredAt) && +a.lastTriggeredAt > 0 ? Math.round(+a.lastTriggeredAt) : 0,
        triggerCount: Math.min(100000, Math.max(0, Math.round(+a.triggerCount) || 0)),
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
  // V115: robot runtime persisted server-side so cooldown / duplicate-signal
  // guards survive refresh and device changes (previously memory-only).
  const rr115 = body.robotRuntime && typeof body.robotRuntime === 'object' ? body.robotRuntime : {};
  const robotRuntime = { lastRobotAt: {}, lastSignalKeys: {}, lastTickAt: 0, startedAt: 0 };
  for (const sym of SYMBOLS) {
    const at = +(rr115.lastRobotAt || {})[sym];
    if (Number.isFinite(at) && at > 0) robotRuntime.lastRobotAt[sym] = Math.round(at);
    const key = cleanText((rr115.lastSignalKeys || {})[sym], 80);
    if (key) robotRuntime.lastSignalKeys[sym] = key;
  }
  robotRuntime.lastTickAt = Number.isFinite(+rr115.lastTickAt) && +rr115.lastTickAt > 0 ? Math.round(+rr115.lastTickAt) : 0;
  robotRuntime.startedAt = Number.isFinite(+rr115.startedAt) && +rr115.startedAt > 0 ? Math.round(+rr115.startedAt) : 0;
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

  // V68: grid bot, DCA bot, options + futures simulators, tax year (paper only)
  const v8 = body.v68 && typeof body.v68 === 'object' ? body.v68 : {};
  const cleanFills = (arr) => (Array.isArray(arr) ? arr.slice(-100) : []).filter((f) => f && SYMBOLS.includes(f.symbol) && cleanAmount(f.price) !== null && cleanAmount(f.amount) !== null)
    .map((f) => ({ side: f.side === 'SELL' ? 'SELL' : 'BUY', symbol: f.symbol, level: cleanAmount(f.level) ?? +f.price, price: +f.price,
      amount: +f.amount, units: cleanAmount(f.units) ?? 0, pnl: f.pnl === null || f.pnl === undefined ? null : Math.round((+f.pnl || 0) * 100) / 100,
      reason: cleanText(f.reason, 20), ts: Number.isFinite(+f.ts) ? Math.round(+f.ts) : 0 }));
  const gb = v8.grid && typeof v8.grid === 'object' ? v8.grid : {};
  const grid = {
    on: gb.on === true, symbol: SYMBOLS.includes(gb.symbol) ? gb.symbol : 'BTCUSDT',
    lower: cleanAmount(gb.lower) ?? 0, upper: cleanAmount(gb.upper) ?? 0,
    levels: Math.round(clamp(gb.levels, 3, 50, 10)), amountPerGrid: clamp(gb.amountPerGrid, 10, 100000, 100),
    mode: gb.mode === 'geometric' ? 'geometric' : 'arithmetic', lastPrice: cleanAmount(gb.lastPrice) ?? 0,
    held: (Array.isArray(gb.held) ? gb.held.slice(0, 49) : []).filter((h) => h && cleanAmount(h.price) > 0 && cleanAmount(h.units) !== null && cleanAmount(h.cost) !== null)
      .map((h) => ({ level: cleanAmount(h.level) ?? +h.price, price: +h.price, units: +h.units, cost: +h.cost, ts: Number.isFinite(+h.ts) ? Math.round(+h.ts) : 0 })),
    fills: cleanFills(gb.fills), realizedPnl: Math.round((+gb.realizedPnl || 0) * 100) / 100,
    startedAt: Number.isFinite(+gb.startedAt) ? Math.round(+gb.startedAt) : 0,
  };
  if (!(grid.upper > grid.lower) || !(grid.lower > 0)) grid.on = false;
  const db = v8.dca && typeof v8.dca === 'object' ? v8.dca : {};
  const dca = {
    on: db.on === true, symbol: SYMBOLS.includes(db.symbol) ? db.symbol : 'BTCUSDT',
    amount: clamp(db.amount, 10, 100000, 100), intervalHours: clamp(db.intervalHours, 1, 720, 24),
    dropPct: clamp(db.dropPct, 0, 50, 2), maxOrders: Math.round(clamp(db.maxOrders, 1, 100, 10)),
    orders: cleanFills(db.orders), lastAt: Number.isFinite(+db.lastAt) ? Math.round(+db.lastAt) : 0,
    totalInvested: cleanAmount(db.totalInvested) ?? 0, units: cleanAmount(db.units) ?? 0,
    avgEntry: cleanAmount(db.avgEntry) ?? 0, startedAt: Number.isFinite(+db.startedAt) ? Math.round(+db.startedAt) : 0,
  };
  const options = [];
  if (Array.isArray(v8.options)) for (const p of v8.options.slice(0, 50)) {
    if (!p || !SYMBOLS.includes(p.symbol) || !(cleanAmount(p.strike) > 0)) continue;
    options.push({ id: cleanText(p.id, 40) || ('opt' + options.length), symbol: p.symbol,
      type: p.type === 'put' ? 'put' : 'call', strike: +p.strike, premium: cleanAmount(p.premium) ?? 0,
      contracts: clamp(p.contracts, 0.0001, 1000, 0.01), expiryDays: clamp(p.expiryDays, 0, 365, 30),
      volPct: clamp(p.volPct, 1, 300, 60), spotAtOpen: cleanAmount(p.spotAtOpen) ?? 0,
      openedAt: Number.isFinite(+p.openedAt) ? Math.round(+p.openedAt) : 0,
      status: ['open', 'closed', 'expired'].includes(p.status) ? p.status : 'open',
      closedAt: Number.isFinite(+p.closedAt) ? Math.round(+p.closedAt) : 0,
      closePremium: cleanAmount(p.closePremium) ?? 0,
      pnl: p.pnl === null || p.pnl === undefined ? null : Math.round((+p.pnl || 0) * 100) / 100 });
  }
  const futures = [];
  if (Array.isArray(v8.futures)) for (const p of v8.futures.slice(0, 50)) {
    if (!p || !SYMBOLS.includes(p.symbol) || !(cleanAmount(p.entry) > 0) || !(cleanAmount(p.margin) > 0)) continue;
    futures.push({ id: cleanText(p.id, 40) || ('fut' + futures.length), symbol: p.symbol,
      side: p.side === 'short' ? 'short' : 'long', margin: clamp(p.margin, 10, 1000000, 100),
      leverage: Math.round(clamp(p.leverage, 1, 20, 1)), entry: +p.entry,
      fundingRatePct: clamp(p.fundingRatePct, -1, 1, 0.01),
      openedAt: Number.isFinite(+p.openedAt) ? Math.round(+p.openedAt) : 0,
      lastFundingAt: Number.isFinite(+p.lastFundingAt) ? Math.round(+p.lastFundingAt) : 0,
      fundingCashflow: Math.round((+p.fundingCashflow || 0) * 100) / 100,
      status: ['open', 'closed', 'liquidated'].includes(p.status) ? p.status : 'open',
      closedAt: Number.isFinite(+p.closedAt) ? Math.round(+p.closedAt) : 0,
      closePrice: cleanAmount(p.closePrice) ?? 0,
      realizedPnl: p.realizedPnl === null || p.realizedPnl === undefined ? null : Math.round((+p.realizedPnl || 0) * 100) / 100 });
  }
  const v68 = { grid, dca, options, futures, taxYear: Math.round(clamp(v8.taxYear, 2020, 2100, new Date().getUTCFullYear())) };

  // V70: rebalancing, staking/lending simulators, NFT QEX marketplace, tournaments, simulated API/webhooks (paper only)
  const v9 = body.v69 && typeof body.v69 === 'object' ? body.v69 : {};
  const rb9 = v9.rebalance && typeof v9.rebalance === 'object' ? v9.rebalance : {};
  const rbTargets = { CASH: clamp((rb9.targets || {}).CASH, 0, 100, 20) };
  for (const sym of SYMBOLS) rbTargets[sym] = clamp((rb9.targets || {})[sym], 0, 100, 0);
  const cleanYield = (arr, kinds) => (Array.isArray(arr) ? arr.slice(0, 50) : [])
    .filter((x) => x && SYMBOLS.includes(x.symbol) && cleanAmount(x.amount) > 0)
    .map((x) => ({ id: cleanText(x.id, 40) || ('y' + Math.random().toString(36).slice(2, 8)),
      ...(kinds ? { kind: x.kind === 'borrow' ? 'borrow' : 'supply' } : {}),
      symbol: x.symbol, amount: clamp(x.amount, 0, 10000000, 0), apyPct: clamp(x.apyPct, 0, 100, 0),
      ...(kinds ? {} : { lockDays: Math.round(clamp(x.lockDays, 0, 3650, 0)), claimed: cleanAmount(x.claimed) ?? 0 }),
      startedAt: Number.isFinite(+x.startedAt) ? Math.round(+x.startedAt) : 0,
      lastClaimAt: Number.isFinite(+x.lastClaimAt) ? Math.round(+x.lastClaimAt) : 0,
      lastAt: Number.isFinite(+x.lastAt) ? Math.round(+x.lastAt) : 0,
      status: x.status === 'closed' ? 'closed' : 'open',
      closedAt: Number.isFinite(+x.closedAt) ? Math.round(+x.closedAt) : 0,
      payout: cleanAmount(x.payout) ?? 0 }));
  const nftListings = (Array.isArray(v9.nftListings) ? v9.nftListings.slice(0, 100) : [])
    .filter((l) => l && +l.tokenId >= 1 && +l.tokenId <= 777 && cleanAmount(l.priceQex) > 0)
    .map((l) => ({ id: cleanText(l.id, 40) || ('lst' + Math.round(+l.tokenId)), tokenId: Math.round(+l.tokenId),
      priceQex: clamp(l.priceQex, 1, 100000, 1), seller: 'you', simulated: true,
      listedAt: Number.isFinite(+l.listedAt) ? Math.round(+l.listedAt) : 0,
      status: ['listed', 'sold', 'cancelled'].includes(l.status) ? l.status : 'listed',
      soldAt: Number.isFinite(+l.soldAt) ? Math.round(+l.soldAt) : 0 }));
  const nftSales = (Array.isArray(v9.nftSales) ? v9.nftSales.slice(0, 100) : [])
    .filter((x) => x && +x.tokenId >= 1 && +x.tokenId <= 777)
    .map((x) => ({ tokenId: Math.round(+x.tokenId), side: x.side === 'SELL' ? 'SELL' : 'BUY',
      priceQex: clamp(x.priceQex, 0, 100000, 0), fee: clamp(x.fee, 0, 100000, 0),
      ts: Number.isFinite(+x.ts) ? Math.round(+x.ts) : 0, simulated: true }));
  const tournaments = {};
  if (v9.tournaments && typeof v9.tournaments === 'object') {
    for (const id of ['weekly-sprint', 'monthly-marathon', 'risk-master']) {
      const t = v9.tournaments[id];
      if (t && typeof t === 'object') tournaments[id] = {
        joinedAt: Number.isFinite(+t.joinedAt) ? Math.round(+t.joinedAt) : 0,
        startValue: clamp(t.startValue, 0, 100000000, STARTING_BALANCE_USD),
        claimed: t.claimed === true };
    }
  }
  const apiKeys = (Array.isArray(v9.apiKeys) ? v9.apiKeys.slice(0, 10) : [])
    .filter((k) => k && /^qex_sim_[a-z0-9]{8,16}$/.test(cleanText(k.prefix, 24)))
    .map((k) => ({ id: cleanText(k.id, 40) || 'key', name: cleanText(k.name, 32) || 'my-key',
      prefix: cleanText(k.prefix, 24), createdAt: Number.isFinite(+k.createdAt) ? Math.round(+k.createdAt) : 0,
      lastUsedAt: 0, revoked: k.revoked === true, simulated: true }));
  const webhooks = (Array.isArray(v9.webhooks) ? v9.webhooks.slice(0, 50) : [])
    .filter((w) => w && typeof w === 'object')
    .map((w) => ({ id: cleanText(w.id, 40) || 'wh', event: cleanText(w.event, 40) || 'ping',
      url: cleanText(w.url, 200), status: cleanText(w.status, 40), simulated: true,
      ts: Number.isFinite(+w.ts) ? Math.round(+w.ts) : 0, detail: cleanText(w.detail, 120) }));
  const v69 = {
    rebalance: { targets: rbTargets, thresholdPct: clamp(rb9.thresholdPct, 0, 50, 5),
      lastAt: Number.isFinite(+rb9.lastAt) ? Math.round(+rb9.lastAt) : 0 },
    staking: cleanYield(v9.staking, false), lending: cleanYield(v9.lending, true),
    nftListings, nftSales, tournaments, apiKeys, webhooks,
    webhookUrl: cleanText(v9.webhookUrl, 200),
  };
  // V70: advisor profile, competition, custom theme (paper only)
  const v0 = body.v70 && typeof body.v70 === 'object' ? body.v70 : {};
  const hex = (c, fallback) => (typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c) ? c.toLowerCase() : fallback);
  const th0 = v0.theme && typeof v0.theme === 'object' ? v0.theme : {};
  const comp0 = v0.competition && typeof v0.competition === 'object' ? v0.competition : {};
  const v70 = {
    riskProfile: ['conservative', 'balanced', 'aggressive'].includes(v0.riskProfile) ? v0.riskProfile : 'balanced',
    goal: ['preserve', 'growth', 'income'].includes(v0.goal) ? v0.goal : 'growth',
    competition: {
      joinedAt: Number.isFinite(+comp0.joinedAt) ? Math.round(+comp0.joinedAt) : 0,
      startValue: clamp(comp0.startValue, 0, 100000000, STARTING_BALANCE_USD),
      claimed: comp0.claimed === true },
    theme: {
      preset: ['dark', 'light', 'midnight', 'emerald', 'sunset', 'custom'].includes(th0.preset) ? th0.preset : 'dark',
      accent: hex(th0.accent, '#a7f36b'), bg: hex(th0.bg, '#060b12'),
      surface: hex(th0.surface, '#0e1722'), text: hex(th0.text, '#e9f1f9'),
      radius: Math.round(clamp(th0.radius, 0, 28, 16)) },
  };

  // V71: advanced orders, margin sim, prediction market, launchpad, referral, security (paper only)
  const v1 = body.v71 && typeof body.v71 === 'object' ? body.v71 : {};
  const tsOr0 = (x) => (Number.isFinite(+x) ? Math.round(+x) : 0);
  const advOrders = (Array.isArray(v1.orders) ? v1.orders.slice(0, 50) : [])
    .filter((o) => o && SYMBOLS.includes(o.symbol) && ['limit', 'stop-limit', 'oco', 'iceberg'].includes(o.type) && cleanAmount(o.amountUsd) > 0)
    .map((o) => ({ id: cleanText(o.id, 40) || 'ord', symbol: o.symbol, type: o.type,
      side: o.type === 'oco' ? 'SELL' : (o.side === 'SELL' ? 'SELL' : 'BUY'),
      amountUsd: clamp(o.amountUsd, 0, 10000000, 0), filledUsd: clamp(o.filledUsd, 0, 10000000, 0),
      limitPrice: cleanAmount(o.limitPrice) ?? 0, triggerPrice: cleanAmount(o.triggerPrice) ?? 0,
      tpPrice: cleanAmount(o.tpPrice) ?? 0, slPrice: cleanAmount(o.slPrice) ?? 0,
      slices: Math.round(clamp(o.slices, 1, 20, 1)),
      status: ['open', 'triggered', 'partial', 'filled', 'cancelled', 'expired'].includes(o.status) ? o.status : 'open',
      createdAt: tsOr0(o.createdAt), filledAt: tsOr0(o.filledAt), expiresAt: tsOr0(o.expiresAt),
      lastEvent: cleanText(o.lastEvent, 60) }));
  const mg1 = v1.margin && typeof v1.margin === 'object' ? v1.margin : {};
  const marginPositions = (Array.isArray(mg1.positions) ? mg1.positions.slice(0, 50) : [])
    .filter((p) => p && SYMBOLS.includes(p.symbol) && cleanAmount(p.margin) > 0 && cleanAmount(p.entry) > 0)
    .map((p) => ({ id: cleanText(p.id, 40) || 'mg', symbol: p.symbol,
      side: p.side === 'short' ? 'short' : 'long', mode: p.mode === 'cross' ? 'cross' : 'isolated',
      margin: clamp(p.margin, 0, 10000000, 0), leverage: Math.round(clamp(p.leverage, 1, 10, 1)),
      entry: cleanAmount(p.entry) ?? 0, interestPaid: clamp(p.interestPaid, 0, 10000000, 0),
      openedAt: tsOr0(p.openedAt), lastInterestAt: tsOr0(p.lastInterestAt),
      status: ['open', 'closed', 'liquidated'].includes(p.status) ? p.status : 'open',
      closedAt: tsOr0(p.closedAt), closePrice: cleanAmount(p.closePrice) ?? 0,
      realizedPnl: p.realizedPnl === null || p.realizedPnl === undefined ? null : Math.round((+p.realizedPnl || 0) * 100) / 100 }));
  const predictions = (Array.isArray(v1.predictions) ? v1.predictions.slice(0, 50) : [])
    .filter((p) => p && SYMBOLS.includes(p.symbol) && cleanAmount(p.strike) > 0 && cleanAmount(p.shares) > 0)
    .map((p) => ({ id: cleanText(p.id, 40) || 'pred', symbol: p.symbol,
      side: p.side === 'NO' ? 'NO' : 'YES', strike: cleanAmount(p.strike) ?? 0,
      sharePrice: clamp(p.sharePrice, 0.01, 0.99, 0.5), shares: clamp(p.shares, 0, 10000000, 0),
      costQex: clamp(p.costQex, 0, 10000000, 0), createdAt: tsOr0(p.createdAt), expiresAt: tsOr0(p.expiresAt),
      status: ['open', 'won', 'lost'].includes(p.status) ? p.status : 'open',
      resolvedAt: tsOr0(p.resolvedAt), resolvePrice: cleanAmount(p.resolvePrice) ?? 0,
      payoutQex: clamp(p.payoutQex, 0, 10000000, 0) }));
  const launchpad = (Array.isArray(v1.launchpad) ? v1.launchpad.slice(0, 50) : [])
    .filter((p) => p && ['mechachain', 'quantia', 'robofi', 'shibarium-quest'].includes(p.projectId) && cleanAmount(p.costQex) > 0)
    .map((p) => ({ id: cleanText(p.id, 40) || 'launch', projectId: p.projectId,
      costQex: clamp(p.costQex, 0, 10000000, 0), tokens: clamp(p.tokens, 0, 1e12, 0),
      claimedTokens: clamp(p.claimedTokens, 0, 1e12, 0), boughtAt: tsOr0(p.boughtAt), simulated: true }));
  const rf1 = v1.referral && typeof v1.referral === 'object' ? v1.referral : {};
  const refCodeOk = (c) => (/^QEX-[A-Z0-9]{6}$/.test(cleanText(c, 16)) ? cleanText(c, 16) : '');
  const sc1 = v1.security && typeof v1.security === 'object' ? v1.security : {};
  const secSessions = (Array.isArray(sc1.sessions) ? sc1.sessions.slice(0, 20) : [])
    .filter((x) => x && typeof x === 'object')
    .map((x) => ({ id: cleanText(x.id, 40) || 'sess', device: cleanText(x.device, 120),
      startedAt: tsOr0(x.startedAt), lastSeenAt: tsOr0(x.lastSeenAt), current: x.current === true }));
  const chk1 = sc1.checklist && typeof sc1.checklist === 'object' ? sc1.checklist : {};
  const v71 = {
    orders: advOrders,
    margin: { balance: clamp(mg1.balance, 0, 100000000, STARTING_BALANCE_USD), positions: marginPositions },
    predictions, launchpad,
    referral: { code: refCodeOk(rf1.code), referredBy: refCodeOk(rf1.referredBy),
      bonusClaimed: rf1.bonusClaimed === true, invites: Math.round(clamp(rf1.invites, 0, 100000, 0)),
      earnedQex: clamp(rf1.earnedQex, 0, 10000000, 0) },
    security: { sessions: secSessions,
      checklist: { twoFaGuideRead: chk1.twoFaGuideRead === true, emailSecured: chk1.emailSecured === true,
        codesPrivate: chk1.codesPrivate === true },
      twoFaGuideRead: sc1.twoFaGuideRead === true },
  };

  // V72: forecast/volatility/derivatives-data settings + whale watchlist (paper only)
  const v2 = body.v72 && typeof body.v72 === 'object' ? body.v72 : {};
  const v72 = {
    symbol: SYMBOLS.includes(v2.symbol) ? v2.symbol : 'BTCUSDT',
    horizon: [6, 24, 72].includes(Math.round(+v2.horizon)) ? Math.round(+v2.horizon) : 24,
    watchlist: [...new Set((Array.isArray(v2.watchlist) ? v2.watchlist : [])
      .map((x) => cleanText(x, 60)).filter((x) => /^whale-[A-Z]{2,5}-\d{1,2}$/.test(x)))].slice(0, 50),
  };
  // V73: savings goals, compound calculator settings, report period, selected copy trader (paper only)
  const v3 = body.v73 && typeof body.v73 === 'object' ? body.v73 : {};
  const goals = (Array.isArray(v3.goals) ? v3.goals.slice(0, 20) : [])
    .filter((g) => g && cleanText(g.name, 40) && cleanAmount(g.target) > 0)
    .map((g) => ({ id: cleanText(g.id, 40) || 'goal', name: cleanText(g.name, 40),
      target: clamp(g.target, 0, 100000000, 0), saved: clamp(g.saved, 0, 100000000, 0),
      monthly: clamp(g.monthly, 0, 10000000, 0),
      deadline: Number.isFinite(+g.deadline) ? Math.round(+g.deadline) : 0,
      createdAt: Number.isFinite(+g.createdAt) ? Math.round(+g.createdAt) : 0 }));
  const cmp3 = v3.compound && typeof v3.compound === 'object' ? v3.compound : {};
  const v73 = {
    goals,
    compound: { principal: clamp(cmp3.principal, 0, 100000000, 10000),
      monthly: clamp(cmp3.monthly, 0, 10000000, 200),
      annualRatePct: clamp(cmp3.annualRatePct, -50, 100, 8),
      years: Math.round(clamp(cmp3.years, 1, 50, 10)),
      compoundsPerYear: [1, 4, 12, 365].includes(Math.round(+cmp3.compoundsPerYear)) ? Math.round(+cmp3.compoundsPerYear) : 12 },
    reportPeriod: v3.reportPeriod === 'weekly' ? 'weekly' : 'daily',
    selectedTrader: USERNAME_RE.test(cleanText(v3.selectedTrader, 20)) ? cleanText(v3.selectedTrader, 20) : '',
  };
  // V75: academy progress, scenario choice, FX pair, risk calculator settings (paper only)
  const v4 = body.v74 && typeof body.v74 === 'object' ? body.v74 : {};
  const LESSON_IDS = ['risk-first','stop-loss','rsi','ema-trend','leverage','drawdown','backtest','expectancy'];
  const FX_CODES = ['USD','EUR','GBP','CHF','MAD','AED','JPY','CAD','AUD','CNY','BTC','ETH','SOL','BNB','XRP','ADA','DOGE','SHIB'];
  const quizBest = {};
  if (v4.quizBest && typeof v4.quizBest === 'object') {
    for (const id of LESSON_IDS) if (v4.quizBest[id] === true) quizBest[id] = true;
  }
  const rc4 = v4.riskCalc && typeof v4.riskCalc === 'object' ? v4.riskCalc : {};
  const v74 = {
    completedLessons: [...new Set((Array.isArray(v4.completedLessons) ? v4.completedLessons : [])
      .map((x) => cleanText(x, 40)).filter((x) => LESSON_IDS.includes(x)))].slice(0, 50),
    quizBest,
    scenario: ['crash','bull','sideways','volatile'].includes(v4.scenario) ? v4.scenario : 'crash',
    fxFrom: FX_CODES.includes(cleanText(v4.fxFrom, 8)) ? cleanText(v4.fxFrom, 8) : 'USD',
    fxTo: FX_CODES.includes(cleanText(v4.fxTo, 8)) ? cleanText(v4.fxTo, 8) : 'EUR',
    fxAmount: clamp(v4.fxAmount, 0, 1000000000, 100),
    riskCalc: { account: clamp(rc4.account, 0, 100000000, 10000),
      riskPct: clamp(rc4.riskPct, 0, 100, 1),
      entry: clamp(rc4.entry, 0, 100000000, 100),
      stop: clamp(rc4.stop, 0, 100000000, 95),
      target: clamp(rc4.target, 0, 100000000, 115),
      leverage: clamp(rc4.leverage, 1, 100, 1),
      winRate: clamp(rc4.winRate, 0, 100, 55),
      avgWin: clamp(rc4.avgWin, 0, 10000000, 150),
      avgLoss: clamp(rc4.avgLoss, 0, 10000000, 100) },
  };

  // V75: notifications, custom watchlists, screener, calendar category, recent commands (paper only)
  const v5 = body.v75 && typeof body.v75 === 'object' ? body.v75 : {};
  const NOTIF_KINDS = ['price', 'robot', 'system', 'trade'];
  const seenNotif = new Set();
  const notifications = (Array.isArray(v5.notifications) ? v5.notifications : [])
    .filter((n) => n && typeof n === 'object')
    .map((n) => ({ id: cleanText(n.id, 60), ts: clamp(n.ts, 0, 4102444800000, 0),
      kind: NOTIF_KINDS.includes(n.kind) ? n.kind : 'system',
      title: cleanText(n.title, 120) || 'Notification', body: cleanText(n.body, 300), read: n.read === true }))
    .filter((n) => n.id && !seenNotif.has(n.id) && seenNotif.add(n.id))
    .sort((a, b) => b.ts - a.ts).slice(0, 50);
  const seenWatch = new Set();
  let watchlists = (Array.isArray(v5.watchlists) ? v5.watchlists : [])
    .filter((w) => w && typeof w === 'object')
    .map((w) => ({ id: cleanText(w.id, 40).toLowerCase().replace(/[^a-z0-9-]/g, ''),
      name: cleanText(w.name, 40) || 'Watchlist',
      symbols: [...new Set((Array.isArray(w.symbols) ? w.symbols : []).filter((x) => SYMBOLS.includes(x)))] }))
    .filter((w) => w.id && !seenWatch.has(w.id) && seenWatch.add(w.id)).slice(0, 10);
  if (!watchlists.length) watchlists = [{ id: 'main', name: 'My watchlist', symbols: ['BTCUSDT', 'ETHUSDT'] }];
  const scr5 = v5.screener && typeof v5.screener === 'object' ? v5.screener : {};
  const v75 = {
    notifications,
    notifFilter: ['all', ...NOTIF_KINDS].includes(v5.notifFilter) ? v5.notifFilter : 'all',
    watchlists,
    activeWatchlist: watchlists.some((w) => w.id === cleanText(v5.activeWatchlist, 40)) ? cleanText(v5.activeWatchlist, 40) : watchlists[0].id,
    screener: { minChange: clamp(scr5.minChange, -100, 100, -100), maxChange: clamp(scr5.maxChange, -100, 100, 100),
      minRsi: clamp(scr5.minRsi, 0, 100, 0), maxRsi: clamp(scr5.maxRsi, 0, 100, 100),
      signal: ['any', 'BUY BIAS', 'SELL BIAS', 'HOLD'].includes(scr5.signal) ? scr5.signal : 'any',
      sort: ['changeDesc', 'changeAsc', 'priceDesc', 'rsiAsc', 'rsiDesc', 'symbol'].includes(scr5.sort) ? scr5.sort : 'changeDesc',
      onlyWatchlist: scr5.onlyWatchlist === true },
    calendarCategory: ['all', 'macro', 'crypto', 'expiry'].includes(v5.calendarCategory) ? v5.calendarCategory : 'all',
    recentCommands: [...new Set((Array.isArray(v5.recentCommands) ? v5.recentCommands : [])
      .map((x) => cleanText(x, 60)).filter((x) => /^[a-z]+:[A-Za-z0-9_-]+$/.test(x)))].slice(0, 8),
  };
  // V76: Charts Pro settings — multi-chart grid symbols, tape window, footprint + profile settings (paper only)
  const v6 = body.v76 && typeof body.v76 === 'object' ? body.v76 : {};
  const gridSymbols = [];
  for (const x of (Array.isArray(v6.gridSymbols) ? v6.gridSymbols : [])) {
    if (SYMBOLS.includes(x) && !gridSymbols.includes(x) && gridSymbols.length < 4) gridSymbols.push(x);
  }
  for (const x of ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT']) {
    if (gridSymbols.length >= 4) break;
    if (!gridSymbols.includes(x)) gridSymbols.push(x);
  }
  const v76 = {
    gridSymbols,
    tapeWindowSec: [10, 30, 60, 120, 300].includes(+v6.tapeWindowSec) ? +v6.tapeWindowSec : 60,
    footprintCandles: [4, 6, 8].includes(+v6.footprintCandles) ? +v6.footprintCandles : 6,
    footprintRows: [6, 8, 10].includes(+v6.footprintRows) ? +v6.footprintRows : 8,
    profileBins: Math.round(clamp(v6.profileBins, 10, 50, 24)),
    valueAreaPct: Math.round(clamp(v6.valueAreaPct, 50, 95, 70)),
  };
  // V77: Patterns settings — swing strength, S/R levels, Fibonacci direction, min confidence (paper only)
  const v7p = body.v77 && typeof body.v77 === 'object' ? body.v77 : {};
  const v77 = {
    swingStrength: Math.round(clamp(v7p.swingStrength, 2, 5, 3)),
    srLevels: Math.round(clamp(v7p.srLevels, 3, 10, 6)),
    fibDirection: ['auto', 'up', 'down'].includes(v7p.fibDirection) ? v7p.fibDirection : 'auto',
    minConfidence: Math.round(clamp(v7p.minConfidence, 0, 90, 40)),
  };
  // V78: Quant ML settings — neural net, genetic, Monte Carlo, walk-forward, Kelly (paper only)
  const v8q = body.v78 && typeof body.v78 === 'object' ? body.v78 : {};
  const v78 = {
    hidden: Math.round(clamp(v8q.hidden, 2, 16, 8)),
    epochs: Math.round(clamp(v8q.epochs, 1, 200, 60)),
    popSize: Math.round(clamp(v8q.popSize, 6, 60, 24)),
    generations: Math.round(clamp(v8q.generations, 1, 40, 12)),
    mcPaths: Math.round(clamp(v8q.mcPaths, 50, 5000, 1000)),
    mcHorizon: Math.round(clamp(v8q.mcHorizon, 1, 365, 90)),
    wfFolds: Math.round(clamp(v8q.wfFolds, 2, 8, 4)),
    kellyFraction: [0.25, 0.5, 1].includes(+v8q.kellyFraction) ? +v8q.kellyFraction : 0.5,
    seed: Math.round(clamp(v8q.seed, 1, 999999, 42)),
  };

  // V79: DeFi Sim — simulated wallet/pools/bridge/swap/sniper/gas (paper only, no real wallet)
  const v9d = body.v79 && typeof body.v79 === 'object' ? body.v79 : {};
  const defiChains = ['ethereum', 'arbitrum', 'polygon', 'bnb', 'solana'];
  const defiTokens = ['USDT', 'BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'ADA', 'DOGE', 'SHIB'];
  const defiPools = ['eth-usdt-lp', 'btc-usdt-lp', 'sol-usdt-farm', 'bnb-usdt-farm', 'usdt-lending-eth', 'usdt-lending-arb', 'matic-usdt-lp', 'eth-staking-sim'];
  const defiDefaultBalances = {
    ethereum: { USDT: 8000, ETH: 0.5, BTC: 0.02 }, arbitrum: { USDT: 1000, ETH: 0.1 },
    polygon: { USDT: 500 }, bnb: { USDT: 500, BNB: 1 }, solana: { USDT: 500, SOL: 5 },
  };
  const defiBalances = {};
  for (const cid of defiChains) {
    defiBalances[cid] = {};
    const src = v9d.balances && typeof v9d.balances === 'object' && v9d.balances[cid] && typeof v9d.balances[cid] === 'object' ? v9d.balances[cid] : null;
    for (const t of defiTokens) {
      const fb = (defiDefaultBalances[cid] && defiDefaultBalances[cid][t]) || 0;
      defiBalances[cid][t] = src ? clamp(src[t], 0, 1000000000, fb) : fb;
    }
  }
  const defiHist = (arr, kind) => (Array.isArray(arr) ? arr : []).filter((x) => x && typeof x === 'object').slice(-50).map((x) => ({
    ts: clamp(x.ts, 0, 4102444800000, 0),
    fromChain: defiChains.includes(x.fromChain) ? x.fromChain : 'ethereum',
    toChain: defiChains.includes(x.toChain) ? x.toChain : 'arbitrum',
    chain: defiChains.includes(x.chain) ? x.chain : 'ethereum',
    token: defiTokens.includes(x.token) ? x.token : 'USDT',
    tokenIn: defiTokens.includes(x.tokenIn) ? x.tokenIn : 'USDT',
    tokenOut: defiTokens.includes(x.tokenOut) ? x.tokenOut : 'ETH',
    amount: clamp(x.amount, 0, 1000000000, 0), amountIn: clamp(x.amountIn, 0, 1000000000, 0),
    amountOut: clamp(x.amountOut, 0, 1000000000, 0), received: clamp(x.received, 0, 1000000000, 0),
    feeUsd: clamp(x.feeUsd, 0, 1000000, 0), gasUsd: clamp(x.gasUsd, 0, 1000000, 0),
    simulated: true, kind,
  }));
  const v9sniper = v9d.sniper && typeof v9d.sniper === 'object' ? v9d.sniper : {};
  const v79 = {
    chain: defiChains.includes(v9d.chain) ? v9d.chain : 'ethereum',
    walletConnected: v9d.walletConnected === true && /^0x[0-9a-f]{40}$/.test(String(v9d.walletAddress || '')),
    walletLabel: String(v9d.walletLabel || '').slice(0, 24),
    walletAddress: /^0x[0-9a-f]{40}$/.test(String(v9d.walletAddress || '')) ? String(v9d.walletAddress) : '',
    signedMessage: String(v9d.signedMessage || '').slice(0, 160),
    balances: defiBalances,
    poolPositions: (Array.isArray(v9d.poolPositions) ? v9d.poolPositions : [])
      .filter((p) => p && defiPools.includes(p.poolId) && +p.amountUsd > 0).slice(0, 16)
      .map((p) => ({ poolId: p.poolId, amountUsd: clamp(p.amountUsd, 0, 10000000, 0), enteredAt: clamp(p.enteredAt, 0, 4102444800000, 0), lastClaimAt: clamp(p.lastClaimAt, 0, 4102444800000, 0), rewardsClaimedUsd: clamp(p.rewardsClaimedUsd, 0, 10000000, 0) })),
    bridgeHistory: defiHist(v9d.bridgeHistory, 'bridge'),
    swapHistory: defiHist(v9d.swapHistory, 'swap'),
    sniper: {
      rarity: ['common', 'rare', 'epic', 'legendary'].includes(v9sniper.rarity) ? v9sniper.rarity : 'rare',
      maxPriceQex: Math.round(clamp(v9sniper.maxPriceQex, 10, 100000, 400)),
      minPower: Math.round(clamp(v9sniper.minPower, 0, 100, 55)),
      watchIds: [...new Set((Array.isArray(v9sniper.watchIds) ? v9sniper.watchIds : []).map((x) => Math.round(+x)).filter((x) => x >= 1 && x <= 777))].slice(0, 100),
    },
    gasAlertGwei: Math.round(clamp(v9d.gasAlertGwei, 1, 500, 30)),
    gasUpdatedAt: clamp(v9d.gasUpdatedAt, 0, 4102444800000, 0),
  };

  // V80: AI Coach — habits, reviews, benchmark, export counters (paper only)
  const v0c = body.v80 && typeof body.v80 === 'object' && !Array.isArray(body.v80) ? body.v80 : {};
  const habitBase = ['plan', 'risk', 'journal', 'no-revenge', 'review', 'limit', 'learn', 'sleep'];
  const habitSeen = new Set(habitBase);
  const customHabits = (Array.isArray(v0c.customHabits) ? v0c.customHabits : [])
    .filter((x) => x && typeof x === 'object')
    .map((x) => ({ id: String(x.id || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 32), label: String(x.label || '').slice(0, 60) }))
    .filter((x) => x.id && x.label && !habitSeen.has(x.id) && habitSeen.add(x.id)).slice(0, 12);
  const validHabits = new Set([...habitBase, ...customHabits.map((x) => x.id)]);
  const checks = {};
  const rawChecks = v0c.checks && typeof v0c.checks === 'object' && !Array.isArray(v0c.checks) ? v0c.checks : {};
  for (const k of Object.keys(rawChecks).sort().slice(-120)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) continue;
    const ids = [...new Set((Array.isArray(rawChecks[k]) ? rawChecks[k] : []).map(String).filter((id) => validHabits.has(id)))];
    if (ids.length) checks[k] = ids;
  }
  const v0b = v0c.benchmark && typeof v0c.benchmark === 'object' ? v0c.benchmark : {};
  const v80 = {
    customHabits, checks,
    reviews: (Array.isArray(v0c.reviews) ? v0c.reviews : []).filter((r) => r && typeof r === 'object').slice(-60).map((r) => ({
      date: /^\d{4}-\d{2}-\d{2}$/.test(String(r.date || '')) ? String(r.date) : '',
      grade: ['A', 'B', 'C', 'D', 'F'].includes(r.grade) ? r.grade : 'C',
      score: Math.round(clamp(r.score, 0, 100, 0)), pnl: clamp(r.pnl, -1000000, 1000000, 0),
      trades: Math.round(clamp(r.trades, 0, 10000, 0)), closed: Math.round(clamp(r.closed, 0, 10000, 0)),
      focus: String(r.focus || '').slice(0, 160), ts: clamp(r.ts, 0, 4102444800000, 0),
    })).filter((r) => r.date),
    benchmark: { btcStartPrice: clamp(v0b.btcStartPrice, 0, 10000000, 0), startValue: +v0b.startValue > 0 ? clamp(v0b.startValue, 1, 10000000, STARTING_BALANCE_USD) : STARTING_BALANCE_USD, startedAt: clamp(v0b.startedAt, 0, 4102444800000, 0) },
    goal: String(v0c.goal || '').slice(0, 120), coachNote: String(v0c.coachNote || '').slice(0, 240),
    exportCount: Math.round(clamp(v0c.exportCount, 0, 100000, 0)), lastExportAt: clamp(v0c.lastExportAt, 0, 4102444800000, 0),
  };
  // V82: accessibility / bottom-nav / FAQ prefs (paper only)
  const v1c = body.v81 && typeof body.v81 === 'object' && !Array.isArray(body.v81) ? body.v81 : {};
  const faqIds81 = new Set(['paper','start','login','robot-login','robot','leverage','qex','nft','offline','install','bottomnav','data','a11y','print']);
  const v81 = {
    largeText: v1c.largeText === true, reduceMotion: v1c.reduceMotion === true, highContrast: v1c.highContrast === true,
    bottomNav: v1c.bottomNav !== false,
    faqOpen: [...new Set((Array.isArray(v1c.faqOpen) ? v1c.faqOpen : []).map(String).filter((id) => faqIds81.has(id)))].slice(0, 20),
    helpSeenAt: clamp(v1c.helpSeenAt, 0, 4102444800000, 0),
    offlineEvents: Math.round(clamp(v1c.offlineEvents, 0, 10000, 0)),
  };
  // V82: advanced-indicator chart overlay selector prefs (paper only)
  const v2c = body.v82 && typeof body.v82 === 'object' && !Array.isArray(body.v82) ? body.v82 : {};
  const overlayIds82 = new Set(['ema', 'ichimoku', 'vwap', 'supertrend', 'sar', 'bollinger']);
  const oscIds82 = new Set(['stochastic', 'cci', 'williams', 'obv']);
  const v82 = {
    overlays: [...new Set((Array.isArray(v2c.overlays) ? v2c.overlays : []).map(String).filter((id) => overlayIds82.has(id)))].slice(0, 6),
    oscillator: oscIds82.has(v2c.oscillator) ? v2c.oscillator : 'stochastic',
  };
  // V83: order-flow settings, spread history, paper execution snapshots (paper only)
  const v3c = body.v83 && typeof body.v83 === 'object' && !Array.isArray(body.v83) ? body.v83 : {};
  const num83 = (value, lo, hi) => (value === null || value === undefined || !Number.isFinite(+value) ? null : Math.min(hi, Math.max(lo, +value)));
  const spreadHistory83 = (Array.isArray(v3c.spreadHistory) ? v3c.spreadHistory : [])
    .filter((x) => x && SYMBOLS.includes(x.symbol) && Number.isFinite(+x.ts) && Number.isFinite(+x.spreadBps))
    .slice(-240)
    .map((x) => ({ symbol: x.symbol, ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), bid: num83(x.bid, 0, 100000000), ask: num83(x.ask, 0, 100000000),
      mid: num83(x.mid, 0, 100000000), spread: num83(x.spread, 0, 100000000), spreadBps: num83(x.spreadBps, 0, 100000) }));
  const executions83 = (Array.isArray(v3c.executions) ? v3c.executions : []).slice(0, 100)
    .filter((x) => x && SYMBOLS.includes(x.symbol))
    .map((x) => ({ id: cleanText(x.id, 40), tradeId: cleanText(x.tradeId, 40), ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), symbol: x.symbol,
      side: x.side === 'SELL' ? 'SELL' : 'BUY', source: x.source === 'robot' ? 'robot' : 'manual', notional: clamp(x.notional, 0, 100000000, 0),
      arrivalMid: num83(x.arrivalMid, 0, 100000000), fillPrice: num83(x.fillPrice, 0, 100000000), bestBid: num83(x.bestBid, 0, 100000000), bestAsk: num83(x.bestAsk, 0, 100000000),
      spreadBps: num83(x.spreadBps, 0, 100000), shortfallBps: num83(x.shortfallBps, -100000, 100000),
      estimatedSlippageBps: num83(x.estimatedSlippageBps, -100000, 100000), feeBps: clamp(x.feeBps, 0, 1000, 0),
      totalCostBps: num83(x.totalCostBps, -100000, 100000), estimatedCostUsd: num83(x.estimatedCostUsd, -100000000, 100000000), bookFillPct: num83(x.bookFillPct, 0, 100) }));
  const v83 = {
    depthLevels: Math.round(clamp(v3c.depthLevels, 1, 20, 10)),
    tradeWindow: Math.round(clamp(v3c.tradeWindow, 5, 500, 60)),
    orderUsd: clamp(v3c.orderUsd, 10, 1000000, 1000),
    side: v3c.side === 'SELL' ? 'SELL' : 'BUY',
    feeBps: clamp(v3c.feeBps, 0, 1000, 10),
    spreadHistory: spreadHistory83,
    executions: executions83,
  };
  // V84: market-structure settings + pairs simulation log (paper only)
  const v4c = body.v84 && typeof body.v84 === 'object' && !Array.isArray(body.v84) ? body.v84 : {};
  const pairA84 = SYMBOLS.includes(v4c.pairA) ? v4c.pairA : 'BTCUSDT';
  let pairB84 = SYMBOLS.includes(v4c.pairB) ? v4c.pairB : 'ETHUSDT';
  if (pairB84 === pairA84) pairB84 = SYMBOLS.find((s) => s !== pairA84) || 'ETHUSDT';
  const pairsLog84 = (Array.isArray(v4c.pairsLog) ? v4c.pairsLog : []).slice(0, 20)
    .filter((x) => x && SYMBOLS.includes(x.pairA) && SYMBOLS.includes(x.pairB) && x.pairA !== x.pairB)
    .map((x) => ({ ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), pairA: x.pairA, pairB: x.pairB,
      trades: Math.round(clamp(x.trades, 0, 10000, 0)), pnl: clamp(x.pnl, -100000000, 100000000, 0),
      winRate: x.winRate === null || x.winRate === undefined || !Number.isFinite(+x.winRate) ? null : clamp(x.winRate, 0, 100, 0),
      budget: clamp(x.budget, 0, 100000000, 0) }));
  const v84 = {
    lookback: Math.round(clamp(v4c.lookback, 30, 500, 100)),
    swingStrength: Math.round(clamp(v4c.swingStrength, 1, 5, 2)),
    pairA: pairA84, pairB: pairB84,
    zEntry: clamp(v4c.zEntry, 0.5, 5, 2), zExit: clamp(v4c.zExit, 0, 3, 0.5), zStop: clamp(v4c.zStop, 1, 8, 3.5),
    pairBudget: clamp(v4c.pairBudget, 10, 1000000, 1000), feeBps: clamp(v4c.feeBps, 0, 1000, 10),
    mrZ: clamp(v4c.mrZ, 0.5, 5, 2), breakoutLookback: Math.round(clamp(v4c.breakoutLookback, 5, 100, 20)),
    pairsLog: pairsLog84,
  };
  // V85: options Greeks/smile/IV/strategy settings + simulation log (paper only)
  const v5c = body.v85 && typeof body.v85 === 'object' && !Array.isArray(body.v85) ? body.v85 : {};
  const nullable85 = (x) => x === null || x === undefined || !Number.isFinite(+x) ? null : clamp(x, -100000000, 100000000, 0);
  const strategies85 = ['long straddle', 'short straddle', 'long strangle', 'short strangle', 'iron condor', 'delta hedge'];
  const log85 = (Array.isArray(v5c.log) ? v5c.log : []).slice(0, 20)
    .filter((x) => x && SYMBOLS.includes(x.symbol) && strategies85.includes(x.strategy))
    .map((x) => ({ ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), symbol: x.symbol, strategy: x.strategy,
      netDebit: nullable85(x.netDebit), maxLoss: nullable85(x.maxLoss), maxProfit: nullable85(x.maxProfit),
      breakevenLow: nullable85(x.breakevenLow), breakevenHigh: nullable85(x.breakevenHigh) }));
  const v85 = {
    symbol: SYMBOLS.includes(v5c.symbol) ? v5c.symbol : 'BTCUSDT',
    days: Math.round(clamp(v5c.days, 1, 365, 30)), volPct: clamp(v5c.volPct, 5, 300, 60),
    ratePct: clamp(v5c.ratePct, -5, 20, 2), strikePct: clamp(v5c.strikePct, 50, 150, 100),
    skew: clamp(v5c.skew, -2, 2, 0.35), curvature: clamp(v5c.curvature, 0, 5, 1.2),
    contracts: clamp(v5c.contracts, 0.0001, 10000, 1),
    ivType: v5c.ivType === 'put' ? 'put' : 'call',
    ivMarketPrice: clamp(v5c.ivMarketPrice, 0, 1000000000, 0),
    straddleSide: v5c.straddleSide === 'short' ? 'short' : 'long',
    strangleWidthPct: clamp(v5c.strangleWidthPct, 1, 50, 10),
    condorWidthPct: clamp(v5c.condorWidthPct, 1, 40, 10),
    condorWingPct: clamp(v5c.condorWingPct, 1, 40, 10),
    hedgeSteps: Math.round(clamp(v5c.hedgeSteps, 2, 50, 10)),
    hedgeMovePct: clamp(v5c.hedgeMovePct, 0.1, 20, 2),
    feeBps: clamp(v5c.feeBps, 0, 1000, 10), log: log85,
  };
  // V86: portfolio risk settings + snapshot log (paper only)
  const v6c = body.v86 && typeof body.v86 === 'object' && !Array.isArray(body.v86) ? body.v86 : {};
  const nullable86 = (x) => x === null || x === undefined || !Number.isFinite(+x) ? null : clamp(x, -100000000, 100000000, 0);
  const scenarios86 = ['crypto-crash', 'btc-selloff', 'alt-crash', 'regulation', 'vol-spike', 'melt-up'];
  const log86 = (Array.isArray(v6c.log) ? v6c.log : []).slice(0, 20)
    .filter((x) => x && scenarios86.includes(x.scenario))
    .map((x) => ({ ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), confidence: clamp(x.confidence, 50, 99.9, 95),
      varPct: nullable86(x.varPct), cvarPct: nullable86(x.cvarPct), value: clamp(x.value, 0, 1000000000, 0),
      scenario: x.scenario, stressPnlPct: nullable86(x.stressPnlPct) }));
  const v86 = {
    lookback: Math.round(clamp(v6c.lookback, 30, 500, 120)),
    confidence: [90, 95, 97.5, 99].includes(+v6c.confidence) ? +v6c.confidence : 95,
    horizonDays: Math.round(clamp(v6c.horizonDays, 1, 30, 1)),
    riskFreePct: clamp(v6c.riskFreePct, -5, 20, 2), tau: clamp(v6c.tau, 0.001, 1, 0.05),
    viewSymbol: SYMBOLS.includes(v6c.viewSymbol) ? v6c.viewSymbol : 'BTCUSDT',
    viewReturnPct: clamp(v6c.viewReturnPct, -90, 300, 10),
    viewConfidence: clamp(v6c.viewConfidence, 1, 99, 50),
    maxWeightPct: clamp(v6c.maxWeightPct, 15, 100, 60),
    frontierPoints: Math.round(clamp(v6c.frontierPoints, 4, 40, 12)), log: log86,
  };

  // V87: backtest lab settings + snapshot log (paper only)
  const v7c = body.v87 && typeof body.v87 === 'object' && !Array.isArray(body.v87) ? body.v87 : {};
  const nullable87 = (x) => x === null || x === undefined || !Number.isFinite(+x) ? null : clamp(x, -100000000, 100000000, 0);
  const verdicts87 = ['low', 'moderate', 'high', 'severe'];
  const log87 = (Array.isArray(v7c.log) ? v7c.log : []).slice(0, 20)
    .filter((x) => x && SYMBOLS.includes(x.symbol) && verdicts87.includes(x.verdict))
    .map((x) => ({ ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), symbol: x.symbol,
      score: Math.round(clamp(x.score, 0, 100, 0)), verdict: x.verdict,
      oosPnlPct: nullable87(x.oosPnlPct), bestStopLoss: clamp(x.bestStopLoss, 0.1, 50, 2),
      bestTakeProfit: clamp(x.bestTakeProfit, 0.1, 100, 4) }));
  const v87 = {
    symbol: SYMBOLS.includes(v7c.symbol) ? v7c.symbol : 'BTCUSDT',
    folds: Math.round(clamp(v7c.folds, 2, 8, 4)),
    mode: v7c.mode === 'rolling' ? 'rolling' : 'anchored',
    feeBps: clamp(v7c.feeBps, 0, 1000, 10), slippageBps: clamp(v7c.slippageBps, 0, 1000, 5),
    clusterK: Math.round(clamp(v7c.clusterK, 2, 6, 3)),
    seasonBy: ['hour', 'weekday', 'month'].includes(v7c.seasonBy) ? v7c.seasonBy : 'weekday',
    log: log87,
  };
    // V88: macro & news desk settings + snapshot log (paper only, simulated data)
  const v8c = body.v88 && typeof body.v88 === 'object' && !Array.isArray(body.v88) ? body.v88 : {};
  const regimes88 = ['Expansion', 'Recovery / soft landing', 'Slowdown', 'Contraction risk'];
  const regions88 = ['US', 'EU', 'UK', 'JP', 'CN'];
  const scenarios88 = ['base', 'hawkish', 'dovish', 'stagflation'];
  const log88 = (Array.isArray(v8c.log) ? v8c.log : []).slice(0, 20)
    .filter((x) => x && regions88.includes(x.region) && regimes88.includes(x.regime))
    .map((x) => ({ ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), region: x.region,
      scenario: scenarios88.includes(x.scenario) ? x.scenario : 'base',
      macroScore: Math.round(clamp(x.macroScore, 0, 100, 0)), regime: x.regime,
      cpi: clamp(x.cpi, -5, 30, 0), spread2s10sBps: clamp(x.spread2s10sBps, -1000, 1000, 0) }));
  const v88 = {
    region: regions88.includes(v8c.region) ? v8c.region : 'US',
    scenario: scenarios88.includes(v8c.scenario) ? v8c.scenario : 'base',
    summaryCount: Math.round(clamp(v8c.summaryCount, 1, 10, 5)),
    earningsDays: Math.round(clamp(v8c.earningsDays, 7, 90, 30)),
    seed: Math.round(clamp(v8c.seed, 1, 999999, 88)), log: log88,
  };
    // V89: social buzz desk settings + snapshot log (paper only, simulated data)
  const v9c = body.v89 && typeof body.v89 === 'object' && !Array.isArray(body.v89) ? body.v89 : {};
  const platforms89 = ['all', 'x', 'telegram', 'reddit', 'youtube'];
  const memeTickers89 = ['SIMDOGE', 'SIMPEPE', 'MOONCAT', 'ROBOPUP', 'PAPERFROG', 'SIMSHIB', 'TURBOSIM', 'DIAMONDSIM', 'SIMMOON', 'GLITCHCAT', 'SIMWOJAK', 'ROCKETSIM'];
  const log89 = (Array.isArray(v9c.log) ? v9c.log : []).slice(0, 20)
    .filter((x) => x && platforms89.includes(x.platform))
    .map((x) => ({ ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), platform: x.platform,
      sentimentScore: Math.round(clamp(x.sentimentScore, -100, 100, 0)),
      memeCount: Math.round(clamp(x.memeCount, 0, 1000, 0)),
      airdropCount: Math.round(clamp(x.airdropCount, 0, 1000, 0)),
      presaleCount: Math.round(clamp(x.presaleCount, 0, 1000, 0)),
      highRiskCount: Math.round(clamp(x.highRiskCount, 0, 1000, 0)) }));
  const v89 = {
    platform: platforms89.includes(v9c.platform) ? v9c.platform : 'all',
    riskFilter: ['all', 'low', 'medium', 'high', 'extreme'].includes(v9c.riskFilter) ? v9c.riskFilter : 'all',
    minScore: Math.round(clamp(v9c.minScore, 0, 100, 0)),
    seed: Math.round(clamp(v9c.seed, 1, 999999, 89)),
    focus: memeTickers89.includes(v9c.focus) ? v9c.focus : 'SIMDOGE', log: log89,
  };

  // V94: wealth planner settings + snapshot log (paper only, simulated)
  const w90c = body.v90 && typeof body.v90 === 'object' && !Array.isArray(body.v90) ? body.v90 : {};
  const profiles90 = ['conservative', 'balanced', 'growth', 'aggressive'];
  const log90 = (Array.isArray(w90c.log) ? w90c.log : []).slice(0, 20)
    .filter((x) => x && profiles90.includes(x.profile))
    .map((x) => ({ ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), profile: x.profile,
      capital: clamp(x.capital, 0, 100000000, 0),
      retirementFv: clamp(x.retirementFv, 0, 1000000000, 0),
      goalPct: clamp(x.goalPct, 0, 10000, 0),
      taxSaved: clamp(x.taxSaved, 0, 100000000, 0),
      dividendIncome: clamp(x.dividendIncome, 0, 100000000, 0),
      bondIncome: clamp(x.bondIncome, 0, 100000000, 0),
      rentCashflow: clamp(x.rentCashflow, -100000000, 100000000, 0) }));
  const v90 = {
    profile: profiles90.includes(w90c.profile) ? w90c.profile : 'balanced',
    capital: clamp(w90c.capital, 100, 10000000, 10000),
    monthly: clamp(w90c.monthly, 0, 100000, 300),
    years: Math.round(clamp(w90c.years, 1, 50, 20)),
    returnPct: clamp(w90c.returnPct, -5, 20, 7),
    inflationPct: clamp(w90c.inflationPct, -2, 15, 2),
    taxRatePct: clamp(w90c.taxRatePct, 0, 60, 20),
    goal: clamp(w90c.goal, 1000, 100000000, 250000),
    seed: Math.round(clamp(w90c.seed, 1, 999999, 90)), log: log90,
  };

  // V94: game center state (paper only, simulated)
  const g91c = body.v91 && typeof body.v91 === 'object' && !Array.isArray(body.v91) ? body.v91 : {};
  const symbols91 = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'ADAUSDT', 'DOGEUSDT', 'SHIBUSDT'];
  const day91 = (s) => (typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '');
  const cells91 = (a) => [...new Set((Array.isArray(a) ? a : []).map((x) => Math.round(+x)).filter((x) => x >= 0 && x <= 24))].slice(0, 25);
  const daily91 = g91c.daily && typeof g91c.daily === 'object' ? g91c.daily : {};
  const kinds91 = ['game', 'battle', 'challenge', 'spin', 'treasure', 'season', 'reset'];
  const log91 = (Array.isArray(g91c.log) ? g91c.log : []).slice(0, 30)
    .filter((x) => x && kinds91.includes(x.kind))
    .map((x) => ({ ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), kind: x.kind,
      points: clamp(x.points, -100000, 100000, 0),
      score: Math.round(clamp(x.score, 0, 1000000, 0)) }));
  const v91 = {
    symbol: symbols91.includes(g91c.symbol) ? g91c.symbol : 'BTCUSDT',
    seed: Math.round(clamp(g91c.seed, 1, 999999, 91)),
    chips: Math.round(clamp(g91c.chips, 0, 1000000, 1000)),
    round: Math.round(clamp(g91c.round, 0, 1000000, 0)),
    wins: Math.round(clamp(g91c.wins, 0, 1000000, 0)),
    losses: Math.round(clamp(g91c.losses, 0, 1000000, 0)),
    streak: Math.round(clamp(g91c.streak, -10000, 10000, 0)),
    bestStreak: Math.round(clamp(g91c.bestStreak, 0, 10000, 0)),
    battleRound: Math.round(clamp(g91c.battleRound, 0, 1000000, 0)),
    battleWins: Math.round(clamp(g91c.battleWins, 0, 1000000, 0)),
    battleLosses: Math.round(clamp(g91c.battleLosses, 0, 1000000, 0)),
    battleDraws: Math.round(clamp(g91c.battleDraws, 0, 1000000, 0)),
    playerScore: Math.round(clamp(g91c.playerScore, 0, 1000000, 0)),
    aiScore: Math.round(clamp(g91c.aiScore, 0, 1000000, 0)),
    dayKey: day91(g91c.dayKey),
    daily: { game: Math.round(clamp(daily91.game, 0, 1000, 0)),
      battle: Math.round(clamp(daily91.battle, 0, 1000, 0)),
      spin: Math.round(clamp(daily91.spin, 0, 10, 0)),
      treasure: Math.round(clamp(daily91.treasure, 0, 100, 0)),
      win: Math.round(clamp(daily91.win, 0, 1000, 0)) },
    claimedChallenges: [...new Set((Array.isArray(g91c.claimedChallenges) ? g91c.claimedChallenges : [])
      .filter((s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}:[a-z-]+$/.test(s)))].slice(0, 60),
    lastSpinDay: day91(g91c.lastSpinDay),
    spinCount: Math.round(clamp(g91c.spinCount, 0, 100000, 0)),
    lastSpinReward: Math.round(clamp(g91c.lastSpinReward, 0, 10000, 0)),
    huntDay: day91(g91c.huntDay), dug: cells91(g91c.dug), found: cells91(g91c.found).slice(0, 3),
    attempts: Math.round(clamp(g91c.attempts, 0, 8, 0)),
    seasonId: typeof g91c.seasonId === 'string' && /^\d{4}-\d{2}$/.test(g91c.seasonId) ? g91c.seasonId : '',
    seasonScore: Math.round(clamp(g91c.seasonScore, 0, 1000000, 0)),
    claimedSeasons: [...new Set((Array.isArray(g91c.claimedSeasons) ? g91c.claimedSeasons : [])
      .filter((s) => typeof s === 'string' && /^\d{4}-\d{2}$/.test(s)))].slice(0, 24),
    log: log91,
  };

  // V94: NFT Lab state — avatar generator, fusion, NFT staking, floor/trait/mint-calendar prefs (paper only, simulated)
  const n92c = body.v92 && typeof body.v92 === 'object' && !Array.isArray(body.v92) ? body.v92 : {};
  const av92 = n92c.avatar && typeof n92c.avatar === 'object' ? n92c.avatar : {};
  const styles92 = ['mechanic', 'racer', 'cyber', 'gold', 'mint', 'void'];
  const rarities92 = ['common', 'rare', 'epic', 'legendary'];
  const fused92 = (Array.isArray(n92c.fused) ? n92c.fused : []).slice(0, 100).map((x) => {
    if (!x || typeof x !== 'object') return null;
    const parents = (Array.isArray(x.parents) ? x.parents : []).map((n) => Math.round(+n)).filter((n) => n >= 1 && n <= 777);
    if (parents.length !== 2 || parents[0] === parents[1]) return null;
    const traits = x.traits && typeof x.traits === 'object' ? x.traits : {};
    const cleanTraits = {};
    for (const key of ['background', 'body', 'visor', 'tool', 'accessory', 'eyes', 'aura']) {
      cleanTraits[key] = typeof traits[key] === 'string' ? traits[key].slice(0, 40) : '';
    }
    return { id: typeof x.id === 'string' && /^F\d{1,7}$/.test(x.id) ? x.id : 'F' + parents[0] + 'x' + parents[1],
      parents, rarity: rarities92.includes(x.rarity) ? x.rarity : 'common',
      power: Math.round(clamp(x.power, 0, 100, 50)), traits: cleanTraits,
      createdAt: Math.round(clamp(x.createdAt, 0, 4102444800000, 0)) };
  }).filter(Boolean);
  const seenStake92 = new Set();
  const staked92 = (Array.isArray(n92c.staked) ? n92c.staked : []).slice(0, 777).map((x) => {
    if (!x || typeof x !== 'object') return null;
    const tokenId = Math.round(+x.tokenId);
    if (!(tokenId >= 1 && tokenId <= 777) || seenStake92.has(tokenId)) return null;
    seenStake92.add(tokenId);
    return { tokenId,
      stakedAt: Math.round(clamp(x.stakedAt, 0, 4102444800000, 0)),
      lastClaimAt: Math.round(clamp(x.lastClaimAt, 0, 4102444800000, 0)),
      claimedQex: clamp(x.claimedQex, 0, 10000000, 0) };
  }).filter(Boolean);
  const kinds92 = ['avatar', 'fusion', 'stake', 'claim', 'unstake', 'reminder'];
  const log92 = (Array.isArray(n92c.log) ? n92c.log : []).slice(0, 30)
    .filter((x) => x && kinds92.includes(x.kind))
    .map((x) => ({ ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), kind: x.kind,
      points: clamp(x.points, -100000, 100000, 0) }));
  const v92 = {
    seed: Math.round(clamp(n92c.seed, 1, 999999, 92)),
    avatar: { prompt: typeof av92.prompt === 'string' ? av92.prompt.slice(0, 80) : 'turbo mechanic robot with golden wrench',
      style: styles92.includes(av92.style) ? av92.style : 'mechanic',
      seed: Math.round(clamp(av92.seed, 1, 999999, 92)),
      name: typeof av92.name === 'string' ? av92.name.slice(0, 60) : '',
      generatedAt: Math.round(clamp(av92.generatedAt, 0, 4102444800000, 0)) },
    fused: fused92,
    fusionCount: Math.round(clamp(n92c.fusionCount, 0, 100000, 0)),
    staked: staked92,
    totalStakedClaimed: clamp(n92c.totalStakedClaimed, 0, 10000000, 0),
    reminders: [...new Set((Array.isArray(n92c.reminders) ? n92c.reminders : [])
      .filter((x) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x)))].slice(0, 60),
    log: log92,
  };
  // V94: automation center state — voice, daily report, smart alerts, rules, webhook/telegram sims (paper only)
  const n93c = body.v93 && typeof body.v93 === 'object' && !Array.isArray(body.v93) ? body.v93 : {};
  const str93 = (x, n, fb) => (typeof x === 'string' && x ? x.slice(0, n) : fb);
  const ts93 = (x) => Math.round(clamp(x, 0, 4102444800000, 0));
  const metrics93 = ['price', 'change', 'rsi', 'score', 'volumeRatio'];
  const ops93 = ['>', '<', '>=', '<='];
  const channels93 = ['app', 'voice', 'telegram', 'webhook'];
  const voice93 = n93c.voice && typeof n93c.voice === 'object' ? n93c.voice : {};
  const report93 = n93c.report && typeof n93c.report === 'object' ? n93c.report : {};
  const webhook93 = n93c.webhook && typeof n93c.webhook === 'object' ? n93c.webhook : {};
  const telegram93 = n93c.telegram && typeof n93c.telegram === 'object' ? n93c.telegram : {};
  const log93 = (arr, kinds) => (Array.isArray(arr) ? arr : []).slice(0, 50)
    .filter((x) => x && typeof x === 'object' && kinds.includes(x.kind))
    .map((x) => ({ ts: ts93(x.ts), kind: x.kind, text: str93(x.text, 300, '') }));
  const seenAlert93 = new Set();
  const smartAlerts93 = (Array.isArray(n93c.smartAlerts) ? n93c.smartAlerts : []).slice(0, 30).map((a) => {
    if (!a || typeof a !== 'object' || !SYMBOLS.includes(a.symbol) || !metrics93.includes(a.metric) || !ops93.includes(a.op)) return null;
    const id = str93(a.id, 40, ''); if (!id || seenAlert93.has(id)) return null; seenAlert93.add(id);
    return { id, name: str93(a.name, 60, 'Smart alert'), symbol: a.symbol, metric: a.metric, op: a.op,
      threshold: clamp(a.threshold, -10000000, 10000000, 0),
      metric2: metrics93.includes(a.metric2) ? a.metric2 : '', op2: ops93.includes(a.op2) ? a.op2 : '>',
      threshold2: clamp(a.threshold2, -10000000, 10000000, 0),
      combine: a.combine === 'OR' ? 'OR' : 'AND', channel: channels93.includes(a.channel) ? a.channel : 'app',
      cooldownMin: Math.round(clamp(a.cooldownMin, 1, 10080, 60)), repeat: a.repeat === 'once' ? 'once' : 'repeat',
      enabled: a.enabled !== false, lastFiredAt: ts93(a.lastFiredAt), createdAt: ts93(a.createdAt) };
  }).filter(Boolean);
  const triggers93 = ['price', 'change_pct', 'rsi', 'daily_time', 'portfolio_pnl'];
  const actions93 = ['notify', 'voice', 'telegram', 'webhook', 'paper_buy', 'paper_sell', 'robot_start', 'robot_stop', 'report'];
  const seenRule93 = new Set();
  const rules93 = (Array.isArray(n93c.rules) ? n93c.rules : []).slice(0, 30).map((r) => {
    if (!r || typeof r !== 'object' || !triggers93.includes(r.trigger) || !actions93.includes(r.action)) return null;
    const id = str93(r.id, 40, ''); if (!id || seenRule93.has(id)) return null; seenRule93.add(id);
    return { id, name: str93(r.name, 60, 'Automation rule'), trigger: r.trigger,
      symbol: SYMBOLS.includes(r.symbol) ? r.symbol : 'BTCUSDT', op: ops93.includes(r.op) ? r.op : '>',
      threshold: clamp(r.threshold, -10000000, 10000000, 0),
      time: /^([01]\d|2[0-3]):[0-5]\d$/.test(String(r.time || '')) ? r.time : '08:00',
      action: r.action, amount: Math.round(clamp(r.amount, 10, 1000, 50) * 100) / 100,
      cooldownMin: Math.round(clamp(r.cooldownMin, 1, 10080, 60)),
      maxPerDay: Math.round(clamp(r.maxPerDay, 1, 100, 5)),
      enabled: r.enabled !== false, lastFiredAt: ts93(r.lastFiredAt),
      lastDay: /^\d{4}-\d{2}-\d{2}$/.test(String(r.lastDay || '')) ? r.lastDay : '',
      runsToday: Math.round(clamp(r.runsToday, 0, 1000, 0)), createdAt: ts93(r.createdAt) };
  }).filter(Boolean);
  const v93 = {
    seed: Math.round(clamp(n93c.seed, 1, 999999, 93)),
    voice: { lang: ['en-US', 'ar-MA', 'ar-SA', 'fr-FR', 'es-ES'].includes(voice93.lang) ? voice93.lang : 'en-US',
      rate: Math.round(clamp(voice93.rate, 0.5, 2, 1) * 100) / 100, autoSpeak: voice93.autoSpeak !== false,
      log: log93(voice93.log, ['heard', 'said', 'error']).slice(0, 30) },
    report: { auto: report93.auto !== false, hour: Math.round(clamp(report93.hour, 0, 23, 8)),
      lastDay: /^\d{4}-\d{2}-\d{2}$/.test(String(report93.lastDay || '')) ? report93.lastDay : '',
      history: (Array.isArray(report93.history) ? report93.history : []).slice(0, 14)
        .filter((x) => x && /^\d{4}-\d{2}-\d{2}$/.test(String(x.dateKey || '')))
        .map((x) => ({ dateKey: x.dateKey, mood: ['risk-on', 'risk-off', 'mixed', 'unknown'].includes(x.mood) ? x.mood : 'mixed',
          summary: str93(x.summary, 600, ''), ts: ts93(x.ts) })) },
    smartAlerts: smartAlerts93,
    alertLog: log93(n93c.alertLog, ['fired', 'test', 'created']),
    rules: rules93,
    ruleLog: log93(n93c.ruleLog, ['fired', 'test', 'created', 'blocked']),
    webhook: { url: str93(webhook93.url, 300, 'https://example.com/quant-hook'),
      event: ['alert', 'trade', 'report', 'rule', 'test'].includes(webhook93.event) ? webhook93.event : 'alert',
      log: (Array.isArray(webhook93.log) ? webhook93.log : []).slice(0, 50)
        .filter((x) => x && typeof x === 'object')
        .map((x) => ({ ts: ts93(x.ts), event: str93(x.event, 30, 'quant.test'),
          status: Math.round(clamp(x.status, 0, 999, 0)),
          latencyMs: Math.round(clamp(x.latencyMs, 0, 60000, 0)), host: str93(x.host, 120, '') })) },
    telegram: { botName: /^[A-Za-z0-9_]{3,32}$/.test(String(telegram93.botName || '')) ? telegram93.botName : 'QuantExtremeBot',
      chat: (Array.isArray(telegram93.chat) ? telegram93.chat : []).slice(-60)
        .filter((x) => x && typeof x === 'object' && ['user', 'bot'].includes(x.from))
        .map((x) => ({ ts: ts93(x.ts), from: x.from, text: str93(x.text, 600, '') })) },
  };

  // V94: global settings — language/RTL/currency/timezone/refresh/backup-slot metadata (paper only, simulated cloud)
  const n94c = body.v94 && typeof body.v94 === 'object' && !Array.isArray(body.v94) ? body.v94 : {};
  const rates94 = n94c.rates && typeof n94c.rates === 'object' ? n94c.rates : {};
  const zones94 = ['auto', 'Europe/Amsterdam', 'Africa/Casablanca', 'Europe/Madrid', 'Europe/Paris', 'Europe/Berlin', 'UTC', 'America/New_York', 'Asia/Dubai', 'Asia/Tokyo'];
  const seenSlot94 = new Set();
  const slots94 = (Array.isArray(n94c.backupSlots) ? n94c.backupSlots : []).slice(0, 5).map((s) => {
    if (!s || typeof s !== 'object') return null;
    const id = typeof s.id === 'string' ? s.id.slice(0, 40) : '';
    if (!id || seenSlot94.has(id)) return null;
    seenSlot94.add(id);
    return { id, name: typeof s.name === 'string' && s.name ? s.name.slice(0, 60) : 'Backup',
      ts: Math.round(clamp(s.ts, 0, 4102444800000, 0)), size: Math.round(clamp(s.size, 0, 5000000, 0)),
      hash: typeof s.hash === 'string' ? s.hash.slice(0, 16) : '',
      trades: Math.round(clamp(s.trades, 0, 100000, 0)), cash: Math.round(clamp(s.cash, 0, 10000000, 0) * 100) / 100 };
  }).filter(Boolean);
  const v94 = {
    seed: Math.round(clamp(n94c.seed, 1, 999999, 94)),
    lang: ['en', 'fr', 'es', 'de'].includes(n94c.lang) ? n94c.lang : 'en',
    rtlMode: 'off',
    currency: ['USD', 'EUR', 'MAD'].includes(n94c.currency) ? n94c.currency : 'USD',
    rates: { EUR: Math.round(clamp(rates94.EUR, 0.1, 5, 0.92) * 10000) / 10000, MAD: Math.round(clamp(rates94.MAD, 1, 50, 9.9) * 10000) / 10000 },
    timezone: zones94.includes(n94c.timezone) ? n94c.timezone : 'auto',
    refreshSec: [0, 5, 10, 15, 30, 60, 120].includes(Math.round(Number(n94c.refreshSec))) ? Math.round(Number(n94c.refreshSec)) : 30,
    pauseHidden: n94c.pauseHidden !== false,
    autoBackup: n94c.autoBackup === true,
    backupSlots: slots94,
    log: (Array.isArray(n94c.log) ? n94c.log : []).slice(0, 50)
      .filter((x) => x && typeof x === 'object' && ['backup', 'restore', 'settings', 'lang', 'currency'].includes(x.kind))
      .map((x) => ({ ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), kind: x.kind, text: typeof x.text === 'string' ? x.text.slice(0, 300) : '' })),
  };

  // V95: final polish — changelog/audit prefs only (paper only)
  const n95c = body.v95 && typeof body.v95 === 'object' && !Array.isArray(body.v95) ? body.v95 : {};
  const v95 = {
    seed: Math.round(clamp(n95c.seed, 1, 999999, 95)),
    query: typeof n95c.query === 'string' ? n95c.query.slice(0, 80) : '',
    filter: ['all', 'major', 'recent'].includes(n95c.filter) ? n95c.filter : 'all',
    auditRuns: Math.round(clamp(n95c.auditRuns, 0, 100000, 0)),
    lastAuditAt: Math.round(clamp(n95c.lastAuditAt, 0, 4102444800000, 0)),
    log: (Array.isArray(n95c.log) ? n95c.log : []).slice(-50)
      .filter((x) => x && typeof x === 'object' && ['audit', 'changelog', 'seo', 'perf'].includes(x.kind))
      .map((x) => ({ ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), kind: x.kind, text: typeof x.text === 'string' ? x.text.slice(0, 300) : '' })),
  };
  // V96: copilot / smart search / timeline / favorites / layouts / shortcuts prefs only (paper only)
  const views96 = ['dashboard','market','trade','bots','engine','lab','assistant','builder','derivatives','earn','social','qex','roadmap','portfolio','journal','marketplace','insights','pro','derivs','reports','academy','workspace','charts','indicators','flow','structure','options','portfoliorisk','backtestlab','macro','socialbuzz','wealth','gamecenter','nftlab','automation','patterns','quant','defi','coach','news','help','global','changelog','copilot','studio','trust','launch','finale','research','settings'];
  const layouts96 = ['classic','trader','analyst','focus','minimal'];
  const n96c = body.v96 && typeof body.v96 === 'object' && !Array.isArray(body.v96) ? body.v96 : {};
  const seenLayout96 = new Set();
  const v96 = {
    seed: Math.round(clamp(n96c.seed, 1, 999999, 96)),
    copilotOpen: n96c.copilotOpen === true,
    copilotLog: (Array.isArray(n96c.copilotLog) ? n96c.copilotLog : []).slice(-50)
      .filter((x) => x && typeof x === 'object' && ['user', 'copilot'].includes(x.role))
      .map((x) => ({ ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), role: x.role, text: typeof x.text === 'string' ? x.text.slice(0, 600) : '' })),
    favorites: Array.isArray(n96c.favorites) ? [...new Set(n96c.favorites.filter((x) => views96.includes(x)))].slice(0, 8) : ['dashboard', 'trade', 'bots'],
    layout: layouts96.includes(n96c.layout) ? n96c.layout : 'classic',
    density: ['comfortable', 'compact'].includes(n96c.density) ? n96c.density : 'comfortable',
    layouts: (Array.isArray(n96c.layouts) ? n96c.layouts : [])
      .filter((x) => x && typeof x === 'object' && typeof x.name === 'string' && x.name.trim())
      .map((x) => ({ id: typeof x.id === 'string' && x.id ? x.id.slice(0, 60) : 'layout-' + Math.round(clamp(x.ts, 0, 4102444800000, 0)),
        name: x.name.trim().slice(0, 60), view: views96.includes(x.view) ? x.view : 'dashboard',
        layout: layouts96.includes(x.layout) ? x.layout : 'classic',
        density: ['comfortable', 'compact'].includes(x.density) ? x.density : 'comfortable',
        ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)) }))
      .filter((x) => { const k = x.name.toLowerCase(); if (seenLayout96.has(k)) return false; seenLayout96.add(k); return true; })
      .slice(0, 12),
    recent: (Array.isArray(n96c.recent) ? n96c.recent : [])
      .filter((x) => x && typeof x === 'object' && views96.includes(x.view)).slice(0, 10)
      .map((x) => ({ view: x.view, ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)) })),
    searchQuery: typeof n96c.searchQuery === 'string' ? n96c.searchQuery.slice(0, 120) : '',
    searchScope: ['all','views','coins','trades','news','alerts','strategies','nfts'].includes(n96c.searchScope) ? n96c.searchScope : 'all',
    timelineFilter: ['all','trade','robot','alert','news','view','copilot'].includes(n96c.timelineFilter) ? n96c.timelineFilter : 'all',
    shortcutsSeen: n96c.shortcutsSeen === true,
    log: (Array.isArray(n96c.log) ? n96c.log : []).slice(-50)
      .filter((x) => x && typeof x === 'object' && ['copilot','search','favorite','layout','shortcut'].includes(x.kind))
      .map((x) => ({ ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), kind: x.kind, text: typeof x.text === 'string' ? x.text.slice(0, 300) : '' })),
  };

  // V97: studio prefs only — TV / presentation / screenshot / embed / API playground / docs (paper only)
  const n97c = body.v97 && typeof body.v97 === 'object' && !Array.isArray(body.v97) ? body.v97 : {};
  const v97 = {
    seed: Math.round(clamp(n97c.seed, 1, 999999, 97)),
    tvSymbol: SYMBOLS.includes(n97c.tvSymbol) ? n97c.tvSymbol : 'BTCUSDT',
    tvInterval: ['1m','5m','15m','1h','4h','1d'].includes(n97c.tvInterval) ? n97c.tvInterval : '1h',
    tvLayout: ['single','quad'].includes(n97c.tvLayout) ? n97c.tvLayout : 'single',
    tvRotateSec: Math.round(clamp(n97c.tvRotateSec, 5, 120, 15)),
    tvAutoRotate: n97c.tvAutoRotate === true,
    deck: ['market','portfolio','risk'].includes(n97c.deck) ? n97c.deck : 'market',
    slideIndex: Math.round(clamp(n97c.slideIndex, 0, 20, 0)),
    presAuto: n97c.presAuto === true,
    shotTheme: ['dark','light','green'].includes(n97c.shotTheme) ? n97c.shotTheme : 'dark',
    shotShowBalance: n97c.shotShowBalance !== false,
    embedType: ['ticker','chart','portfolio','leaderboard'].includes(n97c.embedType) ? n97c.embedType : 'ticker',
    embedSymbol: SYMBOLS.includes(n97c.embedSymbol) ? n97c.embedSymbol : 'BTCUSDT',
    embedWidth: Math.round(clamp(n97c.embedWidth, 280, 1600, 640)),
    embedHeight: Math.round(clamp(n97c.embedHeight, 180, 1200, 360)),
    embedTheme: ['dark','light'].includes(n97c.embedTheme) ? n97c.embedTheme : 'dark',
    apiEndpoint: ['health','prices','signal','portfolio','robot','qex'].includes(n97c.apiEndpoint) ? n97c.apiEndpoint : 'health',
    apiSymbol: SYMBOLS.includes(n97c.apiSymbol) ? n97c.apiSymbol : 'BTCUSDT',
    apiLog: (Array.isArray(n97c.apiLog) ? n97c.apiLog : []).slice(-30)
      .filter((x) => x && typeof x === 'object' && ['health','prices','signal','portfolio','robot','qex'].includes(x.endpoint))
      .map((x) => ({ ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), endpoint: x.endpoint,
        symbol: SYMBOLS.includes(x.symbol) ? x.symbol : 'BTCUSDT',
        status: Math.round(clamp(x.status, 100, 599, 200)) })),
    docsSection: ['getting-started','auth','portfolio','market-data','embeds','safety'].includes(n97c.docsSection) ? n97c.docsSection : 'getting-started',
    docsQuery: typeof n97c.docsQuery === 'string' ? n97c.docsQuery.slice(0, 80) : '',
    log: (Array.isArray(n97c.log) ? n97c.log : []).slice(-50)
      .filter((x) => x && typeof x === 'object' && ['tv','presentation','screenshot','embed','api','docs'].includes(x.kind))
      .map((x) => ({ ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), kind: x.kind, text: typeof x.text === 'string' ? x.text.slice(0, 300) : '' })),
  };

  // V98: trust center prefs only — audit / privacy / terms / consent / deletion sim / status (paper only)
  const n98c = body.v98 && typeof body.v98 === 'object' && !Array.isArray(body.v98) ? body.v98 : {};
  const consent98 = n98c.consent && typeof n98c.consent === 'object' && !Array.isArray(n98c.consent) ? n98c.consent : {};
  const deletion98 = n98c.deletion && typeof n98c.deletion === 'object' && !Array.isArray(n98c.deletion) ? n98c.deletion : {};
  const v98 = {
    seed: Math.round(clamp(n98c.seed, 1, 999999, 98)),
    auditRuns: Math.round(clamp(n98c.auditRuns, 0, 100000, 0)),
    lastAuditScore: Math.round(clamp(n98c.lastAuditScore, 0, 100, 0)),
    lastAuditAt: Math.round(clamp(n98c.lastAuditAt, 0, 4102444800000, 0)),
    privacySection: ['collected','stored','never','controls','retention'].includes(n98c.privacySection) ? n98c.privacySection : 'collected',
    termsSection: ['paper-only','no-advice','accounts','simulated-assets','availability','changes'].includes(n98c.termsSection) ? n98c.termsSection : 'paper-only',
    termsAccepted: n98c.termsAccepted === true,
    termsAcceptedAt: Math.round(clamp(n98c.termsAcceptedAt, 0, 4102444800000, 0)),
    termsVersion: ['v98'].includes(n98c.termsVersion) ? n98c.termsVersion : '',
    consent: {
      essential: true,
      analytics: consent98.analytics === true,
      marketing: consent98.marketing === true,
      choice: ['unset','essential-only','accept-all','custom'].includes(consent98.choice) ? consent98.choice : 'unset',
      ts: Math.round(clamp(consent98.ts, 0, 4102444800000, 0)),
    },
    deletion: {
      status: ['none','pending','scheduled','completed-simulated','cancelled'].includes(deletion98.status) ? deletion98.status : 'none',
      id: typeof deletion98.id === 'string' && /^SIM-DEL-[A-Z0-9]{4,12}$/.test(deletion98.id) ? deletion98.id : '',
      reason: ['no-longer-needed','privacy','duplicate-account','other'].includes(deletion98.reason) ? deletion98.reason : 'other',
      requestedAt: Math.round(clamp(deletion98.requestedAt, 0, 4102444800000, 0)),
      simulated: true,
    },
    statusChecks: (Array.isArray(n98c.statusChecks) ? n98c.statusChecks : []).slice(-30)
      .filter((x) => x && typeof x === 'object' && ['operational','degraded','unknown'].includes(x.overall))
      .map((x) => ({ ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), overall: x.overall,
        worker: ['operational','degraded','unknown'].includes(x.worker) ? x.worker : 'unknown' })),
    log: (Array.isArray(n98c.log) ? n98c.log : []).slice(-50)
      .filter((x) => x && typeof x === 'object' && ['audit','privacy','terms','consent','deletion','status'].includes(x.kind))
      .map((x) => ({ ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), kind: x.kind, text: typeof x.text === 'string' ? x.text.slice(0, 300) : '' })),
  };

  // V100: launch kit prefs only — checklist / marketing / share / press / tour / simulated feedback (paper only)
  const n99c = body.v99 && typeof body.v99 === 'object' && !Array.isArray(body.v99) ? body.v99 : {};
  const checklistIds99 = ['health','login','robot-login','mobile','offline','audit','privacy','consent','secrets','sender','domain','seo','posts','press','tour','feedback'];
  const v99 = {
    seed: Math.round(clamp(n99c.seed, 1, 999999, 99)),
    checklistDone: [...new Set((Array.isArray(n99c.checklistDone) ? n99c.checklistDone : [])
      .filter((id) => checklistIds99.includes(id)))].slice(0, 16),
    marketingChannel: ['x','telegram','whatsapp'].includes(n99c.marketingChannel) ? n99c.marketingChannel : 'x',
    shareTemplate: ['launch','portfolio','robot','nft'].includes(n99c.shareTemplate) ? n99c.shareTemplate : 'launch',
    pressSection: ['boilerplate','facts','features','safety','faq'].includes(n99c.pressSection) ? n99c.pressSection : 'boilerplate',
    tourStep: Math.round(clamp(n99c.tourStep, 0, 7, 0)),
    tourDone: n99c.tourDone === true,
    feedback: (Array.isArray(n99c.feedback) ? n99c.feedback : []).slice(-50)
      .filter((x) => x && typeof x === 'object' && ['bug','feature','usability','praise','other'].includes(x.category))
      .map((x) => ({ id: typeof x.id === 'string' && /^SIM-FB-[A-Z0-9]{4,12}$/.test(x.id) ? x.id : 'SIM-FB-0000',
        ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), category: x.category,
        rating: Math.round(clamp(x.rating, 1, 5, 5)),
        message: typeof x.message === 'string' ? x.message.slice(0, 1000) : '', simulated: true })),
    log: (Array.isArray(n99c.log) ? n99c.log : []).slice(-50)
      .filter((x) => x && typeof x === 'object' && ['checklist','marketing','share','press','tour','feedback'].includes(x.kind))
      .map((x) => ({ ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), kind: x.kind,
        text: typeof x.text === 'string' ? x.text.slice(0, 300) : '' })),
  };

  // V100: grand-finale prefs only — feature index search / QA ticks / guide section / celebration (paper only)
  const n100c = body.v100 && typeof body.v100 === 'object' && !Array.isArray(body.v100) ? body.v100 : {};
  const qaIds100 = ['syntax','robot-tests','otp-tests','id-audit','health','login','robot-start','mobile','offline','secrets','sender','domain','paper-only','leaderboard-leak','backup'];
  const v100 = {
    seed: Math.round(clamp(n100c.seed, 1, 999999, 100)),
    featureQuery: typeof n100c.featureQuery === 'string' ? n100c.featureQuery.slice(0, 80) : '',
    featureCat: ['all','Trading','AI','Risk','Research','Social','Trust'].includes(n100c.featureCat) ? n100c.featureCat : 'all',
    guideSection: ['frontend','worker','secrets','verify','rollback'].includes(n100c.guideSection) ? n100c.guideSection : 'frontend',
    qaDone: [...new Set((Array.isArray(n100c.qaDone) ? n100c.qaDone : [])
      .filter((id) => qaIds100.includes(id)))].slice(0, 15),
    celebratedAt: Math.round(clamp(n100c.celebratedAt, 0, 4102444800000, 0)),
    log: (Array.isArray(n100c.log) ? n100c.log : []).slice(-50)
      .filter((x) => x && typeof x === 'object' && ['celebration','features','qa','deploy','maintenance','future'].includes(x.kind))
      .map((x) => ({ ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)), kind: x.kind,
        text: typeof x.text === 'string' ? x.text.slice(0, 300) : '' })),
  };

// V101: research lab — notebook / hypotheses / experiments / data quality / seeds / report (paper only)
  const n101 = body.v101 && typeof body.v101 === 'object' && !Array.isArray(body.v101) ? body.v101 : {};
  const str101 = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');
  const ts101 = (x) => Math.round(clamp(x, 0, 4102444800000, 0));
  const id101 = (x, p) => { const s = str101(x, 40).replace(/[^A-Za-z0-9_-]/g, ''); return s || p; };
  const v101 = {
    seed: Math.round(clamp(n101.seed, 1, 999999999, 101)),
    notes: (Array.isArray(n101.notes) ? n101.notes : []).slice(-50)
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({ id: id101(x.id, 'note'), ts: ts101(x.ts), title: str101(x.title, 120), body: str101(x.body, 2000),
        tags: [...new Set((Array.isArray(x.tags) ? x.tags : []).map((t) => str101(t, 24).trim()).filter(Boolean))].slice(0, 8),
        pinned: x.pinned === true })),
    hypotheses: (Array.isArray(n101.hypotheses) ? n101.hypotheses : []).slice(-30)
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({ id: id101(x.id, 'hyp'), ts: ts101(x.ts), title: str101(x.title, 160),
        symbol: SYMBOLS.includes(x.symbol) ? x.symbol : 'BTCUSDT',
        metric: ['rsi','smaSpread','momentum','volatility'].includes(x.metric) ? x.metric : 'rsi',
        op: ['<','>','<=','>='].includes(x.op) ? x.op : '<',
        threshold: clamp(x.threshold, -1000, 1000, 30),
        horizon: Math.round(clamp(x.horizon, 1, 100, 10)),
        direction: x.direction === 'short' ? 'short' : 'long',
        result: (x.result && typeof x.result === 'object') ? {
          ts: ts101(x.result.ts), samples: Math.round(clamp(x.result.samples, 0, 100000, 0)),
          hitRate: x.result.hitRate == null ? null : clamp(x.result.hitRate, 0, 100, 0),
          avgFwd: x.result.avgFwd == null ? null : clamp(x.result.avgFwd, -1000, 1000, 0),
          medianFwd: x.result.medianFwd == null ? null : clamp(x.result.medianFwd, -1000, 1000, 0),
          verdict: ['supported','refuted','inconclusive','insufficient'].includes(x.result.verdict) ? x.result.verdict : 'inconclusive',
        } : null })),
    experiments: (Array.isArray(n101.experiments) ? n101.experiments : []).slice(-50)
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({ id: id101(x.id, 'exp'), ts: ts101(x.ts), name: str101(x.name, 120), params: str101(x.params, 300),
        seed: Math.round(clamp(x.seed, 1, 999999999, 101)),
        status: ['planned','running','done'].includes(x.status) ? x.status : 'planned',
        metricName: str101(x.metricName, 40) || 'score',
        metricValue: (x.metricValue == null || x.metricValue === '' || !Number.isFinite(Number(x.metricValue))) ? null : clamp(x.metricValue, -1e9, 1e9, 0),
        notes: str101(x.notes, 500) })),
    seeds: (Array.isArray(n101.seeds) ? n101.seeds : []).slice(-20)
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({ id: id101(x.id, 'seed'), ts: ts101(x.ts), label: str101(x.label, 60), seed: Math.round(clamp(x.seed, 1, 999999999, 101)) })),
    dqLast: (n101.dqLast && typeof n101.dqLast === 'object') ? {
      symbol: SYMBOLS.includes(n101.dqLast.symbol) ? n101.dqLast.symbol : 'BTCUSDT',
      ts: ts101(n101.dqLast.ts), rows: Math.round(clamp(n101.dqLast.rows, 0, 100000, 0)),
      score: clamp(n101.dqLast.score, 0, 100, 0),
      grade: ['A','B','C','D','F'].includes(n101.dqLast.grade) ? n101.dqLast.grade : 'F',
      issues: (Array.isArray(n101.dqLast.issues) ? n101.dqLast.issues : []).slice(0, 12)
        .filter((x) => x && typeof x === 'object')
        .map((x) => ({ kind: str101(x.kind, 40), count: Math.round(clamp(x.count, 0, 100000, 0)), detail: str101(x.detail, 160) })),
    } : null,
    reportTitle: str101(n101.reportTitle, 120) || 'Paper research report',
    log: (Array.isArray(n101.log) ? n101.log : []).slice(-50)
      .filter((x) => x && typeof x === 'object' && ['note','hypothesis','experiment','quality','seed','report'].includes(x.kind))
      .map((x) => ({ ts: ts101(x.ts), kind: x.kind, text: str101(x.text, 300) })),
  };


  // V102: verified record — anchor/certs/audit/lastCheck/simulated public profile (paper only)
  const n102 = body.v102 && typeof body.v102 === 'object' && !Array.isArray(body.v102) ? body.v102 : {};
  const str102 = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');
  const ts102 = (x) => Math.round(clamp(x, 0, 4102444800000, 0));
  const isHash102w = (s) => typeof s === 'string' && s.length === 16 && [...s].every((c) => '0123456789abcdef'.includes(c));
  const p102 = n102.profile && typeof n102.profile === 'object' ? n102.profile : {};
  const v102 = {
    anchor: (n102.anchor && typeof n102.anchor === 'object' && isHash102w(n102.anchor.head)) ? {
      head: n102.anchor.head,
      blocks: Math.round(clamp(n102.anchor.blocks, 0, 100000, 0)),
      ts: ts102(n102.anchor.ts),
      hashes: (Array.isArray(n102.anchor.hashes) ? n102.anchor.hashes : []).slice(0, 100).filter(isHash102w),
    } : null,
    certs: (Array.isArray(n102.certs) ? n102.certs : []).slice(-20)
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({ id: str102(x.id, 40).replace(/[^A-Za-z0-9_-]/g, '') || 'CERT-unknown', ts: ts102(x.ts),
        username: str102(x.username, 40),
        grade: ['A','B','C','D','F'].includes(x.grade) ? x.grade : 'F',
        head: isHash102w(x.head) ? x.head : '',
        closed: Math.round(clamp(x.closed, 0, 100000, 0)),
        winRate: x.winRate == null ? null : clamp(x.winRate, 0, 100, 0),
        realized: clamp(x.realized, -1e9, 1e9, 0),
        totalPnlPct: clamp(x.totalPnlPct, -1000, 10000, 0),
        value: clamp(x.value, 0, 1e12, 10000) })),
    audit: (Array.isArray(n102.audit) ? n102.audit : []).slice(-100)
      .filter((x) => x && typeof x === 'object' && ['anchor','verify','proof','certificate','tamper','profile','audit'].includes(x.kind))
      .map((x) => ({ ts: ts102(x.ts), kind: x.kind, text: str102(x.text, 300),
        head: isHash102w(x.head) ? x.head : '' })),
    lastCheck: (n102.lastCheck && typeof n102.lastCheck === 'object') ? {
      ts: ts102(n102.lastCheck.ts),
      status: ['ok','extended','mismatch','missing-blocks','broken','no-anchor'].includes(n102.lastCheck.status)
        ? n102.lastCheck.status : 'no-anchor',
      detail: str102(n102.lastCheck.detail, 240),
    } : null,
    profile: { displayName: str102(p102.displayName, 60), bio: str102(p102.bio, 240),
      visible: p102.visible === true, showStats: p102.showStats !== false,
      showChain: p102.showChain !== false, showCerts: p102.showCerts !== false },
  };


  // V104: product polish — onboarding/prefs/toast+undo logs/empty dismissals (paper only)
  const n103 = body.v103 && typeof body.v103 === 'object' && !Array.isArray(body.v103) ? body.v103 : {};
  const str103 = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');
  const ts103 = (x) => Math.round(clamp(x, 0, 4102444800000, 0));
  const o103 = n103.onboarding && typeof n103.onboarding === 'object' ? n103.onboarding : {};
  const p103 = n103.prefs && typeof n103.prefs === 'object' ? n103.prefs : {};
  const v103 = {
    onboarding: { done: o103.done === true,
      step: Math.round(clamp(o103.step, 0, 4, 0)),
      goal: ['learn','robot','research','compete'].includes(o103.goal) ? o103.goal : 'learn',
      experience: ['beginner','some','experienced'].includes(o103.experience) ? o103.experience : 'beginner',
      risk: ['conservative','balanced','aggressive'].includes(o103.risk) ? o103.risk : 'balanced',
      coin: SYMBOLS.includes(o103.coin) ? o103.coin : 'BTCUSDT',
      completedAt: ts103(o103.completedAt), dismissed: o103.dismissed === true },
    prefs: { toastsEnabled: p103.toastsEnabled !== false,
      toastPosition: ['bottom-right','bottom-left','top-right','top-left'].includes(p103.toastPosition) ? p103.toastPosition : 'bottom-right',
      toastDuration: Math.round(clamp(p103.toastDuration, 1500, 12000, 4500)),
      skeletons: p103.skeletons !== false, confirmDanger: p103.confirmDanger !== false,
      undoLimit: Math.round(clamp(p103.undoLimit, 1, 50, 20)) },
    toastLog: (Array.isArray(n103.toastLog) ? n103.toastLog : []).slice(-30)
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({ ts: ts103(x.ts),
        type: ['success','info','warn','error'].includes(x.type) ? x.type : 'info',
        text: str103(x.text, 240) })),
    undoLog: (Array.isArray(n103.undoLog) ? n103.undoLog : []).slice(-30)
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({ ts: ts103(x.ts), label: str103(x.label, 120),
        action: ['push','undo','redo'].includes(x.action) ? x.action : 'push' })),
    emptyDismissed: [...new Set((Array.isArray(n103.emptyDismissed) ? n103.emptyDismissed : [])
      .filter((x) => ['positions','trades','alerts','journal','nfts','news'].includes(x)))].slice(0, 6),
  };


  // V104: deeper simulation lab settings + run log (paper only)
  const n104 = body.v104 && typeof body.v104 === 'object' && !Array.isArray(body.v104) ? body.v104 : {};
  const o104 = (k) => n104[k] && typeof n104[k] === 'object' && !Array.isArray(n104[k]) ? n104[k] : {};
  const ag104 = o104('agent'), bk104 = o104('book'), am104 = o104('amm'),
    ca104 = o104('cascade'), cr104 = o104('crash'), wh104 = o104('whale');
  const v104 = {
    seed: Math.round(clamp(n104.seed, 1, 999999999, 104)),
    agent: { agents: Math.round(clamp(ag104.agents, 10, 1000, 120)),
      steps: Math.round(clamp(ag104.steps, 20, 2000, 200)),
      startPrice: clamp(ag104.startPrice, 0.0001, 1e9, 100) },
    book: { mid: clamp(bk104.mid, 0.0001, 1e9, 100),
      levels: Math.round(clamp(bk104.levels, 3, 50, 10)),
      spreadBps: clamp(bk104.spreadBps, 0.1, 5000, 8),
      depthUsd: clamp(bk104.depthUsd, 100, 1e12, 250000),
      marketBuyUsd: clamp(bk104.marketBuyUsd, 0, 1e12, 25000) },
    amm: { reserveX: clamp(am104.reserveX, 0.0001, 1e12, 1000),
      reserveY: clamp(am104.reserveY, 0.0001, 1e15, 100000),
      feePct: clamp(am104.feePct, 0, 10, 0.3),
      tradeUsd: clamp(am104.tradeUsd, 0, 1e15, 5000) },
    cascade: { startPrice: clamp(ca104.startPrice, 0.0001, 1e9, 100),
      shockPct: clamp(ca104.shockPct, 0.1, 90, 6),
      positions: Math.round(clamp(ca104.positions, 5, 5000, 80)),
      leverage: clamp(ca104.leverage, 1, 125, 10) },
    crash: { startPrice: clamp(cr104.startPrice, 0.0001, 1e9, 100),
      dropPct: clamp(cr104.dropPct, 0.1, 95, 18),
      recoveryPct: clamp(cr104.recoveryPct, 0, 100, 70),
      minutes: Math.round(clamp(cr104.minutes, 5, 1440, 60)) },
    whale: { price: clamp(wh104.price, 0.0001, 1e9, 100),
      bookDepthUsd: clamp(wh104.bookDepthUsd, 100, 1e12, 500000),
      whaleUsd: clamp(wh104.whaleUsd, 0, 1e12, 150000),
      spoofPct: clamp(wh104.spoofPct, 0, 100, 60) },
    runs: (Array.isArray(n104.runs) ? n104.runs : []).slice(-30)
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({ ts: Math.round(clamp(x.ts, 0, 4102444800000, 0)),
        kind: ['agent','book','amm','cascade','crash','whale'].includes(x.kind) ? x.kind : 'agent',
        headline: typeof x.headline === 'string' ? x.headline.slice(0, 200) : '' })),
    lastKind: ['','agent','book','amm','cascade','crash','whale'].includes(n104.lastKind) ? n104.lastKind : '',
  };

  // V105: signal market — subscriptions/published/strategy NFTs/copy robots/tracked signals/tier/QEX credits (all simulated, paper only)
  const n105 = body.v105 && typeof body.v105 === 'object' && !Array.isArray(body.v105) ? body.v105 : {};
  const ts105 = (x) => Math.round(clamp(x, 0, 4102444800000, 0));
  const str105 = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');
  const cr105 = n105.credits && typeof n105.credits === 'object' && !Array.isArray(n105.credits) ? n105.credits : {};
  const v105 = {
    seed: Math.round(clamp(n105.seed, 1, 999999999, 105)),
    subscribed: [...new Set((Array.isArray(n105.subscribed) ? n105.subscribed : [])
      .filter((x) => /^sig[1-8]$/.test(x)))].slice(0, 8),
    published: (Array.isArray(n105.published) ? n105.published : []).slice(-20)
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({ id: str105(x.id, 40), coin: SYMBOLS.includes(x.coin) ? x.coin : 'BTCUSDT',
        side: x.side === 'SELL' ? 'SELL' : 'BUY',
        confidence: Math.round(clamp(x.confidence, 1, 100, 50)),
        price: clamp(x.price, 0, 1e12, 0), ts: ts105(x.ts), note: str105(x.note, 160) })),
    strategyNfts: (Array.isArray(n105.strategyNfts) ? n105.strategyNfts : []).slice(-50)
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({ id: str105(x.id, 40), name: str105(x.name, 60) || 'Strategy',
        coin: SYMBOLS.includes(x.coin) ? x.coin : 'BTCUSDT',
        score: Math.round(clamp(x.score, 0, 100, 50)),
        rarity: ['common','rare','epic','legendary'].includes(x.rarity) ? x.rarity : 'common',
        power: Math.round(clamp(x.power, 0, 1000, 50)),
        hue: Math.round(clamp(x.hue, 0, 359, 160)),
        mintCostCredits: Math.round(clamp(x.mintCostCredits, 0, 100000, 10)), ts: ts105(x.ts) })),
    copied: (Array.isArray(n105.copied) ? n105.copied : []).slice(-8)
      .filter((x) => x && typeof x === 'object' && /^bot[1-8]$/.test(x.id))
      .map((x) => ({ id: x.id, allocUsd: clamp(x.allocUsd, 10, 1000000, 500), ts: ts105(x.ts) })),
    tracked: (Array.isArray(n105.tracked) ? n105.tracked : []).slice(-100)
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({ id: str105(x.id, 40), source: str105(x.source, 60),
        coin: SYMBOLS.includes(x.coin) ? x.coin : 'BTCUSDT',
        side: x.side === 'SELL' ? 'SELL' : 'BUY',
        entry: clamp(x.entry, 0, 1e12, 0), exit: clamp(x.exit, 0, 1e12, 0),
        ts: ts105(x.ts), closedTs: ts105(x.closedTs) })),
    tier: ['free','pro','elite'].includes(n105.tier) ? n105.tier : 'free',
    tierUntil: ts105(n105.tierUntil), lastClaimAt: ts105(n105.lastClaimAt),
    credits: { balance: Math.round(clamp(cr105.balance, 0, 1000000, 20)),
      lifetimeBought: Math.round(clamp(cr105.lifetimeBought, 0, 10000000, 0)),
      lifetimeSpent: Math.round(clamp(cr105.lifetimeSpent, 0, 10000000, 0)),
      ledger: (Array.isArray(cr105.ledger) ? cr105.ledger : []).slice(-50)
        .filter((x) => x && typeof x === 'object')
        .map((x) => ({ ts: ts105(x.ts),
          kind: ['buy','spend','claim','welcome'].includes(x.kind) ? x.kind : 'spend',
          amount: Math.round(clamp(x.amount, -1000000, 1000000, 0)),
          note: str105(x.note, 160),
          balanceAfter: Math.round(clamp(x.balanceAfter, 0, 1000000, 0)) })) },
    log: (Array.isArray(n105.log) ? n105.log : []).slice(-30)
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({ ts: ts105(x.ts), text: str105(x.text, 200) })),
  };

  // V106: metaverse — floor position/zone, VR preview, avatar, virtual office, spatial layout (all simulated, paper only)
  const n106 = body.v106 && typeof body.v106 === 'object' && !Array.isArray(body.v106) ? body.v106 : {};
  const ts106 = (x) => Math.round(clamp(x, 0, 4102444800000, 0));
  const str106 = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');
  const pos106 = n106.pos && typeof n106.pos === 'object' && !Array.isArray(n106.pos) ? n106.pos : {};
  const vr106 = n106.vr && typeof n106.vr === 'object' && !Array.isArray(n106.vr) ? n106.vr : {};
  const av106 = n106.avatar && typeof n106.avatar === 'object' && !Array.isArray(n106.avatar) ? n106.avatar : {};
  const of106 = n106.office && typeof n106.office === 'object' && !Array.isArray(n106.office) ? n106.office : {};
  const sp106 = n106.spatial && typeof n106.spatial === 'object' && !Array.isArray(n106.spatial) ? n106.spatial : {};
  const v106 = {
    seed: Math.round(clamp(n106.seed, 1, 999999999, 106)),
    pos: { x: Math.round(clamp(pos106.x, 0, 7, 4)), y: Math.round(clamp(pos106.y, 0, 7, 4)) },
    zone: SYMBOLS.includes(n106.zone) ? n106.zone : 'BTCUSDT',
    visits: Math.round(clamp(n106.visits, 0, 1000000, 0)),
    vr: { enabled: vr106.enabled === true, fov: Math.round(clamp(vr106.fov, 60, 120, 90)),
      comfort: ['low','medium','high'].includes(vr106.comfort) ? vr106.comfort : 'medium' },
    avatar: { name: str106(av106.name, 40) || 'Paper Trader',
      style: ['robot','mechanic','astronaut','ninja'].includes(av106.style) ? av106.style : 'robot',
      color: ['green','blue','purple','gold'].includes(av106.color) ? av106.color : 'green',
      xp: Math.round(clamp(av106.xp, 0, 1000000, 0)) },
    office: { theme: ['neon','wood','space','minimal'].includes(of106.theme) ? of106.theme : 'neon',
      desk: ['standard','standing','cockpit'].includes(of106.desk) ? of106.desk : 'standard',
      visitors: Math.round(clamp(of106.visitors, 0, 1000000, 0)) },
    spatial: { layout: ['arc','wall','cockpit','grid'].includes(sp106.layout) ? sp106.layout : 'arc' },
    log: (Array.isArray(n106.log) ? n106.log : []).slice(-30)
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({ ts: ts106(x.ts), text: str106(x.text, 200) })),
  };


  // V107: hedge fund — fund terms, simulator settings, NAV calc, fees, simulated investors/allocations (paper only)
  const n107 = body.v107 && typeof body.v107 === 'object' && !Array.isArray(body.v107) ? body.v107 : {};
  const ts107 = (x) => Math.round(clamp(x, 0, 4102444800000, 0));
  const str107 = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');
  const obj107 = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  const f107 = obj107(n107.fund), s107 = obj107(n107.sim), nc107 = obj107(n107.navCalc), fe107 = obj107(n107.fees);
  const inv107 = (Array.isArray(n107.investors) ? n107.investors : []).slice(0, 20)
    .filter((x) => x && typeof x === 'object' && !Array.isArray(x))
    .map((x, i) => ({ id: str107(x.id, 40) || ('inv-' + (i + 1)),
      name: str107(x.name, 60) || 'Simulated investor',
      contributed: Math.round(clamp(x.contributed, 0, 1000000000, 0) * 100) / 100,
      shares: Math.round(clamp(x.shares, 0, 100000000, 0) * 10000) / 10000,
      daysHeld: Math.round(clamp(x.daysHeld, 0, 36500, 0)) }));
  const alloc107 = (Array.isArray(n107.allocations) ? n107.allocations : []).slice(0, 12)
    .filter((x) => x && typeof x === 'object' && (SYMBOLS.includes(x.symbol) || x.symbol === 'CASH'))
    .map((x) => ({ symbol: x.symbol,
      weightPct: Math.round(clamp(x.weightPct, 0, 200, 0) * 100) / 100,
      side: x.symbol === 'CASH' ? 'cash' : (['long','short'].includes(x.side) ? x.side : 'long') }));
  const v107 = {
    seed: Math.round(clamp(n107.seed, 1, 999999999, 107)),
    fund: { name: str107(f107.name, 80) || 'QUANT EXTREME AI Fund (simulated)',
      strategy: ['long-short','market-neutral','trend','arbitrage','global-macro'].includes(f107.strategy) ? f107.strategy : 'long-short',
      navPerShare: Math.round(clamp(f107.navPerShare, 0.01, 1000000, 112.5) * 10000) / 10000,
      inceptionNav: Math.round(clamp(f107.inceptionNav, 0.01, 1000000, 100) * 10000) / 10000,
      highWaterMark: Math.round(clamp(f107.highWaterMark, 0.01, 1000000, 105) * 10000) / 10000,
      managementFeePct: Math.round(clamp(f107.managementFeePct, 0, 10, 2) * 1000) / 1000,
      performanceFeePct: Math.round(clamp(f107.performanceFeePct, 0, 50, 20) * 1000) / 1000,
      hurdlePct: Math.round(clamp(f107.hurdlePct, 0, 30, 5) * 1000) / 1000,
      lockupDays: Math.round(clamp(f107.lockupDays, 0, 3650, 90)),
      redemptionNoticeDays: Math.round(clamp(f107.redemptionNoticeDays, 0, 365, 30)),
      launched: f107.launched !== false },
    sim: { days: Math.round(clamp(s107.days, 10, 1000, 252)),
      leverage: Math.round(clamp(s107.leverage, 0.1, 4, 1.5) * 100) / 100,
      volatilityPct: Math.round(clamp(s107.volatilityPct, 0.1, 10, 1.1) * 1000) / 1000,
      driftPct: Math.round(clamp(s107.driftPct, -1, 1, 0.05) * 10000) / 10000,
      runs: Math.round(clamp(s107.runs, 0, 1000000, 0)) },
    navCalc: { holdingsValue: Math.round(clamp(nc107.holdingsValue, 0, 10000000000, 1050000) * 100) / 100,
      cash: Math.round(clamp(nc107.cash, -1000000000, 10000000000, 100000) * 100) / 100,
      liabilities: Math.round(clamp(nc107.liabilities, 0, 10000000000, 0) * 100) / 100,
      accruedFees: Math.round(clamp(nc107.accruedFees, 0, 10000000000, 0) * 100) / 100,
      sharesOutstanding: Math.round(clamp(nc107.sharesOutstanding, 0.0001, 1000000000, 10000) * 10000) / 10000 },
    fees: { periodDays: Math.round(clamp(fe107.periodDays, 1, 3650, 365)) },
    investors: inv107.length ? inv107 : [
      { id: 'inv-alpha', name: 'Alpha Pension (simulated)', contributed: 400000, shares: 4000, daysHeld: 400 },
      { id: 'inv-beta', name: 'Beta Family Office (simulated)', contributed: 300000, shares: 3000, daysHeld: 200 },
      { id: 'inv-gamma', name: 'Gamma Endowment (simulated)', contributed: 200000, shares: 2000, daysHeld: 60 },
      { id: 'inv-seed', name: 'Mohamed Paper Seed (simulated)', contributed: 100000, shares: 1000, daysHeld: 365 } ],
    allocations: alloc107.length ? alloc107 : [
      { symbol: 'BTCUSDT', weightPct: 30, side: 'long' }, { symbol: 'ETHUSDT', weightPct: 20, side: 'long' },
      { symbol: 'SOLUSDT', weightPct: 10, side: 'long' }, { symbol: 'BNBUSDT', weightPct: 5, side: 'long' },
      { symbol: 'XRPUSDT', weightPct: 5, side: 'short' }, { symbol: 'ADAUSDT', weightPct: 5, side: 'short' },
      { symbol: 'CASH', weightPct: 25, side: 'cash' } ],
    reportsGenerated: Math.round(clamp(n107.reportsGenerated, 0, 1000000, 0)),
    log: (Array.isArray(n107.log) ? n107.log : []).slice(-30)
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({ ts: ts107(x.ts), text: str107(x.text, 200) })),
  };


  // V108: exchange — simulated central exchange, matching-engine book, market maker, listing, IEO, QEX utility (paper only)
  const n108 = body.v108 && typeof body.v108 === 'object' && !Array.isArray(body.v108) ? body.v108 : {};
  const ts108 = (x) => Math.round(clamp(x, 0, 4102444800000, 0));
  const str108 = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');
  const obj108 = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  const ex108 = obj108(n108.exchange), bk108 = obj108(n108.book), mm108 = obj108(n108.mm);
  const li108 = obj108(n108.listing), ie108 = obj108(n108.ieo), qx108 = obj108(n108.qex);
  const bookOrders108 = (Array.isArray(bk108.orders) ? bk108.orders : []).slice(0, 60)
    .filter((x) => x && typeof x === 'object' && ['buy','sell'].includes(x.side))
    .map((x, i) => ({ id: str108(x.id, 40) || ('ord-' + (i + 1)), side: x.side,
      offsetPct: Math.round(clamp(x.offsetPct, -50, 50, 0) * 10000) / 10000,
      qty: Math.round(clamp(x.qty, 0, 1000000000, 0) * 100000000) / 100000000,
      owner: str108(x.owner, 30) || 'simulated', ts: ts108(x.ts) }))
    .filter((x) => x.qty > 0);
  const exTrades108 = (Array.isArray(n108.trades) ? n108.trades : []).slice(-40)
    .filter((x) => x && typeof x === 'object')
    .map((x) => ({ ts: ts108(x.ts),
      symbol: SYMBOLS.includes(x.symbol) ? x.symbol : 'BTCUSDT',
      side: ['buy','sell'].includes(x.side) ? x.side : 'buy',
      price: Math.round(clamp(x.price, 0, 10000000000, 0) * 100000000) / 100000000,
      qty: Math.round(clamp(x.qty, 0, 1000000000, 0) * 100000000) / 100000000,
      feeUsdt: Math.round(clamp(x.feeUsdt, 0, 1000000000, 0) * 10000) / 10000 }));
  const ticker108 = (x, fb) => (str108(x, 12).toUpperCase().replace(/[^A-Z0-9]/g, '') || fb);
  const v108 = {
    seed: Math.round(clamp(n108.seed, 1, 999999999, 108)),
    exchange: { name: str108(ex108.name, 80) || 'QEX Central Exchange (simulated)',
      makerFeePct: Math.round(clamp(ex108.makerFeePct, 0, 5, 0.1) * 10000) / 10000,
      takerFeePct: Math.round(clamp(ex108.takerFeePct, 0, 5, 0.1) * 10000) / 10000,
      withdrawalsEnabled: false, depositsEnabled: false },
    book: { symbol: SYMBOLS.includes(bk108.symbol) ? bk108.symbol : 'BTCUSDT',
      orders: bookOrders108.length ? bookOrders108 : [
        { id: 'mm-bid-1', side: 'buy', offsetPct: -0.05, qty: 0.4, owner: 'market-maker', ts: 1 },
        { id: 'mm-bid-2', side: 'buy', offsetPct: -0.15, qty: 0.8, owner: 'market-maker', ts: 2 },
        { id: 'mm-bid-3', side: 'buy', offsetPct: -0.4, qty: 1.5, owner: 'simulated', ts: 3 },
        { id: 'mm-ask-1', side: 'sell', offsetPct: 0.05, qty: 0.35, owner: 'market-maker', ts: 4 },
        { id: 'mm-ask-2', side: 'sell', offsetPct: 0.15, qty: 0.9, owner: 'market-maker', ts: 5 },
        { id: 'mm-ask-3', side: 'sell', offsetPct: 0.4, qty: 1.6, owner: 'simulated', ts: 6 } ] },
    trades: exTrades108,
    ordersPlaced: Math.round(clamp(n108.ordersPlaced, 0, 1000000, 0)),
    mm: { spreadBps: Math.round(clamp(mm108.spreadBps, 1, 1000, 20)),
      levels: Math.round(clamp(mm108.levels, 1, 20, 5)),
      sizeUsdt: Math.round(clamp(mm108.sizeUsdt, 10, 100000000, 10000) * 100) / 100,
      inventoryPct: Math.round(clamp(mm108.inventoryPct, -100, 100, 0) * 100) / 100,
      skewBps: Math.round(clamp(mm108.skewBps, 0, 500, 5) * 100) / 100,
      enabled: mm108.enabled !== false },
    listing: { name: str108(li108.name, 60) || 'Mechanic Token',
      ticker: ticker108(li108.ticker, 'MECH'),
      liquidity: Math.round(clamp(li108.liquidity, 0, 100, 70) * 10) / 10,
      community: Math.round(clamp(li108.community, 0, 100, 65) * 10) / 10,
      audit: Math.round(clamp(li108.audit, 0, 100, 80) * 10) / 10,
      tokenomics: Math.round(clamp(li108.tokenomics, 0, 100, 60) * 10) / 10,
      team: Math.round(clamp(li108.team, 0, 100, 55) * 10) / 10,
      volume: Math.round(clamp(li108.volume, 0, 100, 50) * 10) / 10,
      applications: Math.round(clamp(li108.applications, 0, 1000000, 0)),
      lastDecision: ['list','review','reject',''].includes(li108.lastDecision) ? li108.lastDecision : '' },
    ieo: { project: str108(ie108.project, 60) || 'RobotChain',
      ticker: ticker108(ie108.ticker, 'ROBO'),
      priceUsdt: Math.round(clamp(ie108.priceUsdt, 0.00000001, 1000000, 0.05) * 100000000) / 100000000,
      hardcapUsdt: Math.round(clamp(ie108.hardcapUsdt, 100, 10000000000, 500000) * 100) / 100,
      raisedUsdt: Math.round(clamp(ie108.raisedUsdt, 0, 10000000000, 320000) * 100) / 100,
      commitUsdt: Math.round(clamp(ie108.commitUsdt, 0, 1000000000, 1000) * 100) / 100,
      vestingMonths: Math.round(clamp(ie108.vestingMonths, 0, 60, 6)),
      tgePct: Math.round(clamp(ie108.tgePct, 0, 100, 20) * 100) / 100,
      participants: Math.round(clamp(ie108.participants, 0, 100000000, 4200)),
      joined: Math.round(clamp(ie108.joined, 0, 1000000, 0)) },
    qex: { volume30dUsdt: Math.round(clamp(qx108.volume30dUsdt, 0, 10000000000, 25000) * 100) / 100,
      holdDays: Math.round(clamp(qx108.holdDays, 0, 36500, 90)),
      stakedQex: Math.round(clamp(qx108.stakedQex, 0, 1000000000, 1000) * 100) / 100,
      burnPct: Math.round(clamp(qx108.burnPct, 0, 100, 20) * 100) / 100 },
    log: (Array.isArray(n108.log) ? n108.log : []).slice(-30)
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({ ts: ts108(x.ts), text: str108(x.text, 200) })),
  };


  // V109: blockchain — simulated explorer/blocks/mempool/contracts/tokens/consensus (paper only, no real chain)
  const n109 = body.v109 && typeof body.v109 === 'object' && !Array.isArray(body.v109) ? body.v109 : {};
  const ts109 = (x) => Math.round(clamp(x, 0, 4102444800000, 0));
  const str109 = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');
  const obj109 = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  const addr109 = (x, fb) => (/^0x[0-9a-fA-F]{6,40}$/.test(String(x || '')) ? String(x).toLowerCase() : fb);
  const ch109 = obj109(n109.chain), co109 = obj109(n109.consensus);
  const mempool109 = (Array.isArray(n109.mempool) ? n109.mempool : []).slice(0, 50)
    .filter((x) => x && typeof x === 'object')
    .map((x, i) => ({ id: str109(x.id, 50) || ('tx-' + (i + 1)),
      from: addr109(x.from, '0x0000000000000000000000000000000000000001'),
      to: addr109(x.to, '0x0000000000000000000000000000000000000002'),
      amount: Math.round(clamp(x.amount, 0, 1000000000, 0) * 100000000) / 100000000,
      gas: Math.round(clamp(x.gas, 21000, 30000000, 21000)),
      gasPriceGwei: Math.round(clamp(x.gasPriceGwei, 0, 100000, 12) * 10000) / 10000,
      nonce: Math.round(clamp(x.nonce, 0, 1000000000, 0)), ts: ts109(x.ts),
      kind: ['transfer','contract','token'].includes(x.kind) ? x.kind : 'transfer' }));
  const blocks109 = (Array.isArray(n109.blocks) ? n109.blocks : []).slice(-30)
    .filter((x) => x && typeof x === 'object')
    .map((x) => ({ height: Math.round(clamp(x.height, 0, 1000000000, 0)),
      hash: /^[0-9a-fA-F]{16,64}$/.test(String(x.hash || '')) ? String(x.hash).toLowerCase() : '0'.repeat(64),
      prevHash: /^[0-9a-fA-F]{16,64}$/.test(String(x.prevHash || '')) ? String(x.prevHash).toLowerCase() : '0'.repeat(64),
      txCount: Math.round(clamp(x.txCount, 0, 100000, 0)),
      gasUsed: Math.round(clamp(x.gasUsed, 0, 100000000, 0)),
      validator: str109(x.validator, 40) || 'you (simulated)', ts: ts109(x.ts),
      rewardQnt: Math.round(clamp(x.rewardQnt, 0, 1000000, 0) * 1000000) / 1000000,
      feesQnt: Math.round(clamp(x.feesQnt, 0, 1000000, 0) * 1000000) / 1000000 }));
  const contracts109 = (Array.isArray(n109.contracts) ? n109.contracts : []).slice(-20)
    .filter((x) => x && typeof x === 'object')
    .map((x, i) => ({ id: str109(x.id, 50) || ('contract-' + (i + 1)),
      name: str109(x.name, 60) || 'Simulated contract',
      template: ['vault','token','escrow','voting'].includes(x.template) ? x.template : 'vault',
      address: addr109(x.address, '0x0000000000000000000000000000000000000003'),
      balance: Math.round(clamp(x.balance, 0, 1000000000, 0) * 1000000) / 1000000,
      totalSupply: Math.round(clamp(x.totalSupply, 0, 1000000000000, 0) * 100) / 100,
      votesFor: Math.round(clamp(x.votesFor, 0, 1000000000, 0)),
      votesAgainst: Math.round(clamp(x.votesAgainst, 0, 1000000000, 0)),
      calls: Math.round(clamp(x.calls, 0, 1000000, 0)), ts: ts109(x.ts) }));
  const tokens109 = (Array.isArray(n109.tokens) ? n109.tokens : []).slice(-20)
    .filter((x) => x && typeof x === 'object')
    .map((x, i) => ({ id: str109(x.id, 50) || ('token-' + (i + 1)),
      name: str109(x.name, 60) || 'Simulated Token',
      symbol: (str109(x.symbol, 12).toUpperCase().replace(/[^A-Z0-9]/g, '') || 'SIM'),
      supply: Math.round(clamp(x.supply, 0, 1000000000000000, 0) * 100) / 100,
      decimals: Math.round(clamp(x.decimals, 0, 18, 18)),
      mintable: x.mintable === true, burnable: x.burnable === true,
      taxPct: Math.round(clamp(x.taxPct, 0, 100, 0) * 100) / 100,
      ownerPct: Math.round(clamp(x.ownerPct, 0, 100, 0) * 100) / 100,
      address: addr109(x.address, '0x0000000000000000000000000000000000000004'), ts: ts109(x.ts) }));
  const v109 = {
    seed: Math.round(clamp(n109.seed, 1, 999999999, 109)),
    chain: { name: str109(ch109.name, 80) || 'QuantChain (simulated)',
      symbol: (str109(ch109.symbol, 10).toUpperCase().replace(/[^A-Z0-9]/g, '') || 'QNT'),
      blockTimeSec: Math.round(clamp(ch109.blockTimeSec, 0.1, 3600, 2) * 100) / 100,
      gasLimit: Math.round(clamp(ch109.gasLimit, 21000, 100000000, 30000000)),
      baseFeeGwei: Math.round(clamp(ch109.baseFeeGwei, 0, 100000, 12) * 10000) / 10000,
      rewardQnt: Math.round(clamp(ch109.rewardQnt, 0, 1000000, 2) * 1000000) / 1000000,
      height: Math.round(clamp(ch109.height, 0, 1000000000, 128)),
      produced: Math.round(clamp(ch109.produced, 0, 1000000, 0)),
      search: str109(ch109.search, 120), realChain: false },
    mempool: mempool109, blocks: blocks109, contracts: contracts109, tokens: tokens109,
    consensus: { type: ['pow','pos','dpos'].includes(co109.type) ? co109.type : 'pos',
      validators: Math.round(clamp(co109.validators, 1, 100000, 21)),
      stakeQnt: Math.round(clamp(co109.stakeQnt, 0, 1000000000000, 1000000) * 100) / 100,
      hashrateTh: Math.round(clamp(co109.hashrateTh, 0, 1000000000, 500) * 100) / 100,
      maliciousPct: Math.round(clamp(co109.maliciousPct, 0, 100, 5) * 100) / 100,
      rounds: Math.round(clamp(co109.rounds, 1, 1000, 12)),
      lastScore: Math.round(clamp(co109.lastScore, 0, 100, 0) * 10) / 10 },
    log: (Array.isArray(n109.log) ? n109.log : []).slice(-30)
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({ ts: ts109(x.ts), text: str109(x.text, 200) })),
  };



  // V110: AI agents — swarm/debate/leaderboard/memory/tools/guardrails (simulated, paper only, no real orders)
  const n110 = body.v110 && typeof body.v110 === 'object' && !Array.isArray(body.v110) ? body.v110 : {};
  const ts110 = (x) => Math.round(clamp(x, 0, 4102444800000, 0));
  const str110 = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');
  const obj110 = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  const AGENTS110 = ['trend','meanrev','momentum','volguard','liquidity','sentiment','risk','contrarian'];
  const TOOLS110 = ['price_lookup','indicator_rsi','position_size','risk_check','sentiment_scan','memory_recall'];
  const sw110 = obj110(n110.swarm), db110 = obj110(n110.debate), tl110 = obj110(n110.tools), gr110 = obj110(n110.guardrails), en110 = obj110(tl110.enabled);
  const perf110 = {};
  for (const id of AGENTS110) { const p = obj110(obj110(n110.performance)[id]);
    perf110[id] = { decisions: Math.round(clamp(p.decisions, 0, 1000000, 0)),
      wins: Math.round(clamp(p.wins, 0, 1000000, 0)), losses: Math.round(clamp(p.losses, 0, 1000000, 0)),
      pnlPct: Math.round(clamp(p.pnlPct, -1000, 10000, 0) * 100) / 100 }; }
  const enabled110 = {}; for (const id of TOOLS110) enabled110[id] = en110[id] !== false;
  const v110 = {
    seed: Math.round(clamp(n110.seed, 1, 999999999, 110)),
    swarm: { symbol: SYMBOLS.includes(sw110.symbol) ? sw110.symbol : 'BTCUSDT',
      cash: Math.round(clamp(sw110.cash, 0, 1000000000, 10000) * 100) / 100,
      units: Math.round(clamp(sw110.units, 0, 1000000000, 0) * 100000000) / 100000000,
      entry: Math.round(clamp(sw110.entry, 0, 10000000000, 0) * 100000000) / 100000000,
      entryVotes: (Array.isArray(sw110.entryVotes) ? sw110.entryVotes : []).filter((id) => AGENTS110.includes(id)).slice(0, 8),
      rounds: Math.round(clamp(sw110.rounds, 0, 1000000, 0)),
      trades: (Array.isArray(sw110.trades) ? sw110.trades : []).slice(-40)
        .filter((x) => x && typeof x === 'object')
        .map((x) => ({ ts: ts110(x.ts), symbol: SYMBOLS.includes(x.symbol) ? x.symbol : 'BTCUSDT',
          action: ['buy','sell','hold'].includes(x.action) ? x.action : 'hold',
          price: Math.round(clamp(x.price, 0, 10000000000, 0) * 100000000) / 100000000,
          amountUsd: Math.round(clamp(x.amountUsd, 0, 1000000000, 0) * 100) / 100,
          feeUsd: Math.round(clamp(x.feeUsd, 0, 1000000, 0) * 10000) / 10000,
          pnlUsd: Math.round(clamp(x.pnlUsd, -1000000000, 1000000000, 0) * 100) / 100,
          score: Math.round(clamp(x.score, -100, 100, 0) * 10) / 10 })),
      equity: Math.round(clamp(sw110.equity, 0, 1000000000, 10000) * 100) / 100,
      peak: Math.round(clamp(sw110.peak, 0, 1000000000, 10000) * 100) / 100,
      lastAction: ['buy','sell','hold'].includes(sw110.lastAction) ? sw110.lastAction : 'hold',
      lastScore: Math.round(clamp(sw110.lastScore, -100, 100, 0) * 10) / 10,
      lastPrice: Math.round(clamp(sw110.lastPrice, 0, 10000000000, 0) * 100000000) / 100000000,
      realOrdersEnabled: false },
    debate: { symbol: SYMBOLS.includes(db110.symbol) ? db110.symbol : 'BTCUSDT',
      rounds: Math.round(clamp(db110.rounds, 1, 5, 2)),
      lastVerdict: ['buy','sell','hold',''].includes(db110.lastVerdict) ? db110.lastVerdict : '',
      lastScore: Math.round(clamp(db110.lastScore, -100, 100, 0) * 10) / 10,
      transcript: (Array.isArray(db110.transcript) ? db110.transcript : []).slice(-30)
        .filter((x) => x && typeof x === 'object')
        .map((x) => ({ round: Math.round(clamp(x.round, 1, 5, 1)), speaker: str110(x.speaker, 40),
          stance: ['bull','bear','risk','judge'].includes(x.stance) ? x.stance : 'judge',
          text: str110(x.text, 240), score: Math.round(clamp(x.score, -100, 100, 0) * 10) / 10 })) },
    performance: perf110,
    memory: (Array.isArray(n110.memory) ? n110.memory : []).slice(-50)
      .filter((x) => x && typeof x === 'object')
      .map((x, i) => ({ id: str110(x.id, 50) || ('mem-' + (i + 1)),
        agentId: AGENTS110.includes(x.agentId) ? x.agentId : 'risk',
        kind: ['observation','lesson','preference','risk','trade'].includes(x.kind) ? x.kind : 'observation',
        text: str110(x.text, 240), importance: Math.round(clamp(x.importance, 1, 10, 5)), ts: ts110(x.ts) }))
      .filter((x) => x.text),
    memoryQuery: str110(n110.memoryQuery, 120),
    tools: { enabled: enabled110, calls: Math.round(clamp(tl110.calls, 0, 1000000, 0)),
      log: (Array.isArray(tl110.log) ? tl110.log : []).slice(-30)
        .filter((x) => x && typeof x === 'object')
        .map((x) => ({ ts: ts110(x.ts), tool: TOOLS110.includes(x.tool) ? x.tool : 'price_lookup',
          ok: x.ok === true, text: str110(x.text, 200) })) },
    guardrails: { maxPositionPct: Math.round(clamp(gr110.maxPositionPct, 1, 50, 20) * 100) / 100,
      maxDailyLossPct: Math.round(clamp(gr110.maxDailyLossPct, 0.1, 25, 3) * 100) / 100,
      maxLeverage: Math.round(clamp(gr110.maxLeverage, 1, 5, 1) * 100) / 100,
      minAgreementPct: Math.round(clamp(gr110.minAgreementPct, 0, 100, 50) * 10) / 10,
      maxTradesPerDay: Math.round(clamp(gr110.maxTradesPerDay, 1, 50, 5)),
      tradesToday: Math.round(clamp(gr110.tradesToday, 0, 1000, 0)),
      dayKey: str110(gr110.dayKey, 20), requireHumanApproval: gr110.requireHumanApproval !== false,
      killSwitch: gr110.killSwitch === true,
      allowedSymbols: (Array.isArray(gr110.allowedSymbols) ? gr110.allowedSymbols : SYMBOLS)
        .filter((s) => SYMBOLS.includes(s)).slice(0, 8),
      realOrdersEnabled: false },
    log: (Array.isArray(n110.log) ? n110.log : []).slice(-30)
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({ ts: ts110(x.ts), text: str110(x.text, 200) })),
  };


  // V111: quantum lab — circuit/QAOA/QRNG/entanglement/qubit portfolio/quantum risk (simulated, paper only, no quantum hardware)
  const n111 = body.v111 && typeof body.v111 === 'object' && !Array.isArray(body.v111) ? body.v111 : {};
  const ts111 = (x) => Math.round(clamp(x, 0, 4102444800000, 0));
  const str111 = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');
  const obj111 = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  const GATES111 = ['h','x','y','z','s','t','rx','ry','rz','cnot','cz','swap'];
  const ci111 = obj111(n111.circuit), op111 = obj111(n111.optimizer), qr111 = obj111(n111.qrng);
  const en111 = obj111(n111.entanglement), qb111 = obj111(n111.qubit), rk111 = obj111(n111.risk);
  const symMap111 = (m, lo, hi) => {
    const out = {}; const src = obj111(m);
    for (const sym of SYMBOLS) {
      const n = Number(src[sym]);
      if (Number.isFinite(n) && n !== 0) out[sym] = Math.round(clamp(n, lo, hi, 0) * 100000000) / 100000000;
    }
    return out;
  };
  const v111 = {
    seed: Math.round(clamp(n111.seed, 1, 999999999, 111)),
    circuit: { qubits: Math.round(clamp(ci111.qubits, 1, 6, 3)),
      shots: Math.round(clamp(ci111.shots, 16, 100000, 1024)),
      runs: Math.round(clamp(ci111.runs, 0, 1000000, 0)),
      lastEntropy: Math.round(clamp(ci111.lastEntropy, 0, 6, 0) * 1000000) / 1000000,
      topState: str111(ci111.topState, 6).replace(/[^01]/g, ''),
      topProbability: Math.round(clamp(ci111.topProbability, 0, 1, 0) * 1000000) / 1000000,
      gates: (Array.isArray(ci111.gates) ? ci111.gates : []).slice(0, 24)
        .filter((g) => g && typeof g === 'object')
        .map((g) => ({ gate: GATES111.includes(g.gate) ? g.gate : 'h',
          target: Math.round(clamp(g.target, 0, 5, 0)),
          control: Math.round(clamp(g.control, -1, 5, -1)),
          angle: Math.round(clamp(g.angle, -360, 360, 0) * 10000) / 10000 })) },
    optimizer: { cardinality: Math.round(clamp(op111.cardinality, 1, 8, 2)),
      riskAversion: Math.round(clamp(op111.riskAversion, 0, 20, 2) * 10000) / 10000,
      layers: Math.round(clamp(op111.layers, 1, 3, 2)),
      correlation: Math.round(clamp(op111.correlation, -0.9, 0.99, 0.35) * 10000) / 10000,
      weights: symMap111(op111.weights, 0, 1),
      selection: (Array.isArray(op111.selection) ? op111.selection : [])
        .filter((sym) => SYMBOLS.includes(sym)).slice(0, 8),
      expectedReturn: Math.round(clamp(op111.expectedReturn, -10, 10, 0) * 1000000) / 1000000,
      volatility: Math.round(clamp(op111.volatility, 0, 10, 0) * 1000000) / 1000000,
      sharpe: Math.round(clamp(op111.sharpe, -100, 100, 0) * 10000) / 10000,
      objective: Math.round(clamp(op111.objective, -100, 100, 0) * 1000000) / 1000000,
      classicalObjective: Math.round(clamp(op111.classicalObjective, -100, 100, 0) * 1000000) / 1000000,
      optimumProbability: Math.round(clamp(op111.optimumProbability, 0, 1, 0) * 1000000) / 1000000,
      runs: Math.round(clamp(op111.runs, 0, 1000000, 0)) },
    qrng: { bits: Math.round(clamp(qr111.bits, 8, 1024, 64)),
      seed: Math.round(clamp(qr111.seed, 1, 999999999, 111)),
      ones: Math.round(clamp(qr111.ones, 0, 1024, 0)),
      balancePct: Math.round(clamp(qr111.balancePct, 0, 100, 0) * 100) / 100,
      chiSquare: Math.round(clamp(qr111.chiSquare, 0, 100000, 0) * 10000) / 10000,
      lastBits: str111(qr111.lastBits, 1024).replace(/[^01]/g, ''),
      lastHex: str111(qr111.lastHex, 256).replace(/[^0-9a-f]/gi, ''),
      runs: Math.round(clamp(qr111.runs, 0, 1000000, 0)) },
    entanglement: { kind: ['bell','singlet','ghz','w','product'].includes(en111.kind) ? en111.kind : 'bell',
      correlation: Math.round(clamp(en111.correlation, -1, 1, 0) * 1000000) / 1000000,
      concurrence: Math.round(clamp(en111.concurrence, 0, 1, 0) * 1000000) / 1000000,
      entropy: Math.round(clamp(en111.entropy, 0, 3, 0) * 1000000) / 1000000,
      chsh: Math.round(clamp(en111.chsh, 0, 2.8285, 0) * 1000000) / 1000000,
      runs: Math.round(clamp(en111.runs, 0, 1000000, 0)) },
    qubit: { cash: Math.round(clamp(qb111.cash, 0, 1000000000, 10000) * 100) / 100,
      units: symMap111(qb111.units, 0, 1000000000),
      equity: Math.round(clamp(qb111.equity, 0, 1000000000, 10000) * 100) / 100,
      peak: Math.round(clamp(qb111.peak, 0, 1000000000, 10000) * 100) / 100,
      trades: (Array.isArray(qb111.trades) ? qb111.trades : []).slice(-40)
        .filter((x) => x && typeof x === 'object')
        .map((x) => ({ ts: ts111(x.ts),
          symbol: SYMBOLS.includes(x.symbol) ? x.symbol : 'BTCUSDT',
          side: ['buy','sell'].includes(x.side) ? x.side : 'buy',
          amountUsd: Math.round(clamp(x.amountUsd, 0, 1000000000, 0) * 100) / 100,
          feeUsd: Math.round(clamp(x.feeUsd, 0, 1000000, 0) * 10000) / 10000,
          price: Math.round(clamp(x.price, 0, 10000000000, 0) * 100000000) / 100000000 })),
      rebalances: Math.round(clamp(qb111.rebalances, 0, 1000000, 0)),
      lastWeights: symMap111(qb111.lastWeights, 0, 1) },
    risk: { confidence: Math.round(clamp(rk111.confidence, 50, 99.9, 95) * 100) / 100,
      scenarios: Math.round(clamp(rk111.scenarios, 100, 50000, 2000)),
      noisePct: Math.round(clamp(rk111.noisePct, 0, 100, 2) * 100) / 100,
      decoherencePct: Math.round(clamp(rk111.decoherencePct, 0, 100, 5) * 100) / 100,
      varPct: Math.round(clamp(rk111.varPct, 0, 1000, 0) * 10000) / 10000,
      cvarPct: Math.round(clamp(rk111.cvarPct, 0, 1000, 0) * 10000) / 10000,
      worstPct: Math.round(clamp(rk111.worstPct, 0, 1000, 0) * 10000) / 10000,
      reliability: Math.round(clamp(rk111.reliability, 0, 100, 0) * 100) / 100,
      runs: Math.round(clamp(rk111.runs, 0, 1000000, 0)) },
    log: (Array.isArray(n111.log) ? n111.log : []).slice(-30)
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({ ts: ts111(x.ts), text: str111(x.text, 200) })),
  };

  const ep123 = body.emailPrefs && typeof body.emailPrefs === 'object' ? body.emailPrefs : {};
  const emailPrefs = { priceAlerts: ep123.priceAlerts !== false, robotTrades: ep123.robotTrades !== undefined ? ep123.robotTrades === true : robot.emailAlerts === true, dailyDigest: ep123.dailyDigest === true, digestHourUtc: digestHour127(ep123.digestHourUtc) };
  robot.emailAlerts = emailPrefs.robotTrades;
  const ui126 = sanitizeUiSettings126(body.ui126);
  return { cash, startingBalance: STARTING_BALANCE_USD, positions, entries, margins, leverageBy, trades, equity, robot, robotRuntime, robotLog, priceAlerts, emailPrefs, risk, peakValue, trailingPeaks, lab, qex, nfts, v67, v68, v69, v70, v71, v72, v73, v74, v75, v76, v77, v78, v79, v80, v81, v82, v83, v84, v85, v86, v87, v88, v89, v90, v91, v92, v93, v94, v95, v96, v97, v98, v99, v100, v101, v102, v103, v104, v105, v106, v107, v108, v109, v110, v111, ui126 };
}


async function loadJson(env, key, fallback) {
  try {
    const raw = await env.OTP_KV.get(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : { ...fallback };
  } catch { return { ...fallback }; }
}
const getProfile = (env, email) => loadJson(env, `profile:${email}`, DEFAULT_PROFILE);
// V115: portfolio stored in an envelope {portfolio, revision, updatedAt} so
// two devices cannot silently overwrite each other. Legacy plain-portfolio
// values (pre-V115) are read as revision 0 and upgraded on next save.
async function loadPortfolioRecord(env, email) {
  try {
    const raw = await env.OTP_KV.get(`portfolio:${email}`);
    if (!raw) return { portfolio: sanitizePortfolio({ ...DEFAULT_PORTFOLIO }) || { ...DEFAULT_PORTFOLIO }, revision: 0, updatedAt: 0 };
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.portfolio && typeof parsed.portfolio === 'object') {
      return {
        portfolio: sanitizePortfolio(parsed.portfolio) || { ...DEFAULT_PORTFOLIO },
        revision: Math.max(0, Math.round(+parsed.revision) || 0),
        updatedAt: Math.max(0, Math.round(+parsed.updatedAt) || 0),
      };
    }
    return { portfolio: sanitizePortfolio(parsed) || { ...DEFAULT_PORTFOLIO }, revision: 0, updatedAt: 0 };
  } catch { return { portfolio: { ...DEFAULT_PORTFOLIO }, revision: 0, updatedAt: 0 }; }
}
const getPortfolio = async (env, email) => (await loadPortfolioRecord(env, email)).portfolio;
async function savePortfolioRecord(env, email, portfolio, prevRevision) {
  const revision = (Math.max(0, Math.round(+prevRevision) || 0)) + 1;
  const updatedAt = Date.now();
  await env.OTP_KV.put(`portfolio:${email}`, JSON.stringify({ portfolio, revision, updatedAt }));
  try { await env.OTP_KV.delete('leaderboard:v118'); } catch { /* snapshot expires by TTL */ }
  await updateAlertIndex(env, email, portfolio);
  return { revision, updatedAt };
}
// Index of accounts with active price alerts, so the cron checker does not
// scan every portfolio. Best-effort; cron falls back to listing portfolios.
async function updateAlertIndex(env, email, portfolio) {
  // Maintains price-alert-users and (V116) robot-users indexes so cron runs
  // only load accounts that actually have alerts / a running robot.
  const maintain = async (key, has) => {
    const raw = await env.OTP_KV.get(key);
    let users = [];
    try { users = raw ? JSON.parse(raw) : []; } catch { users = []; }
    if (!Array.isArray(users)) users = [];
    const next = has ? [...new Set([...users, email])].slice(0, 1000) : users.filter((u) => u !== email);
    if (raw === null || JSON.stringify(next) !== JSON.stringify(users)) await env.OTP_KV.put(key, JSON.stringify(next));
  };
  try {
    await maintain('price-alert-users', (portfolio.priceAlerts || []).some((a) => a.active !== false && !a.triggeredAt && !(+a.expiresAt > 0 && Date.now() >= +a.expiresAt)));
    await maintain('robot-users', Boolean(portfolio.robot && portfolio.robot.on === true && !portfolio.robot.emergencyStop));
    await maintain('digest-users', Boolean(portfolio.emailPrefs && portfolio.emailPrefs.dailyDigest === true));
  } catch { /* index is an optimization only */ }
}

async function handleMe(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  const [profile, rec] = await Promise.all([getProfile(env, email), loadPortfolioRecord(env, email)]);
  return json(request, env, 200, { ok: true, email, profile, portfolio: rec.portfolio, revision: rec.revision, updatedAt: rec.updatedAt });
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
  // V118: maintain the leaderboard opt-in index + drop the cached snapshot
  // so opt-in/out and username changes show immediately.
  try {
    const rawIdx = await env.OTP_KV.get('leaderboard-users');
    let users = [];
    try { users = rawIdx ? JSON.parse(rawIdx) : []; } catch { users = []; }
    if (!Array.isArray(users)) users = [];
    const optedIn = profile.leaderboardOptIn && profile.username;
    const next = optedIn ? [...new Set([...users, email])].slice(0, 1000) : users.filter((u) => u !== email);
    if (rawIdx === null || JSON.stringify(next) !== JSON.stringify(users)) await env.OTP_KV.put('leaderboard-users', JSON.stringify(next));
    await env.OTP_KV.delete('leaderboard:v118');
  } catch { /* index/cache are optimizations; scan fallback covers it */ }
  return json(request, env, 200, { ok: true, email, profile });
}
async function handleGetPortfolio(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  const rec = await loadPortfolioRecord(env, email);
  return json(request, env, 200, { ok: true, email, portfolio: rec.portfolio, revision: rec.revision, updatedAt: rec.updatedAt });
}
async function handlePutPortfolio(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  let body; try { body = await request.json(); } catch { return json(request, env, 400, { error: 'Invalid JSON' }); }
  const portfolio = sanitizePortfolio(body);
  if (!portfolio) return json(request, env, 400, { error: 'Invalid portfolio.' });
  const current = await loadPortfolioRecord(env, email);
  // Optimistic concurrency: a client that sends baseRevision must be current,
  // otherwise another device saved first and we refuse to clobber it.
  if (body.baseRevision !== undefined && body.baseRevision !== null
      && Math.round(+body.baseRevision) !== current.revision) {
    return json(request, env, 409, { error: 'Portfolio changed on another device. Reloaded latest.', portfolio: current.portfolio, revision: current.revision, updatedAt: current.updatedAt });
  }
  const saved = await savePortfolioRecord(env, email, portfolio, current.revision);
  return json(request, env, 200, { ok: true, email, portfolio, revision: saved.revision, updatedAt: saved.updatedAt });
}
// V115: dedicated robot-state save. Merges only robot settings/runtime/log/risk
// into the stored portfolio — far smaller than a full portfolio PUT, and it
// cannot clobber trades/cash saved from another device.
async function handlePutRobot(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  let body; try { body = await request.json(); } catch { return json(request, env, 400, { error: 'Invalid JSON' }); }
  const current = await loadPortfolioRecord(env, email);
  if (body.baseRevision !== undefined && body.baseRevision !== null
      && Math.round(+body.baseRevision) !== current.revision) {
    return json(request, env, 409, { error: 'Portfolio changed on another device. Reloaded latest.', portfolio: current.portfolio, revision: current.revision, updatedAt: current.updatedAt });
  }
  const merged = sanitizePortfolio({
    ...current.portfolio,
    robot: body.robot !== undefined ? body.robot : current.portfolio.robot,
    robotRuntime: body.robotRuntime !== undefined ? body.robotRuntime : current.portfolio.robotRuntime,
    robotLog: body.robotLog !== undefined ? body.robotLog : current.portfolio.robotLog,
    risk: body.risk !== undefined ? body.risk : current.portfolio.risk,
    peakValue: body.peakValue !== undefined ? body.peakValue : current.portfolio.peakValue,
    trailingPeaks: body.trailingPeaks !== undefined ? body.trailingPeaks : current.portfolio.trailingPeaks,
  });
  if (!merged) return json(request, env, 400, { error: 'Invalid robot state.' });
  const saved = await savePortfolioRecord(env, email, merged, current.revision);
  return json(request, env, 200, { ok: true, email, robot: merged.robot, robotRuntime: merged.robotRuntime, revision: saved.revision, updatedAt: saved.updatedAt });
}



// ---- V126: real server backups + settings sync (KV, per user) ----
// Backups are full sanitized portfolio snapshots stored server-side under
// backups:<email> (max 5, newest first) — replacing the V94 simulated cloud
// where only metadata synced and the snapshot stayed on one device.
const MAX_BACKUPS126 = 5;
async function loadBackups126(env, email) {
  try {
    const raw = await env.OTP_KV.get(`backups:${email}`);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((b) => b && typeof b === 'object' && b.id && b.portfolio) : [];
  } catch { return []; }
}
async function createBackup126(env, email, name, portfolio, revision, auto) {
  const clean = sanitizePortfolio(portfolio);
  if (!clean) return null;
  const payload = JSON.stringify(clean);
  if (payload.length > 1000000) return null;
  const now = Date.now();
  const backup = {
    id: 'bk' + now.toString(36) + backupHash126(payload + now).slice(0, 6),
    name: cleanText(name, 60) || ('Backup ' + new Date(now).toISOString().slice(0, 16).replace('T', ' ')),
    ts: now, revision: Math.max(0, Math.round(+revision) || 0),
    trades: Array.isArray(clean.trades) ? clean.trades.length : 0,
    cash: Math.round((+clean.cash || 0) * 100) / 100,
    size: payload.length, hash: backupHash126(payload), auto: auto === true,
    portfolio: clean,
  };
  const list = [backup, ...(await loadBackups126(env, email))].slice(0, MAX_BACKUPS126);
  await env.OTP_KV.put(`backups:${email}`, JSON.stringify(list));
  return backup;
}
async function handleListBackups(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  const list = await loadBackups126(env, email);
  return json(request, env, 200, { ok: true, backups: list.map(backupMeta126), max: MAX_BACKUPS126 });
}
async function handleCreateBackup(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  let body = {}; try { body = await request.json(); } catch { body = {}; }
  const rec = await loadPortfolioRecord(env, email);
  const backup = await createBackup126(env, email, body.name, rec.portfolio, rec.revision, false);
  if (!backup) return json(request, env, 400, { error: 'Backup failed: portfolio too large or invalid.' });
  const list = await loadBackups126(env, email);
  return json(request, env, 200, { ok: true, backup: backupMeta126(backup), backups: list.map(backupMeta126) });
}
async function handleRestoreBackup(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  let body; try { body = await request.json(); } catch { return json(request, env, 400, { error: 'Invalid JSON' }); }
  const id = cleanText(body.id, 60);
  const list = await loadBackups126(env, email);
  const target = list.find((b) => b.id === id);
  if (!target) return json(request, env, 404, { error: 'Backup not found on your account.' });
  const restored = sanitizePortfolio(target.portfolio);
  if (!restored) return json(request, env, 400, { error: 'Backup snapshot is corrupted — nothing restored.' });
  const current = await loadPortfolioRecord(env, email);
  if (body.baseRevision !== undefined && body.baseRevision !== null
      && Math.round(+body.baseRevision) !== current.revision) {
    return json(request, env, 409, { error: 'Portfolio changed on another device. Reloaded latest.', portfolio: current.portfolio, revision: current.revision, updatedAt: current.updatedAt });
  }
  // Safety net: snapshot the current state first (unless it is identical),
  // so a restore can always be undone from the backup list.
  let safety = null;
  if (backupHash126(JSON.stringify(current.portfolio)) !== target.hash) {
    safety = await createBackup126(env, email, 'Before restore ' + new Date().toISOString().slice(0, 16).replace('T', ' '), current.portfolio, current.revision, true);
  }
  const saved = await savePortfolioRecord(env, email, restored, current.revision);
  const after = await loadBackups126(env, email);
  return json(request, env, 200, { ok: true, portfolio: restored, revision: saved.revision, updatedAt: saved.updatedAt, restored: backupMeta126(target), safetyBackup: safety ? backupMeta126(safety) : null, backups: after.map(backupMeta126) });
}
async function handleDeleteBackup(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  let body; try { body = await request.json(); } catch { return json(request, env, 400, { error: 'Invalid JSON' }); }
  const id = cleanText(body.id, 60);
  const list = await loadBackups126(env, email);
  const next = list.filter((b) => b.id !== id);
  if (next.length === list.length) return json(request, env, 404, { error: 'Backup not found on your account.' });
  await env.OTP_KV.put(`backups:${email}`, JSON.stringify(next));
  return json(request, env, 200, { ok: true, backups: next.map(backupMeta126) });
}
// Settings sync: small merge endpoint like /robot — updates only ui126 in
// the stored portfolio, with the same optimistic-concurrency guard.
async function handleGetSettings(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  const rec = await loadPortfolioRecord(env, email);
  return json(request, env, 200, { ok: true, uiSettings: sanitizeUiSettings126(rec.portfolio.ui126), revision: rec.revision, updatedAt: rec.updatedAt });
}
async function handlePutSettings(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  let body; try { body = await request.json(); } catch { return json(request, env, 400, { error: 'Invalid JSON' }); }
  const current = await loadPortfolioRecord(env, email);
  if (body.baseRevision !== undefined && body.baseRevision !== null
      && Math.round(+body.baseRevision) !== current.revision) {
    return json(request, env, 409, { error: 'Settings changed on another device. Reloaded latest.', uiSettings: sanitizeUiSettings126(current.portfolio.ui126), portfolio: current.portfolio, revision: current.revision, updatedAt: current.updatedAt });
  }
  const uiSettings = sanitizeUiSettings126({ ...(body.uiSettings || body.ui126 || {}), updatedAt: Date.now() });
  const merged = sanitizePortfolio({ ...current.portfolio, ui126: uiSettings });
  if (!merged) return json(request, env, 400, { error: 'Invalid settings.' });
  const saved = await savePortfolioRecord(env, email, merged, current.revision);
  return json(request, env, 200, { ok: true, uiSettings: merged.ui126, revision: saved.revision, updatedAt: saved.updatedAt });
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
  const reason = cleanText(body.reason, 60);
  // V116: verify the trade really exists on the account (the browser saves
  // the portfolio before asking for the alert) — a client cannot forge a
  // trade alert, and P/L comes from the stored trade, not the request body.
  const rec = await loadPortfolioRecord(env, email);
  const stored = (rec.portfolio.trades || []).find((t) => t.s === symbol && t.side === side
    && Math.abs(+t.amount - amount) <= Math.max(0.01, amount * 0.001)
    && Math.abs(+t.price - price) <= Math.max(0.01, price * 0.001));
  if (!stored) return json(request, env, 404, { error: 'Trade not found on your account. Save the portfolio first.' });
  if (!emailPrefs123(rec.portfolio).robotTrades) return json(request, env, 200, { ok: true, message: 'Robot trade emails are off in your preferences.', emailed: 0 });
  const pnl = Number.isFinite(+stored.pnl) && stored.pnl !== null && stored.pnl !== undefined ? +stored.pnl : null;
  let balance = null;
  try { balance = Math.round(portfolioValue116(rec.portfolio, await fetchLivePrices115()) * 100) / 100; } catch { balance = null; }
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
    'Server-verified paper trade · QUANT EXTREME AI V134 · simulated, no real money was used.',
  ].filter(Boolean);
  const sent = await sendResendEmail(
    env, email,
    `🤖 Robot ${side} ${symbol} — QUANT EXTREME AI V134 (paper)`,
    lines.join('\n'),
    '<p>' + lines.map((l) => escapeHtml(l)).join('<br>') + '</p>',
  );
  if (!sent) return json(request, env, 502, { error: 'Could not send the alert email.' });
  // Alert always goes to the session email, never an address from the body.
  return json(request, env, 200, { ok: true, message: 'Trade alert email sent.' });
}

// ---- Price alerts: server-verified email + scheduled (cron) checking ----
// The alert must exist in the stored portfolio and the live server-side price
// must actually cross the target; the client cannot forge a trigger.
export function priceAlertTriggered115(alert, price, now = Date.now()) {
  if (!alert || alert.active === false) return false;
  if (+alert.repeatHours > 0) { if (+alert.lastTriggeredAt > 0 && now - +alert.lastTriggeredAt < +alert.repeatHours * 3600000) return false; }
  else if (alert.triggeredAt) return false;
  if (+alert.expiresAt > 0 && now >= +alert.expiresAt) return false;
  const p = +price, target = +alert.price;
  if (!(p > 0) || !(target > 0)) return false;
  return alert.condition === 'above' ? p >= target : alert.condition === 'below' ? p <= target : false;
}
export function duePriceAlerts115(portfolio, prices, now = Date.now()) {
  return ((portfolio && portfolio.priceAlerts) || []).filter((a) => priceAlertTriggered115(a, (prices || {})[a.symbol], now));
}
export function digestHour127(v) {
  const n = Math.round(+v);
  return Number.isFinite(n) && n >= 0 && n <= 23 ? n : 7;
}
export function emailPrefs123(portfolio) {
  const p = portfolio && portfolio.emailPrefs && typeof portfolio.emailPrefs === 'object' ? portfolio.emailPrefs : {};
  return { priceAlerts: p.priceAlerts !== false, robotTrades: p.robotTrades !== undefined ? p.robotTrades === true : Boolean(portfolio && portfolio.robot && portfolio.robot.emailAlerts), dailyDigest: p.dailyDigest === true, digestHourUtc: digestHour127(p.digestHourUtc) };
}
async function fetchLivePrices115() {
  const url = 'https://data-api.binance.vision/api/v3/ticker/price?symbols=' + encodeURIComponent(JSON.stringify(SYMBOLS));
  const res = await fetch(url);
  if (!res.ok) throw new Error('price feed unavailable');
  const prices = {};
  for (const t of await res.json()) if (SYMBOLS.includes(t.symbol) && +t.price > 0) prices[t.symbol] = +t.price;
  if (!Object.keys(prices).length) throw new Error('price feed empty');
  return prices;
}
async function sendPriceAlertEmail115(env, email, alert, current) {
  const lines = [
    `Price alert triggered: ${alert.symbol} is ${alert.condition} your target.`,
    `Target: $${alert.price} · Current price: $${current}`,
    'Checked server-side by QUANT EXTREME AI V134 · PAPER MODE · not financial advice.',
  ];
  return sendResendEmail(env, email,
    `🔔 Price alert ${alert.symbol} ${alert.condition} $${alert.price} — QUANT EXTREME AI V134`,
    lines.join('\n'), '<p>' + lines.map((l) => escapeHtml(l)).join('<br>') + '</p>');
}
async function priceAlertRateLimited115(env, email) {
  const rlKey = `price-alert-rl:${email}`;
  const count = Number((await env.OTP_KV.get(rlKey)) || 0);
  if (count >= MAX_PRICE_ALERTS_PER_HOUR) return true;
  await env.OTP_KV.put(rlKey, String(count + 1), { expirationTtl: 3600 });
  return false;
}
// Fire every due alert for one account. Email first, then mark triggered and
// persist — a failed send keeps the alert active for the next check.
export async function checkUserPriceAlerts115(env, email, prices, now = Date.now()) {
  const rec = await loadPortfolioRecord(env, email);
  const prefs = emailPrefs123(rec.portfolio);
  const due = duePriceAlerts115(rec.portfolio, prices, now);
  if (!due.length) return { checked: (rec.portfolio.priceAlerts || []).length, fired: 0, emailed: 0 };
  let fired = 0, emailed = 0;
  for (const alert of due) {
    const wantsEmail = prefs.priceAlerts && alert.email !== false;
    if (wantsEmail) {
      if (!env.RESEND_API_KEY) break;
      if (await priceAlertRateLimited115(env, email)) break;
      alert.attempts = (alert.attempts || 0) + 1;
      const sent = await sendPriceAlertEmail115(env, email, alert, prices[alert.symbol]);
      if (!sent) continue; // keep active for next check
      emailed++;
      alert.notifiedAt = now;
    }
    alert.lastTriggeredAt = now;
    alert.triggerCount = (alert.triggerCount || 0) + 1;
    alert.lastPrice = prices[alert.symbol];
    if (+alert.repeatHours > 0) { alert.active = true; alert.triggeredAt = 0; }
    else { alert.triggeredAt = now; alert.active = false; }
    fired++;
  }
  // One-time fired alerts are dropped; repeating alerts stay for their next window.
  rec.portfolio.priceAlerts = (rec.portfolio.priceAlerts || []).filter((a) => !a.triggeredAt);
  const saved = await savePortfolioRecord(env, email, rec.portfolio, rec.revision);
  return { checked: due.length, fired, emailed, revision: saved.revision };
}
async function handlePriceAlert(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  let body; try { body = await request.json(); } catch { return json(request, env, 400, { error: 'Invalid JSON' }); }
  const rec = await loadPortfolioRecord(env, email);
  const alert = (rec.portfolio.priceAlerts || []).find((a) => a.id === cleanText(body.alertId, 40))
    || (rec.portfolio.priceAlerts || []).find((a) => a.symbol === body.symbol && a.condition === body.condition && +a.price === +body.targetPrice);
  if (!alert) return json(request, env, 404, { error: 'Alert not found on your account. Save it first.' });
  let prices;
  try { prices = await fetchLivePrices115(); } catch { return json(request, env, 502, { error: 'Live price unavailable. Alert kept active.' }); }
  const current = prices[alert.symbol];
  if (!priceAlertTriggered115(alert, current)) {
    return json(request, env, 409, { error: 'Alert not triggered at the live price yet.', currentPrice: current, revision: rec.revision });
  }
  const result = await checkUserPriceAlerts115(env, email, prices);
  if (!result.fired) return json(request, env, 502, { error: 'Could not send the alert email. Alert kept active.' });
  const after = await loadPortfolioRecord(env, email);
  return json(request, env, 200, { ok: true, message: result.emailed ? 'Price alert email sent.' : 'Price alert triggered (email off in preferences).', emailed: result.emailed || 0, currentPrice: current, priceAlerts: after.portfolio.priceAlerts, revision: after.revision });
}
// Test email so the user can verify Resend delivery before relying on alerts.
async function handleTestAlertEmail(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  if (!env.RESEND_API_KEY) return json(request, env, 500, { error: 'Server not configured.' });
  if (await priceAlertRateLimited115(env, email)) return json(request, env, 429, { error: 'Too many alert emails. Try again later.' });
  const sent = await sendResendEmail(env, email,
    '✅ QUANT EXTREME AI V134 — test alert email',
    'Your QUANT EXTREME AI price-alert email works. Alerts are checked server-side every 5 minutes, even with the browser closed. PAPER MODE only.',
    '<p>Your <b>QUANT EXTREME AI</b> price-alert email works.</p><p>Alerts are checked server-side every 5 minutes, even with the browser closed. PAPER MODE only.</p>');
  if (!sent) return json(request, env, 502, { error: 'Could not send. Check the Resend sender: onboarding@resend.dev only delivers to the Resend account owner until a domain is verified.' });
  return json(request, env, 200, { ok: true, message: 'Test email sent to ' + email });
}
// Cron entry: check every indexed account's alerts against live prices.
export async function runScheduledPriceAlerts115(env) {
  let users = [];
  try {
    const raw = await env.OTP_KV.get('price-alert-users');
    users = raw ? JSON.parse(raw) : [];
  } catch { users = []; }
  if (!Array.isArray(users) || !users.length) {
    // Fallback: discover accounts from portfolio keys (first run / lost index).
    try {
      const listed = await env.OTP_KV.list({ prefix: 'portfolio:', limit: 1000 });
      users = (listed.keys || []).map((k) => k.name.slice('portfolio:'.length));
    } catch { users = []; }
  }
  if (!users.length) return { users: 0, fired: 0 };
  const prices = await fetchLivePrices115();
  let fired = 0;
  for (const email of users.slice(0, 200)) {
    try { fired += (await checkUserPriceAlerts115(env, email, prices)).fired; } catch { /* keep checking others */ }
  }
  return { users: users.length, fired };
}

// ---- V127: daily email digest (real, server cron) ----
// Opt-in per account (emailPrefs.dailyDigest + digestHourUtc). The existing
// 5-minute cron sends at most one digest per UTC day per account: the last
// sent day lives in KV under digest:<email> (server-owned, so a stale device
// saving its portfolio cannot reset it and cause a duplicate). The digest is
// built from the stored paper portfolio + live Binance public 24h tickers.
// A failed email does NOT mark the day, so the next cron run retries.
export function digestDue127(prefs, lastDay, now = Date.now()) {
  if (!prefs || prefs.dailyDigest !== true) return false;
  const d = new Date(now);
  if (d.getUTCHours() < digestHour127(prefs.digestHourUtc)) return false;
  return lastDay !== d.toISOString().slice(0, 10);
}
const money127 = (n) => (n < 0 ? '-$' : '$') + Math.abs(+n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
const pct127 = (n) => (Number.isFinite(+n) ? ((+n >= 0 ? '+' : '') + (+n).toFixed(2) + '%') : '—');
// Pure digest builder: portfolio + market {prices, changes} -> subject/text/summary.
export function buildDailyDigest127(portfolio, market, now = Date.now()) {
  const pf = portfolio || {};
  const prices = (market && market.prices) || {};
  const changes = (market && market.changes) || {};
  const value = portfolioValue116({ cash: +pf.cash || 0, positions: pf.positions || {}, entries: pf.entries || {}, margins: pf.margins || {} }, prices);
  const pnl = value - STARTING_BALANCE_USD;
  const dayAgo = now - 24 * 3600000;
  const recent = (pf.trades || []).filter((t) => +t.ts > dayAgo);
  const realized24h = recent.filter((t) => t.side === 'SELL' && Number.isFinite(+t.pnl)).reduce((s, t) => s + (+t.pnl), 0);
  const open = SYMBOLS.filter((s) => (pf.positions || {})[s] > 0);
  const activeAlerts = (pf.priceAlerts || []).filter((a) => a.active !== false && !a.triggeredAt && !(+a.expiresAt > 0 && now >= +a.expiresAt));
  const movers = SYMBOLS.filter((s) => Number.isFinite(+changes[s]))
    .map((s) => ({ s, ch: +changes[s] })).sort((a, b) => b.ch - a.ch);
  const lines = [
    `Daily digest — ${new Date(now).toISOString().slice(0, 10)} (UTC)`,
    `Paper portfolio: ${money127(value)} (${pct127(pnl / STARTING_BALANCE_USD * 100)} vs $10,000 start) · cash ${money127(pf.cash)}`,
    `Last 24h: ${recent.length} paper trade(s), realized P/L ${money127(realized24h)}`,
    `Robot: ${pf.robot && pf.robot.on ? 'ON (server tick every 5 min)' : 'OFF'} · active price alerts: ${activeAlerts.length}`,
  ];
  if (open.length) {
    lines.push('Open positions:');
    for (const s of open) {
      const units = pf.positions[s], entry = (pf.entries || {})[s] || 0, price = prices[s] > 0 ? prices[s] : entry;
      const upl = (price - entry) * units;
      lines.push(`- ${s}: ${units} @ entry ${money127(entry)} · now ${money127(price)} (${pct127(changes[s])} 24h) · open P/L ${money127(upl)}`);
    }
  } else lines.push('Open positions: none.');
  if (activeAlerts.length) {
    lines.push('Active alerts: ' + activeAlerts.slice(0, 5).map((a) => `${a.symbol} ${a.condition} ${money127(a.price)}`).join(' · ') + (activeAlerts.length > 5 ? ` · +${activeAlerts.length - 5} more` : ''));
  }
  if (movers.length) {
    const top = movers.slice(0, 3).map((m) => `${m.s} ${pct127(m.ch)}`).join(' · ');
    const bottom = movers.slice(-3).reverse().map((m) => `${m.s} ${pct127(m.ch)}`).join(' · ');
    lines.push(`Top 24h gainers (top-20 universe): ${top}`);
    lines.push(`Top 24h losers: ${bottom}`);
  }
  if (prices.BTCUSDT > 0) lines.push(`BTC ${money127(prices.BTCUSDT)} (${pct127(changes.BTCUSDT)} 24h)` + (prices.ETHUSDT > 0 ? ` · ETH ${money127(prices.ETHUSDT)} (${pct127(changes.ETHUSDT)} 24h)` : ''));
  lines.push('Sent server-side by QUANT EXTREME AI V134 · PAPER MODE · virtual money only, not financial advice. Turn it off in Price Alerts → Email preferences.');
  return {
    subject: `🗞 Daily digest ${money127(value)} (${pct127(pnl / STARTING_BALANCE_USD * 100)}) — QUANT EXTREME AI V134 (paper)`,
    text: lines.join('\n'),
    summary: { value: Math.round(value * 100) / 100, cash: Math.round((+pf.cash || 0) * 100) / 100,
      pnlPct: Math.round(pnl / STARTING_BALANCE_USD * 10000) / 100, openPositions: open.length,
      trades24h: recent.length, realized24h: Math.round(realized24h * 100) / 100,
      activeAlerts: activeAlerts.length, robotOn: Boolean(pf.robot && pf.robot.on) },
  };
}
async function fetchDigestMarket127() {
  const url = 'https://data-api.binance.vision/api/v3/ticker/24hr?symbols=' + encodeURIComponent(JSON.stringify(SYMBOLS));
  const res = await fetch(url);
  if (!res.ok) throw new Error('price feed unavailable');
  const prices = {}, changes = {};
  for (const t of await res.json()) {
    if (!SYMBOLS.includes(t.symbol) || !(+t.lastPrice > 0)) continue;
    prices[t.symbol] = +t.lastPrice;
    if (Number.isFinite(+t.priceChangePercent)) changes[t.symbol] = +t.priceChangePercent;
  }
  if (!Object.keys(prices).length) throw new Error('price feed empty');
  return { prices, changes };
}
async function digestRateLimited127(env, email) {
  const rlKey = `digest-rl:${email}`;
  const count = Number((await env.OTP_KV.get(rlKey)) || 0);
  if (count >= 3) return true;
  await env.OTP_KV.put(rlKey, String(count + 1), { expirationTtl: 3600 });
  return false;
}
// Send one account's digest. opts.force = manual "send now" (ignores opt-in
// and the once-per-day dedupe, still rate-limited by the handler). The day is
// marked only after a successful send.
export async function sendDailyDigest127(env, email, now = Date.now(), opts = {}) {
  const rec = await loadPortfolioRecord(env, email);
  const prefs = emailPrefs123(rec.portfolio);
  let last = {};
  try { last = JSON.parse((await env.OTP_KV.get(`digest:${email}`)) || '{}') || {}; } catch { last = {}; }
  if (!opts.force && !digestDue127(prefs, last.lastDay || '', now)) return { sent: false, skipped: 'not-due' };
  if (!env.RESEND_API_KEY) return { sent: false, skipped: 'not-configured' };
  const lockKey = `digest-lock:${email}`;
  if (await env.OTP_KV.get(lockKey)) return { sent: false, skipped: 'locked' };
  await env.OTP_KV.put(lockKey, String(now), { expirationTtl: 60 });
  try {
    const market = opts.market || await fetchDigestMarket127();
    const digest = buildDailyDigest127(rec.portfolio, market, now);
    const sent = await sendResendEmail(env, email, digest.subject, digest.text,
      '<p>' + digest.text.split('\n').map((l) => escapeHtml(l)).join('<br>') + '</p>');
    if (!sent) return { sent: false, skipped: 'send-failed', summary: digest.summary };
    await env.OTP_KV.put(`digest:${email}`, JSON.stringify({ lastDay: new Date(now).toISOString().slice(0, 10), lastAt: now }));
    return { sent: true, summary: digest.summary };
  } finally {
    try { await env.OTP_KV.delete(lockKey); } catch { /* lock expires by TTL */ }
  }
}
// Cron entry: send every due account's digest, market fetched once.
export async function runScheduledDailyDigest127(env, now = Date.now()) {
  let users = null;
  try {
    const raw = await env.OTP_KV.get('digest-users');
    users = raw ? JSON.parse(raw) : null;
  } catch { users = null; }
  if (!Array.isArray(users)) {
    try {
      const listed = await env.OTP_KV.list({ prefix: 'portfolio:', limit: 1000 });
      users = (listed.keys || []).map((k) => k.name.slice('portfolio:'.length));
    } catch { users = []; }
  }
  if (!users.length) return { users: 0, due: 0, sent: 0 };
  const due = [];
  for (const email of users.slice(0, 200)) {
    try {
      const rec = await loadPortfolioRecord(env, email);
      let last = {};
      try { last = JSON.parse((await env.OTP_KV.get(`digest:${email}`)) || '{}') || {}; } catch { last = {}; }
      if (digestDue127(emailPrefs123(rec.portfolio), last.lastDay || '', now)) due.push(email);
    } catch { /* skip unreadable account */ }
  }
  if (!due.length) return { users: users.length, due: 0, sent: 0 };
  const market = await fetchDigestMarket127();
  let sent = 0;
  for (const email of due) {
    try { if ((await sendDailyDigest127(env, email, now, { market })).sent) sent++; } catch { /* next cron retries */ }
  }
  return { users: users.length, due: due.length, sent };
}
async function handleDigestPreview(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  let market;
  try { market = await fetchDigestMarket127(); } catch { return json(request, env, 502, { error: 'Live price unavailable. Try again in a minute.' }); }
  const rec = await loadPortfolioRecord(env, email);
  const digest = buildDailyDigest127(rec.portfolio, market);
  return json(request, env, 200, { ok: true, subject: digest.subject, text: digest.text, summary: digest.summary, prefs: emailPrefs123(rec.portfolio) });
}
async function handleDigestNow(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  if (!env.RESEND_API_KEY) return json(request, env, 500, { error: 'Server not configured.' });
  if (await digestRateLimited127(env, email)) return json(request, env, 429, { error: 'Too many digest emails. Try again later.' });
  let result;
  try { result = await sendDailyDigest127(env, email, Date.now(), { force: true }); }
  catch { return json(request, env, 502, { error: 'Live price unavailable. Digest not sent.' }); }
  if (!result.sent) return json(request, env, 502, { error: 'Could not send. Check the Resend sender: onboarding@resend.dev only delivers to the Resend account owner until a domain is verified.' });
  return json(request, env, 200, { ok: true, message: 'Daily digest sent to ' + email, summary: result.summary });
}


// ---- V116: server-side robot tick (cron) + real email trade alerts ----
// The same paper robot that runs in the browser now also runs on the Worker
// every 5 minutes, so paper trades happen even with the browser closed.
// Safety: paper portfolio only (KV), no exchange keys, no real orders.
// Anti-double-trade: if the portfolio was saved in the last 2 minutes the
// browser is assumed active (it saves robot state on every tick) and the
// server tick skips that account; a KV lock also serializes ticks.
const ROBOT_BROWSER_ACTIVE_MS116 = 2 * 60 * 1000;
const MAX_ROBOT_TICKS_PER_HOUR116 = 12; // manual POST /robot/tick only

export function ema116(a, p) {
  if (!Array.isArray(a) || a.length < p) return null;
  let v = a.slice(0, p).reduce((x, y) => x + y, 0) / p;
  const m = 2 / (p + 1);
  for (let i = p; i < a.length; i++) v = a[i] * m + v * (1 - m);
  return v;
}
export function rsi116(a, p = 14) { // V131: proper Wilder RSI
  const x = (a || []).filter(Number.isFinite);
  if (x.length <= p) return null;
  let g = 0, l = 0;
  for (let i = 1; i <= p; i++) { const d = x[i] - x[i - 1]; if (d > 0) g += d; else l -= d; }
  g /= p; l /= p;
  for (let i = p + 1; i < x.length; i++) { const d = x[i] - x[i - 1]; g = (g * (p - 1) + Math.max(d, 0)) / p; l = (l * (p - 1) + Math.max(-d, 0)) / p; }
  if (l === 0) return 100;
  if (g === 0) return 0;
  return 100 - 100 / (1 + g / l);
}
function emaSeries131(a, p) {
  const out = new Array(a.length).fill(null);
  if (a.length < p) return out;
  let v = a.slice(0, p).reduce((x, y) => x + y, 0) / p;
  out[p - 1] = v;
  const m = 2 / (p + 1);
  for (let i = p; i < a.length; i++) { v = a[i] * m + v * (1 - m); out[i] = v; }
  return out;
}
export function macdHist131(a) {
  const x = (a || []).filter(Number.isFinite);
  if (x.length < 35) return null;
  const e12 = emaSeries131(x, 12), e26 = emaSeries131(x, 26), line = [];
  for (let i = 25; i < x.length; i++) line.push(e12[i] - e26[i]);
  const sig = ema116(line, 9);
  if (sig === null) return null;
  return { line: line[line.length - 1], signal: sig, hist: line[line.length - 1] - sig };
}
export function atrPctFromCloses131(a, period = 14) {
  const x = (a || []).filter(Number.isFinite);
  if (x.length < period + 1) return null;
  let s = 0;
  for (let i = x.length - period; i < x.length; i++) s += Math.abs(x[i] / x[i - 1] - 1) * 100;
  return s / period;
}
// V131 scored signal (mirror of browser signalScore131): trend filter +
// pullback entry, never chase the top, never buy overbought RSI.
export function signalScore131(closes, candles, threshold) {
  const a = (closes || []).filter(Number.isFinite);
  const thr = Math.min(60, Math.max(20, +threshold || 35));
  const base = { score: 0, signal: 'HOLD', rsi: null, trendOk: false, pullbackOk: false, overbought: false, ema20: null, ema50: null, ema200: null, macdHist: null, roc10: null, volumeRatio: null, adx: null, distEma20Pct: null };
  if (a.length < 55) return base;
  const price = a[a.length - 1], r = rsi116(a), e20 = ema116(a, 20), e50 = ema116(a, 50);
  const e200 = a.length >= 200 ? ema116(a, 200) : null;
  const mh = macdHist131(a), roc = a.length > 10 ? (price / a[a.length - 11] - 1) * 100 : null;
  const rPrev = a.length > 17 ? rsi116(a.slice(0, -3)) : null;
  let score = 0;
  const spread = e50 ? ((e20 - e50) / e50) * 100 : 0;
  score += e20 > e50 ? 18 : -18;
  score += Math.max(-10, Math.min(10, spread * 4));
  if (e200) { score += price > e200 ? 12 : -12; score += e50 > e200 ? 6 : -6; }
  if (mh) { score += Math.max(-18, Math.min(18, (mh.hist / price * 100) * 30)); score += mh.line > 0 ? 6 : -6; }
  if (r !== null) {
    if (r >= 45 && r <= 65) score += 14;
    else if (r >= 35 && r < 45) score += 6;
    else if (r > 65 && r <= 72) score += 2;
    else if (r > 72) score -= 16;
    else if (r < 30) score += e20 > e50 ? 8 : -8;
    if (rPrev !== null && r > rPrev && r >= 35 && r <= 68) score += 8;
  }
  if (roc !== null) score += Math.max(-15, Math.min(15, roc * 2.5));
  const dist = e20 ? ((price - e20) / e20) * 100 : null;
  const trendOk = e20 > e50 && (!e200 || price > e200);
  const pullbackOk = trendOk && dist !== null && dist >= -2.5 && dist <= 2.5 && price >= e50 * 0.99;
  if (trendOk && dist !== null) {
    if (dist >= -1.5 && dist <= 1.5) score += 12;
    else if (dist > 3) score -= 25;
    else if (dist > 2.5) score -= 12;
  }
  let volumeRatio = null, adxVal = null;
  const c = (candles || []).filter((x) => x && Number.isFinite(x.c));
  if (c.length >= 55) {
    volumeRatio = volumeRatio116(c);
    adxVal = adx116(c);
    if (volumeRatio !== null) { if (volumeRatio > 1.3) score += score > 0 ? 8 : -8; else if (volumeRatio < 0.5) score -= 5; }
    if (adxVal !== null) { if (adxVal >= 25) score += e20 > e50 ? 8 : -8; else if (adxVal < 15) score *= 0.85; }
  }
  score = Math.max(-100, Math.min(100, Math.round(score)));
  const overbought = r !== null && r > 72;
  let signal = 'HOLD';
  if (score >= thr && trendOk && !overbought) signal = 'BUY BIAS';
  else if (e20 < e50 && (!e200 || price < e200) && spread < -0.5 && score < 20) signal = 'SELL BIAS'; // trend down: exit / stay out, even on a bounce
  return { score, signal, rsi: r, trendOk, pullbackOk, overbought, ema20: e20, ema50: e50, ema200: e200,
    macdHist: mh ? mh.hist : null, roc10: roc, volumeRatio, adx: adxVal, distEma20Pct: dist, threshold: thr };
}
export function effectiveStops131(settings, atrPct) {
  const s = settings || {}, baseSl = Math.max(0.1, +s.stopLoss || 2), baseTp = Math.max(0.1, +s.takeProfit || 4);
  let sl = baseSl;
  const mult = +s.atrStopMult;
  if (mult > 0 && atrPct > 0) sl = Math.min(baseSl * 2.5, Math.max(baseSl * 0.6, Math.min(12, Math.max(0.5, atrPct * mult))));
  const ratio = Math.max(baseTp / baseSl, 1); // preserve configured RR; minRiskReward gate still validates it
  return { stopLoss: Math.round(sl * 100) / 100, takeProfit: Math.round(Math.max(baseTp, sl * ratio) * 100) / 100 };
}
export function consecutiveLosses131(trades) {
  const sells = (trades || []).filter((t) => t && t.side === 'SELL' && t.source === 'robot' && Number.isFinite(+t.pnl))
    .sort((x, y) => (+y.ts || 0) - (+x.ts || 0));
  let n = 0;
  for (const t of sells) { if (+t.pnl < 0) n++; else break; }
  return { streak: n, lastLossAt: n && sells[0] ? +sells[0].ts || 0 : 0 };
}
export function macd116(a) {
  const fast = ema116(a, 12), slow = ema116(a, 26);
  return fast === null || slow === null ? null : fast - slow;
}
export function signal116(closes, candles, threshold) {
  return signalScore131(closes, candles, threshold).signal;
}
export function entryConfirmation116(closes, candles, threshold) {
  const a = (closes || []).filter(Number.isFinite);
  if (a.length < 55) return { rsi: null, rsiOk: false, emaOk: false, macdOk: false, confirmed: 0, score: 0, trendOk: false, pullbackOk: false, overbought: false };
  const scored = signalScore131(a, candles, threshold);
  const mh = macdHist131(a);
  const rsiOk = scored.rsi !== null && scored.rsi >= 40 && scored.rsi <= 72;
  const emaOk = Boolean(scored.ema20 && scored.ema50 && scored.ema20 > scored.ema50);
  const macdOk = mh !== null && mh.hist > 0;
  return { rsi: scored.rsi, rsiOk, emaOk, macdOk, confirmed: (rsiOk ? 1 : 0) + (emaOk ? 1 : 0) + (macdOk ? 1 : 0),
    score: scored.score, trendOk: scored.trendOk, pullbackOk: scored.pullbackOk, overbought: scored.overbought };
}
function atr116(candles, period = 14) {
  const c = (candles || []).filter((x) => x && [x.h, x.l, x.c].every(Number.isFinite));
  if (c.length < period + 1) return null;
  let sum = 0;
  for (let i = c.length - period; i < c.length; i++) sum += Math.max(c[i].h - c[i].l, Math.abs(c[i].h - c[i - 1].c), Math.abs(c[i].l - c[i - 1].c));
  return sum / period;
}
function adx116(candles, period = 14) {
  const c = (candles || []).filter((x) => x && [x.h, x.l, x.c].every(Number.isFinite));
  if (c.length < period * 2 + 1) return null;
  let tr = 0, pdm = 0, mdm = 0;
  for (let i = c.length - period; i < c.length; i++) {
    tr += Math.max(c[i].h - c[i].l, Math.abs(c[i].h - c[i - 1].c), Math.abs(c[i].l - c[i - 1].c));
    const up = c[i].h - c[i - 1].h, down = c[i - 1].l - c[i].l;
    pdm += up > down && up > 0 ? up : 0; mdm += down > up && down > 0 ? down : 0;
  }
  if (!(tr > 0)) return 0;
  const pdi = pdm / tr * 100, mdi = mdm / tr * 100;
  return (pdi + mdi) > 0 ? Math.abs(pdi - mdi) / (pdi + mdi) * 100 : 0;
}
function volumeRatio116(candles) {
  const c = (candles || []).filter((x) => x && Number.isFinite(x.v) && Number.isFinite(x.c));
  if (c.length < 25) return null;
  const avg = (a) => a.reduce((x, y) => x + y.v, 0) / a.length;
  const baseAvg = avg(c.slice(-25, -5));
  return baseAvg > 0 ? avg(c.slice(-5)) / baseAvg : null;
}
export function marketRegime116(candles) {
  const c = (candles || []).filter((x) => x && Number.isFinite(x.c));
  if (c.length < 55) return { regime: 'ranging', adx: null, atrPct: null, tradeable: false, reason: 'not enough candles' };
  const closes = c.map((x) => x.c), price = closes[closes.length - 1];
  const a = atr116(c), atrPct = a && price ? a / price * 100 : null, ad = adx116(c);
  const vr = volumeRatio116(c);
  let regime = 'ranging';
  if (atrPct !== null && atrPct > 3.5) regime = 'high-volatility';
  else if (ad !== null && ad >= 25) regime = 'trending';
  const poorLiquidity = vr !== null && vr < 0.35;
  const abnormalVol = atrPct !== null && atrPct > 5;
  return { regime, adx: ad, atrPct, volumeRatio: vr, tradeable: !poorLiquidity && !abnormalVol,
    reason: poorLiquidity ? 'poor liquidity (volume collapse)' : abnormalVol ? 'abnormal volatility (ATR too high)' : 'ok' };
}
export function robotSymbols116(robot) {
  if (robot && robot.assets === 'ALL') return [...SYMBOLS];
  if (robot && SYMBOLS.includes(robot.assets)) return [robot.assets];
  return ['BTCUSDT', 'ETHUSDT'];
}
export function positionAmount116(settings, accountValue, atrPct) {
  const s = settings || {}, acct = +accountValue || 0;
  if (s.sizingMode === 'risk') {
    const riskPct = Math.min(5, Math.max(0.1, +s.riskPerTradePct || 1));
    const sl = effectiveStops131(s, atrPct).stopLoss;
    const lev = Math.min(5, Math.max(1, Math.round(+s.leverage) || 1));
    const margin = (acct * riskPct / 100) / (sl / 100) / lev;
    return Math.max(10, Math.round(Math.min(margin, acct * 0.25)));
  }
  if (s.sizingMode === 'percent') {
    const pct = Math.min(100, Math.max(0.1, +s.sizePct || 2));
    return Math.max(10, Math.round(acct * pct / 100));
  }
  return Math.max(10, +s.amount || 100);
}
export function drawdownPct116(currentValue, peakValue) {
  if (!(peakValue > 0)) return 0;
  return Math.max(0, (peakValue - currentValue) / peakValue * 100);
}
const dayKey116 = (ts) => new Date(ts).toISOString().slice(0, 10); // UTC day (server)
export function dailyPnl116(trades, now) {
  const key = dayKey116(now || Date.now());
  return (trades || []).filter((t) => t.side === 'SELL' && Number.isFinite(+t.pnl) && +t.ts > 0 && dayKey116(+t.ts) === key)
    .reduce((sum, t) => sum + (+t.pnl), 0);
}
export function robotTradesToday116(trades, now) {
  const key = dayKey116(now || Date.now());
  return (trades || []).filter((t) => t.source === 'robot' && +t.ts > 0 && dayKey116(+t.ts) === key).length;
}
export function riskGate116({ settings, trades, currentValue, peakValue, regime, now }) {
  if (settings && settings.emergencyStop) return 'emergency stop active';
  if (settings && settings.maxDrawdownPct > 0 && drawdownPct116(currentValue, peakValue) >= settings.maxDrawdownPct) return 'max drawdown protection';
  if (settings && settings.dailyTradeLimit > 0 && robotTradesToday116(trades, now) >= settings.dailyTradeLimit) return 'daily trading limit reached';
  if (settings && settings.maxConsecutiveLosses > 0) {
    const cl = consecutiveLosses131(trades);
    if (cl.streak >= settings.maxConsecutiveLosses && cl.lastLossAt > 0 && (now || Date.now()) - cl.lastLossAt < 86400000)
      return 'consecutive-loss circuit breaker (' + cl.streak + ' losses, 24h pause)';
  }
  if (regime && regime.tradeable === false) return regime.reason;
  return '';
}
export function liquidationPrice116(entry, leverage) {
  const lev = Math.min(5, Math.max(1, Math.round(+leverage) || 1));
  if (!(entry > 0) || lev <= 1) return 0;
  return entry * (1 - 1 / lev + 0.005);
}
// Mirror of the browser robotDecision(): exits first (trailing/SL/TP/sell
// signal), then gated entries. Cooldown is applied by the caller to entries.
export function robotDecision116({ signal, price, entry, units, cash, settings, openPositions, confirmation, peakPrice, riskGate, duplicate, atrPct, exposurePct }) {
  if (!price || !(price > 0)) return { action: 'HOLD', reason: 'no price' };
  const stops = effectiveStops131(settings, atrPct);
  if (units > 0 && entry > 0) {
    if (price <= entry * (1 - stops.stopLoss / 100)) return { action: 'SELL', reason: 'stop-loss', amount: units * price };
    if (price >= entry * (1 + stops.takeProfit / 100)) return { action: 'SELL', reason: 'take-profit', amount: units * price };
    const armPct = settings.trailingActivatePct !== undefined ? +settings.trailingActivatePct : 1;
    if (settings.trailingStopEnabled !== false && peakPrice >= entry * (1 + Math.max(0, armPct) / 100)
      && price <= peakPrice * (1 - (settings.trailingStopPct || 1.5) / 100)) return { action: 'SELL', reason: 'trailing stop', amount: units * price };
    if (peakPrice >= entry * (1 + Math.max(stops.takeProfit * 0.5, 1) / 100) && price <= entry * 1.001)
      return { action: 'SELL', reason: 'break-even stop', amount: units * price };
  }
  if (signal === 'SELL BIAS' && units > 0) return { action: 'SELL', reason: 'sell signal (trend down)', amount: units * price };
  if (signal === 'BUY BIAS' && (units === 0 || settings.dcaEnabled === true)) {
    if (settings.emergencyStop) return { action: 'HOLD', reason: 'emergency stop active' };
    if (riskGate) return { action: 'HOLD', reason: riskGate };
    if (duplicate) return { action: 'HOLD', reason: 'duplicate signal avoided' };
    if (confirmation && confirmation.overbought) return { action: 'HOLD', reason: 'overbought RSI — not buying the top' };
    if (confirmation && confirmation.trendOk === false) return { action: 'HOLD', reason: 'trend filter: no long in a downtrend' };
    if (settings.requirePullback !== false && confirmation && confirmation.pullbackOk === false)
      return { action: 'HOLD', reason: 'waiting for pullback toward EMA20 (not chasing)' };
    if (confirmation && Number.isFinite(confirmation.score) && settings.signalThreshold
      && confirmation.score < settings.signalThreshold) return { action: 'HOLD', reason: 'signal score ' + confirmation.score + ' below threshold ' + settings.signalThreshold };
    if (settings.minRiskReward > 0 && stops.stopLoss > 0 && (stops.takeProfit / stops.stopLoss) < settings.minRiskReward) return { action: 'HOLD', reason: 'risk/reward below minimum' };
    if (settings.requireConfirmation && confirmation && confirmation.confirmed < 2) return { action: 'HOLD', reason: 'waiting RSI/EMA/MACD confirmation (' + confirmation.confirmed + '/3)' };
    if (units === 0 && openPositions >= settings.maxPositions) return { action: 'HOLD', reason: 'max open positions' };
    if (settings.maxExposurePct > 0 && Number.isFinite(exposurePct) && exposurePct >= settings.maxExposurePct)
      return { action: 'HOLD', reason: 'max exposure reached (' + exposurePct.toFixed(1) + '% of account in positions)' };
    if (cash < settings.amount) return { action: 'HOLD', reason: 'not enough virtual cash' };
    return { action: 'BUY', reason: units > 0 ? 'DCA add (pullback in uptrend)' : 'pullback buy in uptrend', amount: settings.amount };
  }
  return { action: 'HOLD', reason: 'signal ' + signal };
}
const marginOf116 = (pf, s) => (pf.margins[s] > 0 ? pf.margins[s] : (pf.entries[s] || 0) * (pf.positions[s] || 0));
export function portfolioValue116(pf, prices) {
  return pf.cash + SYMBOLS.reduce((sum, s) => {
    const units = pf.positions[s] || 0;
    if (!(units > 0)) return sum;
    const price = prices && prices[s] > 0 ? prices[s] : (pf.entries[s] || 0);
    return sum + Math.max(0, marginOf116(pf, s) + (price - (pf.entries[s] || 0)) * units);
  }, 0);
}
// Mirror of the browser executeTrade() for robot paper trades.
export function executePaperTrade116(pf, { side, symbol, amount, price, leverage, now, prices }) {
  if (!SYMBOLS.includes(symbol) || !(price > 0) || !Number.isFinite(amount) || amount <= 0) return null;
  const lev = Math.min(5, Math.max(1, Math.round(+leverage) || 1));
  let pnl = null, notional = amount, margin = amount;
  const posLev = pf.leverageBy[symbol] || lev;
  if (side === 'BUY') {
    if (amount > pf.cash) return null;
    notional = amount * lev;
    const qty = notional / price, prevQty = pf.positions[symbol] || 0;
    const prevMargin = marginOf116(pf, symbol);
    pf.entries[symbol] = prevQty > 0 ? (pf.entries[symbol] * prevQty + price * qty) / (prevQty + qty) : price;
    pf.cash -= amount;
    pf.positions[symbol] = prevQty + qty;
    pf.margins[symbol] = prevMargin + amount;
    pf.leverageBy[symbol] = lev;
  } else if (side === 'SELL') {
    const unitsBefore = pf.positions[symbol] || 0;
    const qty = Math.min(amount / price, unitsBefore);
    if (!(qty > 0)) return null;
    const fraction = qty / unitsBefore;
    margin = marginOf116(pf, symbol) * fraction;
    notional = qty * price; amount = notional;
    if (pf.entries[symbol] > 0) pnl = (price - pf.entries[symbol]) * qty;
    if (pnl !== null && pnl < -margin) pnl = -margin; // loss capped at margin
    pf.positions[symbol] = unitsBefore - qty;
    pf.cash += Math.max(0, margin + (pnl || 0));
    pf.margins[symbol] = Math.max(0, marginOf116(pf, symbol) - margin);
    if (pf.positions[symbol] <= 1e-12) { pf.positions[symbol] = 0; pf.entries[symbol] = 0; pf.margins[symbol] = 0; pf.leverageBy[symbol] = 0; }
  } else return null;
  pf.cash = Math.round(pf.cash * 100) / 100;
  let id = 'srv' + now.toString(36) + symbol.slice(0, 3) + side[0] + pf.trades.length;
  while (pf.trades.some((t) => t.id === id)) id += 'x';
  const trade = { id, ts: now, time: new Date(now).toISOString(), s: symbol, side,
    amount: Math.round(amount * 100) / 100, price, pnl: pnl === null ? null : Math.round(pnl * 100) / 100,
    source: 'robot', note: 'server cron', tags: [], leverage: side === 'BUY' ? lev : posLev,
    notional: Math.round(notional * 100) / 100, margin: Math.round(margin * 100) / 100 };
  pf.trades.unshift(trade);
  pf.trades = pf.trades.slice(0, 100);
  pf.equity = [...(pf.equity || []), { t: now, v: Math.round(portfolioValue116(pf, prices || { [symbol]: price }) * 100) / 100 }].slice(-200);
  return trade;
}
async function fetchCandles116(symbol, interval = '1h', limit = 250) {
  const url = 'https://data-api.binance.vision/api/v3/klines?symbol=' + symbol + '&interval=' + interval + '&limit=' + limit;
  const res = await fetch(url);
  if (!res.ok) throw new Error('candles unavailable');
  const rows = await res.json();
  if (!Array.isArray(rows)) throw new Error('candles unavailable');
  return rows.filter((x) => Array.isArray(x) && +x[4] > 0)
    .map((x) => ({ t: +x[0], o: +x[1], h: +x[2], l: +x[3], c: +x[4], v: +x[5] }));
}
export async function fetchRobotMarket116(symbols) {
  const prices = await fetchLivePrices115();
  const candlesBy = {};
  for (const sym of [...new Set(symbols || [])]) {
    if (!SYMBOLS.includes(sym)) continue;
    try { candlesBy[sym] = await fetchCandles116(sym); } catch { candlesBy[sym] = []; }
  }
  return { prices, candlesBy };
}
const money116 = (n) => '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
// One digest email per tick (not one per trade), to the account email only,
// sharing the trade-alert rate limit. Returns true when sent.
export async function sendRobotDigestEmail116(env, email, trades, balance, note) {
  if (!env.RESEND_API_KEY || (!trades.length && !note)) return false;
  const rlKey = `alert-rl:${email}`;
  const count = Number((await env.OTP_KV.get(rlKey)) || 0);
  if (count >= MAX_TRADE_ALERTS_PER_HOUR) return false;
  await env.OTP_KV.put(rlKey, String(count + 1), { expirationTtl: 3600 });
  const lines = trades.map((t) =>
    `Robot ${t.side} ${t.s} (PAPER): ${money116(t.amount)} @ ${money116(t.price)}` +
    (t.pnl !== null && t.pnl !== undefined ? ` · realized P/L ${t.pnl >= 0 ? '+' : '-'}${money116(Math.abs(t.pnl))}` : '') +
    (t.reason ? ` · ${t.reason}` : ''));
  if (note) lines.push(note);
  if (Number.isFinite(balance)) lines.push(`Paper balance: ${money116(balance)}`);
  lines.push('Executed server-side by QUANT EXTREME AI V134 · PAPER MODE · simulated trades, no real money, not financial advice.');
  const subject = trades.length
    ? `🤖 Robot ${trades.map((t) => t.side + ' ' + t.s).join(', ')} — QUANT EXTREME AI V134 (paper)`
    : '🤖 Robot stopped — QUANT EXTREME AI V134 (paper)';
  return sendResendEmail(env, email, subject, lines.join('\n'),
    '<p>' + lines.map((l) => escapeHtml(l)).join('<br>') + '</p>');
}
// One server tick for one account. market = {prices, candlesBy} (shared
// across accounts in a cron run). opts.force bypasses the browser-active skip
// (manual button); the KV lock still serializes concurrent ticks.
export async function tickUserRobot116(env, email, market, now = Date.now(), opts = {}) {
  const rec = await loadPortfolioRecord(env, email);
  const pf = rec.portfolio;
  if (!pf.robot || pf.robot.on !== true) return { trades: [], skipped: 'robot-off' };
  if (!opts.force && rec.updatedAt > 0 && now - rec.updatedAt < ROBOT_BROWSER_ACTIVE_MS116) {
    return { trades: [], skipped: 'browser-active' };
  }
  const lockKey = `robot-lock:${email}`;
  if (await env.OTP_KV.get(lockKey)) return { trades: [], skipped: 'locked' };
  await env.OTP_KV.put(lockKey, String(now), { expirationTtl: 60 });
  try {
    const prices = (market && market.prices) || {};
    const candlesBy = (market && market.candlesBy) || {};
    const trades = [];
    let stoppedNote = '';
    const log = (text) => { pf.robotLog = [now + '|' + text, ...(pf.robotLog || [])].slice(0, 50); };
    const acctValue = portfolioValue116(pf, prices);
    pf.peakValue = Math.max(pf.peakValue || acctValue, acctValue);
    if (pf.robot.emergencyStop) {
      pf.robot.on = false; stoppedNote = 'Robot stopped: emergency stop active.';
      log('ROBOT STOPPED (server): emergency stop active — PAPER');
    } else if (pf.robot.maxDrawdownPct > 0 && drawdownPct116(acctValue, pf.peakValue) >= pf.robot.maxDrawdownPct) {
      pf.robot.on = false;
      stoppedNote = `Robot auto-stopped: max drawdown ${drawdownPct116(acctValue, pf.peakValue).toFixed(2)}% (limit ${pf.robot.maxDrawdownPct}%).`;
      log('ROBOT AUTO-STOPPED (server): ' + stoppedNote + ' — PAPER');
    } else if (pf.risk && pf.risk.maxDailyLossEnabled !== false && pf.risk.maxDailyLoss > 0
        && dailyPnl116(pf.trades, now) <= -pf.risk.maxDailyLoss) {
      pf.robot.on = false;
      stoppedNote = `Robot auto-stopped: max daily loss reached (today P/L ${money116(dailyPnl116(pf.trades, now))}, limit ${money116(pf.risk.maxDailyLoss)}).`;
      log('ROBOT AUTO-STOPPED (server): ' + stoppedNote + ' — PAPER');
    }
    if (pf.robot.on) {
      // Liquidations first, every open leveraged position.
      for (const s of SYMBOLS) {
        const lev = pf.leverageBy[s] || 1, price = prices[s], entry = pf.entries[s];
        if (!(pf.positions[s] > 0) || lev <= 1 || !(price > 0) || !(entry > 0)) continue;
        const liq = liquidationPrice116(entry, lev);
        if (price <= liq) {
          const t = executePaperTrade116(pf, { side: 'SELL', symbol: s, amount: pf.positions[s] * price, price, leverage: lev, now, prices });
          if (t) { t.reason = 'liquidation'; trades.push(t); pf.robotRuntime.lastRobotAt[s] = now; log(`LIQUIDATED (server) ${s} x${lev} @ ${money116(price)} (liquidation ${money116(liq)}) — PAPER, loss capped at margin`); }
        }
      }
      const entrySymbols = robotSymbols116(pf.robot);
      // Exits also run for open positions outside the entry asset selection.
      const symbols = [...new Set([...entrySymbols, ...SYMBOLS.filter((s) => pf.positions[s] > 0)])];
      for (const s of symbols) {
        const price = prices[s];
        if (!(price > 0)) continue;
        const candles = candlesBy[s] || [];
        const closes = candles.map((x) => x.c);
        const scored = signalScore131(closes, candles, pf.robot.signalThreshold);
        const signal = scored.signal;
        const regime = marketRegime116(candles);
        if (pf.positions[s] > 0) pf.trailingPeaks[s] = Math.max(pf.trailingPeaks[s] || 0, price);
        else pf.trailingPeaks[s] = 0;
        const coolingDown = pf.robotRuntime.lastRobotAt[s]
          && now - pf.robotRuntime.lastRobotAt[s] < (pf.robot.cooldownMin || 15) * 60000;
        const candleT = candles.length ? candles[candles.length - 1].t : 0;
        const sigKey = s + '|' + signal + '|' + candleT;
        const acctNow = portfolioValue116(pf, prices);
        const exposurePct = acctNow > 0 ? SYMBOLS.reduce((sum, x) => sum + (pf.positions[x] > 0 ? marginOf116(pf, x) : 0), 0) / acctNow * 100 : 0;
        const settings = { ...pf.robot, amount: positionAmount116(pf.robot, acctNow, regime.atrPct) };
        const d = robotDecision116({ signal, price, entry: pf.entries[s], units: pf.positions[s], cash: pf.cash,
          settings, openPositions: SYMBOLS.filter((x) => pf.positions[x] > 0).length,
          confirmation: { ...entryConfirmation116(closes, candles, pf.robot.signalThreshold), ...scored },
          peakPrice: pf.trailingPeaks[s],
          riskGate: pf.positions[s] > 0 ? '' : riskGate116({ settings: pf.robot, trades: pf.trades,
            currentValue: acctNow, peakValue: pf.peakValue, regime, now }),
          duplicate: pf.positions[s] === 0 && pf.robotRuntime.lastSignalKeys[s] === sigKey,
          atrPct: regime.atrPct, exposurePct });
        if (d.action === 'HOLD') continue;
        if (d.action === 'BUY' && (coolingDown || !entrySymbols.includes(s))) continue; // cooldown/asset gate entries only
        if (d.action === 'BUY') pf.robotRuntime.lastSignalKeys[s] = sigKey;
        const t = executePaperTrade116(pf, { side: d.action, symbol: s, amount: d.amount, price,
          leverage: pf.robot.leverage || 1, now, prices });
        if (t) {
          t.reason = d.reason;
          trades.push(t);
          pf.robotRuntime.lastRobotAt[s] = now;
          log(`ROBOT ${d.action} ${s} margin ${money116(d.amount)} x${pf.robot.leverage || 1} @ ${money116(price)} (${d.reason}, signal ${signal}, score ${scored.score}) — PAPER (server cron)`);
        }
      }
    }
    pf.robotRuntime.lastTickAt = now;
    if (!pf.robotRuntime.startedAt) pf.robotRuntime.startedAt = now;
    const saved = await savePortfolioRecord(env, email, sanitizePortfolio(pf) || pf, rec.revision);
    let emailed = false;
    if (emailPrefs123(pf).robotTrades && (trades.length || stoppedNote)) {
      emailed = await sendRobotDigestEmail116(env, email, trades, portfolioValue116(pf, prices), stoppedNote).catch(() => false);
    }
    return { trades, stopped: stoppedNote || null, emailed, revision: saved.revision };
  } finally {
    try { await env.OTP_KV.delete(lockKey); } catch { /* lock expires by TTL */ }
  }
}
// Cron entry: tick every account whose robot is ON (index, with a portfolio
// scan fallback for accounts saved before the index existed).
export async function runScheduledRobot116(env, now = Date.now()) {
  let users = null, legacyScan = false;
  try {
    const raw = await env.OTP_KV.get('robot-users');
    users = raw ? JSON.parse(raw) : null;
  } catch { users = null; }
  if (!Array.isArray(users)) {
    legacyScan = true;
    try {
      const listed = await env.OTP_KV.list({ prefix: 'portfolio:', limit: 1000 });
      users = (listed.keys || []).map((k) => k.name.slice('portfolio:'.length));
    } catch { users = []; }
  }
  if (!users.length) return { users: 0, ticked: 0, trades: 0 };
  // Load candidates first so market data is fetched only for needed symbols.
  const candidates = [];
  for (const email of users.slice(0, 200)) {
    try {
      const rec = await loadPortfolioRecord(env, email);
      if (rec.portfolio.robot && rec.portfolio.robot.on === true) candidates.push(email);
    } catch { /* skip unreadable account */ }
  }
  if (legacyScan) { try { await env.OTP_KV.put('robot-users', JSON.stringify(candidates.slice(0, 1000))); } catch { /* rebuilt next save */ } }
  if (!candidates.length) return { users: users.length, ticked: 0, trades: 0 };
  const needed = new Set();
  for (const email of candidates) {
    const rec = await loadPortfolioRecord(env, email);
    for (const s of robotSymbols116(rec.portfolio.robot)) needed.add(s);
    for (const s of SYMBOLS) if (rec.portfolio.positions[s] > 0) needed.add(s);
  }
  const market = await fetchRobotMarket116([...needed]);
  let ticked = 0, tradeCount = 0;
  for (const email of candidates) {
    try {
      const r = await tickUserRobot116(env, email, market, now);
      if (!r.skipped) ticked++;
      tradeCount += r.trades.length;
    } catch { /* keep ticking others */ }
  }
  return { users: users.length, ticked, trades: tradeCount };
}
// Manual server tick (authenticated, rate-limited): lets the user verify the
// server robot immediately instead of waiting for the next cron run.
async function handleRobotTick(request, env) {
  const email = await requireAuth(request, env);
  if (!email) return json(request, env, 401, { error: 'Session expired. Login again.' });
  const rec = await loadPortfolioRecord(env, email);
  if (!rec.portfolio.robot || rec.portfolio.robot.on !== true) {
    return json(request, env, 200, { ok: true, trades: 0, message: 'Robot is OFF — start it first, then the server ticks it every 5 minutes.', revision: rec.revision });
  }
  const rlKey = `robot-tick-rl:${email}`;
  const count = Number((await env.OTP_KV.get(rlKey)) || 0);
  if (count >= MAX_ROBOT_TICKS_PER_HOUR116) return json(request, env, 429, { error: 'Too many manual server ticks. Try again later.' });
  await env.OTP_KV.put(rlKey, String(count + 1), { expirationTtl: 3600 });
  const needed = new Set(robotSymbols116(rec.portfolio.robot));
  for (const s of SYMBOLS) if (rec.portfolio.positions[s] > 0) needed.add(s);
  let market;
  try { market = await fetchRobotMarket116([...needed]); }
  catch { return json(request, env, 502, { error: 'Live market data unavailable. Robot state unchanged.' }); }
  const result = await tickUserRobot116(env, email, market, Date.now(), { force: true });
  if (result.skipped === 'locked') return json(request, env, 409, { error: 'A robot tick is already running. Try again in a minute.' });
  const after = await loadPortfolioRecord(env, email);
  return json(request, env, 200, { ok: true, trades: result.trades.length, stopped: result.stopped,
    emailed: result.emailed, portfolio: after.portfolio, revision: after.revision,
    message: result.trades.length ? `Server tick executed ${result.trades.length} paper trade(s).`
      : 'Server tick done — no paper trade this time (signal/risk gates).' });
}

// ---- V118: real server-side backtest ----
// Runs the same robot decision logic as the browser/server robot on real
// Binance-vision historical candles fetched by the Worker (KV-cached 5 min),
// with fees, slippage, cooldown, trailing stop, intrabar liquidation check
// and a max-drawdown entry halt. No look-ahead: the signal at bar i uses
// candles up to i only. Paper only; never touches any account portfolio.
const BACKTEST_INTERVALS118 = ['15m', '1h', '4h', '1d'];
const BACKTEST_BARS_PER_YEAR118 = { '15m': 35040, '1h': 8760, '4h': 2190, '1d': 365 };
const clamp118 = (v, lo, hi, dflt) => (Number.isFinite(+v) ? Math.min(hi, Math.max(lo, +v)) : dflt);
export function sanitizeBacktestParams118(body) {
  const b = body && typeof body === 'object' ? body : {};
  const symbol = SYMBOLS.includes(b.symbol) ? b.symbol : null;
  if (!symbol) return null;
  const interval = BACKTEST_INTERVALS118.includes(b.interval) ? b.interval : '1h';
  // Robot settings go through the same sanitizer/clamps as account saves.
  const pf = sanitizePortfolio({ cash: STARTING_BALANCE_USD, robot: (b.settings && typeof b.settings === 'object') ? b.settings : {} });
  return {
    symbol, interval,
    limit: Math.round(clamp118(b.limit, 100, 1000, 500)),
    startingBalance: Math.round(clamp118(b.startingBalance, 100, 1000000, STARTING_BALANCE_USD) * 100) / 100,
    feePct: clamp118(b.feePct, 0, 5, 0.1),
    slippagePct: clamp118(b.slippagePct, 0, 5, 0.05),
    cooldownBars: Math.round(clamp118(b.cooldownBars, 0, 100, 1)),
    settings: pf ? pf.robot : { ...DEFAULT_PORTFOLIO.robot },
  };
}
export function backtestMetrics118(trades, equityValues, start, finalValue, interval) {
  const sells = trades.filter((t) => t.side === 'SELL' && Number.isFinite(t.pnl));
  const wins = sells.filter((t) => t.pnl > 0), losses = sells.filter((t) => t.pnl < 0);
  const grossWin = wins.reduce((a, t) => a + t.pnl, 0), grossLoss = Math.abs(losses.reduce((a, t) => a + t.pnl, 0));
  let peak = start, maxDD = 0;
  for (const v of equityValues) { peak = Math.max(peak, v); if (peak > 0) maxDD = Math.max(maxDD, (peak - v) / peak * 100); }
  const rets = [];
  for (let i = 1; i < equityValues.length; i++) if (equityValues[i - 1] > 0) rets.push(equityValues[i] / equityValues[i - 1] - 1);
  const mean = rets.length ? rets.reduce((a, b) => a + b, 0) / rets.length : 0;
  const sd = rets.length > 1 ? Math.sqrt(rets.reduce((a, b) => a + (b - mean) ** 2, 0) / (rets.length - 1)) : 0;
  const r2 = (n) => (n === null || !Number.isFinite(n) ? null : Math.round(n * 100) / 100);
  return {
    closedTrades: sells.length,
    winRate: sells.length ? r2(wins.length / sells.length * 100) : null,
    realizedPnl: r2(sells.reduce((a, t) => a + t.pnl, 0)),
    profitFactor: grossLoss > 0 ? r2(grossWin / grossLoss) : null,
    maxDrawdownPct: r2(maxDD),
    expectancy: sells.length ? r2(sells.reduce((a, t) => a + t.pnl, 0) / sells.length) : null,
    sharpe: sd > 0 ? r2(mean / sd * Math.sqrt(BACKTEST_BARS_PER_YEAR118[interval] || 8760)) : null,
    totalPnl: r2(finalValue - start),
    totalPnlPct: start ? r2((finalValue - start) / start * 100) : null,
  };
}
export function runServerBacktest118(candles, params, opts = {}) {
  const c = (candles || []).filter((x) => x && Number.isFinite(x.c) && x.c > 0);
  const start = params.startingBalance;
  const feePct = opts.legacy ? 0 : params.feePct;
  const slipPct = opts.legacy ? 0 : params.slippagePct;
  const cooldownBars = opts.legacy ? 0 : params.cooldownBars;
  const settings0 = { ...params.settings, emergencyStop: false,
    requireConfirmation: opts.legacy ? false : params.settings.requireConfirmation,
    requirePullback: opts.legacy ? false : params.settings.requirePullback };
  const lev = opts.legacy ? 1 : Math.min(5, Math.max(1, Math.round(+settings0.leverage) || 1));
  let cash = start, units = 0, entry = 0, margin = 0, peakPrice = 0, fees = 0;
  let lastBuyIndex = -1e9, barsInPosition = 0, halted = false, peakEquity = start;
  const trades = [], equity = [];
  const closes = c.map((x) => x.c);
  const equityNow = (price) => cash + (units > 0 ? Math.max(0, margin + Math.max(-margin, (price - entry) * units)) : 0);
  const closePosition = (i, exec, reason) => {
    let pnl = Math.max(-margin, (exec - entry) * units);
    const fee = (margin + Math.max(0, pnl)) * feePct / 100;
    fees += fee; pnl -= fee;
    cash += Math.max(0, margin + pnl);
    trades.push({ index: i, ts: c[i].t || 0, side: 'SELL', amount: Math.round(units * exec * 100) / 100,
      price: exec, pnl: Math.round(pnl * 100) / 100, reason, fee: Math.round(fee * 10000) / 10000 });
    units = 0; entry = 0; margin = 0; peakPrice = 0;
  };
  for (let i = 50; i < c.length; i++) {
    const price = closes[i];
    // Intrabar liquidation: a leveraged long dies if the candle low crosses
    // the liquidation price, even if the close recovers.
    if (units > 0 && lev > 1) {
      const liq = liquidationPrice116(entry, lev);
      if (liq > 0 && Number.isFinite(c[i].l) && c[i].l <= liq) closePosition(i, liq, 'liquidation');
    }
    if (units > 0 || i < c.length) {
      const slice = closes.slice(0, i + 1);
      const atrPct = atrPctFromCloses131(slice);
      const scored = signalScore131(slice, c.slice(0, i + 1), settings0.signalThreshold);
      const settings = { ...settings0, amount: positionAmount116(settings0, equityNow(price), atrPct) };
      const d = robotDecision116({ signal: scored.signal, price, entry, units, cash, settings,
        openPositions: units > 0 ? 1 : 0,
        confirmation: { ...entryConfirmation116(slice, c.slice(0, i + 1), settings0.signalThreshold), ...scored },
        peakPrice, riskGate: halted ? 'max drawdown halt' : '', atrPct,
        duplicate: units === 0 && i - lastBuyIndex <= cooldownBars });
      if (d.action === 'BUY' && units === 0 && !halted) {
        const exec = price * (1 + slipPct / 100);
        // Margin shrinks so margin + entry fee never exceeds available cash.
        const m = Math.min(d.amount, cash / (1 + feePct / 100));
        if (m >= 10) {
          const fee = m * feePct / 100;
          fees += fee; margin = m; units = margin * lev / exec; entry = exec; peakPrice = price;
          cash -= margin + fee; lastBuyIndex = i;
          trades.push({ index: i, ts: c[i].t || 0, side: 'BUY', amount: Math.round(margin * 100) / 100,
            price: exec, pnl: null, reason: d.reason, fee: Math.round(fee * 10000) / 10000 });
        }
      } else if (d.action === 'SELL' && units > 0) {
        closePosition(i, price * (1 - slipPct / 100), d.reason);
      }
    }
    if (units > 0) { peakPrice = Math.max(peakPrice, price); barsInPosition++; }
    const eq = equityNow(price);
    equity.push({ t: c[i].t || 0, v: Math.round(eq * 100) / 100 });
    peakEquity = Math.max(peakEquity, eq);
    if (!opts.legacy && settings0.maxDrawdownPct > 0
        && drawdownPct116(eq, peakEquity) >= settings0.maxDrawdownPct) halted = true;
  }
  const last = closes[closes.length - 1] || 0;
  const finalValue = Math.round(equityNow(last) * 100) / 100;
  const evalBars = Math.max(0, c.length - 50);
  const bhStart = closes[50] || closes[0] || 0;
  const step = Math.max(1, Math.ceil(equity.length / 200));
  return {
    trades: trades.slice(-200), totalTrades: trades.length,
    equity: equity.filter((_, i) => i % step === 0 || i === equity.length - 1),
    finalValue, openUnits: units, feesPaid: Math.round(fees * 100) / 100, leverage: lev,
    exposurePct: evalBars ? Math.round(barsInPosition / evalBars * 10000) / 100 : 0,
    haltedByDrawdown: halted,
    buyHold: bhStart > 0 && last > 0 ? { finalValue: Math.round(start * last / bhStart * 100) / 100,
      totalPnlPct: Math.round((last / bhStart - 1) * 10000) / 100 } : null,
    ...backtestMetrics118(trades, equity.map((x) => x.v), start, finalValue, params.interval),
  };
}
export function backtestValidation131(candles, params) {
  const c = (candles || []).filter((x) => x && Number.isFinite(x.c) && x.c > 0);
  if (c.length < 200) return { verdict: 'insufficient data', note: 'Need at least 200 candles for an out-of-sample check.', train: null, test: null };
  const split = Math.floor(c.length * 0.6);
  const train = runServerBacktest118(c.slice(0, split), params);
  const test = runServerBacktest118(c.slice(Math.max(0, split - 50)), params);
  let verdict, note;
  if (test.closedTrades < 5) { verdict = 'insufficient trades'; note = 'Only ' + test.closedTrades + ' closed trades out-of-sample — too few to trust. No conclusion.'; }
  else if (test.profitFactor > 1.2 && test.totalPnl > 0 && test.maxDrawdownPct < 15) { verdict = 'validated out-of-sample'; note = 'Profitable on unseen data with controlled drawdown. Still not a guarantee of future profit.'; }
  else if (test.profitFactor > 1 && test.totalPnl > 0) { verdict = 'weak'; note = 'Barely profitable out-of-sample — edge is thin after fees/slippage.'; }
  else { verdict = 'failed validation'; note = 'Lost money or profit factor <= 1 on unseen data — do not trust this configuration.'; }
  const pick = (r) => ({ closedTrades: r.closedTrades, winRate: r.winRate, profitFactor: r.profitFactor, maxDrawdownPct: r.maxDrawdownPct, totalPnl: r.totalPnl, expectancy: r.expectancy });
  return { verdict, note, splitAt: split, train: pick(train), test: pick(test) };
}
async function handleBacktest(request, env) {
  if (await ipRateLimited118(request, env, 'backtest', 60)) {
    return json(request, env, 429, { error: 'Too many backtests from this network. Try again later.' });
  }
  const parsed = await readJson118(request, 16384);
  if (parsed.error) return json(request, env, parsed.error, { error: parsed.error === 413 ? 'Request too large.' : 'Invalid JSON' });
  const params = sanitizeBacktestParams118(parsed.body);
  if (!params) return json(request, env, 400, { error: 'Unsupported symbol.' });
  // Candles cached 5 min per symbol/interval/limit: repeat runs and the
  // legacy comparison share one upstream fetch.
  const cacheKey = `bt-candles:${params.symbol}:${params.interval}:${params.limit}`;
  let candles = null, cached = false;
  try {
    const raw = await env.OTP_KV.get(cacheKey);
    if (raw) { candles = JSON.parse(raw); cached = Array.isArray(candles) && candles.length > 0; }
  } catch { candles = null; }
  if (!cached) {
    try { candles = await fetchCandles116(params.symbol, params.interval, params.limit); }
    catch { return json(request, env, 502, { error: 'Historical market data unavailable. Try again later.' }); }
    try { await env.OTP_KV.put(cacheKey, JSON.stringify(candles), { expirationTtl: 300 }); } catch { /* best-effort */ }
  }
  if (!Array.isArray(candles) || candles.length < 60) {
    return json(request, env, 502, { error: 'Not enough historical candles for this symbol/timeframe.' });
  }
  const result = runServerBacktest118(candles, params);
  const legacy = runServerBacktest118(candles, params, { legacy: true });
  const validation = backtestValidation131(candles, params);
  return json(request, env, 200, { ok: true, server: true, cachedCandles: cached,
    symbol: params.symbol, interval: params.interval, candles: candles.length,
    from: candles[0].t || null, to: candles[candles.length - 1].t || null,
    params: { startingBalance: params.startingBalance, feePct: params.feePct,
      slippagePct: params.slippagePct, cooldownBars: params.cooldownBars },
    result, legacy, validation,
    note: 'Server backtest on real Binance historical candles. No look-ahead; fees/slippage applied. Past backtest is not future profit. Paper only.' });
}

// ---- Public leaderboard (V118): opt-in only, username + P/L % only (never
// email). Real paper stats valued at live prices. Opt-in index maintained on
// profile save (legacy profile-scan fallback rebuilds it); 60s KV snapshot
// cache, invalidated on every profile/portfolio write.
const LEADERBOARD_CACHE_TTL118 = 60;
export function leaderboardRow118(username, pf, prices) {
  let value = pf.cash;
  let priced = true;
  for (const sym of SYMBOLS) {
    const units = pf.positions[sym] || 0;
    if (units > 0) {
      if (prices[sym] > 0) {
        const entry = pf.entries[sym] || 0;
        const margin = pf.margins && pf.margins[sym] > 0 ? pf.margins[sym] : entry * units;
        value += Math.max(0, margin + (prices[sym] - entry) * units); // paper leverage: equity, not notional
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
  const riskScore = (pf.robot.leverage >= 5 ? 3 : pf.robot.leverage >= 4 ? 2 : pf.robot.leverage > 1 ? 1 : 0)
    + (maxDD >= 15 ? 3 : maxDD >= 8 ? 2 : maxDD >= 4 ? 1 : 0) + (pf.robot.dcaEnabled ? 1 : 0);
  return { username, pnlPct, priced, stats, riskRating: riskScore >= 5 ? 'High' : riskScore >= 3 ? 'Medium' : 'Low',
    robot: { amount: pf.robot.amount, stopLoss: pf.robot.stopLoss, takeProfit: pf.robot.takeProfit, maxPositions: pf.robot.maxPositions, assets: pf.robot.assets } };
}
async function handleLeaderboard(request, env) {
  try {
    const cached = await env.OTP_KV.get('leaderboard:v118');
    if (cached) {
      const data = JSON.parse(cached);
      if (data && Array.isArray(data.leaderboard) && Date.now() - (data.fetchedAtMs || 0) < LEADERBOARD_CACHE_TTL118 * 1000) {
        return json(request, env, 200, { ok: true, cached: true, leaderboard: data.leaderboard,
          totalOptedIn: data.totalOptedIn || data.leaderboard.length, fetchedAt: data.fetchedAt || null, priced: data.priced !== false });
      }
    }
  } catch { /* rebuild below */ }
  // Opt-in users from the index; legacy fallback scans profiles once and
  // rebuilds the index (accounts saved before V118 have no index entry).
  let emails = null;
  try {
    const raw = await env.OTP_KV.get('leaderboard-users');
    emails = raw ? JSON.parse(raw) : null;
  } catch { emails = null; }
  let prices = {};
  try { prices = await fetchLivePrices115(); } catch { prices = {}; }
  const rows = [];
  const seenNames = new Set();
  const addRow = async (email) => {
    const profile = await getProfile(env, email);
    if (!profile.leaderboardOptIn || !profile.username) return false;
    const nameKey = profile.username.toLowerCase();
    if (seenNames.has(nameKey)) return true; // legacy duplicate username: first wins
    seenNames.add(nameKey);
    rows.push(leaderboardRow118(profile.username, await getPortfolio(env, email), prices));
    return true;
  };
  if (Array.isArray(emails)) {
    for (const email of emails.slice(0, 1000)) { try { await addRow(email); } catch { /* skip unreadable */ } }
  } else {
    emails = [];
    try {
      if (env.OTP_KV && typeof env.OTP_KV.list === 'function') {
        const listed = await env.OTP_KV.list({ prefix: 'profile:', limit: 1000 });
        for (const k of listed.keys || []) {
          const email = k.name.slice('profile:'.length);
          try { if (await addRow(email)) emails.push(email); } catch { /* skip */ }
        }
      }
    } catch { /* empty leaderboard */ }
    try { await env.OTP_KV.put('leaderboard-users', JSON.stringify(emails.slice(0, 1000))); } catch { /* rebuilt next time */ }
  }
  rows.sort((a, b) => b.pnlPct - a.pnlPct || b.stats.closedTrades - a.stats.closedTrades || a.username.localeCompare(b.username));
  const top = rows.slice(0, 20).map((row, i) => ({ rank: i + 1, ...row }));
  const payload = { leaderboard: top, totalOptedIn: rows.length, priced: Object.keys(prices).length > 0,
    fetchedAt: new Date().toISOString(), fetchedAtMs: Date.now() };
  try { await env.OTP_KV.put('leaderboard:v118', JSON.stringify(payload), { expirationTtl: LEADERBOARD_CACHE_TTL118 * 2 }); } catch { /* best-effort */ }
  return json(request, env, 200, { ok: true, cached: false, leaderboard: top,
    totalOptedIn: payload.totalOptedIn, fetchedAt: payload.fetchedAt, priced: payload.priced });
}

// ---- V29/V31: crypto news RSS proxy (KV cached 15 min, no API key) ----
const NEWS_SOURCES = [
  { name: 'Cointelegraph', url: 'https://cointelegraph.com/rss' },
  { name: 'CoinDesk', url: 'https://www.coindesk.com/arc/outboundfeeds/rss/' },
  { name: 'Decrypt', url: 'https://decrypt.co/feed' },
  { name: 'Bitcoin Magazine', url: 'https://bitcoinmagazine.com/feed' },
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
    items.push({ title, link, source: sourceName, publishedAt: pick('pubDate').slice(0, 60), description: pick('description').slice(0, 280) });
    if (items.length >= limit) break;
  }
  return items;
}
export function mergeNewsItems(lists, limit = 30) {
  const seen = new Set();
  const out = [];
  for (const list of lists || []) {
    for (const item of list || []) {
      if (!item || !item.title || !item.link) continue;
      const key = String(item.link).split('?')[0].toLowerCase();
      const titleKey = String(item.title).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      if (seen.has(key) || seen.has('t:' + titleKey)) continue;
      seen.add(key); seen.add('t:' + titleKey);
      out.push(item);
    }
  }
  out.sort((a, b) => (Date.parse(b.publishedAt || '') || 0) - (Date.parse(a.publishedAt || '') || 0));
  return out.slice(0, limit);
}
async function handleNews(request, env) {
  try {
    const cached = await env.OTP_KV.get('news:v2');
    if (cached) {
      const data = JSON.parse(cached);
      return json(request, env, 200, { ok: true, cached: true, items: data.items || [], sources: data.sources || [], fetchedAt: data.fetchedAt || null });
    }
  } catch { /* fall through to live fetch */ }
  const results = await Promise.all(NEWS_SOURCES.map(async (src) => {
    try {
      const res = await fetch(src.url, { headers: { 'User-Agent': 'QUANT-EXTREME-AI-V134 news reader' } });
      if (!res.ok) return null;
      const items = parseRss(await res.text(), src.name, 15);
      return items.length ? { name: src.name, items } : null;
    } catch { return null; }
  }));
  const ok = results.filter(Boolean);
  const items = mergeNewsItems(ok.map((r) => r.items), 30);
  if (!items.length) {
    return json(request, env, 200, { ok: false, items: [], sources: [], message: 'News temporarily unavailable. Try again later.' });
  }
  const payload = { items, sources: ok.map((r) => r.name), fetchedAt: new Date().toISOString() };
  try { await env.OTP_KV.put('news:v2', JSON.stringify(payload), { expirationTtl: NEWS_CACHE_TTL }); } catch { /* cache best-effort */ }
  return json(request, env, 200, { ok: true, cached: false, ...payload });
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
    timeUntilUpdate: Number.isFinite(+row.time_until_update) ? +row.time_until_update : null,
  };
}
export function parseFearGreedHistory(data) {
  const rows = data && Array.isArray(data.data) ? data.data : [];
  const history = [];
  for (const row of rows) {
    const value = Math.round(+row.value);
    if (!Number.isFinite(value) || value < 0 || value > 100) continue;
    history.push({
      value,
      classification: cleanText(row.value_classification, 40) || 'Unknown',
      timestamp: Number.isFinite(+row.timestamp) ? +row.timestamp : null,
    });
    if (history.length >= 31) break;
  }
  if (!history.length) return null;
  const at = (i) => (history[i] ? history[i].value : null);
  return { ...history[0], history, yesterday: at(1), lastWeek: at(7), lastMonth: at(30), source: 'alternative.me' };
}
async function handleFearGreed(request, env) {
  try {
    const cached = await env.OTP_KV.get('fear-greed:v2');
    if (cached) return json(request, env, 200, { ok: true, cached: true, ...JSON.parse(cached) });
  } catch { /* live fetch */ }
  try {
    const res = await fetch('https://api.alternative.me/fng/?limit=31');
    if (!res.ok) throw new Error('fng unavailable');
    const parsed = parseFearGreedHistory(await res.json());
    if (!parsed) throw new Error('fng parse failed');
    const payload = { ...parsed, fetchedAt: new Date().toISOString() };
    try { await env.OTP_KV.put('fear-greed:v2', JSON.stringify(payload), { expirationTtl: FG_CACHE_TTL }); } catch { /* best-effort */ }
    return json(request, env, 200, { ok: true, cached: false, ...payload });
  } catch {
    return json(request, env, 200, { ok: false, value: null, classification: 'Unavailable', history: [], message: 'Fear & Greed index temporarily unavailable.' });
  }
}

// ---- V67: CoinMarketCap proxy (key only in Worker secret CMC_API_KEY, never in code) ----
const CMC_SYMBOLS = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'ADA', 'DOGE', 'SHIB', 'TRX', 'LINK', 'AVAX', 'XLM', 'SUI', 'HBAR', 'LTC', 'DOT', 'BCH', 'NEAR', 'UNI', 'PEPE']; // V117 top-20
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
      percentChange1h: cmcNum(usd.percent_change_1h),
      percentChange24h: cmcNum(usd.percent_change_24h),
      percentChange7d: cmcNum(usd.percent_change_7d),
      percentChange30d: cmcNum(usd.percent_change_30d),
      volumeChange24h: cmcNum(usd.volume_change_24h),
      marketCapDominance: cmcNum(usd.market_cap_dominance),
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
    activeExchanges: cmcNum(src.active_exchanges),
    altcoinMarketCap: cmcNum(usd.altcoin_market_cap),
    altcoinVolume24h: cmcNum(usd.altcoin_volume_24h),
    totalMarketCapYesterday: cmcNum(usd.total_market_cap_yesterday),
    totalVolume24hYesterday: cmcNum(usd.total_volume_24h_yesterday),
    defiMarketCap: cmcNum(usd.defi_market_cap),
    stablecoinMarketCap: cmcNum(usd.stablecoin_market_cap),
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
  const cacheKey = 'cmc:quotes:v2:' + symbols.join(',');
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
    const cached = await env.OTP_KV.get('cmc:global:v2');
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
    try { await env.OTP_KV.put('cmc:global:v2', JSON.stringify(payload), { expirationTtl: CMC_GLOBAL_CACHE_TTL }); } catch { /* best-effort */ }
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
    // V118 hardening: method allowlist, JSON content-type and a hard body
    // size cap (portfolio + avatar are the largest legitimate payloads).
    if (!['GET', 'POST', 'PUT'].includes(request.method)) {
      return json(request, env, 405, { error: 'Method not allowed' });
    }
    if (request.method === 'POST' || request.method === 'PUT') {
      const ct = request.headers.get('content-type') || '';
      if (!ct.toLowerCase().includes('application/json')) {
        return json(request, env, 415, { error: 'Content-Type must be application/json' });
      }
      if (Number(request.headers.get('content-length') || 0) > 2_000_000) {
        return json(request, env, 413, { error: 'Request too large.' });
      }
    }
    if (request.method === 'POST' && url.pathname === '/auth/request-otp') return requestOtp(request, env);
    if (request.method === 'POST' && url.pathname === '/auth/verify-otp') return verifyOtp(request, env);
    if (request.method === 'GET' && url.pathname === '/health') return json(request, env, 200, { ok: true, version: 'V134' });
    if (request.method === 'GET' && url.pathname === '/auth/me') return handleMe(request, env);
    if (request.method === 'GET' && url.pathname === '/profile') return handleGetProfile(request, env);
    if (request.method === 'PUT' && url.pathname === '/profile') return handlePutProfile(request, env);
    if (request.method === 'GET' && url.pathname === '/portfolio') return handleGetPortfolio(request, env);
    if (request.method === 'PUT' && url.pathname === '/portfolio') return handlePutPortfolio(request, env);
    if (request.method === 'GET' && url.pathname === '/backups') return handleListBackups(request, env);
    if (request.method === 'POST' && url.pathname === '/backups') return handleCreateBackup(request, env);
    if (request.method === 'POST' && url.pathname === '/backups/restore') return handleRestoreBackup(request, env);
    if (request.method === 'POST' && url.pathname === '/backups/delete') return handleDeleteBackup(request, env);
    if (request.method === 'GET' && url.pathname === '/settings') return handleGetSettings(request, env);
    if (request.method === 'PUT' && url.pathname === '/settings') return handlePutSettings(request, env);
    if (request.method === 'POST' && url.pathname === '/alerts/trade') return handleTradeAlert(request, env);
    if (request.method === 'PUT' && url.pathname === '/robot') return handlePutRobot(request, env);
    if (request.method === 'POST' && url.pathname === '/robot/tick') return handleRobotTick(request, env);
    if (request.method === 'POST' && url.pathname === '/alerts/price') return handlePriceAlert(request, env);
    if (request.method === 'POST' && url.pathname === '/alerts/test-email') return handleTestAlertEmail(request, env);
    if (request.method === 'POST' && url.pathname === '/alerts/digest-preview') return handleDigestPreview(request, env);
    if (request.method === 'POST' && url.pathname === '/alerts/digest-now') return handleDigestNow(request, env);
    if (request.method === 'POST' && url.pathname === '/backtest') return handleBacktest(request, env);
    if (request.method === 'GET' && url.pathname === '/leaderboard') return handleLeaderboard(request, env);
    if (request.method === 'GET' && url.pathname === '/news') return handleNews(request, env);
    if (request.method === 'GET' && url.pathname === '/fear-greed') return handleFearGreed(request, env);
    if (request.method === 'GET' && url.pathname === '/cmc/quotes') return handleCmcQuotes(request, env, url);
    if (request.method === 'GET' && url.pathname === '/cmc/global') return handleCmcGlobal(request, env);
    return json(request, env, 404, { error: 'Not found' });
  },
  // Cron Trigger (wrangler.toml [triggers], every 5 minutes): server robot
  // tick (paper trades + email alerts) then price alerts, sequentially so
  // both never write the same portfolio at once. Works browser-closed.
  async scheduled(event, env, ctx) {
    ctx.waitUntil((async () => {
      try { await runScheduledRobot116(env); } catch { /* price alerts still run */ }
      try { await runScheduledPriceAlerts115(env); } catch { /* next cron retries */ }
      try { await runScheduledDailyDigest127(env); } catch { /* next cron retries */ }
    })());
  },
};
