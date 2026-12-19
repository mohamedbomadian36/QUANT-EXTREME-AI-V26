// Local test: mocked KV + mocked Resend fetch. Run: node worker/test/test-otp.mjs
import worker, { verifySessionToken, parseRss, mergeNewsItems, parseFearGreed, parseFearGreedHistory, parseCmcSymbols, parseCmcQuotes, parseCmcGlobal, priceAlertTriggered115, duePriceAlerts115, checkUserPriceAlerts115, runScheduledPriceAlerts115, signal116, entryConfirmation116, marketRegime116, robotDecision116, liquidationPrice116, tickUserRobot116, runScheduledRobot116, sanitizeBacktestParams118, runServerBacktest118, backtestMetrics118, leaderboardRow118, emailPrefs123, sanitizeUiSettings126, backupHash126, backupMeta126, digestHour127, digestDue127, buildDailyDigest127, sendDailyDigest127, runScheduledDailyDigest127, signalScore131, effectiveStops131, consecutiveLosses131, backtestValidation131 } from '../src/index.js';

const store = new Map();
const env = {
  RESEND_API_KEY: 'test-key-not-real',
  RESEND_FROM_EMAIL: 'onboarding@resend.dev',
  OTP_PEPPER: 'test-pepper-not-real',
  CMC_API_KEY: 'test-cmc-key-not-real',
  OTP_KV: {
    async get(k) { return store.has(k) ? store.get(k) : null; },
    async put(k, v) { store.set(k, v); },
    async delete(k) { store.delete(k); },
    async list({ prefix = '', limit = 1000 } = {}) {
      return { keys: [...store.keys()].filter((k) => k.startsWith(prefix)).slice(0, limit).map((name) => ({ name })) };
    },
  },
};

let sentEmail = null;
let resendFail115 = false;
let newsFetchCount = 0, fgFetchCount = 0, cmcQuotesFetchCount = 0, cmcGlobalFetchCount = 0, cmcFail = false, lastCmcRequest = null;
globalThis.fetch = async (url, opts) => {
  if (String(url).includes('cointelegraph.com/rss')) {
    newsFetchCount++;
    return { ok: true, status: 200, text: async () => `<?xml version="1.0"?><rss><channel>
      <item><title><![CDATA[Bitcoin &amp; Ethereum rally]]></title><link>https://cointelegraph.com/news/btc-rally</link><pubDate>Fri, 18 Dec 2026 20:00:00 GMT</pubDate></item>
      <item><title>SOL update</title><link>https://cointelegraph.com/news/sol</link><pubDate>Fri, 18 Dec 2026 19:00:00 GMT</pubDate><description>Solana &lt;b&gt;network&lt;/b&gt; update.</description></item>
      <item><title>No link item</title></item>
    </channel></rss>` };
  }
  if (String(url).includes('coindesk.com') || String(url).includes('decrypt.co') || String(url).includes('bitcoinmagazine.com')) {
    newsFetchCount++;
    const src = String(url).includes('coindesk') ? 'coindesk' : String(url).includes('decrypt') ? 'decrypt' : 'btcmag';
    return { ok: true, status: 200, text: async () => `<rss><channel>
      <item><title>Bitcoin &amp; Ethereum rally</title><link>https://${src}.example/dup</link><pubDate>Fri, 18 Dec 2026 21:00:00 GMT</pubDate></item>
      <item><title>${src} exclusive headline</title><link>https://${src}.example/1</link><pubDate>Fri, 18 Dec 2026 18:00:00 GMT</pubDate><description>${src} summary</description></item>
    </channel></rss>` };
  }
  if (String(url).includes('api.alternative.me/fng')) {
    fgFetchCount++;
    return { ok: true, status: 200, json: async () => ({ data: Array.from({ length: 31 }, (_, i) => ({ value: String(72 - i), value_classification: i === 0 ? 'Greed' : 'Neutral', timestamp: String(1797624000 - i * 86400), time_until_update: '3600' })) }) };
  }
  if (String(url).includes('pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest')) {
    cmcQuotesFetchCount++;
    lastCmcRequest = { url: String(url), key: opts && opts.headers ? opts.headers['X-CMC_PRO_API_KEY'] : null };
    if (cmcFail) return { ok: false, status: 500, json: async () => ({ status: { error_message: 'mock failure' } }) };
    const cmcRow = (name, rank, price, mcap, vol, supply) => ({ name, cmc_rank: rank, circulating_supply: supply, total_supply: supply, max_supply: null, quote: { USD: { price, volume_24h: vol, market_cap: mcap, percent_change_1h: 0.1, percent_change_24h: 1.25, percent_change_7d: 3.5, percent_change_30d: -2, volume_change_24h: 5, market_cap_dominance: 1.5, last_updated: '2026-12-18T22:00:00.000Z' } } });
    return { ok: true, status: 200, json: async () => ({ data: {
      BTC: cmcRow('Bitcoin', 1, 100000, 1980000000000, 45000000000, 19800000),
      ETH: [cmcRow('Ethereum', 2, 3000, 360000000000, 18000000000, 120000000)],
      SOL: cmcRow('Solana', 5, 200, 100000000000, 4000000000, 500000000),
      BNB: cmcRow('BNB', 4, 600, 86000000000, 2000000000, 143000000),
      XRP: cmcRow('XRP', 3, 2, 115000000000, 5000000000, 57500000000),
      ADA: cmcRow('Cardano', 9, 1, 35000000000, 900000000, 35000000000),
      DOGE: cmcRow('Dogecoin', 7, 0.3, 44000000000, 3000000000, 147000000000),
      SHIB: cmcRow('Shiba Inu', 12, 0.00002, 11800000000, 400000000, 589000000000000),
      TRX: cmcRow('TRON', 8, 0.3, 28000000000, 600000000, 95000000000),
      LINK: cmcRow('Chainlink', 11, 22, 15000000000, 700000000, 680000000),
      PEPE: cmcRow('Pepe', 20, 0.00001, 4200000000, 300000000, 420000000000000),
    } }) };
  }
  if (String(url).includes('pro-api.coinmarketcap.com/v1/global-metrics/quotes/latest')) {
    cmcGlobalFetchCount++;
    lastCmcRequest = { url: String(url), key: opts && opts.headers ? opts.headers['X-CMC_PRO_API_KEY'] : null };
    if (cmcFail) return { ok: false, status: 500, json: async () => ({ status: { error_message: 'mock failure' } }) };
    return { ok: true, status: 200, json: async () => ({ data: {
      btc_dominance: 57.25, eth_dominance: 10.5, active_cryptocurrencies: 9800, active_exchanges: 780,
      quote: { USD: { total_market_cap: 3450000000000, total_volume_24h: 120000000000, altcoin_market_cap: 1470000000000, altcoin_volume_24h: 60000000000, total_market_cap_yesterday: 3400000000000, total_volume_24h_yesterday: 110000000000, defi_market_cap: 90000000000, stablecoin_market_cap: 180000000000, last_updated: '2026-12-18T22:00:00.000Z' } },
    } }) };
  }
  if (String(url).includes('/api/v3/klines')) {
    // V116: BTC = uptrend + pullback (BUY BIAS), everything else flat.
    const sym = new URL(String(url)).searchParams.get('symbol');
    const closes = [];
    if (sym === 'BTCUSDT') { for (let i = 0; i < 236; i++) closes.push(100 + i); let p = closes[closes.length - 1]; for (let i = 0; i < 14; i++) { p += i % 2 ? 1 : -3; closes.push(p); } }
    else for (let i = 0; i < 250; i++) closes.push(100);
    return { ok: true, status: 200, json: async () => closes.map((c, i) => [i * 3600000, String(c), String(c * 1.001), String(c * 0.999), String(c), '1000']) };
  }
  if (String(url).includes('/api/v3/ticker/24hr')) {
    return { ok: true, status: 200, json: async () => [
      { symbol: 'BTCUSDT', lastPrice: '100000', priceChangePercent: '2.5' },
      { symbol: 'ETHUSDT', lastPrice: '3000', priceChangePercent: '-1.25' },
      { symbol: 'SOLUSDT', lastPrice: '200', priceChangePercent: '5' },
      { symbol: 'BNBUSDT', lastPrice: '600', priceChangePercent: '0.5' },
      { symbol: 'XRPUSDT', lastPrice: '2', priceChangePercent: '-3' },
      { symbol: 'ADAUSDT', lastPrice: '1', priceChangePercent: '1' },
      { symbol: 'DOGEUSDT', lastPrice: '0.3', priceChangePercent: '-0.5' },
      { symbol: 'SHIBUSDT', lastPrice: '0.00002', priceChangePercent: '0.25' },
    ] };
  }
  if (String(url).includes('api.binance.com') || String(url).includes('data-api.binance.vision')) {
    return { ok: true, status: 200, json: async () => [
      { symbol: 'BTCUSDT', price: '100000' }, { symbol: 'ETHUSDT', price: '3000' },
      { symbol: 'SOLUSDT', price: '200' }, { symbol: 'BNBUSDT', price: '600' },
      { symbol: 'XRPUSDT', price: '2' }, { symbol: 'ADAUSDT', price: '1' },
      { symbol: 'DOGEUSDT', price: '0.3' }, { symbol: 'SHIBUSDT', price: '0.00002' },
    ] };
  }
  sentEmail = { url, body: JSON.parse(opts.body), auth: opts.headers.Authorization };
  if (resendFail115) return { ok: false, status: 500, text: async () => 'mock resend failure' };
  return { ok: true, status: 200 };
};

const req = (path, body) => new Request(`https://worker.test${path}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Origin: 'https://mohamedbomadian36.github.io' },
  body: JSON.stringify(body),
});
const assert = (cond, msg) => { if (!cond) { console.error('FAIL:', msg); process.exit(1); } console.log('ok -', msg); };

// CORS preflight
let r = await worker.fetch(new Request('https://worker.test/auth/request-otp', {
  method: 'OPTIONS', headers: { Origin: 'https://mohamedbomadian36.github.io' },
}), env);
assert(r.status === 204 && r.headers.get('Access-Control-Allow-Origin') === 'https://mohamedbomadian36.github.io', 'CORS preflight allows GitHub Pages origin');

// Bad email
r = await worker.fetch(req('/auth/request-otp', { email: 'nope' }), env);
assert(r.status === 400, 'invalid email rejected');

// Request OTP
r = await worker.fetch(req('/auth/request-otp', { email: 'User@Example.com' }), env);
assert(r.status === 200, 'request-otp 200');
assert(sentEmail.url === 'https://api.resend.com/emails' && sentEmail.body.to[0] === 'user@example.com', 'Resend called with normalized email');
const code = sentEmail.body.text.match(/\b(\d{6})\b/)[1];
assert(code.length === 6, '6-digit code emailed');
assert(!store.get('otp:user@example.com').includes(code), 'KV stores hash only, not the code');

// Wrong code
const wrong = code === '000000' ? '111111' : '000000';
r = await worker.fetch(req('/auth/verify-otp', { email: 'user@example.com', code: wrong }), env);
assert(r.status === 401, 'wrong code rejected');

// Right code
r = await worker.fetch(req('/auth/verify-otp', { email: 'user@example.com', code }), env);
const data = await r.json();
assert(r.status === 200 && data.ok && data.token && data.email === 'user@example.com', 'verify-otp returns token');
const session = await verifySessionToken(env, data.token);
assert(session && session.sub === 'user@example.com', 'session token HMAC verifies');
assert(!(await verifySessionToken(env, data.token + 'x')), 'tampered token rejected');

// Code is one-time use
r = await worker.fetch(req('/auth/verify-otp', { email: 'user@example.com', code }), env);
assert(r.status === 400, 'code cannot be reused');

// Rate limit: 5/hour/email (1 already used)
for (let i = 0; i < 4; i++) await worker.fetch(req('/auth/request-otp', { email: 'user@example.com' }), env);
r = await worker.fetch(req('/auth/request-otp', { email: 'user@example.com' }), env);
assert(r.status === 429, 'rate limit after 5 requests/hour');


// ---- Authenticated profile + portfolio persistence ----
const authed = (path, method='GET', body) => new Request(`https://worker.test${path}`, {
  method,
  headers: { 'Content-Type': 'application/json', Origin: 'https://mohamedbomadian36.github.io', Authorization: `Bearer ${data.token}` },
  body: body ? JSON.stringify(body) : undefined,
});

// /auth/me restores session + defaults
r = await worker.fetch(authed('/auth/me'), env);
let me = await r.json();
assert(r.status === 200 && me.email === 'user@example.com' && me.profile.name === '' && me.portfolio.cash === 10000, 'GET /auth/me returns email + default profile/portfolio');

// Unauthenticated access rejected
r = await worker.fetch(new Request('https://worker.test/profile', { headers: { Origin: 'https://mohamedbomadian36.github.io' } }), env);
assert(r.status === 401, 'GET /profile without token rejected');
r = await worker.fetch(new Request('https://worker.test/auth/me', { headers: { Authorization: 'Bearer bad.token' } }), env);
assert(r.status === 401, 'GET /auth/me with bad token rejected');

// Save + reload profile
r = await worker.fetch(authed('/profile', 'PUT', { name: '  Mohamed Test ', phone: '+34 600 000 000', country: 'Spain', evil: 'x' }), env);
let prof = await r.json();
assert(r.status === 200 && prof.profile.name === 'Mohamed Test' && prof.profile.country === 'Spain' && !('evil' in prof.profile), 'PUT /profile saves sanitized profile');
assert(store.has('profile:user@example.com'), 'profile stored in KV under profile:<email>');
r = await worker.fetch(authed('/profile'), env);
prof = await r.json();
assert(prof.profile.phone === '+34 600 000 000', 'GET /profile reloads saved phone');

// Save + reload portfolio (balance, positions, trades)
const pf = { cash: 9850.5, positions: { BTCUSDT: 0.0015, ETHUSDT: 0.25 }, trades: [{ time: 'now', s: 'BTCUSDT', side: 'BUY', amount: 100, price: 67000 }] };
r = await worker.fetch(authed('/portfolio', 'PUT', pf), env);
let saved = await r.json();
assert(r.status === 200 && saved.portfolio.cash === 9850.5 && saved.portfolio.trades.length === 1, 'PUT /portfolio saves cash/positions/trades');
assert(store.has('portfolio:user@example.com'), 'portfolio stored in KV under portfolio:<email>');
r = await worker.fetch(authed('/portfolio'), env);
saved = await r.json();
assert(saved.portfolio.positions.ETHUSDT === 0.25 && saved.portfolio.trades[0].side === 'BUY', 'GET /portfolio reloads positions + trades');

// Invalid portfolio rejected, /auth/me reflects saved data (refresh restore)
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: -5 }), env);
assert(r.status === 400, 'negative cash portfolio rejected');
r = await worker.fetch(authed('/auth/me'), env);
me = await r.json();
assert(me.profile.name === 'Mohamed Test' && me.portfolio.cash === 9850.5, 'GET /auth/me restores saved profile + portfolio after refresh');


// Robot settings + log persist in portfolio KV
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, positions: { BTCUSDT: 0.01, ETHUSDT: 0 }, entries: { BTCUSDT: 67000, ETHUSDT: 0 }, trades: [], robot: { on: true, amount: 150, stopLoss: 3, takeProfit: 6, maxPositions: 1, assets: 'BTCUSDT' }, robotLog: ['Robot STARTED (paper mode)'] }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.robot.on === true && saved.portfolio.robot.amount === 150 && saved.portfolio.entries.BTCUSDT === 67000, 'PUT /portfolio saves robot settings + entry price');
r = await worker.fetch(authed('/auth/me'), env);
me = await r.json();
assert(me.portfolio.robot.assets === 'BTCUSDT' && me.portfolio.robotLog[0].includes('STARTED'), 'GET /auth/me restores robot settings + log after refresh');

// Username setting + uniqueness + $10,000 starting balance
assert(me.portfolio.startingBalance === 10000, 'portfolio reports $10,000 starting balance');
r = await worker.fetch(authed('/profile', 'PUT', { username: 'Mohamed_36', name: 'Mohamed Test', phone: '+34 600 000 000', country: 'Spain' }), env);
prof = await r.json();
assert(r.status === 200 && prof.profile.username === 'Mohamed_36', 'PUT /profile saves username');
assert(store.get('username:mohamed_36') === 'user@example.com', 'username index KV username:<lowercase> -> email');
r = await worker.fetch(authed('/profile', 'PUT', { username: 'bad name!' }), env);
assert(r.status === 400, 'invalid username rejected');
r = await worker.fetch(authed('/profile', 'PUT', { username: 'ab' }), env);
assert(r.status === 400, 'too-short username rejected');
// Second user cannot take the same username (case-insensitive)
await worker.fetch(req('/auth/request-otp', { email: 'other@example.com' }), env);
const code2 = sentEmail.body.text.match(/\b(\d{6})\b/)[1];
r = await worker.fetch(req('/auth/verify-otp', { email: 'other@example.com', code: code2 }), env);
const data2 = await r.json();
const authed2 = (path, method='GET', body) => new Request(`https://worker.test${path}`, {
  method, headers: { 'Content-Type': 'application/json', Origin: 'https://mohamedbomadian36.github.io', Authorization: `Bearer ${data2.token}` },
  body: body ? JSON.stringify(body) : undefined,
});
r = await worker.fetch(authed2('/auth/me'), env);
const me2 = await r.json();
assert(me2.portfolio.cash === 10000 && me2.portfolio.startingBalance === 10000 && me2.profile.username === '', 'new account starts with 10000 USD paper balance, no username yet');
r = await worker.fetch(authed2('/profile', 'PUT', { username: 'mohamed_36' }), env);
assert(r.status === 409, 'username taken by another email rejected (409)');
// Renaming frees the old username
r = await worker.fetch(authed('/profile', 'PUT', { username: 'quant_mohamed', name: 'Mohamed Test' }), env);
assert(r.status === 200 && !store.has('username:mohamed_36') && store.get('username:quant_mohamed') === 'user@example.com', 'renaming username frees old index entry');
r = await worker.fetch(authed('/auth/me'), env);
me = await r.json();
assert(me.profile.username === 'quant_mohamed', 'GET /auth/me returns username');

