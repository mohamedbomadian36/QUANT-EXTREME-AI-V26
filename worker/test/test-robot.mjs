// Local robot logic test: extracts pure functions from app.js. Run: node worker/test/test-robot.mjs
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../../app.js', import.meta.url), 'utf8');
const grab = (name) => {
  const start = src.indexOf(`function ${name}(`);
  if (start < 0) throw new Error('missing ' + name);
  let depth = 0, i = src.indexOf('{', src.indexOf(')', start));
  for (let j = i; j < src.length; j++) {
    if (src[j] === '{') depth++;
    if (src[j] === '}' && --depth === 0) return src.slice(start, j + 1);
  }
  throw new Error('unbalanced ' + name);
};
const code = ['ema','emaSeries','rsi','macd','signalForCandles','robotDecision','computeStats','runBacktest','priceAlertTriggered','clampScore','aiAnalysis','parseTags','csvCell','tradesToCsv','positionSize','tradeDayKey','dailyPnl','dailyLossGuardTriggered','mtfConsensus','allocationSlices','perCoinPnl','parseMiniTicker','parseKline','parseAggTrade','parseDepth','mergeKline','backoffDelay','priceDirection','liveStreamUrl','fmtCompactUsd','fmtSupply','cmcMetaLine','tradeTs','sortByTimeDesc','relativeTime','fmtTimestamp','parseRobotLogEntry','marketSessionAt','trendDetection','entryConfirmation','aiConfidenceScore','smartEntry','scanMarket','leveragePnl','liquidationPrice','cooldownRemaining','positionAmount','journalAnalysis','backtestMetrics','backtestMetrics','atr','adx','bollingerBands','volumeMomentum','marketRegime','drawdownPct','robotTradesToday','riskGateReason','strategyRiskRating','sessionFromStorage','defaultEnsembleWeights','normalizeEnsembleWeights','indicatorVotes','ensembleSignal','learnEnsembleWeights','optimizeStrategy','correlationMatrix','heatBucket','portfolioHeatmap','marketHeatmap','whaleTradeAlert','volumeSpike','qexAwards','nftHash','nftRarity','nftMintCost','nftTraits','nftSvg','nftPickMint','roadmapProgress','isArabicText','aiChatAnswer','indicatorValue','evaluateStrategyBlocks','testStrategyBlocks','socialFeedFromLeaderboard','computeAchievements','drawingMeasure','paperAccountSnapshot','freshPaperSnapshot','switchPaperAccount'].map(grab).join('\n');
const { signalForCandles, robotDecision, emaSeries, computeStats, runBacktest, priceAlertTriggered, aiAnalysis, parseTags, tradesToCsv, positionSize, dailyPnl, dailyLossGuardTriggered, mtfConsensus, allocationSlices, perCoinPnl, parseMiniTicker, parseKline, parseAggTrade, parseDepth, mergeKline, backoffDelay, priceDirection, liveStreamUrl, fmtCompactUsd, fmtSupply, cmcMetaLine, tradeTs, sortByTimeDesc, relativeTime, fmtTimestamp, parseRobotLogEntry, marketSessionAt, trendDetection, entryConfirmation, aiConfidenceScore, smartEntry, scanMarket, leveragePnl, liquidationPrice, cooldownRemaining, positionAmount, journalAnalysis, backtestMetrics, atr, adx, bollingerBands, volumeMomentum, marketRegime, drawdownPct, robotTradesToday, riskGateReason, strategyRiskRating, sessionFromStorage, defaultEnsembleWeights, normalizeEnsembleWeights, indicatorVotes, ensembleSignal, learnEnsembleWeights, optimizeStrategy, correlationMatrix, heatBucket, portfolioHeatmap, marketHeatmap, whaleTradeAlert, volumeSpike, qexAwards, nftHash, nftRarity, nftMintCost, nftTraits, nftSvg, nftPickMint, roadmapProgress, isArabicText, aiChatAnswer, indicatorValue, evaluateStrategyBlocks, testStrategyBlocks, socialFeedFromLeaderboard, computeAchievements, drawingMeasure, paperAccountSnapshot, freshPaperSnapshot, switchPaperAccount } = new Function(code + '; return {backtestMetrics, atr, adx, bollingerBands, volumeMomentum, marketRegime, drawdownPct, robotTradesToday, riskGateReason, strategyRiskRating, sessionFromStorage, tradeTs, sortByTimeDesc, relativeTime, fmtTimestamp, parseRobotLogEntry, marketSessionAt, signalForCandles, robotDecision, emaSeries, computeStats, runBacktest, priceAlertTriggered, aiAnalysis, parseTags, tradesToCsv, positionSize, dailyPnl, dailyLossGuardTriggered, mtfConsensus, allocationSlices, perCoinPnl, parseMiniTicker, parseKline, parseAggTrade, parseDepth, mergeKline, backoffDelay, priceDirection, liveStreamUrl, fmtCompactUsd, fmtSupply, cmcMetaLine, trendDetection, entryConfirmation, aiConfidenceScore, smartEntry, scanMarket, leveragePnl, liquidationPrice, cooldownRemaining, positionAmount, journalAnalysis, defaultEnsembleWeights, normalizeEnsembleWeights, indicatorVotes, ensembleSignal, learnEnsembleWeights, optimizeStrategy, correlationMatrix, heatBucket, portfolioHeatmap, marketHeatmap, whaleTradeAlert, volumeSpike, qexAwards, nftHash, nftRarity, nftMintCost, nftTraits, nftSvg, nftPickMint, roadmapProgress, isArabicText, aiChatAnswer, indicatorValue, evaluateStrategyBlocks, testStrategyBlocks, socialFeedFromLeaderboard, computeAchievements, drawingMeasure, paperAccountSnapshot, freshPaperSnapshot, switchPaperAccount};')();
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
// V28: backtesting on synthetic candles, isolated from live portfolio
const flat = Array.from({length:500}, () => 100);
let bt = runBacktest(flat, settings, 10000);
assert(bt.totalTrades === 0 && bt.finalValue === 10000 && bt.totalPnl === 0 && bt.equity.length === 450, 'backtest flat market: no trades, value unchanged');
// Dip (RSI low) inside uptrend (EMA20>EMA50) then rally: should buy then take-profit/sell
const dip = [];
for (let i=0;i<200;i++) dip.push(100+i*0.5);
for (let i=0;i<30;i++) dip.push(200-i*1.2);
for (let i=0;i<270;i++) dip.push(164+i*0.8);
bt = runBacktest(dip, settings, 10000);
assert(bt.totalTrades >= 1 && bt.equity.length === 450 && Number.isFinite(bt.finalValue), 'backtest trades on dip/rally pattern, equity per candle');
assert(bt.closedTrades <= bt.totalTrades && (bt.winRate === null || (bt.winRate >= 0 && bt.winRate <= 100)), 'backtest win rate sane');
bt = runBacktest([1,2,3], settings, 10000);
assert(bt.totalTrades === 0 && bt.finalValue === 10000, 'backtest short data is safe');
// V28: price alert trigger logic
assert(priceAlertTriggered({condition:'above',price:100,active:true}, 101) === true, 'above alert triggers at/over target');
assert(priceAlertTriggered({condition:'above',price:100,active:true}, 99) === false, 'above alert quiet below target');
assert(priceAlertTriggered({condition:'below',price:100,active:true}, 99) === true, 'below alert triggers under target');
assert(priceAlertTriggered({condition:'below',price:100,active:false}, 99) === false, 'inactive alert never triggers');

