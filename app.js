// QUANT EXTREME AI V67 — 3Commas-style terminal: sidebar, top bar, smart trade, time-sorted lists
// Auth API (Cloudflare Worker). No secrets belong here.
const AUTH_API_BASE='https://quant-extreme-ai-auth.mbomadian23.workers.dev';
const auth={token:localStorage.getItem('quant_token')||'',email:localStorage.getItem('quant_email')||''};
let profile={username:'',name:'',phone:'',country:'',avatar:'',leaderboardOptIn:false,copyTarget:'',copyEnabled:false};
function sessionFromStorage(store){const token=(store&&store.getItem('quant_token'))||'',email=(store&&store.getItem('quant_email'))||'';return{token,email,loggedIn:Boolean(token&&email)}}
function syncAuthFromStorage(){try{const s=sessionFromStorage(localStorage);auth.token=s.token;auth.email=s.email;return s.loggedIn}catch(e){return Boolean(auth.token&&auth.email)}}
const $=id=>document.getElementById(id);
const COINS=[
 {s:'BTCUSDT',name:'Bitcoin',short:'BTC'},{s:'ETHUSDT',name:'Ethereum',short:'ETH'},
 {s:'SOLUSDT',name:'Solana',short:'SOL'},{s:'BNBUSDT',name:'BNB',short:'BNB'},
 {s:'XRPUSDT',name:'XRP',short:'XRP'},{s:'ADAUSDT',name:'Cardano',short:'ADA'},
 {s:'DOGEUSDT',name:'Dogecoin',short:'DOGE'},{s:'SHIBUSDT',name:'Shiba Inu',short:'SHIB'}
];
const SYMBOLS=COINS.map(c=>c.s);
const coinOf=s=>COINS.find(c=>c.s===s)||COINS[0];
const zeroMap=()=>Object.fromEntries(SYMBOLS.map(s=>[s,0]));
const state={prices:{},changes:{},candles:[],candlesBy:{},ohlcBy:{},selected:'BTCUSDT',timeframe:'1h',
 cash:10000,units:zeroMap(),entries:zeroMap(),trades:[],equity:[],lastEquityAt:0,
 robot:{on:false,amount:100,stopLoss:2,takeProfit:4,maxPositions:1,assets:'BOTH',emailAlerts:false,soundAlerts:false,leverage:1,cooldownMin:15,sizingMode:'fixed',sizePct:2,dcaEnabled:false,requireConfirmation:true,trailingStopEnabled:false,trailingStopPct:1.5,maxDrawdownPct:10,dailyTradeLimit:5,minRiskReward:1.5,emergencyStop:false},
 margins:zeroMap(),leverageBy:zeroMap(),scan:[],peakValue:10000,trailingPeaks:zeroMap(),lastSignalKeys:{},
 robotLog:[],lastRobotAt:{},priceAlerts:[],liveTrades:[],depth:{bids:[],asks:[]},wsStatus:'connecting',risk:{riskPct:1,stopDistancePct:2,maxDailyLoss:200,maxDailyLossEnabled:true},mtf:{},mtfAt:0,mtfSymbol:'',cmc:{quotes:{},global:null},cmcError:false,
 lab:{whaleThresholdUsd:50000,whaleMultiplier:8,ensembleWeights:null,ensembleSamples:0,ensembleTrainedAt:0},whaleAlerts:[],optimizerBest:null,
 qex:{points:0,lifetimeEarned:0,lifetimeSpent:0,awardedIds:[]},nfts:{ownedIds:[],mintedAt:{}},
 v67:{strategies:[],following:[],achievements:{},drawings:[],activePaperAccount:'main',paperAccounts:[{id:'main',name:'Main',snapshot:null}]},drawTool:'none',drawPending:null,chartGeom:null};