// Avatar profile picture: valid data URL saved, invalid/oversized rejected, removal works
const avatar = 'data:image/jpeg;base64,' + Buffer.from('fake-jpeg-bytes').toString('base64');
r = await worker.fetch(authed('/profile', 'PUT', { username: 'quant_mohamed', name: 'Mohamed Test', avatar }), env);
prof = await r.json();
assert(r.status === 200 && prof.profile.avatar === avatar, 'PUT /profile saves avatar data URL');
assert(JSON.parse(store.get('profile:user@example.com')).avatar === avatar, 'avatar stored in KV profile:<email>');
r = await worker.fetch(authed('/auth/me'), env);
me = await r.json();
assert(me.profile.avatar === avatar, 'GET /auth/me returns avatar after refresh');
r = await worker.fetch(authed('/profile', 'PUT', { username: 'quant_mohamed', avatar: 'https://evil.example/x.jpg' }), env);
assert(r.status === 400, 'non-data-URL avatar rejected');
r = await worker.fetch(authed('/profile', 'PUT', { username: 'quant_mohamed', avatar: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=' }), env);
assert(r.status === 400, 'svg avatar rejected');
r = await worker.fetch(authed('/profile', 'PUT', { username: 'quant_mohamed', avatar: 'data:image/jpeg;base64,' + 'A'.repeat(150000) }), env);
assert(r.status === 400, 'oversized avatar rejected');
r = await worker.fetch(authed('/profile', 'PUT', { username: 'quant_mohamed', name: 'Mohamed Test', avatar: '' }), env);
prof = await r.json();
assert(r.status === 200 && prof.profile.avatar === '', 'avatar removal (empty) saved');


// ---- V27/V28: 8 coins, robot ALL/emailAlerts, equity, trade email alerts ----
r = await worker.fetch(new Request('https://worker.test/health'), env);
let health = await r.json();
assert(r.status === 200 && health.version === 'V134', 'GET /health reports V89');
r = await worker.fetch(authed('/portfolio', 'PUT', {
  cash: 8000,
  positions: { BTCUSDT: 0.01, SOLUSDT: 2, SHIBUSDT: 1000000, FAKEUSDT: 5 },
  entries: { SOLUSDT: 140, SHIBUSDT: 0.00002 },
  trades: [
    { time: 't1', s: 'SOLUSDT', side: 'SELL', amount: 300, price: 150, pnl: 25.5, source: 'robot' },
    { time: 't2', s: 'FAKEUSDT', side: 'BUY', amount: 10, price: 1 },
  ],
  equity: [{ t: 1, v: 10000 }, { t: 2, v: 10250.5 }, { t: 3, v: -4 }],
  robot: { on: true, amount: 200, stopLoss: 2, takeProfit: 4, maxPositions: 8, assets: 'ALL', emailAlerts: true },
  robotLog: [],
}), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.positions.SOLUSDT === 2 && saved.portfolio.positions.SHIBUSDT === 1000000 && !('FAKEUSDT' in saved.portfolio.positions), 'V27 portfolio keeps 8-coin positions, drops unknown symbol');
assert(saved.portfolio.trades.length === 1 && saved.portfolio.trades[0].pnl === 25.5 && saved.portfolio.trades[0].source === 'robot', 'V27 trade keeps symbol/pnl/source, invalid symbol dropped');
assert(saved.portfolio.robot.assets === 'ALL' && saved.portfolio.robot.maxPositions === 8 && saved.portfolio.robot.emailAlerts === true, 'V27 robot ALL assets + maxPositions 8 + emailAlerts persist');
assert(saved.portfolio.equity.length === 2 && saved.portfolio.equity[1].v === 10250.5, 'V27 equity curve persists, invalid point dropped');
// Trade alert: auth required, invalid rejected, sent to session email only
r = await worker.fetch(req('/alerts/trade', { symbol: 'BTCUSDT', side: 'BUY', amount: 100, price: 67000 }), env);
assert(r.status === 401, 'POST /alerts/trade without token rejected');
r = await worker.fetch(authed('/alerts/trade', 'POST', { symbol: 'FAKEUSDT', side: 'BUY', amount: 100, price: 1 }), env);
assert(r.status === 400, 'trade alert with unknown symbol rejected');
r = await worker.fetch(authed('/alerts/trade', 'POST', { symbol: 'SOLUSDT', side: 'SELL', amount: 300, price: 150, pnl: 25.5, reason: 'take-profit', balance: 10250, email: 'victim@example.com' }), env);
let alert = await r.json();
assert(r.status === 200 && alert.ok, 'POST /alerts/trade 200');
assert(sentEmail.body.to[0] === 'user@example.com', 'trade alert emailed to session email, not body email');
assert(sentEmail.body.subject.includes('SOLUSDT') && sentEmail.body.text.includes('PAPER') && sentEmail.body.text.includes('take-profit'), 'trade alert email contains trade details + paper warning');
// V116: forged trade alert (not on account) rejected, no email sent
sentEmail = null;
r = await worker.fetch(authed('/alerts/trade', 'POST', { symbol: 'BTCUSDT', side: 'BUY', amount: 100, price: 67000, pnl: 99999 }), env);
assert(r.status === 404 && sentEmail === null, 'V116 forged trade alert rejected server-side');
// Rate limit: 20/hour/email (1 already used, verified trade only)
for (let i = 0; i < 19; i++) await worker.fetch(authed('/alerts/trade', 'POST', { symbol: 'SOLUSDT', side: 'SELL', amount: 300, price: 150 }), env);
r = await worker.fetch(authed('/alerts/trade', 'POST', { symbol: 'SOLUSDT', side: 'SELL', amount: 300, price: 150 }), env);
assert(r.status === 429, 'trade alert rate limit after 20/hour');

// ---- V28: price alerts, leaderboard opt-in ----
r = await worker.fetch(authed('/portfolio', 'PUT', {
  cash: 9000, positions: { BTCUSDT: 0.02 }, trades: [], equity: [{ t: 1, v: 11000 }],
  priceAlerts: [
    { id: 'a1', symbol: 'BTCUSDT', condition: 'above', price: 120000, active: true, createdAt: 1 },
    { id: 'a2', symbol: 'FAKEUSDT', condition: 'above', price: 1 },
    { id: 'a3', symbol: 'ETHUSDT', condition: 'sideways', price: 4000 },
    { id: 'a4', symbol: 'ETHUSDT', condition: 'below', price: -5 },
  ],
}), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.priceAlerts.length === 1 && saved.portfolio.priceAlerts[0].symbol === 'BTCUSDT', 'V28 priceAlerts persist, invalid alerts dropped');
r = await worker.fetch(req('/alerts/price', { symbol: 'BTCUSDT', condition: 'above', targetPrice: 120000, currentPrice: 121000 }), env);
assert(r.status === 401, 'POST /alerts/price without token rejected');
r = await worker.fetch(authed('/alerts/price', 'POST', { symbol: 'FAKEUSDT', condition: 'above', targetPrice: 1, currentPrice: 2 }), env);
assert(r.status === 404, 'V115 price alert not stored on account rejected');
r = await worker.fetch(authed('/alerts/price', 'POST', { alertId: 'a1', symbol: 'BTCUSDT', condition: 'above', targetPrice: 120000, currentPrice: 121000, email: 'victim@example.com' }), env);
assert(r.status === 409, 'V115 client cannot forge trigger: server live price 100000 < target 120000');
r = await worker.fetch(authed('/portfolio'), env);
assert((await r.json()).portfolio.priceAlerts.length === 1, 'V115 untriggered alert kept active');
// Lower the stored target below the mock live price, then it must fire + email + be removed.
await worker.fetch(authed('/portfolio', 'PUT', {
  cash: 9000, positions: { BTCUSDT: 0.02 }, trades: [], equity: [{ t: 1, v: 11000 }],
  priceAlerts: [{ id: 'a1', symbol: 'BTCUSDT', condition: 'above', price: 90000, active: true, createdAt: 1 }],
}), env);
r = await worker.fetch(authed('/alerts/price', 'POST', { alertId: 'a1', email: 'victim@example.com' }), env);
alert = await r.json();
assert(r.status === 200 && alert.ok && alert.currentPrice === 100000, 'POST /alerts/price 200 at server live price');
assert(sentEmail.body.to[0] === 'user@example.com' && sentEmail.body.subject.includes('BTCUSDT'), 'price alert emailed to session email only');
assert(Array.isArray(alert.priceAlerts) && alert.priceAlerts.length === 0, 'V115 fired alert removed server-side');
// Restore an alert for the /auth/me check below.
await worker.fetch(authed('/portfolio', 'PUT', {
  cash: 9000, positions: { BTCUSDT: 0.02 }, trades: [], equity: [{ t: 1, v: 11000 }],
  priceAlerts: [{ id: 'a1', symbol: 'BTCUSDT', condition: 'above', price: 120000, active: true, createdAt: 1 }],
}), env);
// Leaderboard: empty before opt-in, ghost (not opted in) excluded, sorted, no email leaked
r = await worker.fetch(new Request('https://worker.test/leaderboard'), env);
let lb = await r.json();
assert(r.status === 200 && Array.isArray(lb.leaderboard) && lb.leaderboard.length === 0, 'leaderboard empty before opt-in');
store.set('profile:ghost@example.com', JSON.stringify({ username: 'ghost_trader', leaderboardOptIn: false }));
store.set('portfolio:ghost@example.com', JSON.stringify({ cash: 50000, positions: {}, trades: [], equity: [] }));
r = await worker.fetch(authed('/profile', 'PUT', { username: 'quant_mohamed', name: 'Mohamed Test', leaderboardOptIn: true }), env);
prof = await r.json();
assert(r.status === 200 && prof.profile.leaderboardOptIn === true, 'PUT /profile saves leaderboard opt-in');
r = await worker.fetch(authed2('/profile', 'PUT', { username: 'second_trader', leaderboardOptIn: true }), env);
assert(r.status === 200, 'second user opts in to leaderboard');
await worker.fetch(authed2('/portfolio', 'PUT', { cash: 12000, positions: {}, trades: [], equity: [{ t: 1, v: 12000 }] }), env);
r = await worker.fetch(new Request('https://worker.test/leaderboard'), env);
lb = await r.json();
// user: cash 9000 + 0.02 BTC @100000 = 11000 -> +10%; second: 12000 cash -> +20%
assert(lb.leaderboard.length === 2 && lb.leaderboard[0].username === 'second_trader' && lb.leaderboard[0].pnlPct === 20, 'leaderboard sorted by P/L % desc, top first');
assert(lb.leaderboard[1].username === 'quant_mohamed' && lb.leaderboard[1].pnlPct === 10, 'leaderboard values open positions at live prices');
assert(!JSON.stringify(lb).includes('@example.com') && !JSON.stringify(lb).includes('ghost'), 'leaderboard leaks no email, excludes non-opt-in');
r = await worker.fetch(authed('/auth/me'), env);
me = await r.json();
assert(me.profile.leaderboardOptIn === true && me.portfolio.priceAlerts.length === 1, 'GET /auth/me restores opt-in + price alerts');


// ---- V29: news RSS proxy + cache, Fear & Greed + cache, copy trading ----
const parsed = parseRss('<rss><channel><item><title>A &amp; B</title><link>https://x.example/1</link></item></channel></rss>', 'Test');
assert(parsed.length === 1 && parsed[0].title === 'A & B' && parsed[0].source === 'Test', 'V29 parseRss decodes entities, keeps source');
assert(parseFearGreed({ data: [{ value: '10', value_classification: 'Extreme Fear', timestamp: '1' }] }).value === 10, 'V29 parseFearGreed parses value');
assert(parseFearGreed({ data: [{ value: '999' }] }) === null && parseFearGreed({}) === null, 'V29 parseFearGreed rejects invalid');
r = await worker.fetch(new Request('https://worker.test/news'), env);
let news = await r.json();
assert(r.status === 200 && news.ok && news.items.length === 5 && news.items[0].title.includes('Bitcoin') && news.sources.length === 4, 'V117 GET /news merges 4 real RSS sources, dedupes titles, linkless dropped');
assert(store.has('news:v2'), 'news cached in KV news:v2');
r = await worker.fetch(new Request('https://worker.test/news'), env);
news = await r.json();
assert(news.cached === true && newsFetchCount === 4, 'GET /news second call served from KV cache');
r = await worker.fetch(new Request('https://worker.test/fear-greed'), env);
let fg = await r.json();
assert(r.status === 200 && fg.ok && fg.value === 72 && fg.classification === 'Greed' && fg.history.length === 31 && fg.yesterday === 71 && fg.lastWeek === 65 && fg.lastMonth === 42, 'V117 GET /fear-greed returns value + 31-day history + yesterday/week/month');
r = await worker.fetch(new Request('https://worker.test/fear-greed'), env);
fg = await r.json();
assert(fg.cached === true && fgFetchCount === 1 && store.has('fear-greed:v2'), 'GET /fear-greed cached in KV 1h');
// Copy trading: profile stores target/enabled, invalid target rejected, leaderboard exposes robot settings
r = await worker.fetch(authed('/profile', 'PUT', { username: 'quant_mohamed', leaderboardOptIn: true, copyTarget: 'second_trader', copyEnabled: true }), env);
prof = await r.json();
assert(r.status === 200 && prof.profile.copyTarget === 'second_trader' && prof.profile.copyEnabled === true, 'V29 copy target + enabled saved in profile');
r = await worker.fetch(authed('/profile', 'PUT', { username: 'quant_mohamed', copyTarget: 'bad name!', copyEnabled: true }), env);
assert(r.status === 400, 'V29 invalid copy target rejected');
r = await worker.fetch(authed('/auth/me'), env);
me = await r.json();
assert(me.profile.copyTarget === 'second_trader' && me.profile.copyEnabled === true, 'GET /auth/me restores copy settings');
await worker.fetch(authed2('/portfolio', 'PUT', { cash: 12000, positions: {}, trades: [], robot: { on: true, amount: 250, stopLoss: 3, takeProfit: 7, maxPositions: 4, assets: 'ALL', emailAlerts: true } }), env);
r = await worker.fetch(new Request('https://worker.test/leaderboard'), env);
lb = await r.json();
const top = lb.leaderboard.find((row) => row.username === 'second_trader');
assert(top && top.robot && top.robot.amount === 250 && top.robot.assets === 'ALL' && top.robot.maxPositions === 4, 'V29 leaderboard exposes opted-in robot settings for copy trading');
assert(!JSON.stringify(lb).includes('@example.com') && !('emailAlerts' in top.robot) && !('on' in top.robot), 'V29 leaderboard robot settings leak no email/private flags');


// ---- V30: journal note/tags, risk settings, sound alerts persist ----
r = await worker.fetch(authed('/portfolio', 'PUT', {
  cash: 9500, positions: { BTCUSDT: 0.01 },
  trades: [{ id: 'tj1', ts: 1766095200000, time: 'today', s: 'BTCUSDT', side: 'SELL', amount: 300, price: 100000, pnl: -42.5, source: 'robot', note: '  stopped out, retest later  ', tags: ['Breakout', 'breakout', 'scalp', 'a', 'b', 'c', 'd'] }],
  robot: { on: true, amount: 150, stopLoss: 2, takeProfit: 4, maxPositions: 2, assets: 'BOTH', emailAlerts: false, soundAlerts: true },
  risk: { riskPct: 2.5, stopDistancePct: 3, maxDailyLoss: 350, maxDailyLossEnabled: true },
}), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.trades[0].id === 'tj1' && saved.portfolio.trades[0].ts === 1766095200000, 'V30 journal trade id + ts persist');
assert(saved.portfolio.trades[0].note === 'stopped out, retest later', 'V30 journal note trimmed + persisted');
assert(JSON.stringify(saved.portfolio.trades[0].tags) === JSON.stringify(['Breakout','scalp','a','b','c']), 'V30 journal tags deduped + capped at 5');
assert(saved.portfolio.robot.soundAlerts === true, 'V30 soundAlerts setting persists');
assert(saved.portfolio.risk.riskPct === 2.5 && saved.portfolio.risk.maxDailyLoss === 350 && saved.portfolio.risk.maxDailyLossEnabled === true, 'V30 risk settings persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9500, trades: [], risk: { riskPct: 999, stopDistancePct: 0, maxDailyLoss: 1, maxDailyLossEnabled: false } }), env);
saved = await r.json();
assert(saved.portfolio.risk.riskPct === 10 && saved.portfolio.risk.stopDistancePct === 0.1 && saved.portfolio.risk.maxDailyLoss === 10 && saved.portfolio.risk.maxDailyLossEnabled === false, 'V30 risk settings clamped, guard can be disabled');
r = await worker.fetch(authed('/auth/me'), env);
me = await r.json();
assert(me.portfolio.risk.riskPct === 10, 'GET /auth/me restores risk settings');
r = await worker.fetch(new Request('https://worker.test/leaderboard'), env);
lb = await r.json();
assert(!JSON.stringify(lb).includes('soundAlerts') && !JSON.stringify(lb).includes('maxDailyLoss'), 'V30 leaderboard leaks no sound/risk settings');


// ---- V32: CoinMarketCap quotes + global proxy (mocked CMC, key from env secret only) ----
assert(JSON.stringify(parseCmcSymbols('btc, ETH,FAKE,btc')) === JSON.stringify(['BTC','ETH']), 'V32 parseCmcSymbols uppercases, dedupes, drops unsupported');
assert(parseCmcSymbols('').length === 20 && parseCmcSymbols('FAKE').length === 0, 'V117 parseCmcSymbols defaults to top-20, empty for junk');
const pq = parseCmcQuotes({ data: { BTC: { name: 'Bitcoin', cmc_rank: 1, circulating_supply: 19800000, quote: { USD: { price: 100000, market_cap: 1980000000000, volume_24h: 45000000000, percent_change_24h: 1.25 } } }, ETH: [{ name: 'Ethereum', cmc_rank: 2, circulating_supply: 120000000, quote: { USD: { price: 3000, market_cap: 360000000000, volume_24h: 18000000000 } } }] } }, ['BTC','ETH','SOL']);
assert(pq.BTC.rank === 1 && pq.BTC.marketCap === 1980000000000 && pq.BTC.volume24h === 45000000000 && pq.BTC.circulatingSupply === 19800000, 'V32 parseCmcQuotes normalizes rank/marketCap/volume/supply');
assert(pq.ETH.rank === 2 && !('SOL' in pq) && Object.keys(parseCmcQuotes({}, ['BTC'])).length === 0, 'V32 parseCmcQuotes handles array rows, missing coins, junk');
const pg = parseCmcGlobal({ data: { btc_dominance: 57.25, eth_dominance: 10.5, active_cryptocurrencies: 9800, active_exchanges: 780, quote: { USD: { total_market_cap: 3450000000000, total_volume_24h: 120000000000 } } } });
assert(pg.btcDominance === 57.25 && pg.totalMarketCap === 3450000000000 && pg.totalVolume24h === 120000000000, 'V32 parseCmcGlobal normalizes dominance/total cap/total volume');
assert(parseCmcGlobal({}) === null && parseCmcGlobal({ data: { quote: { USD: {} } } }) === null, 'V32 parseCmcGlobal rejects junk');
r = await worker.fetch(new Request('https://worker.test/cmc/quotes?symbols=BTC,ETH,SOL,BNB,XRP,ADA,DOGE,SHIB'), env);
let cmc = await r.json();
assert(r.status === 200 && cmc.ok && cmc.quotes.BTC.rank === 1 && cmc.quotes.SHIB.circulatingSupply === 589000000000000, 'GET /cmc/quotes returns normalized quotes for 8 coins');
assert(lastCmcRequest.url.includes('pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest') && lastCmcRequest.url.includes('symbol=BTC%2CETH'), 'V32 quotes proxy hits CMC quotes/latest with symbols');
assert(lastCmcRequest.key === 'test-cmc-key-not-real' && !JSON.stringify(cmc).includes('test-cmc-key'), 'V32 CMC key sent as header from env, never in response');
assert(store.has('cmc:quotes:v2:BTC,ETH,SOL,BNB,XRP,ADA,DOGE,SHIB'), 'V32 quotes cached in KV (5 min TTL)');
r = await worker.fetch(new Request('https://worker.test/cmc/quotes?symbols=BTC,ETH,SOL,BNB,XRP,ADA,DOGE,SHIB'), env);
cmc = await r.json();
assert(cmc.cached === true && cmcQuotesFetchCount === 1, 'GET /cmc/quotes second call served from KV cache');
r = await worker.fetch(new Request('https://worker.test/cmc/quotes?symbols=FAKE,NOPE'), env);
cmc = await r.json();
assert(r.status === 200 && cmc.ok === false && Object.keys(cmc.quotes).length === 0, 'V32 quotes with no supported symbols graceful fallback');
r = await worker.fetch(new Request('https://worker.test/cmc/global'), env);
cmc = await r.json();
assert(r.status === 200 && cmc.ok && cmc.global.btcDominance === 57.25 && cmc.global.totalMarketCap === 3450000000000, 'GET /cmc/global returns dominance + total market cap/volume');
assert(lastCmcRequest.url.includes('/v1/global-metrics/quotes/latest') && store.has('cmc:global:v2'), 'V32 global proxy hits CMC global-metrics, cached in KV (10 min TTL)');
r = await worker.fetch(new Request('https://worker.test/cmc/global'), env);
cmc = await r.json();
assert(cmc.cached === true && cmcGlobalFetchCount === 1, 'GET /cmc/global second call served from KV cache');
// Missing key + upstream error: graceful ok:false, no throw
const envNoCmc = { ...env }; delete envNoCmc.CMC_API_KEY;
r = await worker.fetch(new Request('https://worker.test/cmc/quotes?symbols=SOL,ETH'), envNoCmc);
cmc = await r.json();
assert(r.status === 200 && cmc.ok === false && /not configured/.test(cmc.message), 'V32 quotes missing CMC_API_KEY graceful fallback');
store.delete('cmc:global:v2');
r = await worker.fetch(new Request('https://worker.test/cmc/global'), envNoCmc);
cmc = await r.json();
assert(r.status === 200 && cmc.ok === false && cmc.global === null, 'V32 global missing CMC_API_KEY graceful fallback');
cmcFail = true;
r = await worker.fetch(new Request('https://worker.test/cmc/quotes?symbols=ADA,DOGE'), env);
cmc = await r.json();
assert(r.status === 200 && cmc.ok === false && /temporarily unavailable/.test(cmc.message), 'V32 quotes upstream CMC error graceful fallback');
r = await worker.fetch(new Request('https://worker.test/cmc/global'), env);
cmc = await r.json();
assert(r.status === 200 && cmc.ok === false && cmc.global === null, 'V32 global upstream CMC error graceful fallback');
cmcFail = false;

// ---- V34: AI engine settings + paper leverage margins persist, clamped ----
r = await worker.fetch(authed('/portfolio', 'PUT', {
  cash: 9900, positions: { BTCUSDT: 0.005 }, entries: { BTCUSDT: 100000 },
  margins: { BTCUSDT: 100, FAKEUSDT: 999 }, leverageBy: { BTCUSDT: 5, ETHUSDT: 99 },
  trades: [{ id: 't34', ts: 1700000000000, time: 't', s: 'BTCUSDT', side: 'BUY', amount: 100, price: 100000, pnl: null, source: 'robot', leverage: 5, notional: 500, margin: 100 }],
  robot: { on: true, amount: 100, stopLoss: 2, takeProfit: 4, maxPositions: 1, assets: 'ALL', leverage: 5, cooldownMin: 30, sizingMode: 'percent', sizePct: 2, dcaEnabled: false },
  robotLog: [], priceAlerts: [], equity: [],
}), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.robot.leverage === 5 && saved.portfolio.robot.cooldownMin === 30 && saved.portfolio.robot.sizingMode === 'percent' && saved.portfolio.robot.dcaEnabled === false, 'V34 engine settings persist (leverage/cooldown/sizing/DCA off)');
assert(saved.portfolio.margins.BTCUSDT === 100 && !('FAKEUSDT' in saved.portfolio.margins) && saved.portfolio.leverageBy.BTCUSDT === 5 && saved.portfolio.leverageBy.ETHUSDT === 5, 'V34 margins persist, unknown symbol dropped, leverage clamped x5');
assert(saved.portfolio.trades[0].leverage === 5 && saved.portfolio.trades[0].notional === 500 && saved.portfolio.trades[0].margin === 100, 'V34 trade leverage/notional/margin persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, robot: { leverage: 99, cooldownMin: 2, maxPositions: 0 } }), env);
saved = await r.json();
assert(saved.portfolio.robot.leverage === 5 && saved.portfolio.robot.cooldownMin === 15 && saved.portfolio.robot.maxPositions === 1, 'V34 leverage/cooldown/maxPositions clamped to spec (x5, 15min, min 1)');

r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9500, peakValue: 11000, trailingPeaks: { BTCUSDT: 120000, FAKEUSDT: 1 },
  robot: { trailingStopEnabled: true, trailingStopPct: 99, maxDrawdownPct: 999, dailyTradeLimit: 0, minRiskReward: 99, emergencyStop: true } }), env);
saved = await r.json();
assert(saved.portfolio.peakValue === 11000 && saved.portfolio.trailingPeaks.BTCUSDT === 120000 && !('FAKEUSDT' in saved.portfolio.trailingPeaks), 'V34 peak/trailing persist, unknown dropped');
assert(saved.portfolio.robot.trailingStopEnabled === true && saved.portfolio.robot.trailingStopPct === 50 && saved.portfolio.robot.maxDrawdownPct === 90 && saved.portfolio.robot.dailyTradeLimit === 1 && saved.portfolio.robot.minRiskReward === 10 && saved.portfolio.robot.emergencyStop === true, 'V34 advanced risk settings clamped');


// ---- V66: lab settings, QEX points, simulated NFT collection persist + clamp ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000,
  lab: { whaleThresholdUsd: 5, whaleMultiplier: 999, ensembleWeights: { rsi: 2, ema: 2, macd: 0, bollinger: 0, adx: 0, volume: 0, momentum: 0, fake: 9 },
    ensembleStats: { rsi: { samples: 40, hitRate: 150, avgSignedReturnPct: 0.5, weight: 0.5 }, fake: { samples: 1 } },
    ensembleSamples: 123, ensembleTrainedAt: 1700000000000 },
  qex: { points: 250, lifetimeEarned: 400, lifetimeSpent: 150, awardedIds: ['close:a', 'close:a', 'journal:a'] },
  nfts: { ownedIds: [42, 42, 777, 778, 0, 7], mintedAt: { 42: 1700000000000, 999: 1700000000000 } },
}), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.lab.whaleThresholdUsd === 1000 && saved.portfolio.lab.whaleMultiplier === 50, 'V66 whale settings clamped');
assert(Math.abs(saved.portfolio.lab.ensembleWeights.rsi - 0.5) < 0.001 && !('fake' in saved.portfolio.lab.ensembleWeights) && saved.portfolio.lab.ensembleSamples === 123, 'V66 ensemble weights normalized, unknown dropped');
assert(saved.portfolio.lab.ensembleStats.rsi.hitRate === 100 && !('fake' in saved.portfolio.lab.ensembleStats), 'V66 ensemble stats clamped');
assert(saved.portfolio.qex.points === 250 && saved.portfolio.qex.awardedIds.length === 2, 'V66 QEX points persist, award ids deduped');
assert(JSON.stringify(saved.portfolio.nfts.ownedIds) === '[7,42,777]' && saved.portfolio.nfts.mintedAt[42] === 1700000000000 && !(999 in saved.portfolio.nfts.mintedAt), 'V66 NFT owned ids persist, invalid dropped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, qex: { points: -50 }, nfts: { ownedIds: 'nope' } }), env);
saved = await r.json();
assert(saved.portfolio.qex.points === 0 && saved.portfolio.nfts.ownedIds.length === 0, 'V66 QEX/NFT invalid values safe');


// ---- V67: strategies/following/badges/drawings/multi-account persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v67: {
  strategies: [{ id: 'st1', name: 'Dip buy', symbol: 'BTCUSDT', action: 'BUY', conditions: [{ indicator: 'rsi', op: '<', value: 35 }, { indicator: 'fake', op: '<', value: 1 }], createdAt: 1700000000000 },
               { id: 'bad', name: 'Bad', symbol: 'FAKEUSDT', action: 'BUY', conditions: [{ indicator: 'rsi', op: '<', value: 35 }] }],
  following: ['alice', 'alice', 'bob'],
  achievements: { 'first-win': 1700000000000, 'BAD KEY!': 123 },
  drawings: [{ id: 'dr1', symbol: 'BTCUSDT', type: 'trendline', t1: 1, y1: 100, t2: 2, y2: 110 },
             { id: 'dr2', symbol: 'FAKEUSDT', type: 'hline', t1: 1, y1: 1, t2: 1, y2: 1 }],
  paperAccounts: [{ id: 'main', name: 'Main', snapshot: { cash: 8000, units: { BTCUSDT: 0.01, FAKEUSDT: 5 }, trades: [{ id: 't1', s: 'BTCUSDT', side: 'BUY', amount: 100, price: 100000 }] } },
                  { id: 'scalp', name: 'Scalping', snapshot: null }],
  activePaperAccount: 'scalp',
} }), env);
saved = await r.json();
assert(saved.portfolio.v67.strategies.length === 1 && saved.portfolio.v67.strategies[0].conditions.length === 1, 'V67 strategies persist, invalid dropped');
assert(JSON.stringify(saved.portfolio.v67.following) === '["alice","bob"]', 'V67 following deduped');
assert(saved.portfolio.v67.achievements['first-win'] === 1700000000000 && !('BAD KEY!' in saved.portfolio.v67.achievements), 'V67 achievements persist, bad keys dropped');
assert(saved.portfolio.v67.drawings.length === 1 && saved.portfolio.v67.drawings[0].type === 'trendline', 'V67 drawings persist, invalid dropped');
assert(saved.portfolio.v67.paperAccounts.length === 2 && saved.portfolio.v67.activePaperAccount === 'scalp' && saved.portfolio.v67.paperAccounts[0].snapshot.cash === 8000 && !('FAKEUSDT' in saved.portfolio.v67.paperAccounts[0].snapshot.units), 'V67 multi-account persist + sanitize');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v67: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v67.paperAccounts.length === 1 && saved.portfolio.v67.activePaperAccount === 'main', 'V67 invalid v67 safe defaults');


// ---- V68: grid/DCA/options/futures/tax persist + clamp + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v68: {
  grid: { on: true, symbol: 'ETHUSDT', lower: 2000, upper: 4000, levels: 999, amountPerGrid: 5, mode: 'geometric', lastPrice: 3000,
    held: [{ level: 3000, price: 3000, units: 0.03, cost: 100, ts: 1700000000000 }, { price: -1, units: 1, cost: 1 }],
    fills: [{ side: 'BUY', symbol: 'ETHUSDT', level: 3000, price: 3000, amount: 100, units: 0.03, pnl: null, ts: 1700000000000 },
            { side: 'BUY', symbol: 'FAKEUSDT', price: 1, amount: 1 }],
    realizedPnl: 12.345, startedAt: 1700000000000 },
  dca: { on: true, symbol: 'BTCUSDT', amount: 100, intervalHours: 9999, dropPct: 99, maxOrders: 0,
    orders: [{ side: 'BUY', symbol: 'BTCUSDT', price: 100000, amount: 100, units: 0.001, reason: 'schedule', ts: 1700000000000 }],
    lastAt: 1700000000000, totalInvested: 100, units: 0.001, avgEntry: 100000 },
  options: [{ id: 'opt1', symbol: 'BTCUSDT', type: 'put', strike: 90000, premium: 1000, contracts: 0.01, expiryDays: 30, volPct: 60, spotAtOpen: 100000, openedAt: 1700000000000, status: 'open' },
            { id: 'bad', symbol: 'FAKEUSDT', type: 'call', strike: 1 }],
  futures: [{ id: 'fut1', symbol: 'ETHUSDT', side: 'short', margin: 100, leverage: 99, entry: 3000, fundingRatePct: 5, openedAt: 1700000000000, lastFundingAt: 1700000000000, fundingCashflow: -1.5, status: 'open' },
            { id: 'bad2', symbol: 'BTCUSDT', side: 'long', margin: 0, entry: 100 }],
  taxYear: 2025,
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v68.grid.on === true && saved.portfolio.v68.grid.levels === 50 && saved.portfolio.v68.grid.amountPerGrid === 10 && saved.portfolio.v68.grid.mode === 'geometric', 'V68 grid persist + clamp');
assert(saved.portfolio.v68.grid.held.length === 1 && saved.portfolio.v68.grid.fills.length === 1 && saved.portfolio.v68.grid.realizedPnl === 12.35, 'V68 grid held/fills sanitize, invalid dropped');
assert(saved.portfolio.v68.dca.intervalHours === 720 && saved.portfolio.v68.dca.dropPct === 50 && saved.portfolio.v68.dca.maxOrders === 1 && saved.portfolio.v68.dca.orders.length === 1, 'V68 DCA persist + clamp');
assert(saved.portfolio.v68.options.length === 1 && saved.portfolio.v68.options[0].type === 'put' && saved.portfolio.v68.futures.length === 1 && saved.portfolio.v68.futures[0].leverage === 20 && saved.portfolio.v68.futures[0].fundingRatePct === 1, 'V68 options/futures persist, invalid dropped, leverage/funding clamped');
assert(saved.portfolio.v68.taxYear === 2025 && !JSON.stringify(saved.portfolio.v68).includes('FAKEUSDT'), 'V68 tax year persist, unknown symbols dropped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v68: { grid: { on: true, lower: 4000, upper: 2000 }, options: 'nope', futures: null, taxYear: 1800 } }), env);
saved = await r.json();
assert(saved.portfolio.v68.grid.on === false && saved.portfolio.v68.options.length === 0 && saved.portfolio.v68.futures.length === 0 && saved.portfolio.v68.taxYear === 2020, 'V68 invalid range forces grid off, safe defaults');
r = await worker.fetch(new Request('https://worker.test/leaderboard'), env);
const lb68 = await r.json();
assert(!JSON.stringify(lb68).includes('v68') && !JSON.stringify(lb68).includes('grid'), 'V68 leaderboard leaks no bot/derivatives state');

// ---- V69: rebalance/staking/lending/NFT market/tournaments/API persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v69: {
  rebalance: { targets: { CASH: 10, BTCUSDT: 60, ETHUSDT: 30, FAKEUSDT: 99 }, thresholdPct: 99, lastAt: 123 },
  staking: [{ id:'stk1', symbol:'ETHUSDT', amount:500, apyPct:150, lockDays:30, startedAt:1000, lastClaimAt:1000, claimed:5, status:'open' },
            { id:'bad', symbol:'FAKEUSDT', amount:500, apyPct:5, status:'open' }],
  lending: [{ id:'lend1', kind:'borrow', symbol:'BTCUSDT', amount:300, apyPct:8, startedAt:1000, status:'open' }],
  nftListings: [{ id:'lst1', tokenId:7, priceQex:200, status:'listed', listedAt:1000 },
                { id:'bad', tokenId:9999, priceQex:200, status:'listed' }],
  nftSales: [{ tokenId:7, side:'SELL', priceQex:200, fee:5, ts:2000 }],
  tournaments: { 'weekly-sprint': { joinedAt:1000, startValue:10000, claimed:true }, 'fake-cup': { joinedAt:1, startValue:1 } },
  apiKeys: [{ id:'key1', name:'my-bot', prefix:'qex_sim_abcdef01', createdAt:1000, revoked:false },
            { id:'bad', name:'x', prefix:'real-secret-key', createdAt:1000 }],
  webhooks: [{ id:'wh1', event:'ping', url:'https://example.com/hook', status:'simulated 200 OK', ts:3000 }],
  webhookUrl: 'https://example.com/hook',
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v69.rebalance.targets.BTCUSDT === 60 && saved.portfolio.v69.rebalance.thresholdPct === 50 && !JSON.stringify(saved.portfolio.v69).includes('FAKEUSDT'), 'V69 rebalance persist + clamp, unknown dropped');
assert(saved.portfolio.v69.staking.length === 1 && saved.portfolio.v69.staking[0].apyPct === 100 && saved.portfolio.v69.lending[0].kind === 'borrow', 'V69 staking/lending persist + clamp, invalid dropped');
assert(saved.portfolio.v69.nftListings.length === 1 && saved.portfolio.v69.nftSales[0].fee === 5, 'V69 NFT listings/sales persist, invalid token dropped');
assert(saved.portfolio.v69.tournaments['weekly-sprint'].claimed === true && !saved.portfolio.v69.tournaments['fake-cup'], 'V69 tournaments persist, unknown dropped');
assert(saved.portfolio.v69.apiKeys.length === 1 && saved.portfolio.v69.apiKeys[0].prefix === 'qex_sim_abcdef01' && saved.portfolio.v69.webhooks.length === 1, 'V69 API prefix/webhooks persist, non-simulated key dropped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v69: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v69.staking.length === 0 && saved.portfolio.v69.rebalance.targets.BTCUSDT === 0, 'V69 invalid state safe defaults');
r = await worker.fetch(new Request('https://worker.test/leaderboard'), env);
const lb69 = await r.json();
assert(!JSON.stringify(lb69).includes('v69') && !JSON.stringify(lb69).includes('qex_sim_'), 'V69 leaderboard leaks no earn/API state');


// ---- V70: advisor profile / competition / theme persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v70: {
  riskProfile: 'aggressive', goal: 'income',
  competition: { joinedAt: 123, startValue: 11000, claimed: true },
  theme: { preset: 'custom', accent: '#FF0000', bg: 'evil', surface: '#112233', text: '#ffffff', radius: 99 },
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v70.riskProfile === 'aggressive' && saved.portfolio.v70.goal === 'income', 'V70 advisor profile persist');
assert(saved.portfolio.v70.competition.claimed === true && saved.portfolio.v70.competition.startValue === 11000, 'V70 competition persist');
assert(saved.portfolio.v70.theme.accent === '#ff0000' && saved.portfolio.v70.theme.bg === '#060b12' && saved.portfolio.v70.theme.radius === 28, 'V70 theme sanitize/clamp, invalid colour dropped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v70: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v70.riskProfile === 'balanced' && saved.portfolio.v70.theme.preset === 'dark', 'V70 invalid state safe defaults');
const lb70 = JSON.stringify(await (await worker.fetch(new Request('https://worker.test/leaderboard'), env)).json());
assert(!lb70.includes('v70') && !lb70.includes('#ff0000'), 'V70 leaderboard leaks no advisor/theme state');

// ---- V71: pro orders / margin / prediction / launchpad / referral / security persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v71: {
  orders: [{ id:'ord1', symbol:'BTCUSDT', type:'oco', side:'BUY', amountUsd:100, filledUsd:0, tpPrice:110000, slPrice:90000, status:'open', createdAt:1000 },
           { id:'bad', symbol:'FAKEUSDT', type:'limit', amountUsd:100, status:'open' }],
  margin: { balance: 9500, positions: [{ id:'mg1', symbol:'ETHUSDT', side:'short', mode:'cross', margin:100, leverage:99, entry:3000, status:'open', openedAt:1000 }] },
  predictions: [{ id:'pred1', symbol:'BTCUSDT', side:'YES', strike:100000, sharePrice:5, shares:200, costQex:100, expiresAt:9999, status:'open' }],
  launchpad: [{ id:'launch1', projectId:'mechachain', costQex:100, tokens:50, claimedTokens:0, boughtAt:1000 },
              { id:'bad', projectId:'real-token-sale', costQex:100, tokens:1 }],
  referral: { code:'QEX-ABC123', referredBy:'QEX-XYZ789', bonusClaimed:true, invites:4, earnedQex:100 },
  security: { sessions:[{ id:'sess1', device:'Test Browser', startedAt:1000, lastSeenAt:2000, current:true }],
              checklist:{ twoFaGuideRead:true, emailSecured:true, codesPrivate:false }, twoFaGuideRead:true },
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v71.orders.length === 1 && saved.portfolio.v71.orders[0].side === 'SELL', 'V71 orders persist, OCO forced sell, unknown symbol dropped');
assert(saved.portfolio.v71.margin.balance === 9500 && saved.portfolio.v71.margin.positions[0].leverage === 10 && saved.portfolio.v71.margin.positions[0].mode === 'cross', 'V71 margin persist + leverage clamp');
assert(saved.portfolio.v71.predictions[0].sharePrice === 0.99 && saved.portfolio.v71.predictions[0].shares === 200, 'V71 prediction persist + share price clamp');
assert(saved.portfolio.v71.launchpad.length === 1 && saved.portfolio.v71.launchpad[0].simulated === true, 'V71 launchpad persist, unknown project dropped');
assert(saved.portfolio.v71.referral.code === 'QEX-ABC123' && saved.portfolio.v71.referral.bonusClaimed === true, 'V71 referral persist');
assert(saved.portfolio.v71.security.sessions.length === 1 && saved.portfolio.v71.security.twoFaGuideRead === true, 'V71 security sessions/checklist persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v71: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v71.margin.balance === 10000 && saved.portfolio.v71.orders.length === 0 && saved.portfolio.v71.referral.code === '', 'V71 invalid state safe defaults');
const lb71 = JSON.stringify(await (await worker.fetch(new Request('https://worker.test/leaderboard'), env)).json());
assert(!lb71.includes('v71') && !lb71.includes('QEX-ABC123') && !lb71.includes('Test Browser'), 'V71 leaderboard leaks no pro/security state');

// ---- V72: derivatives-data settings + whale watchlist persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v72: {
  symbol: 'ETHUSDT', horizon: 72,
  watchlist: ['whale-ETH-1', 'whale-BTC-3', 'whale-ETH-1', 'real-wallet-0xabc', 42],
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v72.symbol === 'ETHUSDT' && saved.portfolio.v72.horizon === 72, 'V72 derivs settings persist');
assert(JSON.stringify(saved.portfolio.v72.watchlist) === JSON.stringify(['whale-ETH-1', 'whale-BTC-3']), 'V72 watchlist deduped, invalid dropped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v72: { symbol: 'FAKEUSDT', horizon: 999, watchlist: 'nope' } }), env);
saved = await r.json();
assert(saved.portfolio.v72.symbol === 'BTCUSDT' && saved.portfolio.v72.horizon === 24 && saved.portfolio.v72.watchlist.length === 0, 'V72 invalid state safe defaults');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v72: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v72.symbol === 'BTCUSDT' && saved.portfolio.v72.horizon === 24, 'V72 non-object safe defaults');
const lb72 = JSON.stringify(await (await worker.fetch(new Request('https://worker.test/leaderboard'), env)).json());
assert(!lb72.includes('v72') && !lb72.includes('whale-ETH-1'), 'V72 leaderboard leaks no derivs/watchlist state');


