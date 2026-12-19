# QUANT EXTREME AI V134

## V134 — Marketplace easy to find

- Problem: Marketplace sat at position 16 in the sidebar and was not in
  the mobile bottom bar at all, so on a phone only **Market Live** (live
  prices) was visible and Punkz HD looked missing.
- Fix: Marketplace is now **third in the sidebar**, right under Market
  Live, highlighted with a `Punkz HD 🐱` badge; the mobile bottom bar
  shows **🛒 Shop** (Marketplace) next to More (Help moved into the full
  menu); the Dashboard hero has a big **🛒 Marketplace · Punkz HD**
  button plus a Marketplace highlight card.
- Market Live = live prices. Marketplace = Punkz HD / Robot Mechanic
  NFTs / QEX — still **simulated preview only, no real mint**.

## V133 — Punkz HD preview fixed (procedural, no external image)

- The V132 Marketplace preview pointed at `punkz-hd/preview-sheet.jpg`, a
  binary file that cannot be pushed through the text-only GitHub push path,
  so the image was broken (404) on the live site.
- V133 generates the 24-cat preview **in the browser as inline SVG**
  (`punkzCatSvg133` / `renderPunkzHd133` in `app.js`), deterministic per
  token id — mohawks, piercings, chains, laser/star/heart eyes. No external
  image file; the JPG was removed from the repo folder.
- Still **simulated preview only — no real mint**, no wallet connect, no
  sale, no monetary value. Shibarium mint remains planned only.

## V132 — Punkz HD: 777 modern punk cats (1024×1024 HD)

- New Marketplace collection **Punkz HD**: 777 unique modern punk cats,
  generated locally at **1024×1024 HD** with traits, rarity ranks and
  ERC-721-style metadata (`~/workspace/punkcats777/`). The in-site
  preview is generated procedurally in the browser since V133 (the original
  JPG preview sheet could not be pushed and was removed).
- **Simulated preview only — no real mint now**, no wallet connect, no sale,
  no monetary value.
- Roadmap: a future **Shibarium mint is planned only**; it would need explicit
  user approval, smart-contract review, verified metadata hosting and hard
  safety limits first.

## V131 — Stronger paper robot: follow the trend, buy pullbacks

Paper only. **No wallet connect, no API keys, no real orders, no profit
guarantee** — virtual $10,000, simulated leverage, loss capped at margin.

- **Scored signal** (`signalScore131`, mirrored browser + Worker): EMA20/50/200
  trend, MACD histogram, Wilder RSI zone + RSI turning up, 10-bar momentum,
  volume ratio, ADX. Replaces the old contradictory `RSI<35 AND EMA20>EMA50
  AND MACD>0` rule (and its confirmation gate that wanted RSI 42–72).
- **Trend filter:** no longs in a downtrend (EMA20<EMA50 or price < EMA200).
- **Pullback entries only** (default on): price must be near EMA20
  (−2.5%…+2.5%); extended price >3% above EMA20 is penalised/blocked —
  the robot waits instead of buying the top. **Overbought RSI >72 is a
  hard no-buy.**
- **Exits:** ATR-aware stop-loss/take-profit (`atrStopMult`, default 2,
  clamped around the configured %), trailing stop **on by default** and
  armed only after a +1% gain, break-even stop after half the take-profit,
  sell signal when the trend turns down.
- **Risk:** risk-% position sizing mode (margin sized so a stop-out loses
  ~`riskPerTradePct` of account), max-exposure cap (default 40% of account
  in open margin), consecutive-loss circuit breaker (default 3 losses →
  24h entry pause), plus existing drawdown/daily-loss/daily-limit/cooldown/
  duplicate/emergency gates. New settings are sanitized server-side and
  editable in the robot panel (threshold, pullback toggle, ATR mult, risk %,
  exposure, breaker).
- **Backtest validation:** server `/backtest` and the local fallback now
  report an out-of-sample verdict from a 60/40 split (validated / weak /
  failed / insufficient trades). A configuration that fails out-of-sample
  should not be trusted; no backtest guarantees future profit.
- Same logic in the browser robot, the 5-minute server cron robot and the
  server backtest, so what you backtest is what paper-trades.


## V130 — Normal vertical scroll restored

- **Bug:** on phones the page would not scroll down to see below the fold.
- **Root causes:** `html,body{overflow-x:hidden}` (V113) creates a body scroll container that can lock vertical touch scrolling in mobile browsers/WebViews; `body{overscroll-behavior-y:none}` (V119); the mobile menu set `document.body.style.overflow='hidden'` and a desynced open state (resize/rotate, bottom-nav More) could leave that lock on with no visible menu; the closed off-canvas sidebar / hidden overlays could still intercept touches; `background-attachment:fixed` and panel `content-visibility` scroll anchoring on phones.
- **Fix:** `overflow-x:clip` on `html` only, body overflow visible + `touch-action:pan-x pan-y pinch-zoom`; overscroll restored to `auto`; menu scroll-lock only while the mobile menu is visibly open, cleared on resize >860px, boot and every view change; `[hidden]` and closed mobile sidebar get `pointer-events:none` (+ `visibility:hidden`); chart/canvas `touch-action:pan-y` so a vertical swipe over the chart scrolls the page; mobile panels `content-visibility:visible`, background scrolls. V129 kept: every load still opens at the top on Dashboard.
- `/health` reports `V130`. Paper/demo only — no real orders, no exchange keys. Not deployed by this change.

## V129 — Dashboard on load, no forced scroll

- **Root cause:** `initView128()` restored the last view from `localStorage quant_view` / `#view=` hash at end-of-file boot, and the browser restored the previous scroll position — so the site opened scrolled down on the last view; only pressing Dashboard (which called `scrollTo` top) brought it back. The mobile landing hero (3 full-width CTAs + stats + highlight cards) also pushed My dashboard far below the fold.
- **Fix:** every load opens instantly at the top on Dashboard (`initialView129()`/`initView129()`); `history.scrollRestoration='manual'` set by an inline head guard before paint and again at boot; stored-view restore and `quant_view` writes removed; nav `scrollTo` is instant (`behavior:'auto'`), global `scroll-behavior:smooth` removed; mobile hero compacted and duplicate highlight cards hidden ≤860px so balance/dashboard show immediately. Trade-off: `#view=` deep links / PWA shortcuts also land on Dashboard.
- `/health` reports `V129`. Paper/demo only — no real orders, no exchange keys. Not deployed by this change.

## V128 — Final audit: every view, every button (fix/remove old + broken)

- **Runtime audit (real DOM):** booted the terminal headlessly with stubbed Binance/Worker data, activated all 60 views and clicked 786 buttons. Boot errors and button errors found by the audit are fixed below; after the fixes boot is error-free. Static audit: 2,207 IDs, 0 duplicates; 60 views/nav/VIEWS parity; 500 static + 104 dynamic buttons, all typed; ARIA/label targets all resolve; no dead `#` links; frontend/worker route parity.
- **Boot TDZ fixed:** `initView()` ran mid-file and `render()` touched later-declared V93 state (`busy93`, `lastReport93`), throwing a TDZ rejection on every boot and silently skipping smart-alert/rule checks. `initView128()` is now called from the end-of-file boot block.
- **Backtest Lab form fixed:** `readV88Form` was defined twice; the Macro version overwrote the Lab reader, so Lab Apply/Run/Best read the Macro form. Renamed to `readV87Form`.
- **Enter-key reloads fixed:** V82–V92 lab forms and voice/report settings had no submit handler, so Enter in a field implicitly submitted and reloaded the page. A document-level submit guard now prevents navigation (form `onsubmit` handlers still run first).
- **Top-20 leftovers fixed:** Portfolio Risk stress shocks only covered the old 8 coins — the 12 newer coins produced NaN and crashed rendering (`null.toFixed`); unlisted coins now take the alt shock, and component metrics are null-guarded. Quantum `assets111()` and AI-agents `marketCtx110()` fallbacks likewise cover all 20 coins.
- **Stale content updated:** all-features index and share-card bullets 49→60 views; global-settings copy now says real server backups (not simulated cloud); news copy lists all four RSS sources; Finale nav label and roadmap fallback text updated to V128; reality-map audit pill V124→V128; theme-editor preview button disabled and labelled preview-only instead of silently doing nothing.
- Working simulated panels are kept and remain honestly labelled (reality map); broken/dead elements above were fixed or disabled rather than left as traps.
- `/health` reports `V128`. Paper/demo only — no real orders, no exchange keys. Not deployed by this change.

## V127 — Daily email digest + real browser notifications

- **Daily digest (real):** opt-in `emailPrefs.dailyDigest` + `digestHourUtc` (0–23, default 07:00 UTC), saved to the account and sanitized server-side. The existing 5-minute cron (`runScheduledDailyDigest127`, after robot + price alerts, sequentially) sends at most one digest per UTC day per account at/after the chosen hour; the last-sent day is server-owned in KV (`digest:<email>`) so a stale device cannot reset it, a `digest-users` index limits cron work, and a failed send does not mark the day (next cron retries). Content is built from the stored paper portfolio + live Binance public 24h tickers: portfolio value vs $10,000, cash, last-24h trades + realized P/L, robot on/off, open positions with open P/L, active alerts, top gainers/losers, BTC/ETH. `POST /alerts/digest-preview` builds it without emailing; `POST /alerts/digest-now` sends immediately (auth, 3/hour rate limit).
- **Browser notifications (real, local):** permission UI in Price Alerts, opt-in per device (`localStorage`), shown via the service worker (`registration.showNotification`) for price alerts and robot activity (hooked into the notifications center), with a `notificationclick` handler that focuses/opens the app at Price Alerts, plus enable/test/disable and honest status (unsupported/denied/default/on/off). This is **not** server Web Push — no push subscription exists; it fires while the app is open/backgrounded, and email alerts + the digest are the browser-closed channels. The old duplicate direct `Notification` in the price-alert check was removed.
- `/health` reports `V127`. Paper/demo only — no real orders, no exchange keys. Not deployed by this change.

## V126 — Real settings sync + real server backups

- **Settings sync (real):** theme, custom colours, language, timeframe, selected coin, density/layout and accessibility prefs — previously localStorage-only on one device — now sync to the account as `ui126` in the portfolio, with a small merge endpoint `GET/PUT /settings` (same optimistic-concurrency revision guard as `/robot`; a stale device gets 409 + the server settings). Applied at login on any device; changes debounce-sync. Server allowlist-sanitizes every field.
- **Server backups (real):** `GET/POST /backups`, `POST /backups/restore`, `POST /backups/delete`. Up to 5 full sanitized portfolio snapshots stored server-side in KV under `backups:<email>` with name/time/trades/cash/size/hash/revision metadata — replacing the V94 simulated cloud (metadata synced, snapshot local). Restore is revision-guarded and first auto-saves a safety backup of the current state. Optional hourly auto-backup on save. Guests keep device-only slots, labelled as such.
- `/health` reports `V126`. Paper/demo only — no real orders, no exchange keys. Not deployed by this change.

## V125 — Accessibility, keyboard + screen reader

- **Modal focus management**: command palette, NFT modal, confirm dialog and onboarding trap Tab/Shift+Tab inside the dialog, focus the first sensible control on open, and return focus to the opener on close (including Escape and backdrop click). Copilot and mobile menu also return focus on Escape/close; navigating from the sidebar moves focus to the view title instead of leaving it in a closed drawer.
- **Off-canvas sidebar**: when the sidebar is translated off-screen (≤860px or hidden-sidebar layout) and closed, it is `inert` + `aria-hidden`, so keyboard/screen-reader users no longer tab through 60 invisible nav buttons. It becomes focusable again when opened or on desktop; resize and layout changes re-sync it.
- **Command palette**: proper combobox/listbox — `aria-expanded`, `aria-controls`, `aria-activedescendant` pointing at the selected `role="option"`, ArrowUp/Down plus Home/End, Enter to run, Escape to close.
- **Toggle state**: timeframe, chart drawing-tool and theme buttons expose `aria-pressed` (kept in sync on render/click); the language button announces current and next language; decorative nav icons are `aria-hidden` (text labels remain).
- **Charts**: every canvas has `role="img"` and an accessible name. The main price chart is keyboard-focusable: Left/Right move one candle, PageUp/PageDown ten, Home/End jump to first/last, and the OHLC/volume readout above the chart updates (also its `aria-describedby`).
- **Tables/forms/live regions**: static table headers get `scope="col"`/`scope="row"`; previously unlabeled chat, fund-report and palette inputs get accessible names (584/588 controls were already wrapped in labels); the per-second clock is no longer a live region; view changes announce the human view name; the consent banner is a non-modal `region` (it never trapped focus).
- **CSS**: stronger `:focus-visible` (including canvas/`[tabindex]`), 44px targets on coarse pointers, `prefers-contrast: more`, `forced-colors` (Windows High Contrast) outlines for active nav/toggles, and reduced-motion support.
- `/health` reports `V125`. Paper/demo only — no real orders, no exchange keys. Not deployed by this change.

## V124 — Performance + code split / lazy load

- **Code split**: changelog data, academy lessons, glossary terms and the FR/ES/DE dictionaries moved out of `app.js` into `chunks/data124.js` (~43 KB raw / ~17 KB gzip). It lazy-loads on first need (Changelog or Academy view, FR/ES/DE language switch) and is idle-prefetched after boot; the service worker runtime-caches it after first load — it is **not** precached. `app.js` shrank by ~30 KB raw / ~14 KB gzip. English stays in the main bundle (default language).
- **Boot render gating**: the 44 heavy lab-view wiring blocks no longer render every view at startup — only the active view renders; other views render on open via `activateView`. Portfolio load likewise renders only the visible view plus global pieces (notification badge, robot, trades).
- **Tick render gating**: WebSocket kline/depth/feed ticks render only what the visible view needs (chart/AI on Trade, Charts Pro, Patterns, depth/feed on Trade/Flow); price DOM updates skip hidden tabs and reuse cached watchlist rows; RSI/EMA/MACD are cached per candle.
- **Priority candle loading**: `load()` fetches candles first for the selected coin, BTC, ETH, held positions and robot assets (typically 3–5 requests instead of 20 × 500 candles); the remaining coins load deferred in idle batches of 5 and re-render scanner/engine views when ready. Opening a candle-heavy view flushes the deferred load immediately. Timeframe race guard and per-timeframe cache unchanged.
- **Deferred boot network**: news, Fear & Greed, CoinMarketCap and leaderboard load on idle instead of competing with first paint. Resize redraws are rAF-debounced and view-gated; the 1-second clock and relative-time updates skip hidden tabs. `app.js` is preloaded; avatar images are lazy/decoding-async; stable scrollbar gutter avoids layout shift.
- `/health` reports `V124`. Paper/demo only — no real orders, no exchange keys. Not deployed by this change.

