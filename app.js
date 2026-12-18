// QUANT EXTREME AI V29
// Auth API (Cloudflare Worker). No secrets belong here.
const AUTH_API_BASE='https://quant-extreme-ai-auth.mbomadian23.workers.dev';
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
 robot:{on:false,amount:100,stopLoss:2,takeProfit:4,maxPositions:2,assets:'BOTH',emailAlerts:false},
 robotLog:[],lastRobotAt:{},priceAlerts:[]};
const fmt=n=>Number(n||0).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2});
function fmtPrice(n){
 n=Number(n||0);if(!n)return'—';
 if(n>=1)return fmt(n);
 if(n>=0.01)return '$'+n.toFixed(4);
 return '$'+n.toFixed(8).replace(/0+$/,'').replace(/\.$/,'');
}
async function load(){
 $('connection').textContent='Updating public market data…';
 try{
  const tickersUrl='https://api.binance.com/api/v3/ticker/24hr?symbols='+encodeURIComponent(JSON.stringify(SYMBOLS));
  const [tickers,...klines]=await Promise.all([
   fetch(tickersUrl).then(r=>{if(!r.ok)throw Error('Market API unavailable');return r.json()}),
   ...SYMBOLS.map(s=>fetch(`https://api.binance.com/api/v3/klines?symbol=${s}&interval=${state.timeframe}&limit=100`).then(r=>r.json()))
  ]);
  for(const d of tickers){state.prices[d.symbol]=+d.lastPrice;state.changes[d.symbol]=+d.priceChangePercent}
  SYMBOLS.forEach((s,i)=>{
   const k=Array.isArray(klines[i])?klines[i]:[];
   state.ohlcBy[s]=k.map(x=>({o:+x[1],h:+x[2],l:+x[3],c:+x[4],v:+x[5]}));
   state.candlesBy[s]=state.ohlcBy[s].map(x=>x.c);
  });
  state.candles=state.candlesBy[state.selected]||[];
  render();try{robotTick()}catch(err){}try{checkPriceAlerts()}catch(err){}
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
function robotDecision({signal,price,entry,units,cash,settings,openPositions}){
 if(!price||!(price>0))return{action:'HOLD',reason:'no price'};
 if(units>0&&entry>0){
  if(price<=entry*(1-settings.stopLoss/100))return{action:'SELL',reason:'stop-loss',amount:units*price};
  if(price>=entry*(1+settings.takeProfit/100))return{action:'SELL',reason:'take-profit',amount:units*price};
 }
 if(signal==='SELL BIAS'&&units>0)return{action:'SELL',reason:'sell signal',amount:units*price};
 if(signal==='BUY BIAS'&&units===0){
  if(openPositions>=settings.maxPositions)return{action:'HOLD',reason:'max open positions'};
  if(cash<settings.amount)return{action:'HOLD',reason:'not enough virtual cash'};
  return{action:'BUY',reason:'buy signal',amount:settings.amount};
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
function runBacktest(closes,settings,startingBalance){
 const start=startingBalance||10000;
 let cash=start,units=0,entry=0;const trades=[],equity=[];
 for(let i=50;i<closes.length;i++){
  const price=closes[i];
  const signal=signalForCandles(closes.slice(0,i+1));
  const d=robotDecision({signal,price,entry,units,cash,settings,openPositions:units>0?1:0});
  if(d.action==='BUY'&&d.amount<=cash){
   units=d.amount/price;entry=price;cash-=d.amount;
   trades.push({index:i,side:'BUY',amount:d.amount,price,pnl:null,reason:d.reason});
  }else if(d.action==='SELL'&&units>0){
   const amount=units*price,pnl=(price-entry)*units;
   cash+=amount;trades.push({index:i,side:'SELL',amount,price,pnl,reason:d.reason});
   units=0;entry=0;
  }
  equity.push(cash+units*price);
 }
 const finalValue=closes.length?cash+units*closes[closes.length-1]:start;
 const sells=trades.filter(t=>t.side==='SELL');
 const wins=sells.filter(t=>t.pnl>0).length;
 return{trades,equity,finalValue,totalPnl:finalValue-start,
  totalPnlPct:start?((finalValue-start)/start)*100:0,
  closedTrades:sells.length,totalTrades:trades.length,
  winRate:sells.length?(wins/sells.length)*100:null,
  realizedPnl:sells.reduce((s,t)=>s+t.pnl,0),openUnits:units};
}
function priceAlertTriggered(alert,price){
 if(!alert||alert.active===false||!(price>0)||!(alert.price>0))return false;
 return alert.condition==='above'?price>=alert.price:price<=alert.price;
}
function portfolioValue(){return state.cash+SYMBOLS.reduce((sum,s)=>sum+state.units[s]*(state.prices[s]||0),0)}
function recordEquity(force){
 const now=Date.now();
 if(!force&&now-state.lastEquityAt<60000)return;
 state.lastEquityAt=now;
 state.equity.push({t:now,v:Math.round(portfolioValue()*100)/100});
 state.equity=state.equity.slice(-200);
}
function selectAsset(s){
 if(!SYMBOLS.includes(s))return;
 state.selected=s;state.candles=state.candlesBy[s]||[];
 const sel=$('asset');if(sel)sel.value=s;
 render();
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
  return `<button type="button" class="watchrow${c.s===state.selected?' selected':''}" data-symbol="${c.s}"><span><b>${c.short} / USDT</b><small>${c.name} · Spot</small></span><span class="watchprice"><b>${fmtPrice(state.prices[c.s])}</b><small style="color:${v>=0?'#a7f36b':'#ff8995'}">${v>=0?'+':''}${v.toFixed(2)}%</small></span></button>`;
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
 $('positions').textContent=Object.values(state.units).filter(x=>x>0).length;
 recordEquity(false);
 try{renderDashboard()}catch(e){}
 try{renderStats()}catch(e){}
 try{renderAiAnalysis()}catch(e){}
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
function executeTrade(side,s,amount,source){
 const price=state.prices[s];
 if(!price||!Number.isFinite(amount)||amount<=0)return false;
 let pnl=null;
 if(side==='BUY'){
  if(amount>state.cash)return false;
  const qty=amount/price,prevQty=state.units[s];
  state.entries[s]=prevQty>0?(state.entries[s]*prevQty+price*qty)/(prevQty+qty):price;
  state.cash-=amount;state.units[s]+=qty;
 }else{
  const qty=Math.min(amount/price,state.units[s]);
  if(qty<=0)return false;
  amount=qty*price;
  if(state.entries[s]>0)pnl=(price-state.entries[s])*qty;
  state.units[s]-=qty;state.cash+=amount;
  if(state.units[s]<=1e-12){state.units[s]=0;state.entries[s]=0}
 }
 state.trades.unshift({time:new Date().toLocaleString(),s,side,amount,price,pnl,source:source||'manual'});
 state.trades=state.trades.slice(0,100);
 recordEquity(true);
 renderTrades();render();savePortfolio();
 return true;
}
function trade(side){
 if(!localStorage.getItem('quant_token')){alert('Login with email OTP first.');return}
 const s=$('asset').value,amount=+$('amount').value,price=state.prices[s];
 if(!price||!Number.isFinite(amount)||amount<10){alert('Enter at least 10 USDT and wait for live prices.');return}
 if(side==='BUY'&&amount>state.cash){alert('Not enough virtual cash.');return}
 if(side==='SELL'&&amount/price>state.units[s]){alert('Not enough simulated units to sell this amount.');return}
 executeTrade(side,s,amount,'manual');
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
 state.robotLog.unshift(new Date().toLocaleString()+' — '+text);
 state.robotLog=state.robotLog.slice(0,50);renderRobotLog();
}
function renderRobotLog(){
 const el=$('robotLog');if(!el)return;
 el.innerHTML=state.robotLog.length?state.robotLog.map(x=>`<li>${esc(x)}</li>`).join(''):'<li class="muted">Robot has not acted yet.</li>';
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
}
function robotSymbols(){
 if(state.robot.assets==='ALL')return SYMBOLS;
 if(state.robot.assets==='BOTH')return['BTCUSDT','ETHUSDT'];
 return[state.robot.assets];
}
function robotTick(){
 if(!state.robot.on||!auth.token)return;
 for(const s of robotSymbols()){
  const now=Date.now();
  if(now-(state.lastRobotAt[s]||0)<120000)continue; // cooldown: max 1 robot action / asset / 2 min
  const signal=signalForCandles(state.candlesBy[s]||[]);
  const d=robotDecision({signal,price:state.prices[s],entry:state.entries[s],units:state.units[s],cash:state.cash,settings:state.robot,openPositions:Object.values(state.units).filter(x=>x>0).length});
  if(d.action==='HOLD')continue;
  if(executeTrade(d.action,s,d.amount,'robot')){
   state.lastRobotAt[s]=now;
   robotLogAdd(`ROBOT ${d.action} ${s} ${fmt(d.amount)} @ ${fmtPrice(state.prices[s])} (${d.reason}, signal ${signal}) — PAPER`);
   savePortfolio();
   sendTradeAlert(state.trades[0],d.reason);
  }
 }
 renderRobot();
}
$('buy').onclick=()=>trade('BUY');$('sell').onclick=()=>trade('SELL');$('refresh').onclick=load;
$('asset').addEventListener('change',e=>selectAsset(e.target.value));
document.querySelectorAll('.tfbtn').forEach(b=>b.onclick=()=>{state.timeframe=b.dataset.tf;load()});
window.addEventListener('resize',()=>{drawChart();drawEquity()});
load();setInterval(load,30000);

// ---- Email OTP login + persistent session, profile & portfolio ----
const auth={token:localStorage.getItem('quant_token')||'',email:localStorage.getItem('quant_email')||''};
let profile={username:'',name:'',phone:'',country:'',avatar:'',leaderboardOptIn:false,copyTarget:'',copyEnabled:false};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function authMsg(t){$('authMsg').textContent=t}
function dashMsg(t){const el=$('dashMsg');if(el)el.textContent=t}
function cacheKey(kind){return `quant_${kind}_${auth.email}`}
function portfolioPayload(){
 return{cash:state.cash,positions:state.units,entries:state.entries,trades:state.trades,equity:state.equity,robot:state.robot,robotLog:state.robotLog,priceAlerts:state.priceAlerts};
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
 if(Array.isArray(pf.trades))state.trades=pf.trades.slice(0,100);
 if(Array.isArray(pf.equity))state.equity=pf.equity.filter(p=>p&&Number.isFinite(+p.v)).slice(-200);
 if(pf.robot&&typeof pf.robot==='object')state.robot={...state.robot,...pf.robot};
 if(Array.isArray(pf.robotLog))state.robotLog=pf.robotLog.slice(0,50);
 if(Array.isArray(pf.priceAlerts))state.priceAlerts=pf.priceAlerts.slice(0,20);
 try{renderAlerts()}catch(e){}
 renderTrades();try{renderRobot()}catch(e){}try{renderStats()}catch(e){}
}
function applyProfile(p){
 if(!p)return;
 profile={username:p.username||'',name:p.name||'',phone:p.phone||'',country:p.country||'',avatar:p.avatar||'',leaderboardOptIn:p.leaderboardOptIn===true,copyTarget:p.copyTarget||'',copyEnabled:p.copyEnabled===true};
 $('profileUsername').value=profile.username;$('profileName').value=profile.name;$('profilePhone').value=profile.phone;$('profileCountry').value=profile.country;const lb=$('leaderboardOptIn');if(lb)lb.checked=Boolean(profile.leaderboardOptIn);
 renderAccount();try{renderCopyOptions()}catch(e){}
}
function renderTrades(){
 $('trades').innerHTML=state.trades.length
  ?state.trades.slice(0,12).map(t=>`<tr><td>${esc(t.time)}</td><td>${esc(t.s)}</td><td>${esc(t.side)}${t.source==='robot'?' 🤖':''}</td><td>${fmt(t.amount)}</td><td>${fmtPrice(t.price)}</td><td>${t.pnl===null||t.pnl===undefined?'—':(t.pnl>=0?'+':'−')+fmt(Math.abs(t.pnl))}</td></tr>`).join('')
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
 const link=$('menuAuthLink');if(link)link.textContent=loggedIn?'→ Logout':'→ Login';
}
function openMenu(open){
 $('menuDrawer').classList.toggle('open',open);
 $('menuDrawer').setAttribute('aria-hidden',String(!open));
 $('menuBtn').setAttribute('aria-expanded',String(open));
 $('menuOverlay').hidden=!open;
 document.body.style.overflow=open?'hidden':'';
}
function scrollToId(id){
 const el=$(id);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});
}
$('menuBtn').onclick=()=>openMenu(true);
$('menuClose').onclick=()=>openMenu(false);
$('menuOverlay').onclick=()=>openMenu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')openMenu(false)});
document.querySelectorAll('.menulink').forEach(a=>{
 a.addEventListener('click',ev=>{
  openMenu(false);
  if(a.id==='menuAuthLink'&&auth.token){ev.preventDefault();$('logout').click();scrollToId('authPanel')}
  else if(!auth.token&&(a.getAttribute('href')==='#dashboardPanel'||a.getAttribute('href')==='#profileForm')){ev.preventDefault();scrollToId('authPanel');authMsg('Login first to open your dashboard and profile.')}
 });
});
$('accountBtn').onclick=()=>{
 if(auth.token&&auth.email)scrollToId('dashboardPanel');
 else{scrollToId('authPanel');setTimeout(()=>$('authEmail').focus(),350)}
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
 state.robot={on:false,amount:100,stopLoss:2,takeProfit:4,maxPositions:2,assets:'BOTH',emailAlerts:false};
 state.robotLog=[];state.priceAlerts=[];try{renderRobot()}catch(e){}try{renderAlerts()}catch(e){}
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
 if(!auth.token){$('robotMsg').textContent='Login with email OTP first — settings shown here only.';return}
 $('robotMsg').textContent='Saving robot settings…';await savePortfolio();
 $('robotMsg').textContent='Robot settings saved to your account.';
};
$('robotToggle').onclick=async()=>{
 if(!auth.token){alert('Login with email OTP first.');return}
 readRobotSettings();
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
  const res=runBacktest(closes,state.robot,10000);
  const signed=n=>(n>=0?'+':'−')+fmt(Math.abs(n));
  $('btTrades').textContent=res.totalTrades+' ('+res.closedTrades+' closed)';
  $('btWinRate').textContent=res.winRate===null?'—':res.winRate.toFixed(0)+'%';
  $('btPnl').textContent=signed(res.totalPnl)+' ('+(res.totalPnlPct>=0?'+':'')+res.totalPnlPct.toFixed(2)+'%)';
  $('btPnl').style.color=res.totalPnl>=0?'#a7f36b':'#ff8995';
  $('btFinal').textContent=fmt(res.finalValue);
  drawLineChart('btChart',res.equity.length?res.equity:[10000,res.finalValue],10000);
  $('btTradesList').innerHTML=res.trades.length
   ?res.trades.slice(-12).reverse().map(t=>`<li>#${t.index} ${t.side} ${symbol} ${fmt(t.amount)} @ ${fmtPrice(t.price)} (${esc(t.reason)})${t.pnl===null?'':' · P/L '+signed(t.pnl)}</li>`).join('')
   :'<li class="muted">Strategy made no trades on these 500 candles. Try another coin/timeframe or robot settings.</li>';
  $('btMsg').textContent='Backtest done: '+closes.length+' candles, robot settings amount '+fmt(state.robot.amount)+', SL '+state.robot.stopLoss+'%, TP '+state.robot.takeProfit+'%. Live paper portfolio untouched.';
 }catch(e){$('btMsg').textContent='Backtest failed: '+e.message}
 finally{$('runBacktest').disabled=false}
};
function renderAlerts(){
 const el=$('alertsList');if(!el)return;
 el.innerHTML=state.priceAlerts.length
  ?state.priceAlerts.map(a=>`<li>🔔 ${esc(coinOf(a.symbol).short)} ${a.condition==='above'?'↑ above':'↓ below'} ${fmtPrice(a.price)} <small>(now ${fmtPrice(state.prices[a.symbol])})</small> <button type="button" class="alertdel" data-id="${esc(a.id)}">✕ Delete</button></li>`).join('')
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
  $('alertMsg').textContent=text;
  if('Notification' in window&&Notification.permission==='granted'){
   try{new Notification('QUANT EXTREME AI V29 price alert',{body:text})}catch(e){}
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
  const rows=data.leaderboard||[];leaderboardRows=rows;try{renderCopyOptions()}catch(e){}try{syncCopySettings(false)}catch(e){}
  el.innerHTML=rows.length
   ?rows.map((row,i)=>`<li><span class="lbrank">#${i+1}</span> <b>@${esc(row.username)}</b> <span class="lbpnl" style="color:${row.pnlPct>=0?'#a7f36b':'#ff8995'}">${row.pnlPct>=0?'+':''}${Number(row.pnlPct).toFixed(2)}%</span></li>`).join('')
   :'<li class="muted">No opted-in traders yet. Enable leaderboard in your profile to be first.</li>';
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
 en:{refresh:'Refresh',menuDashboard:'▦ Dashboard',menuMarket:'◈ Market',menuPaper:'⇄ Paper Trading',menuStats:'▤ P/L Statistics',menuBacktest:'↺ Backtesting',menuAlerts:'🔔 Price Alerts',menuLeaderboard:'🏆 Leaderboard',menuProfile:'⚙ Profile / Settings',heroTitle:'Market intelligence terminal',emailLogin:'Email login',sendCode:'Send code',verifyLogin:'Verify & login',logout:'Logout',myDashboard:'My dashboard',saveInfo:'Save personal info',leaderboardOptIn:'Show me on the public leaderboard (username + P/L % only)',signalEngine:'AI signal engine',paperTrading:'Paper trading',buy:'Simulate BUY',sell:'Simulate SELL',marketWatch:'Market watch',backtestTitle:'Backtesting · اختبار الاستراتيجية',backtestSub:'Run the robot strategy on 500 historical candles with your current robot settings. Does not touch your live paper portfolio.',coin:'Coin',timeframe:'Timeframe',runBacktest:'▶ Run backtest (500 candles)',btTrades:'TRADES',btClosed:'closed trades',btWinRate:'WIN RATE',btPnl:'P/L',btVs:'vs $10,000 start',btFinal:'FINAL VALUE',btMark:'marked to last candle',btEmpty:'No backtest run yet.',alertsTitle:'Price alerts · تنبيهات الأسعار',alertsSub:'Get a browser + email alert when a coin crosses your price. Checked on every refresh. One-time alerts, saved to your account.',condition:'Condition',targetPrice:'Target price (USD)',addAlert:'🔔 Add alert',alertsEmpty:'No price alerts yet.',leaderboardTitle:'Leaderboard · الترتيب',leaderboardSub:'Top 20 paper traders by P/L %. Opt-in only — username + P/L % shown, never email. Enable it in your profile.',leaderboardEmpty:'Loading leaderboard…',menuAi:'🧠 AI Analysis',menuNews:'📰 Crypto News',menuCopy:'👥 Copy Trading',installApp:'📲 Install app',aiTitle:'🧠 AI market analysis',aiSub:'Multi-indicator score for the selected coin: RSI, EMA trend, MACD, volume, volatility, momentum.',aiDisclaimer:'Experimental indicator score, not a prediction and not financial advice. Paper mode only.',fgTitle:'😱 Fear & Greed index',fgSub:'Crypto market sentiment (alternative.me), updated hourly.',newsTitle:'📰 Crypto news',newsSub:'Latest headlines via Cointelegraph / CoinDesk RSS, cached 15 minutes.',copyTitle:'👥 Copy trading',copySub:'Follow a top leaderboard trader: your robot mirrors their public robot settings. Paper money only.',copyTrader:'Trader to copy',copyEnable:'Enable copy trading (auto-sync their robot settings)',copyApply:'Copy settings & start robot',copyStop:'Stop copying'},
 ar:{refresh:'تحديث',menuDashboard:'▦ لوحة التحكم',menuMarket:'◈ السوق',menuPaper:'⇄ التداول التجريبي',menuStats:'▤ إحصائيات الربح والخسارة',menuBacktest:'↺ اختبار الاستراتيجية',menuAlerts:'🔔 تنبيهات الأسعار',menuLeaderboard:'🏆 الترتيب',menuProfile:'⚙ الملف الشخصي / الإعدادات',heroTitle:'محطة ذكاء السوق',emailLogin:'تسجيل الدخول بالإيميل',sendCode:'إرسال الكود',verifyLogin:'تحقق وسجل الدخول',logout:'تسجيل الخروج',myDashboard:'لوحة التحكم ديالي',saveInfo:'حفظ المعلومات الشخصية',leaderboardOptIn:'بينّي في الترتيب العام (اسم المستخدم + نسبة الربح فقط)',signalEngine:'محرك إشارات الذكاء الاصطناعي',paperTrading:'التداول التجريبي',buy:'شراء تجريبي',sell:'بيع تجريبي',marketWatch:'مراقبة السوق',backtestTitle:'اختبار الاستراتيجية · Backtesting',backtestSub:'شغل استراتيجية الروبوت على 500 شمعة تاريخية بإعدادات الروبوت الحالية. ما كيمسش محفظتك التجريبية.',coin:'العملة',timeframe:'الإطار الزمني',runBacktest:'▶ شغل الاختبار (500 شمعة)',btTrades:'الصفقات',btClosed:'صفقات مغلقة',btWinRate:'نسبة الفوز',btPnl:'الربح/الخسارة',btVs:'مقابل بداية 10000$',btFinal:'القيمة النهائية',btMark:'حسب آخر شمعة',btEmpty:'ما تدار حتى اختبار بعد.',alertsTitle:'تنبيهات الأسعار · Price alerts',alertsSub:'تنبيه في المتصفح والإيميل ملي العملة تتجاوز الثمن ديالك. كيتفحص مع كل تحديث. تنبيهات لمرة واحدة، محفوظة في حسابك.',condition:'الشرط',targetPrice:'الثمن المستهدف (USD)',addAlert:'🔔 زيد تنبيه',alertsEmpty:'ما كاين حتى تنبيه بعد.',leaderboardTitle:'الترتيب · Leaderboard',leaderboardSub:'أفضل 20 متداول تجريبي بنسبة الربح. اختياري فقط — اسم المستخدم + النسبة، بلا إيميل. فعلو في ملفك الشخصي.',leaderboardEmpty:'كنحمل الترتيب…',menuAi:'🧠 تحليل الذكاء الاصطناعي',menuNews:'📰 أخبار العملات',menuCopy:'👥 نسخ الصفقات',installApp:'📲 ثبت التطبيق',aiTitle:'🧠 تحليل السوق بالذكاء الاصطناعي',aiSub:'نتيجة مؤشرات متعددة للعملة المختارة: RSI، اتجاه EMA، MACD، الحجم، التقلب، الزخم.',aiDisclaimer:'نتيجة مؤشرات تجريبية، ماشي توقع وماشي نصيحة مالية. وضع تجريبي فقط.',fgTitle:'😱 مؤشر الخوف والطمع',fgSub:'معنويات سوق العملات (alternative.me)، كيتحدث كل ساعة.',newsTitle:'📰 أخبار العملات',newsSub:'آخر العناوين من Cointelegraph / CoinDesk، محفوظة 15 دقيقة.',copyTitle:'👥 نسخ الصفقات',copySub:'تبع متداول من الأوائل: الروبوت ديالك كينسخ إعدادات الروبوت العامة ديالو. فلوس تجريبية فقط.',copyTrader:'المتداول اللي تنسخ منو',copyEnable:'فعل نسخ الصفقات (مزامنة تلقائية لإعدادات الروبوت)',copyApply:'انسخ الإعدادات وشغل الروبوت',copyStop:'وقف النسخ'}
};
function applyLang(lang){
 const dict=I18N[lang]||I18N.en;
 document.documentElement.lang=lang==='ar'?'ar':'en';
 document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 localStorage.setItem('quant_lang',lang);
 document.querySelectorAll('[data-i18n]').forEach(el=>{const k=el.dataset.i18n;if(dict[k])el.textContent=dict[k]});
 $('langToggle').textContent=lang==='ar'?'EN':'عربي';
 try{renderAiAnalysis()}catch(e){}
}
$('langToggle').onclick=()=>applyLang(document.documentElement.lang==='ar'?'en':'ar');
applyLang(localStorage.getItem('quant_lang')==='ar'?'ar':'en');
renderAlerts();loadLeaderboard();

renderRobot();
restoreSession();

// ---- V29: AI analysis, news, Fear & Greed, copy trading, PWA ----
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
  const items=data.items||[];
  el.innerHTML=items.length?items.map(n=>`<li><a href="${esc(n.link)}" target="_blank" rel="noopener noreferrer">${esc(n.title)}</a><small>${esc(n.source)}${n.publishedAt?' · '+esc(n.publishedAt):''}</small></li>`).join('')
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
loadNews();loadFearGreed();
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