// ---- V73: goals / compound / report period / selected trader persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v73: {
  goals: [{ id:'goal1', name:'New laptop', target:5000, saved:1000, monthly:500, deadline:1893456000000, createdAt:1000 },
          { id:'bad', name:'', target:100 }, { id:'bad2', name:'Zero', target:0 }],
  compound: { principal:20000, monthly:300, annualRatePct:250, years:99, compoundsPerYear:7 },
  reportPeriod: 'weekly', selectedTrader: 'alpha_1',
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v73.goals.length === 1 && saved.portfolio.v73.goals[0].name === 'New laptop', 'V73 goals persist, invalid dropped');
assert(saved.portfolio.v73.compound.annualRatePct === 100 && saved.portfolio.v73.compound.years === 50 && saved.portfolio.v73.compound.compoundsPerYear === 12, 'V73 compound clamps');
assert(saved.portfolio.v73.reportPeriod === 'weekly' && saved.portfolio.v73.selectedTrader === 'alpha_1', 'V73 report period + selected trader persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v73: { goals:'nope', compound:'nope', reportPeriod:'yearly', selectedTrader:'bad name!' } }), env);
saved = await r.json();
assert(saved.portfolio.v73.goals.length === 0 && saved.portfolio.v73.compound.principal === 10000 && saved.portfolio.v73.reportPeriod === 'daily' && saved.portfolio.v73.selectedTrader === '', 'V73 invalid state safe defaults');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v73: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v73.compound.years === 10 && saved.portfolio.v73.goals.length === 0, 'V73 non-object safe defaults');
const lb73 = JSON.stringify(await (await worker.fetch(new Request('https://worker.test/leaderboard'), env)).json());
assert(!lb73.includes('v73') && !lb73.includes('New laptop'), 'V73 leaderboard leaks no goals/report state');

// ---- V74: academy progress / scenario / FX / risk calc persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v74: {
  completedLessons: ['rsi','leverage','bogus-lesson','rsi'],
  quizBest: { rsi: true, leverage: false, hacker: true },
  scenario: 'bull', fxFrom: 'MAD', fxTo: 'BTC', fxAmount: 500,
  riskCalc: { account: 20000, riskPct: 250, entry: 100, stop: 95, target: 115, leverage: 500, winRate: 55, avgWin: 150, avgLoss: 100 },
} }), env);
saved = await r.json();
assert(r.status === 200 && JSON.stringify(saved.portfolio.v74.completedLessons) === JSON.stringify(['rsi','leverage']), 'V74 lessons persist, unknown/dupes dropped');
assert(saved.portfolio.v74.quizBest.rsi === true && !('leverage' in saved.portfolio.v74.quizBest) && !('hacker' in saved.portfolio.v74.quizBest), 'V74 quizBest whitelist true-only');
assert(saved.portfolio.v74.scenario === 'bull' && saved.portfolio.v74.fxFrom === 'MAD' && saved.portfolio.v74.fxTo === 'BTC' && saved.portfolio.v74.fxAmount === 500, 'V74 scenario + FX pair persist');
assert(saved.portfolio.v74.riskCalc.riskPct === 100 && saved.portfolio.v74.riskCalc.leverage === 100, 'V74 risk calc clamps');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v74: { completedLessons:'nope', quizBest:'nope', scenario:'moon', fxFrom:'XXX', fxTo:'', fxAmount:-5, riskCalc:'nope' } }), env);
saved = await r.json();
assert(saved.portfolio.v74.completedLessons.length === 0 && saved.portfolio.v74.scenario === 'crash' && saved.portfolio.v74.fxFrom === 'USD' && saved.portfolio.v74.fxTo === 'EUR' && saved.portfolio.v74.riskCalc.account === 10000, 'V74 invalid state safe defaults');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v74: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v74.fxAmount === 100 && saved.portfolio.v74.riskCalc.entry === 100, 'V74 non-object safe defaults');
const lb74 = JSON.stringify(await (await worker.fetch(new Request('https://worker.test/leaderboard'), env)).json());
assert(!lb74.includes('v74') && !lb74.includes('completedLessons'), 'V74 leaderboard leaks no academy state');

// ---- V75: notifications / watchlists / screener / calendar / recent commands persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v75: {
  notifications: [{ id:'n1', ts:2000, kind:'price', title:'BTC alert', body:'above 100k', read:false },
                  { id:'n1', ts:3000, kind:'robot', title:'dupe', body:'x', read:true },
                  { id:'n2', ts:1000, kind:'bogus', title:'', body:'y' }, { id:'', ts:5, title:'no id' }],
  notifFilter: 'price',
  watchlists: [{ id:'Main!', name:'Majors', symbols:['BTCUSDT','FAKEUSDT','BTCUSDT'] },
               { id:'main', name:'Dupe id', symbols:['ETHUSDT'] },
               { id:'dip-watch', name:'Dip watch', symbols:['SOLUSDT'] }],
  activeWatchlist: 'dip-watch',
  screener: { minChange:-5, maxChange:500, minRsi:-10, maxRsi:80, signal:'BUY BIAS', sort:'rsiAsc', onlyWatchlist:true },
  calendarCategory: 'macro',
  recentCommands: ['view:academy','coin:BTCUSDT','view:academy','bad command!','action:export'],
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v75.notifications.length === 2 && saved.portfolio.v75.notifications[0].id === 'n1', 'V75 notifications persist, deduped, newest first');
assert(saved.portfolio.v75.notifications[1].kind === 'system' && saved.portfolio.v75.notifications[1].title === 'Notification', 'V75 notification kind/title guards');
assert(saved.portfolio.v75.notifFilter === 'price' && saved.portfolio.v75.calendarCategory === 'macro', 'V75 notif filter + calendar category persist');
assert(saved.portfolio.v75.watchlists.length === 2 && saved.portfolio.v75.watchlists[0].id === 'main' && JSON.stringify(saved.portfolio.v75.watchlists[0].symbols) === JSON.stringify(['BTCUSDT']), 'V75 watchlists sanitized, symbols whitelisted');
assert(saved.portfolio.v75.activeWatchlist === 'dip-watch', 'V75 active watchlist persists');
assert(saved.portfolio.v75.screener.maxChange === 100 && saved.portfolio.v75.screener.minRsi === 0 && saved.portfolio.v75.screener.signal === 'BUY BIAS' && saved.portfolio.v75.screener.onlyWatchlist === true, 'V75 screener clamps + persist');
assert(JSON.stringify(saved.portfolio.v75.recentCommands) === JSON.stringify(['view:academy','coin:BTCUSDT','action:export']), 'V75 recent commands deduped/validated');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v75: { notifications:'nope', watchlists:[], activeWatchlist:'ghost', screener:{signal:'MOON',sort:'random'}, calendarCategory:'real', notifFilter:'everything', recentCommands:'nope' } }), env);
saved = await r.json();
assert(saved.portfolio.v75.notifications.length === 0 && saved.portfolio.v75.watchlists.length === 1 && saved.portfolio.v75.activeWatchlist === 'main', 'V75 invalid state safe watchlist defaults');
assert(saved.portfolio.v75.screener.signal === 'any' && saved.portfolio.v75.screener.sort === 'changeDesc' && saved.portfolio.v75.calendarCategory === 'all' && saved.portfolio.v75.notifFilter === 'all', 'V75 invalid screener/calendar/filter defaults');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v75: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v75.watchlists[0].name === 'My watchlist' && saved.portfolio.v75.recentCommands.length === 0, 'V75 non-object safe defaults');
const lb75 = JSON.stringify(await (await worker.fetch(new Request('https://worker.test/leaderboard'), env)).json());
assert(!lb75.includes('v75') && !lb75.includes('Dip watch') && !lb75.includes('BTC alert'), 'V75 leaderboard leaks no workspace state');

// ---- V76: Charts Pro settings persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v76: {
  gridSymbols: ['ETHUSDT','BTCUSDT','ETHUSDT','FAKEUSDT','DOGEUSDT','SOLUSDT','XRPUSDT'],
  tapeWindowSec: 30, footprintCandles: 8, footprintRows: 10, profileBins: 99, valueAreaPct: 10,
} }), env);
saved = await r.json();
assert(r.status === 200 && JSON.stringify(saved.portfolio.v76.gridSymbols) === JSON.stringify(['ETHUSDT','BTCUSDT','DOGEUSDT','SOLUSDT']), 'V76 grid symbols persist, deduped/whitelisted/capped at 4');
assert(saved.portfolio.v76.tapeWindowSec === 30 && saved.portfolio.v76.footprintCandles === 8 && saved.portfolio.v76.footprintRows === 10, 'V76 tape/footprint settings persist');
assert(saved.portfolio.v76.profileBins === 50 && saved.portfolio.v76.valueAreaPct === 50, 'V76 profile bins/value-area clamps');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v76: { gridSymbols: ['FAKEUSDT'], tapeWindowSec: 45, footprintCandles: 5, footprintRows: 7, profileBins: 'x', valueAreaPct: 500 } }), env);
saved = await r.json();
assert(JSON.stringify(saved.portfolio.v76.gridSymbols) === JSON.stringify(['BTCUSDT','ETHUSDT','SOLUSDT','BNBUSDT']), 'V76 invalid grid backfills defaults');
assert(saved.portfolio.v76.tapeWindowSec === 60 && saved.portfolio.v76.footprintCandles === 6 && saved.portfolio.v76.footprintRows === 8 && saved.portfolio.v76.profileBins === 24 && saved.portfolio.v76.valueAreaPct === 95, 'V76 invalid settings safe defaults/clamps');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v76: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v76.gridSymbols.length === 4 && saved.portfolio.v76.tapeWindowSec === 60, 'V76 non-object safe defaults');
const lb76 = JSON.stringify(await (await worker.fetch(new Request('https://worker.test/leaderboard'), env)).json());
assert(!lb76.includes('v76') && !lb76.includes('gridSymbols'), 'V76 leaderboard leaks no charts state');


// ---- V77: Patterns settings persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v77: {
  swingStrength: 5, srLevels: 10, fibDirection: 'down', minConfidence: 65,
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v77.swingStrength === 5 && saved.portfolio.v77.srLevels === 10, 'V77 swing strength + S/R levels persist');
assert(saved.portfolio.v77.fibDirection === 'down' && saved.portfolio.v77.minConfidence === 65, 'V77 fib direction + min confidence persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v77: { swingStrength: 99, srLevels: 1, fibDirection: 'sideways', minConfidence: 500 } }), env);
saved = await r.json();
assert(saved.portfolio.v77.swingStrength === 5 && saved.portfolio.v77.srLevels === 3 && saved.portfolio.v77.fibDirection === 'auto' && saved.portfolio.v77.minConfidence === 90, 'V77 settings clamps + direction whitelist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v77: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v77.swingStrength === 3 && saved.portfolio.v77.srLevels === 6 && saved.portfolio.v77.fibDirection === 'auto' && saved.portfolio.v77.minConfidence === 40, 'V77 non-object safe defaults');
const lb77 = JSON.stringify(await (await worker.fetch(new Request('https://worker.test/leaderboard'), env)).json());
assert(!lb77.includes('v77') && !lb77.includes('swingStrength'), 'V77 leaderboard leaks no patterns state');


// ---- V78: Quant ML settings persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v78: {
  hidden: 12, epochs: 120, popSize: 40, generations: 20, mcPaths: 2500, mcHorizon: 180, wfFolds: 6, kellyFraction: 0.25, seed: 777,
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v78.hidden === 12 && saved.portfolio.v78.epochs === 120 && saved.portfolio.v78.popSize === 40, 'V78 NN/GA settings persist');
assert(saved.portfolio.v78.mcPaths === 2500 && saved.portfolio.v78.wfFolds === 6 && saved.portfolio.v78.kellyFraction === 0.25 && saved.portfolio.v78.seed === 777, 'V78 MC/walk-forward/Kelly/seed persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v78: { hidden: 99, epochs: 0, popSize: 999, generations: 99, mcPaths: 99999, mcHorizon: 9999, wfFolds: 99, kellyFraction: 0.9, seed: -5 } }), env);
saved = await r.json();
assert(saved.portfolio.v78.hidden === 16 && saved.portfolio.v78.popSize === 60 && saved.portfolio.v78.mcPaths === 5000 && saved.portfolio.v78.wfFolds === 8, 'V78 settings clamps');
assert(saved.portfolio.v78.kellyFraction === 0.5 && saved.portfolio.v78.seed === 1, 'V78 Kelly fraction whitelist + seed clamp');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v78: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v78.hidden === 8 && saved.portfolio.v78.mcPaths === 1000 && saved.portfolio.v78.kellyFraction === 0.5 && saved.portfolio.v78.seed === 42, 'V78 non-object safe defaults');
const lb78 = JSON.stringify(await (await worker.fetch(new Request('https://worker.test/leaderboard'), env)).json());
assert(!lb78.includes('v78') && !lb78.includes('kellyFraction'), 'V78 leaderboard leaks no quant state');


// ---- V79: DeFi Sim state persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v79: {
  chain: 'arbitrum', walletConnected: true, walletLabel: 'Paper wallet',
  walletAddress: '0xabcdef0123456789abcdef0123456789abcdef01', signedMessage: '0xsimabc',
  balances: { ethereum: { USDT: 7000, ETH: 1.5, FAKE: 99 }, solana: { USDT: 100, SOL: 7 } },
  poolPositions: [{ poolId: 'sol-usdt-farm', amountUsd: 400, enteredAt: 1000, lastClaimAt: 2000, rewardsClaimedUsd: 3 },
                  { poolId: 'fake-pool', amountUsd: 50 }, { poolId: 'eth-usdt-lp', amountUsd: -5 }],
  bridgeHistory: [{ ts: 3000, fromChain: 'ethereum', toChain: 'arbitrum', token: 'USDT', amount: 1000, received: 990, feeUsd: 2.6, gasUsd: 7.56 }],
  swapHistory: [{ ts: 4000, chain: 'ethereum', tokenIn: 'USDT', tokenOut: 'ETH', amountIn: 3000, amountOut: 0.99, feeUsd: 9, gasUsd: 4.2 }],
  sniper: { rarity: 'epic', maxPriceQex: 600, minPower: 70, watchIds: [5, 5, 777, 9999] },
  gasAlertGwei: 25, gasUpdatedAt: 5000,
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v79.chain === 'arbitrum' && saved.portfolio.v79.walletConnected === true && saved.portfolio.v79.walletLabel === 'Paper wallet', 'V79 simulated wallet persists');
assert(saved.portfolio.v79.balances.ethereum.USDT === 7000 && saved.portfolio.v79.balances.ethereum.ETH === 1.5 && saved.portfolio.v79.balances.solana.SOL === 7 && !('FAKE' in saved.portfolio.v79.balances.ethereum), 'V79 simulated balances persist, unknown tokens dropped');
assert(saved.portfolio.v79.balances.polygon.USDT === 500 && saved.portfolio.v79.balances.bnb.BNB === 1, 'V79 missing chains backfill simulated defaults');
assert(saved.portfolio.v79.poolPositions.length === 1 && saved.portfolio.v79.poolPositions[0].poolId === 'sol-usdt-farm' && saved.portfolio.v79.poolPositions[0].amountUsd === 400, 'V79 pool positions persist, fake/negative dropped');
assert(saved.portfolio.v79.bridgeHistory.length === 1 && saved.portfolio.v79.bridgeHistory[0].simulated === true && saved.portfolio.v79.swapHistory[0].tokenOut === 'ETH', 'V79 bridge/swap history persists as simulated');
assert(saved.portfolio.v79.sniper.rarity === 'epic' && JSON.stringify(saved.portfolio.v79.sniper.watchIds) === '[5,777]' && saved.portfolio.v79.gasAlertGwei === 25, 'V79 sniper + gas alert persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v79: {
  chain: 'mars', walletConnected: true, walletAddress: 'seed phrase here', walletLabel: 'x'.repeat(60),
  balances: { ethereum: { USDT: -100, ETH: 'lots' } },
  poolPositions: 'nope', bridgeHistory: [{ fromChain: 'mars', token: 'FAKE', amount: -1 }],
  sniper: { rarity: 'mythic', maxPriceQex: 1, minPower: 500, watchIds: 'nope' }, gasAlertGwei: 99999,
} }), env);
saved = await r.json();
assert(saved.portfolio.v79.chain === 'ethereum' && saved.portfolio.v79.walletConnected === false && saved.portfolio.v79.walletAddress === '' && saved.portfolio.v79.walletLabel.length === 24, 'V79 invalid wallet/chain guards (no seed phrases stored)');
assert(saved.portfolio.v79.balances.ethereum.USDT === 0 && saved.portfolio.v79.balances.ethereum.ETH === 0.5 && saved.portfolio.v79.poolPositions.length === 0, 'V79 balance clamps + invalid positions dropped');
assert(saved.portfolio.v79.bridgeHistory[0].fromChain === 'ethereum' && saved.portfolio.v79.bridgeHistory[0].token === 'USDT' && saved.portfolio.v79.bridgeHistory[0].amount === 0, 'V79 history entry sanitized');
assert(saved.portfolio.v79.sniper.rarity === 'rare' && saved.portfolio.v79.sniper.maxPriceQex === 10 && saved.portfolio.v79.sniper.minPower === 100 && saved.portfolio.v79.gasAlertGwei === 500, 'V79 sniper/gas clamps');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v79: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v79.balances.ethereum.USDT === 8000 && saved.portfolio.v79.walletConnected === false && saved.portfolio.v79.sniper.rarity === 'rare' && saved.portfolio.v79.gasAlertGwei === 30, 'V79 non-object safe defaults');
const lb79 = JSON.stringify(await (await worker.fetch(new Request('https://worker.test/leaderboard'), env)).json());
assert(!lb79.includes('v79') && !lb79.includes('Paper wallet') && !lb79.includes('0xabcdef'), 'V79 leaderboard leaks no DeFi/wallet state');

// ---- V80: AI Coach state persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v80: {
  customHabits: [{ id: 'no-late-trades', label: '⭐ No late trades' }, { id: 'plan', label: 'dupe' }, { id: 'BAD ID!', label: 'x' }],
  checks: { '2026-12-19': ['plan', 'risk', 'no-late-trades', 'fake'], 'not-a-date': ['plan'] },
  reviews: [{ date: '2026-12-19', grade: 'B', score: 78, pnl: 25.5, trades: 3, closed: 2, focus: 'Journal everything', ts: 123 }],
  benchmark: { btcStartPrice: 65000, startValue: 10000, startedAt: 456 },
  goal: 'Max 5 trades a day', exportCount: 2, lastExportAt: 789,
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v80.customHabits.length === 2 && saved.portfolio.v80.goal === 'Max 5 trades a day', 'V80 custom habits + goal persist (dupe base habit dropped)');
assert(JSON.stringify(saved.portfolio.v80.checks['2026-12-19']) === '["plan","risk","no-late-trades"]' && !saved.portfolio.v80.checks['not-a-date'], 'V80 habit checks persist, fake ids/dates dropped');
assert(saved.portfolio.v80.reviews.length === 1 && saved.portfolio.v80.reviews[0].grade === 'B' && saved.portfolio.v80.benchmark.btcStartPrice === 65000 && saved.portfolio.v80.exportCount === 2, 'V80 reviews + benchmark + export count persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v80: {
  customHabits: 'nope', checks: { '2026-12-19': 'plan' },
  reviews: [{ date: '2026-12-19', grade: 'Z', score: 999, pnl: 'lots', focus: 'x'.repeat(300) }, { date: 'bad', grade: 'A' }],
  benchmark: { btcStartPrice: -1, startValue: 0 }, goal: 'y'.repeat(300), exportCount: -5,
} }), env);
saved = await r.json();
assert(saved.portfolio.v80.customHabits.length === 0 && Object.keys(saved.portfolio.v80.checks).length === 0, 'V80 invalid habits/checks dropped');
assert(saved.portfolio.v80.reviews.length === 1 && saved.portfolio.v80.reviews[0].grade === 'C' && saved.portfolio.v80.reviews[0].score === 100 && saved.portfolio.v80.reviews[0].focus.length === 160, 'V80 review grade/score/focus clamps');
assert(saved.portfolio.v80.benchmark.btcStartPrice === 0 && saved.portfolio.v80.benchmark.startValue === 10000 && saved.portfolio.v80.goal.length === 120 && saved.portfolio.v80.exportCount === 0, 'V80 benchmark/goal/export clamps');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v80: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v80.reviews.length === 0 && saved.portfolio.v80.benchmark.startValue === 10000 && saved.portfolio.v80.exportCount === 0, 'V80 non-object safe defaults');
const lb80 = JSON.stringify(await (await worker.fetch(new Request('https://worker.test/leaderboard'), env)).json());
assert(!lb80.includes('v80') && !lb80.includes('Max 5 trades') && !lb80.includes('Journal everything'), 'V80 leaderboard leaks no coach state');

// ---- V81: accessibility/bottom-nav/FAQ prefs persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v81: { largeText: true, reduceMotion: true, highContrast: false, bottomNav: false, faqOpen: ['offline','fake','offline','qex'], helpSeenAt: 123, offlineEvents: 3 } }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v81.largeText === true && saved.portfolio.v81.bottomNav === false, 'V81 a11y prefs persist');
assert(JSON.stringify(saved.portfolio.v81.faqOpen) === '["offline","qex"]' && saved.portfolio.v81.offlineEvents === 3, 'V81 faq whitelist/dedupe persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v81: { largeText: 'yes', faqOpen: 'nope', offlineEvents: 99999, helpSeenAt: -5 } }), env);
saved = await r.json();
assert(saved.portfolio.v81.largeText === false && saved.portfolio.v81.bottomNav === true && saved.portfolio.v81.faqOpen.length === 0 && saved.portfolio.v81.offlineEvents === 10000 && saved.portfolio.v81.helpSeenAt === 0, 'V81 invalid/clamp sanitize');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v81: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v81.bottomNav === true && saved.portfolio.v81.offlineEvents === 0, 'V81 non-object safe defaults');
const lb81 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb81.includes('v81') && !lb81.includes('faqOpen'), 'V81 leaderboard leaks no a11y state');