## V123 — Real alerts management + email preferences

- Price alerts: pause/resume, edit, duplicate, search/filter/sort, distance to target, bulk pause/resume, clear expired.
- Repeat alerts (max 1 per 1h/6h/24h), optional expiry (1/7/30/90 days) and notes, enforced by the 5-minute server cron; one-time alerts delete after firing, repeating alerts stay active with a firing count.
- Account email preferences (price alerts / robot trades) are saved in the portfolio, sanitized server-side, and enforced for cron price alerts, browser-triggered alerts, robot trade emails and the server digest. Per-alert email on/off also applies. Test email always sends for delivery verification.
- Paper only; no real orders. Not deployed by this change.

A browser-based multi-coin market dashboard (top 20: BTC, ETH, SOL, BNB, XRP, ADA, DOGE, SHIB, TRX, LINK, AVAX, XLM, SUI, HBAR, LTC, DOT, BCH, NEAR, UNI, PEPE) with public Binance data, indicators, email OTP accounts, P/L statistics and an automated paper-trading robot.

## V122 real portfolio analytics + CSV export (paper / simulation)
- **Analytics panel** (Portfolio view): computed from the actual paper account only — portfolio value vs the $10,000 start, cash/invested split, notional exposure, gross leverage, margin used, unrealized P/L, estimated day P/L from live 24h change on open notional, and realized P/L over the last 7/30 days.
- **Risk/concentration**: largest and top-3 position weights, Herfindahl index (HHI, cash included) and effective positions; equity-curve peak, max/current drawdown and per-sample volatility from the recorded equity points.
- **Trade quality**: profit factor, expectancy, average win/loss, payoff ratio, current/longest win-loss streaks, traded volume, turnover vs starting balance and recorded fees. Metrics that need closed trades or equity history return null and render as — until that history exists; nothing is invented.
- **CSV export**: full analytics summary + positions table (`quant-extreme-ai-v122-portfolio-analytics-YYYY-MM-DD.csv`) or positions only. Cells are quote-escaped and spreadsheet formula injection (`=`, `+`, `-`, `@` prefixes) is neutralised.
- `/health` reports `V122`. Paper/demo only — no real orders, no exchange keys.

## V121 real chart + real order book (paper / simulation)
- **13 timeframes**: chart offers every Binance spot interval (1m, 5m, 15m, 30m, 1h, 2h, 4h, 6h, 12h, 1d, 3d, 1w, 1M), 500 real candles per coin/timeframe from data-api.binance.vision, per-timeframe in-memory candle cache (fresh for one candle), remembered timeframe (localStorage), and a load race guard so a slow timeframe load cannot overwrite a newer one. WebSocket kline merge keeps 500 candles (was shrinking to 100).
- **Chart**: 120 visible candles, real timestamp axis formatted per timeframe, dashed last-price line with label, hover/touch crosshair with that candle's OHLC, % change and volume readout.
- **Order book**: top 20 bids/asks with cumulative quantity + cumulative USDT total per level (depth bars scale by cumulative USDT), mid price, spread in $ and %, bid-vs-ask USD imbalance, and data source (WS/REST) + update time. Book is symbol-tagged so a previous coin's book never renders after switching.
- **Live panels**: REST seeding throttled to once per 15s per coin (was refetching depth + 500 aggTrades on every 5s REST poll); timeframe switches keep the book/tape instead of clearing them.
- `/health` reports `V121`. Paper/demo only — no real orders, no exchange keys.

## V120 finale real audit (paper / simulation)
- **Reality map** (Finale view + table below): every feature is labelled **REAL**, **PAPER / SIMULATED** or **NEVER**. Anything not REAL does not touch real money, a real blockchain or a real exchange.
- **Cleanup**: roadmap order fixed (V115→V120), stale "Current version" tags removed from V105/V111, finale view count corrected to 60, current-version strings bumped to V120 (historical changelog entries untouched).
- **Audit**: 60 views / nav parity, 0 duplicate IDs, all buttons typed, all images have alt text, Arabic still 0 characters in site files (EN/FR/ES/DE), simulation labels checked in place.
- `/health` reports `V120`. Paper/demo only — no real orders, no exchange keys.

| Label | What |
|---|---|
| ✅ REAL | Live Binance-vision prices/candles/WebSocket (top 20), RSI/EMA/MACD on live candles, merged RSS news, Fear & Greed history, CoinMarketCap quotes, email OTP accounts, saved paper portfolio with revisions, server robot cron tick, server price/trade email alerts, server backtest on real historical candles, opt-in leaderboard at live prices, PWA install + offline shell (stale snapshot labelled, never traded on) |
| 🧪 PAPER / SIMULATED | All money ($10,000 virtual, paper trades, simulated leverage), QEX points/credits (no token/blockchain/value), 777 NFTs + NFT Lab + marketplace minting, Exchange / Blockchain / DeFi / Hedge Fund / Metaverse / Quantum / AI Agents labs, seeded signal providers & copy robots, tournaments/games/spin wheel, Telegram/webhook/wallet-connect panels (send/connect nothing), AI confidence & forecasts (indicator scores, not guarantees) |
| ⛔ NEVER | Real exchange orders, deposits, withdrawals, exchange API keys, wallet keys/seed phrases, token sale, real NFT mint, cash-out, guaranteed returns |

**Publish checklist (when Mohamed says publish):** push frontend + worker files to `main` (approval tap) → Pages auto-deploy, Workers Builds auto-deploys the Worker (cron included) → verify `/health` = `V122` and https://quant-extreme.pages.dev shows V122 (close/reopen or use the in-app update prompt to drop the cached shell) → phone check: dashboard prices live, Portfolio analytics + CSV export, chart timeframes, Accept all, install banner.

