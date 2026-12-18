// QUANT EXTREME AI — email OTP auth (Cloudflare Workers, free tier)
// Secrets (never in code): RESEND_API_KEY, OTP_PEPPER  -> wrangler secret put
// Vars: RESEND_FROM_EMAIL, ALLOWED_ORIGIN (optional override)
// KV binding: OTP_KV

const ALLOWED_ORIGINS = new Set([
  'https://mohamedbomadian36.github.io',
  'http://localhost:8000',
  'http://127.0.0.1:8000',
]);

const OTP_TTL_SECONDS = 10 * 60; // code valid 10 minutes
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days
const MAX_REQUESTS_PER_HOUR = 5; // per email
const MAX_VERIFY_ATTEMPTS = 5; // per code

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const extra = env.ALLOWED_ORIGIN ? env.ALLOWED_ORIGIN.split(',').map((s) => s.trim()) : [];
  const allowed = ALLOWED_ORIGINS.has(origin) || extra.includes(origin);
  return {
    'Access-Control-Allow-Origin': allowed ? origin : 'https://mohamedbomadian36.github.io',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }
    if (request.method === 'POST' && url.pathname === '/auth/request-otp') return requestOtp(request, env);
    if (request.method === 'POST' && url.pathname === '/auth/verify-otp') return verifyOtp(request, env);
    if (request.method === 'GET' && url.pathname === '/health') return json(request, env, 200, { ok: true });
    return json(request, env, 404, { error: 'Not found' });
  },
};