// ---- V82: indicator overlay prefs persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v82: { overlays: ['ema', 'ichimoku', 'vwap', 'fake', 'ema'], oscillator: 'cci' } }), env);
saved = await r.json();
assert(r.status === 200 && JSON.stringify(saved.portfolio.v82.overlays) === '["ema","ichimoku","vwap"]' && saved.portfolio.v82.oscillator === 'cci', 'V82 overlays whitelist/dedupe persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v82: { overlays: 'ema', oscillator: 'nope' } }), env);
saved = await r.json();
assert(saved.portfolio.v82.overlays.length === 0 && saved.portfolio.v82.oscillator === 'stochastic', 'V82 invalid overlays/oscillator sanitize');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v82: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v82.overlays.length === 0 && saved.portfolio.v82.oscillator === 'stochastic', 'V82 non-object safe defaults');
const lb82 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb82.includes('v82') && !lb82.includes('overlays'), 'V82 leaderboard leaks no indicator state');

// ---- V83: order-flow settings, spread history, execution snapshots persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v83: {
  depthLevels: 99, tradeWindow: 1, orderUsd: 5, side: 'SELL', feeBps: 9999,
  spreadHistory: [
    { symbol: 'BTCUSDT', ts: 10000, bid: 99, ask: 101, mid: 100, spread: 2, spreadBps: 200 },
    { symbol: 'FAKEUSDT', ts: 11000, bid: 1, ask: 2, mid: 1.5, spread: 1, spreadBps: 6666 },
  ],
  executions: [
    { id: 'exec-t1', tradeId: 't1', ts: 20000, symbol: 'BTCUSDT', side: 'BUY', source: 'manual', notional: 150, arrivalMid: 100, fillPrice: 101, bestBid: 99, bestAsk: 101, spreadBps: 200, shortfallBps: 100, estimatedSlippageBps: 132, feeBps: 10, totalCostBps: 110, estimatedCostUsd: 1.65, bookFillPct: 100 },
    { id: 'exec-fake', tradeId: 'fake', ts: 21000, symbol: 'FAKEUSDT', side: 'BUY', source: 'manual', notional: 10 },
  ],
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v83.depthLevels === 20 && saved.portfolio.v83.tradeWindow === 5 && saved.portfolio.v83.orderUsd === 10 && saved.portfolio.v83.side === 'SELL' && saved.portfolio.v83.feeBps === 1000, 'V83 settings clamps persist');
assert(saved.portfolio.v83.spreadHistory.length === 1 && saved.portfolio.v83.spreadHistory[0].spreadBps === 200 && saved.portfolio.v83.executions.length === 1 && saved.portfolio.v83.executions[0].totalCostBps === 110, 'V83 spread/execution persist, invalid symbols dropped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v83: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v83.depthLevels === 10 && saved.portfolio.v83.tradeWindow === 60 && saved.portfolio.v83.spreadHistory.length === 0 && saved.portfolio.v83.executions.length === 0, 'V83 non-object safe defaults');
const lb83 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb83.includes('v83') && !lb83.includes('spreadHistory') && !lb83.includes('executions'), 'V83 leaderboard leaks no order-flow state');


// ---- V84: market-structure settings + pairs log persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v84: {
  lookback: 9999, swingStrength: 99, pairA: 'ETHUSDT', pairB: 'ETHUSDT', zEntry: 99, zExit: -1, zStop: 99,
  pairBudget: 5, feeBps: 9999, mrZ: 0, breakoutLookback: 999,
  pairsLog: [
    { ts: 10000, pairA: 'BTCUSDT', pairB: 'ETHUSDT', trades: 3, pnl: 12.5, winRate: 66.7, budget: 1000 },
    { ts: 11000, pairA: 'FAKEUSDT', pairB: 'ETHUSDT', trades: 1, pnl: 1, winRate: 100, budget: 10 },
    { ts: 12000, pairA: 'BTCUSDT', pairB: 'BTCUSDT', trades: 1, pnl: 1, winRate: 100, budget: 10 },
  ],
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v84.lookback === 500 && saved.portfolio.v84.swingStrength === 5 && saved.portfolio.v84.zEntry === 5 && saved.portfolio.v84.zExit === 0 && saved.portfolio.v84.pairBudget === 10 && saved.portfolio.v84.feeBps === 1000 && saved.portfolio.v84.mrZ === 0.5 && saved.portfolio.v84.breakoutLookback === 100, 'V84 settings clamps persist');
assert(saved.portfolio.v84.pairA === 'ETHUSDT' && saved.portfolio.v84.pairB !== 'ETHUSDT', 'V84 pair forced distinct');
assert(saved.portfolio.v84.pairsLog.length === 1 && saved.portfolio.v84.pairsLog[0].pnl === 12.5, 'V84 pairs log persist, invalid/same-symbol dropped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v84: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v84.lookback === 100 && saved.portfolio.v84.pairA === 'BTCUSDT' && saved.portfolio.v84.pairB === 'ETHUSDT' && saved.portfolio.v84.pairsLog.length === 0, 'V84 non-object safe defaults');
const lb84 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb84.includes('v84') && !lb84.includes('pairsLog'), 'V84 leaderboard leaks no structure state');



// ---- V85: options settings + simulation log persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v85: {
  symbol: 'ETHUSDT', days: 9999, volPct: 999, ratePct: 99, strikePct: 999, skew: 99, curvature: 99,
  contracts: 0, ivType: 'put', ivMarketPrice: -5, straddleSide: 'short',
  strangleWidthPct: 999, condorWidthPct: 999, condorWingPct: 0, hedgeSteps: 999, hedgeMovePct: 999, feeBps: 9999,
  log: [
    { ts: 10000, symbol: 'BTCUSDT', strategy: 'iron condor', netDebit: -2, maxLoss: 8, maxProfit: 2, breakevenLow: 88, breakevenHigh: 112 },
    { ts: 11000, symbol: 'FAKEUSDT', strategy: 'iron condor', netDebit: -2 },
    { ts: 12000, symbol: 'BTCUSDT', strategy: 'naked short', netDebit: -2 },
    { ts: 13000, symbol: 'ETHUSDT', strategy: 'short straddle', netDebit: -12, maxLoss: null, maxProfit: 12, breakevenLow: 88, breakevenHigh: 112 },
  ],
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v85.symbol === 'ETHUSDT' && saved.portfolio.v85.days === 365 && saved.portfolio.v85.volPct === 300 && saved.portfolio.v85.ratePct === 20 && saved.portfolio.v85.strikePct === 150 && saved.portfolio.v85.skew === 2 && saved.portfolio.v85.curvature === 5 && saved.portfolio.v85.contracts === 0.0001, 'V85 settings clamps persist');
assert(saved.portfolio.v85.ivType === 'put' && saved.portfolio.v85.ivMarketPrice === 0 && saved.portfolio.v85.straddleSide === 'short' && saved.portfolio.v85.strangleWidthPct === 50 && saved.portfolio.v85.condorWidthPct === 40 && saved.portfolio.v85.condorWingPct === 1 && saved.portfolio.v85.hedgeSteps === 50 && saved.portfolio.v85.hedgeMovePct === 20 && saved.portfolio.v85.feeBps === 1000, 'V85 strategy/hedge clamps persist');
assert(saved.portfolio.v85.log.length === 2 && saved.portfolio.v85.log[0].strategy === 'iron condor' && saved.portfolio.v85.log[1].maxLoss === null, 'V85 log persist, invalid symbol/strategy dropped, unlimited null kept');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v85: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v85.symbol === 'BTCUSDT' && saved.portfolio.v85.days === 30 && saved.portfolio.v85.volPct === 60 && saved.portfolio.v85.log.length === 0, 'V85 non-object safe defaults');
const lb85 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb85.includes('v85') && !lb85.includes('iron condor'), 'V85 leaderboard leaks no options state');



// ---- V86: portfolio risk settings + snapshot log persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v86: {
  lookback: 9999, confidence: 93, horizonDays: 99, riskFreePct: 99, tau: 99,
  viewSymbol: 'FAKEUSDT', viewReturnPct: 999, viewConfidence: 0, maxWeightPct: 1, frontierPoints: 999,
  log: [
    { ts: 10000, confidence: 95, varPct: 2.4, cvarPct: 10, value: 10000, scenario: 'crypto-crash', stressPnlPct: -34 },
    { ts: 11000, confidence: 99, varPct: 5, cvarPct: 12, value: 10000, scenario: 'moon', stressPnlPct: 50 },
    { ts: 12000, confidence: 99, varPct: null, cvarPct: null, value: 8000, scenario: 'vol-spike', stressPnlPct: -8.5 },
  ],
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v86.lookback === 500 && saved.portfolio.v86.confidence === 95 && saved.portfolio.v86.horizonDays === 30 && saved.portfolio.v86.riskFreePct === 20 && saved.portfolio.v86.tau === 1, 'V86 risk settings clamps persist');
assert(saved.portfolio.v86.viewSymbol === 'BTCUSDT' && saved.portfolio.v86.viewReturnPct === 300 && saved.portfolio.v86.viewConfidence === 1 && saved.portfolio.v86.maxWeightPct === 15 && saved.portfolio.v86.frontierPoints === 40, 'V86 BL/frontier clamps persist');
assert(saved.portfolio.v86.log.length === 2 && saved.portfolio.v86.log[0].scenario === 'crypto-crash' && saved.portfolio.v86.log[1].varPct === null, 'V86 risk log persist, invalid scenario dropped, null kept');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v86: { confidence: 99, viewSymbol: 'ETHUSDT' } }), env);
saved = await r.json();
assert(saved.portfolio.v86.confidence === 99 && saved.portfolio.v86.viewSymbol === 'ETHUSDT', 'V86 valid confidence/view symbol persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v86: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v86.lookback === 120 && saved.portfolio.v86.confidence === 95 && saved.portfolio.v86.log.length === 0, 'V86 non-object safe defaults');
const lb86 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb86.includes('v86') && !lb86.includes('crypto-crash'), 'V86 leaderboard leaks no portfolio-risk state');
const health86 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health86.ok === true && health86.version === 'V134', 'V87 health version (via V86 block)');



// ---- V87: backtest lab settings + snapshot log persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v87: {
  symbol: 'ETHUSDT', folds: 99, mode: 'rolling', feeBps: 9999, slippageBps: -5,
  clusterK: 99, seasonBy: 'hour',
  log: [
    { ts: 10000, symbol: 'BTCUSDT', score: 150, verdict: 'high', oosPnlPct: -3.5, bestStopLoss: 1.5, bestTakeProfit: 4 },
    { ts: 11000, symbol: 'FAKEUSDT', score: 10, verdict: 'low', oosPnlPct: 5 },
    { ts: 12000, symbol: 'BTCUSDT', score: 10, verdict: 'moon', oosPnlPct: 5 },
    { ts: 13000, symbol: 'ETHUSDT', score: 20, verdict: 'low', oosPnlPct: null, bestStopLoss: 2, bestTakeProfit: 6 },
  ],
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v87.symbol === 'ETHUSDT' && saved.portfolio.v87.folds === 8 && saved.portfolio.v87.mode === 'rolling' && saved.portfolio.v87.feeBps === 1000 && saved.portfolio.v87.slippageBps === 0, 'V87 lab settings clamps persist');
assert(saved.portfolio.v87.clusterK === 6 && saved.portfolio.v87.seasonBy === 'hour', 'V87 cluster/seasonality settings persist');
assert(saved.portfolio.v87.log.length === 2 && saved.portfolio.v87.log[0].score === 100 && saved.portfolio.v87.log[1].oosPnlPct === null, 'V87 lab log persist, invalid symbol/verdict dropped, null kept');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v87: { folds: 3, seasonBy: 'month' } }), env);
saved = await r.json();
assert(saved.portfolio.v87.folds === 3 && saved.portfolio.v87.seasonBy === 'month' && saved.portfolio.v87.symbol === 'BTCUSDT', 'V87 valid folds/season persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v87: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v87.folds === 4 && saved.portfolio.v87.mode === 'anchored' && saved.portfolio.v87.log.length === 0, 'V87 non-object safe defaults');
const lb87 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb87.includes('v87') && !lb87.includes('overfit'), 'V87 leaderboard leaks no backtest-lab state');
const health87 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health87.ok === true && health87.version === 'V134', 'V87 health version');



// ---- V88: macro desk settings + snapshot log persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v88: {
  region: 'EU', scenario: 'dovish', summaryCount: 99, earningsDays: 999, seed: 0,
  log: [
    { ts: 10000, region: 'US', scenario: 'base', macroScore: 150, regime: 'Expansion', cpi: 2.8, spread2s10sBps: 42 },
    { ts: 11000, region: 'XX', scenario: 'base', macroScore: 50, regime: 'Expansion', cpi: 2, spread2s10sBps: 0 },
    { ts: 12000, region: 'US', scenario: 'base', macroScore: 50, regime: 'moon', cpi: 2, spread2s10sBps: 0 },
    { ts: 13000, region: 'JP', scenario: 'stagflation', macroScore: 31, regime: 'Contraction risk', cpi: 4.5, spread2s10sBps: -55 },
  ],
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v88.region === 'EU' && saved.portfolio.v88.scenario === 'dovish' && saved.portfolio.v88.summaryCount === 10 && saved.portfolio.v88.earningsDays === 90 && saved.portfolio.v88.seed === 1, 'V88 macro settings clamps persist');
assert(saved.portfolio.v88.log.length === 2 && saved.portfolio.v88.log[0].macroScore === 100 && saved.portfolio.v88.log[1].regime === 'Contraction risk' && saved.portfolio.v88.log[1].spread2s10sBps === -55, 'V88 macro log persist, invalid region/regime dropped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v88: { region: 'CN', scenario: 'hawkish', summaryCount: 3 } }), env);
saved = await r.json();
assert(saved.portfolio.v88.region === 'CN' && saved.portfolio.v88.scenario === 'hawkish' && saved.portfolio.v88.summaryCount === 3, 'V88 valid region/scenario persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v88: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v88.region === 'US' && saved.portfolio.v88.scenario === 'base' && saved.portfolio.v88.log.length === 0, 'V88 non-object safe defaults');
const lb88 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb88.includes('v88') && !lb88.includes('Contraction risk'), 'V88 leaderboard leaks no macro state');
const health88 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health88.ok === true && health88.version === 'V134', 'V88 health version');



// ---- V89: social buzz desk settings + snapshot log persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v89: {
  platform: 'telegram', riskFilter: 'high', minScore: 250, seed: 0, focus: 'MOONCAT',
  log: [
    { ts: 10000, platform: 'x', sentimentScore: 250, memeCount: 5, airdropCount: 2, presaleCount: 3, highRiskCount: 4 },
    { ts: 11000, platform: 'moon', sentimentScore: 0, memeCount: 1, airdropCount: 1, presaleCount: 1, highRiskCount: 1 },
    { ts: 12000, platform: 'reddit', sentimentScore: -42, memeCount: 12, airdropCount: 4, presaleCount: 5, highRiskCount: 9 },
  ],
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v89.platform === 'telegram' && saved.portfolio.v89.riskFilter === 'high' && saved.portfolio.v89.minScore === 100 && saved.portfolio.v89.seed === 1 && saved.portfolio.v89.focus === 'MOONCAT', 'V89 buzz settings clamps persist');
assert(saved.portfolio.v89.log.length === 2 && saved.portfolio.v89.log[0].sentimentScore === 100 && saved.portfolio.v89.log[1].platform === 'reddit' && saved.portfolio.v89.log[1].highRiskCount === 9, 'V89 buzz log persist, invalid platform dropped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v89: { platform: 'youtube', riskFilter: 'extreme', minScore: 35, focus: 'BTC' } }), env);
saved = await r.json();
assert(saved.portfolio.v89.platform === 'youtube' && saved.portfolio.v89.riskFilter === 'extreme' && saved.portfolio.v89.minScore === 35 && saved.portfolio.v89.focus === 'SIMDOGE', 'V89 valid settings persist, invalid focus reset');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v89: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v89.platform === 'all' && saved.portfolio.v89.riskFilter === 'all' && saved.portfolio.v89.log.length === 0, 'V89 non-object safe defaults');
const lb89 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb89.includes('v89') && !lb89.includes('MOONCAT'), 'V89 leaderboard leaks no buzz state');
const health89 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health89.ok === true && health89.version === 'V134', 'V89 health version');




// ---- V90: wealth planner settings + snapshot log persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v90: {
  profile: 'growth', capital: 50, monthly: 500, years: 99, returnPct: 99, inflationPct: 3, taxRatePct: 99, goal: 500000, seed: 0,
  log: [
    { ts: 10000, profile: 'growth', capital: 10000, retirementFv: 200000, goalPct: 80, taxSaved: 230, dividendIncome: 400, bondIncome: 424, rentCashflow: -50 },
    { ts: 11000, profile: 'moon', capital: 1, retirementFv: 1, goalPct: 1, taxSaved: 1, dividendIncome: 1, bondIncome: 1, rentCashflow: 1 },
  ],
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v90.profile === 'growth' && saved.portfolio.v90.capital === 100 && saved.portfolio.v90.years === 50 && saved.portfolio.v90.returnPct === 20 && saved.portfolio.v90.taxRatePct === 60 && saved.portfolio.v90.seed === 1, 'V90 wealth settings clamps persist');
assert(saved.portfolio.v90.log.length === 1 && saved.portfolio.v90.log[0].taxSaved === 230 && saved.portfolio.v90.log[0].rentCashflow === -50, 'V90 wealth log persist, invalid profile dropped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v90: { profile: 'moon', capital: 20000, monthly: 100, years: 10, goal: 100000 } }), env);
saved = await r.json();
assert(saved.portfolio.v90.profile === 'balanced' && saved.portfolio.v90.capital === 20000 && saved.portfolio.v90.years === 10, 'V90 valid settings persist, invalid profile reset');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v90: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v90.profile === 'balanced' && saved.portfolio.v90.capital === 10000 && saved.portfolio.v90.log.length === 0, 'V90 non-object safe defaults');
const lb90 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb90.includes('v90') && !lb90.includes('retirementFv'), 'V90 leaderboard leaks no wealth state');
const health90 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health90.ok === true && health90.version === 'V134', 'V90 health version');


// ---- V91: game center state persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v91: {
  symbol: 'ETHUSDT', seed: 0, chips: 1234, round: 5, wins: 3, losses: 2, streak: 2, bestStreak: 4,
  battleRound: 4, battleWins: 2, battleLosses: 1, battleDraws: 1, playerScore: 30, aiScore: 20,
  dayKey: '2026-12-19', daily: { game: 9999, battle: 2, spin: 99, treasure: 5, win: 3 },
  claimedChallenges: ['2026-12-19:play-game', 'bogus'],
  lastSpinDay: '2026-12-19', spinCount: 7, lastSpinReward: 50,
  huntDay: '2026-12-19', dug: [1, 1, 99, 7], found: [7, 7, 8, 9, 10], attempts: 99,
  seasonId: '2026-12', seasonScore: 120, claimedSeasons: ['2026-12', 'nope'],
  log: [
    { ts: 10000, kind: 'spin', points: 50, score: 120 },
    { ts: 11000, kind: 'moon', points: 1, score: 1 },
    { ts: 12000, kind: 'treasure', points: 100, score: 130 },
  ],
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v91.symbol === 'ETHUSDT' && saved.portfolio.v91.seed === 1 && saved.portfolio.v91.chips === 1234 && saved.portfolio.v91.wins === 3 && saved.portfolio.v91.playerScore === 30, 'V91 game state persist + seed clamp');
assert(saved.portfolio.v91.daily.game === 1000 && saved.portfolio.v91.daily.spin === 10 && saved.portfolio.v91.claimedChallenges.length === 1 && saved.portfolio.v91.lastSpinReward === 50, 'V91 daily counters clamp, invalid claim dropped');
assert(saved.portfolio.v91.dug.join() === '1,7' && saved.portfolio.v91.found.length === 3 && saved.portfolio.v91.attempts === 8 && saved.portfolio.v91.seasonScore === 120 && saved.portfolio.v91.claimedSeasons.length === 1, 'V91 treasure/season persist, invalid dropped');
assert(saved.portfolio.v91.log.length === 2 && saved.portfolio.v91.log[0].kind === 'spin' && saved.portfolio.v91.log[1].kind === 'treasure', 'V91 game log persist, invalid kind dropped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v91: { symbol: 'MOON', chips: -5, dayKey: '19-12-2026', seasonId: 'Dec' } }), env);
saved = await r.json();
assert(saved.portfolio.v91.symbol === 'BTCUSDT' && saved.portfolio.v91.chips === 0 && saved.portfolio.v91.dayKey === '' && saved.portfolio.v91.seasonId === '', 'V91 invalid symbol/day/season reset');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v91: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v91.chips === 1000 && saved.portfolio.v91.seed === 91 && saved.portfolio.v91.log.length === 0, 'V91 non-object safe defaults');
const lb91 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb91.includes('v91') && !lb91.includes('claimedChallenges'), 'V91 leaderboard leaks no game state');
const health91 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health91.ok === true && health91.version === 'V134', 'V91 health version');


// ---- V92: NFT Lab state persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v92: {
  seed: 0,
  avatar: { prompt: 'golden robot', style: 'gold', seed: 7, name: 'Piston Mechanic #697', generatedAt: 123 },
  fused: [
    { id: 'F1', parents: [2, 6], rarity: 'rare', power: 50, traits: { tool: 'Welder', aura: 'Spark Ring' }, createdAt: 5 },
    { id: 'bad', parents: [2, 2], rarity: 'rare', power: 50 },
    { id: 'F2', parents: [35, 59], rarity: 'mythic', power: 999, traits: {}, createdAt: 6 },
  ],
  fusionCount: 3,
  staked: [
    { tokenId: 35, stakedAt: 1000, lastClaimAt: 2000, claimedQex: 57.48 },
    { tokenId: 35, stakedAt: 1000, lastClaimAt: 2000, claimedQex: 1 },
    { tokenId: 999, stakedAt: 1000 },
  ],
  totalStakedClaimed: 57.48,
  reminders: ['2026-12-20', 'bogus', '2026-12-20'],
  log: [
    { ts: 10000, kind: 'fusion', points: -150 },
    { ts: 11000, kind: 'moon', points: 1 },
    { ts: 12000, kind: 'claim', points: 57.48 },
  ],
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v92.seed === 1 && saved.portfolio.v92.avatar.style === 'gold' && saved.portfolio.v92.avatar.name === 'Piston Mechanic #697', 'V92 avatar persist + seed clamp');
assert(saved.portfolio.v92.fused.length === 2 && saved.portfolio.v92.fused[0].id === 'F1' && saved.portfolio.v92.fused[0].traits.tool === 'Welder' && saved.portfolio.v92.fusionCount === 3, 'V92 fused persist, same-parent dropped');
assert(saved.portfolio.v92.fused[1].rarity === 'common' && saved.portfolio.v92.fused[1].power === 100, 'V92 fused invalid rarity reset + power clamp');
assert(saved.portfolio.v92.staked.length === 1 && saved.portfolio.v92.staked[0].tokenId === 35 && saved.portfolio.v92.staked[0].claimedQex === 57.48 && saved.portfolio.v92.totalStakedClaimed === 57.48, 'V92 staked persist, duplicate/invalid dropped');
assert(saved.portfolio.v92.reminders.join() === '2026-12-20' && saved.portfolio.v92.log.length === 2 && saved.portfolio.v92.log[1].kind === 'claim', 'V92 reminders/log persist, invalid dropped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v92: { avatar: { style: 'bogus', seed: 0 }, fused: 'nope', staked: 'nope' } }), env);
saved = await r.json();
assert(saved.portfolio.v92.avatar.style === 'mechanic' && saved.portfolio.v92.avatar.seed === 1 && saved.portfolio.v92.fused.length === 0 && saved.portfolio.v92.staked.length === 0, 'V92 invalid avatar/fused/staked reset');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v92: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v92.seed === 92 && saved.portfolio.v92.avatar.style === 'mechanic' && saved.portfolio.v92.log.length === 0, 'V92 non-object safe defaults');
const lb92 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb92.includes('v92') && !lb92.includes('totalStakedClaimed'), 'V92 leaderboard leaks no NFT Lab state');
const health92 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health92.ok === true && health92.version === 'V134', 'V92 health version');

// ---- V93: automation center state persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v93: {
  seed: 0,
  voice: { lang: 'ar-MA', rate: 9, autoSpeak: false, log: [{ ts: 1, kind: 'heard', text: 'price of BTC' }, { ts: 2, kind: 'bogus', text: 'x' }] },
  report: { auto: true, hour: 99, lastDay: '2026-12-19', history: [{ dateKey: '2026-12-19', mood: 'risk-on', summary: 'Daily summary', ts: 5 }, { dateKey: 'bad', summary: 'x' }] },
  smartAlerts: [
    { id: 'a1', name: 'BTC dip', symbol: 'BTCUSDT', metric: 'rsi', op: '<', threshold: 35, metric2: 'change', op2: '>', threshold2: 2, combine: 'AND', channel: 'telegram', cooldownMin: 0, repeat: 'once', enabled: true, createdAt: 7 },
    { id: 'a1', symbol: 'ETHUSDT', metric: 'price', op: '>', threshold: 1 },
    { id: 'a2', symbol: 'NOPE', metric: 'rsi', op: '<', threshold: 1 },
  ],
  alertLog: [{ ts: 10, kind: 'fired', text: 'alert fired' }, { ts: 11, kind: 'moon', text: 'x' }],
  rules: [
    { id: 'r1', name: 'Dip buy', trigger: 'rsi', symbol: 'BTCUSDT', op: '<', threshold: 35, action: 'paper_buy', amount: 99999, cooldownMin: 60, maxPerDay: 0, enabled: true, createdAt: 8 },
    { id: 'r2', trigger: 'bogus', action: 'notify' },
    { id: 'r3', trigger: 'daily_time', time: '25:99', action: 'report' },
  ],
  ruleLog: [{ ts: 12, kind: 'blocked', text: 'emergency stop' }],
  webhook: { url: 'https://example.com/hook', event: 'bogus', log: [{ ts: 13, event: 'quant.alert', status: 200, latencyMs: 50, host: 'example.com' }] },
  telegram: { botName: 'QuantExtremeBot', chat: [{ ts: 14, from: 'user', text: '/start' }, { ts: 15, from: 'hacker', text: 'x' }] },
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v93.seed === 1 && saved.portfolio.v93.voice.lang === 'ar-MA' && saved.portfolio.v93.voice.rate === 2 && saved.portfolio.v93.voice.log.length === 1, 'V93 voice persist + clamps');
assert(saved.portfolio.v93.report.hour === 23 && saved.portfolio.v93.report.lastDay === '2026-12-19' && saved.portfolio.v93.report.history.length === 1, 'V93 report persist, invalid history dropped');
assert(saved.portfolio.v93.smartAlerts.length === 1 && saved.portfolio.v93.smartAlerts[0].channel === 'telegram' && saved.portfolio.v93.smartAlerts[0].cooldownMin === 1 && saved.portfolio.v93.alertLog.length === 1, 'V93 smart alerts persist, dupe/invalid dropped');
assert(saved.portfolio.v93.rules.length === 2 && saved.portfolio.v93.rules[0].amount === 1000 && saved.portfolio.v93.rules[0].maxPerDay === 1 && saved.portfolio.v93.rules[1].time === '08:00', 'V93 rules persist, amount cap + time reset');
assert(saved.portfolio.v93.webhook.event === 'alert' && saved.portfolio.v93.webhook.log.length === 1 && saved.portfolio.v93.telegram.chat.length === 1, 'V93 webhook/telegram persist, invalid dropped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v93: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v93.seed === 93 && saved.portfolio.v93.voice.lang === 'en-US' && saved.portfolio.v93.smartAlerts.length === 0 && saved.portfolio.v93.rules.length === 0, 'V93 non-object safe defaults');
const lb93 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb93.includes('v93') && !lb93.includes('smartAlerts') && !lb93.includes('QuantExtremeBot'), 'V93 leaderboard leaks no automation state');
const health93 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health93.ok === true && health93.version === 'V134', 'V93 health version');