## V119 mobile polish + real PWA install + offline cache (paper / simulation)
- **Mobile polish**: phone top bar no longer wraps/crowds (status pills collapse to the bottom-nav/offline banner, icon-only Refresh/Install, ellipsis view title), safe-area insets for notch + home bar on top bar, bottom nav, copilot FAB and cookie banner, tap-highlight/overscroll fixes.
- **Real PWA install**: install banner using the captured `beforeinstallprompt` on Android/desktop, step-by-step Share → Add to Home Screen instructions on iPhone/iPad (Safari has no install prompt), standalone/installed detection, 14-day dismiss memory, `appinstalled` handling, manifest `id`/categories/`display_override` and home-screen shortcuts (Dashboard / Smart Trade / Robot), and a real install/offline status line in Settings.
- **Offline cache**: service worker (`quant-extreme-ai-v119`) precaches the shell tolerantly (one missing asset cannot break install), stale-while-revalidate for static assets, network-first navigations with a 4 s timeout and cached-shell fallback, and an explicit update flow — a new version waits and the app shows "new version ready, reload" instead of silently swapping or serving a stale shell forever. APIs/market data/auth are never cached.
- **Offline price snapshot**: last live prices + closes (and the selected coin's candles) are saved on-device (throttled, localStorage). Offline they reload labelled STALE with their age; the browser robot and manual paper trades refuse to execute on stale snapshot data — a fresh live price is required.
- `/health` reports `V119`. Paper/demo only — no real orders, no exchange keys.

## V118 real server backtest + real leaderboard + security hardening (paper / simulation)
- **Real server backtest**: `POST /backtest` runs the same robot decision logic (RSI/EMA/MACD signal, 2-of-3 confirmation, SL/TP, trailing stop) on the Worker over real Binance-vision historical candles — top-20 coins, 15m/1h/4h/1d, 500 or 1000 candles — with fees, slippage, cooldown bars, intrabar liquidation check for leveraged positions and a max-drawdown entry halt. No look-ahead (signal at bar i uses candles up to i only). Returns trades, downsampled equity, win rate, profit factor, expectancy, Sharpe (annualized per interval), max drawdown, exposure %, fees paid, buy-and-hold benchmark and a legacy (no fees/confirmation) comparison run. Candles are KV-cached 5 minutes per symbol/interval/limit; parameters are allowlisted/clamped server-side; per-IP rate limit when the platform reports a client IP. The frontend uses the server result and falls back to the identical local calculation (labelled as fallback) if the Worker is unreachable. Never touches any account portfolio.
- **Real leaderboard**: opt-in index (`leaderboard-users`) maintained on profile save, with a legacy profile-scan fallback that rebuilds it; 60-second KV snapshot (`leaderboard:v118`) invalidated on every profile/portfolio write. Rows are ranked, valued at live Binance-vision prices (equity, not notional, for leveraged positions), and expose only username, P/L %, closed-trade stats, risk rating and public robot settings — never email. Response adds `totalOptedIn`, `fetchedAt`, `priced` and `cached`.
- **Security hardening**: security headers on every API response (`Cache-Control: no-store`, `nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, restrictive `Permissions-Policy`); CORS echoes allowlisted origins only (operator extras must be https or localhost); method allowlist, JSON content-type requirement and 2 MB body cap at the router; bounded JSON bodies and per-IP rate limits (hashed IP, never stored raw) on OTP request/verify and backtest; unbiased 6-digit OTP codes via rejection sampling; stricter session-token validation (shape, normalized subject, iat/exp window, max lifetime). Username uniqueness (KV index) already existed and is unchanged.
- `/health` reports `V118`. Paper/demo only — no real orders, no exchange keys.

## V117 real data (paper / simulation)
- **Top-20 coin universe**: TRX, LINK, AVAX, XLM, SUI, HBAR, LTC, DOT, BCH, NEAR, UNI and PEPE added to the original 8 (kept first, so saved portfolios carry over). Live Binance-vision prices/candles/WebSocket, AI scanner, robot `ALL` (max positions now 20), server robot/price alerts/leaderboard and every coin select (populated from the coin list at boot) cover all 20.
- **Real news**: `GET /news` merges Cointelegraph, CoinDesk, Decrypt and Bitcoin Magazine RSS in parallel, dedupes by link/title, sorts newest-first (30 items with descriptions), reports which sources answered + fetch time, KV-cached 15 min (`news:v2`). Frontend auto-refreshes every 15 min.
- **Real Fear & Greed**: `GET /fear-greed` fetches alternative.me `limit=31` — current value/classification/timestamp plus 31-day history and yesterday/last-week/last-month values, KV-cached 1h (`fear-greed:v2`). Frontend shows the history strip and auto-refreshes hourly.
- **Real CoinMarketCap**: quotes for all 20 coins with 1h/24h/7d/30d percent changes, volume change and market-cap dominance (key only in the Worker secret, cached 5 min); global metrics add altcoin market cap/volume, yesterday totals (day change), DeFi/stablecoin market cap and active exchanges (cached 10 min). Market watch shows rank/market cap/volume/7d per coin; the CMC panel adds a ranked top-20 table. Missing key/upstream failure still degrades gracefully — Binance data keeps working.
- `/health` reports `V117`. Paper/demo only — no real orders, no exchange keys.

## V116 server robot (paper / simulation)
- **Server-side robot tick**: the Worker Cron Trigger (every 5 minutes, `[triggers]` in `worker/wrangler.toml`, active after deploy) now runs the paper robot server-side — same RSI/EMA/MACD signal, 2-of-3 confirmation, regime/liquidity gate, cooldown (entries only), duplicate-signal guard, SL/TP, trailing stop, leveraged liquidation, max-drawdown and max-daily-loss auto-stop as the browser robot, on 1h Binance-vision candles. Paper trades execute even with the browser closed. Exits run for any open position; entries only for the selected assets.
- **Anti-double-trade**: the server skips an account whose portfolio was saved in the last 2 minutes (browser active — it saves robot state every tick) and a KV lock serializes concurrent ticks; robot + price-alert cron work runs sequentially. `robot-users` KV index (maintained on save, portfolio-scan fallback) limits cron loads to accounts with the robot ON.
- **Real email trade alerts**: one digest email per server tick (trades + auto-stops, paper balance) to the account email only, sharing the 20/hour alert rate limit; an email failure never rolls back trades. Browser robot alerts (`POST /alerts/trade`) are now server-verified against the stored trade, with P/L and balance computed server-side — clients cannot forge alerts.
- **Manual check**: `POST /robot/tick` (authenticated, 12/hour) + "Run server tick now" button run one server tick immediately; the robot panel shows server status and last tick time.
- `/health` reports `V116`. Paper/demo only — no real orders, no exchange keys. Note: `onboarding@resend.dev` only delivers to the Resend account owner until a domain is verified.

## V115 real fixes (paper / simulation)
- **Server-side price alerts**: the Worker checks stored alerts every 5 minutes via a Cron Trigger (`[triggers]` in `worker/wrangler.toml`, active after deploy) and emails the account owner through Resend — alerts fire even with the browser closed. The server verifies the alert exists on the account and the live Binance-vision price actually crossed the target before sending; a failed email keeps the alert active for the next check. `POST /alerts/test-email` + the "Send test email" button verify delivery (note: `onboarding@resend.dev` only delivers to the Resend account owner until a domain is verified).
- **Robot server-side persistence**: cooldown timestamps and duplicate-signal guards (`robotRuntime`) are saved to the account via `PUT /robot` (small merge that cannot clobber trades/cash) and survive refresh and device changes.
- **Portfolio revisions**: saves carry `baseRevision`; a stale device gets `409` with the current server copy instead of overwriting newer data. Save bursts in the browser are coalesced into one in-flight request plus at most one follow-up.
- **Performance**: heavy per-view renderers only run for the visible view (re-rendered on open); the watchlist updates prices in place instead of rebuilding its DOM on every tick.
- `/health` reports `V115`. Paper/demo only — no real orders, no exchange keys.

## V114 audit fix (paper / simulation)
- Headless audit of all 60 views, 928 buttons and 641 inputs in guest, logged-in and network-failure modes: 0 JS errors.
- Honest market-data failure status (unreachable/retrying, not stuck Connecting); order book + live trades seed retry with honest text.
- Worker leaderboard prices via data-api.binance.vision; copy-trader profiles refresh when the leaderboard loads or fails.
- Logout resets v101-v111 state and margins; guest avatar, stale Arabic/V100 text and mobile floor/treasure grids fixed.

## V113 runtime fix (paper / simulation)
- Fixed a startup crash (TDZ) that killed nav, language switcher, clock, menu and status wiring; boot now runs at end of app.js with guards.
- Market data uses Binance public-data hosts (data-api.binance.vision / data-stream.binance.vision) because api.binance.com returns HTTP 451 in restricted regions; REST fallback shows REST LIVE, prices/candles load independently, indicators compute from candles.
- Trades refresh the price first; robot cooldown blocks entries only, never SL/TP exits. Simulation banner labels paper/simulated parts clearly. No real orders or money.

## Run on Windows / macOS / Linux
1. Install Python 3 if it is not already installed.
2. Extract the ZIP.
3. Open a terminal in the extracted folder.
4. Run:
   - Windows: `py -m http.server 8000`
   - macOS/Linux: `python3 -m http.server 8000`
5. Open `http://localhost:8000` in your browser.

No API key is required. The dashboard reads public Binance Spot market endpoints from your browser. Internet access is required.

## Included (V105)
- V105 Signal Market (📡, Alt+], paper only): **AI signal marketplace** (8 seeded simulated providers with simulated stats — not real people or performance — subscribe with credits, latest simulated signal feed, publish your own signal), **strategy NFT** (mint simulated collectibles with credits, rarity by strategy score common/rare/epic/legendary — not on a blockchain, no sale or value), **copy-robot leaderboard** (8 seeded simulated robots ranked by simulated P/L, copy with a paper allocation for a 5-credit fee), **signal accuracy tracker** (real entry-vs-exit math on signals you track: accuracy, average/best/worst return, too-few-samples verdict under 5 closed), **premium tiers** (Free / Pro 50 credits / Elite 150 credits for 30 days, simulated, never real money) and **credits system (QEX)** (buy credit packs with QEX paper points — 50/100, 150/250, 500/700 — claim 10 daily credits, full ledger; credits/QEX have no monetary value and cannot be bought with real money, transferred or withdrawn). Worker persists/sanitizes `v105` (allowlists + clamps + caps); leaderboard exposes none of it; `/health` reports `V105`.
- Everything from V104 below (deeper simulation lab) and all earlier versions.

## Included (V104)
- V104 Deeper Simulation Lab (🧫, Alt+', paper only): **agent-based market simulator** (trend / mean-reversion / noise / market-maker agents, seeded + reproducible, regime + per-type paper P/L proxy), **order book simulator** (generated bid/ask ladder, spread, depth imbalance, market-order walk with VWAP + slippage + unfilled remainder), **AMM liquidity pool simulator** (constant-product x·y=k swap quote, LP fee, price impact, impermanent loss vs holding), **liquidation cascade simulator** (leveraged longs liquidating in waves, forced-selling feedback), **flash crash simulator** (drop → trough → recovery path, drawdown + stop-loss lessons) and **whale manipulation simulator — educational only** (spoof-wall / pump-and-dump anatomy, detection signals, defenses; never instructions for real markets). Shared seed + per-simulator settings and a capped run log persist per account. Worker persists/sanitizes `v104` (clamps + allowlists + caps); leaderboard exposes none of it; `/health` reports `V104`.
- Everything from V103 below (product polish) and all earlier versions.

## Included (V103)
- V103 Product Polish (✨, Alt+;, paper only): **onboarding wizard** (5 steps — welcome, goal, coin, paper risk style, finish; applies undoable coin/risk/robot-amount settings, auto-shows once for new paper accounts with no trades, restartable), **empty states** (live positions/trades/alerts/journal/NFTs/news check, each empty area gets an explanation, one next-step button and dismiss), **loading skeletons** (shimmer card/list placeholders, reduced-motion respected, simulated-refresh demo, preference toggle), **toast system** (success/info/warn/error, action buttons such as Undo, position + duration preferences, capped logged history), **confirm dialogs** (modal for destructive paper actions, Esc/backdrop cancels, focus starts on the safe choice, preference toggle) and **undo/redo** (paper-state snapshots before undoable actions, buttons + Ctrl+Z / Ctrl+Shift+Z, redo stack, history limit preference; snapshots are session-only, labels saved). Worker persists/sanitizes `v103` (allowlists + clamps + caps); leaderboard exposes none of it; `/health` reports `V103`.
- Everything from V102 below (verified record) and all earlier versions.

## Included (V102)
- V102 Verified Record (🔏, Alt+/, paper only): **tamper-evident paper track-record hash chain** (every paper trade becomes a block linked to the previous hash, anchorable head hash), **trade proof export** (JSON + markdown + copy summary) with a **paste-to-verify proof checker** that recomputes chain and stats, **simulated performance certificate** (grade A–F from real paper stats, markdown download), **audit trail** (anchor/verify/proof/certificate/tamper/profile actions, filter + search + markdown export), **tamper detector** vs the anchor (ok / extended / missing-blocks / mismatch / broken, plus a forge-a-copy demo that never touches real trades) and a **simulated public profile page** (display name, bio, visibility toggles, share text — preview only, nothing published, no email shown). Honest scope: hashes are a fast browser checksum (cyrb-style, 64-bit output), so the chain detects edits after anchoring/exporting the head — it is **not** a blockchain, **not** third-party verification and **not** real-money performance; anyone with the app code can rebuild a chain. Worker persists/sanitizes `v102` (hash format checks, caps + allowlists + clamps); leaderboard exposes none of it; `/health` reports `V102`.
- Everything from V101 below (research lab) and all earlier versions.

## Included (V101)
- V101 Research Lab (🔬, Alt+, paper only): **research notebook** (notes with tags, pinning, search + tag filter, saved per account), **hypothesis tester** (RSI / SMA-spread / momentum / volatility condition + direction + horizon, tested honestly on the loaded live candles with samples, hit rate, average/median forward return and supported/refuted/inconclusive/insufficient verdict — in-sample only), **experiment tracker** (name, parameters, seed, planned/running/done status, metric ranking with best experiment), **data quality checker** (gaps, duplicate timestamps, OHLC consistency, zero volume, outlier moves, 0–100 score + grade), **reproducibility seed manager** (deterministic mulberry32 sequence + fingerprint, labelled saved seeds, copy) and **research report export** (one markdown file: notebook, hypothesis verdicts, ranked experiments, data quality, seeds). Worker persists/sanitizes `v101` (caps + allowlists + clamps); leaderboard exposes none of it; `/health` reports `V101`.
- Everything from V100 below (grand finale) and all earlier versions.

## Included (V97)
- V97 Studio (📺, Alt+6, paper only): **live TV chart mode** (fullscreen hero candles + EMA20, big price/24h, quad wall of 4 coins, auto-rotation 5–120s, interval syncs the terminal timeframe), **presentation mode** (market / portfolio / risk decks built from live paper data, arrow keys, auto-advance, fullscreen), **screenshot mode** (clean 1200×630 PNG share card, dark/light/green themes, hide-balance masking, copy text — no sidebar, no account email), **embed widget generator** (ticker / chart / portfolio / leaderboard iframes, size clamps, live preview, clean embed mode via `#view=…&embed=…&symbol=…&theme=…` that hides sidebar/topbar/nav and never exposes a signed-in account), **API playground** (simulated health/prices/signal/portfolio/robot/QEX responses from live paper data — no network request, no key) and **developer docs** (getting started, email OTP auth, portfolio API, market data, embeds, safety — searchable with copyable snippets). Worker persists/sanitizes `v97` (allowlists + clamps, API/studio logs capped); leaderboard exposes none of it; `/health` reports `V97`.
- Everything from V96 below (copilot workspace) and all earlier versions.

## Included (V96)
- V96 Copilot & Workspace (paper only): floating rule-based AI copilot on every view (quick chips, coin/portfolio/robot/risk answers EN/AR, "Open <view>" navigation, Ctrl+/ toggle), smart search across views, coins, paper trades, price alerts, saved strategies, simulated NFTs and news with scope filters and ranked results, recent activity timeline merging trades, robot log, alerts, news, visited views and copilot questions (newest first, filterable), favorite views pinned to the sidebar (max 8), workspace layout presets (Classic / Trader / Analyst / Focus / Minimal) with density control and named saved layouts, and a keyboard shortcuts panel (Alt+5 copilot, Ctrl+K palette, ? shortcuts). Worker persists/sanitizes `v96` (favorites/layouts/recent validated against the 45 views, copilot log and layout caps); `/health` reports `V96`.
- Everything from V95 below (final polish audit, changelog, SEO/landing hero) and all earlier versions.

## Included (V68)
- V68 Bots & Derivatives (paper only): grid trading bot (arithmetic/geometric levels, separate virtual budget, 0.1% simulated fees, fills log), separate DCA bot (scheduled buys + dip booster, average entry, max orders), correlated-pairs statistical arbitrage scanner (correlation ≥ 0.70, |z-score| ≥ 2 — ideas only, not guaranteed arbitrage), Black–Scholes options simulator (call/put premium, delta, mark-to-market, expiry; max loss = premium), futures simulator (long/short, margin, leverage ×1–×20, liquidation price, 8-hour funding payments, loss capped at margin), and FIFO tax report with short/long-term split + CSV export (not tax advice). Worker persists/sanitizes `v68` with clamps; `/health` reports `V68`.
- Everything from V67 below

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
- Roadmap page: V26 → V34 → V68 phases, progress, future plans, and the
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
- Worker persists/sanitizes `v67` (strategies, following, achievements, drawings, paperAccounts) with clamps and invalid-entry dropping. `/health` reports `V68`. Paper only throughout — no real trading, no token sale.

## V68 — grid/DCA bots, arbitrage scanner, options/futures simulators, tax export

- **▦ Grid trading bot**: arithmetic or geometric levels (3–50), amount per
  grid with its own virtual budget, buys when price crosses down through a
  level, sells one level up, 0.1% simulated fees, held levels + fills log
  (newest first), realized + open P/L. Paper only; a strong trend can leave
  the grid holding inventory.
- **🪙 DCA bot** (separate from the main robot): scheduled buys every
  1–720 hours plus a dip booster when price falls below average entry,
  max orders, average entry and P/L tracking. Runs while the terminal is open.
- **⚖️ Arbitrage scanner**: statistical arbitrage over all coin pairs —
  return correlation ≥ 0.70 and log-ratio |z-score| ≥ 2, ranked by score,
  with long/short pair idea. Spreads can widen; fees/slippage/funding can
  erase them. Not guaranteed arbitrage, not financial advice.
- **🎯 Options simulator**: Black–Scholes call/put pricing (spot, strike,
  expiry days, volatility), intrinsic/time value, delta, mark-to-market,
  close and auto-expiry. 1 contract = 1 coin unit, paper only.
- **📐 Futures simulator**: long/short with margin, leverage ×1–×20,
  liquidation price, 8-hour funding payments (longs pay shorts when the
  funding rate is positive), auto-liquidation, loss capped at margin.
- **🧾 Tax report**: FIFO lot matching over paper spot trades, proceeds,
  cost basis, short/long-term (>365 days) gain split, unmatched-lot flag,
  per-year filter and CSV export. Not tax advice.
- Worker persists/sanitizes `v68` (grid, dca, options, futures, taxYear)
  with clamps and invalid-entry dropping; leaderboard exposes none of it.
  `/health` reports `V68`. Paper only throughout — no real orders.


## V69 — rebalancing, staking/lending, NFT QEX marketplace, tournaments, API/webhooks

- **⚖️ Portfolio rebalancing** (Portfolio view): target weights for cash + 8
  coins, drift threshold, plan table (current/target/drift/action), apply
  executes simulated paper trades at live prices with 0.1% fees, sells first,
  journal-tagged `rebalance`. Blocked while leveraged positions are open.
- **🌱 Staking simulator** (Earn view): stake paper cash at a simulated APY
  with lock days, daily-compounded reward accrual, claim rewards to cash,
  unstake at maturity (early unstake forfeits unclaimed rewards).
- **🏦 Lending simulator**: supply paper cash to earn simulated interest or
  borrow against supplied collateral (max 70% LTV), health factor
  (supplied × 0.8 / borrowed), withdraw/repay with interest.
- **🛒 NFT marketplace trading with QEX** (Marketplace view): list your
  simulated Robot Mechanic NFTs, buy clearly-labelled simulated listings,
  sell listed NFTs to a simulated buyer, 2.5% simulated fee, sales log.
  Still not on a blockchain — no real sale, transfer or value.
- **🏆 Paper tournaments**: Weekly Sprint, Monthly Marathon and Risk Master;
  your paper P/L % since joining ranked against clearly-labelled simulated
  participants; top-3 finish claims QEX paper points. No entry fee, no real
  prizes.
- **🔑 API keys + webhooks (simulated)**: create/revoke simulated keys
  (`qex_sim_…`, shown once, only a masked prefix is stored, grants no real
  API access) and a webhook log with simulated test deliveries — nothing is
  sent to the entered URL.
- Worker persists/sanitizes `v69` (rebalance targets, staking, lending, NFT
  listings/sales, tournaments, API key prefixes, webhook log) with clamps
  and invalid-entry dropping; leaderboard exposes none of it.
  `/health` reports `V69`. Paper only throughout — no real yield, lending,
  prizes, sales or API access.

## V70 — AI advisor, sentiment, on-chain simulation, competitions, install + themes

- **🧭 AI portfolio advisor** (Advisor+ view): rule-based health score from
  allocation/concentration (HHI diversification), cash vs risk-profile guide,
  drawdown, win rate, headline sentiment and robot leverage, with concrete
  paper recommendations. Educational only — not financial advice.
- **🗞 News sentiment**: lexicon scoring of the RSS headlines already loaded
  in News (positive/negative/neutral counts, −100…+100 score, per-coin
  mentions). A rough mood gauge, not a trading signal.
- **⛓ On-chain metrics (simulated)**: active addresses, tx count, exchange
  netflow, whale tx and MVRV-like values derived deterministically from live
  candle volume for the selected coin. Clearly labelled simulated — not real
  blockchain data.
- **🏅 Trading competitions**: weekly paper competition with live standings
  from the opt-in leaderboard plus your own paper P/L %, join/leave, week-end
  countdown date, and top-3 QEX paper-point claims. No entry fee, no real
  prizes.
- **📲 Mobile install guide + shortcuts** (Settings): Android/iOS/desktop PWA
  install steps (uses the browser install prompt when available) and
  Alt+D/M/T/B/E/I/N/S keyboard shortcuts between views.
- **🎨 Theme editor** (Settings): dark/light presets plus midnight, emerald,
  sunset and fully custom accent/background/surface/text colours and corner
  radius, applied via CSS variables and saved per account + device.
- Worker persists/sanitizes `v70` (advisor risk profile/goal, competition
  entry, theme with hex validation and clamps); leaderboard exposes none of
  it. `/health` reports `V70`. Paper only throughout.

## V71 — Pro orders, margin, prediction market, launchpad, referral, security

- **🧾 Advanced orders (paper)** — limit, stop-limit (trigger then limit), OCO sell
  (take-profit + stop-loss, first leg fills and cancels the other) and iceberg
  (sliced limit, one slice per price refresh). Orders execute on the main paper
  portfolio at the live price when the level is reached, while the terminal is open.
- **📊 Margin simulator (separate)** — its own $10,000 virtual margin account,
  long/short, isolated or cross, leverage ×1–×10, 0.01%/hour simulated interest on
  the borrowed part, liquidation capped at 90% of margin. Never touches spot paper cash.
- **🔮 Prediction market (QEX paper)** — YES/NO shares on "coin above strike at
  expiry" (1h/24h/7d), priced from spot/strike distance; winning shares pay 1 QEX
  each at resolution. Simulated only, no real event contracts.
- **🚀 Launchpad (simulated)** — four fictional token sales paid in QEX paper
  points with cliff + linear vesting and claimable vested tokens. Not a real token
  sale; tokens are fictional and have no value.
- **🎁 Referral (simulated)** — deterministic `QEX-XXXXXX` code + share link
  (`?ref=` pre-fills the claim box), one-time 100 QEX paper welcome bonus for
  entering a friend's code, Starter/Bronze/Silver/Gold tiers. No cash or commissions.
- **🛡 Security center** — session records per device, 8-point security checklist
  score, and a 2FA guide (protect the email account itself; never share OTP codes).
  Login remains email OTP; the app has no TOTP of its own yet.
- Worker persists/sanitizes `v71` (orders, margin, predictions, launchpad,
  referral, security) with clamps and invalid-entry dropping; leaderboard exposes
  none of it. `/health` reports `V71`. Paper only throughout.

## V72 — Forecast bands, volatility index, simulated derivatives data

- **📈 Derivatives Data view** (Alt+V) with coin + horizon (6/24/72 candles)
  settings and a whale watchlist, persisted per account in `v72`.
- **🔮 AI price forecast bands** — log-normal ±1σ/±2σ bands from the drift and
  volatility of the last 120 live candles, SMA20/50 trend and a statistical
  probability-up. A range tool, explicitly not a prediction or financial advice.
- **🌡 Volatility index** — realized per-candle volatility for all 8 coins from
  live candles, scaled 0–100 (calm/normal/elevated/extreme) with a market
  average and hottest coin. Real candle math; the index scale is ours.
- **🧲 Liquidation heatmap (simulated)** — invented long/short liquidation
  clusters at ±2–20% around price, scaled by recent volatility, with the
  biggest "magnet" level. Not real exchange data.
- **💸 Funding rate tracker (simulated)** — deterministic simulated 8h funding
  for all 8 coins (momentum-biased, clamped ±0.15%), annualized rate, payer,
  crowding bias and countdown to the next simulated 8h boundary.
- **📊 Open interest (simulated)** — invented OI scale per coin with simulated
  24h change and long/short ratio. Not real exchange data.
- **🐋 Whale wallet tracker (simulated)** — eight fictional whale wallets per
  coin, regenerated daily from a deterministic seed, with simulated exchange
  in/out moves. Star wallets to watch them; the watchlist persists per account.
  Not real wallets or on-chain activity.
- Worker persists/sanitizes `v72` (symbol, horizon, watchlist with
  `whale-<COIN>-<n>` validation and dedupe); leaderboard exposes none of it.
  `/health` reports `V72`. Paper only throughout. Also fixed: the V71 Pro Tools
  view was missing from the view router, so its nav button could not activate
  it — `pro` (Alt+P) and `derivs` (Alt+V) are now routed.

## V73 — Copy profiles, reports, snapshot, goals, compound calculator

- **👤 Copy trader profiles** (Marketplace) — detailed cards + profile table for
  opted-in leaderboard traders: rank, paper P/L %, closed trades, win rate,
  profit factor, max drawdown, expectancy, risk rating and public robot
  settings. Real paper stats from closed trades only; no email, no fabricated
  performance. Copy button pre-selects the trader in copy trading (paper only).
- **🖨 Backtest report export** — after a backtest, print it or save as PDF via
  the browser print dialog, or download a standalone HTML report with settings,
  metrics (win rate, P/L, profit factor, drawdown, expectancy, Sharpe, fees)
  and the last trades. Paper backtest, no look-ahead, not financial advice.
- **🧾 Reports & Goals view** (Alt+R):
  - **📸 Portfolio snapshot share image** — 1200×630 canvas card from the live
    paper portfolio (value, P/L, cash, positions, allocation bars), download
    PNG or share via the Web Share API. The card is labelled PAPER MODE.
  - **📅 Daily / weekly performance reports** — realized paper P/L bucketed by
    UTC day or Monday-start week from closed trades, with win rate and volume,
    summary cards and CSV export. Period choice persists per account.
  - **🎯 Savings goal tracker** — up to 20 goals (name, target, saved, monthly,
    deadline) with progress bar, remaining, months needed, projected finish,
    required monthly amount and on-track/behind status; add-monthly and delete.
    Paper tracking only, persisted per account in `v73`.
  - **📈 Compound interest calculator** — principal + monthly contribution,
    annual rate, years and compounding frequency (yearly/quarterly/monthly/
    daily), final value / contributed / interest summary, yearly table and
    growth chart. Hypothetical only — not a promise or financial advice.
- Worker persists/sanitizes `v73` (goals with clamps and invalid-entry dropping,
  compound settings, report period, selected trader username); leaderboard
  exposes none of it. `/health` reports `V73`. Paper only throughout.

## V74 — Academy, glossary, scenario replay, risk suite, FX, world clocks

New 🎓 Academy & Tools view (Alt+A), paper only throughout:

- **Learning academy**: 8 short lessons (position sizing, stop/take-profit, RSI,
  EMA trend, leverage/liquidation, drawdown, honest backtesting, expectancy/Kelly),
  each with a 3-option quiz. Completing a lesson awards +10 QEX and a correct quiz
  +20 QEX paper points, once per lesson; progress/level tracked per account.
  Educational only — not financial advice.
- **Trading glossary**: 27 plain-English terms used across the terminal, searchable.
- **Market simulator / scenario replay**: deterministic synthetic crash, bull,
  sideways and volatile price paths; a trend-following paper strategy (in above the
  10-step average, out below, 0.1% fees) is compared with buy-and-hold, with
  equity chart, trade count and max drawdown. Synthetic data — not real history,
  not a prediction.
- **Risk calculator suite**: risk amount, units, position size and % of account,
  risk/reward, expectancy, Kelly/half-Kelly, margin and approximate liquidation
  price from account/risk%/entry/stop/target/leverage/win-rate inputs.
- **Currency converter**: indicative offline fiat rates (USD, EUR, GBP, CHF, MAD,
  AED, JPY, CAD, AUD, CNY) for planning only — not live FX; crypto rows use live
  terminal prices when available. Swap button included.
- **World clocks + market sessions**: live local times (Sydney, Tokyo, London,
  New York, Casablanca, Dubai) and approximate traditional session open/closed
  status in UTC hours; crypto trades 24/7 regardless.
- Worker persists/sanitizes `v74` (completed lessons and quiz passes whitelisted
  to known lesson ids, scenario/FX codes whitelisted, risk-calc clamps);
  leaderboard exposes none of it. `/health` reports `V74`. Paper only throughout.

## V75 — Command palette, notifications, watchlists, screener, calendar, import/export

New ⌘ Workspace view (Alt+W), paper only throughout:

- **Command palette (Ctrl+K / Cmd+K)**: fuzzy-search every view, chart any of
  the 8 coins, or run actions (refresh, theme, language, notifications,
  watchlists, screener, calendar, export/import). Arrow keys + Enter, Esc to
  close; recent commands are listed first and persisted per account.
- **Notifications center**: price-alert triggers, robot BUY/SELL/emergency
  activity and system messages collected newest-first with kind filters,
  mark-read / mark-all / clear, and an unread badge on the top-bar bell.
  Persisted per account (max 50).
- **Custom watchlists**: up to 10 named lists, star/unstar coins into the
  active list, live price + 24h change rows, click to chart. Defaults:
  "My watchlist" (BTC/ETH) and "Alts". Persisted per account.
- **Coin screener**: filter the 8 coins by 24h-change range, RSI range,
  signal (BUY BIAS / SELL BIAS / HOLD) and active-watchlist-only; sort by
  change, price, RSI or symbol. Paper research only.
- **Market calendar (simulated)**: fictional CPI / FOMC / token-unlock /
  options & futures expiry / earnings / upgrade practice events, clearly
  labelled SIMULATED with impact + category filters — not real event dates.
- **Portfolio import/export JSON**: download a paper-only JSON backup of the
  whole portfolio (no passwords or API keys) or restore it from file/paste;
  import validates the QUANT EXTREME AI paper-only marker, refuses invalid
  cash, strips `__proto__`/`constructor` keys and caps history arrays.
- Worker persists/sanitizes `v75` (notifications deduped/capped with kind
  whitelist, watchlists with symbol whitelist and safe ids, screener clamps,
  calendar category, recent-command format validation); leaderboard exposes
  none of it. `/health` reports `V75`. Paper only throughout.

## V76 — Charts Pro: multi-chart, depth chart, tape speed, footprint, profiles

New 📊 Charts Pro view (Alt+C), paper only throughout:

- **Multi-chart grid (4 charts)**: four live candle charts from the same
  Binance feed/timeframe, any coin per cell (duplicates swap instead of
  repeating), click a chart to select that coin terminal-wide. Grid symbols
  persisted per account.
- **Depth chart**: cumulative bid/ask depth areas for the selected coin from
  the live Binance depth stream (now 20 levels), mid price, spread in bps,
  book imbalance %, bid/ask depth in USD and the biggest bid/ask walls.
- **Tape reading / trade speed**: prints in a 10s–5m window from the live
  aggTrade stream (buffer raised to 60 prints): trades/min with
  QUIET/CALM/ACTIVE/FAST/FRENZY label, buy/sell counts, buy-pressure % bar,
  tape VWAP, average gap between prints and the largest print.
- **Footprint candles (simulated)**: bid × ask volume per price row for the
  last 4/6/8 candles with per-candle delta, POC row outline and 3:1
  imbalance highlighting. The bid/ask split is a deterministic simulation of
  real candle volume — public Binance candles have no per-price tick data,
  so it is labelled SIMULATED and is a learning model, not real order flow.
  Row volumes sum exactly to each candle's real volume.
- **Volume profile**: real candle volume distributed over price bins
  (10–50), point of control, value area high/low (50–95%, default 70%),
  covered %, and high/low volume nodes.
- **Market profile (TPO)**: candles-at-price profile with TPO POC, value
  area, initial balance (first 2 candles), single prints and profile shape
  (P-shape / b-shape / Normal).
- Worker persists/sanitizes `v76` (grid symbols whitelisted/deduped/capped
  at 4 with default backfill, tape/footprint settings whitelisted, profile
  bins/value-area clamped); leaderboard exposes none of it. `/health`
  reports `V76`. Paper only throughout.

## V77 — Patterns: AI recognition, S/R, Fibonacci, Elliott (simulated), harmonics, candlestick scanner

New 🔷 Patterns view (Alt+F), paper only throughout. All detection is
heuristic swing-point geometry on the loaded Binance candles — patterns
fail often and nothing here is a forecast or a signal to trade real money:

- **AI pattern recognition**: fractal swing points (strength 2–5) feed
  head & shoulders / inverse head & shoulders, double top / double bottom
  and ascending / descending / symmetrical / expanding triangles, each
  with bias, confidence %, neckline/boundary, measured-move target and
  forming vs confirmed status. Min-confidence filter is configurable.
  A pattern chart draws candles, swing dots, S/R lines and the
  38.2 / 50 / 61.8% Fibonacci lines.
- **Support / resistance (auto)**: swing highs/lows clustered within
  0.8%, ranked by touches + recency, with nearest support below and
  nearest resistance above the live price and distance %.
- **Fibonacci**: auto swing high/low (direction from swing order, or
  forced up/down), retracements 0–100%, extensions 127.2–200%, nearest
  level highlighted with distance from price.
- **Elliott wave counter (simulated)**: heuristic 0-1-2-3-4-5-A-B-C
  labelling of recent swings with rule checks (wave 2 retrace, wave 3
  not shortest, wave 4 overlap), next expected wave and invalidation
  pivot. Clearly labelled simulated — wave counts are subjective.
- **Harmonic patterns (XABCD)**: Gartley / Bat / Butterfly / Crab ratio
  matching (AB/XA, BC/AB, CD/BC, AD/XA) on the last five swings, best
  match with ratio score, bias and potential reversal zone (PRZ).
- **Candlestick pattern scanner**: all 8 coins scanned for doji,
  hammer / inverted hammer / shooting star, marubozu, spinning top,
  bullish/bearish engulfing, harami, morning/evening star and three
  white soldiers / black crows; per-coin signed pattern score combining
  chart-pattern and candlestick confidence.
- Worker persists/sanitizes `v77` (swing strength 2–5, S/R levels 3–10,
  Fibonacci direction whitelist, min confidence 0–90); leaderboard
  exposes none of it. `/health` reports `V77`. Paper only throughout.

## V78 — Quant ML: neural net, genetic evolution, Monte Carlo, walk-forward, regime switching, Kelly

New 🧠 Quant ML view (Alt+Q), paper only throughout. Everything runs in
the browser on the loaded Binance candles for the selected coin and
timeframe; settings (hidden neurons, epochs, population, generations,
Monte Carlo paths/horizon, walk-forward folds, Kelly fraction, seed)
persist per account. Same seed = same random results. Overfitting is
the default failure mode of every module here — nothing is a forecast
or a signal to trade real money:

- **Neural net simulator / training**: small MLP (8 indicator inputs →
  hidden tanh layer → sigmoid) predicting next-bar direction, trained
  with SGD + L2 on a chronological 80/20 split (no shuffle leak). Shows
  train/test accuracy against the majority-class baseline, loss curve
  endpoints and the current next-bar probability. Test accuracy near
  the baseline means no reliable edge was found.
- **Genetic algorithm strategy evolution**: population of
  RSI-buy/RSI-sell/EMA-fast/EMA-slow/stop-loss/take-profit/max-hold
  genomes evolved by tournament selection, uniform crossover, mutation
  and elitism; fitness = in-sample P/L − 0.5×max drawdown + small
  trade-count bonus (0.2% round-trip fees). Best genome and per-
  generation fitness history shown — in-sample only.
- **Monte Carlo simulation**: geometric-Brownian paths (bootstrap
  available in the pure function) from the coin's log-return drift and
  volatility; median/p5/p25/p75/p95 final value from $10,000 paper,
  profit probability, >20% loss probability, median/p95 max drawdown,
  and a sample-path chart with percentile lines.
- **Walk-forward optimization**: expanding-window folds — a
  24-combination parameter grid is optimized on past data only, then
  traded on the next unseen segment. Per-fold train vs test P/L,
  compounded out-of-sample P/L, profitable-fold count and efficiency
  ratio. This is the honest validation genetic/optimizer results must
  pass.
- **Regime switching model**: two-state Gaussian hidden Markov model
  (bull/calm vs bear/volatile) fitted by EM with forward-backward on
  log returns; current regime probabilities, per-regime mean/vol/
  share, transition matrix, expected regime duration and a last-60-
  bars regime strip. A statistical description, not a forecast.
- **Kelly portfolio optimization**: Kelly fraction estimated from your
  own closed paper trades (win rate × payoff, fractional ¼/½/full),
  plus diagonal Kelly weights across the 8 coins (mean/vol², capped
  40% per coin, correlations ignored and labelled), cash remainder,
  expected return/vol/growth per bar.
- Worker persists/sanitizes `v78` (hidden 2–16, epochs 1–200,
  population 6–60, generations 1–40, MC paths 50–5000, horizon 1–365,
  folds 2–8, Kelly fraction whitelist 0.25/0.5/1, seed 1–999999);
  leaderboard exposes none of it. `/health` reports `V78`. Paper only
  throughout.

## V79 — DeFi Sim: dashboard, bridge, DEX swap, NFT sniper, gas tracker, wallet connect

New 🌐 DeFi Sim view (Alt+G), paper only and clearly simulated
throughout. Nothing here touches a real wallet, protocol, bridge, DEX
or blockchain, and the app never asks for a seed phrase or private key:

- **DeFi dashboard (simulated)**: invented TVL across 8 simulated
  pools/farms/lending/staking products on 5 simulated chains
  (Ethereum, Arbitrum, Polygon, BNB Chain, Solana), TVL-weighted APR,
  your supplied paper USDT, pending simulated rewards and estimated
  daily/yearly reward at the invented APR. Deposit / claim / withdraw
  settle in simulated per-chain USDT balances; rewards accrue by
  APR × days. APR is made up for learning — not a promise.
- **Bridge simulator**: quote with route fee (bps), simulated gas and
  ETA, then execute between simulated chain balances with history.
  $10 minimum, $250,000 maximum, same-chain transfers refused.
- **DEX swap simulator (AMM)**: constant-product quote from simulated
  pool reserves with pool fee, price impact and minimum received after
  slippage; execution settles simulated token balances and is blocked
  above 15% price impact or without balance.
- **NFT rarity sniper**: scans simulated Robot Mechanic listings,
  filters by minimum rarity / max QEX price / minimum power, ranks by
  score (discount versus a formula fair value, power, rarity), with
  watchlist and buy using QEX paper points only.
- **Gas tracker (simulated)**: slow / standard / fast gas, congestion
  and swap/bridge cost per chain from a deterministic time-bucket
  model — explicitly not live network data — with a saved
  Ethereum-standard alert threshold.
- **Wallet connect (simulation)**: fake connect generating a simulated
  address in the browser, disconnect, simulated message signing (fake
  hash), chain selection and simulated balance reset. No real wallet
  is contacted and no seed phrase/private key is ever requested.
- Worker persists/sanitizes `v79` (chain/token/pool whitelists,
  simulated address format, balances/positions/history caps and
  clamps, sniper criteria, gas alert); leaderboard exposes none of
  it. `/health` reports `V79`. Paper only throughout.

## V80 — AI Coach: daily review, habit tracker, journal insights, attribution, BTC benchmark, export all

New 🧠 AI Coach view (Alt+O), paper only throughout. The coach is
rule-based on your own paper data — process coaching, not financial
advice and not a prediction:

- **AI trading coach daily review**: today's paper trades graded A–F
  with a 0–100 discipline score (win rate, realized P/L, journal
  coverage, habit completion, overtrading and loss-streak penalties),
  strengths, mistakes to fix, and one focus for tomorrow. Save the
  review to a per-account history (up to 60 days) and set a coach goal.
- **Habit tracker**: 8 built-in process habits (plan, risk check,
  journal, no revenge trading, review, limits, learn, sleep) plus up
  to 12 custom habits, daily checkboxes, streaks, 7/30-day completion
  and perfect-day count. Habit completion feeds the coach grade.
- **Journal AI insights**: note/tag coverage, best and worst tags by
  realized paper P/L with win rate and average, noted vs unnoted
  average P/L per closed trade, and emotion/process word flags
  (FOMO, revenge, panic vs plan, discipline, patient) with plain
  insights.
- **Performance attribution**: realized paper P/L by coin, by source
  (robot vs manual) and by hour (UTC), with share of |P/L|,
  concentration warning when one coin dominates, best/worst coin.
- **Benchmark vs BTC buy-and-hold**: set the BTC price when your paper
  account started (or restart the benchmark now), then compare your
  return with simply holding BTC: alpha in points, hypothetical BTC
  value, max drawdown from the saved equity curve, and an indexed
  (100) portfolio-vs-BTC chart.
- **Export all data**: one-click JSON or CSV download of everything
  paper — portfolio, trades, journal, robot, QEX, NFTs, habits and
  coach reviews — plus a copyable summary. Exports recursively strip
  any token/password/secret/API-key/OTP/seed fields; no credentials
  are ever included.
- Worker persists/sanitizes `v80` (habit whitelist + custom habits,
  dated checks capped at 120 days, reviews capped at 60 with grade
  whitelist and clamps, benchmark, goal, export counters);
  leaderboard exposes none of it. `/health` reports `V80`. Paper only
  throughout.

## V81 — Mobile bottom nav, offline indicator, lazy views, accessibility, print, Help Center FAQ

Paper only throughout; no trading behaviour changes.

- **Mobile bottom navigation** (≤860px): fixed Home / Market /
  Trade / Robot / Help / More bar with safe-area padding, active
  state synced with the sidebar, `aria-current`, and a More button
  opening the full menu. Can be hidden in Help → Accessibility.
- **Offline mode indicator**: sticky offline banner + top-bar
  Online/Offline pill driven by `online`/`offline` events and
  `navigator.onLine`; announces via aria-live, counts offline
  events, and explains that last loaded paper data stays visible
  while live prices/saving pause until reconnection.
- **Performance / lazy views**: heavy view renderers (V73–V81,
  charts, equity, allocation) now run only for the opened view via
  `requestIdleCallback`, instead of all on every view switch;
  panels use `content-visibility:auto`, images get
  `loading=lazy`/`decoding=async`, and Help shows lazy-render stats.
- **Accessibility**: skip-to-content link, aria-live view/offline
  announcer, focus-visible outlines, 44px+ touch targets,
  `prefers-reduced-motion` support, and saved preferences for large
  text, reduced motion, high contrast and bottom-nav visibility
  (account + device). Alt+H opens Help.
- **Print styles**: `@media print` hides sidebar/topbar/bottom
  nav/buttons/inputs, prints only the active view in black on
  white with bordered tables and expanded FAQ answers. Help has a
  Print this view button.
- **Help Center FAQ** (new ❓ view): 14 searchable, categorised
  answers (getting started, robot, account/data, QEX/NFT
  simulation, mobile/offline) as accessible `<details>` accordions;
  open items persist per account.
- Worker persists/sanitizes `v81` (boolean prefs, FAQ-id whitelist,
  counters clamped); leaderboard exposes none of it. `/health`
  reports `V81`. Paper only throughout.

## V82 — Advanced indicators + chart overlay selector

- **📐 Indicators view** (new sidebar view, Alt+J, command palette):
  eight advanced indicators computed in the browser from the selected
  coin's live Binance candles, each with value, bullish/bearish/neutral
  signal and a plain-English detail, plus a bullish/bearish/neutral
  summary count:
  - **Ichimoku (9/26/52)** — Tenkan, Kijun, Senkou A/B cloud displaced
    +26, Chikou displaced −26; price above/below/inside the cloud.
  - **VWAP** — volume-weighted average price anchored to the start of
    the loaded candle window (not a trading session; labelled as such).
  - **Supertrend (ATR 10 × 3)** — Wilder ATR bands, direction flips on
    close through the trailing band.
  - **Parabolic SAR (0.02 step, 0.2 max)** — trend dots with reversal.
  - **Stochastic %K/%D (14,3,3)**, **CCI (20)**, **Williams %R (14)** —
    oversold/overbought zones labelled with the caveat that extremes
    can persist in a strong trend.
  - **OBV** — on-balance volume with 10-candle slope vs price
    (accumulation/distribution/divergence).
- **Chart overlay selector** on the Smart Trade chart (mirrored in the
  Indicators view): toggle EMA 20/50, Ichimoku cloud (filled) +
  Tenkan/Kijun, VWAP, Supertrend, Parabolic SAR dots and Bollinger
  Bands (20, 2σ). The price axis expands to fit active overlays and
  the legend lists what is on. Selection persists per account.
- **Oscillator panel**: Stochastic / CCI / Williams %R / OBV sub-chart
  with guide lines (20/50/80, ±100, −80/−50/−20), last 80 candles;
  choice persists per account.
- Worker persists/sanitizes `v82` (overlay-id whitelist + dedupe,
  oscillator whitelist); leaderboard exposes none of it. `/health`
  reports `V82`. Paper only throughout — indicators are experimental,
  not financial advice.

## V83 — Order flow + execution quality

- **🌊 Order Flow view** (new sidebar view, Alt+L, command palette):
  live Binance depth + aggTrades for the selected coin, paper only.
  - **Order-flow imbalance**: visible bid/ask quantity and notional
    across 1–20 book levels, imbalance ratio/share and pressure label.
  - **Trade delta + CVD**: aggressive buys minus aggressive sells over
    a configurable aggTrade window, with cumulative volume delta in
    both coin quantity and USD notional and a CVD chart. CVD starts
    from the loaded window, not the start of the trading day.
  - **Delta divergence**: price change versus delta percentage,
    classified as bullish/bearish divergence, confirmation or
    absorption with a 0–100 heuristic strength.
  - **Bid/ask spread history**: best bid/ask/mid/spread-bps snapshots
    recorded at most every 5 seconds while live depth is available,
    capped at 240, with average/median/range/percentile/trend, chart,
    recent table and clear button.
  - **Slippage estimator**: walks the visible asks (BUY) or bids
    (SELL) for a configurable USD size, reporting estimated VWAP,
    slippage versus mid and best price, fill percentage, unfilled
    amount, fee assumption and estimated total cost.
  - **Execution quality report**: new main paper BUY/SELL trades
    record arrival mid, best bid/ask, spread, fill price,
    implementation shortfall, book-walk slippage estimate, fee
    assumption and total cost. The report grades average cost, breaks
    results down by side/source, lists recent snapshots and exports
    CSV. Older trades without snapshots are counted separately and
    excluded from cost averages — no invented historical costs.
- Worker persists/sanitizes `v83` (settings clamps, spread history
  capped at 240, execution snapshots capped at 100, invalid symbols
  dropped); leaderboard exposes none of it. `/health` reports `V83`.
  Paper only throughout — no real orders, and order-flow heuristics
  are experimental, not financial advice.

## V84 — Market structure: SMC + Wyckoff + auction + pairs + scanners

- **🏗 Market Structure view** (new sidebar view, Alt+U, command palette),
  from live Binance candles for the selected coin, paper only:
  - **Smart Money Concepts**: fractal swing structure with HH/HL/LH/LL
    labels, BOS/CHoCH break detection, displacement **order blocks**
    (last opposite candle before a ≥1.5×-average-body impulse breaking
    the prior 5-candle range, fresh vs mitigated), 3-candle **fair
    value gaps** with fill %, equal-high/low **liquidity pools**
    (buy-side/sell-side, swept vs resting), and **premium/discount**
    zones around range equilibrium, combined into a −100…+100 SMC bias
    score. Zones are drawn on a price chart (OB/FVG bands, EQ line,
    BSL/SSL liquidity lines).
  - **Wyckoff phases**: accumulation / markup / distribution /
    markdown / range-transition from range position, regression slope,
    volume trend, springs, upthrusts, volume climax and effort vs
    result, with an event list and heuristic confidence.
  - **Auction market theory**: volume profile with POC, 70% value
    area (VAH/VAL), initial balance, range extension, single prints,
    poor/excess highs and lows, rotation factor, value migration,
    acceptance vs rotational trade and day-type classification
    (trend / normal / normal variation / neutral / nontrend).
  - **Statistical-arbitrage pairs simulator**: log-price OLS hedge
    ratio β, spread z-score, return correlation and AR(1) half-life
    for all 28 coin pairs, ranked scanner, and a dollar-neutral paper
    simulator (rolling 60-bar z, enter |z| ≥ entry, exit near mean or
    z-stop, fees on entry/exit, separate virtual budget, short leg
    simulated) with trade list, win rate, max drawdown and a saved
    simulation log (capped at 20).
  - **Mean-reversion scanner**: all 8 coins by z-score vs 20-candle
    mean, RSI, Bollinger %B, distance from mean and stretch score.
  - **Breakout scanner**: Donchian channel breaks/near-breaks with
    volume-expansion and ATR-compression quality score; wick-through
    false breakouts flagged as liquidity grabs.
- Worker persists/sanitizes `v84` (settings clamps, pair symbols
  validated and forced distinct, pairs log capped at 20 with invalid
  symbols dropped); leaderboard exposes none of it. `/health` reports
  `V84`. Paper only throughout — SMC/Wyckoff/auction labels are
  heuristic interpretations, spreads can diverge permanently, and
  nothing here is financial advice.

## V85 — Options Greeks, smile, IV, strategies, delta hedging

New **🧮 Options Greeks** view (Alt+X), paper only throughout:

- **Greeks dashboard**: European Black–Scholes premium, delta, gamma,
  theta (per day), vega (per vol point) and rho (per 1% rate) for calls
  and puts across strikes, each priced at its smile IV.
- **Volatility smile**: IV = base × (1 − skew·ln(K/S) +
  curvature·ln(K/S)²), chart + table with downside/upside skew metric.
  Simulated shape, not a live options feed.
- **Implied volatility calculator**: bisection solver that inverts
  Black–Scholes from a market premium, with no-arbitrage bound checks
  (discounted intrinsic / spot or discounted strike).
- **Straddle / strangle simulator**: long or short, net debit/credit,
  max profit/loss (unlimited flagged), breakevens, net Greeks and
  expiry payoff curve.
- **Iron condor simulator**: short put/call spreads with configurable
  width and wings; max profit = credit, max loss = wing − credit.
- **Delta hedging simulator**: rebalance underlying to zero net delta
  over a simulated oscillating path with per-trade fees; hedged vs
  unhedged P/L comparison.
- Worker persists/sanitizes `v85` (settings clamps, simulation log
  capped at 20 with invalid symbols/strategies dropped); leaderboard
  exposes none of it. `/health` reports `V85`. 1 contract = 1 coin
  unit; no real options are traded and nothing here is financial advice.

## V86 — Portfolio risk: VaR/CVaR, stress, factors, frontier, Black–Litterman, risk parity

New **📉 Portfolio Risk** view (Alt+Y), paper only throughout. All
analytics are computed in the browser from the loaded Binance candles
for the 8 coins (configurable lookback) and the current paper weights
(equal-weight demo model when no positions are open):

- **VaR / CVaR**: historical Value-at-Risk (empirical loss quantile of
  portfolio candle returns) and CVaR / expected shortfall (mean loss
  beyond VaR) at 90/95/97.5/99% confidence, plus parametric
  (normal-distribution) VaR/CVaR with √horizon scaling. Component VaR
  decomposes risk by coin (marginal VaR, component $, risk share).
- **Stress testing**: instant hypothetical shocks — crypto crash,
  BTC-led selloff, altcoin crash, regulation shock, volatility spike
  (−2× daily vol) and bull melt-up — with P/L %, P/L $, value after and
  worst contributor. Cash is unchanged; scenarios are assumptions,
  not predictions.
- **Factor analysis**: single-factor regression of each coin (and the
  portfolio) on the equal-weight crypto market factor — beta, alpha,
  R², correlation, residual volatility and alt tilt (ex-BTC/ETH).
- **Efficient frontier**: long-only, max-weight-capped frontier from
  historical means/covariance via projected-gradient scalarization,
  with minimum-volatility and maximum-Sharpe allocations and a chart.
- **Black–Litterman**: equilibrium returns implied by current weights
  (Π = δΣw) blended with a user view (coin, expected annual return,
  confidence; Idzorek-style Ω), posterior returns and posterior
  allocation. No views ⇒ equilibrium returns and market weights.
- **Risk parity**: equal-risk-contribution weights solved iteratively
  so each coin contributes the same share of portfolio variance.
- Applying any allocation only sets simulated **rebalance targets**
  (Portfolio → Rebalancing); no trades are placed automatically.
- Worker persists/sanitizes `v86` (settings clamps, risk-snapshot log
  capped at 20 with invalid scenarios dropped); leaderboard exposes
  none of it. `/health` reports `V86`. Historical covariance/means are
  unstable across regimes and VaR is not a maximum loss — nothing
  here is financial advice.

## V87 — Backtest lab: walk-forward visual, strategy matrix, parameter heatmap, overfitting detector, trade clustering, seasonality

New **🧪 Backtest Lab** view (Alt+Z), paper only throughout. All
analytics are computed in the browser from the loaded Binance candles
for the chosen coin and the current robot settings, with configurable
fees/slippage (bps). Results are cached per candle/settings signature
so live refreshes do not rerun the grid:

- **Walk-forward visual**: anchored (expanding) or rolling (last
  100 bars) train windows; each fold optimizes stop-loss/take-profit
  on train bars only, then trades the next unseen segment (50 warmup
  bars feed indicators, trades count from the test start). Train/test
  timeline chart, compounded out-of-sample equity curve, per-fold
  table, efficiency (average test ÷ average train) and profitable
  fold count.
- **Strategy comparison matrix**: current robot vs conservative,
  balanced, aggressive and legacy (V33-style, no fees/confirmation)
  presets plus a buy & hold benchmark on identical candles — P/L,
  win rate, profit factor, max drawdown, expectancy, Sharpe, closed
  trades and objective, with an equity-return correlation matrix.
- **Parameter heatmap**: stop-loss × take-profit grid (5×5) of the
  optimizer objective, best cell highlighted, neighbour-average,
  positive-cell share and a stability score — a broad plateau beats
  an isolated spike. The best SL/TP can be applied to the robot's
  paper settings with one click.
- **Overfitting detector**: heuristic 0–100 risk score (low /
  moderate / high / severe) from in-sample vs out-of-sample decay,
  profitable folds, parameter-neighbourhood stability, out-of-sample
  sample size, profit concentration in one trade and combinations
  tested, with plain-language flags.
- **Trade clustering**: deterministic k-means (k = 2–6) over closed
  trades — return %, log size, hour (UTC), leverage, standardized —
  using paper trades when there are enough, otherwise labelled
  current-strategy backtest trades. Cluster win rate, P/L, size,
  hour and dominant coin/source.
- **Seasonality analysis**: average candle return, up-rate and
  volatility by hour, weekday and month (UTC) with sample counts,
  best/worst buckets, a bar chart, and closed paper-trade P/L by
  time bucket.
- Worker persists/sanitizes `v87` (settings clamps, snapshot log
  capped at 20 with invalid symbols/verdicts dropped); leaderboard
  exposes none of it. `/health` reports `V87`. Backtests, clusters
  and seasonality describe the loaded window only and can fail in
  regime changes — nothing here is financial advice.

## V88 — Macro & news desk: AI news summarizer, simulated earnings / macro / central banks / inflation / yield curve
- **AI news summarizer** (new 🌍 Macro & News view): extractive,
  rule-based summary over the headlines already loaded from
  Cointelegraph / CoinDesk RSS — highest-scoring original headlines as
  bullets, keyword frequency, topic detection (regulation, ETF,
  Bitcoin, Ethereum, DeFi, security, market, adoption) and
  positive/neutral/negative sentiment split. No LLM and no generated
  claims; bullets link back to the source.
- **Earnings calendar (simulated)**: 12 fictional companies with
  deterministic simulated report dates, EPS estimates, reported
  actuals and surprise % inside a 7–90 day window. Not real earnings.
- **Macro dashboard (simulated)**: GDP, unemployment, PMI, retail
  sales, consumer confidence, housing starts, industrial production
  and trade balance for US/EU/UK/JP/CN under base / hawkish / dovish /
  stagflation scenarios, with 12-point simulated series, improving /
  worsening status, a 0–100 macro score and regime label.
- **Central bank tracker (simulated)**: Fed, ECB, BoE, BoJ, SNB, BoC,
  RBA and PBoC with simulated policy rates, last move, stance,
  next-meeting countdown and hike/hold/cut probabilities that sum to
  100%. Not real rates or meeting dates.
- **Inflation tracker (simulated)**: CPI, core CPI and PPI by region
  versus a 2% target, gap in percentage points, cooling/heating trend
  and 12-month simulated CPI paths.
- **Yield curve (simulated)**: 3M–30Y simulated yields under the
  chosen scenario with an SVG curve chart, 2s10s / 3m10y spreads,
  normal/flat/inverted shape classification and simulated real 10Y.
- Worker persists/sanitizes `v88` (region/scenario validation, clamps,
  snapshot log capped at 20 with invalid regions/regimes dropped);
  leaderboard exposes none of it. `/health` reports `V88`. All macro
  data here is deterministic simulation with fictional values — not
  real releases, rates, forecasts or financial advice.

## V89 — Social buzz desk: simulated sentiment / influencers / meme scanner / airdrops / presales / rug detector
- **Social sentiment (simulated)** (new 📱 Social Buzz view): simulated
  mentions, bullish/bearish split, sentiment score, bot share and
  trending hashtags for X, Telegram, Reddit and YouTube, with a
  mention-weighted aggregate. Fictional data — hype is easy to fake.
- **Influencer tracker (simulated)**: 10 fictional handles with
  simulated followers, posting rate, engagement, influence and shill
  scores, disclosure status and invented past-call accuracy, plus
  undisclosed-promo risk flags. No real people are tracked.
- **Meme coin scanner (simulated)**: 12 fictional meme tokens scored
  0–100 on simulated liquidity, holders, top-10 concentration, LP
  burned and mint/freeze authority, with low/medium/high/extreme risk
  labels and score/risk filters. A clean profile is not safety.
- **Airdrop tracker (simulated)**: fictional projects with simulated
  deadlines, tasks, effort, eligibility and invented values. No claim
  links — real claim links are usually wallet drainers.
- **Presale scanner (simulated)**: fictional presales ranked by
  simulated risk from audit, team KYC, vesting, launch unlock and hard
  cap. No buy button on purpose.
- **Rug-pull detector (educational)**: weighted red-flag score for a
  chosen simulated token — liquidity, LP burn, concentration, mint /
  freeze authority, ownership, verification, audit, team, age,
  promised returns and hype — with positives and a safety checklist.
  Lower risk is never safe.
- Worker persists/sanitizes `v89` (platform/risk/focus validation,
  clamps, snapshot log capped at 20 with invalid platforms dropped);
  leaderboard exposes none of it. `/health` reports `V89`. Everything
  on this desk is deterministic simulation with fictional names and
  values — not real data, recommendations or financial advice.

## V90 — Wealth planner: AI auto-rebalancer / tax-loss harvesting / dividends / bond ladder / real estate / retirement
- **AI portfolio rebalancer (auto, simulated)** (new 🏦 Wealth Planner
  view): rule-based target allocation for conservative / balanced /
  growth / aggressive profiles across fictional asset classes, with
  current-vs-target drift, paper BUY/SELL trades netting to zero, a
  quarterly + 5% drift-band auto rule, and assumed expected
  return/volatility. No orders are placed.
- **Tax-loss harvesting simulator**: fictional tax lots with gains,
  losses, harvestable amount, simulated tax saved at the chosen rate,
  net gain after harvesting and the 31-day wash-sale waiting rule.
  Educational only — not tax advice; real rules vary by country.
- **Dividend tracker (simulated)**: fictional dividend holdings with
  simulated yield, dividend growth, payout-safety scores, annual /
  monthly income and a 10-year DRIP projection under constant
  assumptions. Dividends are never guaranteed.
- **Bond ladder simulator**: simulated 1–10 year rungs with fictional
  coupons, annual income, maturity values, weighted maturity /
  duration and a roll-into-10Y reinvestment rule. Prices fall when
  rates rise and issuers can default.
- **Real-estate simulator**: simulated rental with 20% down, 80%
  mortgage, gross rent, vacancy/expenses, cash flow, cap rate,
  cash-on-cash and 10-year equity under invented appreciation.
- **Retirement planner**: monthly-compounded projection with
  low/base/high return band, inflation-adjusted value, monthly
  saving needed for the goal and a 4%-rule income estimate.
  Assumptions, not promises — not financial advice.
- Worker persists/sanitizes `v90` (profile validation, clamps,
  snapshot log capped at 20 with invalid profiles dropped);
  leaderboard exposes none of it. `/health` reports `V90`. Everything
  on this desk is deterministic simulation with fictional names and
  assumed returns — not real products, recommendations or financial
  or tax advice.

## V91 — Game Center: trading game / prediction battle / daily challenges / spin wheel / treasure hunt / seasons
- **Trading game** (new 🎮 Game Center view): pick LONG/SHORT for the next
  simulated candle with free game chips (start/reset 1,000); a win pays
  1.8× the chip stake, a loss costs the stake. Moves are seeded
  simulations, not real prices or predictions; chips cannot be bought or
  cashed out. Streaks, wins/losses and rounds persist per account.
- **Prediction battle**: you vs a simulated AI opponent both predict the
  next simulated move; a correct prediction scores 10 points. The AI has
  no real forecasting power. Battle W/L/D and scores persist.
- **Daily challenges**: five UTC-daily challenges (play games, play
  battles, win, spin, dig) with progress tracking; claim each QEX reward
  once per day. Progress and claims reset/roll over at UTC midnight.
- **Spin wheel QEX**: one free spin per UTC day on a weighted 8-segment
  wheel (0/5/10/15/25/50/100 QEX, expected ≈11.9 QEX). No purchases or
  extra spins.
- **Treasure hunt**: three hidden QEX caches (25/50/100) in a 5×5 grid,
  8 digs per UTC day, new hunt daily.
- **Leaderboard seasons**: monthly season vs nine simulated players with
  seeded scores; earn season points from games, battles, challenges and
  treasure, and claim the QEX reward for your current rank once per
  season (500/300/200/50 QEX by tier).
- Worker persists/sanitizes `v91` (symbol validation, clamps, daily/season
  rollover fields, claim/cell validation, game log capped at 30 with
  invalid kinds dropped); leaderboard exposes none of it. `/health`
  reports `V91`. Chips and QEX are paper points only — not gambling, not
  a token, no monetary value, no purchase/sale/transfer/withdrawal.

## V92 — NFT Lab: AI avatar generator / NFT fusion / NFT staking QEX / collection floor / trait rarity / mint calendar
- **AI avatar generator — robot** (new 🖼 NFT Lab view): type a prompt, pick a
  style (mechanic/racer/cyber/gold/mint/void) and seed; a procedural robot
  avatar (name, visor, tool, accessory, eyes, aura, power) is generated
  deterministically in the browser — same inputs, same robot. It is not an
  external AI image service and not an NFT. Use it as your profile picture or
  download the SVG.
- **NFT fusion**: fuse two owned Robot Mechanic NFTs for 150 QEX paper
  points. Same-rarity parents upgrade one tier
  (common→rare→epic→legendary); mixed parents take the higher rarity; power
  is boosted and traits are inherited. Both parents are burned in the
  simulation. Staked or marketplace-listed NFTs cannot fuse.
- **NFT staking — earn QEX**: stake owned NFTs at simulated APY by rarity on
  mint-cost value (common 12%, rare 25%, epic 45%, legendary 90%/year).
  Rewards accrue with time; claim anytime, unstaking also claims. QEX paper
  points only — no real yield.
- **Collection floor (simulated)**: deterministic simulated floor per rarity
  for the 777 collection with 14-day history, listed count, owners, sales
  and 24h volume in QEX. NOT a real market — no real buyers or value.
- **Trait rarity explorer**: counts, share and rarity score (777 ÷ count)
  for every trait across all 777 tokens, computed from the real deterministic
  generator; filter by category or search trait values, rarest first.
- **Mint calendar (simulated)**: next 14 days of fictional mint windows
  (drop name, UTC time, supply, QEX discount, rarity boost) with per-day
  reminders saved to your account. No real mint or tokens.
- Worker persists/sanitizes `v92` (avatar prompt/style/seed, fused pieces
  with parent validation, staked NFTs deduped, reminders, NFT Lab log capped
  at 30 with invalid kinds dropped); leaderboard exposes none of it.
  `/health` reports `V92`. Everything is paper simulation — NFTs are not on
  a blockchain and QEX has no monetary value, no purchase/sale/transfer/
  withdrawal.

## V93 — Automation Center: voice assistant / daily AI report / smart alerts / automation rules / webhook + Telegram simulators
- **Voice assistant** (new 🎙 Automation view): browser speech recognition
  (`SpeechRecognition`) + spoken answers (`speechSynthesis`), with a typed
  command fallback and quick chips. Commands: coin price/signal, portfolio,
  open a view, generate the daily report, check smart alerts, run rules,
  start/stop the paper robot (blocked by emergency stop). Language
  (EN/AR-MA/AR-SA/FR/ES), rate and auto-speak settings persist; command log
  is saved. The mic only runs on tap; some browsers send audio to their
  vendor for recognition, and no audio is stored in the app.
- **Daily AI report generator**: rule-based morning brief from live prices,
  signals/scores, paper portfolio and headlines — market mood
  (risk-on/risk-off/mixed), top/weakest movers, portfolio, headlines and a
  plan for today. Generate, speak, copy, download as Markdown, or push to
  the simulated Telegram bot. Optional auto-generate once per day after a
  chosen UTC hour while the terminal is open; history keeps 14 reports.
  Not financial advice.
- **Smart alerts builder**: multi-condition alerts on price, 24h change,
  RSI, AI score or volume ratio, combining two conditions with AND/OR.
  Delivery via in-app + sound, spoken voice, simulated Telegram or
  simulated webhook; cooldown (1 min–7 days) and once/repeat modes.
  Checked on every terminal refresh while open; pause/delete + fired log.
- **Automation rules (IF this THEN that)**: triggers on price, 24h change,
  RSI, daily time (UTC) or portfolio P/L %. Actions: notify, speak,
  simulated Telegram/webhook, generate report, start/stop robot, or a
  paper buy/sell capped at $1,000 (login required, blocked by emergency
  stop, re-entrancy guarded). Cooldown + max runs per day; rule log records
  fired/blocked outcomes.
- **Webhook simulator**: payload designer for `quant.alert` / `quant.trade`
  / `quant.report` / `quant.rule` / `quant.test` with simulated delivery
  (deterministic status/latency/retry schedule, https URL validation) and
  a copyable example curl. No network request is ever made from the page.
- **Telegram bot simulator**: chat UI with `/start`, `/price BTC`,
  `/signal ETH`, `/portfolio`, `/robot`, `/report`, `/alerts`, `/qex`,
  `/help`, quick-command chips and daily-report push. No real bot, no
  token, nothing leaves the page — never paste a real bot token anywhere.
- Worker persists/sanitizes `v93` (voice settings/log, report schedule +
  14-report history, smart alerts and rules deduped/capped at 30 with
  symbol/metric/op/trigger/action validation and the $1,000 paper-action
  cap, webhook config/log, simulated Telegram chat capped at 60);
  leaderboard exposes none of it. `/health` reports `V93`. Paper only —
  no real orders, messages, webhooks or withdrawals.

## V94 — Global Settings (paper only)

- **Languages FR/ES/DE**: interface language now cycles EN → عربي → FR →
  ES → DE from the top bar, or pick directly in the new 🌍 Global Settings
  view (Alt+3). Core interface (navigation, dashboard, global settings) is
  translated into French, Spanish and German; untranslated panels fall back
  to English. Choice persists in `quant_lang` and in the account (`v94.lang`).
- **RTL improvements**: Arabic switches the layout to RTL; direction can be
  forced on/off. RTL CSS fixes tables, forms, logs, bottom nav and keeps
  numbers/pills LTR-isolated so prices stay readable.
- **Currency display MAD/EUR**: display currency USD, EUR or MAD with
  editable indicative offline rates (defaults €0.92 and 9.9 MAD per USD).
  Top balance, portfolio value and Global cards display converted amounts;
  all paper accounting stays in virtual USD. Display only — not live FX.
- **Timezone settings**: top-bar clock/date follow Auto (device) or
  Europe/Amsterdam, Africa/Casablanca, Europe/Madrid, Europe/Paris,
  Europe/Berlin, UTC, America/New_York, Asia/Dubai or Asia/Tokyo.
- **Data refresh settings**: market reload every 5/10/15/30/60/120 seconds
  or manual only, with pause-when-tab-hidden (default on) and a Refresh-now
  button. Live WebSocket prices keep streaming between reloads.
- **Backup / restore (simulated cloud)**: up to 5 backup slots of the whole
  paper portfolio with name, timestamp, trade count, cash, size and hash.
  Honest simulation — slot metadata syncs to the account via the Worker,
  the snapshot itself stays on the device (the live portfolio already syncs
  to the account when logged in). Restore replaces paper balances, trades
  and settings; auto-backup refreshes an "Auto backup" slot at most hourly
  on save; backup JSON download included. No passwords or keys in backups.
- Worker persists/sanitizes `v94` (language, RTL mode, currency + clamped
  rates, timezone allowlist, refresh allowlist, backup-slot metadata deduped
  and capped at 5, activity log); leaderboard exposes none of it.
  `/health` reports `V94`. Paper only — no real money, FX or cloud storage.


## V95 — Final polish audit, bug hunt, performance, SEO, landing hero, changelog

- **Changelog page** (🗞, Alt+4): searchable/filterable history from V26 to V95
  (all / major / recent), persisted query/filter per account via Worker `v95`.
- **Final polish audit** runs in the browser against the live DOM: duplicate
  IDs, nav/view parity (44/44), image alt text, explicit button types, SEO
  meta completeness, paper-mode labelling, single H1, manifest link — with a
  score/grade and a **bundle report from real resource timings**
  (transfer vs decoded size, compression saving, largest resource).
- **Bug hunt fixes**: 3 buttons missing `type` (implicit form submit —
  Refresh/BUY/SELL), roadmap V80/V81 entries merged by mistake (split, V80
  restored), dashboard hero wall-of-text replaced.
- **SEO meta**: description, keywords, canonical
  (https://quant-extreme.pages.dev/), robots, Open Graph, Twitter card and
  JSON-LD `WebApplication` structured data.
- **Performance**: preconnect/dns-prefetch for Binance + Worker origins,
  `defer` on the app script, concise hero (less HTML to parse/paint).
  Measured locally at build time (gzip): index.html, app.js and style.css
  sizes are reported in the V95 delivery note; the in-app audit shows the
  real transferred sizes on the visitor's connection.
- **Landing hero**: clear paper-trading pitch, $10,000 virtual balance,
  CTAs to Smart Trade / AI Engine / Changelog, honest stats, and four
  feature cards. Paper only — no real money, orders or token sale.
- Worker persists/sanitizes `v95` (seed, changelog query/filter, audit runs,
  last audit, log); leaderboard exposes none of it. `/health` reports `V95`.

## V97 — Studio: TV, presentation, screenshot, embeds, API playground, developer docs

- **Live TV chart mode**: fullscreen stage with live Binance candles, EMA20
  overlay, last-price line, big price + 24h change, prev/next coin,
  quad wall (4 coins, click to focus) and auto-rotation every 5–120
  seconds. Changing the TV interval updates the terminal timeframe and
  reloads market data. Fullscreen uses the browser Fullscreen API with a
  fixed-overlay fallback; Esc exits.
- **Presentation mode**: three decks (market brief, paper portfolio,
  risk first) generated from live paper data — prices, movers, signal,
  portfolio value/P/L, robot discipline, honest risk limits. Prev/next,
  arrow keys, progress bar, optional 8-second auto-advance, fullscreen.
- **Screenshot mode (clean)**: share card preview (dark/light/green),
  optional balance masking (••••••), one-click 1200×630 PNG download
  drawn on canvas, or copy the same content as text. No sidebar, no
  account email, paper-mode footer always included.
- **Embed widget generator**: ticker / chart / portfolio / leaderboard
  iframes with clamped width/height, dark/light theme, live preview and
  copyable code. Embed URLs carry `view`, `embed`, `symbol` and `theme`
  hash parameters; embed mode hides the sidebar, topbar, bottom nav and
  copilot. Embeds load the public paper terminal only — never a
  signed-in account or private state.
- **API playground (simulated)**: health, prices, signal, portfolio,
  robot and QEX endpoints answered from live terminal data in the
  browser. No network request is made and no key is needed; every
  response is labelled simulated + paper-only, and runs are logged.
- **Developer docs**: getting started, email OTP auth, paper portfolio
  API, market data (Binance + Worker CMC/news/Fear & Greed proxies),
  embeds and safety rules — searchable, section buttons, copyable
  snippets. No secrets are documented or needed in the frontend.
- Worker persists/sanitizes `v97` (symbol/interval/layout/deck/theme/
  embed/API/docs allowlists, numeric clamps, API log capped at 30,
  studio log capped at 50); leaderboard exposes none of it.
  `/health` reports `V97`. Paper only throughout.

## V98 — Trust center: security audit, privacy, terms, consent, deletion sim, status

- **Final security audit** (🛡 Trust & Status, Alt+7): 12 scored checks over
  the paper-only boundary, email-OTP hashing/rate limits, frontend secret
  handling, HTTPS, leaderboard privacy, Worker input sanitizing, CORS
  allowlist, risk guards, emergency stop, consent and terms state — with an
  honest warning that the session token lives in localStorage. Score/grade,
  copyable report, runs saved per account. Client-side design/session audit,
  explicitly not a penetration test.
- **Privacy center**: what is collected (email, optional profile, paper
  activity), where it is stored (Workers KV + essential browser storage),
  what is never collected (passwords, seed phrases, keys, card details,
  trackers), your controls (JSON export, clear local browser data,
  leaderboard opt-in) and retention.
- **Terms page**: plain-language paper-only terms — not a broker, not
  financial advice, simulated assets have no value, account/OTP security,
  availability, and versioned acceptance saved per account (v98).
- **Cookie & storage consent**: banner on first visit plus a consent panel.
  Essential storage is always on; analytics and marketing default off and
  no such code runs in the terminal today. Essential-only / accept-all /
  custom / reset, mirrored to local storage and synced per account.
- **Data deletion request (simulated)**: type DELETE to start, then advance
  pending → scheduled → completed-simulated, or cancel. Clearly labelled
  simulation — nothing is deleted and no email is sent.
- **Status page**: overall + per-service status (web terminal, Binance
  WebSocket, market prices, auth/portfolio Worker `/health`, CoinMarketCap
  proxy) measured from live browser signals, with a Check-now health probe
  and saved check history. Unknown stays unknown — no invented uptime.
- Worker persists/sanitizes `v98` (audit runs/score, privacy/terms section
  and acceptance, consent with essential forced on, simulated deletion
  state with validated SIM-DEL id, status checks capped at 30, trust log
  capped at 50); leaderboard exposes none of it. `/health` reports `V98`.
  Paper only throughout.

## V99 — Launch kit: checklist, marketing, share cards, press kit, onboarding, feedback sim

- **Launch checklist** (🚀 Launch Kit, Alt+8): 16 readiness items grouped
  Product / Trust / Launch / Support (Worker health, OTP login, robot-login
  check, mobile/offline, security audit, privacy/terms, consent, key
  rotation, email sender, domain, SEO, posts, press kit, tour, feedback)
  with progress %, per-category counts, verdict, mark-all/reset and a
  copyable summary. Ticks are saved per account.
- **Marketing kit**: three taglines, copy-ready X / Telegram / WhatsApp
  launch posts, audience, call to action, hashtags and honesty rules
  (never promise profit, always say paper/virtual, no fake user counts).
  Copy a post or download the whole kit as markdown. Nothing is posted
  for you.
- **Social share cards**: launch / paper-portfolio / robot / NFT templates
  built from live paper stats, with preview, 1200×630 PNG download, copyable
  share text and native share where available. Every card says virtual
  money only.
- **Press kit**: boilerplate, fast facts (48 views, 5 languages, 8 coins,
  $10,000 virtual, 777 simulated NFTs, $0 real money at risk), feature
  list, safety position and press FAQ — copy a section or download the kit
  as markdown. Facts only, no invented users or performance.
- **Onboarding tour**: 8 guided steps (dashboard → live market → smart
  trade → robot → AI engine → backtest lab → marketplace → trust) with
  progress bar and an "open this view" jump; completion is saved.
- **Feedback form (simulated)**: category, 1–5 rating and message with a
  SIM-FB ticket id, average-rating/category summary and clear-my-feedback.
  Saved to your account only — nothing is sent anywhere.
- Worker persists/sanitizes `v99` (checklist ids allowlisted, channel/
  template/press allowlists, tour step clamped, feedback capped at 50 with
  validated SIM-FB ids and forced simulated flag, launch log capped at 50);
  leaderboard exposes none of it. `/health` reports `V99`.
  Paper only throughout.

## V100 — Grand finale: celebration, feature index, final QA, deployment guide, maintenance, V101+ roadmap

- **Celebration dashboard** (🎉 V100 Finale, Alt+.): version/views/coins/
  languages cards, your live paper value and P/L vs the $10,000 virtual
  start, trade count and win rate, QEX/NFT counts, $0 real money at risk,
  the V26→V100 milestone road, and a one-time +100 QEX paper-points
  celebration bonus (virtual points only, claimed once per account).
- **All-features index**: 49 indexed features across Trading / AI / Risk /
  Research / Social / Trust, searchable with category filter; clicking a
  feature opens its view.
- **Final QA report**: 15 acceptance checks (5 automated: syntax, both
  test suites, ID audit, leaderboard leak; 10 manual live checks: health
  V100, OTP login, robot start, mobile, offline, secret rotation, sender,
  domain, paper-only wording, backup) with progress, verdict, copyable
  summary and markdown download. Ticks saved per account.
- **Deployment guide**: frontend (GitHub Pages + Cloudflare Pages from
  `main`), Worker redeploy via GitHub API contents fetch with byte-size
  and marker verification, secrets handling (Cloudflare only, rotate
  anything shared in chat), verification (`/health` → V100) and rollback.
  The guide deploys nothing by itself.
- **Maintenance plan**: daily/weekly/monthly/quarterly care plus an
  incident playbook (stale version, OTP delivery, frozen prices, robot
  login, secret leak), downloadable as markdown.
- **Future roadmap V101+**: smarter paper research, verified paper track
  records, product polish, deeper simulation — with guardrails: paper
  mode is a hard boundary, no fake performance, QEX/NFTs stay simulated,
  real money stays off without explicit approval, legal review and hard
  risk limits.
- **Finale pack**: one markdown download combining celebration stats,
  milestones, QA report, deployment guide, maintenance plan and roadmap.
- Worker persists/sanitizes `v100` (feature search/category and guide
  section allowlists, QA ids allowlisted and capped, celebration
  timestamp clamped, finale log capped at 50); leaderboard exposes none
  of it. `/health` reports `V100`. Paper only throughout — V100 is the
  grand finale, not a real-money launch.

## V102 — Verified Record: hash chain, proof, certificate, audit, tamper detector, public profile

- **Hash chain** (🔏 Verified Record, Alt+/): paper trades sorted chronologically
  become blocks (`seq|id|ts|symbol|side|amount|price|pnl|source|prev` canonical
  string, cyrb-style 64-bit checksum, 16 hex chars). **Anchor** saves the head
  hash + per-block hashes (up to 100) to your account.
- **Trade proof export**: JSON, markdown and copyable summary with blocks, head
  hash, stats and verification steps. The **verifier** accepts a pasted proof,
  recomputes every block hash and the closed/realized stats, and rejects edited
  proofs, wrong heads and non-paper proofs.
- **Performance certificate**: grade A (20+ closed, +10% or more, 55%+ win rate)
  through F (no closed trades), issued from real paper stats + chain head,
  downloadable as markdown. Simulated — not a credential.
- **Audit trail**: every anchor, verification, proof export, certificate, tamper
  check and profile change, newest first, filterable/searchable, markdown export.
- **Tamper detector**: compares the live chain with the anchor — `ok`,
  `extended` (new trades, prefix intact), `missing-blocks`, `mismatch` (first
  divergent block) or `broken` (internal link/hash failure). Demo mode forges a
  copy in memory to prove detection; real trades are never modified.
- **Public profile (simulated)**: display name, bio and show/hide toggles for
  stats, chain head and certificates, with preview and share text. Nothing is
  published and no email is shown.
- Worker persists/sanitizes `v102` (anchor hash format, cert/audit caps and
  allowlists, profile clamps); leaderboard exposes none of it. `/health`
  reports `V102`. Paper only throughout — the chain is tamper-evident, not
  tamper-proof, and proves nothing about real-money trading.


## V103 — Product Polish: onboarding, empty states, skeletons, toasts, confirm dialogs, undo

- **Onboarding wizard** (✨ Polish, Alt+;): five steps with progress bar and
  choice cards. Finishing applies the chosen coin, paper risk-per-trade
  (0.5/1/2%) and robot paper amount ($50/$100/$200) as an undoable action;
  the robot stays OFF. Auto-shows once only for accounts with no paper trades
  that have not finished or skipped it.
- **Empty states**: live counts for positions, trades, alerts, journal notes,
  owned simulated NFTs and news; empty areas render an explanation plus one
  next-step navigation button, dismissible per area.
- **Loading skeletons**: deterministic shimmer rows/cards (`skeletonRows103`),
  `prefers-reduced-motion` respected, simulated-refresh demo replaces
  skeletons with real paper summary data.
- **Toasts**: typed notifications with optional action (e.g. Undo), max 4
  visible, expiry pruning, position/duration/enabled preferences, history log
  capped at 30.
- **Confirm dialogs**: promise-based modal; destructive actions are danger
  styled, Esc/backdrop/Cancel resolve false, focus starts on Cancel.
- **Undo/redo**: deep paper-state snapshots (cash, selected coin, units,
  entries, margins, leverage, trades, alerts, risk, robot) with capped
  history, redo invalidation on new actions, Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y
  outside text fields. Snapshots live in session memory only.
- Worker persists/sanitizes `v103`; leaderboard exposes none of it;
  `/health` reports `V103`. Paper only throughout.

## V104 — Deeper Simulation: agent market, order book, AMM, liquidation cascade, flash crash, whale education

- **Agent-based market** (🧫 Simulation Lab, Alt+'): 10–1000 agents in four
  archetypes — trend followers (momentum), mean-reversion (fade deviation),
  noise traders (random) and market makers (dampen deviation). Aggregate
  order flow moves price with capped impact; output shows the price path,
  change %, per-step volatility, regime (trending / ranging /
  high-volatility), buy/sell counts and a paper P/L proxy per agent type.
  Fully deterministic for a given seed (`agentMarket104`).
- **Order book**: generated ladder (3–50 levels/side) around a mid price with
  configurable spread (bps) and total depth; reports best bid/ask, spread,
  depth imbalance, and walks the ask side for a market buy — filled/unfilled
  USD, quantity, VWAP, slippage % and levels consumed (`orderBook104`).
- **AMM pool**: constant-product x·y=k swap (buy X with USD): amount out,
  effective price, LP fee, price impact, new reserves, k before/after
  (never decreases) and impermanent loss at the new price vs holding
  (`amm104`).
- **Liquidation cascade**: 5–5000 leveraged long positions with clustered
  liquidation prices; an initial shock triggers waves of forced selling that
  push price lower until no cluster remains. Reports liquidated/survived,
  forced USD, total drop vs initial shock, per-wave table and the lesson
  (`liquidationCascade104`).
- **Flash crash**: quadratic crash leg to a trough then eased recovery over
  5–1440 minutes; reports trough, max drawdown, net change, % of drop
  recovered and stop-loss guidance (`flashCrash104`).
- **Whale manipulation — educational only**: whale size vs book depth,
  estimated impact, spoof-wall size and risk grade, plus the four phases
  (spoof wall → markup → dump → aftermath), detection signals and defenses.
  It teaches avoidance, never execution; manipulating real markets is
  illegal (`whaleSim104`).
- Shared seed, all simulator settings and a capped (30) run log persist per
  account; Worker persists/sanitizes `v104`; leaderboard exposes none of it;
  `/health` reports `V104`. Paper only throughout.


## V106 — Metaverse (all simulated, paper only)

- **Metaverse trading floor**: an 8×8 simulated floor with one zone per coin
  (live price + seeded simulated crowd/mood). Walk your avatar with the arrow
  buttons or teleport to a zone; entering a zone earns avatar XP
  (`floorZones106`, `moveAvatar106`).
- **VR mode simulated**: stereoscopic split-screen preview with field-of-view
  (60–120°) and comfort settings plus motion-sickness warnings. No WebXR
  session starts and no headset is needed (`vrSession106`).
- **3D chart**: isometric bars built from the live candles of the selected
  coin, normalized heights/depth, trend % and direction (`chart3d106`).
- **Avatar trader**: name, style (robot/mechanic/astronaut/ninja), colour and
  XP levels earned from paper activity (`avatarTrader106`, `gainXp106`).
- **Virtual office**: simulated HQ themes (neon/wood/space/minimal), desk
  styles and a simulated visitor counter (`virtualOffice106`).
- **Spatial dashboard**: floating Market/Chart/Robot/Portfolio/News/QEX
  panels with arc/wall/cockpit/grid layout transforms (`spatialLayout106`).
- Floor position, VR settings, avatar, office, spatial layout and a capped
  (30) activity log persist per account; Worker persists/sanitizes `v106`;
  leaderboard exposes none of it; `/health` reports `V106`. Paper only.

## V107 — Hedge Fund (all simulated, paper only)

- **AI hedge fund simulator** (💼 Hedge Fund, Alt+\): seeded daily NAV path
  per strategy — long/short, market neutral, trend, statistical arbitrage,
  global macro — each with gross/net exposure targets and a leverage cap.
  Drift and volatility are user assumptions; output shows total/annualized
  return, annualized volatility, Sharpe, max drawdown, win days and
  best/worst day (`hedgeFundSim107`). A model, not a track record.
- **Fund manager mode**: gross/net exposure, cash buffer and concentration
  from the simulated allocation book, plus rule-based manager decisions
  (drawdown de-risking, leverage cap, 35% single-name guide, cash buffer,
  volatility, net-exposure drift) and editable fund terms
  (`fundManager107`).
- **Investor dashboard (simulated)**: simulated investors with shares,
  ownership %, value, P/L and lockup status at the current NAV; simulated
  subscriptions issue shares at NAV and redemptions are blocked during
  lockup (`investorDashboard107`, `subscribe107`, `redeem107`). Nobody
  invested real money.
- **NAV calculator**: (holdings + cash − liabilities − accrued fees) /
  shares outstanding, with return since inception and fee drag; striking
  the NAV updates the simulated fund NAV (`navCalculator107`).
- **Performance fees simulator**: classic 2-and-20 — management fee accrual
  plus performance fee only on profit above the hurdle and the high-water
  mark, with crystallization, net NAV after fees and the new high-water
  mark (`performanceFees107`).
- **Fund report**: downloadable simulated investor letter in markdown with
  snapshot, simulated performance, fees and manager notes, clearly
  labelled simulated (`fundReport107`).
- Fund terms, simulator settings, NAV inputs, fee period, simulated
  investors/allocations and a capped (30) activity log persist per
  account; Worker persists/sanitizes `v107`; leaderboard exposes none of
  it; `/health` reports `V107`. Paper only — no real fund, no offering.

## V108 — Exchange (all simulated, paper only)

- **Central exchange simulator** (🏦 Exchange, Alt+`): seeded pairs,
  simulated 24h volume/users and a maker/taker fee schedule; live prices
  where available. Deposits and withdrawals are disabled — the exchange
  exists only inside the paper terminal (`exchangePairs108`,
  `centralExchange108`).
- **Matching engine**: price-time-priority order book with limit/market
  orders, partial fills, resting remainder and taker fees with the QEX
  discount applied. Pure and deterministic (`orderBook108`,
  `matchingEngine108`); the book persists as offsets from the live mid.
- **Market maker simulator**: two-sided quote ladder with inventory skew
  (long inventory shades quotes down), total size per side and a
  spread-capture estimate with an adverse-selection warning
  (`marketMaker108`).
- **Listing simulator**: weighted liquidity/community/audit/tokenomics/
  team/volume review score — ≥70 list, 50–69 further review, <50 reject —
  with QEX listing fee, timeline and risk flags (`listingSimulator108`).
  Educational only, not a real listing process.
- **IEO launchpad**: hardcap, oversubscription multiple, pro-rata
  allocation with refund, TGE + monthly vesting schedule and scenario ROI
  arithmetic (`ieoLaunchpad108`). Scenarios are not predictions.
- **QEX utility**: paper-point fee tiers (Bronze→Diamond) with effective
  maker/taker fees, monthly fee savings, IEO allocation boost, simulated
  staking yield and fee burn (`qexUtility108`). QEX is not a real token,
  has no blockchain and no monetary value.
- Exchange settings, book, simulated fills (capped 40), market-maker,
  listing, IEO and QEX-utility state plus a capped (30) activity log
  persist per account; Worker persists/sanitizes `v108` (deposits and
  withdrawals forced off); leaderboard exposes none of it; `/health`
  reports `V108`. Paper only — no real exchange, orders or token sale.

## V109 — Blockchain (all simulated, paper only)

- **Blockchain explorer** (⛓ Blockchain, Alt+-): seeded QuantChain history
  (height, hashes, tx counts, gas, validators) with blocks you produce
  marked, plus search by height, hash prefix, address, tx id or token
  symbol (`explorer109`, `explorerSearch109`). Not a real chain.
- **Transaction pool**: pending simulated transactions ordered by tip
  (gas price − base fee), eligible vs stuck below base fee, congestion
  level and add-transaction validation against a simulated balance
  (`txPool109`, `addTx109`).
- **Block producer**: packs eligible pool transactions by tip until the
  gas limit, burns the base fee and pays block reward + tips in simulated
  QNT (`blockProducer109`).
- **Smart contract simulator**: vault / token / escrow / voting templates
  with deterministic simulated addresses, deploy gas/cost, state
  transitions and reverts (`smartContract109`, `callContract109`).
  Nothing is deployed to any blockchain.
- **Token factory**: simulated token creation with supply/decimals/tax/
  owner allocation, distribution buckets and centralization / honeypot-style
  warnings (`tokenFactory109`). Not a real token, cannot be sold.
- **Consensus simulator**: PoW / PoS / DPoS attack threshold, finality,
  TPS estimate, Nakamoto coefficient, decentralization and simulated
  attack cost (`consensus109`).
- Chain settings, mempool (capped 50), produced blocks (30), contracts
  (20), tokens (20), consensus settings and a capped (30) activity log
  persist per account; Worker persists/sanitizes `v109` (`realChain`
  forced false); leaderboard exposes none of it; `/health` reports
  `V109`. Paper only — no real blockchain, wallet or token.

## V110 — AI Agents (all simulated, paper only)

- **AI agent swarm trading** (🐝 AI Agents, Alt+=): 8 specialist personas
  (trend, mean-reversion, momentum, volatility guard, liquidity, sentiment,
  risk, contrarian) vote from live price, RSI, EMA spread, MACD, ATR, volume
  ratio and simulated headline sentiment; weighted consensus sizes a paper
  trade on a separate $10,000 virtual swarm account with 0.1% simulated fees
  (`agentRoster110`, `swarmSignal110`, `swarmTrade110`). Rule-based personas,
  not real AI models; no real orders.
- **Multi-agent debate**: bull vs bear vs risk agents argue the signal over
  1–5 rounds, a judge scores toward the weighted consensus and dissent is
  named (`debate110`). Simulated reasoning, not a real LLM or financial advice.
- **Agent leaderboard**: seeded simulated season stats (P/L, win rate, Sharpe,
  drawdown, rating) merged with attribution from your paper swarm sells
  (`agentLeaderboard110`). Not real traders or performance.
- **Agent memory**: store observations, lessons and risk rules per agent
  (cap 50, pruned by importance), recall by keyword + importance, forget by
  id (`agentMemory110`).
- **Agent tools**: allowlisted local tools only — price lookup, RSI
  calculator, position sizer, risk check, sentiment keyword scan, memory
  recall (`agentTools110`, `agentTool110`). No network, no wallet; real-order
  or withdrawal attempts are refused.
- **Safety guardrails**: kill switch, symbol allowlist, minimum agreement,
  position/leverage caps, daily loss and trade limits, and human approval
  override any agent consensus (`guardrails110`). Paper only, permanently.
- Swarm account, debate transcript, per-agent performance, memories, tool
  settings/log, guardrails and a capped (30) activity log persist per
  account; Worker persists/sanitizes `v110` (`realOrdersEnabled` forced
  false); leaderboard exposes none of it; `/health` reports `V110`.

## V111 — Quantum Lab (all simulated, paper only)

- **Quantum computing simulator** (⚛ Quantum Lab, Alt+~): classical
  state-vector simulation up to 6 qubits with H, X, Y, Z, S, T, RX, RY, RZ,
  CNOT, CZ and SWAP gates, presets (Bell, GHZ, superposition, phase
  kickback, rotations), a gate editor, measurement shots, measurement
  entropy and the Bloch vector of q0 (`quantumState111`, `measure111`,
  `bloch111`). No quantum hardware.
- **Portfolio quantum optimization**: QUBO asset selection over the 8 coins
  (cardinality + risk aversion + correlation) solved with a simulated QAOA
  circuit — grid-searched γ/β, 1–3 layers — and compared with the exact
  classical optimum, including P(optimum) (`quboCost111`, `qaoa111`).
  Return inputs are a simulated proxy from live 24h change, not a forecast;
  no quantum advantage is claimed.
- **Quantum random**: simulated QRNG bits (Hadamard + measure) from a seeded
  classical PRNG with balance, chi-square, runs and hex output, plus a
  browser-entropy reseed (`qrng111`). Reproducible — not true quantum
  entropy.
- **Entanglement visual**: Bell, singlet, GHZ, W and product states with a
  correlation graph, concurrence, reduced entropy and the CHSH value
  against the classical bound of 2 (`entanglement111`).
- **Qubit portfolio**: a separate $10,000 paper account rebalanced to the
  QAOA weights at live prices with 0.1% simulated fees
  (`qubitRebalance111`). No real orders, ever.
- **Quantum risk**: Monte Carlo VaR/CVaR/worst scenario on the qubit weights
  plus a simulated amplitude-estimation error model (√N speedup) and
  noise/decoherence reliability (`quantumRisk111`). Not financial advice.
- Circuit, optimizer, QRNG, entanglement, qubit account, risk settings and
  a capped (30) activity log persist per account; Worker persists/sanitizes
  `v111` (allowlists + clamps + caps); leaderboard exposes none of it;
  `/health` reports `V111`. Paper only — simulated quantum, no hardware.
