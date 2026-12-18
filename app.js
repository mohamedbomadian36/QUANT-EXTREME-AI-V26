const $=id=>document.getElementById(id);
const state={prices:{},changes:{},candles:[],cash:10000,units:{BTCUSDT:0,ETHUSDT:0},trades:[]};
const fmt=n=>Number(n).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2});
async function ticker(symbol){const r=await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${symbol}`);if(!r.ok)throw Error('Market API unavailable');return r.json()}
async function load(){
 $('connection').textContent='Updating public market data…';
 try{
  const [b,e,k]=await Promise.all([ticker('BTCUSDT'),ticker('ETHUSDT'),fetch('https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=1h&limit=100').then(r=>r.json())]);
  for(const [s,d] of [['BTCUSDT',b],['ETHUSDT',e]]){state.prices[s]=+d.lastPrice;state.changes[s]=+d.priceChangePercent}
  state.candles=k.map(x=>+x[4]);render();$('connection').textContent='Market data connected';$('lastUpdated').textContent='Updated '+new Date().toLocaleTimeString();
 }catch(err){$('connection').textContent='Connection issue — retrying';$('signalText').textContent='Could not retrieve live market data. Check internet access or try refresh.'}
}
function ema(a,p){if(a.length<p)return null;let v=a.slice(0,p).reduce((x,y)=>x+y,0)/p;const m=2/(p+1);for(let i=p;i<a.length;i++)v=a[i]*m+v*(1-m);return v}
function rsi(a,p=14){if(a.length<=p)return null;let g=0,l=0;for(let i=a.length-p;i<a.length;i++){let d=a[i]-a[i-1];if(d>0)g+=d;else l-=d}if(l===0)return 100;return 100-100/(1+g/l)}
function macd(a){const fast=ema(a,12),slow=ema(a,26);return fast===null||slow===null?null:fast-slow}
function render(){
 $('btcPrice').textContent=fmt(state.prices.BTCUSDT);$('ethPrice').textContent=fmt(state.prices.ETHUSDT);
 for(const [s,prefix] of [['BTCUSDT','btc'],['ETHUSDT','eth']]){const v=state.changes[s];$(prefix+'Change').textContent=(v>=0?'+':'')+v.toFixed(2)+'% / 24h';$(prefix+'Change').style.color=v>=0?'#a7f36b':'#ff8995'}
 $('watchlist').innerHTML=['BTCUSDT','ETHUSDT'].map(s=>`<div class="watchrow"><div><b>${s.replace('USDT',' / USDT')}</b><small>Spot market</small></div><b>${fmt(state.prices[s])}</b></div>`).join('');
 const r=rsi(state.candles),e20=ema(state.candles,20),e50=ema(state.candles,50),m=macd(state.candles);
 $('rsi').textContent=r===null?'—':r.toFixed(1);$('ema').textContent=e20&&e50?`${fmt(e20)} / ${fmt(e50)}`:'—';$('macd').textContent=m===null?'—':m.toFixed(2);
 let sig='HOLD',desc='Indicators are mixed. Wait for a clearer setup.';
 if(r!==null&&e20&&e50){if(r<35&&e20>e50){sig='BUY BIAS';desc='RSI is relatively low and EMA20 is above EMA50. This is not a confirmed entry.'}else if(r>70&&e20<e50){sig='SELL BIAS';desc='RSI is relatively high and EMA20 is below EMA50. This is not a confirmed entry.'}}
 $('signal').textContent=sig;$('btcSignal').textContent=sig;$('signalText').textContent=desc;drawChart();
 $('portfolio').textContent=fmt(state.cash+state.units.BTCUSDT*(state.prices.BTCUSDT||0)+state.units.ETHUSDT*(state.prices.ETHUSDT||0));$('positions').textContent=Object.values(state.units).filter(x=>x>0).length;
}
function drawChart(){const c=$('chart'),ctx=c.getContext('2d'),w=c.clientWidth,h=250,dpr=devicePixelRatio||1;c.width=w*dpr;c.height=h*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);const a=state.candles;if(!a.length)return;const lo=Math.min(...a),hi=Math.max(...a),pad=12;ctx.strokeStyle='#1d2c3b';ctx.lineWidth=1;for(let j=0;j<5;j++){let y=pad+j*(h-2*pad)/4;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}ctx.strokeStyle='#a7f36b';ctx.lineWidth=2;ctx.beginPath();a.forEach((v,i)=>{const x=i*(w/(a.length-1)),y=h-pad-(v-lo)/(hi-lo||1)*(h-2*pad);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke()}
function trade(side){const s=$('asset').value,amount=+$('amount').value,price=state.prices[s];if(!price||!Number.isFinite(amount)||amount<10){alert('Enter at least 10 USDT and wait for live prices.');return}if(side==='BUY'){if(amount>state.cash){alert('Not enough virtual cash.');return}state.cash-=amount;state.units[s]+=amount/price}else{const qty=amount/price;if(qty>state.units[s]){alert('Not enough simulated units to sell this amount.');return}state.units[s]-=qty;state.cash+=amount}state.trades.unshift({time:new Date().toLocaleTimeString(),s,side,amount,price});$('trades').innerHTML=state.trades.slice(0,12).map(t=>`<tr><td>${t.time}</td><td>${t.s}</td><td>${t.side}</td><td>${fmt(t.amount)}</td><td>${fmt(t.price)}</td></tr>`).join('');render()}
$('buy').onclick=()=>trade('BUY');$('sell').onclick=()=>trade('SELL');$('refresh').onclick=load;window.addEventListener('resize',drawChart);load();setInterval(load,30000);