// ---- V94: global settings state persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v94: {
  seed: 0, lang: 'fr', rtlMode: 'on', currency: 'MAD', rates: { EUR: 99, MAD: 9.85 },
  timezone: 'Africa/Casablanca', refreshSec: 15, pauseHidden: false, autoBackup: true,
  backupSlots: [
    { id: 'bk-1', name: 'Before test', ts: 1000, size: 12345, hash: 'abc123', trades: 7, cash: 9000 },
    { id: 'bk-1', name: 'Dupe', ts: 2000 },
    { id: '', name: 'Bad' },
  ],
  log: [{ ts: 10, kind: 'backup', text: 'created' }, { ts: 11, kind: 'moon', text: 'x' }],
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v94.seed === 1 && saved.portfolio.v94.lang === 'fr' && saved.portfolio.v94.rtlMode === 'off', 'V94 lang/rtl persist + seed clamp');
assert(saved.portfolio.v94.currency === 'MAD' && saved.portfolio.v94.rates.EUR === 5 && saved.portfolio.v94.rates.MAD === 9.85, 'V94 currency/rates persist + clamp');
assert(saved.portfolio.v94.timezone === 'Africa/Casablanca' && saved.portfolio.v94.refreshSec === 15 && saved.portfolio.v94.pauseHidden === false && saved.portfolio.v94.autoBackup === true, 'V94 timezone/refresh/flags persist');
assert(saved.portfolio.v94.backupSlots.length === 1 && saved.portfolio.v94.backupSlots[0].name === 'Before test' && saved.portfolio.v94.backupSlots[0].trades === 7 && saved.portfolio.v94.log.length === 1, 'V94 backup slots persist, dupe/invalid dropped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v94: { lang: 'xx', currency: 'GBP', timezone: 'Bogus/Zone', refreshSec: 45, backupSlots: 'nope' } }), env);
saved = await r.json();
assert(saved.portfolio.v94.lang === 'en' && saved.portfolio.v94.currency === 'USD' && saved.portfolio.v94.timezone === 'auto' && saved.portfolio.v94.refreshSec === 30 && saved.portfolio.v94.backupSlots.length === 0, 'V94 invalid values reset to safe defaults');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v94: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v94.seed === 94 && saved.portfolio.v94.lang === 'en' && saved.portfolio.v94.currency === 'USD', 'V94 non-object safe defaults');
const lb94 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb94.includes('v94') && !lb94.includes('backupSlots') && !lb94.includes('Africa/Casablanca'), 'V94 leaderboard leaks no global settings');
const health94 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health94.ok === true && health94.version === 'V134', 'V94 health version');


// ---- V95: polish state persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v95: { seed: 0, query: 'robot', filter: 'recent', auditRuns: 3, lastAuditAt: 123, log: [{ ts: 1, kind: 'audit', text: 'ok' }, { ts: 2, kind: 'moon', text: 'x' }] } }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v95.seed === 1 && saved.portfolio.v95.query === 'robot' && saved.portfolio.v95.filter === 'recent', 'V95 changelog prefs persist + seed clamp');
assert(saved.portfolio.v95.auditRuns === 3 && saved.portfolio.v95.lastAuditAt === 123 && saved.portfolio.v95.log.length === 1, 'V95 audit runs/log persist, invalid kind dropped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v95: { seed: 'x', query: 42, filter: 'bogus', auditRuns: -9, log: 'nope' } }), env);
saved = await r.json();
assert(saved.portfolio.v95.seed === 95 && saved.portfolio.v95.query === '' && saved.portfolio.v95.filter === 'all' && saved.portfolio.v95.auditRuns === 0, 'V95 invalid values reset to safe defaults');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v95: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v95.seed === 95 && saved.portfolio.v95.filter === 'all', 'V95 non-object safe defaults');
const lb95 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb95.includes('v95') && !lb95.includes('auditRuns'), 'V95 leaderboard leaks no polish state');
const health95 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health95.ok === true && health95.version === 'V134', 'V95 health version');

// ---- V96: copilot/workspace state persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v96: {
  seed: 0, copilotOpen: true,
  copilotLog: [{ ts: 1, role: 'user', text: 'hi' }, { ts: 2, role: 'hacker', text: 'x' }],
  favorites: ['trade', 'trade', 'bogus', 'copilot'], layout: 'focus', density: 'compact',
  layouts: [
    { id: 'a', name: 'Desk', view: 'trade', layout: 'trader', density: 'compact', ts: 1 },
    { id: 'b', name: 'desk', view: 'bots', layout: 'classic', density: 'comfortable', ts: 2 },
    { id: 'c', name: '', view: 'bots' },
  ],
  recent: [{ view: 'copilot', ts: 5 }, { view: 'bogus', ts: 6 }],
  searchQuery: 'btc', searchScope: 'coins', timelineFilter: 'robot', shortcutsSeen: true,
  log: [{ ts: 1, kind: 'layout', text: 'ok' }, { ts: 2, kind: 'moon', text: 'x' }],
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v96.seed === 1 && saved.portfolio.v96.copilotOpen === true && saved.portfolio.v96.copilotLog.length === 1, 'V96 copilot persist + seed clamp');
assert(saved.portfolio.v96.favorites.join() === 'trade,copilot' && saved.portfolio.v96.layout === 'focus' && saved.portfolio.v96.density === 'compact', 'V96 favorites/layout/density persist');
assert(saved.portfolio.v96.layouts.length === 1 && saved.portfolio.v96.layouts[0].view === 'trade' && saved.portfolio.v96.recent.length === 1, 'V96 layouts dedupe + recent persist');
assert(saved.portfolio.v96.searchScope === 'coins' && saved.portfolio.v96.timelineFilter === 'robot' && saved.portfolio.v96.shortcutsSeen === true && saved.portfolio.v96.log.length === 1, 'V96 search/timeline/shortcuts/log persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v96: { layout: 'bogus', density: 'wide', favorites: 'nope', searchScope: 'moon', timelineFilter: 'moon' } }), env);
saved = await r.json();
assert(saved.portfolio.v96.layout === 'classic' && saved.portfolio.v96.density === 'comfortable' && saved.portfolio.v96.favorites.length === 3 && saved.portfolio.v96.searchScope === 'all', 'V96 invalid values reset to safe defaults');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v96: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v96.seed === 96 && saved.portfolio.v96.layout === 'classic' && saved.portfolio.v96.favorites.length === 3, 'V96 non-object safe defaults');
const lb96 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb96.includes('v96') && !lb96.includes('copilotLog') && !lb96.includes('favorites'), 'V96 leaderboard leaks no workspace state');
const health96 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health96.ok === true && health96.version === 'V134', 'V96 health version');



// ---- V97: studio state persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v97: {
  seed: 0, tvSymbol: 'ETHUSDT', tvInterval: '9x', tvLayout: 'quad', tvRotateSec: 999, tvAutoRotate: true,
  deck: 'risk', slideIndex: 99, presAuto: true, shotTheme: 'light', shotShowBalance: false,
  embedType: 'chart', embedSymbol: 'SOLUSDT', embedWidth: 10, embedHeight: 99999, embedTheme: 'light',
  apiEndpoint: 'signal', apiSymbol: 'BNBUSDT',
  apiLog: [{ ts: 1, endpoint: 'health', symbol: 'BTCUSDT', status: 200 }, { ts: 2, endpoint: 'hack', status: 200 }],
  docsSection: 'safety', docsQuery: 'embed',
  log: [{ ts: 1, kind: 'tv', text: 'ok' }, { ts: 2, kind: 'moon', text: 'x' }],
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v97.seed === 1 && saved.portfolio.v97.tvSymbol === 'ETHUSDT' && saved.portfolio.v97.tvInterval === '1h' && saved.portfolio.v97.tvLayout === 'quad' && saved.portfolio.v97.tvRotateSec === 120, 'V97 TV persist + clamps');
assert(saved.portfolio.v97.deck === 'risk' && saved.portfolio.v97.slideIndex === 20 && saved.portfolio.v97.shotShowBalance === false && saved.portfolio.v97.embedWidth === 280 && saved.portfolio.v97.embedHeight === 1200, 'V97 deck/screenshot/embed persist');
assert(saved.portfolio.v97.apiEndpoint === 'signal' && saved.portfolio.v97.apiLog.length === 1 && saved.portfolio.v97.docsSection === 'safety' && saved.portfolio.v97.log.length === 1, 'V97 API/docs/log persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v97: { tvSymbol: 'HACK', deck: 'moon', embedType: 'moon', apiEndpoint: 'moon', docsSection: 'moon' } }), env);
saved = await r.json();
assert(saved.portfolio.v97.tvSymbol === 'BTCUSDT' && saved.portfolio.v97.deck === 'market' && saved.portfolio.v97.embedType === 'ticker' && saved.portfolio.v97.apiEndpoint === 'health' && saved.portfolio.v97.docsSection === 'getting-started', 'V97 invalid values reset to safe defaults');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v97: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v97.seed === 97 && saved.portfolio.v97.tvLayout === 'single' && saved.portfolio.v97.shotShowBalance === true, 'V97 non-object safe defaults');
const lb97 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb97.includes('v97') && !lb97.includes('apiLog') && !lb97.includes('embedType'), 'V97 leaderboard leaks no studio state');
const health97 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health97.ok === true && health97.version === 'V134', 'V97 health version');

// ---- V98: trust center state persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v98: {
  seed: 0, auditRuns: 3, lastAuditScore: 999, lastAuditAt: 123,
  privacySection: 'never', termsSection: 'no-advice', termsAccepted: true, termsAcceptedAt: 456, termsVersion: 'v98',
  consent: { essential: false, analytics: true, marketing: false, choice: 'custom', ts: 5 },
  deletion: { status: 'pending', id: 'SIM-DEL-ABC123', reason: 'privacy', requestedAt: 9, simulated: false },
  statusChecks: [{ ts: 1, overall: 'operational', worker: 'operational' }, { ts: 2, overall: 'moon', worker: 'x' }],
  log: [{ ts: 1, kind: 'audit', text: 'ok' }, { ts: 2, kind: 'moon', text: 'x' }],
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v98.seed === 1 && saved.portfolio.v98.auditRuns === 3 && saved.portfolio.v98.lastAuditScore === 100, 'V98 audit persist + clamps');
assert(saved.portfolio.v98.privacySection === 'never' && saved.portfolio.v98.termsAccepted === true && saved.portfolio.v98.termsVersion === 'v98', 'V98 privacy/terms persist');
assert(saved.portfolio.v98.consent.essential === true && saved.portfolio.v98.consent.analytics === true && saved.portfolio.v98.consent.choice === 'custom', 'V98 consent persist, essential forced on');
assert(saved.portfolio.v98.deletion.status === 'pending' && saved.portfolio.v98.deletion.simulated === true && saved.portfolio.v98.statusChecks.length === 1 && saved.portfolio.v98.log.length === 1, 'V98 deletion simulated + status/log persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v98: { privacySection: 'moon', termsSection: 'moon', termsVersion: 'v1', consent: { choice: 'moon' }, deletion: { status: 'deleted', id: 'HACK', reason: 'moon' } } }), env);
saved = await r.json();
assert(saved.portfolio.v98.privacySection === 'collected' && saved.portfolio.v98.termsSection === 'paper-only' && saved.portfolio.v98.termsVersion === '' && saved.portfolio.v98.consent.choice === 'unset' && saved.portfolio.v98.deletion.status === 'none' && saved.portfolio.v98.deletion.id === '', 'V98 invalid values reset to safe defaults');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v98: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v98.seed === 98 && saved.portfolio.v98.consent.essential === true && saved.portfolio.v98.deletion.simulated === true, 'V98 non-object safe defaults');
const lb98 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb98.includes('v98') && !lb98.includes('consent') && !lb98.includes('deletion') && !lb98.includes('SIM-DEL'), 'V98 leaderboard leaks no trust state');
const health98 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health98.ok === true && health98.version === 'V134', 'V98 health version');


// ---- V99: launch kit state persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v99: {
  seed: 0, checklistDone: ['health', 'bogus', 'health', 'audit'],
  marketingChannel: 'telegram', shareTemplate: 'nft', pressSection: 'facts',
  tourStep: 99, tourDone: true,
  feedback: [{ id: 'SIM-FB-ABC123', ts: 9, category: 'bug', rating: 4, message: 'Robot button hard to find', simulated: false },
             { category: 'moon', message: 'x' }],
  log: [{ ts: 1, kind: 'tour', text: 'ok' }, { ts: 2, kind: 'moon', text: 'x' }],
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v99.seed === 1 && saved.portfolio.v99.checklistDone.join() === 'health,audit', 'V99 checklist persist + dedupe/invalid dropped');
assert(saved.portfolio.v99.marketingChannel === 'telegram' && saved.portfolio.v99.shareTemplate === 'nft' && saved.portfolio.v99.pressSection === 'facts', 'V99 channel/template/press persist');
assert(saved.portfolio.v99.tourStep === 7 && saved.portfolio.v99.tourDone === true && saved.portfolio.v99.feedback.length === 1 && saved.portfolio.v99.feedback[0].simulated === true && saved.portfolio.v99.log.length === 1, 'V99 tour/feedback simulated/log persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v99: { marketingChannel: 'moon', shareTemplate: 'moon', pressSection: 'moon', feedback: [{ category: 'bug', id: 'HACK', rating: 99, message: 'hi there' }] } }), env);
saved = await r.json();
assert(saved.portfolio.v99.marketingChannel === 'x' && saved.portfolio.v99.shareTemplate === 'launch' && saved.portfolio.v99.pressSection === 'boilerplate' && saved.portfolio.v99.feedback[0].id === 'SIM-FB-0000' && saved.portfolio.v99.feedback[0].rating === 5, 'V99 invalid values reset, bad feedback id dropped, rating clamped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v99: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v99.seed === 99 && saved.portfolio.v99.tourStep === 0 && saved.portfolio.v99.feedback.length === 0, 'V99 non-object safe defaults');
const lb99 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb99.includes('v99') && !lb99.includes('checklistDone') && !lb99.includes('SIM-FB') && !lb99.includes('Robot button'), 'V99 leaderboard leaks no launch/feedback state');
const health99 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health99.ok === true && health99.version === 'V134', 'V99 health version');


// ---- V100: grand-finale state persist + sanitize ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v100: {
  seed: 0, featureQuery: 'robot', featureCat: 'AI', guideSection: 'worker',
  qaDone: ['syntax', 'bogus', 'syntax', 'health'], celebratedAt: 123,
  log: [{ ts: 1, kind: 'qa', text: 'ok' }, { ts: 2, kind: 'moon', text: 'x' }],
} }), env);
saved = await r.json();
assert(r.status === 200 && saved.portfolio.v100.seed === 1 && saved.portfolio.v100.featureQuery === 'robot' && saved.portfolio.v100.featureCat === 'AI' && saved.portfolio.v100.guideSection === 'worker', 'V100 finale prefs persist + seed clamp');
assert(saved.portfolio.v100.qaDone.join() === 'syntax,health' && saved.portfolio.v100.celebratedAt === 123 && saved.portfolio.v100.log.length === 1, 'V100 QA dedupe/celebration/log persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v100: { featureCat: 'moon', guideSection: 'moon', qaDone: ['moon'], celebratedAt: -5 } }), env);
saved = await r.json();
assert(saved.portfolio.v100.featureCat === 'all' && saved.portfolio.v100.guideSection === 'frontend' && saved.portfolio.v100.qaDone.length === 0 && saved.portfolio.v100.celebratedAt === 0, 'V100 invalid values reset to safe defaults');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v100: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v100.seed === 100 && saved.portfolio.v100.guideSection === 'frontend' && saved.portfolio.v100.qaDone.length === 0, 'V100 non-object safe defaults');
const lb100 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb100.includes('v100') && !lb100.includes('qaDone') && !lb100.includes('celebratedAt'), 'V100 leaderboard leaks no finale state');
const health100 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health100.ok === true && health100.version === 'V134', 'V100 health version (now V101)');



// ---- V101 research lab state ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v101: {
  seed: 42,
  notes: [{ id: 'n1', ts: 5, title: 'BTC RSI study', body: 'oversold?', tags: ['btc', 'btc', 'rsi'], pinned: true }, 'junk'],
  hypotheses: [{ id: 'h1', ts: 6, title: 'Oversold bounce', symbol: 'BTCUSDT', metric: 'rsi', op: '<', threshold: 30, horizon: 10, direction: 'long', result: { ts: 7, samples: 20, hitRate: 65, avgFwd: 1.5, medianFwd: 1.1, verdict: 'supported' } }],
  experiments: [{ id: 'e1', ts: 8, name: 'SL/TP sweep', params: 'sl=1.5 tp=4', seed: 42, status: 'done', metricName: 'sharpe', metricValue: 1.8, notes: 'best so far' }],
  seeds: [{ id: 's1', ts: 9, label: 'btc-study', seed: 42 }],
  dqLast: { symbol: 'BTCUSDT', ts: 10, rows: 100, score: 96, grade: 'A', issues: [] },
  reportTitle: 'My study',
  log: [{ ts: 11, kind: 'note', text: 'Note added' }, { ts: 12, kind: 'moon', text: 'no' }],
} }), env);
saved = await r.json();
assert(saved.portfolio.v101.seed === 42 && saved.portfolio.v101.notes.length === 1 && saved.portfolio.v101.notes[0].tags.join() === 'btc,rsi' && saved.portfolio.v101.notes[0].pinned === true, 'V101 notes persist + tag dedupe');
assert(saved.portfolio.v101.hypotheses[0].result.verdict === 'supported' && saved.portfolio.v101.hypotheses[0].result.hitRate === 65, 'V101 hypothesis result persists');
assert(saved.portfolio.v101.experiments[0].status === 'done' && saved.portfolio.v101.experiments[0].metricValue === 1.8 && saved.portfolio.v101.seeds[0].seed === 42, 'V101 experiment + seed persist');
assert(saved.portfolio.v101.dqLast.score === 96 && saved.portfolio.v101.dqLast.grade === 'A' && saved.portfolio.v101.reportTitle === 'My study' && saved.portfolio.v101.log.length === 1, 'V101 dq/report/log persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v101: { seed: 0, notes: 'x', hypotheses: [{ symbol: 'MOON', metric: 'moon', op: '!=', threshold: 99999, horizon: 0, direction: 'sideways', result: { hitRate: 150, verdict: 'moon' } }], experiments: [{ status: 'moon', metricValue: 'abc' }], dqLast: { symbol: 'MOON', score: 150, grade: 'Z' } } }), env);
saved = await r.json();
assert(saved.portfolio.v101.seed === 1 && saved.portfolio.v101.notes.length === 0 && saved.portfolio.v101.hypotheses[0].symbol === 'BTCUSDT' && saved.portfolio.v101.hypotheses[0].metric === 'rsi' && saved.portfolio.v101.hypotheses[0].threshold === 1000, 'V101 invalid hypothesis reset/clamped');
assert(saved.portfolio.v101.hypotheses[0].result.hitRate === 100 && saved.portfolio.v101.hypotheses[0].result.verdict === 'inconclusive' && saved.portfolio.v101.experiments[0].status === 'planned' && saved.portfolio.v101.experiments[0].metricValue === null, 'V101 invalid result/experiment safe');
assert(saved.portfolio.v101.dqLast.score === 100 && saved.portfolio.v101.dqLast.grade === 'F', 'V101 invalid dq clamped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v101: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v101.seed === 101 && saved.portfolio.v101.notes.length === 0 && saved.portfolio.v101.dqLast === null, 'V101 non-object safe defaults');
const lb101 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb101.includes('v101') && !lb101.includes('hypotheses') && !lb101.includes('dqLast'), 'V101 leaderboard leaks no research state');
const health101 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health101.ok === true && health101.version === 'V134', 'V101 health version');

// ---- V102 verified record state ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v102: {
  anchor: { head: '0123456789abcdef', blocks: 3, ts: 4000, hashes: ['0123456789abcdef', 'nope', 'fedcba9876543210'] },
  certs: [{ id: 'CERT-abc123', ts: 5000, username: 'mohamed', grade: 'B', head: '0123456789abcdef', closed: 12, winRate: 58.3, realized: 420.5, totalPnlPct: 4.2, value: 10420 }],
  audit: [{ ts: 1, kind: 'anchor', text: 'Anchored chain head', head: '0123456789abcdef' }, { ts: 2, kind: 'moon', text: 'no' }],
  lastCheck: { ts: 6000, status: 'ok', detail: 'Chain matches the anchor exactly.' },
  profile: { displayName: 'Mohamed Q', bio: 'paper quant', visible: true, showStats: true, showChain: false, showCerts: true },
} }), env);
saved = await r.json();
assert(saved.portfolio.v102.anchor.head === '0123456789abcdef' && saved.portfolio.v102.anchor.blocks === 3 && saved.portfolio.v102.anchor.hashes.length === 2, 'V102 anchor persists + bad hash dropped');
assert(saved.portfolio.v102.certs[0].grade === 'B' && saved.portfolio.v102.certs[0].closed === 12 && saved.portfolio.v102.audit.length === 1, 'V102 cert persists + audit kind allowlist');
assert(saved.portfolio.v102.lastCheck.status === 'ok' && saved.portfolio.v102.profile.visible === true && saved.portfolio.v102.profile.showChain === false, 'V102 lastCheck + simulated profile persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v102: {
  anchor: { head: 'not-a-hash', blocks: 5 }, certs: [{ grade: 'Z', head: 'bad', winRate: 150, closed: -3 }],
  lastCheck: { status: 'moon' }, profile: { visible: 'yes' },
} }), env);
saved = await r.json();
assert(saved.portfolio.v102.anchor === null && saved.portfolio.v102.certs[0].grade === 'F' && saved.portfolio.v102.certs[0].head === '' && saved.portfolio.v102.certs[0].winRate === 100 && saved.portfolio.v102.certs[0].closed === 0, 'V102 invalid anchor/cert reset/clamped');
assert(saved.portfolio.v102.lastCheck.status === 'no-anchor' && saved.portfolio.v102.profile.visible === false, 'V102 invalid check/profile safe');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v102: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v102.anchor === null && saved.portfolio.v102.certs.length === 0 && saved.portfolio.v102.audit.length === 0, 'V102 non-object safe defaults');
const lb102 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb102.includes('v102') && !lb102.includes('anchor') && !lb102.includes('CERT-'), 'V102 leaderboard leaks no verified-record state');
const health102 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health102.ok === true && health102.version === 'V134', 'V102 health version');


// ---- V103 product polish state ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v103: {
  onboarding: { done: true, step: 4, goal: 'robot', experience: 'some', risk: 'aggressive', coin: 'ETHUSDT', completedAt: 1735689600000, dismissed: false },
  prefs: { toastsEnabled: true, toastPosition: 'top-left', toastDuration: 6000, skeletons: false, confirmDanger: true, undoLimit: 10 },
  toastLog: [{ ts: 1, type: 'success', text: 'Welcome aboard' }, { ts: 2, type: 'moon', text: 'fallback type' }],
  undoLog: [{ ts: 3, label: 'Onboarding choices applied', action: 'undo' }],
  emptyDismissed: ['trades', 'trades', 'bogus', 'nfts'],
} }), env);
saved = await r.json();
assert(saved.portfolio.v103.onboarding.done === true && saved.portfolio.v103.onboarding.goal === 'robot' && saved.portfolio.v103.onboarding.coin === 'ETHUSDT', 'V103 onboarding persists');
assert(saved.portfolio.v103.prefs.toastPosition === 'top-left' && saved.portfolio.v103.prefs.toastDuration === 6000 && saved.portfolio.v103.prefs.skeletons === false && saved.portfolio.v103.prefs.undoLimit === 10, 'V103 prefs persist');
assert(saved.portfolio.v103.toastLog.length === 2 && saved.portfolio.v103.toastLog[1].type === 'info' && saved.portfolio.v103.undoLog[0].action === 'undo', 'V103 logs persist + type fallback');
assert(saved.portfolio.v103.emptyDismissed.join() === 'trades,nfts', 'V103 empty dismissals dedupe + allowlist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v103: {
  onboarding: { done: 'yes', step: 99, goal: 'moon', coin: 'MOON', risk: 'wild' },
  prefs: { toastPosition: 'moon', toastDuration: 99999, undoLimit: 0 },
  toastLog: 'x', undoLog: [{ action: 'moon' }], emptyDismissed: 'trades',
} }), env);
saved = await r.json();
assert(saved.portfolio.v103.onboarding.done === false && saved.portfolio.v103.onboarding.step === 4 && saved.portfolio.v103.onboarding.goal === 'learn' && saved.portfolio.v103.onboarding.coin === 'BTCUSDT', 'V103 invalid onboarding reset/clamped');
assert(saved.portfolio.v103.prefs.toastPosition === 'bottom-right' && saved.portfolio.v103.prefs.toastDuration === 12000 && saved.portfolio.v103.prefs.undoLimit === 1, 'V103 invalid prefs clamped');
assert(saved.portfolio.v103.toastLog.length === 0 && saved.portfolio.v103.undoLog[0].action === 'push' && saved.portfolio.v103.emptyDismissed.length === 0, 'V103 invalid logs safe');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v103: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v103.onboarding.done === false && saved.portfolio.v103.prefs.toastDuration === 4500 && saved.portfolio.v103.toastLog.length === 0, 'V103 non-object safe defaults');
const lb103 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb103.includes('v103') && !lb103.includes('onboarding') && !lb103.includes('toastLog'), 'V103 leaderboard leaks no polish state');
const health103 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health103.ok === true && health103.version === 'V134', 'V103 health version');



// ---- V104 deeper simulation state ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v104: {
  seed: 777,
  agent: { agents: 200, steps: 300, startPrice: 250 },
  book: { mid: 250, levels: 12, spreadBps: 12, depthUsd: 500000, marketBuyUsd: 40000 },
  amm: { reserveX: 2000, reserveY: 500000, feePct: 0.25, tradeUsd: 8000 },
  cascade: { startPrice: 250, shockPct: 8, positions: 120, leverage: 20 },
  crash: { startPrice: 250, dropPct: 25, recoveryPct: 80, minutes: 90 },
  whale: { price: 250, bookDepthUsd: 800000, whaleUsd: 300000, spoofPct: 45 },
  runs: [{ ts: 1, kind: 'cascade', headline: 'Cascade: 40/80 liquidated' }, { ts: 2, kind: 'moon', headline: 'fallback kind' }],
  lastKind: 'cascade',
} }), env);
saved = await r.json();
assert(saved.portfolio.v104.seed === 777 && saved.portfolio.v104.agent.agents === 200 && saved.portfolio.v104.book.levels === 12, 'V104 agent/book settings persist');
assert(saved.portfolio.v104.amm.feePct === 0.25 && saved.portfolio.v104.cascade.leverage === 20 && saved.portfolio.v104.crash.dropPct === 25, 'V104 amm/cascade/crash persist');
assert(saved.portfolio.v104.whale.whaleUsd === 300000 && saved.portfolio.v104.runs.length === 2 && saved.portfolio.v104.runs[1].kind === 'agent' && saved.portfolio.v104.lastKind === 'cascade', 'V104 whale + run log persist + kind fallback');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v104: {
  seed: 0, agent: { agents: 99999, steps: 1 }, book: { levels: 999, spreadBps: -5 },
  amm: { feePct: 99 }, cascade: { leverage: 9999, shockPct: 999 }, crash: { dropPct: 999, minutes: 99999 },
  whale: { spoofPct: 999 }, runs: 'x', lastKind: 'moon',
} }), env);
saved = await r.json();
assert(saved.portfolio.v104.seed === 1 && saved.portfolio.v104.agent.agents === 1000 && saved.portfolio.v104.agent.steps === 20 && saved.portfolio.v104.book.levels === 50, 'V104 invalid agent/book clamped');
assert(saved.portfolio.v104.amm.feePct === 10 && saved.portfolio.v104.cascade.leverage === 125 && saved.portfolio.v104.crash.dropPct === 95 && saved.portfolio.v104.whale.spoofPct === 100, 'V104 invalid amm/cascade/crash/whale clamped');
assert(saved.portfolio.v104.runs.length === 0 && saved.portfolio.v104.lastKind === '', 'V104 invalid runs/lastKind safe');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v104: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v104.seed === 104 && saved.portfolio.v104.agent.agents === 120 && saved.portfolio.v104.runs.length === 0, 'V104 non-object safe defaults');
const lb104 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb104.includes('v104') && !lb104.includes('cascade') && !lb104.includes('spoofPct'), 'V104 leaderboard leaks no simulation state');
const health104 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health104.ok === true && health104.version === 'V134', 'V104 health version');



