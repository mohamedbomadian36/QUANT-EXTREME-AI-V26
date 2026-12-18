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
