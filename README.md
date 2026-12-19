# QUANT EXTREME AI V67

A browser-based multi-coin market dashboard (BTC, ETH, SOL, BNB, XRP, ADA, DOGE, SHIB) with public Binance data, indicators, email OTP accounts, P/L statistics and an automated paper-trading robot.

## Run on Windows / macOS / Linux
1. Install Python 3 if it is not already installed.
2. Extract the ZIP.
3. Open a terminal in the extracted folder.
4. Run:
   - Windows: `py -m http.server 8000`
   - macOS/Linux: `python3 -m http.server 8000`
5. Open `http://localhost:8000` in your browser.

No API key is required. The dashboard reads public Binance Spot market endpoints from your browser. Internet access is required.

## Included (V67)
- V67 Lab: AI ensemble voting (RSI, EMA, MACD, Bollinger, ADX, volume,
  momentum) with weights learned from 500-candle backtest forward returns
  (in-sample, can overfit), strategy optimizer grid-searching
  stop-loss × take-profit × cooldown (48 combos, fees/slippage, apply-best
  button), portfolio + market heatmaps, 8-coin correlation matrix, and
  whale/volume alerts on live aggregated trades. Paper only.
- QEX paper points: earn +25 for a winning closed paper trade, +10 for any
  other closed paper trade, +5 for a journal note/tags (once per trade),
  claim in the QEX view, balance persisted per account in the Worker.
  **QEX is not a real token**: no blockchain, no monetary value, no sale,
  no transfer or withdrawal.
- Robot Mechanic NFT collection (Marketplace): 777 procedurally generated
  SVG robot-mechanic variants, deterministic seed/traits per token #1–#777,
  rarity tiers common 466 / rare 218 / epic 78 / legendary 15, gallery with
  rarity + owned filters and token search, detail modal, simulated mint
  with QEX (random 100, chosen 50/120/300/777 by rarity), owned collection
  persisted per account. **Simulated only — not on a blockchain, no sale.**
- Roadmap page: V26 → V34 → V67 phases, progress, future plans, and the
  safety boundary (real-money execution stays off).
- Everything from V34 below

## Included (V34)
- AI Trading Engine (V34, demo/paper only): AI Market Scanner ranking all
  8 coins by multi-indicator score with trend detection (bullish / bearish /
  sideways), RSI + EMA + MACD entry confirmation (robot waits for 2/3 when
  confirmation is required), Smart Entry suggestion (pullback toward EMA20
  with stop-loss / take-profit / risk-reward), and an AI Confidence Score
  (indicator score only — **not a profit guarantee**; test in Demo and
  Backtesting before any real money, real execution stays disabled)
- Engine discipline (V34): manual leverage ×1–×5 (paper margin accounting,
  loss capped at margin, simulated liquidation guard), cooldown setting
  15–30 minutes per asset, max open positions default 1, fixed-amount or
  %-of-account position sizing, DCA toggle **off by default**, stop-loss /
  take-profit risk management, daily-loss guard from V30
- Journal analysis (V34): expectancy per trade, average win/loss, win rate,
  best/worst coin, robot vs manual P/L from closed paper trades
- Everything from V33 below
- 3Commas-style terminal layout (V33): left sidebar navigation
  (Dashboard, Market Live, Smart Trade, Bots/Robot, Portfolio, Journal,
  Marketplace, News, Settings), top bar with paper balance + live clock +
  market session, chart center with buy/sell order panel on the right and
  positions/trades table at the bottom. Sidebar collapses off-canvas on
  mobile. Trades, journal, alerts, news and robot log are sorted newest
  first with relative timestamps ("5m ago") that refresh automatically
- 8 coins: BTC, ETH, SOL, BNB, XRP, ADA, DOGE, SHIB — 24-hour tickers,
  clickable market-watch grid, selectable asset for chart/trading/robot
- Advanced canvas candlestick chart (no external libraries): EMA 20/50
  overlay lines, volume bars, timeframe selector (15m / 1h / 4h / 1d)
- RSI(14), EMA(20/50), MACD approximation per selected coin
- Simple rule-based indicator bias (not a predictive AI model)
- Email OTP login, persistent account dashboard, username, profile
  picture, editable personal info — every account starts with $10,000
- Trading robot (paper only): start/stop, amount, stop-loss,
  take-profit, max positions (up to 8), asset selection (all 8 / BTC+ETH
  / single coin), action log
- Optional email alert on every robot trade (toggle in robot settings)
- P/L statistics panel: total/realized P/L vs $10,000, win rate,
  trade count, best/worst trade, equity-curve chart
- Backtesting (V28): robot strategy on 500 historical candles for any
  coin/timeframe with current robot settings — trades, win rate, P/L and
  equity curve, without touching the live paper portfolio