// ---- V105 signal-market state ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v105: {
  seed: 777, subscribed: ['sig1', 'sig3'],
  published: [{ id: 'pub1', coin: 'ETHUSDT', side: 'SELL', confidence: 70, price: 3000, ts: 1000, note: 'test' }],
  strategyNfts: [{ id: 'strat1', name: 'Falcon', coin: 'BTCUSDT', score: 92, rarity: 'legendary', power: 937, hue: 199, mintCostCredits: 100, ts: 1000 }],
  copied: [{ id: 'bot2', allocUsd: 750, ts: 1000 }],
  tracked: [{ id: 'trk1', source: 'Momentum Falcon', coin: 'BTCUSDT', side: 'BUY', entry: 100, exit: 110, ts: 1000, closedTs: 2000 }],
  tier: 'pro', tierUntil: 4102444800000, lastClaimAt: 1000,
  credits: { balance: 120, lifetimeBought: 150, lifetimeSpent: 30,
    ledger: [{ ts: 1000, kind: 'buy', amount: 150, note: 'pack', balanceAfter: 170 }] },
  log: [{ ts: 1000, text: 'subscribed' }],
} }), env);
saved = await r.json();
assert(saved.portfolio.v105.seed === 777 && saved.portfolio.v105.subscribed.join() === 'sig1,sig3', 'V105 subscriptions persist');
assert(saved.portfolio.v105.published[0].coin === 'ETHUSDT' && saved.portfolio.v105.published[0].side === 'SELL', 'V105 published signal persists');
assert(saved.portfolio.v105.strategyNfts[0].rarity === 'legendary' && saved.portfolio.v105.copied[0].allocUsd === 750, 'V105 strategy NFT + copy persist');
assert(saved.portfolio.v105.tracked[0].exit === 110 && saved.portfolio.v105.tier === 'pro', 'V105 tracked signal + tier persist');
assert(saved.portfolio.v105.credits.balance === 120 && saved.portfolio.v105.credits.ledger[0].kind === 'buy' && saved.portfolio.v105.log.length === 1, 'V105 credits + ledger + log persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v105: {
  seed: 0, subscribed: ['sig99', 'sig1', 'sig1'], tier: 'gold', tierUntil: -5,
  credits: { balance: 99999999, lifetimeBought: -1, ledger: [{ ts: 1, kind: 'hack', amount: 5, note: 'x', balanceAfter: 5 }] },
  copied: [{ id: 'bot99', allocUsd: 500 }, { id: 'bot1', allocUsd: 1 }],
  tracked: [{ coin: 'NOPE', side: 'MOON', entry: -1, exit: 10 }],
  strategyNfts: [{ name: 'x', rarity: 'mythic', score: 999, hue: 999 }],
} }), env);
saved = await r.json();
assert(saved.portfolio.v105.seed === 1 && saved.portfolio.v105.subscribed.join() === 'sig1' && saved.portfolio.v105.tier === 'free' && saved.portfolio.v105.tierUntil === 0, 'V105 invalid seed/subs/tier safe');
assert(saved.portfolio.v105.credits.balance === 1000000 && saved.portfolio.v105.credits.ledger[0].kind === 'spend', 'V105 credits clamped + ledger kind fallback');
assert(saved.portfolio.v105.copied.length === 1 && saved.portfolio.v105.copied[0].allocUsd === 10, 'V105 copied allowlist + alloc clamp');
assert(saved.portfolio.v105.tracked[0].coin === 'BTCUSDT' && saved.portfolio.v105.tracked[0].side === 'BUY' && saved.portfolio.v105.strategyNfts[0].rarity === 'common' && saved.portfolio.v105.strategyNfts[0].score === 100 && saved.portfolio.v105.strategyNfts[0].hue === 359, 'V105 tracked/NFT fallbacks + clamps');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v105: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v105.seed === 105 && saved.portfolio.v105.tier === 'free' && saved.portfolio.v105.credits.balance === 20 && saved.portfolio.v105.subscribed.length === 0, 'V105 non-object safe defaults');
const lb105 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb105.includes('v105') && !lb105.includes('strategyNfts') && !lb105.includes('credits'), 'V105 leaderboard leaks no signal-market state');
const health105 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health105.ok === true && health105.version === 'V134', 'V105 health version');


// ---- V106 metaverse state ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v106: {
  seed: 106, pos: { x: 2, y: 6 }, zone: 'ETHUSDT', visits: 5,
  vr: { enabled: true, fov: 100, comfort: 'high' },
  avatar: { name: 'Mohamed Bot', style: 'mechanic', color: 'gold', xp: 250 },
  office: { theme: 'space', desk: 'cockpit', visitors: 3 },
  spatial: { layout: 'cockpit' },
  log: [{ ts: 1, text: 'Walked the floor' }],
} }), env);
saved = await r.json();
assert(saved.portfolio.v106.pos.x === 2 && saved.portfolio.v106.zone === 'ETHUSDT' && saved.portfolio.v106.visits === 5, 'V106 floor pos/zone persist');
assert(saved.portfolio.v106.vr.enabled === true && saved.portfolio.v106.vr.fov === 100 && saved.portfolio.v106.vr.comfort === 'high', 'V106 VR settings persist');
assert(saved.portfolio.v106.avatar.name === 'Mohamed Bot' && saved.portfolio.v106.avatar.style === 'mechanic' && saved.portfolio.v106.avatar.xp === 250, 'V106 avatar persist');
assert(saved.portfolio.v106.office.theme === 'space' && saved.portfolio.v106.spatial.layout === 'cockpit' && saved.portfolio.v106.log.length === 1, 'V106 office/spatial/log persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v106: {
  seed: 0, pos: { x: 99, y: -1 }, zone: 'NOPE',
  vr: { enabled: 'yes', fov: 999, comfort: 'wild' },
  avatar: { style: 'pirate', color: 'pink', xp: -5 },
  office: { theme: 'castle', desk: 'throne', visitors: -1 },
  spatial: { layout: 'sphere' },
} }), env);
saved = await r.json();
assert(saved.portfolio.v106.seed === 1 && saved.portfolio.v106.pos.x === 7 && saved.portfolio.v106.pos.y === 0 && saved.portfolio.v106.zone === 'BTCUSDT', 'V106 invalid seed/pos/zone safe');
assert(saved.portfolio.v106.vr.enabled === false && saved.portfolio.v106.vr.fov === 120 && saved.portfolio.v106.vr.comfort === 'medium', 'V106 VR clamped + fallbacks');
assert(saved.portfolio.v106.avatar.style === 'robot' && saved.portfolio.v106.avatar.color === 'green' && saved.portfolio.v106.avatar.xp === 0, 'V106 avatar fallbacks');
assert(saved.portfolio.v106.office.theme === 'neon' && saved.portfolio.v106.spatial.layout === 'arc', 'V106 office/spatial fallbacks');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v106: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v106.seed === 106 && saved.portfolio.v106.zone === 'BTCUSDT' && saved.portfolio.v106.avatar.xp === 0, 'V106 non-object safe defaults');
const lb106 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb106.includes('v106') && !lb106.includes('avatar') && !lb106.includes('spatial'), 'V106 leaderboard leaks no metaverse state');
const health106 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health106.ok === true && health106.version === 'V134', 'V106 health version');

// ---- V107 hedge fund state ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v107: {
  seed: 107,
  fund: { name: 'Mohamed Fund (simulated)', strategy: 'market-neutral', navPerShare: 112.5, inceptionNav: 100,
    highWaterMark: 105, managementFeePct: 2, performanceFeePct: 20, hurdlePct: 5, lockupDays: 90,
    redemptionNoticeDays: 30, launched: true },
  sim: { days: 252, leverage: 1.5, volatilityPct: 1.1, driftPct: 0.05, runs: 3 },
  navCalc: { holdingsValue: 1050000, cash: 100000, liabilities: 15000, accruedFees: 10000, sharesOutstanding: 10000 },
  fees: { periodDays: 365 },
  investors: [{ id: 'inv-a', name: 'Alpha (simulated)', contributed: 400000, shares: 4000, daysHeld: 400 }],
  allocations: [{ symbol: 'BTCUSDT', weightPct: 30, side: 'long' }, { symbol: 'CASH', weightPct: 25, side: 'cash' }],
  reportsGenerated: 2,
  log: [{ ts: 1, text: 'NAV struck' }],
} }), env);
saved = await r.json();
assert(saved.portfolio.v107.fund.strategy === 'market-neutral' && saved.portfolio.v107.fund.navPerShare === 112.5, 'V107 fund terms persist');
assert(saved.portfolio.v107.sim.runs === 3 && saved.portfolio.v107.navCalc.holdingsValue === 1050000 && saved.portfolio.v107.fees.periodDays === 365, 'V107 sim/nav/fees persist');
assert(saved.portfolio.v107.investors.length === 1 && saved.portfolio.v107.investors[0].shares === 4000 && saved.portfolio.v107.allocations.length === 2, 'V107 investors/allocations persist');
assert(saved.portfolio.v107.reportsGenerated === 2 && saved.portfolio.v107.log.length === 1, 'V107 reports/log persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v107: {
  seed: 0,
  fund: { strategy: 'yolo', navPerShare: -5, managementFeePct: 99, performanceFeePct: 99, hurdlePct: 99, lockupDays: -1 },
  sim: { days: 99999, leverage: 99, volatilityPct: 99, driftPct: 99 },
  investors: [{ name: 'X'.repeat(90), contributed: -1, shares: -2, daysHeld: -3 }, 'junk'],
  allocations: [{ symbol: 'BTCUSDT', weightPct: 500, side: 'sideways' }, { symbol: 'NOPE', weightPct: 10, side: 'long' }],
} }), env);
saved = await r.json();
assert(saved.portfolio.v107.seed === 1 && saved.portfolio.v107.fund.strategy === 'long-short' && saved.portfolio.v107.fund.managementFeePct === 10 && saved.portfolio.v107.fund.performanceFeePct === 50, 'V107 invalid fund safe/clamped');
assert(saved.portfolio.v107.sim.days === 1000 && saved.portfolio.v107.sim.leverage === 4 && saved.portfolio.v107.sim.driftPct === 1, 'V107 sim clamped');
assert(saved.portfolio.v107.investors.length === 1 && saved.portfolio.v107.investors[0].name.length === 60 && saved.portfolio.v107.investors[0].shares === 0, 'V107 investors sanitized');
assert(saved.portfolio.v107.allocations.length === 1 && saved.portfolio.v107.allocations[0].weightPct === 200 && saved.portfolio.v107.allocations[0].side === 'long', 'V107 allocations sanitized');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v107: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v107.seed === 107 && saved.portfolio.v107.fund.navPerShare === 112.5 && saved.portfolio.v107.investors.length === 4, 'V107 non-object safe defaults');
const lb107 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb107.includes('v107') && !lb107.includes('highWaterMark') && !lb107.includes('investors'), 'V107 leaderboard leaks no hedge-fund state');
const health107 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health107.ok === true && health107.version === 'V134', 'V107 health version');

// ---- V108 exchange state ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v108: {
  seed: 108,
  exchange: { name: 'QEX Central Exchange (simulated)', makerFeePct: 0.1, takerFeePct: 0.1, withdrawalsEnabled: true, depositsEnabled: true },
  book: { symbol: 'ETHUSDT', orders: [{ id: 'b1', side: 'buy', offsetPct: -0.05, qty: 2, owner: 'you', ts: 1 },
    { id: 'a1', side: 'sell', offsetPct: 0.05, qty: 1.5, owner: 'market-maker', ts: 2 }] },
  trades: [{ ts: 1, symbol: 'ETHUSDT', side: 'buy', price: 3000, qty: 0.5, feeUsdt: 1.5 }],
  ordersPlaced: 4,
  mm: { spreadBps: 20, levels: 5, sizeUsdt: 10000, inventoryPct: 10, skewBps: 5, enabled: true },
  listing: { name: 'Mechanic Token', ticker: 'MECH', liquidity: 70, community: 65, audit: 80, tokenomics: 60, team: 55, volume: 50, applications: 2, lastDecision: 'review' },
  ieo: { project: 'RobotChain', ticker: 'ROBO', priceUsdt: 0.05, hardcapUsdt: 500000, raisedUsdt: 320000, commitUsdt: 1000, vestingMonths: 6, tgePct: 20, participants: 4200, joined: 1 },
  qex: { volume30dUsdt: 25000, holdDays: 90, stakedQex: 1000, burnPct: 20 },
  log: [{ ts: 1, text: 'Order filled (simulated)' }],
} }), env);
saved = await r.json();
assert(saved.portfolio.v108.exchange.makerFeePct === 0.1 && saved.portfolio.v108.exchange.withdrawalsEnabled === false && saved.portfolio.v108.exchange.depositsEnabled === false, 'V108 exchange persist, deposits/withdrawals forced off');
assert(saved.portfolio.v108.book.symbol === 'ETHUSDT' && saved.portfolio.v108.book.orders.length === 2 && saved.portfolio.v108.trades.length === 1 && saved.portfolio.v108.ordersPlaced === 4, 'V108 book/trades persist');
assert(saved.portfolio.v108.mm.spreadBps === 20 && saved.portfolio.v108.listing.ticker === 'MECH' && saved.portfolio.v108.listing.lastDecision === 'review', 'V108 mm/listing persist');
assert(saved.portfolio.v108.ieo.ticker === 'ROBO' && saved.portfolio.v108.ieo.joined === 1 && saved.portfolio.v108.qex.stakedQex === 1000 && saved.portfolio.v108.log.length === 1, 'V108 ieo/qex/log persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v108: {
  seed: 0,
  exchange: { makerFeePct: 99, takerFeePct: -1, withdrawalsEnabled: true },
  book: { symbol: 'NOPE', orders: [{ id: 'x', side: 'buy', offsetPct: 99, qty: 1 }, { id: 'y', side: 'hold', qty: 1 }, { id: 'z', side: 'sell', qty: 0 }] },
  mm: { spreadBps: 99999, levels: 99, inventoryPct: 500 },
  listing: { ticker: 'me-ch!', audit: 500, lastDecision: 'yolo' },
  ieo: { ticker: 'ro bo', priceUsdt: -1, vestingMonths: 99, tgePct: 500 },
  qex: { burnPct: 500 },
} }), env);
saved = await r.json();
assert(saved.portfolio.v108.seed === 1 && saved.portfolio.v108.exchange.makerFeePct === 5 && saved.portfolio.v108.exchange.withdrawalsEnabled === false, 'V108 invalid exchange safe/clamped');
assert(saved.portfolio.v108.book.symbol === 'BTCUSDT' && saved.portfolio.v108.book.orders.length === 1 && saved.portfolio.v108.book.orders[0].offsetPct === 50, 'V108 book sanitized');
assert(saved.portfolio.v108.mm.spreadBps === 1000 && saved.portfolio.v108.mm.levels === 20 && saved.portfolio.v108.mm.inventoryPct === 100, 'V108 mm clamped');
assert(saved.portfolio.v108.listing.ticker === 'MECH' && saved.portfolio.v108.listing.audit === 100 && saved.portfolio.v108.listing.lastDecision === '' && saved.portfolio.v108.ieo.ticker === 'ROBO', 'V108 listing/ieo sanitized');
assert(saved.portfolio.v108.ieo.vestingMonths === 60 && saved.portfolio.v108.ieo.tgePct === 100 && saved.portfolio.v108.qex.burnPct === 100, 'V108 ieo/qex clamped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v108: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v108.seed === 108 && saved.portfolio.v108.book.orders.length === 6 && saved.portfolio.v108.ieo.ticker === 'ROBO', 'V108 non-object safe defaults');
const lb108 = await (await worker.fetch(new Request('http://worker/leaderboard'), env)).text();
assert(!lb108.includes('v108') && !lb108.includes('matching') && !lb108.includes('ieo'), 'V108 leaderboard leaks no exchange state');
const health108 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health108.ok === true && health108.version === 'V134', 'V108 health version');


// ---- V109 blockchain state ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v109: {
  seed: 109,
  chain: { name: 'QuantChain (simulated)', symbol: 'QNT', blockTimeSec: 2, gasLimit: 30000000, baseFeeGwei: 12, rewardQnt: 2, height: 129, produced: 1, search: '128', realChain: true },
  mempool: [{ id: 'tx-1', from: '0x1111111111111111111111111111111111111111', to: '0x2222222222222222222222222222222222222222', amount: 1.5, gas: 21000, gasPriceGwei: 25, nonce: 1, ts: 1, kind: 'transfer' }],
  blocks: [{ height: 129, hash: 'a'.repeat(64), prevHash: 'b'.repeat(64), txCount: 3, gasUsed: 127000, validator: 'you (simulated)', ts: 1, rewardQnt: 2, feesQnt: 0.001291 }],
  contracts: [{ id: 'c1', name: 'Mechanic Vault', template: 'vault', address: '0x3333333333333333333333333333333333333333', balance: 10, totalSupply: 0, votesFor: 0, votesAgainst: 0, calls: 1, ts: 1 }],
  tokens: [{ id: 't1', name: 'Mechanic Token', symbol: 'MECH', supply: 100000000, decimals: 18, mintable: false, burnable: true, taxPct: 0, ownerPct: 20, address: '0x4444444444444444444444444444444444444444', ts: 1 }],
  consensus: { type: 'pos', validators: 21, stakeQnt: 1000000, hashrateTh: 500, maliciousPct: 5, rounds: 12, lastScore: 75 },
  log: [{ ts: 1, text: 'Block produced (simulated)' }],
} }), env);
saved = await r.json();
assert(saved.portfolio.v109.chain.height === 129 && saved.portfolio.v109.chain.realChain === false, 'V109 chain persist, realChain forced off');
assert(saved.portfolio.v109.mempool.length === 1 && saved.portfolio.v109.blocks.length === 1 && saved.portfolio.v109.blocks[0].txCount === 3, 'V109 mempool/blocks persist');
assert(saved.portfolio.v109.contracts[0].template === 'vault' && saved.portfolio.v109.contracts[0].balance === 10 && saved.portfolio.v109.tokens[0].symbol === 'MECH', 'V109 contracts/tokens persist');
assert(saved.portfolio.v109.consensus.type === 'pos' && saved.portfolio.v109.consensus.lastScore === 75 && saved.portfolio.v109.log.length === 1, 'V109 consensus/log persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v109: {
  seed: 0,
  chain: { height: 9999999999, baseFeeGwei: 999999, realChain: true, symbol: 'qn-t!' },
  mempool: [{ id: 'a', from: 'bad', amount: -5, gas: 1, gasPriceGwei: 20, kind: 'yolo' }],
  blocks: [{ height: 1, hash: 'nothex', txCount: 999999 }],
  contracts: [{ name: 'V', template: 'yolo', balance: 5 }],
  tokens: [{ symbol: 'me-ch!', taxPct: 500, ownerPct: -1 }],
  consensus: { type: 'yolo', validators: 0, maliciousPct: 500 },
} }), env);
saved = await r.json();
assert(saved.portfolio.v109.seed === 1 && saved.portfolio.v109.chain.realChain === false && saved.portfolio.v109.chain.symbol === 'QNT', 'V109 invalid chain safe/clamped');
assert(saved.portfolio.v109.mempool[0].gas === 21000 && saved.portfolio.v109.mempool[0].kind === 'transfer', 'V109 mempool sanitized');
assert(saved.portfolio.v109.blocks[0].hash.length === 64 && saved.portfolio.v109.contracts[0].template === 'vault', 'V109 blocks/contracts sanitized');
assert(saved.portfolio.v109.tokens[0].symbol === 'MECH' && saved.portfolio.v109.tokens[0].taxPct === 100 && saved.portfolio.v109.consensus.type === 'pos' && saved.portfolio.v109.consensus.maliciousPct === 100, 'V109 tokens/consensus clamped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v109: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v109.seed === 109 && saved.portfolio.v109.chain.height === 128 && saved.portfolio.v109.consensus.type === 'pos', 'V109 non-object safe defaults');
const lb109 = JSON.stringify(await (await worker.fetch(new Request('http://worker/leaderboard'), env)).json());
assert(!lb109.includes('v109') && !lb109.includes('mempool') && !lb109.includes('consensus'), 'V109 leaderboard leaks no blockchain state');
const health109 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health109.ok === true && health109.version === 'V134', 'V109 health version');


// ---- V110 AI-agent state ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v110: {
  seed: 110,
  swarm: { symbol: 'ETHUSDT', cash: 9275, units: 0.00724275, entry: 100000, entryVotes: ['trend', 'momentum'],
    rounds: 1, trades: [{ ts: 1, symbol: 'BTCUSDT', action: 'buy', price: 100000, amountUsd: 725, feeUsd: 0.725, pnlUsd: 0, score: 14.5 }],
    equity: 9999.28, peak: 10000, lastAction: 'buy', lastScore: 14.5, lastPrice: 100000, realOrdersEnabled: true },
  debate: { symbol: 'BTCUSDT', rounds: 2, lastVerdict: 'buy', lastScore: 14.5,
    transcript: [{ round: 1, speaker: 'Judge', stance: 'judge', text: 'Judge score 14.5 (simulated)', score: 14.5 }] },
  performance: { trend: { decisions: 3, wins: 2, losses: 1, pnlPct: 1.42 } },
  memory: [{ id: 'm1', agentId: 'trend', kind: 'lesson', text: 'Volume confirms trend breakouts', importance: 8, ts: 10 }],
  memoryQuery: 'volume',
  tools: { enabled: { price_lookup: true, sentiment_scan: false }, calls: 4,
    log: [{ ts: 1, tool: 'position_size', ok: true, text: 'sizeUsd 5000' }] },
  guardrails: { maxPositionPct: 20, maxDailyLossPct: 3, maxLeverage: 1, minAgreementPct: 50,
    maxTradesPerDay: 5, tradesToday: 1, dayKey: '2026-12-19', requireHumanApproval: true,
    killSwitch: false, allowedSymbols: ['BTCUSDT', 'ETHUSDT'], realOrdersEnabled: true },
  log: [{ ts: 1, text: 'Swarm round (simulated)' }],
} }), env);
saved = await r.json();
assert(saved.portfolio.v110.swarm.symbol === 'ETHUSDT' && saved.portfolio.v110.swarm.cash === 9275 && saved.portfolio.v110.swarm.entryVotes.length === 2, 'V110 swarm persist');
assert(saved.portfolio.v110.swarm.trades.length === 1 && saved.portfolio.v110.swarm.realOrdersEnabled === false, 'V110 swarm trades persist, real orders forced off');
assert(saved.portfolio.v110.debate.lastVerdict === 'buy' && saved.portfolio.v110.debate.transcript.length === 1, 'V110 debate persist');
assert(saved.portfolio.v110.performance.trend.wins === 2 && saved.portfolio.v110.memory.length === 1 && saved.portfolio.v110.memoryQuery === 'volume', 'V110 performance/memory persist');
assert(saved.portfolio.v110.tools.calls === 4 && saved.portfolio.v110.tools.enabled.sentiment_scan === false && saved.portfolio.v110.tools.enabled.price_lookup === true, 'V110 tools persist');
assert(saved.portfolio.v110.guardrails.maxPositionPct === 20 && saved.portfolio.v110.guardrails.allowedSymbols.length === 2 && saved.portfolio.v110.guardrails.realOrdersEnabled === false, 'V110 guardrails persist, real orders forced off');
assert(saved.portfolio.v110.log.length === 1, 'V110 log persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v110: {
  seed: 0,
  swarm: { symbol: 'NOPE', cash: -5, entryVotes: ['trend', 'yolo'], trades: [{ action: 'yolo', symbol: 'NOPE' }] },
  debate: { rounds: 99, lastVerdict: 'yolo', transcript: [{ stance: 'yolo', text: 'x' }] },
  performance: { trend: { wins: 2, pnlPct: 99999 } },
  memory: [{ agentId: 'yolo', kind: 'yolo', text: 'keep me', importance: 99 }, { text: '' }],
  tools: { enabled: { price_lookup: false, yolo: true }, calls: -1, log: [{ tool: 'yolo', ok: true, text: 'x' }] },
  guardrails: { maxPositionPct: 99, maxLeverage: 99, minAgreementPct: 500, killSwitch: true, allowedSymbols: ['BTCUSDT', 'NOPE'] },
} }), env);
saved = await r.json();
assert(saved.portfolio.v110.seed === 1 && saved.portfolio.v110.swarm.symbol === 'BTCUSDT' && saved.portfolio.v110.swarm.cash === 0 && saved.portfolio.v110.swarm.entryVotes.join() === 'trend', 'V110 invalid swarm safe/clamped');
assert(saved.portfolio.v110.debate.rounds === 5 && saved.portfolio.v110.debate.lastVerdict === '' && saved.portfolio.v110.debate.transcript[0].stance === 'judge', 'V110 debate sanitized');
assert(saved.portfolio.v110.performance.trend.pnlPct === 10000 && saved.portfolio.v110.memory.length === 1 && saved.portfolio.v110.memory[0].importance === 10, 'V110 performance/memory sanitized');
assert(saved.portfolio.v110.tools.enabled.price_lookup === false && saved.portfolio.v110.tools.calls === 0 && saved.portfolio.v110.tools.log[0].tool === 'price_lookup', 'V110 tools sanitized');
assert(saved.portfolio.v110.guardrails.maxPositionPct === 50 && saved.portfolio.v110.guardrails.maxLeverage === 5 && saved.portfolio.v110.guardrails.killSwitch === true && saved.portfolio.v110.guardrails.allowedSymbols.join() === 'BTCUSDT', 'V110 guardrails clamped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v110: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v110.seed === 110 && saved.portfolio.v110.swarm.cash === 10000 && saved.portfolio.v110.guardrails.maxPositionPct === 20, 'V110 non-object safe defaults');
const lb110 = JSON.stringify(await (await worker.fetch(new Request('http://worker/leaderboard'), env)).json());
assert(!lb110.includes('v110') && !lb110.includes('guardrails') && !lb110.includes('entryVotes'), 'V110 leaderboard leaks no agent state');
const health110 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health110.ok === true && health110.version === 'V134', 'V110 health version');