// V29: AI multi-indicator analysis
assert(aiAnalysis([1,2,3], []) === null, 'aiAnalysis short data returns null');
const bullCloses = Array.from({length:100},(_,i)=>100+i*1.5+Math.sin(i/5)*2);
const bullVols = Array.from({length:100},(_,i)=>1000+i*30);
let ai = aiAnalysis(bullCloses, bullVols);
assert(ai && ai.score > 0 && ai.components.length === 6 && ai.confidence >= 45 && ai.confidence <= 95, 'aiAnalysis uptrend scores positive with 6 components');
assert(['bullish','neutral'].includes(ai.verdict) && ai.forecast !== 'down-bias', 'aiAnalysis uptrend verdict/forecast not bearish');
const bearCloses = Array.from({length:100},(_,i)=>300-i*1.8+Math.sin(i/5)*2);
ai = aiAnalysis(bearCloses, bullVols);
assert(ai && ai.score < 0 && ['bearish','neutral'].includes(ai.verdict), 'aiAnalysis downtrend scores negative');
assert(ai.components.every(c => c.score >= -100 && c.score <= 100), 'aiAnalysis component scores clamped -100..100');

// V30: journal tags + CSV export
assert(JSON.stringify(parseTags(' Breakout, robot ,BREAKOUT,, scalp ,a,b,c,d')) === JSON.stringify(['Breakout','robot','scalp','a','b']), 'parseTags trims, dedupes case-insensitive, caps at 5');
const csv = tradesToCsv([{id:'t1',time:'today',s:'BTCUSDT',side:'SELL',amount:300,price:100,pnl:25.5,source:'robot',note:'took profit, "clean"',tags:['breakout','scalp']}]);
assert(csv.split('\n')[0] === 'id,time,symbol,side,amount_usd,price,pnl,source,note,tags', 'tradesToCsv header row');
assert(csv.includes('"took profit, ""clean"""') && csv.includes('breakout; scalp') && csv.includes('25.5'), 'tradesToCsv escapes commas/quotes, joins tags');
assert(tradesToCsv([]).split('\n').length === 1, 'tradesToCsv empty history is header only');
// V30: position sizing
let size = positionSize({accountValue:10000,riskPct:1,entryPrice:100,stopDistancePct:2});
assert(size.riskAmount === 100 && size.stopPrice === 98 && size.positionValue === 5000 && size.units === 50 && !size.capped, 'positionSize 1% risk / 2% stop on $10k = $5k position');
size = positionSize({accountValue:10000,riskPct:10,entryPrice:100,stopDistancePct:1});
assert(size.capped && size.positionValue === 10000 && size.units === 100, 'positionSize capped at account value');
assert(positionSize({accountValue:0,riskPct:1,entryPrice:100,stopDistancePct:2}) === null && positionSize({accountValue:10000,riskPct:1,entryPrice:0,stopDistancePct:2}) === null, 'positionSize invalid input returns null');
// V30: daily P/L + max-daily-loss guard
const now = new Date(2026,11,18,22,0,0).getTime();
const dayTrades = [
  {side:'SELL',pnl:-150,ts:now-3600000},{side:'SELL',pnl:-80,ts:now-60000},
  {side:'BUY',pnl:null,ts:now},{side:'SELL',pnl:-999,ts:now-86400000},
];
assert(dailyPnl(dayTrades, now) === -230, 'dailyPnl sums only today realized sells');
assert(dailyLossGuardTriggered(dayTrades,{maxDailyLoss:200,maxDailyLossEnabled:true},now) === true, 'daily loss guard triggers at/beyond limit');
assert(dailyLossGuardTriggered(dayTrades,{maxDailyLoss:200,maxDailyLossEnabled:false},now) === false, 'daily loss guard respects disabled setting');
assert(dailyLossGuardTriggered([{side:'SELL',pnl:-50,ts:now}],{maxDailyLoss:200,maxDailyLossEnabled:true},now) === false, 'daily loss guard quiet above limit');
// V30: multi-timeframe consensus (weighted 15m/1h/4h/1d = 1/2/3/4)
let mtf = mtfConsensus({'15m':'BUY BIAS','1h':'BUY BIAS','4h':'BUY BIAS','1d':'BUY BIAS'});
assert(mtf.score === 100 && mtf.verdict === 'bullish' && mtf.buy === 4, 'mtfConsensus all buy = +100 bullish');
mtf = mtfConsensus({'15m':'BUY BIAS','1h':'HOLD','4h':'SELL BIAS','1d':'SELL BIAS'});
assert(mtf.score === -60 && mtf.verdict === 'bearish' && mtf.sell === 2, 'mtfConsensus higher timeframes outweigh 15m');
mtf = mtfConsensus({});
assert(mtf.score === 0 && mtf.verdict === 'neutral', 'mtfConsensus empty is neutral');
// V30: allocation + per-coin P/L
const slices = allocationSlices(5000,{BTCUSDT:0.05,ETHUSDT:1},{BTCUSDT:100000,ETHUSDT:3000},['BTCUSDT','ETHUSDT','SOLUSDT']);
assert(slices.length === 3 && slices[0].symbol === 'CASH' && Math.abs(slices.reduce((a,x)=>a+x.pct,0)-100) < 0.001, 'allocationSlices cash+coins percentages sum to 100');
assert(Math.abs(slices.find(x=>x.symbol==='BTCUSDT').pct - 38.4615) < 0.001, 'allocationSlices BTC share by live value');
const coinPnl = perCoinPnl(
  [{s:'BTCUSDT',side:'SELL',pnl:50},{s:'BTCUSDT',side:'SELL',pnl:-10},{s:'ETHUSDT',side:'SELL',pnl:5}],
  {BTCUSDT:0.1,ETHUSDT:0},{BTCUSDT:90000,ETHUSDT:0},{BTCUSDT:100000,ETHUSDT:3000},['BTCUSDT','ETHUSDT']);