- Price alerts (V28): above/below target per coin (max 20, saved per
  account), checked on every refresh, one-time browser + email alert
  (`POST /alerts/price`, rate-limited, session email only)
- Leaderboard (V28): opt-in public top 20 by P/L % (`GET /leaderboard`),
  username + P/L % only — never email; enable in profile settings
- Dark/light theme toggle and Arabic/English language toggle (RTL for
  Arabic), both persisted in the browser
- AI market analysis (V29): multi-indicator score per selected coin
  (RSI, EMA trend, MACD, volume trend, volatility, momentum) with
  bullish/bearish/neutral gauge, confidence, forecast bias and
  EN/AR explanation — experimental, not financial advice
- Crypto news (V29): Cointelegraph/CoinDesk RSS headlines via Worker
  `GET /news`, parsed server-side, KV-cached 15 minutes, no API key
- Fear & Greed index (V29): Worker `GET /fear-greed` proxies
  api.alternative.me/fng (free, no key), KV-cached 1 hour, gauge UI
- Copy trading (V29): follow an opted-in leaderboard trader — profile
  stores `copyTarget`/`copyEnabled`, leaderboard exposes their public
  robot settings (amount/SL/TP/max positions/assets, never email), and
  your robot auto-syncs those settings. Paper money only
- PWA (V29): `manifest.json` + `sw.js` service worker (static shell
  cached, offline fallback, APIs never cached), 192/512 icons,
  install-app button when the browser offers installation
- Trading journal (V30): editable note + up to 5 tags per paper trade,
  persisted in the account portfolio KV, filter box, CSV export download
- Risk manager (V30): position-sizing calculator (account % risk,
  stop distance → risk amount, stop price, position value/units, capped
  at account value, one click sets robot amount/stop-loss) plus a
  max-daily-loss guard that auto-stops the robot when today's realized
  P/L reaches the limit; settings persisted per account
- Multi-timeframe consensus (V30): signal + RSI for the selected coin
  on 15m/1h/4h/1d, weighted score (1/2/3/4) with bullish/bearish/
  neutral gauge, refreshed at most once a minute per coin
- Portfolio allocation (V30): cash-vs-coins donut chart at live prices
  plus per-coin realized/open/total P/L breakdown
- Sound alerts (V30): optional WebAudio beeps (no audio files) on robot
  BUY/SELL, price-alert triggers and the daily-loss auto-stop;
  toggle in robot settings, persisted per account
- Live data (V31): Binance WebSocket combined streams
  (`wss://stream.binance.com:9443`) — real-time miniTicker prices for all
  8 coins with green/red flash, live kline updates for the selected
  coin/timeframe (throttled chart redraw), aggTrade live trade feed
  (last 20) and depth20 order book (top 10 bids/asks with quantity bars
  and spread), seeded from REST snapshots. Connection status pill in the
  header, auto-reconnect with exponential backoff + jitter, and REST
  ticker polling fallback (5s) while the socket is down. Robot, signal
  engine and price alerts run on the live prices (throttled checks)

- CoinMarketCap data (V32): Worker proxies `GET /cmc/quotes` (market cap,
  24h volume, circulating supply, CMC rank per coin in Market watch,
  KV-cached 5 minutes) and `GET /cmc/global` (BTC dominance, total market
  cap, total 24h volume panel, KV-cached 10 minutes) to
  pro-api.coinmarketcap.com. The API key lives only in the Cloudflare
  Worker secret `CMC_API_KEY` — never in frontend code or GitHub. If the
  secret is missing or CoinMarketCap errors, the endpoints return a
  graceful `ok:false` fallback and the dashboard keeps working on Binance
  live data alone

## Important limitations
- This is a starter prototype, not an institutional trading system.
- Paper balance, trades, robot settings and profile are saved per account
  (Cloudflare KV) and restored on refresh; equity snapshots are kept for
  the equity curve.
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
- `GET /news` — crypto RSS headlines (KV cache 15 min)
- `GET /fear-greed` — Fear & Greed index (KV cache 1 h)
- `GET /cmc/quotes?symbols=BTC,ETH,...` — CoinMarketCap quotes proxy
  (KV cache 5 min; key stays in the Worker secret `CMC_API_KEY`)
- `GET /cmc/global` — CoinMarketCap global metrics proxy (KV cache 10 min)
- `POST /alerts/trade` (Bearer session token) — robot trade email alert,
  sent only to the logged-in account email, max 20/hour/account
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
   npx wrangler secret put CMC_API_KEY   # CoinMarketCap Pro API key (V32)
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

## Custom domain (GitHub Pages + Cloudflare)

The site currently runs on `https://mohamedbomadian36.github.io/QUANT-EXTREME-AI-V26/`.
To use your own domain (you must buy/register the domain yourself — no
domain is included and no fake `CNAME` file is committed):

