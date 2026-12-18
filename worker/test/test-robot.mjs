// Local robot logic test: extracts pure functions from app.js. Run: node worker/test/test-robot.mjs
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../../app.js', import.meta.url), 'utf8');
const grab = (name) => {
  const start = src.indexOf(`function ${name}(`);
  if (start < 0) throw new Error('missing ' + name);
  let depth = 0, i = src.indexOf('){', start) + 1; if (i <= 0) i = src.indexOf('}){', start) + 2;
  for (let j = i; j < src.length; j++) {
    if (src[j] === '{') depth++;
    if (src[j] === '}' && --depth === 0) return src.slice(start, j + 1);
  }
  throw new Error('unbalanced ' + name);
};
const code = ['ema','emaSeries','rsi','macd','signalForCandles','robotDecision','computeStats'].map(grab).join('\n');
const { signalForCandles, robotDecision, emaSeries, computeStats } = new Function(code + '; return {signalForCandles, robotDecision, emaSeries, computeStats};')();
const assert = (c,m)=>{ if(!c){console.error('FAIL:',m);process.exit(1)} console.log('ok -',m); };
const settings = { amount:100, stopLoss:2, takeProfit:4, maxPositions:2, assets:'BOTH' };

// Signal: flat/short data -> HOLD
assert(signalForCandles([1,2,3]) === 'HOLD', 'short data gives HOLD');
// Strong uptrend then dip pattern produces a defined signal string
const up = Array.from({length:80},(_,i)=>100+i*2);
assert(['HOLD','BUY BIAS','SELL BIAS'].includes(signalForCandles(up)), 'signalForCandles returns a valid signal');

// Buy on BUY BIAS with cash and no position
let d = robotDecision({signal:'BUY BIAS',price:100,entry:0,units:0,cash:1000,settings,openPositions:0});
assert(d.action==='BUY' && d.amount===100, 'robot buys amount per trade on BUY BIAS');
// No buy when max positions reached / no cash / already holding
d = robotDecision({signal:'BUY BIAS',price:100,entry:0,units:0,cash:1000,settings,openPositions:2});
assert(d.action==='HOLD', 'robot respects max open positions');
d = robotDecision({signal:'BUY BIAS',price:100,entry:0,units:0,cash:50,settings,openPositions:0});
assert(d.action==='HOLD', 'robot does not buy without virtual cash');
// Stop-loss and take-profit sell all
d = robotDecision({signal:'HOLD',price:97,entry:100,units:2,cash:0,settings,openPositions:1});
assert(d.action==='SELL' && d.reason==='stop-loss' && d.amount===194, 'stop-loss sells all at -3% (limit 2%)');
d = robotDecision({signal:'HOLD',price:105,entry:100,units:2,cash:0,settings,openPositions:1});
assert(d.action==='SELL' && d.reason==='take-profit', 'take-profit sells all at +5% (target 4%)');
// Sell signal exits; HOLD does nothing
d = robotDecision({signal:'SELL BIAS',price:101,entry:100,units:1,cash:0,settings,openPositions:1});
assert(d.action==='SELL' && d.reason==='sell signal', 'sell signal exits position');
d = robotDecision({signal:'HOLD',price:101,entry:100,units:1,cash:1000,settings,openPositions:1});
assert(d.action==='HOLD', 'HOLD signal does nothing');

// V27: EMA series for chart overlay
const series = emaSeries(Array.from({length:60},(_,i)=>100+i), 20);
assert(series.length === 60 && series[18] === null && series[59] > series[30], 'emaSeries returns aligned EMA line for chart');
// V27: P/L statistics
let stats = computeStats([
  {side:'BUY',pnl:null},{side:'SELL',pnl:50},{side:'SELL',pnl:-20},{side:'SELL',pnl:30},
], 10100, 10000);
assert(stats.totalPnl === 100 && stats.realizedPnl === 60 && stats.closedTrades === 3 && stats.totalTrades === 4, 'computeStats total/realized P/L + counts');
assert(Math.abs(stats.winRate - 66.666) < 0.01 && stats.best === 50 && stats.worst === -20, 'computeStats win rate + best/worst');
stats = computeStats([], 10000, 10000);
assert(stats.winRate === null && stats.best === null && stats.totalPnl === 0, 'computeStats empty history is safe');
console.log('\nAll robot + V27 chart/stats logic tests passed.');