assert(coinPnl[0].realized === 40 && coinPnl[0].unrealized === 1000 && coinPnl[0].total === 1040, 'perCoinPnl realized + open = total');
assert(coinPnl[1].realized === 5 && coinPnl[1].unrealized === 0, 'perCoinPnl no position = realized only');

// V31: live stream parsing (Binance combined-stream shapes)
let tick = parseMiniTicker({stream:'btcusdt@miniTicker',data:{e:'24hrMiniTicker',E:1000,s:'BTCUSDT',c:'110',o:'100',h:'115',l:'95',v:'12'}});
assert(tick.symbol === 'BTCUSDT' && tick.price === 110 && Math.abs(tick.changePct - 10) < 0.001, 'parseMiniTicker price + 24h change from open');
assert(parseMiniTicker({data:{s:'BTCUSDT',c:'0'}}) === null && parseMiniTicker(null) === null, 'parseMiniTicker rejects invalid payloads');
let kl = parseKline({stream:'ethusdt@kline_1h',data:{e:'kline',s:'ETHUSDT',k:{t:5000,i:'1h',o:'10',h:'12',l:'9',c:'11',v:'7',x:false}}});
assert(kl.symbol === 'ETHUSDT' && kl.interval === '1h' && kl.c === 11 && kl.closed === false, 'parseKline extracts OHLCV + interval');
let agg = parseAggTrade({stream:'btcusdt@aggTrade',data:{e:'aggTrade',s:'BTCUSDT',p:'100',q:'0.5',T:1234,m:false}});
assert(agg.side === 'BUY' && agg.price === 100 && agg.qty === 0.5 && agg.time === 1234, 'parseAggTrade taker buy when buyer is not maker');
agg = parseAggTrade({data:{s:'BTCUSDT',p:'99',q:'1',T:1235,m:true}});
assert(agg.side === 'SELL', 'parseAggTrade taker sell when buyer is maker');
let depth = parseDepth({stream:'btcusdt@depth20@1000ms',data:{lastUpdateId:9,bids:[['99','2'],['100','1'],['98','0']],asks:[['102','4'],['101','1']]}},10);
assert(depth.bids.length === 2 && depth.bids[0].price === 100 && depth.asks[0].price === 101 && depth.spread === 1, 'parseDepth sorts bids desc/asks asc, drops zero qty, spread');
assert(depth.asks[0].pct === 25 && depth.bids[0].pct === 25 && depth.asks[1].pct === 100, 'parseDepth quantity bar percentages vs max qty');
depth = parseDepth({bids:Array.from({length:15},(_,i)=>[String(100-i),'1']),asks:[['101','1']]},10);
assert(depth.bids.length === 10 && parseDepth({nope:1}) === null, 'parseDepth caps at top 10 and rejects junk');
let merged = mergeKline([{t:1,o:1,h:1,l:1,c:1,v:1},{t:2,o:2,h:2,l:2,c:2,v:2}],{t:2,o:2,h:3,l:2,c:2.5,v:5},100);
assert(merged.length === 2 && merged[1].c === 2.5 && merged[1].h === 3, 'mergeKline updates current candle in place');
merged = mergeKline(merged,{t:3,o:2.5,h:3,l:2.5,c:3,v:1},2);
assert(merged.length === 2 && merged[0].t === 2 && merged[1].t === 3, 'mergeKline appends new candle and caps length');
assert(mergeKline(merged,{t:1,o:1,h:1,l:1,c:1,v:1},100).length === 2, 'mergeKline ignores stale candles');
assert(backoffDelay(0,0) === 1000 && backoffDelay(1,0) === 2000 && backoffDelay(10,0) === 30000, 'backoffDelay exponential with 30s cap');
assert(backoffDelay(0,1) === 1250 && backoffDelay(2,0.5) === 4500, 'backoffDelay adds up to 25% jitter');
assert(priceDirection(100,101) === 'up' && priceDirection(100,99) === 'down' && priceDirection(100,100) === 'flat' && priceDirection(0,5) === 'flat', 'priceDirection up/down/flat for flash');
const wsUrl = liveStreamUrl(['BTCUSDT','ETHUSDT'],'ETHUSDT','15m');
assert(wsUrl.startsWith('wss://stream.binance.com:9443/stream?streams=btcusdt@miniTicker/ethusdt@miniTicker/'), 'liveStreamUrl miniTicker for all coins');
assert(wsUrl.includes('ethusdt@kline_15m') && wsUrl.includes('ethusdt@aggTrade') && wsUrl.includes('ethusdt@depth20@1000ms'), 'liveStreamUrl selected kline + aggTrade + depth streams');