const fmt=n=>Number(n||0).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2});
function fmtPrice(n){
 n=Number(n||0);if(!n)return'—';
 if(n>=1)return fmt(n);
 if(n>=0.01)return '$'+n.toFixed(4);
 return '$'+n.toFixed(8).replace(/0+$/,'').replace(/\.$/,'');
}
function fmtCompactUsd(n){
 n=Number(n);
 if(!Number.isFinite(n)||n<=0)return'—';
 const units=[[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K']];
 for(const [v,suffix] of units)if(n>=v)return'$'+(n/v).toFixed(2)+suffix;
 return '$'+n.toFixed(2);
}
function fmtSupply(n){
 n=Number(n);
 if(!Number.isFinite(n)||n<=0)return'—';
 const units=[[1e15,'Q'],[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K']];
 for(const [v,suffix] of units)if(n>=v)return(n/v).toFixed(2)+suffix;
 return n.toLocaleString('en-US',{maximumFractionDigits:2});
}
function cmcMetaLine(quote,short){
 if(!quote||typeof quote!=='object')return'';
 const parts=[];
 if(quote.rank)parts.push('#'+quote.rank);
 if(quote.marketCap)parts.push('MCap '+fmtCompactUsd(quote.marketCap));
 if(quote.volume24h)parts.push('Vol 24h '+fmtCompactUsd(quote.volume24h));
 if(quote.circulatingSupply)parts.push('Supply '+fmtSupply(quote.circulatingSupply)+' '+short);
 return parts.join(' · ');
}
async function load(){
 $('connection').textContent='Updating public market data…';
 try{
  const tickersUrl='https://api.binance.com/api/v3/ticker/24hr?symbols='+encodeURIComponent(JSON.stringify(SYMBOLS));
  const [tickers,...klines]=await Promise.all([
   fetch(tickersUrl).then(r=>{if(!r.ok)throw Error('Market API unavailable');return r.json()}),
   ...SYMBOLS.map(s=>fetch(`https://api.binance.com/api/v3/klines?symbol=${s}&interval=${state.timeframe}&limit=250`).then(r=>r.json()))
  ]);
  for(const d of tickers){state.prices[d.symbol]=+d.lastPrice;state.changes[d.symbol]=+d.priceChangePercent}
  SYMBOLS.forEach((s,i)=>{
   const k=Array.isArray(klines[i])?klines[i]:[];
   state.ohlcBy[s]=k.map(x=>({t:+x[0],o:+x[1],h:+x[2],l:+x[3],c:+x[4],v:+x[5]}));
   state.candlesBy[s]=state.ohlcBy[s].map(x=>x.c);
  });
  state.candles=state.candlesBy[state.selected]||[];
  render();try{checkLiquidations()}catch(err){}try{loadMtf()}catch(err){}try{robotTick()}catch(err){}try{checkPriceAlerts()}catch(err){}
  $('connection').textContent='Market data connected';
  $('lastUpdated').textContent='Updated '+new Date().toLocaleTimeString();
 }catch(err){
  $('connection').textContent='Connection issue — retrying';
  $('signalText').textContent='Could not retrieve live market data. Check internet access or try refresh.';
 }
}
function ema(a,p){if(a.length<p)return null;let v=a.slice(0,p).reduce((x,y)=>x+y,0)/p;const m=2/(p+1);for(let i=p;i<a.length;i++)v=a[i]*m+v*(1-m);return v}
function emaSeries(a,p){
 const out=new Array(a.length).fill(null);if(a.length<p)return out;
 let v=a.slice(0,p).reduce((x,y)=>x+y,0)/p;out[p-1]=v;const m=2/(p+1);
 for(let i=p;i<a.length;i++){v=a[i]*m+v*(1-m);out[i]=v}
 return out;
}
function rsi(a,p=14){if(a.length<=p)return null;let g=0,l=0;for(let i=a.length-p;i<a.length;i++){let d=a[i]-a[i-1];if(d>0)g+=d;else l-=d}if(l===0)return 100;return 100-100/(1+g/l)}
function macd(a){const fast=ema(a,12),slow=ema(a,26);return fast===null||slow===null?null:fast-slow}
function signalForCandles(a){const r=rsi(a),e20=ema(a,20),e50=ema(a,50),m=macd(a);if(r===null||!e20||!e50)return'HOLD';if(r<35&&e20>e50&&m>0)return'BUY BIAS';if(r>70&&e20<e50&&m<0)return'SELL BIAS';return'HOLD'}
function robotDecision({signal,price,entry,units,cash,settings,openPositions,confirmation,peakPrice,riskGate,duplicate}){
 if(!price||!(price>0))return{action:'HOLD',reason:'no price'};
 if(units>0&&entry>0){
  if(settings.trailingStopEnabled&&peakPrice>entry&&price<=peakPrice*(1-(settings.trailingStopPct||1.5)/100))return{action:'SELL',reason:'trailing stop',amount:units*price};
  if(price<=entry*(1-settings.stopLoss/100))return{action:'SELL',reason:'stop-loss',amount:units*price};
  if(price>=entry*(1+settings.takeProfit/100))return{action:'SELL',reason:'take-profit',amount:units*price};
 }
 if(signal==='SELL BIAS'&&units>0)return{action:'SELL',reason:'sell signal',amount:units*price};
 if(signal==='BUY BIAS'&&(units===0||settings.dcaEnabled===true)){
  if(settings.emergencyStop)return{action:'HOLD',reason:'emergency stop active'};
  if(riskGate)return{action:'HOLD',reason:riskGate};
  if(duplicate)return{action:'HOLD',reason:'duplicate signal avoided'};
  if(settings.minRiskReward>0&&settings.stopLoss>0&&(settings.takeProfit/settings.stopLoss)<settings.minRiskReward)return{action:'HOLD',reason:'risk/reward below minimum'};
  if(settings.requireConfirmation&&confirmation&&confirmation.confirmed<2)return{action:'HOLD',reason:'waiting RSI/EMA/MACD confirmation ('+confirmation.confirmed+'/3)'};
  if(units===0&&openPositions>=settings.maxPositions)return{action:'HOLD',reason:'max open positions'};
  if(cash<settings.amount)return{action:'HOLD',reason:'not enough virtual cash'};
  return{action:'BUY',reason:units>0?'DCA add (buy signal)':'buy signal',amount:settings.amount};
 }
 return{action:'HOLD',reason:'signal '+signal};
}
function computeStats(trades,currentValue,startingBalance){
 const sells=(trades||[]).filter(t=>t.side==='SELL'&&Number.isFinite(+t.pnl));
 const realized=sells.reduce((sum,t)=>sum+(+t.pnl),0);
 const wins=sells.filter(t=>+t.pnl>0).length;
 const pnls=sells.map(t=>+t.pnl);
 return{
  totalPnl:currentValue-startingBalance,
  totalPnlPct:startingBalance?((currentValue-startingBalance)/startingBalance)*100:0,
  realizedPnl:realized,
  winRate:sells.length?(wins/sells.length)*100:null,
  closedTrades:sells.length,
  totalTrades:(trades||[]).length,
  best:pnls.length?Math.max(...pnls):null,
  worst:pnls.length?Math.min(...pnls):null
 };
}
function backtestMetrics(trades,equity,start,finalValue){
 const sells=trades.filter(t=>t.side==='SELL'&&Number.isFinite(t.pnl));
 const wins=sells.filter(t=>t.pnl>0),losses=sells.filter(t=>t.pnl<0);
 const grossWin=wins.reduce((a,t)=>a+t.pnl,0),grossLoss=Math.abs(losses.reduce((a,t)=>a+t.pnl,0));
 let peak=start,maxDD=0;for(const v of equity){peak=Math.max(peak,v);if(peak>0)maxDD=Math.max(maxDD,(peak-v)/peak*100)}
 const rets=[];for(let i=1;i<equity.length;i++)if(equity[i-1]>0)rets.push(equity[i]/equity[i-1]-1);
 const mean=rets.length?rets.reduce((a,b)=>a+b,0)/rets.length:0;
 const sd=rets.length>1?Math.sqrt(rets.reduce((a,b)=>a+(b-mean)**2,0)/(rets.length-1)):0;
 return{closedTrades:sells.length,winRate:sells.length?wins.length/sells.length*100:null,
  realizedPnl:sells.reduce((a,t)=>a+t.pnl,0),profitFactor:grossLoss>0?grossWin/grossLoss:(grossWin>0?Infinity:null),
  maxDrawdownPct:maxDD,expectancy:sells.length?sells.reduce((a,t)=>a+t.pnl,0)/sells.length:null,
  sharpe:sd>0?mean/sd*Math.sqrt(252):null,totalPnl:finalValue-start,totalPnlPct:start?(finalValue-start)/start*100:0};
}
function runBacktest(closes,settings,startingBalance,opts){
 const o=opts||{},start=startingBalance||10000,feePct=Math.max(0,+o.feePct||0),slipPct=Math.max(0,+o.slippagePct||0);
 const lev=o.legacy?1:Math.min(5,Math.max(1,Math.round(+settings.leverage)||1));
 let cash=start,units=0,entry=0,margin=0,peak=0,fees=0,lastBuyIndex=-1e9;const trades=[],equity=[];
 const cooldownBars=o.legacy?0:Math.max(0,Math.round(+o.cooldownBars||0));
 for(let i=50;i<closes.length;i++){
  const price=closes[i]; // signal uses candles up to i only: no look-ahead
  const slice=closes.slice(0,i+1),signal=signalForCandles(slice);
  const set={...settings,amount:positionAmount(settings,cash+margin),requireConfirmation:o.legacy?false:settings.requireConfirmation,emergencyStop:false};
  const d=robotDecision({signal,price,entry,units,cash,settings:set,openPositions:units>0?1:0,confirmation:entryConfirmation(slice),peakPrice:peak,
   duplicate:units===0&&i-lastBuyIndex<=cooldownBars});
  if(d.action==='BUY'&&units===0&&d.amount<=cash){
   const exec=price*(1+slipPct/100),fee=d.amount*feePct/100;fees+=fee;
   margin=d.amount;units=margin*lev/exec;entry=exec;peak=price;cash-=margin+fee;lastBuyIndex=i;
   trades.push({index:i,side:'BUY',amount:margin,price:exec,pnl:null,reason:d.reason,fee});
  }else if(d.action==='SELL'&&units>0){
   const exec=price*(1-slipPct/100);let pnl=(exec-entry)*units;pnl=Math.max(-margin,pnl);
   const fee=(margin+Math.max(0,pnl))*feePct/100;fees+=fee;pnl-=fee;
   cash+=Math.max(0,margin+pnl);trades.push({index:i,side:'SELL',amount:units*exec,price:exec,pnl,reason:d.reason,fee});
   units=0;entry=0;margin=0;peak=0;
  }
  if(units>0)peak=Math.max(peak,price);
  equity.push(cash+(units>0?Math.max(0,margin+Math.max(-margin,(price-entry)*units)):0));
 }
 const last=closes[closes.length-1]||0;
 const finalValue=cash+(units>0?Math.max(0,margin+Math.max(-margin,(last-entry)*units)):0);
 return{trades,equity,finalValue,totalTrades:trades.length,openUnits:units,feesPaid:fees,leverage:lev,
  ...backtestMetrics(trades,equity,start,finalValue)};
}
function priceAlertTriggered(alert,price){
 if(!alert||alert.active===false||!(price>0)||!(alert.price>0))return false;
 return alert.condition==='above'?price>=alert.price:price<=alert.price;
}
// ---- V30 pure helpers: journal, risk, multi-timeframe, allocation ----
function parseTags(text){
 const out=[];
 for(const raw of String(text||'').split(',')){
  const tag=raw.trim().slice(0,24);
  if(tag&&out.length<5&&!out.some(x=>x.toLowerCase()===tag.toLowerCase()))out.push(tag);
 }
 return out;
}
function csvCell(v){
 const text=String(v===null||v===undefined?'':v);
 if(text.includes(',')||text.includes('"')||text.includes('\n'))return '"'+text.split('"').join('""')+'"';
 return text;
}
function tradesToCsv(trades){
 const head=['id','time','symbol','side','amount_usd','price','pnl','source','note','tags'];
 const rows=(trades||[]).map(t=>[t.id||'',t.time||'',t.s||'',t.side||'',t.amount,t.price,t.pnl===null||t.pnl===undefined?'':t.pnl,t.source||'manual',t.note||'',(t.tags||[]).join('; ')].map(csvCell).join(','));
 return [head.join(',')].concat(rows).join('\n');
}
function positionSize(input){
 const account=+input.accountValue,riskPct=+input.riskPct,entry=+input.entryPrice,stopPct=+input.stopDistancePct;
 if(!(account>0)||!(riskPct>0)||!(entry>0)||!(stopPct>0))return null;
 const riskAmount=account*riskPct/100;
 const stopPrice=entry*(1-stopPct/100);
 const perUnitRisk=entry-stopPrice;
 if(!(perUnitRisk>0))return null;
 const units=riskAmount/perUnitRisk;
 const positionValue=Math.min(account,units*entry);
 return{riskAmount,stopPrice,units:positionValue/entry,positionValue,capped:units*entry>account};
}
function tradeDayKey(t){
 const ts=Number(t.ts)>0?Number(t.ts):Date.parse(t.time||'');
 if(!Number.isFinite(ts))return '';
 const d=new Date(ts);
 return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate();
}
function dailyPnl(trades,now){
 const d=new Date(now||Date.now());
 const key=d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate();
 return (trades||[]).filter(t=>t.side==='SELL'&&Number.isFinite(+t.pnl)&&tradeDayKey(t)===key)
  .reduce((sum,t)=>sum+(+t.pnl),0);
}
function dailyLossGuardTriggered(trades,risk,now){
 if(!risk||risk.maxDailyLossEnabled===false)return false;
 const limit=+risk.maxDailyLoss;
 if(!(limit>0))return false;
 return dailyPnl(trades,now)<=-limit;
}
function mtfConsensus(signals){
 const weights={'1m':0.5,'5m':0.75,'15m':1,'1h':2,'4h':3,'1d':4};
 let weighted=0,total=0,buy=0,sell=0,hold=0;
 for(const tf of Object.keys(weights)){
  const sig=signals?signals[tf]:null;
  if(!sig)continue;
  total+=weights[tf];
  if(sig==='BUY BIAS'){weighted+=weights[tf];buy++}
  else if(sig==='SELL BIAS'){weighted-=weights[tf];sell++}
  else hold++;
 }
 const score=total?Math.round(weighted/total*100):0;
 return{score,buy,sell,hold,verdict:score>=30?'bullish':score<=-30?'bearish':'neutral'};
}
function allocationSlices(cash,units,prices,symbols){
 const slices=[{symbol:'CASH',value:Math.max(0,+cash||0)}];
 for(const sym of symbols||[]){
  const value=(+units[sym]||0)*(+prices[sym]||0);
  if(value>0)slices.push({symbol:sym,value});
 }
 const total=slices.reduce((sum,x)=>sum+x.value,0);
 return slices.map(x=>({symbol:x.symbol,value:x.value,pct:total?x.value/total*100:0}));
}
function perCoinPnl(trades,units,entries,prices,symbols){
 return (symbols||[]).map(sym=>{
  const realized=(trades||[]).filter(t=>t.s===sym&&t.side==='SELL'&&Number.isFinite(+t.pnl)).reduce((sum,t)=>sum+(+t.pnl),0);
  const qty=+units[sym]||0,entry=+entries[sym]||0,price=+prices[sym]||0;
  const unrealized=qty>0&&entry>0&&price>0?(price-entry)*qty:0;
  return{symbol:sym,realized,unrealized,total:realized+unrealized,units:qty,value:qty*price};
 });
}

// ---- V31 pure helpers: Binance live stream parsing ----
function parseMiniTicker(msg){
 const d=msg&&msg.data?msg.data:msg;
 if(!d||!d.s||!(+d.c>0))return null;
 const price=+d.c,open=+d.o;
 return{symbol:d.s,price,open,changePct:open>0?(price-open)/open*100:0,high:+d.h||0,low:+d.l||0,volume:+d.v||0,time:+d.E||0};
}
function parseKline(msg){
 const d=msg&&msg.data?msg.data:msg;
 const k=d&&d.k?d.k:null;
 if(!k||!d.s||!(+k.c>0))return null;
 return{symbol:d.s,interval:k.i||'',t:+k.t,o:+k.o,h:+k.h,l:+k.l,c:+k.c,v:+k.v,closed:k.x===true};
}
function parseAggTrade(msg){
 const d=msg&&msg.data?msg.data:msg;
 if(!d||!d.s||!(+d.p>0))return null;
 return{symbol:d.s,price:+d.p,qty:+d.q||0,time:+d.T||+d.E||0,side:d.m===true?'SELL':'BUY'};
}
function parseDepth(msg,limit){
 const d=msg&&msg.data?msg.data:msg;
 if(!d)return null;
 const rawBids=d.bids||d.b,rawAsks=d.asks||d.a;
 if(!Array.isArray(rawBids)||!Array.isArray(rawAsks))return null;
 const clean=(rows,desc)=>rows.map(r=>({price:+r[0],qty:+r[1]})).filter(r=>r.price>0&&r.qty>0)
  .sort((x,y)=>desc?y.price-x.price:x.price-y.price).slice(0,limit||10);
 const bids=clean(rawBids,true),asks=clean(rawAsks,false);
 const maxQty=Math.max(0,...bids.map(r=>r.qty),...asks.map(r=>r.qty));
 for(const r of bids.concat(asks))r.pct=maxQty?Math.round(r.qty/maxQty*100):0;
 const spread=bids.length&&asks.length?asks[0].price-bids[0].price:null;
 return{bids,asks,spread,lastUpdateId:+d.lastUpdateId||+d.u||0};
}
function mergeKline(candles,kline,cap){
 const out=(candles||[]).slice();
 if(!kline)return out;
 const candle={t:kline.t,o:kline.o,h:kline.h,l:kline.l,c:kline.c,v:kline.v};
 const last=out[out.length-1];
 if(last&&last.t===kline.t)out[out.length-1]=candle;
 else if(!last||kline.t>last.t)out.push(candle);
 else return out;
 return out.slice(-(cap||100));
}
function backoffDelay(attempt,rand){
 const base=Math.min(30000,1000*Math.pow(2,Math.max(0,attempt||0)));
 const jitter=Math.round(base*0.25*Math.min(1,Math.max(0,rand||0)));
 return base+jitter;
}
function priceDirection(prev,next){
 if(!(prev>0)||!(next>0)||prev===next)return'flat';
 return next>prev?'up':'down';
}
function liveStreamUrl(symbols,selected,timeframe){
 const sel=String(selected||'BTCUSDT').toLowerCase();
 const streams=(symbols||[]).map(s=>String(s).toLowerCase()+'@miniTicker');
 streams.push(sel+'@kline_'+(timeframe||'1h'));
 streams.push(sel+'@aggTrade');
 streams.push(sel+'@depth20@1000ms');
 return 'wss://stream.binance.com:9443/stream?streams='+streams.join('/');
}
function marginOf(s){return state.margins[s]>0?state.margins[s]:(state.entries[s]||0)*(state.units[s]||0)}
function portfolioValue(){return state.cash+SYMBOLS.reduce((sum,s)=>{
 const units=state.units[s]||0;if(!(units>0))return sum;
 const price=state.prices[s]>0?state.prices[s]:(state.entries[s]||0);
 return sum+Math.max(0,marginOf(s)+(price-(state.entries[s]||0))*units);
},0)}
function recordEquity(force){
 const now=Date.now();
 if(!force&&now-state.lastEquityAt<60000)return;
 state.lastEquityAt=now;
 state.equity.push({t:now,v:Math.round(portfolioValue()*100)/100});
 state.equity=state.equity.slice(-200);
}
function selectAsset(s){
 if(!SYMBOLS.includes(s))return;
 state.selected=s;state.candles=state.candlesBy[s]||[];state.mtfAt=0;try{loadMtf()}catch(e){}
 const sel=$('asset');if(sel)sel.value=s;
 render();
 try{restartLiveStreams()}catch(e){}
}
function render(){
 $('btcPrice').textContent=fmtPrice(state.prices.BTCUSDT);$('ethPrice').textContent=fmtPrice(state.prices.ETHUSDT);
 for(const [s,prefix] of [['BTCUSDT','btc'],['ETHUSDT','eth']]){
  const v=state.changes[s]||0;
  $(prefix+'Change').textContent=(v>=0?'+':'')+v.toFixed(2)+'% / 24h';
  $(prefix+'Change').style.color=v>=0?'#a7f36b':'#ff8995';
 }
 $('watchlist').innerHTML=COINS.map(c=>{
  const v=state.changes[c.s]||0;
  const meta=cmcMetaLine(state.cmc.quotes[c.short],c.short);
  const cmcLine=meta?`<small class="cmcmeta">${meta}</small>`:`<small class="cmcmeta">${state.cmcError?'CoinMarketCap unavailable':'CoinMarketCap loading…'}</small>`;
  return `<button type="button" class="watchrow${c.s===state.selected?' selected':''}" data-symbol="${c.s}"><span><b>${c.short} / USDT</b><small>${c.name} · Spot</small>${cmcLine}</span><span class="watchprice"><b class="liveprice">${fmtPrice(state.prices[c.s])}</b><small style="color:${v>=0?'#a7f36b':'#ff8995'}">${v>=0?'+':''}${v.toFixed(2)}%</small></span></button>`;
 }).join('');
 document.querySelectorAll('.watchrow').forEach(el=>el.onclick=()=>selectAsset(el.dataset.symbol));
 const coin=coinOf(state.selected);
 $('chartTitle').textContent=`${coin.short} / USDT`;
 $('chartSub').textContent=`${coin.name} · ${state.timeframe} candlesticks · EMA 20/50 · volume · Binance public data`;
 document.querySelectorAll('.tfbtn').forEach(b=>b.classList.toggle('active',b.dataset.tf===state.timeframe));
 const a=state.candlesBy[state.selected]||[];
 const r=rsi(a),e20=ema(a,20),e50=ema(a,50),m=macd(a);
 $('rsi').textContent=r===null?'—':r.toFixed(1);
 $('ema').textContent=e20&&e50?`${fmtPrice(e20)} / ${fmtPrice(e50)}`:'—';
 $('macd').textContent=m===null?'—':(Math.abs(m)>=0.01?m.toFixed(2):m.toExponential(2));
 let sig='HOLD',desc='Indicators are mixed. Wait for a clearer setup.';
 if(r!==null&&e20&&e50){
  if(r<35&&e20>e50){sig='BUY BIAS';desc=`${coin.short} RSI is relatively low and EMA20 is above EMA50. This is not a confirmed entry.`}
  else if(r>70&&e20<e50){sig='SELL BIAS';desc=`${coin.short} RSI is relatively high and EMA20 is below EMA50. This is not a confirmed entry.`}
 }
 $('signal').textContent=sig;$('btcSignal').textContent=sig;$('signalText').textContent=desc;
 drawChart();
 $('portfolio').textContent=fmt(portfolioValue());
 const tb=$('topBalance');if(tb)tb.textContent=fmt(portfolioValue());
 $('positions').textContent=Object.values(state.units).filter(x=>x>0).length;
 recordEquity(false);
 try{renderDashboard()}catch(e){}
 try{renderStats()}catch(e){}
 try{renderAiAnalysis()}catch(e){}
 try{renderAllocation()}catch(e){}try{renderRisk()}catch(e){}try{renderMtf()}catch(e){}try{renderEngine()}catch(e){}try{renderLab()}catch(e){}try{renderQex()}catch(e){}try{renderNfts()}catch(e){}try{renderV67()}catch(e){}
}
function drawChart(){
 const c=$('chart');if(!c)return;
 const ctx=c.getContext('2d'),w=c.clientWidth||600,h=300,dpr=devicePixelRatio||1;
 c.width=w*dpr;c.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 const all=state.ohlcBy[state.selected]||[];if(!all.length)return;
 const data=all.slice(-80),closes=all.map(x=>x.c),offset=all.length-data.length;
 const ema20=emaSeries(closes,20),ema50=emaSeries(closes,50);
 const padL=8,padR=64,padT=12,volH=42,priceH=h-padT-volH-22;
 const lo=Math.min(...data.map(x=>x.l)),hi=Math.max(...data.map(x=>x.h)),range=(hi-lo)||1;
 const maxVol=Math.max(...data.map(x=>x.v))||1;
 const plotW=w-padL-padR,step=plotW/data.length,bodyW=Math.max(2,step*0.62);
 const X=i=>padL+step*(i+0.5),Y=v=>padT+(hi-v)/range*priceH;
 state.chartGeom={padL,padR,padT,priceH,lo,hi,range,step,w,h,offset,data:data.map(d=>({t:d.t,c:d.c}))};
 ctx.font='10px system-ui';ctx.textBaseline='middle';
 for(let j=0;j<=4;j++){
  const v=lo+range*j/4,y=Y(v);
  ctx.strokeStyle='rgba(122,160,196,.14)';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(padL,y);ctx.lineTo(w-padR,y);ctx.stroke();
  ctx.fillStyle='#72869c';ctx.fillText(fmtPrice(v),w-padR+6,y);
 }
 // volume bars
 data.forEach((d,i)=>{
  const vh=(d.v/maxVol)*(volH-6);
  ctx.fillStyle=d.c>=d.o?'rgba(74,222,128,.45)':'rgba(255,122,138,.45)';
  ctx.fillRect(X(i)-bodyW/2,h-16-vh,bodyW,vh);
 });
 // candlesticks
 data.forEach((d,i)=>{
  const up=d.c>=d.o,col=up?'#4ade80':'#ff7a8a';
  ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(X(i),Y(d.h));ctx.lineTo(X(i),Y(d.l));ctx.stroke();
  const y1=Y(Math.max(d.o,d.c)),y2=Y(Math.min(d.o,d.c));
  ctx.fillRect(X(i)-bodyW/2,y1,bodyW,Math.max(1.5,y2-y1));
 });
 // EMA overlays
 const drawEma=(series,color)=>{
  ctx.strokeStyle=color;ctx.lineWidth=1.8;ctx.beginPath();let started=false;
  data.forEach((d,i)=>{
   const v=series[offset+i];if(v===null||v===undefined)return;
   if(!started){ctx.moveTo(X(i),Y(v));started=true}else ctx.lineTo(X(i),Y(v));
  });
  ctx.stroke();
 };
 drawEma(ema20,'#38e1ff');drawEma(ema50,'#ecd98f');
 // V67 drawing tools overlay (trendline / horizontal / measure), stored by candle time + price
 try{
  const xForT=ts=>{let best=0,bd=Infinity;data.forEach((d,i)=>{const dd=Math.abs((d.t||0)-ts);if(dd<bd){bd=dd;best=i}});return X(best)};
  for(const dr of (state.v67&&state.v67.drawings||[]).filter(d=>d.symbol===state.selected)){
   ctx.strokeStyle=dr.type==='measure'?'#ecd98f':'#c084fc';ctx.lineWidth=1.8;ctx.setLineDash(dr.type==='hline'?[6,4]:[]);
   ctx.beginPath();
   if(dr.type==='hline'){ctx.moveTo(padL,Y(dr.y1));ctx.lineTo(w-padR,Y(dr.y1))}
   else{ctx.moveTo(xForT(dr.t1),Y(dr.y1));ctx.lineTo(xForT(dr.t2),Y(dr.y2))}
   ctx.stroke();ctx.setLineDash([]);
   if(dr.type==='measure'){const m=drawingMeasure(dr);ctx.fillStyle='#ecd98f';ctx.fillText((m.pct>=0?'+':'')+m.pct.toFixed(2)+'%',xForT(dr.t2)+4,Y(dr.y2)-8)}
  }
  if(state.drawPending){ctx.fillStyle='#c084fc';ctx.beginPath();ctx.arc(xForT(state.drawPending.t),Y(state.drawPending.y),4,0,Math.PI*2);ctx.fill()}
 }catch(e){}
 ctx.fillStyle='#72869c';
 ctx.fillText(`${state.timeframe} · ${data.length} candles`,padL,h-7);
 ctx.fillStyle='#38e1ff';ctx.fillText('— EMA20',padL+110,h-7);
 ctx.fillStyle='#ecd98f';ctx.fillText('— EMA50',padL+175,h-7);
 ctx.fillStyle='#72869c';ctx.fillText('Volume',padL+240,h-7);
}
function drawEquity(){
 const c=$('equityChart');if(!c)return;
 const ctx=c.getContext('2d'),w=c.clientWidth||600,h=140,dpr=devicePixelRatio||1;
 c.width=w*dpr;c.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 let pts=state.equity.map(p=>p.v);
 if(pts.length<2)pts=[10000,portfolioValue()];
 const lo=Math.min(10000,...pts),hi=Math.max(10000,...pts),range=(hi-lo)||1,pad=14;
 const X=i=>pad+i*(w-2*pad)/Math.max(1,pts.length-1),Y=v=>h-pad-(v-lo)/range*(h-2*pad);
 ctx.strokeStyle='rgba(236,217,143,.5)';ctx.setLineDash([4,4]);
 ctx.beginPath();ctx.moveTo(pad,Y(10000));ctx.lineTo(w-pad,Y(10000));ctx.stroke();ctx.setLineDash([]);
 const up=pts[pts.length-1]>=10000;
 ctx.strokeStyle=up?'#a7f36b':'#ff7a8a';ctx.lineWidth=2;ctx.beginPath();
 pts.forEach((v,i)=>i?ctx.lineTo(X(i),Y(v)):ctx.moveTo(X(i),Y(v)));ctx.stroke();
 ctx.fillStyle=up?'#a7f36b':'#ff7a8a';
 ctx.beginPath();ctx.arc(X(pts.length-1),Y(pts[pts.length-1]),3.5,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#72869c';ctx.font='10px system-ui';
 ctx.fillText('Start $10,000',pad+2,Y(10000)-8);
 ctx.fillText(fmt(pts[pts.length-1]),Math.max(pad,X(pts.length-1)-64),Y(pts[pts.length-1])-10);
}
function renderStats(){
 const stats=computeStats(state.trades,portfolioValue(),10000);
 const signed=n=>(n>=0?'+':'−')+fmt(Math.abs(n)).slice(0);
 const set=(id,text,color)=>{const el=$(id);if(!el)return;el.textContent=text;if(color)el.style.color=color};
 set('statTotalPnl',`${signed(stats.totalPnl)} (${stats.totalPnlPct>=0?'+':''}${stats.totalPnlPct.toFixed(2)}%)`,stats.totalPnl>=0?'#a7f36b':'#ff8995');
 set('statRealized',signed(stats.realizedPnl),stats.realizedPnl>=0?'#a7f36b':'#ff8995');
 set('statWinRate',stats.winRate===null?'—':stats.winRate.toFixed(0)+'%');
 set('statTrades',`${stats.totalTrades} (${stats.closedTrades} closed)`);
 set('statBest',stats.best===null?'—':signed(stats.best),'#a7f36b');
 set('statWorst',stats.worst===null?'—':signed(stats.worst),'#ff8995');
 drawEquity();
}
function executeTrade(side,s,amount,source,leverage){
 const price=state.prices[s];
 if(!price||!Number.isFinite(amount)||amount<=0)return false;
 const lev=Math.min(5,Math.max(1,Math.round(+leverage)||1));
 let pnl=null,notional=amount,margin=amount,posLev=state.leverageBy[s]||lev;
 if(side==='BUY'){
  if(amount>state.cash)return false;
  notional=amount*lev;
  const qty=notional/price,prevQty=state.units[s];
  state.entries[s]=prevQty>0?(state.entries[s]*prevQty+price*qty)/(prevQty+qty):price;
  state.cash-=amount;state.units[s]+=qty;
  state.margins[s]=marginOf(s)+amount;state.leverageBy[s]=lev;
 }else{
  const qty=Math.min(amount/price,state.units[s]);
  if(qty<=0)return false;
  const unitsBefore=state.units[s],fraction=qty/unitsBefore;
  margin=marginOf(s)*fraction;
  notional=qty*price;amount=notional;
  if(state.entries[s]>0)pnl=(price-state.entries[s])*qty;
  if(pnl!==null&&pnl<-margin)pnl=-margin; // paper liquidation cap: never lose more than margin
  state.units[s]-=qty;state.cash+=Math.max(0,margin+(pnl||0));
  state.margins[s]=Math.max(0,marginOf(s)-margin);
  if(state.units[s]<=1e-12){state.units[s]=0;state.entries[s]=0;state.margins[s]=0;state.leverageBy[s]=0}
 }
 state.trades.unshift({id:'t'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),ts:Date.now(),time:new Date().toLocaleString(),s,side,amount,price,pnl,source:source||'manual',note:'',tags:[],leverage:side==='BUY'?lev:posLev,notional:Math.round(notional*100)/100,margin:Math.round(margin*100)/100});
 if(source==='robot')try{playAlertSound(side)}catch(e){}
 state.trades=state.trades.slice(0,100);
 recordEquity(true);
 renderTrades();render();savePortfolio();
 return true;
}
function checkLiquidations(){
 if(!auth.token)return;
 for(const s of SYMBOLS){
  const lev=state.leverageBy[s]||1,price=state.prices[s],entry=state.entries[s];
  if(!(state.units[s]>0)||lev<=1||!(price>0)||!(entry>0))continue;
  const liq=liquidationPrice(entry,lev);
  if(price<=liq){
   if(executeTrade('SELL',s,state.units[s]*price,'robot')){
    robotLogAdd('LIQUIDATED '+s+' x'+lev+' @ '+fmtPrice(price)+' (liquidation '+fmtPrice(liq)+') — PAPER, loss capped at margin');
    savePortfolio();
   }
  }
 }
}
function trade(side){
 if(!syncAuthFromStorage()){alert('Login with email OTP first.');return}
 const s=$('asset').value,amount=+$('amount').value,price=state.prices[s];
 if(!price||!Number.isFinite(amount)||amount<10){alert('Enter at least 10 USDT and wait for live prices.');return}
 if(side==='BUY'&&amount>state.cash){alert('Not enough virtual cash for this margin.');return}
 if(side==='SELL'&&amount/price>state.units[s]){alert('Not enough simulated units to sell this amount.');return}
 const levEl=$('tradeLeverage'),lev=levEl?Math.min(5,Math.max(1,Math.round(+levEl.value)||1)):1;
 executeTrade(side,s,amount,'manual',lev);
}
async function sendTradeAlert(t,reason){
 if(!state.robot.emailAlerts||!auth.token)return;
 try{
  await apiFetch('/alerts/trade',{method:'POST',body:JSON.stringify({
   symbol:t.s,side:t.side,amount:t.amount,price:t.price,pnl:t.pnl,reason:reason||'',balance:portfolioValue()
  })});
  robotLogAdd('Email alert sent for robot '+t.side+' '+t.s);
 }catch(e){
  robotLogAdd('Email alert failed: '+e.message);
 }
 renderRobotLog();
}
function robotLogAdd(text){
 state.robotLog.unshift(Date.now()+'|'+text);
 state.robotLog=state.robotLog.slice(0,50);renderRobotLog();
}
function renderRobotLog(){
 const el=$('robotLog');if(!el)return;
 const rows=sortByTimeDesc(state.robotLog.map(parseRobotLogEntry),x=>x.ts);
 el.innerHTML=rows.length?rows.map(x=>`<li>${x.ts?`<time class="ts" data-ts="${x.ts}" title="${esc(fmtTimestamp(x.ts))}">${esc(relativeTime(x.ts))}</time> · `:''}${esc(x.text)}</li>`).join(''):'<li class="muted">Robot has not acted yet.</li>';
}
function renderRobot(){
 const on=state.robot.on;
 $('robotState').textContent=on?'ROBOT ON · PAPER':'ROBOT OFF';
 $('robotState').className='pill '+(on?'':'neutral');
 const btn=$('robotToggle');
 btn.textContent=on?'■ Stop robot · إيقاف الروبوت':'▶ Start robot · تشغيل الروبوت';
 btn.classList.toggle('running',on);
 $('robotAmount').value=state.robot.amount;$('robotStopLoss').value=state.robot.stopLoss;
 $('robotTakeProfit').value=state.robot.takeProfit;$('robotMaxPositions').value=state.robot.maxPositions;
 $('robotAssets').value=state.robot.assets;
 const alerts=$('robotEmailAlerts');if(alerts)alerts.checked=Boolean(state.robot.emailAlerts);
 const snd=$('robotSoundAlerts');if(snd)snd.checked=Boolean(state.robot.soundAlerts);
 const setIf=(id,v)=>{const el=$(id);if(el&&document.activeElement!==el)el.value=v};
 setIf('robotLeverage',state.robot.leverage||1);setIf('robotCooldown',state.robot.cooldownMin||15);
 setIf('robotSizingMode',state.robot.sizingMode||'fixed');setIf('robotSizePct',state.robot.sizePct||2);
 const dca=$('robotDca');if(dca)dca.checked=Boolean(state.robot.dcaEnabled);
 setIf('robotTrailingPct',state.robot.trailingStopPct||1.5);setIf('robotMaxDrawdown',state.robot.maxDrawdownPct||10);
 setIf('robotDailyLimit',state.robot.dailyTradeLimit||5);setIf('robotMinRR',state.robot.minRiskReward||1.5);
 const tr=$('robotTrailing');if(tr)tr.checked=Boolean(state.robot.trailingStopEnabled);
 const es=$('emergencyStop');if(es)es.textContent=state.robot.emergencyStop?'🟢 Clear emergency stop':'🛑 EMERGENCY STOP';
 renderRobotLog();
}
function readRobotSettings(){
 const clamp=(v,lo,hi,d)=>Number.isFinite(+v)?Math.min(hi,Math.max(lo,+v)):d;
 state.robot.amount=clamp($('robotAmount').value,10,100000,100);
 state.robot.stopLoss=clamp($('robotStopLoss').value,0.1,90,2);
 state.robot.takeProfit=clamp($('robotTakeProfit').value,0.1,500,4);
 state.robot.maxPositions=Math.round(clamp($('robotMaxPositions').value,1,8,2));
 state.robot.assets=['ALL','BOTH',...SYMBOLS].includes($('robotAssets').value)?$('robotAssets').value:'BOTH';
 state.robot.emailAlerts=Boolean($('robotEmailAlerts')&&$('robotEmailAlerts').checked);
 state.robot.soundAlerts=Boolean($('robotSoundAlerts')&&$('robotSoundAlerts').checked);
 if($('robotLeverage'))state.robot.leverage=Math.round(clamp($('robotLeverage').value,1,5,1));
 if($('robotCooldown'))state.robot.cooldownMin=Math.round(clamp($('robotCooldown').value,15,30,15));
 if($('robotSizingMode'))state.robot.sizingMode=$('robotSizingMode').value==='percent'?'percent':'fixed';
 if($('robotSizePct'))state.robot.sizePct=clamp($('robotSizePct').value,0.1,100,2);
 if($('robotDca'))state.robot.dcaEnabled=Boolean($('robotDca').checked);
 if($('robotTrailing'))state.robot.trailingStopEnabled=Boolean($('robotTrailing').checked);
 if($('robotTrailingPct'))state.robot.trailingStopPct=clamp($('robotTrailingPct').value,0.1,50,1.5);
 if($('robotMaxDrawdown'))state.robot.maxDrawdownPct=clamp($('robotMaxDrawdown').value,0.5,90,10);
 if($('robotDailyLimit'))state.robot.dailyTradeLimit=Math.round(clamp($('robotDailyLimit').value,1,100,5));
 if($('robotMinRR'))state.robot.minRiskReward=clamp($('robotMinRR').value,0,10,1.5);
}
function robotSymbols(){
 if(state.robot.assets==='ALL')return SYMBOLS;
 if(state.robot.assets==='BOTH')return['BTCUSDT','ETHUSDT'];
 return[state.robot.assets];
}
function robotTick(){
 if(!auth.token)return;
 try{checkLiquidations()}catch(e){}
 if(!state.robot.on)return;
 const acctValue=portfolioValue();state.peakValue=Math.max(state.peakValue||acctValue,acctValue);
 if(state.robot.emergencyStop){state.robot.on=false;robotLogAdd('ROBOT STOPPED: emergency stop active — PAPER');renderRobot();savePortfolio();return}
 if(state.robot.maxDrawdownPct>0&&drawdownPct(acctValue,state.peakValue)>=state.robot.maxDrawdownPct){
  state.robot.on=false;robotLogAdd('ROBOT AUTO-STOPPED: max drawdown '+drawdownPct(acctValue,state.peakValue).toFixed(2)+'% (limit '+state.robot.maxDrawdownPct+'%) — PAPER');
  $('robotMsg').textContent='Robot auto-stopped: max drawdown protection.';try{playAlertSound('alert')}catch(e){}
  renderRobot();savePortfolio();return;
 }
 if(dailyLossGuardTriggered(state.trades,state.risk,Date.now())){
  state.robot.on=false;
  robotLogAdd('ROBOT AUTO-STOPPED: max daily loss reached (today P/L '+fmt(dailyPnl(state.trades,Date.now()))+', limit '+fmt(state.risk.maxDailyLoss)+') — PAPER');
  $('robotMsg').textContent='Robot auto-stopped: max daily loss guard triggered.';
  try{playAlertSound('alert')}catch(e){}
  renderRobot();savePortfolio();return;
 }
 for(const s of robotSymbols()){
  const now=Date.now();
  if(cooldownRemaining(state.lastRobotAt[s]||0,state.robot.cooldownMin||15,now)>0)continue; // V67 cooldown 15-30 min per asset
  const signal=signalForCandles(state.candlesBy[s]||[]);
  if(state.units[s]>0)state.trailingPeaks[s]=Math.max(state.trailingPeaks[s]||0,state.prices[s]||0);else state.trailingPeaks[s]=0;
  const regime=marketRegime(state.ohlcBy[s]||[]);
  const gate=riskGateReason({settings:state.robot,trades:state.trades,currentValue:acctValue,peakValue:state.peakValue,regime,now});
  const candleT=(state.ohlcBy[s]||[]).slice(-1)[0]?.t||0;
  const sigKey=s+'|'+signal+'|'+candleT;
  const settings={...state.robot,amount:positionAmount(state.robot,acctValue)};
  const d=robotDecision({signal,price:state.prices[s],entry:state.entries[s],units:state.units[s],cash:state.cash,settings,openPositions:Object.values(state.units).filter(x=>x>0).length,confirmation:entryConfirmation(state.candlesBy[s]||[]),peakPrice:state.trailingPeaks[s],riskGate:state.units[s]>0?'':gate,duplicate:state.units[s]===0&&state.lastSignalKeys[s]===sigKey});
  if(d.action==='BUY')state.lastSignalKeys[s]=sigKey;
  if(d.action==='HOLD')continue;
  if(executeTrade(d.action,s,d.amount,'robot',state.robot.leverage||1)){
   state.lastRobotAt[s]=now;
   robotLogAdd(`ROBOT ${d.action} ${s} margin ${fmt(d.amount)} x${state.robot.leverage||1} @ ${fmtPrice(state.prices[s])} (${d.reason}, signal ${signal}) — PAPER`);
   savePortfolio();
   sendTradeAlert(state.trades[0],d.reason);
  }
 }
 renderRobot();
}

// ---- V31 live data engine: Binance WebSocket + REST fallback ----
let liveWs=null,liveAttempt=0,liveReconnectTimer=null,liveFallbackTimer=null,liveIntentionalClose=false;
let liveRenderAt=0,liveChartAt=0,liveRobotAt=0,liveAlertAt=0,liveFeedAt=0,liveDepthAt=0;
function setWsStatus(status,text){
 state.wsStatus=status;
 const pill=$('wsStatus'),dot=$('liveDot');
 if(pill){pill.textContent=text;pill.className='wspill '+status}
 if(dot)dot.className='live-dot '+(status==='live'?'':status);
 const conn=$('connection');
 if(conn&&status==='live')conn.textContent='Live WebSocket connected';
 if(conn&&status==='offline')conn.textContent='REST polling fallback';
}
function flashPrice(el,dir){
 if(!el||dir==='flat')return;
 el.classList.remove('price-up','price-down');
 void el.offsetWidth;
 el.classList.add(dir==='up'?'price-up':'price-down');
 setTimeout(()=>el.classList.remove('price-up','price-down'),650);
}
function applyLivePrice(symbol,price,changePct){
 const prev=state.prices[symbol];
 state.prices[symbol]=price;
 if(Number.isFinite(changePct))state.changes[symbol]=changePct;
 const dir=priceDirection(prev,price);
 const now=Date.now();
 if(now-liveRenderAt>=200){
  liveRenderAt=now;
  for(const [s,id] of [['BTCUSDT','btcPrice'],['ETHUSDT','ethPrice']]){
   const el=$(id);if(el){el.textContent=fmtPrice(state.prices[s]);if(s===symbol)flashPrice(el,dir)}
  }
  const row=document.querySelector('.watchrow[data-symbol="'+symbol+'"] .liveprice');
  if(row){row.textContent=fmtPrice(price);flashPrice(row,dir)}
  const ch=document.querySelector('.watchrow[data-symbol="'+symbol+'"] .watchprice small');
  if(ch&&Number.isFinite(changePct)){ch.textContent=(changePct>=0?'+':'')+changePct.toFixed(2)+'%';ch.style.color=changePct>=0?'#a7f36b':'#ff8995'}
  const pf=$('portfolio');if(pf)pf.textContent=fmt(portfolioValue());
  const tb=$('topBalance');if(tb)tb.textContent=fmt(portfolioValue());
  $('lastUpdated').textContent='Live '+new Date().toLocaleTimeString();
 }
 if(now-liveAlertAt>=1000){liveAlertAt=now;try{checkPriceAlerts()}catch(e){}}
 if(now-liveRobotAt>=5000){liveRobotAt=now;try{robotTick()}catch(e){}}
}
function renderLiveTrades(){
 const el=$('liveTradeList');if(!el)return;
 const coin=coinOf(state.selected);
 const label=$('liveTradeSymbol');if(label)label.textContent=coin.short+' / USDT · LIVE';
 el.innerHTML=state.liveTrades.length?sortByTimeDesc(state.liveTrades,t=>t.time).map(t=>
  `<li class="livetrade ${t.side.toLowerCase()}"><b>${fmtPrice(t.price)}</b><span>${Number(t.qty).toLocaleString('en-US',{maximumFractionDigits:6})}</span><small>${new Date(t.time).toLocaleTimeString()}</small><em>${t.side}</em></li>`).join('')
  :'<li class="muted">Waiting for live trades…</li>';
}
function renderDepth(){
 const bidsEl=$('depthBids'),asksEl=$('depthAsks');if(!bidsEl||!asksEl)return;
 const row=(r,side)=>`<div class="depthrow ${side}"><span class="depthbar" style="width:${r.pct}%"></span><b>${fmtPrice(r.price)}</b><span>${Number(r.qty).toLocaleString('en-US',{maximumFractionDigits:6})}</span></div>`;
 bidsEl.innerHTML=state.depth.bids.length?state.depth.bids.map(r=>row(r,'bid')).join(''):'<p class="muted">Loading bids…</p>';
 asksEl.innerHTML=state.depth.asks.length?state.depth.asks.map(r=>row(r,'ask')).join(''):'<p class="muted">Loading asks…</p>';
 const sp=$('depthSpread');
 if(sp)sp.textContent=state.depth.spread===null||state.depth.spread===undefined?'Spread —':'Spread '+fmtPrice(state.depth.spread);
}
async function seedLivePanels(){
 const symbol=state.selected;
 try{
  const [depthRes,tradesRes]=await Promise.all([
   fetch(`https://api.binance.com/api/v3/depth?symbol=${symbol}&limit=20`),
   fetch(`https://api.binance.com/api/v3/aggTrades?symbol=${symbol}&limit=20`)
  ]);
  if(symbol!==state.selected)return;
  if(depthRes.ok){const d=parseDepth(await depthRes.json(),10);if(d){state.depth=d;renderDepth()}}
  if(tradesRes.ok){
   const rows=await tradesRes.json();
   if(Array.isArray(rows)&&symbol===state.selected){
    state.liveTrades=rows.map(r=>parseAggTrade({s:symbol,p:r.p,q:r.q,T:r.T,m:r.m})).filter(Boolean).reverse().slice(0,20);
    renderLiveTrades();
   }
  }
 }catch(e){}
}
function handleLiveMessage(raw){
 let msg;try{msg=JSON.parse(raw)}catch(e){return}
 const stream=msg.stream||'',data=msg.data||msg;
 if(stream.includes('@miniTicker')||data.e==='24hrMiniTicker'){
  const t=parseMiniTicker(msg);if(t)applyLivePrice(t.symbol,t.price,t.changePct);
 }else if(stream.includes('@kline_')||data.e==='kline'){
  const k=parseKline(msg);
  if(k&&k.symbol===state.selected&&k.interval===state.timeframe){
   state.ohlcBy[k.symbol]=mergeKline(state.ohlcBy[k.symbol]||[],k,100);
   state.candlesBy[k.symbol]=state.ohlcBy[k.symbol].map(x=>x.c);
   state.candles=state.candlesBy[k.symbol];
   applyLivePrice(k.symbol,k.c,state.changes[k.symbol]);
   const now=Date.now();
   if(now-liveChartAt>=500){liveChartAt=now;drawChart();try{renderAiAnalysis()}catch(e){}}
  }
 }else if(stream.includes('@aggTrade')||data.e==='aggTrade'){
  const t=parseAggTrade(msg);
  if(t&&t.symbol===state.selected){
   try{const w=whaleTradeAlert(t,state.liveTrades,state.lab);if(w.isWhale){state.whaleAlerts.unshift({...t,notional:w.notional,ratio:w.ratio,reason:w.reason});state.whaleAlerts=state.whaleAlerts.slice(0,30);try{playAlertSound('alert')}catch(e){}try{renderWhaleAlerts()}catch(e){}}}catch(e){}
   state.liveTrades.unshift(t);state.liveTrades=state.liveTrades.slice(0,20);
   applyLivePrice(t.symbol,t.price,state.changes[t.symbol]);
   const now=Date.now();
   if(now-liveFeedAt>=250){liveFeedAt=now;renderLiveTrades()}
  }
 }else if(stream.includes('@depth')){
  const d=parseDepth(msg,10);
  if(d){
   state.depth=d;
   const now=Date.now();
   if(now-liveDepthAt>=500){liveDepthAt=now;renderDepth()}
  }
 }
}
async function pollPricesRest(){
 try{
  const url='https://api.binance.com/api/v3/ticker/24hr?symbols='+encodeURIComponent(JSON.stringify(SYMBOLS));
  const r=await fetch(url);if(!r.ok)return;
  for(const d of await r.json())applyLivePrice(d.symbol,+d.lastPrice,+d.priceChangePercent);
  seedLivePanels();
 }catch(e){}
}
function startRestFallback(){
 if(liveFallbackTimer)return;
 pollPricesRest();
 liveFallbackTimer=setInterval(pollPricesRest,5000);
}
function stopRestFallback(){
 if(liveFallbackTimer){clearInterval(liveFallbackTimer);liveFallbackTimer=null}
}
function connectLive(){
 if(!('WebSocket' in window)){setWsStatus('offline','WS unsupported · REST');startRestFallback();return}
 liveIntentionalClose=false;
 setWsStatus(liveAttempt?'reconnecting':'connecting',liveAttempt?'WS reconnecting…':'WS connecting…');
 let ws;
 try{ws=new WebSocket(liveStreamUrl(SYMBOLS,state.selected,state.timeframe))}
 catch(e){scheduleLiveReconnect();return}
 liveWs=ws;
 ws.onopen=()=>{
  if(ws!==liveWs)return;
  liveAttempt=0;stopRestFallback();
  setWsStatus('live','⚡ WS LIVE');
  seedLivePanels();
 };
 ws.onmessage=ev=>{if(ws===liveWs)handleLiveMessage(ev.data)};
 ws.onerror=()=>{try{ws.close()}catch(e){}};
 ws.onclose=()=>{
  if(ws!==liveWs||liveIntentionalClose)return;
  scheduleLiveReconnect();
 };
}
function scheduleLiveReconnect(){
 setWsStatus('offline','WS offline · REST fallback');
 startRestFallback();
 if(liveReconnectTimer)return;
 const delay=backoffDelay(liveAttempt,Math.random());
 liveAttempt=Math.min(liveAttempt+1,6);
 liveReconnectTimer=setTimeout(()=>{liveReconnectTimer=null;connectLive()},delay);
}
function restartLiveStreams(){
 state.liveTrades=[];state.depth={bids:[],asks:[]};
 renderLiveTrades();renderDepth();seedLivePanels();
 if(liveReconnectTimer){clearTimeout(liveReconnectTimer);liveReconnectTimer=null}
 liveAttempt=0;
 if(liveWs&&(liveWs.readyState===0||liveWs.readyState===1)){
  liveIntentionalClose=true;
  const old=liveWs;liveWs=null;
  try{old.close()}catch(e){}
 }
 connectLive();
}
window.addEventListener('online',()=>{if(state.wsStatus!=='live')connectLive()});
window.addEventListener('beforeunload',()=>{liveIntentionalClose=true;try{if(liveWs)liveWs.close()}catch(e){}});
$('buy').onclick=()=>trade('BUY');$('sell').onclick=()=>trade('SELL');$('refresh').onclick=load;
$('asset').addEventListener('change',e=>selectAsset(e.target.value));
document.querySelectorAll('.tfbtn').forEach(b=>b.onclick=()=>{state.timeframe=b.dataset.tf;load();try{restartLiveStreams()}catch(e){}});
window.addEventListener('resize',()=>{drawChart();drawEquity();try{drawAllocation()}catch(e){}});
load();connectLive();setInterval(load,30000);

// ---- Email OTP login + persistent session, profile & portfolio ----
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function authMsg(t){$('authMsg').textContent=t}
function dashMsg(t){const el=$('dashMsg');if(el)el.textContent=t}
function cacheKey(kind){return `quant_${kind}_${auth.email}`}
function portfolioPayload(){
 return{cash:state.cash,positions:state.units,entries:state.entries,margins:state.margins,leverageBy:state.leverageBy,trades:state.trades,equity:state.equity,robot:state.robot,robotLog:state.robotLog,priceAlerts:state.priceAlerts,risk:state.risk,peakValue:state.peakValue,trailingPeaks:state.trailingPeaks,lab:state.lab,qex:state.qex,nfts:state.nfts};
}
function cacheLocal(){
 if(!auth.email)return;
 try{
  localStorage.setItem(cacheKey('profile'),JSON.stringify(profile));
  localStorage.setItem(cacheKey('portfolio'),JSON.stringify(portfolioPayload()));
 }catch(e){}
}
function loadLocalCache(){
 if(!auth.email)return;
 try{
  const p=JSON.parse(localStorage.getItem(cacheKey('profile'))||'null');
  if(p)profile={username:p.username||'',name:p.name||'',phone:p.phone||'',country:p.country||'',avatar:p.avatar||'',leaderboardOptIn:p.leaderboardOptIn===true,copyTarget:p.copyTarget||'',copyEnabled:p.copyEnabled===true};
  const pf=JSON.parse(localStorage.getItem(cacheKey('portfolio'))||'null');
  if(pf)applyPortfolio(pf);
 }catch(e){}
}
function applyPortfolio(pf){
 if(!pf||typeof pf!=='object')return;
 if(Number.isFinite(+pf.cash))state.cash=+pf.cash;
 if(pf.positions)for(const sym of SYMBOLS)if(Number.isFinite(+pf.positions[sym]))state.units[sym]=+pf.positions[sym];
 if(pf.entries)for(const sym of SYMBOLS)if(Number.isFinite(+pf.entries[sym]))state.entries[sym]=+pf.entries[sym];
 if(pf.margins)for(const sym of SYMBOLS)if(Number.isFinite(+pf.margins[sym]))state.margins[sym]=+pf.margins[sym];
 if(pf.leverageBy)for(const sym of SYMBOLS)if(Number.isFinite(+pf.leverageBy[sym]))state.leverageBy[sym]=Math.min(5,Math.max(0,Math.round(+pf.leverageBy[sym])));
 for(const sym of SYMBOLS)if(state.units[sym]>0&&!(state.margins[sym]>0))state.margins[sym]=(state.entries[sym]||0)*state.units[sym]; // legacy unleveraged
 if(Array.isArray(pf.trades))state.trades=pf.trades.slice(0,100);
 if(Array.isArray(pf.equity))state.equity=pf.equity.filter(p=>p&&Number.isFinite(+p.v)).slice(-200);
 if(pf.robot&&typeof pf.robot==='object')state.robot={...state.robot,...pf.robot};
 if(Array.isArray(pf.robotLog))state.robotLog=pf.robotLog.slice(0,50);
 if(Array.isArray(pf.priceAlerts))state.priceAlerts=pf.priceAlerts.slice(0,20);
 if(pf.risk&&typeof pf.risk==='object')state.risk={...state.risk,...pf.risk};
 if(Number.isFinite(+pf.peakValue))state.peakValue=+pf.peakValue;
 if(pf.trailingPeaks)for(const sym of SYMBOLS)if(Number.isFinite(+pf.trailingPeaks[sym]))state.trailingPeaks[sym]=+pf.trailingPeaks[sym];
 if(pf.lab&&typeof pf.lab==='object')state.lab={...state.lab,...pf.lab};
 if(pf.qex&&typeof pf.qex==='object')state.qex={points:+pf.qex.points||0,lifetimeEarned:+pf.qex.lifetimeEarned||0,lifetimeSpent:+pf.qex.lifetimeSpent||0,awardedIds:Array.isArray(pf.qex.awardedIds)?pf.qex.awardedIds.slice(0,200):[]};
 if(pf.nfts&&typeof pf.nfts==='object')state.nfts={ownedIds:Array.isArray(pf.nfts.ownedIds)?[...new Set(pf.nfts.ownedIds.map(Number).filter(id=>id>=1&&id<=777))]:[],mintedAt:(pf.nfts.mintedAt&&typeof pf.nfts.mintedAt==='object')?pf.nfts.mintedAt:{}};
 if(pf.v67&&typeof pf.v67==='object'){const v=pf.v67;state.v67={strategies:Array.isArray(v.strategies)?v.strategies.slice(0,20):[],following:Array.isArray(v.following)?v.following.slice(0,50):[],achievements:(v.achievements&&typeof v.achievements==='object')?v.achievements:{},drawings:Array.isArray(v.drawings)?v.drawings.slice(0,100):[],activePaperAccount:typeof v.activePaperAccount==='string'?v.activePaperAccount:'main',paperAccounts:(Array.isArray(v.paperAccounts)&&v.paperAccounts.length)?v.paperAccounts.slice(0,6):[{id:'main',name:'Main',snapshot:null}]};if(!state.v67.paperAccounts.some(a=>a.id===state.v67.activePaperAccount))state.v67.activePaperAccount=state.v67.paperAccounts[0].id}
 try{renderAlerts()}catch(e){}
 renderTrades();try{renderV67()}catch(e){}try{renderRobot()}catch(e){}try{renderStats()}catch(e){}try{renderRisk()}catch(e){}try{renderAllocation()}catch(e){}try{renderLab()}catch(e){}try{renderQex()}catch(e){}try{renderNfts()}catch(e){}
}
function applyProfile(p){
 if(!p)return;
 profile={username:p.username||'',name:p.name||'',phone:p.phone||'',country:p.country||'',avatar:p.avatar||'',leaderboardOptIn:p.leaderboardOptIn===true,copyTarget:p.copyTarget||'',copyEnabled:p.copyEnabled===true};
 $('profileUsername').value=profile.username;$('profileName').value=profile.name;$('profilePhone').value=profile.phone;$('profileCountry').value=profile.country;const lb=$('leaderboardOptIn');if(lb)lb.checked=Boolean(profile.leaderboardOptIn);
 renderAccount();try{renderCopyOptions()}catch(e){}
}
function renderTrades(){
 try{renderJournal()}catch(e){}
 $('trades').innerHTML=state.trades.length
  ?sortByTimeDesc(state.trades,tradeTs).slice(0,12).map(t=>`<tr><td><time class="ts" data-ts="${tradeTs(t)||''}" title="${esc(fmtTimestamp(tradeTs(t))||t.time||'')}">${esc(relativeTime(tradeTs(t))||t.time||'')}</time></td><td>${esc(t.s)}</td><td>${esc(t.side)}${t.source==='robot'?' 🤖':''}</td><td>${fmt(t.amount)}</td><td>${fmtPrice(t.price)}</td><td>${t.pnl===null||t.pnl===undefined?'—':(t.pnl>=0?'+':'−')+fmt(Math.abs(t.pnl))}</td></tr>`).join('')
  :'<tr><td colspan="6" class="empty">No simulated trades yet.</td></tr>';
}
function renderDashboard(){
 const loggedIn=Boolean(auth.token&&auth.email);
 $('dashboardPanel').hidden=!loggedIn;
 if(!loggedIn)return;
 $('dashUsername').textContent=profile.username?'@'+profile.username:'Set your username below';
 $('dashEmail').textContent=auth.email;
 $('dashName').textContent=profile.name||'Add your personal info below';
 $('dashBalance').textContent=fmt(portfolioValue());
 $('dashCash').textContent=fmt(state.cash);
 const held=Object.entries(state.units).filter(([,v])=>v>0);
 $('dashPositions').textContent=held.length;
 $('dashHoldings').textContent=held.length?held.map(([s,v])=>`${coinOf(s).short}: ${v.toFixed(6)}`).join(' · '):'No holdings yet';
 $('dashTrades').textContent=state.trades.length;
}

// ---- Header account (top-left), hamburger services menu (top-right), avatar ----
function avatarInitial(){
 const src=profile.username||profile.name||auth.email||'?';
 return src.replace(/^@/,'').charAt(0).toUpperCase()||'?';
}
function setAvatar(imgId,fallbackId){
 const img=$(imgId),fb=$(fallbackId);if(!img||!fb)return;
 if(profile.avatar){img.src=profile.avatar;img.hidden=false;fb.hidden=true}
 else{img.removeAttribute('src');img.hidden=true;fb.hidden=false;fb.textContent=avatarInitial()}
}
function renderAccount(){
 const loggedIn=Boolean(auth.token&&auth.email);
 $('topAccountName').textContent=loggedIn?(profile.username?'@'+profile.username:(profile.name||auth.email)):'Login';
 $('topAccountSub').textContent=loggedIn?auth.email:'Email OTP';
 $('accountBtn').title=loggedIn?'My dashboard / profile':'Login with email OTP';
 setAvatar('topAvatar','topAvatarFallback');
 setAvatar('dashAvatar','dashAvatarFallback');
 const rm=$('removeAvatar');if(rm)rm.hidden=!profile.avatar;
}
function openMenu(open){
 const sb=$('sidebar');if(sb)sb.classList.toggle('open',open);
 $('menuBtn').setAttribute('aria-expanded',String(open));
 $('menuOverlay').hidden=!open;
 document.body.style.overflow=open?'hidden':'';
}
function scrollToId(id){
 const el=$(id);if(!el)return;
 const view=el.closest('.viewpanel');
 if(view)activateView(view.dataset.view);
 setTimeout(()=>el.scrollIntoView({behavior:'smooth',block:'start'}),60);
}
$('menuBtn').onclick=()=>openMenu(!$('sidebar').classList.contains('open'));
$('menuOverlay').onclick=()=>openMenu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')openMenu(false)});
$('accountBtn').onclick=()=>{
 if(auth.token&&auth.email)activateView('dashboard',{scroll:true});
 else{activateView('settings',{scroll:true});setTimeout(()=>$('authEmail').focus(),350)}
};
// Profile picture: resize/compress client-side to a small square JPEG data URL.
async function fileToAvatarDataUrl(file){
 const url=URL.createObjectURL(file);
 try{
  const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url});
  for(const [size,quality] of [[256,.82],[256,.65],[192,.65],[160,.6],[128,.55]]){
   const c=document.createElement('canvas');c.width=size;c.height=size;
   const ctx=c.getContext('2d');
   const side=Math.min(img.naturalWidth,img.naturalHeight);
   const sx=(img.naturalWidth-side)/2,sy=(img.naturalHeight-side)/2;
   ctx.drawImage(img,sx,sy,side,side,0,0,size,size);
   const data=c.toDataURL('image/jpeg',quality);
   if(data.length<=135000)return data;
  }
  throw Error('Image is too large even after resizing. Try a smaller photo.');
 }finally{URL.revokeObjectURL(url)}
}
$('profileAvatar').addEventListener('change',async ev=>{
 const file=ev.target.files&&ev.target.files[0];
 ev.target.value='';
 if(!file)return;
 if(!auth.token){dashMsg('Login first, then add your profile picture.');return}
 if(!file.type.startsWith('image/')){dashMsg('Choose an image file.');return}
 if(file.size>12*1024*1024){dashMsg('Image too large (max 12 MB).');return}
 dashMsg('Resizing and saving your picture…');
 try{
  profile.avatar=await fileToAvatarDataUrl(file);
  renderAccount();cacheLocal();
  await saveProfile();
  dashMsg('Profile picture saved to your account.');
 }catch(e){dashMsg(e.message||'Could not use that image.')}
});
$('removeAvatar').onclick=async()=>{
 profile.avatar='';renderAccount();cacheLocal();
 await saveProfile();dashMsg('Profile picture removed.');
};

function renderAuth(){
 const loggedIn=Boolean(auth.token&&auth.email);
 $('loginForm').hidden=loggedIn;$('loggedInBox').hidden=!loggedIn;
 $('loggedInUsername').textContent=profile.username?'@'+profile.username:'';$('loggedInEmail').textContent=auth.email;
 $('authState').textContent=loggedIn?'LOGGED IN':'LOGGED OUT';
 $('buy').disabled=!loggedIn;$('sell').disabled=!loggedIn;
 $('buy').title=loggedIn?'':'Login with email OTP first';$('sell').title=loggedIn?'':'Login with email OTP first';
 if(loggedIn)for(const id of ['robotMsg','engineMsg','riskMsg','alertMsg','copyMsg','journalMsg']){const el=$(id);if(el&&/^Login with email OTP first/.test(el.textContent))el.textContent=''}
 renderDashboard();renderAccount();
}
async function apiFetch(path,opts={}){
 const r=await fetch(AUTH_API_BASE+path,{...opts,headers:{'Content-Type':'application/json',...(auth.token?{Authorization:'Bearer '+auth.token}:{}),...(opts.headers||{})}});
 const data=await r.json().catch(()=>({}));
 if(!r.ok){const e=Error(data.error||'Request failed. Is the auth worker deployed?');e.status=r.status;throw e}
 return data;
}
const authPost=(path,body)=>apiFetch(path,{method:'POST',body:JSON.stringify(body)});
async function savePortfolio(){
 cacheLocal();renderDashboard();
 if(!auth.token)return;
 try{await apiFetch('/portfolio',{method:'PUT',body:JSON.stringify(portfolioPayload())});$('dashState').textContent='SAVED';dashMsg('Balance and trades saved to your account.')}
 catch(e){$('dashState').textContent='LOCAL ONLY';dashMsg('Saved on this device; server save failed: '+e.message)}
}
async function saveProfile(){
 cacheLocal();renderDashboard();
 if(!auth.token)return;
 try{const d=await apiFetch('/profile',{method:'PUT',body:JSON.stringify(profile)});applyProfile(d.profile);cacheLocal();$('dashState').textContent='SAVED';dashMsg('Personal info saved.')}
 catch(e){$('dashState').textContent='NOT SAVED';dashMsg(e.message)}
}
function clearSession(msg){
 auth.token='';auth.email='';profile={username:'',name:'',phone:'',country:'',avatar:'',leaderboardOptIn:false,copyTarget:'',copyEnabled:false};
 localStorage.removeItem('quant_token');localStorage.removeItem('quant_email');
 state.cash=10000;state.units=zeroMap();state.entries=zeroMap();state.trades=[];state.equity=[];
 state.robot={on:false,amount:100,stopLoss:2,takeProfit:4,maxPositions:1,assets:'BOTH',emailAlerts:false,soundAlerts:false,leverage:1,cooldownMin:15,sizingMode:'fixed',sizePct:2,dcaEnabled:false,requireConfirmation:true,trailingStopEnabled:false,trailingStopPct:1.5,maxDrawdownPct:10,dailyTradeLimit:5,minRiskReward:1.5,emergencyStop:false};state.peakValue=10000;state.trailingPeaks=zeroMap();state.lastSignalKeys={};
 state.risk={riskPct:1,stopDistancePct:2,maxDailyLoss:200,maxDailyLossEnabled:true};state.mtf={};
 state.robotLog=[];state.priceAlerts=[];state.lab={whaleThresholdUsd:50000,whaleMultiplier:8,ensembleWeights:null,ensembleSamples:0,ensembleTrainedAt:0};state.whaleAlerts=[];state.optimizerBest=null;state.qex={points:0,lifetimeEarned:0,lifetimeSpent:0,awardedIds:[]};state.nfts={ownedIds:[],mintedAt:{}};try{renderRobot()}catch(e){}try{renderAlerts()}catch(e){}try{renderQex()}catch(e){}try{renderNfts()}catch(e){}
 applyProfile(profile);renderTrades();renderAuth();try{render()}catch(e){}
 if(msg)authMsg(msg);
}
// Restore session on refresh: show cached account instantly, then verify with backend.
async function restoreSession(){
 if(!auth.token||!auth.email){renderAuth();return}
 loadLocalCache();applyProfile(profile);renderAuth();renderTrades();
 authMsg('Welcome back, '+auth.email);
 try{
  const me=await apiFetch('/auth/me');
  auth.email=me.email;localStorage.setItem('quant_email',auth.email);
  applyProfile(me.profile);applyPortfolio(me.portfolio);cacheLocal();
  renderAuth();try{render()}catch(e){}
  dashMsg('Account restored. Balance, trades and personal info loaded.');
 }catch(e){
  if(e.status===401)clearSession('Session expired. Login again with email OTP.');
  else dashMsg('Showing saved account info from this device (server unreachable).');
 }
}
$('requestOtp').onclick=async()=>{
 const email=$('authEmail').value.trim();
 if(!email){authMsg('Enter your email first.');return}
 $('requestOtp').disabled=true;authMsg('Sending code…');
 try{
  await authPost('/auth/request-otp',{email});
  $('codeLabel').hidden=false;$('verifyOtp').hidden=false;$('authCode').focus();
  authMsg('Code sent. Check your email (valid 10 minutes).');
 }catch(e){authMsg(e.message)}finally{$('requestOtp').disabled=false}
};
$('verifyOtp').onclick=async()=>{
 const email=$('authEmail').value.trim(),code=$('authCode').value.trim();
 if(!/^\d{6}$/.test(code)){authMsg('Enter the 6-digit code from your email.');return}
 $('verifyOtp').disabled=true;authMsg('Verifying…');
 try{
  const data=await authPost('/auth/verify-otp',{email,code});
  auth.token=data.token;auth.email=data.email;
  localStorage.setItem('quant_token',auth.token);localStorage.setItem('quant_email',auth.email);
  authMsg('Logged in. Paper trading is unlocked.');
  loadLocalCache();renderAuth();
  await restoreSession();
 }catch(e){authMsg(e.message)}finally{$('verifyOtp').disabled=false}
};
$('logout').onclick=()=>{
 $('codeLabel').hidden=true;$('verifyOtp').hidden=true;$('authCode').value='';
 clearSession('Logged out. Your saved balance and info stay on your account.');
};
$('profileForm').onsubmit=async(ev)=>{
 ev.preventDefault();
 profile={...profile,username:$('profileUsername').value.trim(),name:$('profileName').value.trim(),phone:$('profilePhone').value.trim(),country:$('profileCountry').value.trim(),leaderboardOptIn:Boolean($('leaderboardOptIn')&&$('leaderboardOptIn').checked)};
 if(profile.username&&!/^[A-Za-z0-9_]{3,20}$/.test(profile.username)){dashMsg('Username must be 3-20 characters: letters, numbers or underscore.');return}
 $('saveProfile').disabled=true;dashMsg('Saving…');
 try{await saveProfile()}finally{$('saveProfile').disabled=false}
};
$('robotForm').onsubmit=async(ev)=>{
 ev.preventDefault();readRobotSettings();renderRobot();
 if(!syncAuthFromStorage()){$('robotMsg').textContent='Login with email OTP first — settings shown here only.';return}
 $('robotMsg').textContent='Saving robot settings…';await savePortfolio();
 $('robotMsg').textContent='Robot settings saved to your account.';
};
$('robotToggle').onclick=async()=>{
 if(!syncAuthFromStorage()){alert('Login with email OTP first.');activateView('settings',{scroll:true});return}
 readRobotSettings();
 if(state.robot.emergencyStop&&!state.robot.on){$('robotMsg').textContent='Emergency stop is active — clear it first.';return}
 state.robot.on=!state.robot.on;
 robotLogAdd(state.robot.on?'Robot STARTED (paper mode)':'Robot STOPPED');
 renderRobot();await savePortfolio();
 $('robotMsg').textContent=state.robot.on?'Robot is ON — paper trades only, checking signals on each refresh.':'Robot is OFF.';
 if(state.robot.on)robotTick();
};

// ---- V28: backtesting, price alerts, leaderboard, theme, language ----
function drawLineChart(canvasId,pts,baseline){
 const c=$(canvasId);if(!c||!pts.length)return;
 const ctx=c.getContext('2d'),w=c.clientWidth||600,h=140,dpr=devicePixelRatio||1;
 c.width=w*dpr;c.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 const lo=Math.min(baseline,...pts),hi=Math.max(baseline,...pts),range=(hi-lo)||1,pad=14;
 const X=i=>pad+i*(w-2*pad)/Math.max(1,pts.length-1),Y=v=>h-pad-(v-lo)/range*(h-2*pad);
 ctx.strokeStyle='rgba(236,217,143,.5)';ctx.setLineDash([4,4]);
 ctx.beginPath();ctx.moveTo(pad,Y(baseline));ctx.lineTo(w-pad,Y(baseline));ctx.stroke();ctx.setLineDash([]);
 const up=pts[pts.length-1]>=baseline;
 ctx.strokeStyle=up?'#a7f36b':'#ff7a8a';ctx.lineWidth=2;ctx.beginPath();
 pts.forEach((v,i)=>i?ctx.lineTo(X(i),Y(v)):ctx.moveTo(X(i),Y(v)));ctx.stroke();
 ctx.fillStyle='#72869c';ctx.font='10px system-ui';
 ctx.fillText(fmt(pts[pts.length-1]),Math.max(pad,X(pts.length-1)-70),Y(pts[pts.length-1])-10);
}
$('backtestForm').onsubmit=async ev=>{
 ev.preventDefault();readRobotSettings();
 const symbol=$('btSymbol').value,tf=$('btTimeframe').value;
 $('runBacktest').disabled=true;$('btMsg').textContent='Fetching 500 '+tf+' candles for '+symbol+'…';
 try{
  const r=await fetch(`https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${tf}&limit=500`);
  if(!r.ok)throw Error('Market API unavailable');
  const klines=await r.json();
  const closes=klines.map(x=>+x[4]);
  const candleTimes=klines.map(x=>+x[0]);
  const signed=n=>(n>=0?'+':'−')+fmt(Math.abs(n));
  const feePct=+$('btFee')?.value||0,slipPct=+$('btSlippage')?.value||0;
  const res=runBacktest(closes,state.robot,10000,{feePct,slippagePct:slipPct,cooldownBars:1});
  const legacy=runBacktest(closes,state.robot,10000,{legacy:true});
  const cmp=$('btCompare');if(cmp){const row=(n,r)=>`<tr><td>${n}</td><td>${signed(r.totalPnl)}</td><td>${r.winRate===null?'—':r.winRate.toFixed(0)+'%'}</td><td>${r.profitFactor===null?'—':r.profitFactor===Infinity?'∞':r.profitFactor.toFixed(2)}</td><td>${r.maxDrawdownPct.toFixed(2)}%</td><td>${r.expectancy===null?'—':signed(r.expectancy)}</td><td>${r.sharpe===null?'—':r.sharpe.toFixed(2)}</td><td>${r.closedTrades}</td></tr>`;
   cmp.innerHTML='<table class="scannertable"><thead><tr><th>Strategy</th><th>P/L</th><th>Win%</th><th>Profit factor</th><th>Max DD</th><th>Expectancy</th><th>Sharpe</th><th>Closed</th></tr></thead><tbody>'+row('V33 legacy (no fees/confirmation)',legacy)+row('Current V67 (fees '+feePct+'%, slippage '+slipPct+'%, confirmation)',res)+'</tbody></table><p class="muted">Fees paid current: '+fmt(res.feesPaid)+' · No look-ahead: each signal uses candles up to that bar only. Past backtest ≠ future profit.</p>';}
  $('btTrades').textContent=res.totalTrades+' ('+res.closedTrades+' closed)';
  $('btWinRate').textContent=res.winRate===null?'—':res.winRate.toFixed(0)+'%';
  $('btPnl').textContent=signed(res.totalPnl)+' ('+(res.totalPnlPct>=0?'+':'')+res.totalPnlPct.toFixed(2)+'%)';
  $('btPnl').style.color=res.totalPnl>=0?'#a7f36b':'#ff8995';
  $('btFinal').textContent=fmt(res.finalValue);
  drawLineChart('btChart',res.equity.length?res.equity:[10000,res.finalValue],10000);
  $('btTradesList').innerHTML=res.trades.length
   ?res.trades.slice(-12).reverse().map(t=>`<li>${candleTimes[t.index]?`<time class="ts" title="${esc(fmtTimestamp(candleTimes[t.index]))}">${esc(fmtTimestamp(candleTimes[t.index]))}</time> · `:''}#${t.index} ${t.side} ${symbol} ${fmt(t.amount)} @ ${fmtPrice(t.price)} (${esc(t.reason)})${t.pnl===null?'':' · P/L '+signed(t.pnl)}</li>`).join('')
   :'<li class="muted">Strategy made no trades on these 500 candles. Try another coin/timeframe or robot settings.</li>';
  $('btMsg').textContent='Backtest done: '+closes.length+' candles, robot settings amount '+fmt(state.robot.amount)+', SL '+state.robot.stopLoss+'%, TP '+state.robot.takeProfit+'%. Live paper portfolio untouched.';
 }catch(e){$('btMsg').textContent='Backtest failed: '+e.message}
 finally{$('runBacktest').disabled=false}
};
function renderAlerts(){
 const el=$('alertsList');if(!el)return;
 el.innerHTML=state.priceAlerts.length
  ?sortByTimeDesc(state.priceAlerts,a=>a.createdAt||0).map(a=>`<li>🔔 ${esc(coinOf(a.symbol).short)} ${a.condition==='above'?'↑ above':'↓ below'} ${fmtPrice(a.price)} <small>(now ${fmtPrice(state.prices[a.symbol])})</small>${a.createdAt?` <time class="ts" data-ts="${a.createdAt}" title="${esc(fmtTimestamp(a.createdAt))}">${esc(relativeTime(a.createdAt))}</time>`:''} <button type="button" class="alertdel" data-id="${esc(a.id)}">✕ Delete</button></li>`).join('')
  :'<li class="muted">No price alerts yet.</li>';
 el.querySelectorAll('.alertdel').forEach(b=>b.onclick=async()=>{
  state.priceAlerts=state.priceAlerts.filter(x=>x.id!==b.dataset.id);
  renderAlerts();await savePortfolio();$('alertMsg').textContent='Alert deleted.';
 });
}
$('alertForm').onsubmit=async ev=>{
 ev.preventDefault();
 if(!auth.token){$('alertMsg').textContent='Login with email OTP first.';return}
 const price=+$('alertPrice').value;
 if(!Number.isFinite(price)||price<=0){$('alertMsg').textContent='Enter a target price above 0.';return}
 if(state.priceAlerts.length>=20){$('alertMsg').textContent='Maximum 20 price alerts.';return}
 state.priceAlerts.push({id:'pa'+Date.now().toString(36),symbol:$('alertSymbol').value,condition:$('alertCondition').value,price,active:true,createdAt:Date.now()});
 if('Notification' in window&&Notification.permission==='default')Notification.requestPermission().catch(()=>{});
 renderAlerts();await savePortfolio();
 $('alertMsg').textContent='Alert saved to your account. Browser + email alert when triggered.';
};
async function checkPriceAlerts(){
 if(!auth.token||!state.priceAlerts.length)return;
 const triggered=state.priceAlerts.filter(a=>priceAlertTriggered(a,state.prices[a.symbol]));
 if(!triggered.length){renderAlerts();return}
 state.priceAlerts=state.priceAlerts.filter(a=>!triggered.includes(a));
 renderAlerts();await savePortfolio();
 for(const a of triggered){
  const text=`🔔 ${coinOf(a.symbol).short} is ${a.condition} ${fmtPrice(a.price)} (now ${fmtPrice(state.prices[a.symbol])})`;
  try{playAlertSound('alert')}catch(e){}
  $('alertMsg').textContent=text;
  if('Notification' in window&&Notification.permission==='granted'){
   try{new Notification('QUANT EXTREME AI V67 price alert',{body:text})}catch(e){}
  }
  try{await apiFetch('/alerts/price',{method:'POST',body:JSON.stringify({symbol:a.symbol,condition:a.condition,targetPrice:a.price,currentPrice:state.prices[a.symbol]})})}
  catch(e){$('alertMsg').textContent=text+' (email failed: '+e.message+')'}
 }
}
let leaderboardRows=[];
async function loadLeaderboard(){
 const el=$('leaderboardList');if(!el)return;
 try{
  const r=await fetch(AUTH_API_BASE+'/leaderboard');
  const data=await r.json().catch(()=>({}));
  if(!r.ok)throw Error(data.error||'Leaderboard unavailable');
  const rows=data.leaderboard||[];leaderboardRows=rows;try{renderSocial()}catch(e){}try{renderCopyOptions()}catch(e){}try{syncCopySettings(false)}catch(e){}
  el.innerHTML=rows.length
   ?rows.map((row,i)=>{const st=row.stats||{};return `<li><label><input type="checkbox" class="stratcmp" value="${esc(row.username)}"> <span class="lbrank">#${i+1}</span> <b>@${esc(row.username)}</b></label> <span class="lbpnl" style="color:${row.pnlPct>=0?'#a7f36b':'#ff8995'}">${row.pnlPct>=0?'+':''}${Number(row.pnlPct).toFixed(2)}%</span><small> · ${st.closedTrades??0} closed · win ${st.winRate===null||st.winRate===undefined?'—':Number(st.winRate).toFixed(0)+'%'} · PF ${st.profitFactor===null||st.profitFactor===undefined?'—':Number(st.profitFactor).toFixed(2)} · DD ${Number(st.maxDrawdownPct||0).toFixed(1)}% · expectancy ${st.expectancy===null||st.expectancy===undefined?'—':fmt(st.expectancy)} · risk ${esc(row.riskRating||'Low')} · SL ${row.robot?.stopLoss??'—'}% TP ${row.robot?.takeProfit??'—'}% · paper only</small></li>`}).join('')
   :'<li class="muted">No opted-in traders yet. Enable leaderboard in your profile to be first.</li>';
  el.querySelectorAll('.stratcmp').forEach(cb=>cb.onchange=()=>{
   const picked=[...el.querySelectorAll('.stratcmp:checked')].map(x=>rows.find(r=>r.username===x.value)).filter(Boolean).slice(0,3);
   const out=$('strategyCompare');if(!out)return;
   out.innerHTML=picked.length?'<table class="scannertable"><thead><tr><th>Strategy</th><th>P/L%</th><th>Win%</th><th>PF</th><th>Max DD</th><th>Risk</th></tr></thead><tbody>'+picked.map(r=>`<tr><td>@${esc(r.username)}</td><td>${Number(r.pnlPct).toFixed(2)}%</td><td>${r.stats?.winRate==null?'—':Number(r.stats.winRate).toFixed(0)+'%'}</td><td>${r.stats?.profitFactor==null?'—':Number(r.stats.profitFactor).toFixed(2)}</td><td>${Number(r.stats?.maxDrawdownPct||0).toFixed(1)}%</td><td>${esc(r.riskRating||'Low')}</td></tr>`).join('')+'</tbody></table><p class="muted">Real paper stats from closed trades only — no fabricated performance.</p>':'<p class="muted">Tick up to 3 strategies to compare.</p>';
  });
 }catch(e){el.innerHTML='<li class="muted">Leaderboard unavailable: '+esc(e.message)+'</li>'}
}
$('refreshLeaderboard').onclick=loadLeaderboard;
// Theme toggle (persisted)
function applyTheme(theme){
 document.documentElement.dataset.theme=theme;
 localStorage.setItem('quant_theme',theme);
 $('themeToggle').textContent=theme==='light'?'☀️':'🌙';
}
$('themeToggle').onclick=()=>applyTheme(document.documentElement.dataset.theme==='light'?'dark':'light');
applyTheme(localStorage.getItem('quant_theme')==='light'?'light':'dark');
// Language toggle EN/AR with RTL (persisted)
const I18N={
 en:{refresh:'Refresh',menuDashboard:'▦ Dashboard',menuMarket:'◈ Market',menuPaper:'⇄ Paper Trading',menuStats:'▤ P/L Statistics',menuBacktest:'↺ Backtesting',menuAlerts:'🔔 Price Alerts',menuLeaderboard:'🏆 Leaderboard',menuProfile:'⚙ Profile / Settings',heroTitle:'Market intelligence terminal',emailLogin:'Email login',sendCode:'Send code',verifyLogin:'Verify & login',logout:'Logout',myDashboard:'My dashboard',saveInfo:'Save personal info',leaderboardOptIn:'Show me on the public leaderboard (username + P/L % only)',signalEngine:'AI signal engine',paperTrading:'Paper trading',buy:'Simulate BUY',sell:'Simulate SELL',marketWatch:'Market watch',backtestTitle:'Backtesting · اختبار الاستراتيجية',backtestSub:'Run the robot strategy on 500 historical candles with your current robot settings. Does not touch your live paper portfolio.',coin:'Coin',timeframe:'Timeframe',runBacktest:'▶ Run backtest (500 candles)',btTrades:'TRADES',btClosed:'closed trades',btWinRate:'WIN RATE',btPnl:'P/L',btVs:'vs $10,000 start',btFinal:'FINAL VALUE',btMark:'marked to last candle',btEmpty:'No backtest run yet.',alertsTitle:'Price alerts · تنبيهات الأسعار',alertsSub:'Get a browser + email alert when a coin crosses your price. Checked on every refresh. One-time alerts, saved to your account.',condition:'Condition',targetPrice:'Target price (USD)',addAlert:'🔔 Add alert',alertsEmpty:'No price alerts yet.',leaderboardTitle:'Leaderboard · الترتيب',leaderboardSub:'Top 20 paper traders by P/L %. Opt-in only — username + P/L % shown, never email. Enable it in your profile.',leaderboardEmpty:'Loading leaderboard…',menuAi:'🧠 AI Analysis',menuNews:'📰 Crypto News',menuCopy:'👥 Copy Trading',installApp:'📲 Install app',aiTitle:'🧠 AI market analysis',aiSub:'Multi-indicator score for the selected coin: RSI, EMA trend, MACD, volume, volatility, momentum.',aiDisclaimer:'Experimental indicator score, not a prediction and not financial advice. Paper mode only.',fgTitle:'😱 Fear & Greed index',fgSub:'Crypto market sentiment (alternative.me), updated hourly.',newsTitle:'📰 Crypto news',newsSub:'Latest headlines via Cointelegraph / CoinDesk RSS, cached 15 minutes.',copyTitle:'👥 Copy trading',copySub:'Follow a top leaderboard trader: your robot mirrors their public robot settings. Paper money only.',copyTrader:'Trader to copy',copyEnable:'Enable copy trading (auto-sync their robot settings)',copyApply:'Copy settings & start robot',copyStop:'Stop copying',menuJournal:'📓 Trading Journal',menuRisk:'🛡 Risk Manager',menuMtf:'🧭 Multi-Timeframe',menuAlloc:'🥧 Allocation',soundAlerts:'🔊 Sound alerts (robot trades + price alerts)',journalTitle:'📓 Trading journal',journalSub:'Add a note and tags to every paper trade. Saved to your account. Export everything as CSV.',exportCsv:'⬇ Export trades CSV',riskTitle:'🛡 Risk manager',riskSub:'Position-size calculator plus a max-daily-loss guard that auto-stops the robot. Paper money only.',riskPct:'Risk per trade (% of account)',riskStop:'Stop distance (%)',riskEntry:'Entry price (USD)',riskMaxLoss:'Max daily loss (USD)',riskGuard:'Auto-stop robot at max daily loss',riskUse:'Use size as robot amount',riskSave:'Save risk settings',mtfTitle:'🧭 Multi-timeframe consensus',mtfSub:'Signal for the selected coin on 15m / 1h / 4h / 1d, weighted into one score (higher timeframe = more weight).',allocTitle:'🥧 Portfolio allocation',allocSub:'Cash versus each coin at live prices, with per-coin realized + open P/L.',menuLive:'⚡ Live Data',liveTradesTitle:'⚡ Live trade feed',liveTradesSub:'Real-time aggregated trades for the selected coin (Binance aggTrade stream).',orderBookTitle:'📖 Order book',orderBookSub:'Live depth for the selected coin — top 10 bids / asks (Binance depth stream).',menuCmc:'🌐 CoinMarketCap',cmcTitle:'🌐 Global market · CoinMarketCap',cmcSub:'BTC dominance, total market cap and total 24h volume via CoinMarketCap (cached 10 minutes). Per-coin rank, market cap, volume and supply are in Market watch below.',cmcBtcDom:'BTC DOMINANCE',cmcEthDom:'ETH DOMINANCE',cmcTotalCap:'TOTAL MARKET CAP',cmcTotalVol:'TOTAL 24H VOLUME',cmcActive:'ACTIVE CRYPTOS',viewDashboard:'Dashboard',viewMarket:'Market Live',viewTrade:'Smart Trade',viewBots:'Bots / Robot',viewPortfolio:'Portfolio',viewJournal:'Journal',viewMarketplace:'Marketplace',viewNews:'News',viewSettings:'Settings',balance:'Balance',smartTrade:'⇄ Smart Trade',positionsTrades:'Positions & trades',newestFirst:'Newest first · sorted by time',marketSession:'Market session',crypto247:'Crypto trades 24/7',settingsTitle:'⚙ Settings · profile',settingsSub:'Profile picture, username and personal info — saved to your account. Theme and language toggles are in the top bar.',viewEngine:'🤖 AI Engine',engineTitle:'🤖 AI Trading Engine',engineSub:'Scanner, trend, RSI/EMA/MACD confirmation, smart entry and disciplined risk. Demo/paper only — no real trading.',scannerTitle:'🔎 AI Market Scanner',scannerSub:'All 8 coins ranked by AI score. Click a coin to chart it. Confidence is an indicator score, not a profit guarantee.',smartEntryTitle:'🎯 Smart Entry',engineSettingsTitle:'⚙ Engine discipline',leverage:'Leverage (manual, paper)',cooldown:'Cooldown (minutes, 15–30)',sizingMode:'Position sizing',dca:'DCA (add to position)',confidence:'AI Confidence',trend:'Trend',journalAnalysisTitle:'📊 Journal analysis',journalAnalysisSub:'Expectancy, average win/loss and best/worst coin from your closed paper trades.',viewLab:'🧪 Lab',viewAssistant:'💬 AI Chat',viewBuilder:'🧩 Strategy Builder',viewSocial:'👥 Social + Badges',chatTitle:'💬 AI chat assistant',chatSub:'Ask about the market, your portfolio or the robot — answers use live terminal data. Rule-based, EN/AR, not financial advice.',builderTitle:'🧩 Strategy builder',builderSub:'Visual blocks: IF conditions (all must match) THEN action. Save and test on 500 candles. Paper only.',badgesTitle:'🏅 Achievements & badges',badgesSub:'Earned from your real paper activity.',socialTitle:'👥 Social feed',socialSub:'Posts generated from real paper statistics. Follow traders to pin them first.',multiTitle:'👛 Multi-account paper portfolios',multiSub:'Separate paper accounts, each $10,000 virtual. Switching saves current first.',viewQex:'🪙 QEX Points',viewRoadmap:'🗺 Roadmap',labTitle:'🧪 Lab · AI ensemble + optimizer',labSub:'Indicator voting with weights learned from backtest history, strategy grid-search, heatmaps, correlation and whale alerts. Paper only.',qexTitle:'🪙 QEX — paper points',qexSub:'Earn QEX points from paper trading and journaling. Spend them on simulated NFT mints in the Marketplace.',roadmapTitle:'🗺 Roadmap',roadmapSub:'From the V26 starter terminal to the V67 lab, QEX paper points and simulated NFT collection — and what comes next.'},
 ar:{refresh:'تحديث',menuDashboard:'▦ لوحة التحكم',menuMarket:'◈ السوق',menuPaper:'⇄ التداول التجريبي',menuStats:'▤ إحصائيات الربح والخسارة',menuBacktest:'↺ اختبار الاستراتيجية',menuAlerts:'🔔 تنبيهات الأسعار',menuLeaderboard:'🏆 الترتيب',menuProfile:'⚙ الملف الشخصي / الإعدادات',heroTitle:'محطة ذكاء السوق',emailLogin:'تسجيل الدخول بالإيميل',sendCode:'إرسال الكود',verifyLogin:'تحقق وسجل الدخول',logout:'تسجيل الخروج',myDashboard:'لوحة التحكم ديالي',saveInfo:'حفظ المعلومات الشخصية',leaderboardOptIn:'بينّي في الترتيب العام (اسم المستخدم + نسبة الربح فقط)',signalEngine:'محرك إشارات الذكاء الاصطناعي',paperTrading:'التداول التجريبي',buy:'شراء تجريبي',sell:'بيع تجريبي',marketWatch:'مراقبة السوق',backtestTitle:'اختبار الاستراتيجية · Backtesting',backtestSub:'شغل استراتيجية الروبوت على 500 شمعة تاريخية بإعدادات الروبوت الحالية. ما كيمسش محفظتك التجريبية.',coin:'العملة',timeframe:'الإطار الزمني',runBacktest:'▶ شغل الاختبار (500 شمعة)',btTrades:'الصفقات',btClosed:'صفقات مغلقة',btWinRate:'نسبة الفوز',btPnl:'الربح/الخسارة',btVs:'مقابل بداية 10000$',btFinal:'القيمة النهائية',btMark:'حسب آخر شمعة',btEmpty:'ما تدار حتى اختبار بعد.',alertsTitle:'تنبيهات الأسعار · Price alerts',alertsSub:'تنبيه في المتصفح والإيميل ملي العملة تتجاوز الثمن ديالك. كيتفحص مع كل تحديث. تنبيهات لمرة واحدة، محفوظة في حسابك.',condition:'الشرط',targetPrice:'الثمن المستهدف (USD)',addAlert:'🔔 زيد تنبيه',alertsEmpty:'ما كاين حتى تنبيه بعد.',leaderboardTitle:'الترتيب · Leaderboard',leaderboardSub:'أفضل 20 متداول تجريبي بنسبة الربح. اختياري فقط — اسم المستخدم + النسبة، بلا إيميل. فعلو في ملفك الشخصي.',leaderboardEmpty:'كنحمل الترتيب…',menuAi:'🧠 تحليل الذكاء الاصطناعي',menuNews:'📰 أخبار العملات',menuCopy:'👥 نسخ الصفقات',installApp:'📲 ثبت التطبيق',aiTitle:'🧠 تحليل السوق بالذكاء الاصطناعي',aiSub:'نتيجة مؤشرات متعددة للعملة المختارة: RSI، اتجاه EMA، MACD، الحجم، التقلب، الزخم.',aiDisclaimer:'نتيجة مؤشرات تجريبية، ماشي توقع وماشي نصيحة مالية. وضع تجريبي فقط.',fgTitle:'😱 مؤشر الخوف والطمع',fgSub:'معنويات سوق العملات (alternative.me)، كيتحدث كل ساعة.',newsTitle:'📰 أخبار العملات',newsSub:'آخر العناوين من Cointelegraph / CoinDesk، محفوظة 15 دقيقة.',copyTitle:'👥 نسخ الصفقات',copySub:'تبع متداول من الأوائل: الروبوت ديالك كينسخ إعدادات الروبوت العامة ديالو. فلوس تجريبية فقط.',copyTrader:'المتداول اللي تنسخ منو',copyEnable:'فعل نسخ الصفقات (مزامنة تلقائية لإعدادات الروبوت)',copyApply:'انسخ الإعدادات وشغل الروبوت',copyStop:'وقف النسخ',menuJournal:'📓 دفتر الصفقات',menuRisk:'🛡 إدارة المخاطر',menuMtf:'🧭 إجماع الإطارات الزمنية',menuAlloc:'🥧 توزيع المحفظة',soundAlerts:'🔊 تنبيهات صوتية (صفقات الروبوت + تنبيهات الأسعار)',journalTitle:'📓 دفتر الصفقات',journalSub:'زيد ملاحظة ووسوم لكل صفقة تجريبية. محفوظة في حسابك. صدر كلشي CSV.',exportCsv:'⬇ صدر الصفقات CSV',riskTitle:'🛡 إدارة المخاطر',riskSub:'حاسبة حجم الصفقة وحارس أقصى خسارة يومية كيوقف الروبوت تلقائيا. فلوس تجريبية فقط.',riskPct:'المخاطرة في الصفقة (% من الحساب)',riskStop:'مسافة وقف الخسارة (%)',riskEntry:'ثمن الدخول (USD)',riskMaxLoss:'أقصى خسارة يومية (USD)',riskGuard:'وقف الروبوت تلقائيا عند أقصى خسارة يومية',riskUse:'استعمل الحجم كمبلغ للروبوت',riskSave:'حفظ إعدادات المخاطر',mtfTitle:'🧭 إجماع الإطارات الزمنية',mtfSub:'إشارة العملة المختارة على 15m / 1h / 4h / 1d، موزونة في نتيجة واحدة (الإطار الأكبر = وزن أكبر).',allocTitle:'🥧 توزيع المحفظة',allocSub:'النقد مقابل كل عملة بالأسعار الحية، مع ربح/خسارة كل عملة المحقق والمفتوح.',menuLive:'⚡ البيانات الحية',liveTradesTitle:'⚡ الصفقات الحية',liveTradesSub:'صفقات مجمعة مباشرة للعملة المختارة (Binance aggTrade).',orderBookTitle:'📖 دفتر الأوامر',orderBookSub:'عمق السوق الحي للعملة المختارة — أفضل 10 عروض شراء / بيع.',menuCmc:'🌐 CoinMarketCap',cmcTitle:'🌐 السوق العالمي · CoinMarketCap',cmcSub:'هيمنة BTC والقيمة السوقية الإجمالية وحجم 24 ساعة عبر CoinMarketCap (محفوظة 10 دقائق). ترتيب كل عملة وقيمتها وحجمها وعرضها في مراقبة السوق لتحت.',cmcBtcDom:'هيمنة BTC',cmcEthDom:'هيمنة ETH',cmcTotalCap:'القيمة السوقية الإجمالية',cmcTotalVol:'حجم 24 ساعة الإجمالي',cmcActive:'العملات النشطة',viewDashboard:'لوحة التحكم',viewMarket:'السوق الحي',viewTrade:'التداول الذكي',viewBots:'الروبوت',viewPortfolio:'المحفظة',viewJournal:'الدفتر',viewMarketplace:'السوق',viewNews:'الأخبار',viewSettings:'الإعدادات',balance:'الرصيد',smartTrade:'⇄ التداول الذكي',positionsTrades:'المراكز والصفقات',newestFirst:'الأحدث أولا · مرتبة بالوقت',marketSession:'جلسة السوق',crypto247:'العملات كتتداول 24/7',settingsTitle:'⚙ الإعدادات · الملف الشخصي',settingsSub:'الصورة الشخصية واسم المستخدم والمعلومات — محفوظة في حسابك. المظهر واللغة في الشريط العلوي.',viewEngine:'🤖 محرك الذكاء الاصطناعي',engineTitle:'🤖 محرك التداول بالذكاء الاصطناعي',engineSub:'ماسح السوق، الاتجاه، تأكيد RSI/EMA/MACD، دخول ذكي وانضباط في المخاطر. تجريبي فقط — بلا تداول حقيقي.',scannerTitle:'🔎 ماسح السوق بالذكاء الاصطناعي',scannerSub:'العملات الثمانية مرتبة بنتيجة الذكاء الاصطناعي. اضغط على عملة باش تشوف الشارت. الثقة نتيجة مؤشرات، ماشي ضمان للربح.',smartEntryTitle:'🎯 الدخول الذكي',engineSettingsTitle:'⚙ انضباط المحرك',leverage:'الرافعة (يدوية، تجريبية)',cooldown:'وقت الانتظار (دقائق، 15–30)',sizingMode:'حجم الصفقة',dca:'DCA (الإضافة للمركز)',confidence:'ثقة الذكاء الاصطناعي',trend:'الاتجاه',journalAnalysisTitle:'📊 تحليل الدفتر',journalAnalysisSub:'التوقع، متوسط الربح/الخسارة وأحسن/أسوأ عملة من صفقاتك التجريبية المغلقة.',viewLab:'🧪 المختبر',viewAssistant:'💬 محادثة الذكاء',viewBuilder:'🧩 منشئ الاستراتيجيات',viewSocial:'👥 اجتماعي + شارات',chatTitle:'💬 مساعد المحادثة',chatSub:'سول على السوق، المحفظة أو الروبوت — أجوبة ببيانات حية. ماشي نصيحة مالية.',builderTitle:'🧩 منشئ الاستراتيجيات',builderSub:'كتل بصرية: شروط ثم إجراء. احفظ واختبر على 500 شمعة. ورقي فقط.',badgesTitle:'🏅 الإنجازات والشارات',badgesSub:'من نشاطك الورقي الحقيقي.',socialTitle:'👥 الخلاصة الاجتماعية',socialSub:'منشورات من إحصائيات ورقية حقيقية.',multiTitle:'👛 محافظ ورقية متعددة',multiSub:'حسابات ورقية منفصلة، كل واحد 10,000$ افتراضي.',viewQex:'🪙 نقاط QEX',viewRoadmap:'🗺 خارطة الطريق',labTitle:'🧪 المختبر · تصويت المؤشرات + المحسّن',labSub:'تصويت المؤشرات بأوزان متعلمة من الاختبار التاريخي، بحث شبكي للاستراتيجية، خرائط حرارية، ارتباط وتنبيهات الحيتان. تجريبي فقط.',qexTitle:'🪙 QEX — نقاط تجريبية',qexSub:'اربح نقاط QEX من التداول التجريبي والدفتر، واصرفها على سك NFT تجريبي في السوق.',roadmapTitle:'🗺 خارطة الطريق',roadmapSub:'من محطة V26 حتى المختبر ونقاط QEX ومجموعة NFT التجريبية — وشنو جاي من بعد.'}
};
function applyLang(lang){
 const dict=I18N[lang]||I18N.en;
 document.documentElement.lang=lang==='ar'?'ar':'en';
 document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 localStorage.setItem('quant_lang',lang);
 document.querySelectorAll('[data-i18n]').forEach(el=>{const k=el.dataset.i18n;if(dict[k])el.textContent=dict[k]});
 $('langToggle').textContent=lang==='ar'?'EN':'عربي';
 try{renderAiAnalysis()}catch(e){}
 try{renderClock()}catch(e){}
 try{updateViewTitle()}catch(e){}
 try{renderRobotLog()}catch(e){}
 try{renderEngine()}catch(e){}
}
$('langToggle').onclick=()=>applyLang(document.documentElement.lang==='ar'?'en':'ar');
applyLang(localStorage.getItem('quant_lang')==='ar'?'ar':'en');
renderAlerts();loadLeaderboard();

renderRobot();
restoreSession();
window.addEventListener('storage',e=>{if(e.key==='quant_token'||e.key==='quant_email'){if(syncAuthFromStorage())restoreSession();else renderAuth()}});

// ---- V30: AI analysis, news, Fear & Greed, copy trading, PWA ----
function clampScore(v){return Math.max(-100,Math.min(100,Math.round(v)))}
function aiAnalysis(closes,volumes){
 const a=(closes||[]).filter(Number.isFinite),v=(volumes||[]).filter(Number.isFinite);
 if(a.length<55)return null;
 const price=a[a.length-1],r=rsi(a),e20=ema(a,20),e50=ema(a,50),m=macd(a);
 // RSI: momentum, penalize extremes
 let rsiScore=clampScore((r-50)*2.4); if(r>78)rsiScore=clampScore(rsiScore-(r-78)*4); if(r<22)rsiScore=clampScore(rsiScore+(22-r)*3);
 const emaScore=clampScore(((e20-e50)/e50)*100*22+((price-e20)/e20)*100*10);
 const macdScore=clampScore((m/price)*100*260);
 let volScore=0;
 if(v.length>=30){
  const recent=v.slice(-10).reduce((x,y)=>x+y,0)/10,prior=v.slice(-30,-10).reduce((x,y)=>x+y,0)/20;
  if(prior>0)volScore=clampScore(((recent-prior)/prior)*100*1.1)*(price>=a[a.length-11]?1:-1);
 }
 const rets=[];for(let i=a.length-20;i<a.length;i++)rets.push((a[i]-a[i-1])/a[i-1]);
 const mean=rets.reduce((x,y)=>x+y,0)/rets.length;
 const vol=Math.sqrt(rets.reduce((x,y)=>x+(y-mean)**2,0)/rets.length)*100;
 const volatilityScore=clampScore(45-vol*16); // calm = positive, wild = negative
 const momentumScore=clampScore(((price-a[a.length-11])/a[a.length-11])*100*9);
 const components=[
  {key:'rsi',label:'RSI',score:rsiScore,weight:.20},
  {key:'ema',label:'EMA trend',score:emaScore,weight:.25},
  {key:'macd',label:'MACD',score:macdScore,weight:.20},
  {key:'volume',label:'Volume',score:volScore,weight:.12},
  {key:'volatility',label:'Volatility',score:volatilityScore,weight:.08},
  {key:'momentum',label:'Momentum',score:momentumScore,weight:.15},
 ];
 const score=clampScore(components.reduce((sum,c)=>sum+c.score*c.weight,0));
 const verdict=score>=25?'bullish':score<=-25?'bearish':'neutral';
 const confidence=Math.min(95,Math.round(45+Math.abs(score)*0.55));
 return{score,verdict,confidence,components,rsi:r,volatility:vol,
  forecast:verdict==='bullish'?'up-bias':verdict==='bearish'?'down-bias':'sideways'};
}
function renderAiAnalysis(){
 const el=$('aiScore');if(!el)return;
 const ohlc=state.ohlcBy[state.selected]||[];
 const res=aiAnalysis(ohlc.map(x=>x.c),ohlc.map(x=>x.v));
 const ar=document.documentElement.lang==='ar',coin=coinOf(state.selected);
 if(!res){el.textContent='—';$('aiVerdict').textContent=ar?'كنتسنى البيانات…':'Waiting for data…';return}
 el.textContent=(res.score>0?'+':'')+res.score;
 el.style.color=res.verdict==='bullish'?'#a7f36b':res.verdict==='bearish'?'#ff8995':'#ecd98f';
 const labels={bullish:ar?'🐂 صاعد':'🐂 Bullish',bearish:ar?'🐻 هابط':'🐻 Bearish',neutral:ar?'⚖ محايد':'⚖ Neutral'};
 $('aiVerdict').textContent=`${coin.short} · ${labels[res.verdict]} · ${ar?'الثقة':'confidence'} ${res.confidence}%`;
 $('aiGaugeMarker').style.left=((res.score+100)/2)+'%';
 const names={rsi:'RSI',ema:ar?'اتجاه EMA':'EMA trend',macd:'MACD',volume:ar?'الحجم':'Volume',volatility:ar?'التقلب':'Volatility',momentum:ar?'الزخم':'Momentum'};
 $('aiComponents').innerHTML=res.components.map(c=>`<div class="aicomp"><span>${names[c.key]}</span><div class="aibar"><span class="aibarfill ${c.score>=0?'pos':'neg'}" style="width:${Math.abs(c.score)/2}%;${c.score>=0?'left:50%':'right:50%'}"></span></div><b style="color:${c.score>=0?'#a7f36b':'#ff8995'}">${c.score>0?'+':''}${c.score}</b></div>`).join('');
 const top=[...res.components].sort((x,y)=>Math.abs(y.score)-Math.abs(x.score)).slice(0,2);
 $('aiExplain').textContent=ar
  ?`أقوى المؤشرات: ${top.map(c=>names[c.key]+' '+(c.score>0?'+':'')+c.score).join('، ')}. الميل المتوقع للشموع الجاية: ${res.forecast==='up-bias'?'صعودي':res.forecast==='down-bias'?'هبوطي':'جانبي'}. RSI الحالي ${res.rsi.toFixed(1)} والتقلب ${res.volatility.toFixed(2)}%.`
  :`Strongest indicators: ${top.map(c=>names[c.key]+' '+(c.score>0?'+':'')+c.score).join(', ')}. Forecast bias for the next candles: ${res.forecast}. RSI now ${res.rsi.toFixed(1)}, volatility ${res.volatility.toFixed(2)}%.`;
}
async function loadNews(){
 const el=$('newsList');if(!el)return;
 try{
  const r=await fetch(AUTH_API_BASE+'/news');const data=await r.json().catch(()=>({}));
  const items=sortByTimeDesc(data.items||[],n=>Date.parse(n.publishedAt||'')||0);
  el.innerHTML=items.length?items.map(n=>{const ts=Date.parse(n.publishedAt||'');return `<li><a href="${esc(n.link)}" target="_blank" rel="noopener noreferrer">${esc(n.title)}</a><small>${esc(n.source)}${ts?` · <time class="ts" data-ts="${ts}" title="${esc(fmtTimestamp(ts))}">${esc(relativeTime(ts))}</time>`:''}</small></li>`}).join('')
   :'<li class="muted">News temporarily unavailable. Try again later.</li>';
  $('newsMsg').textContent=data.cached?'Cached headlines (refreshes every 15 min).':'';
 }catch(e){el.innerHTML='<li class="muted">News unavailable: '+esc(e.message)+'</li>'}
}
async function loadFearGreed(){
 const el=$('fgValue');if(!el)return;
 try{
  const r=await fetch(AUTH_API_BASE+'/fear-greed');const data=await r.json().catch(()=>({}));
  if(!data.ok||data.value===null||data.value===undefined)throw Error(data.message||'Unavailable');
  el.textContent=data.value;
  el.style.color=data.value>=55?'#a7f36b':data.value<=45?'#ff8995':'#ecd98f';
  $('fgClass').textContent=data.classification;
  $('fgMarker').style.left=data.value+'%';
  $('fgMsg').textContent=data.cached?'Cached (updates hourly).':'';
 }catch(e){el.textContent='—';$('fgClass').textContent='Unavailable';$('fgMsg').textContent=e.message}
}
function renderCmcGlobal(){
 const g=state.cmc.global;
 if(!$('cmcBtcDominance'))return;
 $('cmcBtcDominance').textContent=g&&g.btcDominance!==null&&g.btcDominance!==undefined?Number(g.btcDominance).toFixed(2)+'%':'—';
 $('cmcEthDominance').textContent=g&&g.ethDominance!==null&&g.ethDominance!==undefined?Number(g.ethDominance).toFixed(2)+'%':'—';
 $('cmcTotalMarketCap').textContent=g?fmtCompactUsd(g.totalMarketCap):'—';
 $('cmcTotalVolume').textContent=g?fmtCompactUsd(g.totalVolume24h):'—';
 $('cmcActiveCryptos').textContent=g&&g.activeCryptocurrencies?Number(g.activeCryptocurrencies).toLocaleString('en-US'):'—';
}
async function loadCmc(){
 if(!$('cmcMsg'))return;
 try{
  const symbols=COINS.map(c=>c.short).join(',');
  const [qr,gr]=await Promise.all([
   fetch(AUTH_API_BASE+'/cmc/quotes?symbols='+symbols),
   fetch(AUTH_API_BASE+'/cmc/global'),
  ]);
  const q=await qr.json().catch(()=>({})),g=await gr.json().catch(()=>({}));
  let ok=false;
  if(q.ok&&q.quotes&&Object.keys(q.quotes).length){state.cmc.quotes=q.quotes;ok=true}
  if(g.ok&&g.global){state.cmc.global=g.global;ok=true}
  state.cmcError=!ok;
  renderCmcGlobal();
  if(ok){
   const when=q.fetchedAt||g.fetchedAt;
   $('cmcUpdated').textContent=(q.cached||g.cached?'Cached · ':'')+(when?'Updated '+new Date(when).toLocaleTimeString():'CoinMarketCap');
   $('cmcMsg').textContent='';
  }else{
   $('cmcUpdated').textContent='Unavailable';
   $('cmcMsg').textContent=(q.message||g.message||'CoinMarketCap data unavailable.')+' Binance live data still works.';
  }
  try{render()}catch(e){}
 }catch(e){
  state.cmcError=true;
  $('cmcUpdated').textContent='Unavailable';
  $('cmcMsg').textContent='CoinMarketCap unavailable: '+e.message+'. Binance live data still works.';
  try{render()}catch(err){}
 }
}
function renderCopyOptions(){
 const sel=$('copyTarget');if(!sel)return;
 const current=profile.copyTarget||sel.value;
 sel.innerHTML='<option value="">— Choose from leaderboard —</option>'+leaderboardRows
  .filter(row=>row.username&&row.username!==profile.username)
  .map(row=>`<option value="${esc(row.username)}">@${esc(row.username)} (${row.pnlPct>=0?'+':''}${Number(row.pnlPct).toFixed(2)}%)</option>`).join('');
 sel.value=[...sel.options].some(o=>o.value===current)?current:'';
 $('copyEnabled').checked=Boolean(profile.copyEnabled);
}
async function syncCopySettings(announce){
 if(!auth.token||!profile.copyEnabled||!profile.copyTarget)return false;
 const target=leaderboardRows.find(row=>row.username===profile.copyTarget);
 if(!target||!target.robot){if(announce)$('copyMsg').textContent='Trader @'+profile.copyTarget+' is not on the leaderboard right now.';return false}
 const before=JSON.stringify(state.robot);
 Object.assign(state.robot,{amount:target.robot.amount,stopLoss:target.robot.stopLoss,takeProfit:target.robot.takeProfit,maxPositions:target.robot.maxPositions,assets:target.robot.assets});
 renderRobot();
 if(JSON.stringify(state.robot)!==before){
  robotLogAdd('Copy trading: synced robot settings from @'+profile.copyTarget+' (paper)');
  await savePortfolio();
 }
 $('copyMsg').textContent='Copying @'+profile.copyTarget+' robot settings (paper only): '+fmt(state.robot.amount)+'/trade, SL '+state.robot.stopLoss+'%, TP '+state.robot.takeProfit+'%, assets '+state.robot.assets+'.';
 return true;
}
$('copyForm').onsubmit=async ev=>{
 ev.preventDefault();
 if(!auth.token){$('copyMsg').textContent='Login with email OTP first.';return}
 const target=$('copyTarget').value;
 if(!target){$('copyMsg').textContent='Choose a trader from the leaderboard first (they must opt in).';return}
 profile.copyTarget=target;profile.copyEnabled=true;$('copyEnabled').checked=true;
 await saveProfile();
 if(await syncCopySettings(true)){
  if(!state.robot.on){state.robot.on=true;robotLogAdd('Robot STARTED via copy trading @'+target+' (paper)');renderRobot();await savePortfolio();robotTick()}
 }
};
$('copyStop').onclick=async()=>{
 profile.copyEnabled=false;$('copyEnabled').checked=false;
 if(auth.token)await saveProfile();
 $('copyMsg').textContent='Copy trading stopped. Your robot settings stay as they are.';
};
$('copyEnabled').addEventListener('change',async ev=>{
 profile.copyTarget=$('copyTarget').value||profile.copyTarget;
 profile.copyEnabled=ev.target.checked&&Boolean(profile.copyTarget);
 if(auth.token){await saveProfile();if(profile.copyEnabled)await syncCopySettings(true)}
});
$('refreshNews').onclick=loadNews;
$('refreshFearGreed').onclick=loadFearGreed;
$('refreshCmc').onclick=loadCmc;
loadNews();loadFearGreed();loadCmc();
setInterval(loadCmc,5*60*1000); // CMC quotes cache 5 min / global 10 min on the Worker
// PWA: service worker + install prompt
let deferredInstall=null;
window.addEventListener('beforeinstallprompt',ev=>{
 ev.preventDefault();deferredInstall=ev;
 const b=$('installApp');if(b)b.hidden=false;
});
$('installApp').onclick=async()=>{
 if(!deferredInstall)return;
 deferredInstall.prompt();
 try{await deferredInstall.userChoice}catch(e){}
 deferredInstall=null;$('installApp').hidden=true;
};
window.addEventListener('appinstalled',()=>{const b=$('installApp');if(b)b.hidden=true});
if('serviceWorker' in navigator){
 window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
}

// ---- V30: trading journal, risk manager, multi-timeframe, allocation, sound ----
let audioCtx=null;
function playAlertSound(kind){
 if(!state.robot.soundAlerts)return false;
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)return false;
 if(!audioCtx)audioCtx=new AC();
 if(audioCtx.state==='suspended')audioCtx.resume();
 const notes=kind==='BUY'?[660,880]:kind==='SELL'?[520,340]:[880,880];
 notes.forEach((freq,i)=>{
  const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
  const start=audioCtx.currentTime+i*0.16;
  osc.type='sine';osc.frequency.value=freq;
  gain.gain.setValueAtTime(0.0001,start);
  gain.gain.exponentialRampToValueAtTime(0.18,start+0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001,start+0.15);
  osc.connect(gain);gain.connect(audioCtx.destination);
  osc.start(start);osc.stop(start+0.16);
 });
 return true;
}
function renderJournal(){
 try{renderJournalAnalysis()}catch(e){}
 const el=$('journalList');if(!el)return;
 const filter=(($('journalFilter')&&$('journalFilter').value)||'').trim().toLowerCase();
 const rows=sortByTimeDesc(state.trades.map((t,i)=>({t,i})),x=>tradeTs(x.t)).filter(({t})=>{
  if(!filter)return true;
  return (t.s+' '+(t.note||'')+' '+((t.tags||[]).join(' '))).toLowerCase().includes(filter);
 });
 el.innerHTML=rows.length?rows.slice(0,30).map(({t,i})=>`<li class="journalrow">
  <div class="journalhead"><b>${esc(t.side)} ${esc(coinOf(t.s).short)}</b><span><time class="ts" data-ts="${tradeTs(t)||''}" title="${esc(fmtTimestamp(tradeTs(t))||t.time||'')}">${esc(relativeTime(tradeTs(t))||t.time||'')}</time> · ${fmt(t.amount)} @ ${fmtPrice(t.price)}${t.source==='robot'?' · 🤖':''}${t.pnl===null||t.pnl===undefined?'':' · P/L '+(t.pnl>=0?'+':'−')+fmt(Math.abs(t.pnl))}</span></div>
  <div class="journaledit"><input type="text" maxlength="280" placeholder="Note…" value="${esc(t.note||'')}" data-jnote="${i}"><input type="text" maxlength="130" placeholder="Tags (comma separated)" value="${esc((t.tags||[]).join(', '))}" data-jtags="${i}"><button type="button" data-jsave="${i}">Save</button></div>
  ${(t.tags&&t.tags.length)?`<div class="journaltags">${t.tags.map(tag=>`<span>#${esc(tag)}</span>`).join('')}</div>`:''}
 </li>`).join(''):'<li class="muted">No trades in the journal yet. Manual and robot paper trades appear here.</li>';
 el.querySelectorAll('[data-jsave]').forEach(btn=>btn.onclick=async()=>{
  const i=+btn.dataset.jsave,t=state.trades[i];if(!t)return;
  if(!auth.token){$('journalMsg').textContent='Login with email OTP first.';return}
  t.note=el.querySelector(`[data-jnote="${i}"]`).value.trim().slice(0,280);
  t.tags=parseTags(el.querySelector(`[data-jtags="${i}"]`).value);
  renderJournal();await savePortfolio();
  $('journalMsg').textContent='Journal note saved to your account.';
 });
}
$('journalFilter').addEventListener('input',renderJournal);
$('exportCsv').onclick=()=>{
 const blob=new Blob([tradesToCsv(state.trades)],{type:'text/csv;charset=utf-8'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='quant-extreme-ai-trades.csv';document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
 $('journalMsg').textContent='CSV exported ('+state.trades.length+' trades).';
};
function readRiskSettings(){
 const clamp=(v,lo,hi,d)=>Number.isFinite(+v)?Math.min(hi,Math.max(lo,+v)):d;
 if($('riskPct'))state.risk.riskPct=clamp($('riskPct').value,0.1,10,1);
 if($('riskStopDistance'))state.risk.stopDistancePct=clamp($('riskStopDistance').value,0.1,50,2);
 if($('riskMaxDailyLoss'))state.risk.maxDailyLoss=clamp($('riskMaxDailyLoss').value,10,100000,200);
 if($('riskGuardEnabled'))state.risk.maxDailyLossEnabled=Boolean($('riskGuardEnabled').checked);
}
function renderRisk(){
 const el=$('riskPositionValue');if(!el)return;
 if(document.activeElement!==$('riskPct'))$('riskPct').value=state.risk.riskPct;
 if(document.activeElement!==$('riskStopDistance'))$('riskStopDistance').value=state.risk.stopDistancePct;
 if(document.activeElement!==$('riskMaxDailyLoss'))$('riskMaxDailyLoss').value=state.risk.maxDailyLoss;
 $('riskGuardEnabled').checked=state.risk.maxDailyLossEnabled!==false;
 const entryInput=$('riskEntryPrice');
 if(document.activeElement!==entryInput&&!(+entryInput.value>0))entryInput.value=state.prices[state.selected]||'';
 const entry=+entryInput.value||state.prices[state.selected]||0;
 const account=portfolioValue();
 const size=positionSize({accountValue:account,riskPct:state.risk.riskPct,entryPrice:entry,stopDistancePct:state.risk.stopDistancePct});
 $('riskAccount').textContent=fmt(account);
 $('riskAmount').textContent=size?fmt(size.riskAmount):'—';
 $('riskStopPrice').textContent=size?fmtPrice(size.stopPrice):'—';
 el.textContent=size?fmt(size.positionValue)+(size.capped?' (capped at account)':''):'—';
 $('riskUnits').textContent=size?size.units.toFixed(6)+' '+coinOf(state.selected).short:'—';
 const today=dailyPnl(state.trades,Date.now());
 const guard=dailyLossGuardTriggered(state.trades,state.risk,Date.now());
 $('riskDailyPnl').textContent=(today>=0?'+':'−')+fmt(Math.abs(today));
 $('riskDailyPnl').style.color=today>=0?'#a7f36b':'#ff8995';
 $('riskGuardState').textContent=state.risk.maxDailyLossEnabled===false?'Guard OFF':guard?'⚠ LIMIT REACHED — robot auto-stops':'Guard ON · limit '+fmt(state.risk.maxDailyLoss);
 $('riskGuardState').style.color=guard?'#ff8995':'';
}
['riskPct','riskStopDistance','riskEntryPrice','riskMaxDailyLoss','riskGuardEnabled'].forEach(id=>{
 $(id).addEventListener('input',()=>{readRiskSettings();renderRisk()});
 $(id).addEventListener('change',()=>{readRiskSettings();renderRisk()});
});
$('riskForm').onsubmit=async ev=>{
 ev.preventDefault();readRiskSettings();readRobotSettings();renderRisk();renderRobot();
 if(!auth.token){$('riskMsg').textContent='Login with email OTP first — settings shown here only.';return}
 await savePortfolio();
 $('riskMsg').textContent='Risk + sound settings saved to your account.';
};
$('riskUseSize').onclick=async()=>{
 readRiskSettings();
 const entry=+$('riskEntryPrice').value||state.prices[state.selected]||0;
 const size=positionSize({accountValue:portfolioValue(),riskPct:state.risk.riskPct,entryPrice:entry,stopDistancePct:state.risk.stopDistancePct});
 if(!size){$('riskMsg').textContent='Enter a valid entry price first.';return}
 state.robot.amount=Math.max(10,Math.round(size.positionValue));
 state.robot.stopLoss=state.risk.stopDistancePct;
 renderRobot();
 $('riskMsg').textContent='Robot amount set to '+fmt(state.robot.amount)+' with stop-loss '+state.robot.stopLoss+'%. Save robot settings to persist.';
 if(auth.token)await savePortfolio();
};
$('robotSoundAlerts').addEventListener('change',ev=>{
 state.robot.soundAlerts=Boolean(ev.target.checked);
 if(state.robot.soundAlerts)playAlertSound('alert'); // test beep also unlocks audio
});
async function loadMtf(){
 const symbol=state.selected,now=Date.now();
 if(state.mtfSymbol===symbol&&now-state.mtfAt<60000&&Object.keys(state.mtf).length)return;
 state.mtfSymbol=symbol;state.mtfAt=now;
 try{
  const tfs=['1m','5m','15m','1h','4h','1d'];
  const results=await Promise.all(tfs.map(tf=>fetch(`https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${tf}&limit=250`).then(r=>r.ok?r.json():[]).catch(()=>[])));
  if(state.selected!==symbol)return;
  state.mtf={};
  tfs.forEach((tf,i)=>{
   const rows=Array.isArray(results[i])?results[i]:[];
   const closes=rows.map(x=>+x[4]),ohlc=rows.map(x=>({t:+x[0],o:+x[1],h:+x[2],l:+x[3],c:+x[4],v:+x[5]}));
   state.mtf[tf]={signal:signalForCandles(closes),rsi:rsi(closes),closes:closes.length,regime:marketRegime(ohlc),ema200:closes.length>=200?ema(closes,200):null};
  });
  renderMtf();
 }catch(e){/* keep previous consensus */}
}
function renderMtf(){
 const el=$('mtfRows');if(!el)return;
 const tfs=['1m','5m','15m','1h','4h','1d'];
 const signals={};tfs.forEach(tf=>{if(state.mtf[tf])signals[tf]=state.mtf[tf].signal});
 const c=mtfConsensus(signals);
 el.innerHTML=tfs.map(tf=>{
  const row=state.mtf[tf];
  const sig=row?row.signal:'…';
  const color=sig==='BUY BIAS'?'#a7f36b':sig==='SELL BIAS'?'#ff8995':'#ecd98f';
  return `<div class="mtfrow"><b>${tf}</b><span style="color:${color}">${esc(sig)}</span><small>RSI ${row&&row.rsi!==null&&row.rsi!==undefined?row.rsi.toFixed(1):'—'} · ${row&&row.regime?esc(row.regime.regime):''}</small></div>`;
 }).join('');
 $('mtfScore').textContent=(c.score>0?'+':'')+c.score;
 $('mtfScore').style.color=c.verdict==='bullish'?'#a7f36b':c.verdict==='bearish'?'#ff8995':'#ecd98f';
 $('mtfVerdict').textContent=coinOf(state.selected).short+' · '+(c.verdict==='bullish'?'🐂 Bullish consensus':c.verdict==='bearish'?'🐻 Bearish consensus':'⚖ Neutral consensus')+` · ${c.buy} buy / ${c.hold} hold / ${c.sell} sell`;
 $('mtfMarker').style.left=((c.score+100)/2)+'%';
}
$('refreshMtf').onclick=()=>{state.mtfAt=0;loadMtf()};
const ALLOC_COLORS={CASH:'#72869c',BTCUSDT:'#f7931a',ETHUSDT:'#627eea',SOLUSDT:'#9945ff',BNBUSDT:'#f0b90b',XRPUSDT:'#25a4e8',ADAUSDT:'#3468d1',DOGEUSDT:'#c2a633',SHIBUSDT:'#ffa409'};
function drawAllocation(){
 const c=$('allocChart');if(!c)return;
 const slices=allocationSlices(state.cash,state.units,state.prices,SYMBOLS).filter(x=>x.value>0);
 const ctx=c.getContext('2d'),w=c.clientWidth||320,h=220,dpr=devicePixelRatio||1;
 c.width=w*dpr;c.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 const cx=w/2,cy=h/2,r=Math.min(w,h)/2-14,inner=r*0.58;
 let angle=-Math.PI/2;
 if(!slices.length)slices.push({symbol:'CASH',value:1,pct:100});
 for(const slice of slices){
  const sweep=slice.pct/100*Math.PI*2;
  ctx.beginPath();
  ctx.arc(cx,cy,r,angle,angle+sweep);ctx.arc(cx,cy,inner,angle+sweep,angle,true);ctx.closePath();
  ctx.fillStyle=ALLOC_COLORS[slice.symbol]||'#a7f36b';ctx.fill();
  ctx.strokeStyle='rgba(6,11,18,.65)';ctx.lineWidth=2;ctx.stroke();
  angle+=sweep;
 }
 ctx.fillStyle='#e8f2fb';ctx.font='800 15px system-ui';ctx.textAlign='center';
 ctx.fillText(fmt(portfolioValue()),cx,cy-2);
 ctx.font='10px system-ui';ctx.fillStyle='#72869c';ctx.fillText('PAPER VALUE',cx,cy+14);
 ctx.textAlign='left';
}
function renderAllocation(){
 const legend=$('allocLegend');if(!legend)return;
 const slices=allocationSlices(state.cash,state.units,state.prices,SYMBOLS);
 legend.innerHTML=slices.map(x=>`<div class="allocrow"><span class="allocdot" style="background:${ALLOC_COLORS[x.symbol]||'#a7f36b'}"></span><b>${x.symbol==='CASH'?'Cash':coinOf(x.symbol).short}</b><span>${fmt(x.value)}</span><small>${x.pct.toFixed(1)}%</small></div>`).join('');
 const rows=perCoinPnl(state.trades,state.units,state.entries,state.prices,SYMBOLS)
  .filter(x=>x.units>0||x.realized!==0);
 $('coinPnlList').innerHTML=rows.length?rows.map(x=>`<div class="allocrow"><b>${coinOf(x.symbol).short}</b><span>Realized ${(x.realized>=0?'+':'−')+fmt(Math.abs(x.realized))}</span><span>Open ${(x.unrealized>=0?'+':'−')+fmt(Math.abs(x.unrealized))}</span><small style="color:${x.total>=0?'#a7f36b':'#ff8995'}">Total ${(x.total>=0?'+':'−')+fmt(Math.abs(x.total))}</small></div>`).join('')
  :'<p class="muted">No coin P/L yet. Paper trades will appear here per coin.</p>';
 drawAllocation();
}
renderJournal();renderRisk();renderAllocation();renderMtf();loadMtf();



// ---- V67 full-spec indicators: ATR, ADX, Bollinger, regime, liquidity gate ----
function atr(candles,period=14){
 const c=(candles||[]).filter(x=>x&&[x.h,x.l,x.c].every(Number.isFinite));
 if(c.length<period+1)return null;let sum=0;
 for(let i=c.length-period;i<c.length;i++)sum+=Math.max(c[i].h-c[i].l,Math.abs(c[i].h-c[i-1].c),Math.abs(c[i].l-c[i-1].c));
 return sum/period;
}
function adx(candles,period=14){
 const c=(candles||[]).filter(x=>x&&[x.h,x.l,x.c].every(Number.isFinite));
 if(c.length<period*2+1)return null;
 let tr=0,pdm=0,mdm=0;
 for(let i=c.length-period;i<c.length;i++){
  tr+=Math.max(c[i].h-c[i].l,Math.abs(c[i].h-c[i-1].c),Math.abs(c[i].l-c[i-1].c));
  const up=c[i].h-c[i-1].h,down=c[i-1].l-c[i].l;
  pdm+=up>down&&up>0?up:0;mdm+=down>up&&down>0?down:0;
 }
 if(!(tr>0))return 0;const pdi=pdm/tr*100,mdi=mdm/tr*100;
 return (pdi+mdi)>0?Math.abs(pdi-mdi)/(pdi+mdi)*100:0;
}
function bollingerBands(closes,period=20,mult=2){
 const a=(closes||[]).filter(Number.isFinite);if(a.length<period)return null;
 const slice=a.slice(-period),mean=slice.reduce((x,y)=>x+y,0)/period;
 const sd=Math.sqrt(slice.reduce((x,y)=>x+(y-mean)**2,0)/period);
 const upper=mean+mult*sd,lower=mean-mult*sd,price=a[a.length-1];
 return{mean,upper,lower,widthPct:mean?(upper-lower)/mean*100:0,percentB:upper>lower?(price-lower)/(upper-lower):0.5};
}
function volumeMomentum(candles){
 const c=(candles||[]).filter(x=>x&&Number.isFinite(x.v)&&Number.isFinite(x.c));
 if(c.length<25)return{volumeRatio:null,momentumPct:null};
 const recent=c.slice(-5),base=c.slice(-25,-5);
 const avg=a=>a.reduce((x,y)=>x+y.v,0)/a.length;
 const baseAvg=avg(base);
 return{volumeRatio:baseAvg>0?avg(recent)/baseAvg:null,
  momentumPct:c[c.length-11].c>0?(c[c.length-1].c/c[c.length-11].c-1)*100:null};
}
function marketRegime(candles){
 const c=(candles||[]).filter(x=>x&&Number.isFinite(x.c));
 if(c.length<55)return{regime:'ranging',adx:null,atrPct:null,bbWidthPct:null,tradeable:false,reason:'not enough candles'};
 const closes=c.map(x=>x.c),price=closes[closes.length-1];
 const a=atr(c),atrPct=a&&price?a/price*100:null,ad=adx(c),bb=bollingerBands(closes);
 const vm=volumeMomentum(c);
 let regime='ranging';
 if(atrPct!==null&&atrPct>3.5)regime='high-volatility';
 else if(ad!==null&&ad>=25)regime='trending';
 const poorLiquidity=vm.volumeRatio!==null&&vm.volumeRatio<0.35;
 const abnormalVol=atrPct!==null&&atrPct>5;
 return{regime,adx:ad,atr:a,atrPct,bb,bbWidthPct:bb?bb.widthPct:null,volumeRatio:vm.volumeRatio,momentumPct:vm.momentumPct,
  ema200:closes.length>=200?ema(closes,200):null,
  tradeable:!poorLiquidity&&!abnormalVol,
  reason:poorLiquidity?'poor liquidity (volume collapse)':abnormalVol?'abnormal volatility (ATR too high)':'ok'};
}
function drawdownPct(currentValue,peakValue){
 if(!(peakValue>0))return 0;return Math.max(0,(peakValue-currentValue)/peakValue*100);
}
function robotTradesToday(trades,now){
 const d=new Date(now||Date.now()),key=d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate();
 return (trades||[]).filter(t=>t.source==='robot'&&tradeDayKey(t)===key).length;
}
function riskGateReason(input){
 const {settings,trades,currentValue,peakValue,regime,now}=input||{};
 if(settings&&settings.emergencyStop)return 'emergency stop active';
 if(settings&&settings.maxDrawdownPct>0&&drawdownPct(currentValue,peakValue)>=settings.maxDrawdownPct)return 'max drawdown protection';
 if(settings&&settings.dailyTradeLimit>0&&robotTradesToday(trades,now)>=settings.dailyTradeLimit)return 'daily trading limit reached';
 if(regime&&regime.tradeable===false)return regime.reason;
 return '';
}
function strategyRiskRating(stats,robot){
 let score=0;const lev=+((robot||{}).leverage)||1;
 if(lev>=5)score+=3;else if(lev>=4)score+=2;else if(lev>1)score+=1;
 if(stats&&stats.maxDrawdownPct>=15)score+=3;else if(stats&&stats.maxDrawdownPct>=8)score+=2;else if(stats&&stats.maxDrawdownPct>=4)score+=1;
 if(robot&&robot.dcaEnabled)score+=1;
 return score>=5?'High':score>=3?'Medium':'Low';
}

// ---- V67: AI Trading Engine (scanner, trend, confirmation, smart entry, leverage, discipline) ----
function trendDetection(closes){
 const a=(closes||[]).filter(Number.isFinite);
 if(a.length<55)return{trend:'sideways',strength:0,ema20:null,ema50:null};
 const e20=ema(a,20),e50=ema(a,50),price=a[a.length-1];
 const spread=e50?((e20-e50)/e50)*100:0;
 const strength=Math.min(100,Math.round(Math.abs(spread)*18));
 const trend=spread>0.15&&price>e20?'bullish':spread<-0.15&&price<e20?'bearish':'sideways';
 return{trend,strength,ema20:e20,ema50:e50,spread};
}
function entryConfirmation(closes){
 const a=(closes||[]).filter(Number.isFinite);
 if(a.length<55)return{rsi:null,rsiOk:false,emaOk:false,macdOk:false,confirmed:0};
 const r=rsi(a),e20=ema(a,20),e50=ema(a,50),m=macd(a);
 const rsiOk=r!==null&&r>=42&&r<=72; // momentum healthy, not overbought
 const emaOk=Boolean(e20&&e50&&e20>e50);
 const macdOk=m!==null&&m>0;
 return{rsi:r,rsiOk,emaOk,macdOk,confirmed:(rsiOk?1:0)+(emaOk?1:0)+(macdOk?1:0)};
}
function aiConfidenceScore(analysis,confirmation,trend){
 if(!analysis)return 0;
 let score=35+Math.abs(analysis.score)*0.45;
 if(confirmation)score+=confirmation.confirmed*7;
 if(trend&&trend.trend!=='sideways'){
  const aligned=(trend.trend==='bullish'&&analysis.score>0)||(trend.trend==='bearish'&&analysis.score<0);
  score+=aligned?8:-8;
 }
 return Math.max(0,Math.min(97,Math.round(score)));
}
function smartEntry(input){
 const {price,closes,stopLoss,takeProfit}=input||{};
 if(!(price>0))return null;
 const a=(closes||[]).filter(Number.isFinite),e20=a.length>=20?ema(a,20):null;
 // Prefer a small pullback toward EMA20 when price runs above it; never chase far.
 const entry=e20&&price>e20?Math.min(price,e20*1.005):price;
 const slPct=Number.isFinite(+stopLoss)&&+stopLoss>0?+stopLoss:2;
 const tpPct=Number.isFinite(+takeProfit)&&+takeProfit>0?+takeProfit:4;
 const stop=entry*(1-slPct/100),target=entry*(1+tpPct/100);
 return{entry,stop,target,stopLossPct:slPct,takeProfitPct:tpPct,
  riskReward:slPct>0?Math.round((tpPct/slPct)*100)/100:null,
  pullbackPct:price>0?Math.round(((price-entry)/price)*10000)/100:0};
}
function scanMarket(rows){
 return (rows||[]).map(row=>{
  const closes=row.closes||[],volumes=row.volumes||[];
  const analysis=aiAnalysis(closes,volumes);
  const trend=trendDetection(closes);
  const confirmation=entryConfirmation(closes);
  const confidence=aiConfidenceScore(analysis,confirmation,trend);
  const entry=smartEntry({price:row.price,closes,stopLoss:row.stopLoss,takeProfit:row.takeProfit});
  return{symbol:row.symbol,price:row.price||0,change:row.change||0,
   score:analysis?analysis.score:null,verdict:analysis?analysis.verdict:'neutral',
   trend:trend.trend,trendStrength:trend.strength,confirmation,confidence,
   signal:signalForCandles(closes),smartEntry:entry,regime:marketRegime(row.ohlc||[]),ema200:closes.length>=200?ema(closes,200):null,ensemble:ensembleSignal(closes,volumes,row.ohlc||[],row.weights)};
 }).sort((x,y)=>(y.score??-999)-(x.score??-999))
  .map((row,i)=>({...row,rank:i+1}));
}
function leveragePnl(input){
 const {entry,exit,margin,leverage}=input||{};
 const lev=Math.min(5,Math.max(1,Math.round(+leverage)||1));
 if(!(entry>0)||!(exit>0)||!(margin>0))return null;
 const notional=margin*lev,qty=notional/entry;
 const rawPnl=(exit-entry)*qty;
 const pnl=Math.max(-margin,rawPnl); // paper: loss capped at margin
 return{leverage:lev,notional,qty,pnl,roePct:margin?Math.round((pnl/margin)*10000)/100:0,
  liquidated:rawPnl<=-margin};
}
function liquidationPrice(entry,leverage){
 const lev=Math.min(5,Math.max(1,Math.round(+leverage)||1));
 if(!(entry>0)||lev<=1)return 0;
 return entry*(1-1/lev+0.005); // approx: margin exhausted, 0.5% maintenance buffer
}
function cooldownRemaining(lastAt,cooldownMin,now){
 const mins=Math.min(30,Math.max(15,+cooldownMin||15));
 const elapsed=(now||Date.now())-(+lastAt||0);
 return Math.max(0,mins*60000-elapsed);
}
function positionAmount(settings,accountValue){
 const s=settings||{};
 if(s.sizingMode==='percent'){
  const pct=Math.min(100,Math.max(0.1,+s.sizePct||2));
  return Math.max(10,Math.round((+accountValue||0)*pct/100));
 }
 return Math.max(10,+s.amount||100); // fixed position sizing
}
function journalAnalysis(trades){
 const sells=(trades||[]).filter(t=>t.side==='SELL'&&Number.isFinite(+t.pnl));
 const wins=sells.filter(t=>+t.pnl>0),losses=sells.filter(t=>+t.pnl<0);
 const avg=list=>list.length?list.reduce((sum,t)=>sum+(+t.pnl),0)/list.length:null;
 const bySymbol={},bySource={robot:0,manual:0};
 for(const t of sells){
  bySymbol[t.s]=(bySymbol[t.s]||0)+(+t.pnl);
  bySource[t.source==='robot'?'robot':'manual']+=(+t.pnl);
 }
 const ranked=Object.entries(bySymbol).sort((x,y)=>y[1]-x[1]);
 const winRate=sells.length?wins.length/sells.length:null;
 const avgWin=avg(wins),avgLoss=avg(losses);
 return{closed:sells.length,winRate:winRate===null?null:Math.round(winRate*1000)/10,
  avgWin,avgLoss,
  expectancy:sells.length?Math.round((sells.reduce((sum,t)=>sum+(+t.pnl),0)/sells.length)*100)/100:null,
  bestSymbol:ranked.length?{symbol:ranked[0][0],pnl:ranked[0][1]}:null,
  worstSymbol:ranked.length?{symbol:ranked[ranked.length-1][0],pnl:ranked[ranked.length-1][1]}:null,
  robotPnl:bySource.robot,manualPnl:bySource.manual};
}
function renderJournalAnalysis(){
 const el=$('journalAnalysis');if(!el)return;
 const j=journalAnalysis(state.trades),ar=document.documentElement.lang==='ar';
 const signed=n=>n===null||n===undefined?'—':(n>=0?'+':'−')+fmt(Math.abs(n));
 const box=(label,value,sub)=>`<div class="dashbox"><label>${label}</label><b>${value}</b><small>${sub}</small></div>`;
 el.innerHTML=
  box(ar?'التوقع / صفقة':'EXPECTANCY / TRADE',signed(j.expectancy),j.closed+(ar?' صفقة مغلقة':' closed trades'))+
  box(ar?'متوسط الربح':'AVG WIN',signed(j.avgWin),ar?'الصفقات الرابحة':'winning trades')+
  box(ar?'متوسط الخسارة':'AVG LOSS',signed(j.avgLoss),ar?'الصفقات الخاسرة':'losing trades')+
  box(ar?'نسبة الفوز':'WIN RATE',j.winRate===null?'—':j.winRate+'%',ar?'من الصفقات المغلقة':'of closed trades')+
  box(ar?'أحسن عملة':'BEST COIN',j.bestSymbol?coinOf(j.bestSymbol.symbol).short+' '+signed(j.bestSymbol.pnl):'—',ar?'الربح المحقق':'realized P/L')+
  box(ar?'أسوأ عملة':'WORST COIN',j.worstSymbol?coinOf(j.worstSymbol.symbol).short+' '+signed(j.worstSymbol.pnl):'—',ar?'الربح المحقق':'realized P/L')+
  box('🤖 ROBOT P/L',signed(j.robotPnl),ar?'صفقات الروبوت':'robot trades')+
  box(ar?'يدوي P/L':'MANUAL P/L',signed(j.manualPnl),ar?'الصفقات اليدوية':'manual trades');
}
function renderEngine(){
 const body=$('scannerBody');if(!body)return;
 const ar=document.documentElement.lang==='ar';
 state.scan=scanMarket(COINS.map(c=>({symbol:c.s,closes:state.candlesBy[c.s]||[],
  volumes:(state.ohlcBy[c.s]||[]).map(x=>x.v),ohlc:state.ohlcBy[c.s]||[],price:state.prices[c.s]||0,
  change:state.changes[c.s]||0,stopLoss:state.robot.stopLoss,takeProfit:state.robot.takeProfit,weights:state.lab.ensembleWeights})));
 const trendLabel=t=>t==='bullish'?(ar?'🐂 صاعد':'🐂 Bullish'):t==='bearish'?(ar?'🐻 هابط':'🐻 Bearish'):(ar?'⚖ جانبي':'⚖ Sideways');
 body.innerHTML=state.scan.map(row=>`<tr class="scanrow${row.symbol===state.selected?' selected':''}" data-scan="${row.symbol}" title="${ar?'اضغط باش تشوف الشارت':'Click to chart'}">
  <td>#${row.rank}</td><td><b>${coinOf(row.symbol).short}</b><small>${fmtPrice(row.price)} · ${row.change>=0?'+':''}${row.change.toFixed(2)}%</small></td>
  <td>${trendLabel(row.trend)}<small>${row.trendStrength}% · ${esc(row.regime?row.regime.regime:'')}</small></td>
  <td><b style="color:${row.score>0?'#a7f36b':row.score<0?'#ff8995':'#ecd98f'}">${row.score===null?'—':(row.score>0?'+':'')+row.score}</b><small>${esc(row.signal)}</small></td>
  <td><div class="confbar"><span style="width:${row.confidence}%"></span></div><small>${row.confidence}% · ${row.confirmation.confirmed}/3 ✓ · 🧠 ${row.ensemble?(row.ensemble.score>0?'+':'')+row.ensemble.score:'—'}</small></td>
  <td>${row.smartEntry?fmtPrice(row.smartEntry.entry):'—'}<small>SL ${row.smartEntry?fmtPrice(row.smartEntry.stop):'—'} · TP ${row.smartEntry?fmtPrice(row.smartEntry.target):'—'}</small></td>
 </tr>`).join('');
 body.querySelectorAll('[data-scan]').forEach(el=>el.onclick=()=>{selectAsset(el.dataset.scan);activateView('trade',{scroll:true})});
 // Smart entry card for selected coin
 const row=state.scan.find(r=>r.symbol===state.selected);
 const se=$('smartEntryBody');
 if(se&&row){
  const c=row.confirmation,check=(ok,label)=>`<li class="${ok?'ok':'no'}">${ok?'✅':'⬜'} ${label}</li>`;
  se.innerHTML=`<div class="aiscore"><b>${row.confidence}%</b><span>${coinOf(row.symbol).short} · ${ar?'ثقة الذكاء الاصطناعي':'AI Confidence'} · ${trendLabel(row.trend)}</span></div>
   <ul class="confirmcheck">${check(c.rsiOk,'RSI '+(c.rsi===null?'—':c.rsi.toFixed(1))+' (42–72)')}${check(c.emaOk,'EMA20 > EMA50')}${check(c.macdOk,'MACD > 0')}</ul>
   ${row.smartEntry?`<div class="dashgrid statsgrid">
    <div class="dashbox"><label>${ar?'دخول ذكي':'SMART ENTRY'}</label><b>${fmtPrice(row.smartEntry.entry)}</b><small>${ar?'تراجع':'pullback'} ${row.smartEntry.pullbackPct}%</small></div>
    <div class="dashbox"><label>STOP LOSS</label><b>${fmtPrice(row.smartEntry.stop)}</b><small>-${row.smartEntry.stopLossPct}%</small></div>
    <div class="dashbox"><label>TAKE PROFIT</label><b>${fmtPrice(row.smartEntry.target)}</b><small>+${row.smartEntry.takeProfitPct}%</small></div>
    <div class="dashbox"><label>RISK / REWARD</label><b>1 : ${row.smartEntry.riskReward??'—'}</b><small>${ar?'تجريبي فقط':'paper only'}</small></div>
   </div>`:''}
   <p class="muted">EMA200 ${row.ema200?fmtPrice(row.ema200):'—'} · ADX ${row.regime&&row.regime.adx!==null?row.regime.adx.toFixed(1):'—'} · ATR ${row.regime&&row.regime.atrPct!==null?row.regime.atrPct.toFixed(2)+'%':'—'} · BB %B ${row.regime&&row.regime.bb?row.regime.bb.percentB.toFixed(2):'—'} · Vol× ${row.regime&&row.regime.volumeRatio!==null?row.regime.volumeRatio.toFixed(2):'—'} · ${esc(row.regime?row.regime.regime:'')}</p><p class="disclaimer">${ar?'الثقة نتيجة مؤشرات، ماشي ضمان للربح. اختبر في Demo وBacktesting قبل أي فلوس حقيقية.':'AI Confidence is an indicator score, not a profit guarantee. Test in Demo and Backtesting before any real money.'}</p>`;
 }
 // Engine settings sync (do not fight the user while typing)
 const setIf=(id,v)=>{const el=$(id);if(el&&document.activeElement!==el)el.value=v};
 setIf('engineLeverage',state.robot.leverage||1);
 setIf('engineCooldown',state.robot.cooldownMin||15);
 setIf('engineMaxPositions',state.robot.maxPositions);
 setIf('engineSizingMode',state.robot.sizingMode||'fixed');
 setIf('engineAmount',state.robot.amount);
 setIf('engineSizePct',state.robot.sizePct||2);
 setIf('engineStopLoss',state.robot.stopLoss);
 setIf('engineTakeProfit',state.robot.takeProfit);
 const dca=$('engineDca');if(dca&&document.activeElement!==dca)dca.checked=Boolean(state.robot.dcaEnabled);
 setIf('engineTrailingPct',state.robot.trailingStopPct||1.5);setIf('engineMaxDrawdown',state.robot.maxDrawdownPct||10);
 setIf('engineDailyLimit',state.robot.dailyTradeLimit||5);setIf('engineMinRR',state.robot.minRiskReward||1.5);
 const etr=$('engineTrailing');if(etr&&document.activeElement!==etr)etr.checked=Boolean(state.robot.trailingStopEnabled);
 const levPrev=$('leveragePreview');
 if(levPrev){
  const amt=+$('amount').value||0,lev=+$('tradeLeverage').value||1;
  levPrev.textContent=ar?`هامش ${fmt(amt)} ×${lev} = مركز ${fmt(amt*lev)} · تجريبي، الخسارة محدودة في الهامش`
   :`Margin ${fmt(amt)} ×${lev} = ${fmt(amt*lev)} position · paper, loss capped at margin`;
 }
}
function readEngineSettings(){
 const clamp=(v,lo,hi,d)=>Number.isFinite(+v)?Math.min(hi,Math.max(lo,+v)):d;
 if($('engineLeverage'))state.robot.leverage=Math.round(clamp($('engineLeverage').value,1,5,1));
 if($('engineCooldown'))state.robot.cooldownMin=Math.round(clamp($('engineCooldown').value,15,30,15));
 if($('engineMaxPositions'))state.robot.maxPositions=Math.round(clamp($('engineMaxPositions').value,1,8,1));
 if($('engineSizingMode'))state.robot.sizingMode=$('engineSizingMode').value==='percent'?'percent':'fixed';
 if($('engineAmount'))state.robot.amount=clamp($('engineAmount').value,10,100000,100);
 if($('engineSizePct'))state.robot.sizePct=clamp($('engineSizePct').value,0.1,100,2);
 if($('engineStopLoss'))state.robot.stopLoss=clamp($('engineStopLoss').value,0.1,90,2);
 if($('engineTakeProfit'))state.robot.takeProfit=clamp($('engineTakeProfit').value,0.1,500,4);
 if($('engineDca'))state.robot.dcaEnabled=Boolean($('engineDca').checked);
 if($('engineTrailing'))state.robot.trailingStopEnabled=Boolean($('engineTrailing').checked);
 if($('engineTrailingPct'))state.robot.trailingStopPct=clamp($('engineTrailingPct').value,0.1,50,1.5);
 if($('engineMaxDrawdown'))state.robot.maxDrawdownPct=clamp($('engineMaxDrawdown').value,0.5,90,10);
 if($('engineDailyLimit'))state.robot.dailyTradeLimit=Math.round(clamp($('engineDailyLimit').value,1,100,5));
 if($('engineMinRR'))state.robot.minRiskReward=clamp($('engineMinRR').value,0,10,1.5);
}


// ---- V67: AI ensemble, optimizer, heatmap, correlation, whale alerts, QEX, NFTs ----
function defaultEnsembleWeights(){return{rsi:.16,ema:.20,macd:.16,bollinger:.12,adx:.12,volume:.10,momentum:.14}}
function normalizeEnsembleWeights(weights){
 const keys=['rsi','ema','macd','bollinger','adx','volume','momentum'];
 const src=weights&&typeof weights==='object'?weights:defaultEnsembleWeights();
 const raw=keys.map(k=>Math.max(0,Number.isFinite(+src[k])?+src[k]:0));
 const sum=raw.reduce((x,y)=>x+y,0);
 if(!(sum>0))return defaultEnsembleWeights();
 const out={};keys.forEach((k,i)=>{out[k]=Math.round(raw[i]/sum*10000)/10000});
 return out;
}
function indicatorVotes(closes,volumes,ohlc){
 const a=(closes||[]).filter(Number.isFinite);
 if(a.length<55)return[];
 const analysis=aiAnalysis(a,volumes||[]);
 const comp={};if(analysis)for(const c of analysis.components)comp[c.key]=c.score;
 const bb=bollingerBands(a);
 const bbScore=bb?clampScore((0.5-bb.percentB)*170):0;
 const trend=trendDetection(a);
 const ad=ohlc&&ohlc.length?adx(ohlc):null;
 const dir=trend.trend==='bullish'?1:trend.trend==='bearish'?-1:0;
 const adxScore=ad===null?0:clampScore(dir*Math.min(ad,50)*2);
 const rows=[
  ['rsi','RSI',comp.rsi||0],['ema','EMA trend',comp.ema||0],['macd','MACD',comp.macd||0],
  ['bollinger','Bollinger %B',bbScore],['adx','ADX trend',adxScore],
  ['volume','Volume',comp.volume||0],['momentum','Momentum',comp.momentum||0]
 ];
 return rows.map(r=>({key:r[0],label:r[1],score:clampScore(r[2]),vote:r[2]>=10?1:r[2]<=-10?-1:0}));
}
function ensembleSignal(closes,volumes,ohlc,weights){
 const votes=indicatorVotes(closes,volumes,ohlc);
 if(!votes.length)return null;
 const w=normalizeEnsembleWeights(weights);
 let score=0,agreeWeight=0,totalWeight=0;
 const sign=votes.reduce((sum,v)=>sum+v.score*(w[v.key]||0),0)>=0?1:-1;
 for(const v of votes){
  v.weight=w[v.key]||0;score+=v.score*v.weight;totalWeight+=v.weight;
  if(v.vote===sign)agreeWeight+=v.weight;
 }
 score=clampScore(score);
 return{score,verdict:score>=20?'bullish':score<=-20?'bearish':'neutral',
  agreement:totalWeight?Math.round(agreeWeight/totalWeight*100):0,votes,weights:w};
}
function learnEnsembleWeights(closes,volumes,ohlc,opts){
 const a=(closes||[]).filter(Number.isFinite),v=volumes||[],o=ohlc||[];
 const horizon=Math.max(1,Math.round((opts&&opts.horizon)||5));
 const step=Math.max(1,Math.round((opts&&opts.step)||2));
 const keys=['rsi','ema','macd','bollinger','adx','volume','momentum'];
 const acc={};for(const k of keys)acc[k]={samples:0,hits:0,signedReturn:0};
 let bars=0;
 for(let i=55;i+horizon<a.length;i+=step){
  const votes=indicatorVotes(a.slice(0,i+1),v.slice(0,i+1),o.slice(0,i+1));
  if(!votes.length||!(a[i]>0))continue;
  const fwd=(a[i+horizon]-a[i])/a[i]*100;bars++;
  for(const vote of votes){
   if(vote.vote===0)continue;
   const s=acc[vote.key];s.samples++;s.signedReturn+=vote.vote*fwd;
   if(vote.vote*fwd>0)s.hits++;
  }
 }
 const raw={},stats={};
 for(const k of keys){
  const s=acc[k],avg=s.samples?s.signedReturn/s.samples:0;
  raw[k]=Math.exp(Math.max(-1,Math.min(1,avg)));
  stats[k]={samples:s.samples,hitRate:s.samples?Math.round(s.hits/s.samples*1000)/10:null,
   avgSignedReturnPct:Math.round(avg*1000)/1000};
 }
 const weights=normalizeEnsembleWeights(raw);
 for(const k of keys)stats[k].weight=weights[k];
 return{weights,stats,samples:bars,horizon};
}
function optimizeStrategy(closes,baseSettings,opts){
 const o=opts||{},a=(closes||[]).filter(Number.isFinite);
 const slGrid=o.stopLossGrid||[1,1.5,2,3],tpGrid=o.takeProfitGrid||[2,4,6,8],cdGrid=o.cooldownGrid||[15,20,30];
 const candleMinutes=Math.max(1,+o.candleMinutes||60);
 const results=[];
 for(const stopLoss of slGrid)for(const takeProfit of tpGrid)for(const cooldownMin of cdGrid){
  const settings={...(baseSettings||{}),stopLoss,takeProfit,cooldownMin,emergencyStop:false};
  const res=runBacktest(a,settings,o.startingBalance||10000,
   {feePct:+o.feePct||0,slippagePct:+o.slippagePct||0,cooldownBars:Math.ceil(cooldownMin/candleMinutes)});
  const objective=res.closedTrades===0?-999:Math.round((res.totalPnlPct-0.35*res.maxDrawdownPct+Math.min(res.closedTrades,10)*0.05)*100)/100;
  results.push({stopLoss,takeProfit,cooldownMin,objective,totalPnl:res.totalPnl,totalPnlPct:res.totalPnlPct,
   winRate:res.winRate,profitFactor:res.profitFactor,maxDrawdownPct:res.maxDrawdownPct,
   expectancy:res.expectancy,sharpe:res.sharpe,closedTrades:res.closedTrades,finalValue:res.finalValue});
 }
 results.sort((x,y)=>y.objective-x.objective);
 return{tested:results.length,best:results[0]||null,results:results.slice(0,10),
  objective:'total P/L % − 0.35 × max drawdown % + small closed-trades bonus; zero-trade combos rank last'};
}
function correlationMatrix(seriesBy){
 const symbols=Object.keys(seriesBy||{}).filter(s=>Array.isArray(seriesBy[s])&&seriesBy[s].length>10);
 if(symbols.length<2)return{symbols,matrix:[],samples:0};
 const len=Math.min(...symbols.map(s=>seriesBy[s].length));
 const rets=symbols.map(s=>{
  const a=seriesBy[s].slice(-len),out=[];
  for(let i=1;i<a.length;i++)out.push(a[i-1]>0?a[i]/a[i-1]-1:0);
  return out;
 });
 const pearson=(x,y)=>{
  const n=Math.min(x.length,y.length);if(n<3)return null;
  const mx=x.slice(0,n).reduce((p,q)=>p+q,0)/n,my=y.slice(0,n).reduce((p,q)=>p+q,0)/n;
  let num=0,dx=0,dy=0;
  for(let i=0;i<n;i++){num+=(x[i]-mx)*(y[i]-my);dx+=(x[i]-mx)**2;dy+=(y[i]-my)**2}
  return dx>0&&dy>0?Math.round(num/Math.sqrt(dx*dy)*100)/100:null;
 };
 return{symbols,samples:len-1,matrix:symbols.map((s,i)=>symbols.map((t,j)=>i===j?1:pearson(rets[i],rets[j])))};
}
function heatBucket(heat){
 return heat>=0.6?'strong-up':heat>=0.15?'up':heat<=-0.6?'strong-down':heat<=-0.15?'down':'flat';
}
function portfolioHeatmap(input){
 const inp=input||{},symbols=inp.symbols||[],units=inp.units||{},entries=inp.entries||{},
  prices=inp.prices||{},changes=inp.changes||{},margins=inp.margins||{};
 const tiles=[{symbol:'CASH',label:'Cash',exposure:Math.max(0,+inp.cash||0),pnl:0,pnlPct:0,change:0,heat:0}];
 for(const s of symbols){
  const qty=+units[s]||0;if(!(qty>0))continue;
  const price=+prices[s]||+entries[s]||0,entry=+entries[s]||0;
  const margin=+margins[s]>0?+margins[s]:entry*qty;
  const pnl=(price-entry)*qty,exposure=Math.max(0,margin+pnl);
  const pnlPct=margin>0?pnl/margin*100:0;
  tiles.push({symbol:s,label:s.replace('USDT',''),exposure,pnl,pnlPct,change:+changes[s]||0,
   heat:Math.max(-1,Math.min(1,pnlPct/10))});
 }
 const total=tiles.reduce((sum,t)=>sum+t.exposure,0);
 for(const t of tiles){t.weightPct=total>0?Math.round(t.exposure/total*1000)/10:0;t.bucket=heatBucket(t.heat)}
 return tiles.sort((x,y)=>y.exposure-x.exposure);
}
function marketHeatmap(rows){
 return (rows||[]).map(r=>{
  const heat=Math.max(-1,Math.min(1,(+r.change||0)/6+((+r.score||0)/250)));
  return{symbol:r.symbol,label:String(r.symbol||'').replace('USDT',''),change:+r.change||0,
   score:r.score===undefined?null:r.score,heat,bucket:heatBucket(heat)};
 }).sort((x,y)=>y.heat-x.heat);
}
function whaleTradeAlert(trade,recentTrades,opts){
 const o=opts||{},threshold=Math.max(1,+o.whaleThresholdUsd||50000);
 const multiplier=Math.max(1,+o.whaleMultiplier||8);
 const notional=trade&&+trade.price>0&&+trade.qty>0?+trade.price*+trade.qty:0;
 const notionals=(recentTrades||[]).map(t=>+t.price*+t.qty).filter(n=>Number.isFinite(n)&&n>0).sort((x,y)=>x-y);
 const median=notionals.length?notionals[Math.floor(notionals.length/2)]:0;
 const ratio=median>0?notional/median:0;
 const byThreshold=notional>=threshold;
 const byMedian=median>0&&ratio>=multiplier&&notional>=threshold*0.2;
 return{isWhale:byThreshold||byMedian,notional,medianNotional:median,
  ratio:Math.round(ratio*10)/10,threshold,multiplier,
  reason:byThreshold?'notional above threshold':byMedian?'notional far above median trade':'normal size'};
}
function volumeSpike(candles){
 const c=(candles||[]).filter(x=>x&&Number.isFinite(x.v));
 if(c.length<21)return{ratio:null,isSpike:false,lastVolume:null,avgVolume:null};
 const last=c[c.length-1].v,prior=c.slice(-21,-1);
 const avg=prior.reduce((sum,x)=>sum+x.v,0)/prior.length;
 const ratio=avg>0?last/avg:null;
 return{ratio:ratio===null?null:Math.round(ratio*100)/100,isSpike:ratio!==null&&ratio>=2.5,
  lastVolume:last,avgVolume:avg};
}
function qexAwards(trades,awardedIds){
 const done=new Set(awardedIds||[]),awards=[];
 for(const t of trades||[]){
  if(!t||!t.id)continue;
  if(t.side==='SELL'&&Number.isFinite(+t.pnl)&&!done.has('close:'+t.id)){
   awards.push({id:'close:'+t.id,points:+t.pnl>0?25:10,symbol:t.s,
    reason:+t.pnl>0?'Winning paper trade closed':'Paper trade closed'});
  }
  const hasJournal=Boolean((t.note&&String(t.note).trim())||(Array.isArray(t.tags)&&t.tags.length));
  if(hasJournal&&!done.has('journal:'+t.id)){
   awards.push({id:'journal:'+t.id,points:5,symbol:t.s,reason:'Journal note / tags'});
  }
 }
 return{awards,total:awards.reduce((sum,x)=>sum+x.points,0)};
}
function nftHash(id,salt){
 let h=(2166136261^(+id||0))>>>0;const s=String(salt||'')+':'+id;
 for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}
 h^=h>>>16;h=Math.imul(h,2246822519)>>>0;h^=h>>>13;return h>>>0;
}
function nftRarity(id){
 const n=Math.max(1,Math.min(777,Math.round(+id)||1));
 const mine=nftHash(n,'rarity');let rank=1;
 for(let i=1;i<=777;i++)if(i!==n&&nftHash(i,'rarity')<mine)rank++;
 return rank<=15?'legendary':rank<=93?'epic':rank<=311?'rare':'common';
}
function nftMintCost(rarity){
 return rarity==='legendary'?777:rarity==='epic'?300:rarity==='rare'?120:50;
}
function nftTraits(id){
 const n=Math.max(1,Math.min(777,Math.round(+id)||1));
 const pick=(salt,list)=>list[nftHash(n,salt)%list.length];
 const rarity=nftRarity(n);
 const backgrounds=[['Midnight Garage','#0b1e33','#123a5c'],['Neon Workshop','#160b2e','#3b1163'],['Sunset Bay','#2e1408','#7a3410'],['Emerald Pit','#06231a','#0d5c3f'],['Crimson Dyno','#2b0710','#71142c'],['Arctic Lift','#0a2436','#2a6b8a'],['Golden Hour','#2b2105','#8a6d1c'],['Void Circuit','#05070d','#1d2b45']];
 const bodies=[['Steel Blue','#38e1ff','#166b8a'],['Lime Racer','#a7f36b','#3f7a1e'],['Solar Orange','#ffb14e','#9a5410'],['Violet Bot','#c39bff','#5b2ea6'],['Crimson Mech','#ff7a8a','#8a1f33'],['Gold Plated','#ffd968','#9a7414'],['Mint Tech','#6bf2c8','#177a5c'],['Carbon Black','#9fb4c8','#33465c']];
 const bg=pick('bg',backgrounds),body=pick('body',bodies);
 const traits={
  background:bg[0],body:body[0],
  visor:pick('visor',['Cyan Visor','Amber Visor','Magenta Visor','Green HUD','White Scanner']),
  tool:pick('tool',['Torque Wrench','OBD Scanner','Impact Drill','Multimeter','Turbo Wrench','Diagnostic Tablet','Welder','Socket Set']),
  accessory:pick('acc',['Antenna','Cap','Headphones','Shoulder Light','Backpack ECU','None']),
  eyes:pick('eyes',['Round','Happy Arc','Focused','Star','Sleepy']),
  aura:rarity==='legendary'?'Golden Aura':rarity==='epic'?'Plasma Aura':rarity==='rare'?'Spark Ring':'None'
 };
 const rarityPower={common:40,rare:60,epic:80,legendary:95}[rarity];
 const power=Math.min(100,rarityPower+(nftHash(n,'power')%11)-5);
 return{id:n,name:'Robot Mechanic #'+n,rarity,traits,power,
  colors:{bg1:bg[1],bg2:bg[2],body:body[1],bodyDark:body[2]},mintCost:nftMintCost(rarity)};
}
function nftSvg(id){
 const t=nftTraits(id),c=t.colors,g='g'+t.id;
 const toolIcon={'Torque Wrench':'🔧','OBD Scanner':'📟','Impact Drill':'🪛','Multimeter':'🎛','Turbo Wrench':'⚙','Diagnostic Tablet':'💻','Welder':'✨','Socket Set':'🧰'}[t.traits.tool]||'🔧';
 const aura=t.rarity==='legendary'?'<circle cx="100" cy="96" r="78" fill="none" stroke="#ffd968" stroke-width="5" opacity="0.9"/><circle cx="100" cy="96" r="88" fill="none" stroke="#ffd968" stroke-width="2" opacity="0.45"/>':
  t.rarity==='epic'?'<circle cx="100" cy="96" r="80" fill="none" stroke="#c39bff" stroke-width="4" opacity="0.8"/>':
  t.rarity==='rare'?'<circle cx="100" cy="96" r="80" fill="none" stroke="#38e1ff" stroke-width="2" stroke-dasharray="6 7" opacity="0.8"/>':'';
 const eyes=t.traits.eyes==='Happy Arc'?'<path d="M72 82 Q82 72 92 82" stroke="#0b1e33" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M108 82 Q118 72 128 82" stroke="#0b1e33" stroke-width="6" fill="none" stroke-linecap="round"/>':
  t.traits.eyes==='Star'?'<text x="82" y="90" font-size="24" text-anchor="middle">★</text><text x="118" y="90" font-size="24" text-anchor="middle">★</text>':
  '<circle cx="82" cy="82" r="8" fill="#0b1e33"/><circle cx="118" cy="82" r="8" fill="#0b1e33"/><circle cx="85" cy="79" r="2.6" fill="#fff"/><circle cx="121" cy="79" r="2.6" fill="#fff"/>';
 const accessory=t.traits.accessory==='Cap'?'<path d="M58 48 Q100 22 142 48 L142 56 L58 56 Z" fill="#ff7a8a"/>':
  t.traits.accessory==='Headphones'?'<path d="M52 82 Q52 38 100 38 Q148 38 148 82" stroke="#ffd968" stroke-width="8" fill="none"/><rect x="42" y="76" width="18" height="30" rx="8" fill="#ffd968"/><rect x="140" y="76" width="18" height="30" rx="8" fill="#ffd968"/>':
  t.traits.accessory==='Antenna'?'<line x1="100" y1="42" x2="100" y2="18" stroke="'+c.body+'" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="15" r="7" fill="#ffd968"/>':'';
 return '<svg viewBox="0 0 200 200" role="img" aria-label="'+t.name+'" xmlns="http://www.w3.org/2000/svg">'
  +'<defs><linearGradient id="'+g+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+c.bg1+'"/><stop offset="1" stop-color="'+c.bg2+'"/></linearGradient></defs>'
  +'<rect width="200" height="200" fill="url(#'+g+')"/>'+aura
  +'<circle cx="34" cy="34" r="2.5" fill="#ffffff" opacity="0.7"/><circle cx="166" cy="28" r="2" fill="#ffffff" opacity="0.6"/><circle cx="178" cy="150" r="2.5" fill="#ffffff" opacity="0.5"/>'
  +accessory
  +'<rect x="54" y="42" width="92" height="76" rx="24" fill="'+c.body+'"/>'
  +'<rect x="64" y="58" width="72" height="44" rx="18" fill="#eaf7ff"/>'+eyes
  +'<rect x="84" y="104" width="32" height="6" rx="3" fill="#0b1e33" opacity="0.75"/>'
  +'<rect x="66" y="122" width="68" height="52" rx="16" fill="'+c.bodyDark+'"/>'
  +'<circle cx="100" cy="142" r="13" fill="#eaf7ff"/><path d="M100 142 L108 134" stroke="#0b1e33" stroke-width="3" stroke-linecap="round"/>'
  +'<rect x="82" y="160" width="36" height="7" rx="3.5" fill="#ffd968"/>'
  +'<path d="M66 132 Q40 146 42 168" stroke="'+c.body+'" stroke-width="13" fill="none" stroke-linecap="round"/>'
  +'<path d="M134 132 Q160 142 158 160" stroke="'+c.body+'" stroke-width="13" fill="none" stroke-linecap="round"/>'
  +'<text x="158" y="176" font-size="30" text-anchor="middle">'+toolIcon+'</text>'
  +'<text x="16" y="190" font-size="13" font-weight="700" fill="#ffffff" opacity="0.9">#'+t.id+'</text>'
  +'</svg>';
}
function nftPickMint(ownedIds,randValue){
 const owned=new Set((ownedIds||[]).map(Number));
 const free=[];for(let i=1;i<=777;i++)if(!owned.has(i))free.push(i);
 if(!free.length)return null;
 const r=Math.min(0.999999,Math.max(0,Number.isFinite(+randValue)?+randValue:0));
 return free[Math.floor(r*free.length)];
}
function roadmapProgress(phases){
 const list=phases||[];if(!list.length)return 0;
 const score=list.reduce((sum,p)=>sum+(p.status==='done'?1:p.status==='current'?0.5:0),0);
 return Math.round(score/list.length*100);
}

let nftGalleryLimit=60,nftModalId=null;
function renderEnsemble(){
 const body=$('ensembleBody');if(!body)return;
 const ohlc=state.ohlcBy[state.selected]||[];
 const ens=ensembleSignal(ohlc.map(x=>x.c),ohlc.map(x=>x.v),ohlc,state.lab.ensembleWeights);
 const ar=document.documentElement.lang==='ar';
 if(!ens){$('ensembleScore').textContent='—';return}
 $('ensembleScore').textContent=(ens.score>0?'+':'')+ens.score;
 $('ensembleScore').style.color=ens.verdict==='bullish'?'#a7f36b':ens.verdict==='bearish'?'#ff8995':'#ecd98f';
 $('ensembleVerdict').textContent=ens.verdict.toUpperCase()+' · '+ens.agreement+'% '+(ar?'اتفاق':'agreement');
 const learned=state.lab.ensembleWeights&&state.lab.ensembleSamples>0;
 $('ensembleMeta').textContent=coinOf(state.selected).short+' · '+(learned
  ?(ar?'أوزان متعلمة من ':'weights learned from ')+state.lab.ensembleSamples+(ar?' شمعة':' bars')
  :(ar?'أوزان افتراضية — اضغط تعلّم':'default weights — press Learn'));
 const stats=state.lab.ensembleStats||{};
 body.innerHTML=ens.votes.map(v=>`<tr><td><b>${esc(v.label)}</b></td>
  <td>${v.vote>0?'🟢 BUY':v.vote<0?'🔴 SELL':'⚪ HOLD'}</td>
  <td><b style="color:${v.score>=0?'#a7f36b':'#ff8995'}">${v.score>0?'+':''}${v.score}</b></td>
  <td>${Math.round(v.weight*100)}%</td>
  <td>${stats[v.key]&&stats[v.key].hitRate!==null&&stats[v.key].hitRate!==undefined?stats[v.key].hitRate+'% ('+stats[v.key].samples+')':'—'}</td></tr>`).join('');
}
function renderHeatmaps(){
 const pf=$('portfolioHeatmap'),mk=$('marketHeatmap');if(!pf||!mk)return;
 const tiles=portfolioHeatmap({cash:state.cash,units:state.units,entries:state.entries,prices:state.prices,changes:state.changes,margins:state.margins,symbols:SYMBOLS});
 pf.innerHTML=tiles.map(t=>`<div class="heattile ${t.bucket}" style="flex-grow:${Math.max(1,t.weightPct)}" title="${esc(t.label)} ${t.weightPct}%"><b>${esc(t.label)}</b><span>${t.weightPct}%</span><small>${t.symbol==='CASH'?fmt(t.exposure):(t.pnl>=0?'+':'−')+fmt(Math.abs(t.pnl))+' · '+t.pnlPct.toFixed(1)+'%'}</small></div>`).join('');
 const rows=marketHeatmap((state.scan&&state.scan.length?state.scan:COINS.map(c=>({symbol:c.s,change:state.changes[c.s]||0,score:null})))
  .map(r=>({symbol:r.symbol,change:r.change,score:r.score})));
 mk.innerHTML=rows.map(t=>`<button type="button" class="heattile ${t.bucket}" data-heat="${t.symbol}"><b>${esc(t.label)}</b><span>${t.change>=0?'+':''}${t.change.toFixed(2)}%</span><small>AI ${t.score===null||t.score===undefined?'—':(t.score>0?'+':'')+t.score}</small></button>`).join('');
 mk.querySelectorAll('[data-heat]').forEach(el=>el.onclick=()=>{selectAsset(el.dataset.heat);activateView('trade',{scroll:true})});
}
function renderCorrelation(){
 const el=$('correlationMatrix');if(!el)return;
 const series={};for(const s of SYMBOLS)series[s]=state.candlesBy[s]||[];
 const res=correlationMatrix(series);
 if(!res.matrix.length){el.innerHTML='<p class="muted">Waiting for candle data…</p>';return}
 const meta=$('correlationMeta');if(meta)meta.textContent=res.samples+' returns · '+state.timeframe;
 const cell=v=>{
  if(v===null||v===undefined)return'<td>—</td>';
  const bg=v>=0?'rgba(74,222,128,'+(Math.abs(v)*0.55)+')':'rgba(255,122,138,'+(Math.abs(v)*0.55)+')';
  return `<td style="background:${bg}">${v.toFixed(2)}</td>`;
 };
 el.innerHTML='<table class="scannertable corrtable"><thead><tr><th></th>'+res.symbols.map(s=>'<th>'+coinOf(s).short+'</th>').join('')+'</tr></thead><tbody>'
  +res.symbols.map((s,i)=>'<tr><th>'+coinOf(s).short+'</th>'+res.matrix[i].map(cell).join('')+'</tr>').join('')
  +'</tbody></table><p class="muted">High positive correlation = coins move together; diversifying across them reduces risk less. Past correlation changes over time.</p>';
}
function renderWhaleAlerts(){
 const el=$('whaleList');if(!el)return;
 const spike=volumeSpike(state.ohlcBy[state.selected]||[]);
 const sp=$('volumeSpike');
 if(sp)sp.textContent='Vol ×'+(spike.ratio===null?'—':spike.ratio)+(spike.isSpike?' 🐋 SPIKE':'');
 const setIf=(id,v)=>{const x=$(id);if(x&&document.activeElement!==x)x.value=v};
 setIf('whaleThreshold',state.lab.whaleThresholdUsd);setIf('whaleMultiplier',state.lab.whaleMultiplier);
 el.innerHTML=state.whaleAlerts.length?sortByTimeDesc(state.whaleAlerts,t=>t.time).map(t=>
  `<li>🐋 <b>${esc(coinOf(t.symbol).short)} ${esc(t.side)}</b> ${fmt(t.notional)} @ ${fmtPrice(t.price)} · ×${t.ratio} median · <time class="ts" data-ts="${t.time}">${esc(relativeTime(t.time))}</time><small> ${esc(t.reason)}</small></li>`).join('')
  :'<li class="muted">No whale trades detected yet in this session. Lower the threshold to test.</li>';
}
function renderLab(){renderEnsemble();renderHeatmaps();renderCorrelation();renderWhaleAlerts()}
function renderQex(){
 const bal=$('qexBalance');if(!bal)return;
 const pending=qexAwards(state.trades,state.qex.awardedIds);
 bal.textContent=Number(state.qex.points||0).toLocaleString('en-US');
 $('qexPending').textContent=pending.total.toLocaleString('en-US');
 $('qexLifetime').textContent=Number(state.qex.lifetimeEarned||0).toLocaleString('en-US');
 $('qexSpent').textContent=Number(state.qex.lifetimeSpent||0).toLocaleString('en-US');
 const claim=$('claimQex');if(claim)claim.disabled=pending.total<=0;
 $('qexAwards').innerHTML=pending.awards.length?pending.awards.slice(0,20).map(x=>
  `<li>🪙 <b>+${x.points} QEX</b> · ${esc(x.reason)}${x.symbol?' · '+esc(coinOf(x.symbol).short):''}</li>`).join('')
  :'<li class="muted">No pending awards. Close a paper trade or write a journal note.</li>';
 const nb=$('nftQexBalance');if(nb)nb.textContent=Number(state.qex.points||0).toLocaleString('en-US');
}
function nftCardHtml(id){
 const t=nftTraits(id),owned=state.nfts.ownedIds.includes(id);
 return `<button type="button" class="nftcard rarity-${t.rarity}${owned?' owned':''}" data-nft="${id}">
  <span class="nftart">${nftSvg(id)}</span>
  <span class="nftmeta"><b>#${id}</b><em class="raritybadge ${t.rarity}">${t.rarity.toUpperCase()}</em></span>
  <small>Power ${t.power} · ${esc(t.traits.tool)}${owned?' · ★ OWNED':' · '+t.mintCost+' QEX'}</small></button>`;
}
function renderNfts(){
 const grid=$('nftGallery');if(!grid)return;
 const owned=state.nfts.ownedIds.length;
 $('nftMintedCount').textContent=owned+' / 777 minted';
 $('nftOwnedCount').textContent=owned+' / 777';
 const nb=$('nftQexBalance');if(nb)nb.textContent=Number(state.qex.points||0).toLocaleString('en-US');
 const filter=($('nftRarityFilter')||{}).value||'all';
 const search=(($('nftSearch')||{}).value||'').trim();
 let ids=[];for(let i=1;i<=777;i++)ids.push(i);
 if(search)ids=ids.filter(id=>String(id).includes(search));
 if(filter==='owned')ids=ids.filter(id=>state.nfts.ownedIds.includes(id));
 else if(filter!=='all')ids=ids.filter(id=>nftRarity(id)===filter);
 const shown=ids.slice(0,nftGalleryLimit);
 grid.innerHTML=shown.length?shown.map(nftCardHtml).join(''):'<p class="muted">No NFTs match this filter yet. Mint one above.</p>';
 $('nftGalleryMeta').textContent='Showing '+shown.length+' of '+ids.length+' · simulated, not on a blockchain';
 $('nftShowMore').disabled=shown.length>=ids.length;
 grid.querySelectorAll('[data-nft]').forEach(el=>el.onclick=()=>openNftModal(+el.dataset.nft));
}
function openNftModal(id){
 nftModalId=id;const t=nftTraits(id),owned=state.nfts.ownedIds.includes(id);
 $('nftModalArt').innerHTML=nftSvg(id);
 $('nftModalTitle').textContent=t.name+' · '+t.rarity.toUpperCase()+' · Power '+t.power;
 $('nftModalTraits').innerHTML='<table class="scannertable"><tbody>'
  +Object.entries(t.traits).map(([k,v])=>'<tr><td><b>'+esc(k)+'</b></td><td>'+esc(v)+'</td></tr>').join('')
  +'<tr><td><b>seed</b></td><td>deterministic · token #'+id+' / 777</td></tr></tbody></table>'
  +'<p class="muted">Simulated NFT — not on a blockchain, no sale, no monetary value.</p>';
 const btn=$('nftModalMint');
 btn.disabled=owned;
 btn.textContent=owned?'★ Owned by you':'Mint this NFT · '+t.mintCost+' QEX';
 $('nftModalMsg').textContent=owned&&state.nfts.mintedAt[id]?'Minted (simulated) '+fmtTimestamp(state.nfts.mintedAt[id]):'';
 $('nftModal').hidden=false;
}
async function mintNft(id,cost,msgEl){
 if(!syncAuthFromStorage()){msgEl.textContent='Login with email OTP first — your collection is saved to your account.';activateView('settings',{scroll:true});return false}
 if(state.nfts.ownedIds.includes(id)){msgEl.textContent='You already own #'+id+' (simulated).';return false}
 if((+state.qex.points||0)<cost){
  msgEl.textContent='Not enough QEX: need '+cost+', balance '+Math.floor(state.qex.points)+'. Claim pending QEX or close paper trades to earn more.';
  return false;
 }
 state.qex.points=Math.round((state.qex.points-cost)*100)/100;
 state.qex.lifetimeSpent=Math.round(((+state.qex.lifetimeSpent||0)+cost)*100)/100;
 state.nfts.ownedIds=[...state.nfts.ownedIds,id].sort((x,y)=>x-y);
 state.nfts.mintedAt={...state.nfts.mintedAt,[id]:Date.now()};
 renderQex();renderNfts();await savePortfolio();
 const t=nftTraits(id);
 msgEl.textContent='🎉 Minted (simulated) '+t.name+' · '+t.rarity.toUpperCase()+' for '+cost+' QEX. Not on a blockchain.';
 return true;
}
const learnBtn=$('learnEnsemble');
if(learnBtn)learnBtn.onclick=async()=>{
 learnBtn.disabled=true;$('ensembleMsg').textContent='Learning weights from 500 '+state.timeframe+' candles for '+coinOf(state.selected).short+'…';
 try{
  const r=await fetch('https://api.binance.com/api/v3/klines?symbol='+state.selected+'&interval='+state.timeframe+'&limit=500');
  if(!r.ok)throw Error('Market API unavailable');
  const klines=await r.json();
  const ohlc=klines.map(x=>({t:+x[0],o:+x[1],h:+x[2],l:+x[3],c:+x[4],v:+x[5]}));
  const learned=learnEnsembleWeights(ohlc.map(x=>x.c),ohlc.map(x=>x.v),ohlc,{horizon:5});
  state.lab.ensembleWeights=learned.weights;state.lab.ensembleStats=learned.stats;
  state.lab.ensembleSamples=learned.samples;state.lab.ensembleTrainedAt=Date.now();
  renderEnsemble();try{renderEngine()}catch(e){}
  if(syncAuthFromStorage())await savePortfolio();
  $('ensembleMsg').textContent='Weights learned from '+learned.samples+' bars (5-candle forward returns, in-sample). Saved to your account. Past fit can overfit — paper only.';
 }catch(e){$('ensembleMsg').textContent='Learn failed: '+e.message}
 finally{learnBtn.disabled=false}
};
const resetEnsBtn=$('resetEnsemble');
if(resetEnsBtn)resetEnsBtn.onclick=async()=>{
 state.lab.ensembleWeights=null;state.lab.ensembleStats=null;state.lab.ensembleSamples=0;state.lab.ensembleTrainedAt=0;
 renderEnsemble();try{renderEngine()}catch(e){}
 if(syncAuthFromStorage())await savePortfolio();
 $('ensembleMsg').textContent='Default ensemble weights restored.';
};
const optForm=$('optimizerForm');
if(optForm)optForm.onsubmit=async ev=>{
 ev.preventDefault();
 const symbol=$('optSymbol').value,tf=$('optTimeframe').value;
 $('runOptimizer').disabled=true;$('optimizerMsg').textContent='Fetching 500 '+tf+' candles and running 48 combos for '+symbol+'…';
 try{
  readRobotSettings();
  const r=await fetch('https://api.binance.com/api/v3/klines?symbol='+symbol+'&interval='+tf+'&limit=500');
  if(!r.ok)throw Error('Market API unavailable');
  const closes=(await r.json()).map(x=>+x[4]);
  const candleMinutes={'15m':15,'1h':60,'4h':240,'1d':1440}[tf]||60;
  const res=optimizeStrategy(closes,state.robot,{candleMinutes,
   feePct:+($('btFee')||{}).value||0,slippagePct:+($('btSlippage')||{}).value||0});
  state.optimizerBest=res.best;
  const signed=n=>(n>=0?'+':'−')+fmt(Math.abs(n));
  $('optimizerResults').innerHTML='<table class="scannertable"><thead><tr><th>#</th><th>SL / TP / COOLDOWN</th><th>OBJECTIVE</th><th>P/L</th><th>WIN%</th><th>MAX DD</th><th>CLOSED</th></tr></thead><tbody>'
   +res.results.map((x,i)=>`<tr${i===0?' class="scanrow selected"':''}><td>${i+1}</td><td>SL ${x.stopLoss}% · TP ${x.takeProfit}% · ${x.cooldownMin}m</td><td><b>${x.objective}</b></td><td>${signed(x.totalPnl)} (${x.totalPnlPct>=0?'+':''}${x.totalPnlPct.toFixed(2)}%)</td><td>${x.winRate===null?'—':x.winRate.toFixed(0)+'%'}</td><td>${x.maxDrawdownPct.toFixed(2)}%</td><td>${x.closedTrades}</td></tr>`).join('')
   +'</tbody></table><p class="muted">Objective: '+esc(res.objective)+'. In-sample grid search can overfit — validate on another timeframe/coin before applying.</p>';
  $('applyOptimizer').disabled=!res.best;
  $('optimizerMsg').textContent=res.best?('Best: SL '+res.best.stopLoss+'%, TP '+res.best.takeProfit+'%, cooldown '+res.best.cooldownMin+' min — objective '+res.best.objective+' over '+res.tested+' combos.'):'No results.';
 }catch(e){$('optimizerMsg').textContent='Optimizer failed: '+e.message}
 finally{$('runOptimizer').disabled=false}
};
const applyOptBtn=$('applyOptimizer');
if(applyOptBtn)applyOptBtn.onclick=async()=>{
 const b=state.optimizerBest;if(!b)return;
 state.robot.stopLoss=b.stopLoss;state.robot.takeProfit=b.takeProfit;state.robot.cooldownMin=b.cooldownMin;
 renderRobot();try{renderEngine()}catch(e){}
 if(syncAuthFromStorage())await savePortfolio();
 $('optimizerMsg').textContent='Applied to robot (paper): SL '+b.stopLoss+'%, TP '+b.takeProfit+'%, cooldown '+b.cooldownMin+' min.';
};
const whaleForm=$('whaleForm');
if(whaleForm)whaleForm.onsubmit=async ev=>{
 ev.preventDefault();
 state.lab.whaleThresholdUsd=Math.min(10000000,Math.max(1000,+$('whaleThreshold').value||50000));
 state.lab.whaleMultiplier=Math.min(50,Math.max(2,+$('whaleMultiplier').value||8));
 renderWhaleAlerts();
 if(syncAuthFromStorage())await savePortfolio();
 $('whaleMsg').textContent='Whale settings saved: alert at '+fmt(state.lab.whaleThresholdUsd)+' or ×'+state.lab.whaleMultiplier+' median trade.';
};
const claimBtn=$('claimQex');
if(claimBtn)claimBtn.onclick=async()=>{
 if(!syncAuthFromStorage()){$('qexMsg').textContent='Login with email OTP first — QEX is saved to your account.';activateView('settings',{scroll:true});return}
 const pending=qexAwards(state.trades,state.qex.awardedIds);
 if(!pending.total){$('qexMsg').textContent='No pending QEX to claim yet.';return}
 state.qex.points=Math.round(((+state.qex.points||0)+pending.total)*100)/100;
 state.qex.lifetimeEarned=Math.round(((+state.qex.lifetimeEarned||0)+pending.total)*100)/100;
 state.qex.awardedIds=[...new Set([...(state.qex.awardedIds||[]),...pending.awards.map(x=>x.id)])].slice(-200);
 renderQex();renderNfts();await savePortfolio();
 $('qexMsg').textContent='🪙 Claimed +'+pending.total+' QEX paper points. Balance '+Math.floor(state.qex.points)+' QEX.';
};
const goNft=$('goNftMint');
if(goNft)goNft.onclick=()=>{activateView('marketplace',{scroll:true});setTimeout(()=>{const el=$('nftPanel');if(el)el.scrollIntoView({behavior:'smooth'})},80)};
const mintRandomBtn=$('mintRandomNft');
if(mintRandomBtn)mintRandomBtn.onclick=async()=>{
 const id=nftPickMint(state.nfts.ownedIds,Math.random());
 if(id===null){$('nftMsg').textContent='Collection complete: 777 / 777 simulated NFTs owned.';return}
 if(await mintNft(id,100,$('nftMsg')))openNftModal(id);
};
const nftFilter=$('nftRarityFilter');
if(nftFilter)nftFilter.onchange=()=>{nftGalleryLimit=60;renderNfts()};
const nftSearch=$('nftSearch');
if(nftSearch)nftSearch.addEventListener('input',()=>{nftGalleryLimit=60;renderNfts()});
const nftMore=$('nftShowMore');
if(nftMore)nftMore.onclick=()=>{nftGalleryLimit+=60;renderNfts()};
const nftClose=$('nftModalClose');
if(nftClose)nftClose.onclick=()=>{$('nftModal').hidden=true};
const nftModalEl=$('nftModal');
if(nftModalEl)nftModalEl.addEventListener('click',e=>{if(e.target===nftModalEl)nftModalEl.hidden=true});
const nftModalMint=$('nftModalMint');
if(nftModalMint)nftModalMint.onclick=async()=>{
 if(nftModalId===null)return;
 if(await mintNft(nftModalId,nftTraits(nftModalId).mintCost,$('nftModalMsg')))openNftModal(nftModalId);
};
try{renderLab()}catch(e){}try{renderQex()}catch(e){}try{renderNfts()}catch(e){}


// ---- V67: 3Commas-style terminal, clock/session, time-sorted lists ----
function tradeTs(t){
 if(!t)return 0;
 const ts=Number(t.ts);
 if(Number.isFinite(ts)&&ts>0)return ts;
 const parsed=Date.parse(t.time||'');
 return Number.isFinite(parsed)?parsed:0;
}
function sortByTimeDesc(items,getTs){
 return [...(items||[])].map((item,i)=>({item,i,ts:Number(getTs(item))||0}))
  .sort((a,b)=>(b.ts-a.ts)||(a.i-b.i)).map(x=>x.item);
}
function relativeTime(ts,now,lang){
 const t=Number(ts);
 if(!Number.isFinite(t)||t<=0)return '';
 const ar=(lang||(typeof document!=='undefined'?document.documentElement.lang:'en'))==='ar';
 const diff=Math.max(0,(now||Date.now())-t);
 const sec=Math.floor(diff/1000);
 if(sec<10)return ar?'الآن':'just now';
 if(sec<60)return ar?`قبل ${sec} ثانية`:`${sec}s ago`;
 const min=Math.floor(sec/60);
 if(min<60)return ar?`قبل ${min} دقيقة`:`${min}m ago`;
 const hr=Math.floor(min/60);
 if(hr<24)return ar?`قبل ${hr} ساعة`:`${hr}h ago`;
 const day=Math.floor(hr/24);
 if(day<30)return ar?`قبل ${day} يوم`:`${day}d ago`;
 return fmtTimestamp(t);
}
function fmtTimestamp(ts){
 const t=Number(ts);
 if(!Number.isFinite(t)||t<=0)return '';
 const d=new Date(t),pad=n=>String(n).padStart(2,'0');
 return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
function parseRobotLogEntry(x){
 const m=/^(\d{10,})\|([\s\S]*)$/.exec(String(x??''));
 return m?{ts:Number(m[1]),text:m[2]}:{ts:0,text:String(x??'')};
}
function marketSessionAt(date){
 const d=date instanceof Date?date:new Date(date||Date.now());
 const h=d.getUTCHours()+d.getUTCMinutes()/60;
 if(h<8)return{key:'asia',labelEn:'Asia session',labelAr:'جلسة آسيا'};
 if(h<13.5)return{key:'europe',labelEn:'Europe session',labelAr:'جلسة أوروبا'};
 if(h<16.5)return{key:'europe-us',labelEn:'Europe + US session',labelAr:'جلسة أوروبا + أمريكا'};
 if(h<21)return{key:'us',labelEn:'US session',labelAr:'جلسة أمريكا'};
 return{key:'asia-pre',labelEn:'Asia pre-open',labelAr:'قبل افتتاح آسيا'};
}
function renderClock(){
 const now=new Date(),pad=n=>String(n).padStart(2,'0');
 const lc=$('localClock');if(lc)lc.textContent=`${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
 const ld=$('localDate');if(ld)ld.textContent=now.toLocaleDateString(document.documentElement.lang==='ar'?'ar-MA':'en-GB',{weekday:'short',day:'numeric',month:'short'});
 const uc=$('utcClock');if(uc)uc.textContent=`${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}:${pad(now.getUTCSeconds())}`;
 const ms=$('marketSession');
 if(ms){const s=marketSessionAt(now);ms.textContent=document.documentElement.lang==='ar'?s.labelAr:s.labelEn}
}
setInterval(renderClock,1000);renderClock();
setInterval(()=>{
 document.querySelectorAll('time.ts[data-ts]').forEach(el=>{
  const ts=Number(el.dataset.ts);if(ts>0)el.textContent=relativeTime(ts);
 });
},30000);
const VIEWS=['dashboard','market','trade','bots','engine','lab','assistant','builder','social','qex','roadmap','portfolio','journal','marketplace','news','settings'];
let currentView='dashboard';
function updateViewTitle(){
 const btn=document.querySelector(`.sidenavbtn[data-view-target="${currentView}"]`);
 const title=$('viewTitle');
 if(btn&&title)title.textContent=btn.textContent.trim();
}
function activateView(name,opts={}){
 if(!VIEWS.includes(name))name='dashboard';
 currentView=name;
 document.querySelectorAll('.viewpanel').forEach(el=>{el.hidden=el.dataset.view!==name});
 document.querySelectorAll('.sidenavbtn').forEach(b=>{
  const active=b.dataset.viewTarget===name;
  b.classList.toggle('active',active);
  b.setAttribute('aria-current',active?'page':'false');
 });
 updateViewTitle();
 try{localStorage.setItem('quant_view',name)}catch(e){}
 try{history.replaceState(null,'','#view='+name)}catch(e){}
 openMenu(false);
 if(opts.scroll)window.scrollTo({top:0,behavior:'smooth'});
 requestAnimationFrame(()=>{try{drawChart()}catch(e){}try{drawEquity()}catch(e){}try{drawAllocation()}catch(e){}});
}
document.querySelectorAll('.sidenavbtn').forEach(b=>b.onclick=()=>activateView(b.dataset.viewTarget,{scroll:true}));
(function initView(){
 let name='';
 const hash=location.hash.replace('#','');
 if(hash.startsWith('view='))name=hash.slice(5);
 else if(hash){const el=document.getElementById(hash);const v=el&&el.closest('.viewpanel');if(v)name=v.dataset.view}
 if(!VIEWS.includes(name)){try{name=localStorage.getItem('quant_view')||''}catch(e){}}
 activateView(VIEWS.includes(name)?name:'dashboard');
})();

// ---- V67 engine form wiring ----
const engineFormEl=$('engineForm');
if(engineFormEl)engineFormEl.onsubmit=async ev=>{
 ev.preventDefault();readEngineSettings();renderRobot();renderEngine();
 if(!syncAuthFromStorage()){$('engineMsg').textContent='Login with email OTP first — settings shown here only.';return}
 await savePortfolio();
 $('engineMsg').textContent='Engine discipline saved: x'+state.robot.leverage+' leverage, '+state.robot.cooldownMin+' min cooldown, max '+state.robot.maxPositions+' position(s), DCA '+(state.robot.dcaEnabled?'ON':'OFF')+' — paper only.';
};
['tradeLeverage','amount'].forEach(id=>{const el=$(id);if(el){const upd=()=>{try{renderEngine()}catch(e){}};el.addEventListener('input',upd);el.addEventListener('change',upd)}});
try{renderEngine()}catch(e){}

const emergencyBtn=$('emergencyStop');
if(emergencyBtn)emergencyBtn.onclick=async()=>{
 state.robot.emergencyStop=!state.robot.emergencyStop;
 if(state.robot.emergencyStop){state.robot.on=false;robotLogAdd('🛑 EMERGENCY STOP pressed — robot stopped, new entries blocked — PAPER');}
 else robotLogAdd('Emergency stop cleared by user — PAPER');
 renderRobot();if(auth.token)await savePortfolio();
};

// ---- V67: AI chat, strategy builder, social, badges, drawing tools, multi-account paper ----
function isArabicText(s){return /[\u0600-\u06FF]/.test(String(s||''))}
function aiChatAnswer(question,ctx){
 const q=String(question||'').toLowerCase(),ar=isArabicText(question)||(ctx&&ctx.lang==='ar');
 const c=ctx||{},prices=c.prices||{},changes=c.changes||{};
 const coinMatch=['BTC','ETH','SOL','BNB','XRP','ADA','DOGE','SHIB'].find(s=>q.includes(s.toLowerCase()));
 const sym=coinMatch?coinMatch+'USDT':(c.selected||'BTCUSDT'),short=sym.replace('USDT','');
 const price=prices[sym],chg=changes[sym];
 const money=v=>'$'+Number(v||0).toLocaleString('en-US',{maximumFractionDigits:2});
 if(/help|مساعدة|عاون|شنو تقدر/.test(q))return ar?'نقدر نجاوبك على: ثمن عملة (BTC, ETH…)، الإشارة، المحفظة، الروبوت، المخاطر، QEX، NFT والشارات. جرب: "شنو الإشارة دابا؟"':'I can answer about: coin prices (BTC, ETH…), the signal, your portfolio, the robot, risk, QEX, NFTs and badges. Try: "How is BTC doing?"';
 if(/robot|روبوت|بوت/.test(q)){const r=c.robot||{};return ar?`الروبوت ${r.on?'خدام ✅':'واقف ⏸'} · مبلغ الصفقة ${money(r.amount)} · وقف الخسارة ${r.stopLoss}% · جني الربح ${r.takeProfit}% · رافعة ×${r.leverage||1} (تجريبي).`:`Robot is ${r.on?'ON ✅':'OFF ⏸'} · amount ${money(r.amount)}/trade · stop-loss ${r.stopLoss}% · take-profit ${r.takeProfit}% · leverage ×${r.leverage||1} (paper).`}
 if(/portfolio|balance|محفظ|رصيد|فلوس/.test(q))return ar?`قيمة المحفظة الورقية: ${money(c.portfolioValue)} · نقد: ${money(c.cash)} · مراكز مفتوحة: ${c.openPositions||0} · الحساب: ${c.paperAccount||'Main'}.`:`Paper portfolio value: ${money(c.portfolioValue)} · cash ${money(c.cash)} · open positions ${c.openPositions||0} · account: ${c.paperAccount||'Main'}.`;
 if(/risk|مخاطر|خسارة/.test(q)){const r=c.risk||{};return ar?`المخاطر: ${r.riskPct}% في الصفقة · أقصى خسارة يومية ${money(r.maxDailyLoss)} ${r.maxDailyLossEnabled?'(الحارس خدام)':'(الحارس واقف)'}.`:`Risk: ${r.riskPct}% per trade · max daily loss ${money(r.maxDailyLoss)} ${r.maxDailyLossEnabled?'(guard ON)':'(guard OFF)'}.`}
 if(/qex|نقاط/.test(q))return ar?`عندك ${c.qexPoints||0} نقطة QEX (ورقية، بلا قيمة مالية).`:`You have ${c.qexPoints||0} QEX paper points (no monetary value).`;
 if(/nft/.test(q))return ar?`عندك ${c.nftCount||0} من 777 NFT تجريبي في السوق.`:`You own ${c.nftCount||0} of 777 simulated NFTs in the Marketplace.`;
 if(/badge|achievement|شارات|إنجاز/.test(q))return ar?`فتحت ${c.badgesUnlocked||0} من ${c.badgesTotal||0} شارة. شوف Social + Badges.`:`You unlocked ${c.badgesUnlocked||0} of ${c.badgesTotal||0} badges. See Social + Badges.`;
 if(/signal|إشارة|اتجاه|trend|buy|sell|شراء|بيع/.test(q))return ar?`إشارة ${short}: ${c.signal||'HOLD'} · RSI ${c.rsi==null?'—':Number(c.rsi).toFixed(1)} · الثمن ${price?money(price):'—'}. مؤشر تجريبي، ماشي نصيحة مالية.`:`${short} signal: ${c.signal||'HOLD'} · RSI ${c.rsi==null?'—':Number(c.rsi).toFixed(1)} · price ${price?money(price):'—'}. Experimental indicator, not financial advice.`;
 if(coinMatch||/price|ثمن|سعر|doing|كيف/.test(q))return ar?`${short}: ${price?money(price):'—'} (${chg==null?'—':(chg>=0?'+':'')+Number(chg).toFixed(2)+'%'} في 24 ساعة).`:`${short}: ${price?money(price):'—'} (${chg==null?'—':(chg>=0?'+':'')+Number(chg).toFixed(2)+'%'} in 24h).`;
 return ar?'ما فهمتش مزيان. جرب تسول على BTC، الإشارة، المحفظة، الروبوت أو QEX. (اكتب help)':'I did not catch that. Ask about BTC, the signal, portfolio, robot or QEX. (type help)';
}
function indicatorValue(name,closes){
 const a=closes||[];if(a.length<30)return null;
 if(name==='rsi')return rsi(a);
 if(name==='price')return a[a.length-1];
 if(name==='emaSpread'){const e20=ema(a,20),e50=ema(a,50);return e20&&e50?(e20-e50)/e50*100:null}
 if(name==='macd'){const m=macd(a);return m===null?null:m/a[a.length-1]*100}
 if(name==='change24'){const ref=a[Math.max(0,a.length-25)];return ref?(a[a.length-1]-ref)/ref*100:null}
 if(name==='momentum10'){const ref=a[a.length-11];return ref?(a[a.length-1]-ref)/ref*100:null}
 return null;
}
function evaluateStrategyBlocks(strategy,closes){
 const blocks=(strategy&&strategy.conditions)||[];
 const results=blocks.map(b=>{
  const v=indicatorValue(b.indicator,closes),target=Number(b.value);
  let ok=false;
  if(v!==null&&Number.isFinite(target)){ok=b.op==='<'?v<target:b.op==='>'?v>target:b.op==='<='?v<=target:b.op==='>='?v>=target:false}
  return{indicator:b.indicator,op:b.op,value:target,actual:v===null?null:Math.round(v*100)/100,ok};
 });
 return{matched:blocks.length>0&&results.every(r=>r.ok),action:(strategy&&strategy.action)||'ALERT',results};
}
function testStrategyBlocks(strategy,closes,opts){
 const a=closes||[],amount=(opts&&opts.amount)||1000;
 let cash=10000,units=0,entry=0,signals=0,closed=0,wins=0,pnlTotal=0;
 for(let i=50;i<a.length;i++){
  const ev=evaluateStrategyBlocks(strategy,a.slice(0,i+1));
  if(!ev.matched)continue;
  signals++;
  if(ev.action==='BUY'&&units===0&&cash>=amount){units=amount/a[i];entry=a[i];cash-=amount}
  else if(ev.action==='SELL'&&units>0){const pnl=units*a[i]-units*entry;cash+=units*a[i];pnlTotal+=pnl;closed++;if(pnl>0)wins++;units=0;entry=0}
 }
 const finalValue=cash+units*(a[a.length-1]||0);
 return{signals,closed,wins,winRate:closed?Math.round(wins/closed*1000)/10:null,finalValue:Math.round(finalValue*100)/100,pnl:Math.round((finalValue-10000)*100)/100,open:units>0};
}
function socialFeedFromLeaderboard(rows,following){
 const fol=new Set(following||[]);
 return [...(rows||[])].filter(r=>r&&r.username).map(r=>{
  const st=r.stats||{},pnl=Number(r.pnlPct)||0;
  const bits=[(pnl>=0?'+':'')+pnl.toFixed(2)+'% paper P/L'];
  if(st.closed)bits.push(st.closed+' closed trades');
  if(st.winRate!==null&&st.winRate!==undefined)bits.push(st.winRate+'% win rate');
  if(r.riskRating)bits.push(r.riskRating+' risk');
  return{username:r.username,pnlPct:pnl,riskRating:r.riskRating||'',following:fol.has(r.username),
   text:'📈 @'+r.username+' · '+bits.join(' · ')+' — paper trading, simulated.'};
 }).sort((a,b)=>(b.following-a.following)||(b.pnlPct-a.pnlPct));
}
function computeAchievements(input){
 const c=input||{},trades=c.trades||[];
 const closed=trades.filter(t=>t.side==='SELL'&&t.pnl!==null&&t.pnl!==undefined);
 const wins=closed.filter(t=>t.pnl>0).length;
 const robotTrades=trades.filter(t=>t.source==='robot').length;
 const notes=trades.filter(t=>(t.note&&t.note.trim())||(t.tags&&t.tags.length)).length;
 const defs=[
  {id:'first-trade',icon:'🎯',name:'First Trade',desc:'Make 1 paper trade',value:trades.length,target:1},
  {id:'trader-10',icon:'🔟',name:'Active Trader',desc:'Make 10 paper trades',value:trades.length,target:10},
  {id:'first-win',icon:'🏆',name:'First Win',desc:'Close 1 winning trade',value:wins,target:1},
  {id:'wins-5',icon:'🔥',name:'On Fire',desc:'Close 5 winning trades',value:wins,target:5},
  {id:'profit-10',icon:'💎',name:'+10% Club',desc:'Reach $11,000 paper value',value:Math.round(c.portfolioValue||0),target:11000},
  {id:'robot-pilot',icon:'🤖',name:'Robot Pilot',desc:'1 robot paper trade',value:robotTrades,target:1},
  {id:'journalist',icon:'📓',name:'Journalist',desc:'Add notes/tags to 3 trades',value:notes,target:3},
  {id:'qex-500',icon:'🪙',name:'QEX Collector',desc:'Earn 500 QEX lifetime',value:c.qexLifetime||0,target:500},
  {id:'nft-1',icon:'🎨',name:'NFT Collector',desc:'Mint 1 simulated NFT',value:c.nftCount||0,target:1},
  {id:'nft-7',icon:'👑',name:'NFT Royalty',desc:'Mint 7 simulated NFTs',value:c.nftCount||0,target:7},
  {id:'strategist',icon:'🧩',name:'Strategist',desc:'Save 1 builder strategy',value:c.strategyCount||0,target:1},
  {id:'social',icon:'👥',name:'Social Trader',desc:'Follow 3 traders',value:c.followingCount||0,target:3},
 ];
 return defs.map(d=>({...d,unlocked:d.value>=d.target,progress:Math.min(100,Math.round(d.value/d.target*100))}));
}
function drawingMeasure(d){
 const y1=Number(d&&d.y1),y2=Number(d&&d.y2);
 if(!y1||!Number.isFinite(y2))return{pct:0,abs:0};
 return{pct:(y2-y1)/y1*100,abs:y2-y1};
}
function paperAccountSnapshot(core){
 const c=core||{};
 return{cash:Number(c.cash)||0,units:{...(c.units||{})},entries:{...(c.entries||{})},margins:{...(c.margins||{})},leverageBy:{...(c.leverageBy||{})},
  trades:JSON.parse(JSON.stringify(c.trades||[])),equity:JSON.parse(JSON.stringify(c.equity||[])),peakValue:Number(c.peakValue)||10000};
}
function freshPaperSnapshot(){const syms=['BTCUSDT','ETHUSDT','SOLUSDT','BNBUSDT','XRPUSDT','ADAUSDT','DOGEUSDT','SHIBUSDT'];const z=()=>Object.fromEntries(syms.map(s=>[s,0]));return{cash:10000,units:z(),entries:z(),margins:z(),leverageBy:z(),trades:[],equity:[],peakValue:10000}}
function switchPaperAccount(accounts,activeId,targetId,currentCore){
 const list=(accounts||[]).map(a=>({...a}));
 const cur=list.find(a=>a.id===activeId),tgt=list.find(a=>a.id===targetId);
 if(!tgt||activeId===targetId)return{accounts:list,activeId,snapshot:null,switched:false};
 if(cur)cur.snapshot=paperAccountSnapshot(currentCore);
 return{accounts:list,activeId:targetId,snapshot:tgt.snapshot?paperAccountSnapshot(tgt.snapshot):freshPaperSnapshot(),switched:true};
}
// ---- V67 UI ----
function currentCore(){return{cash:state.cash,units:state.units,entries:state.entries,margins:state.margins,leverageBy:state.leverageBy,trades:state.trades,equity:state.equity,peakValue:state.peakValue}}
function applyCoreSnapshot(snap){
 const s=snap||freshPaperSnapshot();
 state.cash=s.cash;state.units={...zeroMap(),...s.units};state.entries={...zeroMap(),...s.entries};
 state.margins={...zeroMap(),...s.margins};state.leverageBy={...zeroMap(),...s.leverageBy};
 state.trades=s.trades||[];state.equity=s.equity||[];state.peakValue=s.peakValue||10000;state.robot.on=false;
}
function achievementsInput(){return{trades:state.trades,portfolioValue:portfolioValue(),qexLifetime:state.qex.lifetimeEarned,nftCount:state.nfts.ownedIds.length,strategyCount:state.v67.strategies.length,followingCount:state.v67.following.length}}
function renderBadges(){
 const grid=$('badgeGrid');if(!grid)return;
 const list=computeAchievements(achievementsInput());
 let changed=false;
 for(const b of list)if(b.unlocked&&!state.v67.achievements[b.id]){state.v67.achievements[b.id]=Date.now();changed=true}
 const unlocked=list.filter(b=>b.unlocked).length;
 const bc=$('badgeCount');if(bc)bc.textContent=unlocked+' / '+list.length;
 grid.innerHTML=list.map(b=>`<div class="badgecard${b.unlocked?' unlocked':''}"><span class="badgeicon">${b.icon}</span><b>${esc(b.name)}</b><small>${esc(b.desc)}</small><div class="badgebar"><span style="width:${b.progress}%"></span></div><small>${b.unlocked?'✅ Unlocked':b.value+' / '+b.target}</small></div>`).join('');
 if(changed&&auth.token)savePortfolio();
 return list;
}
function renderSocial(){
 const feed=$('socialFeed');if(!feed)return;
 const posts=socialFeedFromLeaderboard(leaderboardRows,state.v67.following);
 feed.innerHTML=posts.length?posts.map(p=>`<article class="socialpost"><div class="socialhead"><span class="avatarfallback">@</span><b>@${esc(p.username)}</b><span class="pill ${p.pnlPct>=0?'':'neutral'}">${p.pnlPct>=0?'+':''}${p.pnlPct.toFixed(2)}%</span><button type="button" class="followbtn" data-follow="${esc(p.username)}">${p.following?'★ Following':'☆ Follow'}</button></div><p>${esc(p.text)}</p><small class="muted">Generated from real paper stats · simulated · not financial advice</small></article>`).join('')
  :'<p class="muted">No leaderboard traders yet — opt in from your profile, or refresh.</p>';
 feed.querySelectorAll('[data-follow]').forEach(btn=>btn.onclick=async()=>{
  const u=btn.dataset.follow,i=state.v67.following.indexOf(u);
  if(i>=0)state.v67.following.splice(i,1);else state.v67.following.push(u);
  renderSocial();renderBadges();if(auth.token)await savePortfolio();
 });
}
function renderMultiAccounts(){
 const sel=$('paperAccountSelect'),cards=$('paperAccountCards');if(!sel||!cards)return;
 const cur=state.v67.paperAccounts.find(a=>a.id===state.v67.activePaperAccount);
 if(cur)cur.snapshot=paperAccountSnapshot(currentCore());
 sel.innerHTML=state.v67.paperAccounts.map(a=>`<option value="${esc(a.id)}"${a.id===state.v67.activePaperAccount?' selected':''}>${esc(a.name)}</option>`).join('');
 cards.innerHTML=state.v67.paperAccounts.map(a=>{
  const snap=a.snapshot||freshPaperSnapshot();
  const held=Object.values(snap.units||{}).filter(v=>v>0).length;
  return `<div class="dashbox${a.id===state.v67.activePaperAccount?' activeacct':''}"><label>${a.id===state.v67.activePaperAccount?'● ACTIVE':'PAPER ACCOUNT'}</label><b>${esc(a.name)}</b><small>Cash ${fmt(snap.cash)} · ${held} position(s) · ${(snap.trades||[]).length} trades</small></div>`;
 }).join('');
}
let builderDraft=[{indicator:'rsi',op:'<',value:35},{indicator:'emaSpread',op:'>',value:0}];
function renderBuilder(){
 const box=$('builderBlocks');if(!box)return;
 const inds=[['rsi','RSI'],['emaSpread','EMA20/50 spread %'],['macd','MACD %'],['change24','Change 24 bars %'],['momentum10','Momentum 10 %'],['price','Price']];
 box.innerHTML=builderDraft.map((b,i)=>`<div class="builderblock"><span class="blocktag">${i===0?'IF':'AND'}</span><select data-block="${i}" data-field="indicator">${inds.map(([v,l])=>`<option value="${v}"${b.indicator===v?' selected':''}>${l}</option>`).join('')}</select><select data-block="${i}" data-field="op">${['<','>','<=','>='].map(op=>`<option${b.op===op?' selected':''}>${op}</option>`).join('')}</select><input data-block="${i}" data-field="value" type="number" step="any" value="${b.value}"><button type="button" data-delblock="${i}" title="Remove block">✕</button></div>`).join('')
  +`<div class="builderblock actionblock"><span class="blocktag">THEN</span><b id="builderActionEcho">${esc(($('builderAction')||{}).value||'BUY')} (paper)</b></div>`;
 box.querySelectorAll('[data-block]').forEach(el=>el.onchange=()=>{const i=+el.dataset.block,f=el.dataset.field;builderDraft[i][f]=f==='value'?Number(el.value):el.value});
 box.querySelectorAll('[data-delblock]').forEach(btn=>btn.onclick=()=>{builderDraft.splice(+btn.dataset.delblock,1);if(!builderDraft.length)builderDraft=[{indicator:'rsi',op:'<',value:35}];renderBuilder()});
 const saved=$('savedStrategies');
 if(saved)saved.innerHTML=state.v67.strategies.length?state.v67.strategies.map((s,i)=>`<div class="savedstrat"><b>${esc(s.name)}</b><small>${esc(s.symbol)} · IF ${s.conditions.map(c=>esc(c.indicator+' '+c.op+' '+c.value)).join(' AND ')} THEN ${esc(s.action)}</small><button type="button" data-loadstrat="${i}">Load</button><button type="button" data-delstrat="${i}">Delete</button></div>`).join(''):'<p class="muted">No saved strategies yet.</p>';
 if(saved){saved.querySelectorAll('[data-loadstrat]').forEach(btn=>btn.onclick=()=>{const s=state.v67.strategies[+btn.dataset.loadstrat];$('builderName').value=s.name;$('builderSymbol').value=s.symbol;$('builderAction').value=s.action;builderDraft=JSON.parse(JSON.stringify(s.conditions));renderBuilder()});
 saved.querySelectorAll('[data-delstrat]').forEach(btn=>btn.onclick=async()=>{state.v67.strategies.splice(+btn.dataset.delstrat,1);renderBuilder();renderBadges();if(auth.token)await savePortfolio()});}
}
function builderStrategyFromForm(){return{name:($('builderName').value||'My strategy').slice(0,40),symbol:$('builderSymbol').value,action:$('builderAction').value,conditions:builderDraft.map(b=>({...b,value:Number(b.value)}))}}
function chatContext(){
 const closes=state.candlesBy[state.selected]||[];
 const badges=computeAchievements(achievementsInput());
 return{prices:state.prices,changes:state.changes,selected:state.selected,signal:($('signal')||{}).textContent||'HOLD',
  rsi:rsi(closes),portfolioValue:portfolioValue(),cash:state.cash,
  openPositions:Object.values(state.units).filter(v=>v>0).length,robot:state.robot,risk:state.risk,
  qexPoints:state.qex.points,nftCount:state.nfts.ownedIds.length,
  badgesUnlocked:badges.filter(b=>b.unlocked).length,badgesTotal:badges.length,
  paperAccount:(state.v67.paperAccounts.find(a=>a.id===state.v67.activePaperAccount)||{}).name||'Main',
  lang:document.documentElement.lang};
}
function pushChat(role,text){
 const log=$('chatLog');if(!log)return;
 const div=document.createElement('div');div.className='chatmsg '+role;div.textContent=(role==='user'?'🧑 ':'🤖 ')+text;
 log.appendChild(div);log.scrollTop=log.scrollHeight;
}
function renderV67(){try{renderBadges()}catch(e){}try{renderSocial()}catch(e){}try{renderMultiAccounts()}catch(e){}}
// chat wiring
const chatForm=$('chatForm');
if(chatForm){
 pushChat('ai','Salam Mohamed 👋 Ask me about BTC, your portfolio, robot, risk, QEX or badges. / سولني على السوق أو المحفظة.');
 chatForm.onsubmit=ev=>{ev.preventDefault();const input=$('chatInput'),q=input.value.trim();if(!q)return;input.value='';pushChat('user',q);pushChat('ai',aiChatAnswer(q,chatContext()))};
 document.querySelectorAll('.chatchip').forEach(chip=>chip.onclick=()=>{pushChat('user',chip.dataset.q);pushChat('ai',aiChatAnswer(chip.dataset.q,chatContext()))});
}
// builder wiring
const addBlockBtn=$('addBlock');
if(addBlockBtn){
 renderBuilder();
 addBlockBtn.onclick=()=>{if(builderDraft.length>=5){$('builderMsg').textContent='Max 5 condition blocks.';return}builderDraft.push({indicator:'macd',op:'>',value:0});renderBuilder()};
 $('builderAction').onchange=renderBuilder;
 $('saveStrategy').onclick=async()=>{
  if(!syncAuthFromStorage()){$('builderMsg').textContent='Login with email OTP first — strategies are saved to your account.';activateView('settings',{scroll:true});return}
  const s=builderStrategyFromForm();s.id='st'+Date.now();s.createdAt=Date.now();
  state.v67.strategies=[s,...state.v67.strategies].slice(0,20);
  renderBuilder();renderBadges();await savePortfolio();
  $('builderMsg').textContent='💾 Saved "'+s.name+'" ('+state.v67.strategies.length+' strategies). Paper only.';
 };
 $('evalStrategy').onclick=()=>{
  const s=builderStrategyFromForm(),closes=state.candlesBy[s.symbol]||[];
  const ev=evaluateStrategyBlocks(s,closes);
  $('builderMsg').textContent=(ev.matched?'✅ MATCH now → THEN '+ev.action+' (paper)':'⏸ No match now')+' · '+ev.results.map(r=>r.indicator+'='+(r.actual===null?'—':r.actual)+' '+(r.ok?'✓':'✗')).join(' · ');
 };
 $('testStrategy').onclick=async()=>{
  const s=builderStrategyFromForm();$('builderMsg').textContent='Testing on 500 candles…';
  try{
   const r=await fetch(`https://api.binance.com/api/v3/klines?symbol=${s.symbol}&interval=1h&limit=500`);
   const k=await r.json(),closes=k.map(x=>+x[4]);
   const res=testStrategyBlocks(s,closes,{amount:1000});
   $('builderResult').innerHTML=[['SIGNALS',res.signals],['CLOSED',res.closed],['WIN RATE',res.winRate===null?'—':res.winRate+'%'],['FINAL VALUE',fmt(res.finalValue)],['P/L',(res.pnl>=0?'+':'−')+fmt(Math.abs(res.pnl))],['OPEN AT END',res.open?'Yes':'No']].map(([l,v])=>`<div class="dashbox"><label>${l}</label><b>${v}</b><small>500 candles · $1,000/trade · paper</small></div>`).join('');
   $('builderMsg').textContent='▶ Test done for "'+s.name+'" on '+s.symbol+'. Past candles, not a promise.';
  }catch(e){$('builderMsg').textContent='Test failed: market data unavailable.'}
 };
}
// social wiring
const refreshSocialBtn=$('refreshSocial');
if(refreshSocialBtn)refreshSocialBtn.onclick=async()=>{await loadLeaderboard();renderSocial()};
// multi-account wiring
const acctSel=$('paperAccountSelect');
if(acctSel){
 acctSel.onchange=async()=>{
  const res=switchPaperAccount(state.v67.paperAccounts,state.v67.activePaperAccount,acctSel.value,currentCore());
  if(!res.switched)return;
  state.v67.paperAccounts=res.accounts;state.v67.activePaperAccount=res.activeId;
  applyCoreSnapshot(res.snapshot);
  render();renderTrades();renderRobot();renderV67();
  const name=(state.v67.paperAccounts.find(a=>a.id===res.activeId)||{}).name;
  $('multiMsg').textContent='👛 Switched to paper account "'+name+'" — previous account saved.';
  if(auth.token)await savePortfolio();
 };
 $('addPaperAccount').onclick=async()=>{
  if(state.v67.paperAccounts.length>=6){$('multiMsg').textContent='Max 6 paper accounts.';return}
  const name=($('newPaperAccountName').value||'').trim().slice(0,24)||('Account '+(state.v67.paperAccounts.length+1));
  const cur=state.v67.paperAccounts.find(a=>a.id===state.v67.activePaperAccount);
  if(cur)cur.snapshot=paperAccountSnapshot(currentCore());
  const id='acct'+Date.now();
  state.v67.paperAccounts.push({id,name,snapshot:freshPaperSnapshot()});
  state.v67.activePaperAccount=id;applyCoreSnapshot(freshPaperSnapshot());
  $('newPaperAccountName').value='';render();renderTrades();renderRobot();renderV67();
  $('multiMsg').textContent='➕ Created paper account "'+name+'" with $10,000 virtual.';
  if(auth.token)await savePortfolio();
 };
 $('resetPaperAccount').onclick=async()=>{
  applyCoreSnapshot(freshPaperSnapshot());
  const cur=state.v67.paperAccounts.find(a=>a.id===state.v67.activePaperAccount);
  if(cur)cur.snapshot=freshPaperSnapshot();
  render();renderTrades();renderRobot();renderV67();
  $('multiMsg').textContent='↺ Active paper account reset to $10,000 virtual.';
  if(auth.token)await savePortfolio();
 };
}
// drawing tools wiring
document.querySelectorAll('.drawbtn').forEach(btn=>btn.onclick=()=>{
 state.drawTool=btn.dataset.draw;state.drawPending=null;
 document.querySelectorAll('.drawbtn').forEach(b=>b.classList.toggle('active',b===btn));
 const msg=$('drawMsg');if(msg)msg.textContent=state.drawTool==='none'?'Pick a tool, then click two points on the chart.':'Tool: '+state.drawTool+' — click '+(state.drawTool==='hline'?'one point':'two points')+' on the chart.';
 drawChart();
});
const clearDrawBtn=$('clearDrawings');
if(clearDrawBtn)clearDrawBtn.onclick=async()=>{
 state.v67.drawings=state.v67.drawings.filter(d=>d.symbol!==state.selected);state.drawPending=null;drawChart();
 const msg=$('drawMsg');if(msg)msg.textContent='Drawings cleared for this coin.';
 if(auth.token)await savePortfolio();
};
const chartCanvas=$('chart');
if(chartCanvas)chartCanvas.addEventListener('click',async ev=>{
 if(!state.drawTool||state.drawTool==='none'||!state.chartGeom)return;
 const rect=chartCanvas.getBoundingClientRect(),g=state.chartGeom;
 const x=(ev.clientX-rect.left)*(g.w/rect.width),y=ev.clientY-rect.top;
 const idx=Math.max(0,Math.min(g.data.length-1,Math.round((x-g.padL)/g.step-0.5)));
 const price=g.lo+(g.padT+g.priceH-y)/g.priceH*g.range;
 const point={t:g.data[idx].t,y:Math.round(price*1e8)/1e8};
 const msg=$('drawMsg');
 if(state.drawTool==='hline'){
  state.v67.drawings.push({id:'dr'+Date.now(),symbol:state.selected,type:'hline',t1:point.t,y1:point.y,t2:point.t,y2:point.y});
 }else if(!state.drawPending){
  state.drawPending=point;drawChart();if(msg)msg.textContent='First point set — click the second point.';return;
 }else{
  state.v67.drawings.push({id:'dr'+Date.now(),symbol:state.selected,type:state.drawTool,t1:state.drawPending.t,y1:state.drawPending.y,t2:point.t,y2:point.y});
  state.drawPending=null;
 }
 state.v67.drawings=state.v67.drawings.slice(-100);
 drawChart();if(msg)msg.textContent='✏️ Drawing saved for '+state.selected+' ('+state.v67.drawings.filter(d=>d.symbol===state.selected).length+' on this coin).';
 if(auth.token)await savePortfolio();
});
try{renderV67()}catch(e){}try{renderBuilder()}catch(e){}