// ---- V111 quantum-lab state ----
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v111: {
  seed: 111,
  circuit: { qubits: 2, shots: 1024, runs: 1, lastEntropy: 1, topState: '00', topProbability: 0.5,
    gates: [{ gate: 'h', target: 0, control: -1, angle: 0 }, { gate: 'cnot', target: 1, control: 0, angle: 0 }] },
  optimizer: { cardinality: 2, riskAversion: 2, layers: 2, correlation: 0.35,
    weights: { ETHUSDT: 0.52, SOLUSDT: 0.48 }, selection: ['ETHUSDT', 'SOLUSDT'],
    expectedReturn: 0.016, volatility: 0.055, sharpe: 0.29, objective: -0.005,
    classicalObjective: -0.010231, optimumProbability: 0.143391, runs: 1 },
  qrng: { bits: 64, seed: 111, ones: 34, balancePct: 53.13, chiSquare: 0.25,
    lastBits: '11001100', lastHex: 'cc', runs: 1 },
  entanglement: { kind: 'bell', correlation: 1, concurrence: 1, entropy: 1, chsh: 2.828427, runs: 1 },
  qubit: { cash: 0, units: { BTCUSDT: 0.05994006, ETHUSDT: 1.33200133 }, equity: 9990.01, peak: 10000,
    trades: [{ ts: 1, symbol: 'BTCUSDT', side: 'buy', amountUsd: 5994.01, feeUsd: 5.994, price: 100000 }],
    rebalances: 1, lastWeights: { BTCUSDT: 0.6, ETHUSDT: 0.4 } },
  risk: { confidence: 95, scenarios: 2000, noisePct: 2, decoherencePct: 5,
    varPct: 6.6247, cvarPct: 8.2687, worstPct: 14.8229, reliability: 93, runs: 1 },
  log: [{ ts: 1, text: 'Circuit measured (simulated)' }],
} }), env);
saved = await r.json();
assert(saved.portfolio.v111.circuit.qubits === 2 && saved.portfolio.v111.circuit.gates.length === 2 && saved.portfolio.v111.circuit.topState === '00', 'V111 circuit persist');
assert(saved.portfolio.v111.optimizer.selection.join() === 'ETHUSDT,SOLUSDT' && saved.portfolio.v111.optimizer.weights.ETHUSDT === 0.52, 'V111 optimizer persist');
assert(saved.portfolio.v111.qrng.ones === 34 && saved.portfolio.v111.qrng.lastHex === 'cc', 'V111 QRNG persist');
assert(saved.portfolio.v111.entanglement.kind === 'bell' && saved.portfolio.v111.entanglement.chsh === 2.828427, 'V111 entanglement persist');
assert(saved.portfolio.v111.qubit.units.BTCUSDT === 0.05994006 && saved.portfolio.v111.qubit.trades.length === 1 && saved.portfolio.v111.qubit.rebalances === 1, 'V111 qubit portfolio persist');
assert(saved.portfolio.v111.risk.varPct === 6.6247 && saved.portfolio.v111.risk.reliability === 93 && saved.portfolio.v111.log.length === 1, 'V111 risk/log persist');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v111: {
  seed: 0,
  circuit: { qubits: 99, shots: 1, gates: [{ gate: 'yolo', target: 9, control: 9, angle: 9999 }] },
  optimizer: { cardinality: 99, weights: { BTCUSDT: 2, NOPE: 0.5 }, selection: ['BTCUSDT', 'NOPE'] },
  qrng: { bits: 99999, lastBits: '0102abc', lastHex: 'zz12' },
  entanglement: { kind: 'yolo', chsh: 99 },
  qubit: { cash: -5, units: { BTCUSDT: 0.1, NOPE: 5 }, trades: [{ symbol: 'NOPE', side: 'yolo' }] },
  risk: { confidence: 200, scenarios: 1 },
} }), env);
saved = await r.json();
assert(saved.portfolio.v111.seed === 1 && saved.portfolio.v111.circuit.qubits === 6 && saved.portfolio.v111.circuit.gates[0].gate === 'h' && saved.portfolio.v111.circuit.gates[0].angle === 360, 'V111 invalid circuit safe/clamped');
assert(saved.portfolio.v111.optimizer.cardinality === 8 && saved.portfolio.v111.optimizer.weights.BTCUSDT === 1 && !saved.portfolio.v111.optimizer.weights.NOPE, 'V111 optimizer sanitized');
assert(saved.portfolio.v111.qrng.bits === 1024 && saved.portfolio.v111.qrng.lastBits === '010' && saved.portfolio.v111.qrng.lastHex === '12', 'V111 QRNG sanitized');
assert(saved.portfolio.v111.entanglement.kind === 'bell' && saved.portfolio.v111.entanglement.chsh === 2.8285, 'V111 entanglement sanitized');
assert(saved.portfolio.v111.qubit.cash === 0 && saved.portfolio.v111.qubit.units.BTCUSDT === 0.1 && !saved.portfolio.v111.qubit.units.NOPE, 'V111 qubit sanitized');
assert(saved.portfolio.v111.risk.confidence === 99.9 && saved.portfolio.v111.risk.scenarios === 100, 'V111 risk clamped');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, v111: 'nope' }), env);
saved = await r.json();
assert(saved.portfolio.v111.seed === 111 && saved.portfolio.v111.qubit.cash === 10000 && saved.portfolio.v111.circuit.qubits === 3, 'V111 non-object safe defaults');
const lb111 = JSON.stringify(await (await worker.fetch(new Request('http://worker/leaderboard'), env)).json());
assert(!lb111.includes('v111') && !lb111.includes('qubit') && !lb111.includes('entanglement'), 'V111 leaderboard leaks no quantum state');
const health111 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health111.ok === true && health111.version === 'V134', 'V111 health version');


// ---- V115: portfolio revisions, robot runtime, server price-alert cron ----
assert(priceAlertTriggered115({ condition: 'above', price: 100, active: true }, 100) === true, 'V115 above triggers at target');
assert(priceAlertTriggered115({ condition: 'below', price: 100, active: true }, 101) === false, 'V115 below not triggered above target');
assert(priceAlertTriggered115({ condition: 'above', price: 100, active: true, triggeredAt: 5 }, 200) === false, 'V115 already-triggered alert does not refire');
assert(duePriceAlerts115({ priceAlerts: [{ symbol: 'BTCUSDT', condition: 'above', price: 90000, active: true }, { symbol: 'ETHUSDT', condition: 'below', price: 2000, active: true }] }, { BTCUSDT: 100000, ETHUSDT: 3000 }).length === 1, 'V115 due alerts filtered by live prices');

r = await worker.fetch(authed('/portfolio'), env);
let pf115 = await r.json();
assert(Number.isFinite(pf115.revision) && pf115.revision > 0, 'V115 GET /portfolio returns revision');
const rev115 = pf115.revision;
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9100, positions: {}, trades: [], baseRevision: rev115 - 1 }), env);
assert(r.status === 409, 'V115 stale baseRevision rejected with 409');
let conflict115 = await r.json();
assert(conflict115.portfolio && conflict115.revision === rev115, 'V115 409 returns current server portfolio + revision');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9100, positions: {}, trades: [], baseRevision: rev115,
  robotRuntime: { lastRobotAt: { BTCUSDT: 123456, FAKEUSDT: 1 }, lastSignalKeys: { BTCUSDT: 'BTCUSDT|BUY BIAS|99' }, lastTickAt: 123999, startedAt: 100000 },
  priceAlerts: [{ id: 'cron1', symbol: 'BTCUSDT', condition: 'above', price: 90000, active: true, email: true, createdAt: 2 }],
}), env);
pf115 = await r.json();
assert(r.status === 200 && pf115.revision === rev115 + 1, 'V115 matching baseRevision saves and bumps revision');
assert(pf115.portfolio.robotRuntime.lastRobotAt.BTCUSDT === 123456 && !pf115.portfolio.robotRuntime.lastRobotAt.FAKEUSDT, 'V115 robotRuntime persisted, unknown symbols dropped');
assert(pf115.portfolio.robotRuntime.lastSignalKeys.BTCUSDT.includes('BUY BIAS'), 'V115 duplicate-signal guard persisted');
assert(JSON.parse(store.get('price-alert-users') || '[]').includes('user@example.com'), 'V115 alert user index updated on save');

// PUT /robot merges robot state without touching cash/trades
r = await worker.fetch(authed('/robot', 'PUT', { baseRevision: pf115.revision,
  robot: { on: true, amount: 250, cooldownMin: 20 },
  robotRuntime: { lastRobotAt: { ETHUSDT: 222 }, lastSignalKeys: {}, lastTickAt: 333, startedAt: 100000 },
  robotLog: [{ t: 1, text: 'started' }],
}), env);
let robot115 = await r.json();
assert(r.status === 200 && robot115.robot.on === true && robot115.robot.amount === 250, 'V115 PUT /robot saves robot settings');
r = await worker.fetch(authed('/portfolio'), env);
pf115 = await r.json();
assert(pf115.portfolio.cash === 9100 && pf115.portfolio.robotRuntime.lastRobotAt.ETHUSDT === 222, 'V115 PUT /robot merges, cash untouched');
r = await worker.fetch(authed('/robot', 'PUT', { baseRevision: 1, robot: { on: false } }), env);
assert(r.status === 409, 'V115 PUT /robot stale revision rejected');
r = await worker.fetch(new Request('https://worker.test/robot', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ robot: { on: true } }) }), env);
assert(r.status === 401, 'V115 PUT /robot without token rejected');

// Scheduled checker: email failure keeps alert; success fires + removes
resendFail115 = true;
let cron115 = await runScheduledPriceAlerts115(env);
assert(cron115.fired === 0, 'V115 cron: failed email does not fire/remove alert');
r = await worker.fetch(authed('/portfolio'), env);
pf115 = await r.json();
assert(pf115.portfolio.priceAlerts.some((a) => a.id === 'cron1'), 'V115 cron: alert kept after email failure');
resendFail115 = false;
cron115 = await runScheduledPriceAlerts115(env);
assert(cron115.fired >= 1 && sentEmail.body.to[0] === 'user@example.com' && sentEmail.body.subject.includes('BTCUSDT'), 'V115 cron emails triggered alert to account owner');
r = await worker.fetch(authed('/portfolio'), env);
pf115 = await r.json();
assert(!pf115.portfolio.priceAlerts.some((a) => a.id === 'cron1'), 'V115 cron removes fired one-time alert');
assert(!JSON.parse(store.get('price-alert-users') || '[]').includes('user@example.com'), 'V115 alert index cleared when no active alerts');
assert(typeof worker.scheduled === 'function', 'V115 worker exposes scheduled() cron handler');

// Test-email endpoint
r = await worker.fetch(req('/alerts/test-email', {}), env);
assert(r.status === 401, 'V115 test-email without token rejected');
r = await worker.fetch(authed('/alerts/test-email', 'POST', {}), env);
assert(r.status === 200 && sentEmail.body.subject.includes('test alert'), 'V115 test-email sends to session email');

const health115 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health115.ok === true && health115.version === 'V134', 'V115 health version');


// ---- V116: server robot tick (cron) + real email trade alerts ----
const NOW116 = Date.now();
const closes116 = (base, steps) => { const c = [...base]; let p = c[c.length - 1]; for (const d of steps) { p += d; c.push(p); } return c; };
const alt116 = (a, b, n) => Array.from({ length: n }, (_, i) => (i % 2 ? b : a));
const buyCloses116 = closes116(Array.from({ length: 236 }, (_, i) => 100 + i), alt116(-3, 1, 14));
const sellCloses116 = closes116(Array.from({ length: 236 }, (_, i) => 400 - i), alt116(3, -1, 14));
const flatCloses116 = Array.from({ length: 250 }, () => 100);
const candles116 = (closes) => closes.map((c, i) => ({ t: i * 3600000, o: c, h: c * 1.001, l: c * 0.999, c, v: 1000 }));
assert(signal116(buyCloses116) === 'BUY BIAS' && entryConfirmation116(buyCloses116).confirmed >= 2, 'V116 server signal BUY BIAS with confirmation');
assert(signal116(sellCloses116) === 'SELL BIAS', 'V116 server signal SELL BIAS');
assert(signal116(flatCloses116) === 'HOLD' && marketRegime116(candles116(buyCloses116)).tradeable === true, 'V116 flat HOLD, buy regime tradeable');
assert(robotDecision116({ signal: 'HOLD', price: 97, entry: 100, units: 1, cash: 0, settings: { stopLoss: 2, takeProfit: 4 }, openPositions: 1 }).reason === 'stop-loss', 'V116 decision stop-loss');
assert(robotDecision116({ signal: 'HOLD', price: 105, entry: 100, units: 1, cash: 0, settings: { stopLoss: 2, takeProfit: 4 }, openPositions: 1 }).reason === 'take-profit', 'V116 decision take-profit');
assert(liquidationPrice116(100, 5) === 80.5 && liquidationPrice116(100, 1) === 0, 'V116 liquidation price math');

const robot116 = (over = {}) => ({ on: true, amount: 100, stopLoss: 2, takeProfit: 4, maxPositions: 1, assets: 'BTCUSDT',
  emailAlerts: true, leverage: 1, cooldownMin: 15, dailyTradeLimit: 5, minRiskReward: 1.5, requireConfirmation: true, ...over });
const seed116 = (email, pf, updatedAt = 0) => store.set('portfolio:' + email, JSON.stringify({ portfolio: pf, revision: 3, updatedAt }));
const stored116 = (email) => JSON.parse(store.get('portfolio:' + email)).portfolio;
const market116 = (prices = {}, candlesBy = {}) => ({ prices: { BTCUSDT: 100000, ETHUSDT: 3000, SOLUSDT: 200, BNBUSDT: 600, XRPUSDT: 2, ADAUSDT: 1, DOGEUSDT: 0.3, SHIBUSDT: 0.00002, ...prices },
  candlesBy: { BTCUSDT: candles116(buyCloses116), ETHUSDT: candles116(flatCloses116), ...candlesBy } });

// Server tick executes a paper BUY and emails a digest to the account owner
seed116('robot116@example.com', { cash: 10000, positions: {}, entries: {}, trades: [], robot: robot116() });
sentEmail = null;
let tick116 = await tickUserRobot116(env, 'robot116@example.com', market116(), NOW116);
assert(tick116.trades.length === 1 && tick116.trades[0].side === 'BUY' && tick116.trades[0].s === 'BTCUSDT', 'V116 server tick BUY paper trade');
assert(stored116('robot116@example.com').cash === 9900 && stored116('robot116@example.com').positions.BTCUSDT > 0, 'V116 server BUY saved to portfolio');
assert(stored116('robot116@example.com').trades[0].source === 'robot' && stored116('robot116@example.com').trades[0].note === 'server cron', 'V116 server trade labelled robot/server cron');
assert(stored116('robot116@example.com').robotRuntime.lastTickAt === NOW116, 'V116 lastTickAt persisted');
assert(tick116.emailed === true && sentEmail.body.to[0] === 'robot116@example.com' && sentEmail.body.subject.includes('V134') && sentEmail.body.text.includes('PAPER'), 'V116 digest email to account owner only');
assert(JSON.parse(store.get('robot-users') || '[]').includes('robot116@example.com'), 'V116 robot-users index maintained on save');

// Browser-active skip prevents double trades; force overrides for manual tick
seed116('active116@example.com', { cash: 10000, positions: {}, entries: {}, trades: [], robot: robot116() }, NOW116);
tick116 = await tickUserRobot116(env, 'active116@example.com', market116(), NOW116 + 1000);
assert(tick116.skipped === 'browser-active' && tick116.trades.length === 0, 'V116 server skips while browser active');
tick116 = await tickUserRobot116(env, 'active116@example.com', market116(), NOW116 + 1000, { force: true });
assert(tick116.trades.length === 1, 'V116 forced manual tick trades');
// Robot off + lock held
seed116('off116@example.com', { cash: 10000, positions: {}, entries: {}, trades: [], robot: robot116({ on: false }) });
assert((await tickUserRobot116(env, 'off116@example.com', market116(), NOW116)).skipped === 'robot-off', 'V116 robot-off skipped');
seed116('lock116@example.com', { cash: 10000, positions: {}, entries: {}, trades: [], robot: robot116() });
store.set('robot-lock:lock116@example.com', String(NOW116));
assert((await tickUserRobot116(env, 'lock116@example.com', market116(), NOW116)).skipped === 'locked', 'V116 KV lock serializes ticks');
store.delete('robot-lock:lock116@example.com');

// Duplicate-signal guard + cooldown block entries; exits ignore cooldown
const dupKey116 = 'BTCUSDT|BUY BIAS|' + (249 * 3600000);
seed116('dup116@example.com', { cash: 10000, positions: {}, entries: {}, trades: [], robot: robot116(),
  robotRuntime: { lastRobotAt: {}, lastSignalKeys: { BTCUSDT: dupKey116 }, lastTickAt: 0, startedAt: 0 } });
assert((await tickUserRobot116(env, 'dup116@example.com', market116(), NOW116)).trades.length === 0, 'V116 duplicate signal avoided server-side');
seed116('cool116@example.com', { cash: 10000, positions: {}, entries: {}, trades: [], robot: robot116(),
  robotRuntime: { lastRobotAt: { BTCUSDT: NOW116 }, lastSignalKeys: {}, lastTickAt: 0, startedAt: 0 } });
assert((await tickUserRobot116(env, 'cool116@example.com', market116(), NOW116 + 60000)).trades.length === 0, 'V116 cooldown blocks server entry');
seed116('sl116@example.com', { cash: 9900, positions: { BTCUSDT: 0.001 }, entries: { BTCUSDT: 100000 }, margins: { BTCUSDT: 100 },
  trades: [], robot: robot116(), robotRuntime: { lastRobotAt: { BTCUSDT: NOW116 }, lastSignalKeys: {}, lastTickAt: 0, startedAt: 0 } });
tick116 = await tickUserRobot116(env, 'sl116@example.com', market116({ BTCUSDT: 97000 }), NOW116 + 60000);
assert(tick116.trades.length === 1 && tick116.trades[0].side === 'SELL' && tick116.trades[0].pnl === -3, 'V116 stop-loss exit ignores cooldown, pnl -3');

// Take-profit, trailing stop, liquidation (loss capped at margin)
seed116('tp116@example.com', { cash: 9900, positions: { BTCUSDT: 0.001 }, entries: { BTCUSDT: 100000 }, margins: { BTCUSDT: 100 }, trades: [], robot: robot116() });
tick116 = await tickUserRobot116(env, 'tp116@example.com', market116({ BTCUSDT: 105000 }), NOW116);
assert(tick116.trades.length === 1 && tick116.trades[0].reason === 'take-profit' && tick116.trades[0].pnl === 5, 'V116 take-profit exit pnl +5');
seed116('trail116@example.com', { cash: 9900, positions: { BTCUSDT: 0.001 }, entries: { BTCUSDT: 100000 }, margins: { BTCUSDT: 100 },
  trailingPeaks: { BTCUSDT: 110000 }, trades: [], robot: robot116({ trailingStopEnabled: true, trailingStopPct: 1.5, takeProfit: 50 }) });
tick116 = await tickUserRobot116(env, 'trail116@example.com', market116({ BTCUSDT: 108000 }), NOW116);
assert(tick116.trades.length === 1 && tick116.trades[0].reason === 'trailing stop', 'V116 trailing-stop exit');
seed116('liq116@example.com', { cash: 9900, positions: { BTCUSDT: 0.005 }, entries: { BTCUSDT: 100000 }, margins: { BTCUSDT: 100 },
  leverageBy: { BTCUSDT: 5 }, trades: [], robot: robot116({ leverage: 5 }) });
tick116 = await tickUserRobot116(env, 'liq116@example.com', market116({ BTCUSDT: 79000 }), NOW116);
assert(tick116.trades.length === 1 && tick116.trades[0].reason === 'liquidation' && tick116.trades[0].pnl === -100
  && stored116('liq116@example.com').cash === 9900, 'V116 liquidation, loss capped at margin');

// Auto-stops: drawdown, daily loss, emergency — robot turned OFF + email note
seed116('dd116@example.com', { cash: 10000, positions: {}, entries: {}, trades: [], peakValue: 20000, robot: robot116({ maxDrawdownPct: 10 }) });
sentEmail = null;
tick116 = await tickUserRobot116(env, 'dd116@example.com', market116(), NOW116);
assert(tick116.trades.length === 0 && stored116('dd116@example.com').robot.on === false && tick116.stopped.includes('drawdown'), 'V116 drawdown auto-stop');
assert(sentEmail && sentEmail.body.to[0] === 'dd116@example.com' && sentEmail.body.text.includes('drawdown'), 'V116 auto-stop emailed');
seed116('dl116@example.com', { cash: 9750, positions: {}, entries: {}, robot: robot116(),
  trades: [{ id: 'x1', ts: NOW116, s: 'BTCUSDT', side: 'SELL', amount: 100, price: 90000, pnl: -250, source: 'robot' }],
  risk: { riskPct: 1, stopDistancePct: 2, maxDailyLoss: 200, maxDailyLossEnabled: true } });
tick116 = await tickUserRobot116(env, 'dl116@example.com', market116(), NOW116);
assert(stored116('dl116@example.com').robot.on === false && tick116.stopped.includes('daily loss'), 'V116 daily-loss auto-stop');
seed116('em116@example.com', { cash: 10000, positions: {}, entries: {}, trades: [], robot: robot116({ emergencyStop: true }) });
tick116 = await tickUserRobot116(env, 'em116@example.com', market116(), NOW116);
assert(stored116('em116@example.com').robot.on === false && tick116.stopped.includes('emergency'), 'V116 emergency stop turns robot off');

// Email failure / rate limit never roll back server trades
seed116('fail116@example.com', { cash: 10000, positions: {}, entries: {}, trades: [], robot: robot116() });
resendFail115 = true;
tick116 = await tickUserRobot116(env, 'fail116@example.com', market116(), NOW116);
resendFail115 = false;
assert(tick116.trades.length === 1 && tick116.emailed === false && stored116('fail116@example.com').positions.BTCUSDT > 0, 'V116 email failure keeps server trade');
seed116('rl116@example.com', { cash: 10000, positions: {}, entries: {}, trades: [], robot: robot116() });
store.set('alert-rl:rl116@example.com', '20');
tick116 = await tickUserRobot116(env, 'rl116@example.com', market116(), NOW116);
assert(tick116.trades.length === 1 && tick116.emailed === false, 'V116 digest rate limit blocks email, not trade');

// Cron runner: robot-users index, empty index, legacy scan fallback
seed116('cron116@example.com', { cash: 10000, positions: {}, entries: {}, trades: [], robot: robot116() });
store.set('robot-users', JSON.stringify(['cron116@example.com']));
let cron116 = await runScheduledRobot116(env, Date.now());
assert(cron116.ticked === 1 && cron116.trades === 1 && stored116('cron116@example.com').positions.BTCUSDT > 0, 'V116 cron ticks indexed robot account (mock klines)');
store.set('robot-users', '[]');
cron116 = await runScheduledRobot116(env, Date.now());
assert(cron116.users === 0 && cron116.trades === 0, 'V116 empty robot index = no cron work');
store.delete('robot-users');
cron116 = await runScheduledRobot116(env, Date.now());
assert(cron116.ticked >= 1 && JSON.parse(store.get('robot-users') || '[]').includes('cron116@example.com'), 'V116 legacy fallback scans portfolios and rebuilds index');

// Manual POST /robot/tick: auth, robot-off message, forced tick, rate limit
r = await worker.fetch(req('/robot/tick', {}), env);
assert(r.status === 401, 'V116 POST /robot/tick without token rejected');
await worker.fetch(authed('/robot', 'PUT', { robot: { on: false } }), env);
r = await worker.fetch(authed('/robot/tick', 'POST', {}), env);
assert(r.status === 200 && (await r.json()).message.includes('OFF'), 'V116 manual tick explains robot OFF');
await worker.fetch(authed('/robot', 'PUT', { robot: { on: true, assets: 'BTCUSDT', amount: 100, emailAlerts: false } }), env);
r = await worker.fetch(authed('/robot/tick', 'POST', {}), env);
let manual116 = await r.json();
assert(r.status === 200 && manual116.ok && manual116.portfolio && Number.isFinite(manual116.revision), 'V116 manual server tick returns portfolio + revision');
for (let i = 0; i < 11; i++) await worker.fetch(authed('/robot/tick', 'POST', {}), env);
r = await worker.fetch(authed('/robot/tick', 'POST', {}), env);
assert(r.status === 429, 'V116 manual server tick rate limit 12/hour');
await worker.fetch(authed('/robot', 'PUT', { robot: { on: false } }), env);

const health116 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health116.ok === true && health116.version === 'V134', 'V120 health version');


// ---- V117: top-20 coins, merged news, FG history, richer CMC ----
assert(mergeNewsItems([[{ title: 'A', link: 'https://x/1?utm=1', publishedAt: 'Fri, 18 Dec 2026 10:00:00 GMT' }], [{ title: 'a', link: 'https://y/2', publishedAt: 'Fri, 18 Dec 2026 11:00:00 GMT' }, { title: 'B', link: 'https://y/3', publishedAt: 'Fri, 18 Dec 2026 12:00:00 GMT' }]]).map((x) => x.title).join() === 'B,A', 'V117 mergeNewsItems dedupes + sorts newest first');
assert(parseFearGreedHistory({ data: [{ value: '50', value_classification: 'Neutral', timestamp: '10' }, { value: 'bad' }, { value: '40', timestamp: '9' }] }).history.length === 2, 'V117 parseFearGreedHistory skips invalid rows');
assert(parseCmcSymbols('trx,link,pepe,FAKE').join() === 'TRX,LINK,PEPE', 'V117 CMC symbols include new top-20 coins');
r = await worker.fetch(new Request('https://worker.test/cmc/quotes?symbols=TRX,LINK,PEPE'), env);
cmc = await r.json();
assert(r.status === 200 && cmc.ok && cmc.quotes.TRX.rank === 8 && cmc.quotes.PEPE.percentChange7d === 3.5 && cmc.quotes.LINK.percentChange30d === -2, 'V117 CMC quotes for new coins with 7d/30d changes');
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, positions: { TRXUSDT: 100, PEPEUSDT: 1000000, FAKEUSDT: 5 }, robot: { on: false, maxPositions: 20, assets: 'ALL' } }), env);
saved = await r.json();
assert(saved.portfolio.positions.TRXUSDT === 100 && saved.portfolio.positions.PEPEUSDT === 1000000 && !('FAKEUSDT' in saved.portfolio.positions) && saved.portfolio.robot.maxPositions === 20, 'V117 portfolio keeps top-20 positions, maxPositions 20');
const health117 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health117.ok === true && health117.version === 'V134', 'V120 health version');