// V32: CoinMarketCap display helpers
assert(fmtCompactUsd(1980000000000) === '$1.98T' && fmtCompactUsd(45000000000) === '$45.00B' && fmtCompactUsd(11800000000) === '$11.80B', 'fmtCompactUsd trillions/billions');
assert(fmtCompactUsd(0) === '—' && fmtCompactUsd(null) === '—' && fmtCompactUsd(500) === '$500.00', 'fmtCompactUsd junk/small safe');
assert(fmtSupply(19800000) === '19.80M' && fmtSupply(589000000000000) === '589.00T' && fmtSupply(0) === '—', 'fmtSupply compact units');
const meta = cmcMetaLine({ rank: 1, marketCap: 1980000000000, volume24h: 45000000000, circulatingSupply: 19800000 }, 'BTC');
assert(meta === '#1 · MCap $1.98T · Vol 24h $45.00B · Supply 19.80M BTC', 'cmcMetaLine rank/mcap/volume/supply');
assert(cmcMetaLine(null, 'BTC') === '' && cmcMetaLine({}, 'BTC') === '', 'cmcMetaLine empty without quote');


// V33: time sorting + relative timestamps + market session + robot log entries
const now33 = 1700000000000;
assert(tradeTs({ts:now33}) === now33 && tradeTs({time:new Date(now33).toISOString()}) === now33 && tradeTs({}) === 0, 'V33 tradeTs prefers ts, parses legacy time, 0 for junk');
const sorted33 = sortByTimeDesc([{ts:1,id:'a'},{ts:3,id:'b'},{ts:2,id:'c'},{id:'d'}], x=>x.ts||0);
assert(sorted33.map(x=>x.id).join('') === 'bcad', 'V33 sortByTimeDesc newest first, undated last');
assert(relativeTime(now33-5000,now33,'en') === 'just now' && relativeTime(now33-5*60000,now33,'en') === '5m ago' && relativeTime(now33-2*3600000,now33,'en') === '2h ago' && relativeTime(now33-3*86400000,now33,'en') === '3d ago', 'V33 relativeTime en buckets');
assert(relativeTime(now33-5*60000,now33,'ar').includes('5') && relativeTime(0,now33,'en') === '', 'V33 relativeTime ar + invalid empty');
assert(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(fmtTimestamp(now33)) && fmtTimestamp(0) === '', 'V33 fmtTimestamp format + invalid empty');
assert(parseRobotLogEntry(now33+'|ROBOT BUY').ts === now33 && parseRobotLogEntry(now33+'|ROBOT BUY').text === 'ROBOT BUY' && parseRobotLogEntry('legacy entry').ts === 0, 'V33 parseRobotLogEntry new + legacy');
assert(marketSessionAt(new Date(Date.UTC(2026,0,1,3,0))).key === 'asia' && marketSessionAt(new Date(Date.UTC(2026,0,1,10,0))).key === 'europe' && marketSessionAt(new Date(Date.UTC(2026,0,1,15,0))).key === 'europe-us' && marketSessionAt(new Date(Date.UTC(2026,0,1,19,0))).key === 'us' && marketSessionAt(new Date(Date.UTC(2026,0,1,23,0))).key === 'asia-pre', 'V33 marketSessionAt UTC sessions');

