# QUANT EXTREME AI — Starter v1

A browser-based BTC/ETH market dashboard with public market data, basic indicators and simulated paper trading.

## Run on Windows / macOS / Linux
1. Install Python 3 if it is not already installed.
2. Extract the ZIP.
3. Open a terminal in the extracted folder.
4. Run:
   - Windows: `py -m http.server 8000`
   - macOS/Linux: `python3 -m http.server 8000`
5. Open `http://localhost:8000` in your browser.

No API key is required. The dashboard reads public Binance Spot market endpoints from your browser. Internet access is required.

## Included
- BTCUSDT and ETHUSDT 24-hour price snapshots
- BTC 1-hour candle chart
- RSI(14), EMA(20/50), MACD approximation
- Simple rule-based indicator bias (not a predictive AI model)
- Virtual $10,000 paper portfolio and simulated buy/sell controls

## Important limitations
- This is a starter prototype, not an institutional trading system.
- Paper trades are held in browser memory and reset on refresh.
- The signal logic is deliberately simple and is not validated for profitability.
- No exchange credentials are requested or stored.
- Real-money trading is not implemented. Do not add exchange keys to frontend code. A later live-trading version needs a secure backend, exchange-specific permissions, risk controls, logging, testing and explicit user confirmation.
- Public API availability, rate limits and regional access can change.

## Email OTP login (free, no card) — Cloudflare Workers + Resend

The dashboard is static (GitHub Pages). Login is handled by a small
Cloudflare Worker in `worker/` (free tier, no credit card) that emails a
6-digit code via Resend and returns a signed session token.

Endpoints:
- `POST /auth/request-otp` `{ "email": "you@example.com" }`
- `POST /auth/verify-otp` `{ "email": "you@example.com", "code": "123456" }`
  → `{ "ok": true, "token": "...", "email": "..." }`

Codes are stored only as HMAC hashes in Workers KV (10-minute expiry,
5 verify attempts, 5 code requests/hour/email). Secrets never go in code
or GitHub.

### Deploy steps (one time)

1. Create a free Cloudflare account: https://dash.cloudflare.com/sign-up
   (no card needed for Workers free tier). Note your `workers.dev`
   subdomain (Workers & Pages → your subdomain is shown there).
2. Create a free Resend account: https://resend.com — create an API key
   (API Keys → Create). Keep it private; you will paste it only into
   Wrangler's secret prompt below.
3. Install Wrangler and log in (opens the browser for Cloudflare login):
   ```bash
   cd worker
   npx wrangler login
   ```
4. Create the KV namespace and paste the printed `id` into
   `wrangler.toml` (replace `REPLACE_WITH_KV_NAMESPACE_ID`):
   ```bash
   npx wrangler kv namespace create OTP_KV
   ```
5. Set the secrets (you type/paste them yourself; they are stored by
   Cloudflare, never in this repo). `OTP_PEPPER` is any long random
   string you invent, e.g. from `openssl rand -hex 32`:
   ```bash
   npx wrangler secret put RESEND_API_KEY
   npx wrangler secret put OTP_PEPPER
   ```
6. Sender address: `RESEND_FROM_EMAIL` in `wrangler.toml` defaults to
   `onboarding@resend.dev`. **Important:** with that test sender, Resend
   only delivers to the email that owns the Resend account. To send codes
   to any user, verify your own domain in Resend (Domains → Add domain,
   add the DNS records it shows), then set `RESEND_FROM_EMAIL` to an
   address on that domain, e.g. `login@yourdomain.com`.
7. Deploy:
   ```bash
   npx wrangler deploy
   ```
   It prints a URL like
   `https://quant-extreme-ai-auth.YOUR-SUBDOMAIN.workers.dev`.
8. Put that URL in `AUTH_API_BASE` at the top of `app.js`, then push the
   frontend to GitHub Pages as usual.
9. Test: open the site, enter your email, click **Send code**, enter the
   6-digit code from your inbox, click **Verify & login**. Paper-trading
   buttons unlock after login; the session token is kept in
   `localStorage` for 7 days.

### Local worker test (no deploy, mocked KV + Resend)

```bash
node worker/test/test-otp.mjs
```