// ---- V118: real server backtest + real leaderboard + security hardening ----
assert(sanitizeBacktestParams118({ symbol: 'FAKEUSDT' }) === null, 'V118 backtest rejects unsupported symbol');
const btParams118 = sanitizeBacktestParams118({ symbol: 'BTCUSDT', interval: 'bogus', limit: 99999, feePct: 99, slippagePct: -1, cooldownBars: 999, settings: { amount: 1000, leverage: 99, stopLoss: 2, takeProfit: 4 } });
assert(btParams118.interval === '1h' && btParams118.limit === 1000 && btParams118.feePct === 5 && btParams118.slippagePct === 0 && btParams118.cooldownBars === 100 && btParams118.settings.leverage === 5, 'V118 backtest params allowlisted/clamped');
// Deterministic candles: uptrend + pullback (BUY BIAS) then a crash candle.
const closes118 = [];
for (let i = 0; i < 236; i++) closes118.push(100 + i);
let p118 = closes118[closes118.length - 1];
for (let i = 0; i < 14; i++) { p118 += i % 2 ? 1 : -3; closes118.push(p118); }
const candles118 = closes118.map((c, i) => ({ t: i * 3600000, o: c, h: c * 1.001, l: c * 0.999, c, v: 1000 }));
const btFee118 = runServerBacktest118(candles118, sanitizeBacktestParams118({ symbol: 'BTCUSDT', feePct: 1, slippagePct: 0.5, settings: { amount: 1000, stopLoss: 2, takeProfit: 4, requireConfirmation: false, minRiskReward: 0 } }));
const btFree118 = runServerBacktest118(candles118, sanitizeBacktestParams118({ symbol: 'BTCUSDT', feePct: 0, slippagePct: 0, settings: { amount: 1000, stopLoss: 2, takeProfit: 4, requireConfirmation: false, minRiskReward: 0 } }), { legacy: true });
assert(btFee118.totalTrades >= 1 && btFee118.feesPaid > 0 && btFree118.feesPaid === 0, 'V118 server backtest trades on real-shaped candles, fees applied, legacy fee-free');
assert(btFee118.buyHold && Number.isFinite(btFee118.buyHold.totalPnlPct) && btFee118.equity.length <= 201 && btFee118.exposurePct >= 0, 'V118 backtest buy-and-hold benchmark + downsampled equity + exposure');
const crash118 = [...candles118, { t: 999 * 3600000, o: p118, h: p118, l: p118 * 0.5, c: p118 * 0.7, v: 5000 }];
const btLiq118 = runServerBacktest118(crash118, sanitizeBacktestParams118({ symbol: 'BTCUSDT', feePct: 0.1, slippagePct: 0, settings: { amount: 5000, leverage: 5, stopLoss: 50, takeProfit: 500, requireConfirmation: false, minRiskReward: 0, maxDrawdownPct: 0.5 } }));
assert(btLiq118.trades.some((x) => x.side === 'SELL' && x.reason === 'liquidation'), 'V118 backtest intrabar liquidation on candle low');
assert(btLiq118.haltedByDrawdown === true, 'V118 backtest max-drawdown entry halt');
const m118 = backtestMetrics118([{ side: 'SELL', pnl: 100 }, { side: 'SELL', pnl: -50 }], [10000, 10100, 10050], 10000, 10050, '1h');
assert(m118.winRate === 50 && m118.profitFactor === 2 && m118.expectancy === 25 && m118.maxDrawdownPct > 0, 'V118 backtest metrics math');
// Endpoint: mock klines (250 candles) + candle cache + legacy comparison.
r = await worker.fetch(req('/backtest', { symbol: 'BTCUSDT', interval: '1h', limit: 500, feePct: 0.1, slippagePct: 0.05, settings: { amount: 1000, stopLoss: 2, takeProfit: 4 } }), env);
let bt118 = await r.json();
assert(r.status === 200 && bt118.ok && bt118.server === true && bt118.candles === 250 && Number.isFinite(bt118.result.finalValue) && bt118.legacy.feesPaid === 0, 'V118 POST /backtest server result + legacy comparison');
r = await worker.fetch(req('/backtest', { symbol: 'BTCUSDT', interval: '1h', limit: 500, settings: { amount: 1000 } }), env);
bt118 = await r.json();
assert(r.status === 200 && bt118.cachedCandles === true && store.has('bt-candles:BTCUSDT:1h:500'), 'V118 backtest candles KV-cached 5 min');
r = await worker.fetch(req('/backtest', { symbol: 'FAKEUSDT' }), env);
assert(r.status === 400, 'V118 POST /backtest invalid symbol 400');
// Leaderboard: index + snapshot cache + rank + opt-out invalidation.
r = await worker.fetch(new Request('https://worker.test/leaderboard'), env);
let lb118 = await r.json();
assert(r.status === 200 && lb118.leaderboard.length >= 2 && lb118.leaderboard[0].rank === 1 && lb118.totalOptedIn >= 2 && lb118.fetchedAt, 'V118 leaderboard ranked with totalOptedIn + fetchedAt');
assert(store.has('leaderboard-users') && store.has('leaderboard:v118'), 'V118 leaderboard opt-in index + snapshot cache stored');
r = await worker.fetch(new Request('https://worker.test/leaderboard'), env);
lb118 = await r.json();
assert(lb118.cached === true, 'V118 leaderboard second call served from snapshot cache');
await worker.fetch(authed2('/profile', 'PUT', { username: 'second_trader', leaderboardOptIn: false }), env);
r = await worker.fetch(new Request('https://worker.test/leaderboard'), env);
lb118 = await r.json();
assert(!lb118.leaderboard.some((x) => x.username === 'second_trader') && lb118.cached === false, 'V118 leaderboard opt-out invalidates snapshot immediately');
await worker.fetch(authed2('/profile', 'PUT', { username: 'second_trader', leaderboardOptIn: true }), env);
const row118 = leaderboardRow118('x_trader', { cash: 9000, positions: { BTCUSDT: 0.02 }, entries: { BTCUSDT: 50000 }, margins: { BTCUSDT: 1000 }, trades: [], equity: [], robot: { leverage: 1, dcaEnabled: false, amount: 100, stopLoss: 2, takeProfit: 4, maxPositions: 1, assets: 'BOTH' } }, { BTCUSDT: 100000 });
assert(row118.pnlPct === 10 && row118.priced === true, 'V118 leaderboardRow values leveraged equity at live price');
// Security hardening: headers, CORS, method/content-type/body guards.
r = await worker.fetch(new Request('https://worker.test/health', { headers: { Origin: 'https://evil.example' } }), env);
assert(r.headers.get('x-content-type-options') === 'nosniff' && r.headers.get('cache-control') === 'no-store' && r.headers.get('x-frame-options') === 'DENY', 'V118 security headers on API responses');
assert(r.headers.get('access-control-allow-origin') === null, 'V118 CORS does not echo disallowed origin');
r = await worker.fetch(new Request('https://worker.test/health', { method: 'DELETE' }), env);
assert(r.status === 405, 'V118 method allowlist rejects DELETE');
r = await worker.fetch(new Request('https://worker.test/backtest', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: '{}' }), env);
assert(r.status === 415, 'V118 JSON content-type required');
r = await worker.fetch(new Request('https://worker.test/backtest', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': '3000000' }, body: '{}' }), env);
assert(r.status === 413, 'V118 body size cap 413');
// Per-IP OTP rate limit (distinct emails, same IP): 20 allowed, 21st blocked.
let ipStatus118 = 0;
for (let i = 0; i < 21; i++) {
  const rr = await worker.fetch(new Request('https://worker.test/auth/request-otp', { method: 'POST',
    headers: { 'Content-Type': 'application/json', 'cf-connecting-ip': '203.0.113.7' },
    body: JSON.stringify({ email: 'ip118_' + i + '@example.com' }) }), env);
  ipStatus118 = rr.status;
}
assert(ipStatus118 === 429, 'V118 per-IP OTP request rate limit');
assert(![...store.keys()].some((k) => k.includes('203.0.113.7')), 'V118 client IP hashed, never stored raw');
// Forged long-lived session token rejected even with a valid signature.
{
  const enc118 = new TextEncoder();
  const b64url118 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const now118 = Math.floor(Date.now() / 1000);
  const payload118 = b64url118(enc118.encode(JSON.stringify({ sub: 'user@example.com', typ: 'session', iat: now118, exp: now118 + 365 * 86400 })));
  const key118 = await crypto.subtle.importKey('raw', enc118.encode(env.OTP_PEPPER), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig118 = b64url118(await crypto.subtle.sign('HMAC', key118, enc118.encode(payload118)));
  assert(await verifySessionToken(env, payload118 + '.' + sig118) === null, 'V118 session token max-lifetime enforced');
  assert(await verifySessionToken(env, 'a.b.c') === null && await verifySessionToken(env, '') === null, 'V118 malformed session tokens rejected');
}
const health118 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health118.ok === true && health118.version === 'V134', 'V120 health version');

const health119 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health119.ok === true && health119.version === 'V134', 'V120 health version');

// ---- V123: repeat/expiry/paused alerts + server-enforced email preferences ----
const now123 = Date.now();
assert(emailPrefs123({}).priceAlerts === true && emailPrefs123({ robot: { emailAlerts: true } }).robotTrades === true && emailPrefs123({ emailPrefs: { priceAlerts: false, robotTrades: false }, robot: { emailAlerts: true } }).robotTrades === false, 'V123 emailPrefs defaults + explicit off wins');
assert(priceAlertTriggered115({ condition: 'above', price: 100, active: false }, 200, now123) === false, 'V123 paused alert never fires');
assert(priceAlertTriggered115({ condition: 'above', price: 100, active: true, expiresAt: now123 - 1 }, 200, now123) === false, 'V123 expired alert never fires');
assert(priceAlertTriggered115({ condition: 'above', price: 100, active: true, repeatHours: 6, lastTriggeredAt: now123 - 3600000 }, 200, now123) === false, 'V123 repeat alert in cooldown');
assert(priceAlertTriggered115({ condition: 'above', price: 100, active: true, repeatHours: 6, lastTriggeredAt: now123 - 7 * 3600000, triggeredAt: now123 - 7 * 3600000 }, 200, now123) === true, 'V123 repeat alert refires after cooldown');
// Seed: repeating alert + one-time alert, price emails OFF in prefs -> fire without email, repeat stays
store.set('portfolio:alerts123@example.com', JSON.stringify({ portfolio: { cash: 10000, positions: {}, entries: {}, trades: [],
  emailPrefs: { priceAlerts: false, robotTrades: false },
  priceAlerts: [
    { id: 'rep123', symbol: 'BTCUSDT', condition: 'above', price: 90000, active: true, email: true, repeatHours: 6, note: 'watch', createdAt: 1 },
    { id: 'once123', symbol: 'ETHUSDT', condition: 'below', price: 4000, active: true, email: true, createdAt: 2 },
    { id: 'pause123', symbol: 'BTCUSDT', condition: 'above', price: 1, active: false, createdAt: 3 },
  ] }, revision: 1, updatedAt: 0 }));
sentEmail = null;
let chk123 = await checkUserPriceAlerts115(env, 'alerts123@example.com', { BTCUSDT: 100000, ETHUSDT: 3000 }, now123);
let pf123 = JSON.parse(store.get('portfolio:alerts123@example.com')).portfolio;
assert(chk123.fired === 2 && chk123.emailed === 0 && sentEmail === null, 'V123 prefs off: alerts fire, no email sent');
assert(pf123.priceAlerts.some((a) => a.id === 'rep123' && a.triggerCount === 1 && a.lastTriggeredAt === now123 && a.note === 'watch'), 'V123 repeating alert stays active with firing count + note');
assert(!pf123.priceAlerts.some((a) => a.id === 'once123') && pf123.priceAlerts.some((a) => a.id === 'pause123'), 'V123 one-time removed, paused kept');
assert(pf123.emailPrefs.priceAlerts === false && pf123.emailPrefs.robotTrades === false, 'V123 email prefs persisted through sanitize');
// Cooldown: immediate recheck does not refire repeat alert
chk123 = await checkUserPriceAlerts115(env, 'alerts123@example.com', { BTCUSDT: 100000, ETHUSDT: 3000 }, now123 + 3600000);
assert(chk123.fired === 0, 'V123 repeat cooldown blocks refire for 6h');
// After cooldown with prefs ON: emails and increments count
pf123 = JSON.parse(store.get('portfolio:alerts123@example.com')).portfolio;
pf123.emailPrefs = { priceAlerts: true, robotTrades: false };
store.set('portfolio:alerts123@example.com', JSON.stringify({ portfolio: pf123, revision: 9, updatedAt: 0 }));
sentEmail = null;
chk123 = await checkUserPriceAlerts115(env, 'alerts123@example.com', { BTCUSDT: 100000, ETHUSDT: 3000 }, now123 + 7 * 3600000);
pf123 = JSON.parse(store.get('portfolio:alerts123@example.com')).portfolio;
assert(chk123.fired === 1 && chk123.emailed === 1 && sentEmail.body.to[0] === 'alerts123@example.com', 'V123 after cooldown + prefs on: email sent to owner');
assert(pf123.priceAlerts.find((a) => a.id === 'rep123').triggerCount === 2, 'V123 trigger count increments');
// Sanitize clamps bogus repeat/expiry/note via portfolio save path
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 10000, trades: [], priceAlerts: [{ id: 'x123', symbol: 'BTCUSDT', condition: 'above', price: 1, repeatHours: 999, expiresAt: -5, note: 'n'.repeat(200) }] }), env);
pf123 = (await r.json()).portfolio;
assert(pf123.priceAlerts[0].repeatHours === 0 && pf123.priceAlerts[0].expiresAt === 0 && pf123.priceAlerts[0].note.length === 80, 'V123 sanitize clamps repeat/expiry/note');
const health123 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health123.ok === true && health123.version === 'V134', 'V123 health version');


// ---- V126: real settings sync + real server backups ----
assert(sanitizeUiSettings126({theme:'neon',lang:'ar',timeframe:'7m',selected:'DOGE2',customTheme:{accent:'red',radius:999},density:'wide'}).theme==='dark'
  && sanitizeUiSettings126({lang:'ar'}).lang==='en' && sanitizeUiSettings126({timeframe:'7m'}).timeframe==='1h'
  && sanitizeUiSettings126({selected:'DOGE2'}).selected==='BTCUSDT'
  && sanitizeUiSettings126({customTheme:{accent:'red',radius:999}}).customTheme.accent==='#a7f36b'
  && sanitizeUiSettings126({customTheme:{radius:999}}).customTheme.radius===28, 'V126 ui settings sanitize clamps bogus values');
assert(sanitizeUiSettings126({theme:'light',lang:'fr',timeframe:'4h',selected:'ETHUSDT',density:'compact',a11y:{largeText:true}}).lang==='fr'
  && sanitizeUiSettings126({theme:'light'}).theme==='light', 'V126 ui settings keep valid values');
assert(backupHash126('abc')===backupHash126('abc') && backupHash126('abc')!==backupHash126('abd') && backupMeta126({id:'x',portfolio:{cash:1}}).portfolio===undefined, 'V126 backup hash stable + meta strips portfolio');
// unauthenticated guards
r = await worker.fetch(new Request('https://worker.test/backups'), env);
assert(r.status === 401, 'V126 backups list requires auth');
r = await worker.fetch(new Request('https://worker.test/settings'), env);
assert(r.status === 401, 'V126 settings requires auth');
// seed a known portfolio for the authed user, then settings sync
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 9000, trades: [{ s:'BTCUSDT', side:'BUY', amount:100, price:50000, ts:1 }] }), env);
let pf126 = await r.json();
assert(r.status === 200 && pf126.portfolio.cash === 9000, 'V126 seed portfolio saved');
r = await worker.fetch(authed('/settings', 'PUT', { uiSettings:{ theme:'light', lang:'es', timeframe:'15m', selected:'SOLUSDT', density:'compact', customTheme:{preset:'custom',accent:'#112233',bg:'#000000',surface:'#111111',text:'#ffffff',radius:8}, a11y:{largeText:true} }, baseRevision: pf126.revision }), env);
let set126 = await r.json();
assert(r.status === 200 && set126.uiSettings.theme === 'light' && set126.uiSettings.lang === 'es' && set126.uiSettings.selected === 'SOLUSDT' && set126.uiSettings.customTheme.accent === '#112233' && set126.revision === pf126.revision + 1, 'V126 settings sync saves + bumps revision');
r = await worker.fetch(authed('/settings', 'GET'), env);
set126 = await r.json();
assert(set126.uiSettings.timeframe === '15m' && set126.uiSettings.density === 'compact' && set126.uiSettings.a11y.largeText === true, 'V126 settings read back on another device');
// stale device -> 409 with server settings, no clobber
r = await worker.fetch(authed('/settings', 'PUT', { uiSettings:{ theme:'dark' }, baseRevision: pf126.revision }), env);
set126 = await r.json();
assert(r.status === 409 && set126.uiSettings.theme === 'light', 'V126 stale settings save rejected 409');
// settings merge does not clobber cash/trades
r = await worker.fetch(authed('/portfolio', 'GET'), env);
pf126 = await r.json();
assert(pf126.portfolio.cash === 9000 && pf126.portfolio.trades.length === 1 && pf126.portfolio.ui126.theme === 'light', 'V126 settings merge keeps portfolio + ui126 persisted');
// create backup, change portfolio, restore with safety backup
r = await worker.fetch(authed('/backups', 'POST', { name:'Before test' }), env);
let bk126 = await r.json();
assert(r.status === 200 && bk126.backup.name === 'Before test' && bk126.backup.cash === 9000 && bk126.backup.portfolio === undefined && bk126.backups.length === 1, 'V126 server backup created, meta only in response');
const bkId126 = bk126.backup.id;
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 5000, trades: [] }), env);
pf126 = await r.json();
r = await worker.fetch(authed('/backups/restore', 'POST', { id: bkId126, baseRevision: pf126.revision }), env);
bk126 = await r.json();
assert(r.status === 200 && bk126.portfolio.cash === 9000 && bk126.portfolio.trades.length === 1 && bk126.safetyBackup && bk126.backups.length === 2, 'V126 restore brings back snapshot + safety backup of previous state');
// restore unknown id -> 404; delete works
r = await worker.fetch(authed('/backups/restore', 'POST', { id:'nope126' }), env);
assert(r.status === 404, 'V126 restore unknown backup 404');
r = await worker.fetch(authed('/backups/delete', 'POST', { id: bkId126 }), env);
bk126 = await r.json();
assert(r.status === 200 && bk126.backups.length === 1 && bk126.backups[0].auto === true, 'V126 backup delete leaves safety backup');
// max 5 backups, newest first
for (let i = 0; i < 6; i++) { r = await worker.fetch(authed('/backups', 'POST', { name:'B' + i }), env); }
bk126 = await r.json();
assert(bk126.backups.length === 5 && bk126.backups[0].name === 'B5', 'V126 backups capped at 5 newest first');
const health126 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health126.ok === true && health126.version === 'V134', 'V126 health version');


// ---- V127: daily email digest (server cron, deduped, opt-in) ----
assert(digestHour127(0) === 0 && digestHour127(23) === 23 && digestHour127(24) === 7 && digestHour127('x') === 7 && digestHour127(undefined) === 7, 'V127 digest hour sanitize clamps');
assert(emailPrefs123({}).dailyDigest === false && emailPrefs123({}).digestHourUtc === 7 && emailPrefs123({ emailPrefs: { dailyDigest: true, digestHourUtc: 99 } }).digestHourUtc === 7, 'V127 emailPrefs digest defaults + clamp');
const now127 = Date.UTC(2026, 11, 19, 8, 0, 0); // 08:00 UTC
assert(digestDue127({ dailyDigest: true, digestHourUtc: 7 }, '', now127) === true, 'V127 digest due after chosen hour');
assert(digestDue127({ dailyDigest: true, digestHourUtc: 9 }, '', now127) === false, 'V127 digest not due before chosen hour');
assert(digestDue127({ dailyDigest: true, digestHourUtc: 7 }, '2026-12-19', now127) === false, 'V127 digest dedupe same UTC day');
assert(digestDue127({ dailyDigest: false, digestHourUtc: 0 }, '', now127) === false, 'V127 digest opt-in required');
const digest127 = buildDailyDigest127(
  { cash: 9000, positions: { BTCUSDT: 0.01 }, entries: { BTCUSDT: 90000 }, margins: { BTCUSDT: 900 },
    trades: [{ ts: now127 - 3600000, side: 'SELL', pnl: 50 }, { ts: now127 - 90000000, side: 'SELL', pnl: 999 }],
    robot: { on: true }, priceAlerts: [{ symbol: 'ETHUSDT', condition: 'above', price: 4000, active: true }, { symbol: 'SOLUSDT', condition: 'below', price: 100, active: false }] },
  { prices: { BTCUSDT: 100000, ETHUSDT: 3000, SOLUSDT: 200 }, changes: { BTCUSDT: 2.5, ETHUSDT: -1.25, SOLUSDT: 5 } }, now127);
assert(digest127.summary.value === 10000 && digest127.summary.openPositions === 1 && digest127.summary.trades24h === 1 && digest127.summary.realized24h === 50 && digest127.summary.activeAlerts === 1 && digest127.summary.robotOn === true, 'V127 digest summary math (value/positions/24h/alerts/robot)');
assert(digest127.subject.includes('V134') && digest127.text.includes('BTCUSDT') && digest127.text.includes('Top 24h gainers') && digest127.text.includes('PAPER MODE'), 'V127 digest text has positions, movers, paper label');
// Seed opted-in account; cron sends once, dedupes, failure does not mark day
store.set('portfolio:digest127@example.com', JSON.stringify({ portfolio: { cash: 10000, positions: {}, entries: {}, trades: [], robot: { on: false }, priceAlerts: [], emailPrefs: { priceAlerts: true, robotTrades: false, dailyDigest: true, digestHourUtc: 7 } }, revision: 1, updatedAt: 0 }));
store.set('digest-users', JSON.stringify(['digest127@example.com']));
sentEmail = null;
let cron127 = await runScheduledDailyDigest127(env, now127);
assert(cron127.due === 1 && cron127.sent === 1 && sentEmail.body.to[0] === 'digest127@example.com' && sentEmail.body.subject.includes('Daily digest'), 'V127 cron digest sent to opted-in owner');
cron127 = await runScheduledDailyDigest127(env, now127 + 3600000);
assert(cron127.due === 0 && cron127.sent === 0, 'V127 cron digest deduped same day');
const nextDay127 = now127 + 86400000;
resendFail115 = true;
let send127 = await sendDailyDigest127(env, 'digest127@example.com', nextDay127);
assert(send127.sent === false && JSON.parse(store.get('digest:digest127@example.com')).lastDay === '2026-12-19', 'V127 failed digest does not mark the day');
resendFail115 = false;
send127 = await sendDailyDigest127(env, 'digest127@example.com', nextDay127 + 300000);
assert(send127.sent === true && JSON.parse(store.get('digest:digest127@example.com')).lastDay === '2026-12-20', 'V127 digest retries next cron and marks day after success');
// Opted-out account never due via cron index fallback scan is covered by digestDue127; manual endpoints require auth
r = await worker.fetch(req('/alerts/digest-preview', {}), env);
assert(r.status === 401, 'V127 digest preview requires auth');
r = await worker.fetch(req('/alerts/digest-now', {}), env);
assert(r.status === 401, 'V127 digest-now requires auth');
// Authenticated preview + send-now (authed helper from earlier blocks uses user@example.com token)
r = await worker.fetch(authed('/alerts/digest-preview', 'POST', {}), env);
const prev127 = await r.json();
assert(r.status === 200 && prev127.ok && prev127.text.includes('Daily digest') && prev127.summary && typeof prev127.summary.value === 'number', 'V127 digest preview builds from live prices, no email');
sentEmail = null;
r = await worker.fetch(authed('/alerts/digest-now', 'POST', {}), env);
const nowRes127 = await r.json();
assert(r.status === 200 && nowRes127.ok && sentEmail.body.to[0] === 'user@example.com' && sentEmail.body.subject.includes('Daily digest'), 'V127 digest-now emails account owner');
// Digest prefs persist + clamp through portfolio sanitize; index maintained on save
r = await worker.fetch(authed('/portfolio', 'PUT', { cash: 10000, trades: [], emailPrefs: { dailyDigest: true, digestHourUtc: 42 } }), env);
const pf127 = (await r.json()).portfolio;
assert(pf127.emailPrefs.dailyDigest === true && pf127.emailPrefs.digestHourUtc === 7, 'V127 digest prefs persisted + hour clamped');
assert(JSON.parse(store.get('digest-users') || '[]').includes('user@example.com'), 'V127 digest-users index maintained on save');
const health127 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
assert(health127.ok === true && health127.version === 'V134', 'V127 health version');


console.log('\nAll OTP + V127 daily-digest/browser-notifications + V126 settings-sync/server-backups + V123 alerts-management/email-prefs + V122 portfolio-analytics/CSV-export + V121 chart/order-book + V120 finale-audit/reality-map + V119 mobile/PWA/offline + V118 server-backtest/leaderboard/security + V117 real-data top20/news/FG/CMC + V116 server-robot-tick/email-alerts + V115 server-alerts/robot-runtime/revisions + V111 quantum-lab-state + V110 AI-agent-state + V109 blockchain-state + V108 exchange-state + V107 hedge-fund-state + V106 metaverse-state + V105 signal-market-state + V104 deeper-simulation-state + V103 product-polish-state + V102 verified-record-state + V101 research-lab-state + V100 grand-finale-state + V99 launch-kit-state + V98 trust-center-state + V97 studio-state + V96 copilot/workspace-state + V95 final-polish changelog/audit-state + V94 global-settings lang/rtl/currency/timezone/refresh/backup-slots + V93 automation-center voice/report/smart-alerts/rules/webhook/telegram + V92 NFT-Lab avatar/fusion/staking/reminders/log + V91 game-center state/log + V90 wealth-planner settings/log + V89 social-buzz settings/log + V88 macro-desk settings/log + V87 backtest-lab settings/log + V86 portfolio-risk settings/log + V85 options settings/log + V84 market-structure settings/pairs-log + V83 order-flow/spread-history/execution-quality + V82 indicator overlay prefs + V81 a11y/bottom-nav/FAQ prefs + V80 AI-coach habits/reviews/benchmark/export + V79 DeFi-sim wallet/pools/bridge/swap/sniper/gas + V78 quant-ML settings + V77 patterns settings + V76 charts-pro settings + V75 notifications/watchlists/screener/calendar/recent-commands + V74 academy/scenario/FX/risk-calc + V73 goals/compound/report + V72 derivs/watchlist + V71 pro-orders/margin/prediction/launchpad/referral/security + V70 advisor/competition/theme + V69 rebalance/staking/lending/NFT-market/tournaments/API + V68 grid/DCA/options/futures/tax + V67 strategies/social/badges/drawings/multi-account + V66 lab/QEX/NFT + profile/portfolio + robot + username + avatar + V27 + V28 + V29 + V30 + V32 CoinMarketCap + V34 AI engine tests passed.');




// ---- V131: stronger paper robot (server mirror) ----
{
  const up131 = (()=>{let p=100;const a=[];for(let i=0;i<220;i++){p*=(i%4===3?0.988:1.008);a.push(p)}return a})();
  const down131 = Array.from({ length: 220 }, (_, i) => 300 * Math.pow(0.996, i));
  assert(signalScore131(up131).trendOk === true, 'V131 server uptrend passes trend filter');
  assert(signalScore131(down131).signal !== 'BUY BIAS' && signal116(down131) !== 'BUY BIAS', 'V131 server never buys downtrend');
  const top131 = [...up131];
  for (let i = 1; i <= 10; i++) top131.push(up131[up131.length - 1] * Math.pow(1.03, i));
  assert(signalScore131(top131).signal !== 'BUY BIAS', 'V131 server does not buy the top');
  const set131 = { amount: 100, stopLoss: 2, takeProfit: 4, maxPositions: 2, signalThreshold: 35, requirePullback: true, requireConfirmation: true, minRiskReward: 1.5, trailingStopEnabled: true, trailingStopPct: 1.5, trailingActivatePct: 1, atrStopMult: 2, maxExposurePct: 40 };
  assert(robotDecision116({ signal: 'BUY BIAS', price: 100, entry: 0, units: 0, cash: 1000, settings: set131, openPositions: 0, confirmation: { confirmed: 3, score: 60, trendOk: true, pullbackOk: false, overbought: false } }).reason.includes('pullback'), 'V131 server waits for pullback');
  assert(robotDecision116({ signal: 'HOLD', price: 101.2, entry: 100, units: 1, cash: 0, settings: set131, openPositions: 1, peakPrice: 103 }).reason === 'trailing stop', 'V131 server trailing stop');
  assert(effectiveStops131(set131, 1.5).stopLoss === 3, 'V131 server ATR stop');
  assert(consecutiveLosses131([{ side: 'SELL', source: 'robot', pnl: -1, ts: 2 }, { side: 'SELL', source: 'robot', pnl: -1, ts: 1 }]).streak === 2, 'V131 server loss streak');
  const candles131 = Array.from({ length: 500 }, (_, i) => { const c = 100 * Math.pow(1.002, i) * (1 + 0.02 * Math.sin(i / 9)) * (i % 4 === 3 ? 0.99 : 1); return { t: i * 3600000, o: c, h: c * 1.01, l: c * 0.99, c, v: 1000 }; });
  const val131 = backtestValidation131(candles131, sanitizeBacktestParams118({ symbol: 'BTCUSDT', settings: set131 }));
  assert(['validated out-of-sample', 'weak', 'failed validation', 'insufficient trades'].includes(val131.verdict), 'V131 server out-of-sample validation verdict');
  const health131 = await (await worker.fetch(new Request('http://worker/health'), env)).json();
  assert(health131.ok === true && health131.version === 'V134', 'V131 health version');
}
console.log('V134 health + V131 server robot tests passed.');