// V34: AI Trading Engine helpers
const up34 = Array.from({length:90},(_,i)=>100+i*1.5);
const down34 = Array.from({length:90},(_,i)=>240-i*1.5);
assert(trendDetection(up34).trend === 'bullish' && trendDetection(down34).trend === 'bearish', 'V34 trendDetection bullish/bearish');
assert(trendDetection([1,2,3]).trend === 'sideways', 'V34 trendDetection short data sideways');
const confUp = entryConfirmation(up34);
assert(confUp.emaOk && confUp.macdOk && confUp.confirmed >= 2, 'V34 entryConfirmation EMA+MACD confirm uptrend');
assert(entryConfirmation([1,2,3]).confirmed === 0, 'V34 entryConfirmation short data 0/3');
const confScore = aiConfidenceScore({score:60}, {confirmed:3}, {trend:'bullish'});
assert(confScore > aiConfidenceScore({score:60}, {confirmed:0}, {trend:'bearish'}) && confScore <= 97, 'V34 aiConfidenceScore rewards confirmation+trend alignment, capped');
assert(aiConfidenceScore(null, null, null) === 0, 'V34 aiConfidenceScore null analysis 0');
const se = smartEntry({price:120, closes:up34, stopLoss:2, takeProfit:4});
assert(se && se.entry <= 120 && se.stop < se.entry && se.target > se.entry && se.riskReward === 2, 'V34 smartEntry pullback entry + SL/TP + RR 1:2');
assert(smartEntry({price:0, closes:up34}) === null, 'V34 smartEntry invalid price null');
const scan = scanMarket([
 {symbol:'BTCUSDT', closes:up34, volumes:up34.map(()=>100), price:233, change:2},
 {symbol:'ETHUSDT', closes:down34, volumes:down34.map(()=>100), price:106, change:-2},
]);
assert(scan.length === 2 && scan[0].rank === 1 && scan[0].symbol === 'BTCUSDT' && scan[0].confidence >= scan[1].confidence, 'V34 scanMarket ranks bullish coin first with confidence');
const lev = leveragePnl({entry:100, exit:110, margin:100, leverage:5});
assert(lev.notional === 500 && lev.pnl === 50 && lev.roePct === 50 && !lev.liquidated, 'V34 leveragePnl x5 +10% move = +50% ROE on margin');
const levLoss = leveragePnl({entry:100, exit:70, margin:100, leverage:5});
assert(levLoss.pnl === -100 && levLoss.liquidated, 'V34 leveragePnl loss capped at margin (liquidated)');
assert(leveragePnl({entry:100, exit:110, margin:100, leverage:99}).leverage === 5, 'V34 leverage clamped to x5');
assert(Math.abs(liquidationPrice(100,5) - 80.5) < 1e-9 && liquidationPrice(100,1) === 0, 'V34 liquidationPrice x5 approx, none at x1');
assert(cooldownRemaining(1000000, 15, 1000000) === 15*60000 && cooldownRemaining(1000000, 30, 1000000+31*60000) === 0, 'V34 cooldownRemaining 15-30min window');
assert(cooldownRemaining(1000000, 2, 1000000) === 15*60000 && cooldownRemaining(1000000, 90, 1000000) === 30*60000, 'V34 cooldown clamped 15-30');
assert(positionAmount({sizingMode:'fixed', amount:250}, 10000) === 250 && positionAmount({sizingMode:'percent', sizePct:2}, 10000) === 200, 'V34 positionAmount fixed vs percent sizing');
const ja = journalAnalysis([
 {side:'SELL', s:'BTCUSDT', pnl:100, source:'robot'},
 {side:'SELL', s:'BTCUSDT', pnl:-40, source:'manual'},
 {side:'SELL', s:'ETHUSDT', pnl:70, source:'robot'},
 {side:'BUY', s:'BTCUSDT', pnl:null, source:'manual'},
]);
assert(ja.closed === 3 && ja.expectancy === 43.33 && ja.avgWin === 85 && ja.avgLoss === -40 && ja.bestSymbol.symbol === 'ETHUSDT' && ja.robotPnl === 170 && ja.manualPnl === -40, 'V34 journalAnalysis expectancy/avg/best/robot-vs-manual');
assert(journalAnalysis([]).closed === 0 && journalAnalysis([]).expectancy === null, 'V34 journalAnalysis empty safe');
// V34 robotDecision: confirmation gate + DCA off/on
const eng = {amount:100, stopLoss:2, takeProfit:4, maxPositions:1, assets:'ALL', requireConfirmation:true, dcaEnabled:false};
assert(robotDecision({signal:'BUY BIAS',price:100,entry:0,units:0,cash:1000,settings:eng,openPositions:0,confirmation:{confirmed:1}}).action === 'HOLD', 'V34 robot waits for 2/3 confirmation');
assert(robotDecision({signal:'BUY BIAS',price:100,entry:0,units:0,cash:1000,settings:eng,openPositions:0,confirmation:{confirmed:3}}).action === 'BUY', 'V34 robot buys when confirmed 3/3');
assert(robotDecision({signal:'BUY BIAS',price:100,entry:99,units:1,cash:1000,settings:eng,openPositions:1,confirmation:{confirmed:3}}).action === 'HOLD', 'V34 DCA off: no add to open position');
assert(robotDecision({signal:'BUY BIAS',price:100,entry:99,units:1,cash:1000,settings:{...eng,dcaEnabled:true},openPositions:1,confirmation:{confirmed:3}}).action === 'BUY', 'V34 DCA on: adds to open position');

