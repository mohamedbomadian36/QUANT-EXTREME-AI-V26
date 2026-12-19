// Local test: mocked KV + mocked Resend fetch. Run: node worker/test/test-otp.mjs
import worker, { verifySessionToken, parseRss, parseFearGreed, parseCmcSymbols, parseCmcQuotes, parseCmcGlobal } from '../src/index.js';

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
let newsFetchCount = 0, fgFetchCount = 0, cmcQuotesFetchCount = 0, cmcGlobalFetchCount = 0, cmcFail = false, lastCmcRequest = null;
globalThis.fetch = async (url, opts) => {
  if (String(url).includes('cointelegraph.com/rss')) {
    newsFetchCount++;
    return { ok: true, status: 200, text: async () => `<?xml version="1.0"?><rss><channel>
      <item><title><![CDATA[Bitcoin &amp; Ethereum rally]]></title><link>https://cointelegraph.com/news/btc-rally</link><pubDate>Fri, 18 Dec 2026 20:00:00 GMT</pubDate></item>
      <item><title>SOL update</title><link>https://cointelegraph.com/news/sol</link><pubDate>Fri, 18 Dec 2026 19:00:00 GMT</pubDate></item>
      <item><title>No link item</title></item>
    </channel></rss>` };
  }
  if (String(url).includes('api.alternative.me/fng')) {
    fgFetchCount++;
    return { ok: true, status: 200, json: async () => ({ data: [{ value: '72', value_classification: 'Greed', timestamp: '1797624000' }] }) };
  }
  if (String(url).includes('pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest')) {
    cmcQuotesFetchCount++;
    lastCmcRequest = { url: String(url), key: opts && opts.headers ? opts.headers['X-CMC_PRO_API_KEY'] : null };
    if (cmcFail) return { ok: false, status: 500, json: async () => ({ status: { error_message: 'mock failure' } }) };
    const cmcRow = (name, rank, price, mcap, vol, supply) => ({ name, cmc_rank: rank, circulating_supply: supply, total_supply: supply, max_supply: null, quote: { USD: { price, volume_24h: vol, market_cap: mcap, percent_change_24h: 1.25, last_updated: '2026-12-18T22:00:00.000Z' } } });
    return { ok: true, status: 200, json: async () => ({ data: {
      BTC: cmcRow('Bitcoin', 1, 100000, 1980000000000, 45000000000, 19800000),
      ETH: [cmcRow('Ethereum', 2, 3000, 360000000000, 18000000000, 120000000)],
      SOL: cmcRow('Solana', 5, 200, 100000000000, 4000000000, 500000000),
      BNB: cmcRow('BNB', 4, 600, 86000000000, 2000000000, 143000000),
      XRP: cmcRow('XRP', 3, 2, 115000000000, 5000000000, 57500000000),
      ADA: cmcRow('Cardano', 9, 1, 35000000000, 900000000, 35000000000),
      DOGE: cmcRow('Dogecoin', 7, 0.3, 44000000000, 3000000000, 147000000000),
      SHIB: cmcRow('Shiba Inu', 12, 0.00002, 11800000000, 400000000, 589000000000000),
    } }) };
  }
  if (String(url).includes('pro-api.coinmarketcap.com/v1/global-metrics/quotes/latest')) {
    cmcGlobalFetchCount++;
    lastCmcRequest = { url: String(url), key: opts && opts.headers ? opts.headers['X-CMC_PRO_API_KEY'] : null };
    if (cmcFail) return { ok: false, status: 500, json: async () => ({ status: { error_message: 'mock failure' } }) };
    return { ok: true, status: 200, json: async () => ({ data: {
      btc_dominance: 57.25, eth_dominance: 10.5, active_cryptocurrencies: 9800,
      quote: { USD: { total_market_cap: 3450000000000, total_volume_24h: 120000000000, last_updated: '2026-12-18T22:00:00.000Z' } },
    } }) };
  }
  if (String(url).includes('api.binance.com')) {
    return { ok: true, status: 200, json: async () => [
      { symbol: 'BTCUSDT', price: '100000' }, { symbol: 'ETHUSDT', price: '3000' },
      { symbol: 'SOLUSDT', price: '200' }, { symbol: 'BNBUSDT', price: '600' },
      { symbol: 'XRPUSDT', price: '2' }, { symbol: 'ADAUSDT', price: '1' },
      { symbol: 'DOGEUSDT', price: '0.3' }, { symbol: 'SHIBUSDT', price: '0.00002' },
    ] };
  }
  sentEmail = { url, body: JSON.parse(opts.body), auth: opts.headers.Authorization };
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
assert(r.status === 200 && health.version === 'V67', 'GET /health reports V67');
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
// Rate limit: 20/hour/email (1 already used)
for (let i = 0; i < 19; i++) await worker.fetch(authed('/alerts/trade', 'POST', { symbol: 'BTCUSDT', side: 'BUY', amount: 100, price: 67000 }), env);
r = await worker.fetch(authed('/alerts/trade', 'POST', { symbol: 'BTCUSDT', side: 'BUY', amount: 100, price: 67000 }), env);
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
assert(r.status === 400, 'price alert with unknown symbol rejected');
r = await worker.fetch(authed('/alerts/price', 'POST', { symbol: 'BTCUSDT', condition: 'above', targetPrice: 120000, currentPrice: 121000, email: 'victim@example.com' }), env);
alert = await r.json();
assert(r.status === 200 && alert.ok, 'POST /alerts/price 200');
assert(sentEmail.body.to[0] === 'user@example.com' && sentEmail.body.subject.includes('BTCUSDT'), 'price alert emailed to session email only');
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
assert(r.status === 200 && news.ok && news.items.length === 2 && news.items[0].title.includes('Bitcoin'), 'GET /news returns parsed RSS items, linkless dropped');
assert(store.has('news:v1'), 'news cached in KV news:v1');
r = await worker.fetch(new Request('https://worker.test/news'), env);
news = await r.json();
assert(news.cached === true && newsFetchCount === 1, 'GET /news second call served from KV cache');
r = await worker.fetch(new Request('https://worker.test/fear-greed'), env);
let fg = await r.json();
assert(r.status === 200 && fg.ok && fg.value === 72 && fg.classification === 'Greed', 'GET /fear-greed returns value + classification');
r = await worker.fetch(new Request('https://worker.test/fear-greed'), env);
fg = await r.json();
assert(fg.cached === true && fgFetchCount === 1 && store.has('fear-greed:v1'), 'GET /fear-greed cached in KV 1h');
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
assert(parseCmcSymbols('').length === 8 && parseCmcSymbols('FAKE').length === 0, 'V32 parseCmcSymbols defaults to 8, empty for junk');
const pq = parseCmcQuotes({ data: { BTC: { name: 'Bitcoin', cmc_rank: 1, circulating_supply: 19800000, quote: { USD: { price: 100000, market_cap: 1980000000000, volume_24h: 45000000000, percent_change_24h: 1.25 } } }, ETH: [{ name: 'Ethereum', cmc_rank: 2, circulating_supply: 120000000, quote: { USD: { price: 3000, market_cap: 360000000000, volume_24h: 18000000000 } } }] } }, ['BTC','ETH','SOL']);
assert(pq.BTC.rank === 1 && pq.BTC.marketCap === 1980000000000 && pq.BTC.volume24h === 45000000000 && pq.BTC.circulatingSupply === 19800000, 'V32 parseCmcQuotes normalizes rank/marketCap/volume/supply');
assert(pq.ETH.rank === 2 && !('SOL' in pq) && Object.keys(parseCmcQuotes({}, ['BTC'])).length === 0, 'V32 parseCmcQuotes handles array rows, missing coins, junk');
const pg = parseCmcGlobal({ data: { btc_dominance: 57.25, eth_dominance: 10.5, active_cryptocurrencies: 9800, quote: { USD: { total_market_cap: 3450000000000, total_volume_24h: 120000000000 } } } });
assert(pg.btcDominance === 57.25 && pg.totalMarketCap === 3450000000000 && pg.totalVolume24h === 120000000000, 'V32 parseCmcGlobal normalizes dominance/total cap/total volume');
assert(parseCmcGlobal({}) === null && parseCmcGlobal({ data: { quote: { USD: {} } } }) === null, 'V32 parseCmcGlobal rejects junk');
r = await worker.fetch(new Request('https://worker.test/cmc/quotes?symbols=BTC,ETH,SOL,BNB,XRP,ADA,DOGE,SHIB'), env);
let cmc = await r.json();
assert(r.status === 200 && cmc.ok && cmc.quotes.BTC.rank === 1 && cmc.quotes.SHIB.circulatingSupply === 589000000000000, 'GET /cmc/quotes returns normalized quotes for 8 coins');
assert(lastCmcRequest.url.includes('pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest') && lastCmcRequest.url.includes('symbol=BTC%2CETH'), 'V32 quotes proxy hits CMC quotes/latest with symbols');
assert(lastCmcRequest.key === 'test-cmc-key-not-real' && !JSON.stringify(cmc).includes('test-cmc-key'), 'V32 CMC key sent as header from env, never in response');
assert(store.has('cmc:quotes:v1:BTC,ETH,SOL,BNB,XRP,ADA,DOGE,SHIB'), 'V32 quotes cached in KV (5 min TTL)');
r = await worker.fetch(new Request('https://worker.test/cmc/quotes?symbols=BTC,ETH,SOL,BNB,XRP,ADA,DOGE,SHIB'), env);
cmc = await r.json();
assert(cmc.cached === true && cmcQuotesFetchCount === 1, 'GET /cmc/quotes second call served from KV cache');
r = await worker.fetch(new Request('https://worker.test/cmc/quotes?symbols=FAKE,NOPE'), env);
cmc = await r.json();
assert(r.status === 200 && cmc.ok === false && Object.keys(cmc.quotes).length === 0, 'V32 quotes with no supported symbols graceful fallback');
r = await worker.fetch(new Request('https://worker.test/cmc/global'), env);
cmc = await r.json();
assert(r.status === 200 && cmc.ok && cmc.global.btcDominance === 57.25 && cmc.global.totalMarketCap === 3450000000000, 'GET /cmc/global returns dominance + total market cap/volume');
assert(lastCmcRequest.url.includes('/v1/global-metrics/quotes/latest') && store.has('cmc:global:v1'), 'V32 global proxy hits CMC global-metrics, cached in KV (10 min TTL)');
r = await worker.fetch(new Request('https://worker.test/cmc/global'), env);
cmc = await r.json();
assert(cmc.cached === true && cmcGlobalFetchCount === 1, 'GET /cmc/global second call served from KV cache');
// Missing key + upstream error: graceful ok:false, no throw
const envNoCmc = { ...env }; delete envNoCmc.CMC_API_KEY;
r = await worker.fetch(new Request('https://worker.test/cmc/quotes?symbols=SOL,ETH'), envNoCmc);
cmc = await r.json();
assert(r.status === 200 && cmc.ok === false && /not configured/.test(cmc.message), 'V32 quotes missing CMC_API_KEY graceful fallback');
store.delete('cmc:global:v1');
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

console.log('\nAll OTP + V67 strategies/social/badges/drawings/multi-account + V66 lab/QEX/NFT + profile/portfolio + robot + username + avatar + V27 + V28 + V29 + V30 + V32 CoinMarketCap + V34 AI engine tests passed.');