1. Buy a domain at any registrar (e.g. Cloudflare Registrar, Namecheap,
   Porkbun). Example below uses `yourdomain.com`; replace it with yours.
2. Add the domain to Cloudflare (free plan): dash.cloudflare.com →
   Add a site → enter the domain → Free plan. Cloudflare shows two
   nameservers; set them at your registrar, then wait until Cloudflare
   shows the domain as **Active**.
3. In Cloudflare → your domain → DNS → Records, add for the apex domain
   (`yourdomain.com`) four **A** records pointing to GitHub Pages:
   `185.199.108.153`, `185.199.109.153`, `185.199.110.153`,
   `185.199.111.153` (TTL Auto, proxy **DNS only** / grey cloud while
   GitHub verifies; you may enable the orange-cloud proxy afterwards).
   For `www`, add a **CNAME** record: name `www`, target
   `mohamedbomadian36.github.io` (DNS only while verifying).
4. In GitHub: repo `mohamedbomadian36/QUANT-EXTREME-AI-V26` →
   Settings → Pages → Custom domain → enter `yourdomain.com` (or
   `www.yourdomain.com`) → Save. GitHub creates a `CNAME` file in the
   repo containing exactly that domain — that is the only correct way
   the `CNAME` file should appear; never commit a placeholder/fake
   domain. Wait for the DNS check to pass, then tick **Enforce HTTPS**.
5. Allow the new origin in the auth Worker so OTP login keeps working:
   Cloudflare → Workers & Pages → `quant-extreme-ai-auth` → Settings →
   Variables → add `ALLOWED_ORIGIN` = `https://yourdomain.com`
   (comma-separate several origins, e.g. also
   `https://www.yourdomain.com`) → Deploy. No code change needed.
6. Optional, for sending OTP/alert emails from your domain: Resend →
   Domains → Add domain → add the DKIM/SPF DNS records it shows in
   Cloudflare DNS → Verify, then set the Worker variable
   `RESEND_FROM_EMAIL` to e.g. `login@yourdomain.com` and redeploy.
7. Test: open `https://yourdomain.com`, confirm prices load, request an
   OTP code, log in, and check the dashboard/robot still save.

## V34 full-spec additions
- Multi-timeframe 1m/5m/15m/1h/4h/1d, EMA200, ATR, ADX, Bollinger Bands, volume/momentum, market regime (trending/ranging/high-volatility), poor-liquidity and abnormal-volatility entry gate.
- Robot: trailing stop, duplicate-signal avoidance, max-drawdown auto-stop, daily trade limit, minimum risk/reward validation, emergency stop (blocks restart until cleared). Risk controls override AI signals; exits (SL/TP/trailing/liquidation) still run.
- Advanced backtesting: configurable fees + slippage, profit factor, max drawdown, expectancy, Sharpe, equity curve, V33 legacy vs V34 comparison. Signals use only candles up to each bar (no look-ahead).
- Marketplace: strategy profiles with real paper stats from closed trades only (win rate, profit factor, expectancy, max drawdown), risk rating, compare up to 3. No fabricated performance.
- Paper trading only: no real-money execution, no exchange orders, no withdrawals. Leverage is simulated with margin-capped loss.

## V67 — AI chat, strategy builder, social, badges, drawings, multi-account

- **💬 AI chat assistant**: rule-based answers (EN/AR) about coin prices, signal/RSI, portfolio, robot, risk, QEX, NFTs and badges, using live terminal data. Not financial advice.
- **🧩 Strategy builder**: visual IF condition blocks (RSI, EMA spread, MACD %, 24-bar change, momentum, price; up to 5, AND logic) → THEN BUY/SELL/ALERT (paper). Save up to 20 strategies per account, check live match, test on 500 historical candles ($1,000/trade simulation).
- **👥 Social feed**: posts generated from leaderboard traders' real paper statistics (P/L %, closed trades, win rate, risk rating) — clearly labelled as generated, not their own words. Follow/unfollow, followed traders pinned first.
- **🏅 Achievements**: 12 badges from real paper activity (trades, wins, +10% value, robot, journal, QEX, NFTs, strategies, following) with progress bars and unlock timestamps.
- **✏️ Chart drawing tools**: trendline, horizontal line and measure (% move) on the Smart Trade chart, stored by candle time + price per coin, persisted per account, clear per coin.
- **👛 Multi-account paper portfolios**: up to 6 separate paper accounts, each starting at $10,000 virtual with its own cash/positions/trades; switching saves the current account first; reset active account.
- Worker persists/sanitizes `v67` (strategies, following, achievements, drawings, paperAccounts) with clamps and invalid-entry dropping. `/health` reports `V67`. Paper only throughout — no real trading, no token sale.