// ---- V34 full-spec ----
const ohlcUp = Array.from({length:260},(_,i)=>{const c=100+i;return{t:i,o:c-0.5,h:c+1,l:c-1,c,v:1000}});
assert(atr(ohlcUp) > 0 && adx(ohlcUp) > 50, 'V34 ATR + ADX strong trend');
const bb = bollingerBands(ohlcUp.map(x=>x.c));
assert(bb.upper > bb.mean && bb.mean > bb.lower && bb.percentB > 0.5, 'V34 Bollinger Bands');
assert(volumeMomentum(ohlcUp).volumeRatio === 1, 'V34 volume momentum ratio');
const regimeUp = marketRegime(ohlcUp);
assert(regimeUp.regime === 'trending' && regimeUp.tradeable && regimeUp.ema200 > 0, 'V34 regime trending + EMA200');
const ohlcDead = ohlcUp.map((x,i)=>({...x, v: i > 254 ? 10 : 1000}));
assert(marketRegime(ohlcDead).tradeable === false, 'V34 poor liquidity gate blocks');
const ohlcWild = Array.from({length:260},(_,i)=>{const c=100+(i%2?20:-20);return{t:i,o:c,h:c+15,l:c-15,c,v:1000}});
assert(marketRegime(ohlcWild).regime === 'high-volatility', 'V34 high volatility regime');
assert(drawdownPct(9000,10000) === 10, 'V34 drawdown pct');
const now34 = Date.now();
assert(robotTradesToday([{source:'robot',ts:now34},{source:'manual',ts:now34}],now34) === 1, 'V34 daily robot trade count');
assert(riskGateReason({settings:{maxDrawdownPct:10,dailyTradeLimit:5},trades:[],currentValue:8900,peakValue:10000,now:now34}).includes('drawdown'), 'V34 drawdown gate');
assert(riskGateReason({settings:{emergencyStop:true},trades:[],currentValue:10000,peakValue:10000,now:now34}).includes('emergency'), 'V34 emergency gate');
assert(robotDecision({signal:'BUY BIAS',price:100,entry:0,units:0,cash:1000,settings:{...eng,minRiskReward:3},openPositions:0,confirmation:{confirmed:3}}).reason.includes('risk/reward'), 'V34 RR validation blocks');
assert(robotDecision({signal:'BUY BIAS',price:100,entry:0,units:0,cash:1000,settings:eng,openPositions:0,confirmation:{confirmed:3},duplicate:true}).reason.includes('duplicate'), 'V34 duplicate signal avoided');
assert(robotDecision({signal:'HOLD',price:108,entry:100,units:1,cash:0,settings:{...eng,trailingStopEnabled:true,trailingStopPct:1.5,takeProfit:50},openPositions:1,peakPrice:110}).reason === 'trailing stop', 'V34 trailing stop sells');
const mtf6 = mtfConsensus({'1m':'BUY BIAS','5m':'BUY BIAS','15m':'BUY BIAS','1h':'BUY BIAS','4h':'BUY BIAS','1d':'BUY BIAS'});
assert(mtf6.score === 100 && mtf6.buy === 6, 'V34 MTF 1m-1d consensus');
const btFee = runBacktest(dip, {...settings,requireConfirmation:false}, 10000, {feePct:1,slippagePct:0.5});
const btFree = runBacktest(dip, {...settings,requireConfirmation:false}, 10000, {});
assert(btFee.feesPaid >= 0 && btFee.finalValue <= btFree.finalValue + 1e-9, 'V34 backtest fees/slippage reduce value');
assert('profitFactor' in btFee && 'maxDrawdownPct' in btFee && 'expectancy' in btFee && 'sharpe' in btFee, 'V34 backtest advanced metrics present');
const bm = backtestMetrics([{side:'SELL',pnl:100},{side:'SELL',pnl:-50}], [10000,10100,10050], 10000, 10050);
assert(bm.profitFactor === 2 && bm.expectancy === 25 && bm.maxDrawdownPct > 0, 'V34 profit factor/expectancy/drawdown');
assert(strategyRiskRating({maxDrawdownPct:20},{leverage:5,dcaEnabled:true}) === 'High' && strategyRiskRating({maxDrawdownPct:0},{leverage:1}) === 'Low', 'V34 strategy risk rating');

