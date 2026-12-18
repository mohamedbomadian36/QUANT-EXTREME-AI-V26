// Auth API (Cloudflare Worker). After deploying the worker, replace
// YOUR-SUBDOMAIN with your workers.dev subdomain. No secrets belong here.
const AUTH_API_BASE='https://quant-extreme-ai-auth.mbomadian23.workers.dev';
const $=id=>document.getElementById(id);
const state={prices:{},changes:{},candles:[],candlesBy:{BTCUSDT:[],ETHUSDT:[]},cash:10000,units:{BTCUSDT:0,ETHUSDT:0},entries:{BTCUSDT:0,ETHUSDT:0},trades:[],robot:{on:false,amount:100,stopLoss:2,takeProfit:4,maxPositions:2,assets:'BOTH'},robotLog:[],lastRobotAt:{}};
const fmt=n=>Number(n).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2});
async function ticker(symbol){const r=await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${symbol}`);if(!r.ok)throw Error('Market API unavailable');return r.json()}
async function load(){
 $('connection').textContent='Updating public market data…';
 try{
  const [b,e,k,ke]=await Promise.all([ticker('BTCUSDT'),ticker('ETHUSDT'),fetch('https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=1h&limit=100').then(r=>r.json()),fetch('https://api.binance.com/api/v3/klines?symbol=ETHUSDT&interval=1h&limit=100').then(r=>r.json())]);
  for(const [s,d] of [['BTCUSDT',b],['ETHUSDT',e]]){state.prices[s]=+d.lastPrice;state.changes[s]=+d.priceChangePercent}
  state.candles=k.map(x=>+x[4]);state.candlesBy.BTCUSDT=state.candles;state.candlesBy.ETHUSDT=ke.map(x=>+x[4]);render();try{robotTick()}catch(err){}$('connection').textContent='Market data connected';$('lastUpdated').textContent='Updated '+new Date().toLocaleTimeString();
 }catch(err){$('connection').textContent='Connection issue — retrying';$('signalText').textContent='Could not retrieve live market data. Check internet access or try refresh.'}
}
function ema(a,p){if(a.length<p)return null;let v=a.slice(0,p).reduce((x,y)=>x+y,0)/p;const m=2/(p+1);for(let i=p;i<a.length;i++)v=a[i]*m+v*(1-m);return v}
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
function render(){
 $('btcPrice').textContent=fmt(state.prices.BTCUSDT);$('ethPrice').textContent=fmt(state.prices.ETHUSDT);
 for(const [s,prefix] of [['BTCUSDT','btc'],['ETHUSDT','eth']]){const v=state.changes[s];$(prefix+'Change').textContent=(v>=0?'+':'')+v.toFixed(2)+'% / 24h';$(prefix+'Change').style.color=v>=0?'#a7f36b':'#ff8995'}
 $('watchlist').innerHTML=['BTCUSDT','ETHUSDT'].map(s=>`<div class="watchrow"><div><b>${s.replace('USDT',' / USDT')}</b><small>Spot market</small></div><b>${fmt(state.prices[s])}</b></div>`).join('');
 const r=rsi(state.candles),e20=ema(state.candles,20),e50=ema(state.candles,50),m=macd(state.candles);
 $('rsi').textContent=r===null?'—':r.toFixed(1);$('ema').textContent=e20&&e50?`${fmt(e20)} / ${fmt(e50)}`:'—';$('macd').textContent=m===null?'—':m.toFixed(2);
 let sig='HOLD',desc='Indicators are mixed. Wait for a clearer setup.';
 if(r!==null&&e20&&e50){if(r<35&&e20>e50){sig='BUY BIAS';desc='RSI is relatively low and EMA20 is above EMA50. This is not a confirmed entry.'}else if(r>70&&e20<e50){sig='SELL BIAS';desc='RSI is relatively high and EMA20 is below EMA50. This is not a confirmed entry.'}}
 $('signal').textContent=sig;$('btcSignal').textContent=sig;$('signalText').textContent=desc;drawChart();
 $('portfolio').textContent=fmt(state.cash+state.units.BTCUSDT*(state.prices.BTCUSDT||0)+state.units.ETHUSDT*(state.prices.ETHUSDT||0));$('positions').textContent=Object.values(state.units).filter(x=>x>0).length;try{renderDashboard()}catch(e){}
}
function drawChart(){const c=$('chart'),ctx=c.getContext('2d'),w=c.clientWidth,h=250,dpr=devicePixelRatio||1;c.width=w*dpr;c.height=h*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);const a=state.candles;if(!a.length)return;const lo=Math.min(...a),hi=Math.max(...a),pad=12;ctx.strokeStyle='#1d2c3b';ctx.lineWidth=1;for(let j=0;j<5;j++){let y=pad+j*(h-2*pad)/4;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}ctx.strokeStyle='#a7f36b';ctx.lineWidth=2;ctx.beginPath();a.forEach((v,i)=>{const x=i*(w/(a.length-1)),y=h-pad-(v-lo)/(hi-lo||1)*(h-2*pad);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke()}
function executeTrade(side,s,amount,source){
 const price=state.prices[s];
 if(!price||!Number.isFinite(amount)||amount<=0)return false;
 if(side==='BUY'){
  if(amount>state.cash)return false;
  const qty=amount/price,prevQty=state.units[s];
  state.entries[s]=prevQty>0?(state.entries[s]*prevQty+price*qty)/(prevQty+qty):price;
  state.cash-=amount;state.units[s]+=qty;
 }else{
  const qty=Math.min(amount/price,state.units[s]);
  if(qty<=0)return false;
  amount=qty*price;state.units[s]-=qty;state.cash+=amount;
  if(state.units[s]<=1e-12){state.units[s]=0;state.entries[s]=0}
 }
 state.trades.unshift({time:new Date().toLocaleString(),s,side,amount,price});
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
 renderRobotLog();
}
function readRobotSettings(){
 const clamp=(v,lo,hi,d)=>Number.isFinite(+v)?Math.min(hi,Math.max(lo,+v)):d;
 state.robot.amount=clamp($('robotAmount').value,10,100000,100);
 state.robot.stopLoss=clamp($('robotStopLoss').value,0.1,90,2);
 state.robot.takeProfit=clamp($('robotTakeProfit').value,0.1,500,4);
 state.robot.maxPositions=Math.round(clamp($('robotMaxPositions').value,1,2,2));
 state.robot.assets=['BTCUSDT','ETHUSDT','BOTH'].includes($('robotAssets').value)?$('robotAssets').value:'BOTH';
}
function robotTick(){
 if(!state.robot.on||!auth.token)return;
 const syms=state.robot.assets==='BOTH'?['BTCUSDT','ETHUSDT']:[state.robot.assets];
 for(const s of syms){
  const now=Date.now();
  if(now-(state.lastRobotAt[s]||0)<120000)continue; // cooldown: max 1 robot action / asset / 2 min
  const signal=signalForCandles(state.candlesBy[s]||[]);
  const d=robotDecision({signal,price:state.prices[s],entry:state.entries[s],units:state.units[s],cash:state.cash,settings:state.robot,openPositions:Object.values(state.units).filter(x=>x>0).length});
  if(d.action==='HOLD')continue;
  if(executeTrade(d.action,s,d.amount,'robot')){
   state.lastRobotAt[s]=now;
   robotLogAdd(`ROBOT ${d.action} ${s} ${fmt(d.amount)} @ ${fmt(state.prices[s])} (${d.reason}, signal ${signal}) — PAPER`);
   savePortfolio();
  }
 }
 renderRobot();
}
$('buy').onclick=()=>trade('BUY');$('sell').onclick=()=>trade('SELL');$('refresh').onclick=load;window.addEventListener('resize',drawChart);load();setInterval(load,30000);

// ---- Email OTP login + persistent session, profile & portfolio ----
const auth={token:localStorage.getItem('quant_token')||'',email:localStorage.getItem('quant_email')||''};
let profile={username:'',name:'',phone:'',country:'',avatar:''};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function authMsg(t){$('authMsg').textContent=t}
function dashMsg(t){const el=$('dashMsg');if(el)el.textContent=t}
function cacheKey(kind){return `quant_${kind}_${auth.email}`}
function cacheLocal(){
 if(!auth.email)return;
 try{
  localStorage.setItem(cacheKey('profile'),JSON.stringify(profile));
  localStorage.setItem(cacheKey('portfolio'),JSON.stringify({cash:state.cash,positions:state.units,entries:state.entries,trades:state.trades,robot:state.robot,robotLog:state.robotLog}));
 }catch(e){}
}
function loadLocalCache(){
 if(!auth.email)return;
 try{
  const p=JSON.parse(localStorage.getItem(cacheKey('profile'))||'null');
  if(p)profile={username:p.username||'',name:p.name||'',phone:p.phone||'',country:p.country||'',avatar:p.avatar||''};
  const pf=JSON.parse(localStorage.getItem(cacheKey('portfolio'))||'null');
  if(pf)applyPortfolio(pf);
 }catch(e){}
}
function applyPortfolio(pf){
 if(!pf||typeof pf!=='object')return;
 if(Number.isFinite(+pf.cash))state.cash=+pf.cash;
 if(pf.positions)for(const sym of ['BTCUSDT','ETHUSDT'])if(Number.isFinite(+pf.positions[sym]))state.units[sym]=+pf.positions[sym];
 if(pf.entries)for(const sym of ['BTCUSDT','ETHUSDT'])if(Number.isFinite(+pf.entries[sym]))state.entries[sym]=+pf.entries[sym];
 if(Array.isArray(pf.trades))state.trades=pf.trades.slice(0,100);
 if(pf.robot&&typeof pf.robot==='object')state.robot={...state.robot,...pf.robot};
 if(Array.isArray(pf.robotLog))state.robotLog=pf.robotLog.slice(0,50);
 renderTrades();try{renderRobot()}catch(e){}
}
function applyProfile(p){
 if(!p)return;
 profile={username:p.username||'',name:p.name||'',phone:p.phone||'',country:p.country||'',avatar:p.avatar||''};
 $('profileUsername').value=profile.username;$('profileName').value=profile.name;$('profilePhone').value=profile.phone;$('profileCountry').value=profile.country;
 renderAccount();
}
function renderTrades(){
 $('trades').innerHTML=state.trades.length
  ?state.trades.slice(0,12).map(t=>`<tr><td>${esc(t.time)}</td><td>${esc(t.s)}</td><td>${esc(t.side)}</td><td>${fmt(t.amount)}</td><td>${fmt(t.price)}</td></tr>`).join('')
  :'<tr><td colspan="5" class="empty">No simulated trades yet.</td></tr>';
}
function portfolioValue(){return state.cash+state.units.BTCUSDT*(state.prices.BTCUSDT||0)+state.units.ETHUSDT*(state.prices.ETHUSDT||0)}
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
 $('dashHoldings').textContent=held.length?held.map(([s,v])=>`${s.replace('USDT','')}: ${v.toFixed(6)}`).join(' · '):'No holdings yet';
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
 try{await apiFetch('/portfolio',{method:'PUT',body:JSON.stringify({cash:state.cash,positions:state.units,entries:state.entries,trades:state.trades,robot:state.robot,robotLog:state.robotLog})});$('dashState').textContent='SAVED';dashMsg('Balance and trades saved to your account.')}
 catch(e){$('dashState').textContent='LOCAL ONLY';dashMsg('Saved on this device; server save failed: '+e.message)}
}
async function saveProfile(){
 cacheLocal();renderDashboard();
 if(!auth.token)return;
 try{const d=await apiFetch('/profile',{method:'PUT',body:JSON.stringify(profile)});applyProfile(d.profile);cacheLocal();$('dashState').textContent='SAVED';dashMsg('Personal info saved.')}
 catch(e){$('dashState').textContent='NOT SAVED';dashMsg(e.message)}
}
function clearSession(msg){
 auth.token='';auth.email='';profile={username:'',name:'',phone:'',country:'',avatar:''};
 localStorage.removeItem('quant_token');localStorage.removeItem('quant_email');
 state.cash=10000;state.units={BTCUSDT:0,ETHUSDT:0};state.entries={BTCUSDT:0,ETHUSDT:0};state.trades=[];state.robot.on=false;state.robotLog=[];try{renderRobot()}catch(e){}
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
 profile={...profile,username:$('profileUsername').value.trim(),name:$('profileName').value.trim(),phone:$('profilePhone').value.trim(),country:$('profileCountry').value.trim()};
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
renderRobot();
restoreSession();
