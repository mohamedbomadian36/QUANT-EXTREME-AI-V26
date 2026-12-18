// Local test: mocked KV + mocked Resend fetch. Run: node worker/test/test-otp.mjs
import worker, { verifySessionToken } from '../src/index.js';

const store = new Map();
const env = {
  RESEND_API_KEY: 'test-key-not-real',
  RESEND_FROM_EMAIL: 'onboarding@resend.dev',
  OTP_PEPPER: 'test-pepper-not-real',
  OTP_KV: {
    async get(k) { return store.has(k) ? store.get(k) : null; },
    async put(k, v) { store.set(k, v); },
    async delete(k) { store.delete(k); },
  },
};

let sentEmail = null;
globalThis.fetch = async (url, opts) => {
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

console.log('\nAll OTP tests passed.');