const fakeStore={getItem:k=>({quant_token:'tok',quant_email:'a@b.c'})[k]||null};
assert(sessionFromStorage(fakeStore).loggedIn===true && sessionFromStorage(fakeStore).token==='tok','auth session restored from storage token+email');
assert(sessionFromStorage({getItem:()=>null}).loggedIn===false,'auth session empty storage logged out');
assert(sessionFromStorage({getItem:k=>k==='quant_token'?'tok':null}).loggedIn===false,'auth session token without email not logged in');

// ---- V66: ensemble, optimizer, heatmap, correlation, whale, QEX, NFT, roadmap ----
const ens = ensembleSignal(bullCloses, bullVols, bullCloses.map((c,i)=>({t:i,o:c,h:c+1,l:c-1,c,v:bullVols[i]})));
assert(ens && ens.votes.length === 7 && ens.score > 0 && ens.agreement >= 0 && ens.agreement <= 100, 'V66 ensemble votes 7 indicators, bullish score');
const wsum = Object.values(normalizeEnsembleWeights({rsi:2,ema:2})).reduce((x,y)=>x+y,0);
assert(Math.abs(wsum - 1) < 0.01 && normalizeEnsembleWeights(null).ema > 0, 'V66 ensemble weights normalize');
const learned = learnEnsembleWeights(bullCloses, bullVols, bullCloses.map((c,i)=>({t:i,o:c,h:c+1,l:c-1,c,v:bullVols[i]})), {horizon:5});
assert(learned.samples > 10 && Math.abs(Object.values(learned.weights).reduce((x,y)=>x+y,0) - 1) < 0.01 && learned.stats.rsi.samples >= 0, 'V66 learned ensemble weights from backtest');
const opt = optimizeStrategy(dip, {...settings, requireConfirmation:false}, {candleMinutes:60, feePct:0.1, slippagePct:0.05});
assert(opt.tested === 48 && opt.best && opt.results.length === 10 && opt.best.objective >= opt.results[9].objective, 'V66 optimizer grid 48 combos ranked');
assert([15,20,30].includes(opt.best.cooldownMin) && opt.best.stopLoss > 0 && opt.best.takeProfit > 0, 'V66 optimizer best params valid');
const corrA = Array.from({length:100},(_,i)=>100*Math.pow(1.01,i)*(i%2?1.02:0.99));
const corr = correlationMatrix({BTCUSDT:corrA, ETHUSDT:corrA.map(x=>x*2), SOLUSDT:corrA.map(x=>10000/x)});
assert(corr.matrix[0][0] === 1 && corr.matrix[0][1] > 0.99 && corr.matrix[0][2] < -0.99 && corr.samples === 99, 'V66 correlation matrix +/-1');
const heat = portfolioHeatmap({cash:9000, units:{BTCUSDT:0.01}, entries:{BTCUSDT:100000}, prices:{BTCUSDT:110000}, changes:{BTCUSDT:2}, margins:{BTCUSDT:1000}, symbols:['BTCUSDT']});
assert(heat[0].symbol === 'CASH' && Math.abs(heat.find(t=>t.symbol==='BTCUSDT').pnl - 100) < 0.01 && heat.find(t=>t.symbol==='BTCUSDT').bucket === 'strong-up', 'V66 portfolio heatmap exposure/pnl');
assert(marketHeatmap([{symbol:'BTCUSDT',change:6,score:100}])[0].bucket === 'strong-up', 'V66 market heatmap bucket');
const whale = whaleTradeAlert({symbol:'BTCUSDT',price:100000,qty:1,side:'BUY'}, [{price:100000,qty:0.01},{price:100000,qty:0.02}], {whaleThresholdUsd:50000, whaleMultiplier:8});
assert(whale.isWhale && whale.notional === 100000 && whale.ratio > 8, 'V66 whale alert threshold+median');
assert(whaleTradeAlert({price:100,qty:1}, [{price:100,qty:1}], {whaleThresholdUsd:50000, whaleMultiplier:8}).isWhale === false, 'V66 normal trade not whale');
const spike = volumeSpike(Array.from({length:25},(_,i)=>({c:100,v:i===24?5000:1000})));
assert(spike.isSpike && spike.ratio === 5, 'V66 volume spike');
const qa = qexAwards([
  {id:'a',s:'BTCUSDT',side:'SELL',pnl:50,note:'good',tags:[]},
  {id:'b',s:'ETHUSDT',side:'SELL',pnl:-5},
  {id:'c',s:'SOLUSDT',side:'BUY',pnl:null,tags:['plan']},
], ['close:b']);
assert(qa.total === 25 + 5 + 5 && qa.awards.length === 3, 'V66 QEX awards win/journal, already-awarded skipped');
const rarityCounts = {common:0,rare:0,epic:0,legendary:0};
for (let i=1;i<=777;i++) rarityCounts[nftRarity(i)]++;
assert(rarityCounts.legendary === 15 && rarityCounts.epic === 78 && rarityCounts.rare === 218 && rarityCounts.common === 466, 'V66 NFT rarity distribution 466/218/78/15');
const nft1 = nftTraits(42), nft2 = nftTraits(42);
assert(JSON.stringify(nft1) === JSON.stringify(nft2) && nft1.id === 42 && nft1.power >= 35 && nft1.power <= 100, 'V66 NFT deterministic traits');
assert(nftSvg(42).includes('<svg') && nftSvg(42).includes('#42') && nftSvg(42) === nftSvg(42), 'V66 NFT procedural SVG deterministic');
assert(nftMintCost('common') === 50 && nftMintCost('legendary') === 777, 'V66 NFT mint costs by rarity');
assert(nftPickMint([1,2,3], 0) === 4 && nftPickMint(Array.from({length:777},(_,i)=>i+1), 0.5) === null, 'V66 NFT random mint pick unowned / complete');
assert(roadmapProgress([{status:'done'},{status:'done'},{status:'current'},{status:'future'}]) === 63, 'V66 roadmap progress');


// ---- V67: AI chat, builder, social, badges, drawings, multi-account ----
const chatCtx={prices:{BTCUSDT:100000,ETHUSDT:3000},changes:{BTCUSDT:2.5,ETHUSDT:-1},selected:'BTCUSDT',signal:'BUY BIAS',rsi:55,portfolioValue:10500,cash:9000,openPositions:1,robot:{on:true,amount:100,stopLoss:2,takeProfit:4,leverage:4},risk:{riskPct:1,maxDailyLoss:200,maxDailyLossEnabled:true},qexPoints:250,nftCount:3,badgesUnlocked:4,badgesTotal:12,paperAccount:'Main'};
assert(aiChatAnswer('How is BTC doing?',chatCtx).includes('100,000') && aiChatAnswer('How is BTC doing?',chatCtx).includes('+2.50%'),'V67 chat BTC price from live ctx');
assert(aiChatAnswer('شنو الإشارة دابا؟',chatCtx).includes('BUY BIAS'),'V67 chat Arabic signal answer');
assert(aiChatAnswer('Is the robot on?',chatCtx).includes('ON') && aiChatAnswer('portfolio balance',chatCtx).includes('10,500'),'V67 chat robot + portfolio');
assert(aiChatAnswer('help',chatCtx).includes('QEX') && isArabicText('سلام') && !isArabicText('hello'),'V67 chat help + Arabic detect');
const strat={name:'Dip',symbol:'BTCUSDT',action:'BUY',conditions:[{indicator:'rsi',op:'<=',value:100},{indicator:'emaSpread',op:'>',value:-10}]};
const ev67=evaluateStrategyBlocks(strat,bullCloses);
assert(ev67.matched===true && ev67.action==='BUY' && ev67.results.length===2,'V67 builder evaluate AND conditions');
assert(evaluateStrategyBlocks({action:'SELL',conditions:[{indicator:'rsi',op:'<',value:1}]},bullCloses).matched===false,'V67 builder no-match');
assert(indicatorValue('rsi',[1,2,3])===null && indicatorValue('price',bullCloses)===bullCloses[bullCloses.length-1],'V67 indicatorValue guards');
const bt67=testStrategyBlocks({action:'BUY',conditions:[{indicator:'rsi',op:'<',value:45}]},dip,{amount:1000});
assert(bt67.signals>=1 && Number.isFinite(bt67.finalValue),'V67 builder test on candles');
const feed=socialFeedFromLeaderboard([{username:'alice',pnlPct:5,riskRating:'Low',stats:{closed:10,winRate:60}},{username:'bob',pnlPct:20,stats:{closed:2}}],['alice']);
assert(feed[0].username==='alice' && feed[0].following && feed[0].text.includes('60% win rate'),'V67 social feed followed first, real stats');
const badges=computeAchievements({trades:[{side:'SELL',pnl:10,source:'robot',note:'x'}],portfolioValue:11500,qexLifetime:600,nftCount:1,strategyCount:1,followingCount:3});
assert(badges.length===12 && badges.find(b=>b.id==='first-win').unlocked && badges.find(b=>b.id==='profit-10').unlocked && !badges.find(b=>b.id==='wins-5').unlocked,'V67 achievements unlock/progress');
assert(Math.abs(drawingMeasure({y1:100,y2:110}).pct-10)<1e-9 && drawingMeasure({y1:0,y2:5}).pct===0,'V67 drawing measure pct');
const accts=[{id:'main',name:'Main',snapshot:null},{id:'scalp',name:'Scalping',snapshot:freshPaperSnapshot()}];
const sw=switchPaperAccount(accts,'main','scalp',{cash:8000,units:{BTCUSDT:0.01},entries:{},margins:{},leverageBy:{},trades:[{id:'x'}],equity:[],peakValue:10000});
assert(sw.switched && sw.activeId==='scalp' && sw.snapshot.cash===10000 && sw.accounts[0].snapshot.cash===8000 && sw.accounts[0].snapshot.trades.length===1,'V67 multi-account switch saves current, loads fresh');
assert(switchPaperAccount(accts,'main','main',{}).switched===false && freshPaperSnapshot().cash===10000,'V67 multi-account same/no-op + fresh 10k');

console.log('\\nAll robot + V67 chat/builder/social/badges/drawings/multi-account + V66 lab/QEX/NFT + V27 + V28 + V29 AI + V30 journal/risk/mtf/allocation + V31 live-stream + V32 CoinMarketCap + V33 time/session + V34 AI engine helper tests passed.');
