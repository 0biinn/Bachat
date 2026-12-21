const STORAGE_KEY='bachat-365-v1';
const TARGET=66795;
const $=id=>document.getElementById(id);
let data;
try{data=JSON.parse(localStorage.getItem(STORAGE_KEY))||{};}catch{data={};}
data.done=Array.isArray(data.done)?data.done:[];
data.times=Array.isArray(data.times)?data.times:['09:00','14:00','20:00'];
data.alerts=data.alerts||{};
const audio=$('warningAudio');
function saveState(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(data));return true;}catch{showToast('Could not save on this device');return false;}}
const Cap=window.Capacitor;
const isNative=!!(Cap&&Cap.isNativePlatform&&Cap.isNativePlatform());
const LN=isNative?Cap.Plugins.LocalNotifications:null;
const CHANNEL='bachat-reminders';
function showToast(message){const el=$('toast');el.textContent=message;el.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>el.classList.remove('show'),2100);}
function formatINR(value){return '₹'+value.toLocaleString('en-IN');}
function render(){
 const total=data.done.reduce((sum,n)=>sum+n,0);
 const count=data.done.length;
 const percent=Math.round(count/365*100);
 $('total').textContent=formatINR(total);
 $('completedCount').textContent=count;
 $('progressPercent').textContent=percent+'%';
 $('progressFill').style.width=percent+'%';
 const grid=$('numberGrid');grid.innerHTML='';
 for(let n=1;n<=365;n++){
  const button=document.createElement('button');
  button.type='button';button.className='number'+(data.done.includes(n)?' done':'');
  button.textContent=n;
  button.setAttribute('aria-label',data.done.includes(n)?`₹${n} saved, tap to undo`:`Select ₹${n}`);
  button.addEventListener('click',()=>{
   if(data.done.includes(n)){if(confirm('Remove ₹'+n+' from your saved numbers?')){data.done=data.done.filter(x=>x!==n);saveState();render();syncNative(false);showToast('₹'+n+' removed');}return;}
   $('amountInput').value=n;});
  grid.appendChild(button);
 }
}
function addAmount(){
 const n=Number($('amountInput').value);
 if(!Number.isInteger(n)||n<1||n>365){showToast('Choose a number from 1 to 365');return;}
 if(data.done.includes(n)){showToast('This number is already saved');return;}
 data.done.push(n);data.done.sort((a,b)=>a-b);saveState();$('amountInput').value='';render();showToast(formatINR(n)+' added');syncNative(false);
}
$('saveButton').addEventListener('click',addAmount);
$('amountInput').addEventListener('keydown',e=>{if(e.key==='Enter')addAmount();});
['time1','time2','time3'].forEach((id,index)=>{
 $(id).value=data.times[index]||['09:00','14:00','20:00'][index];
 $(id).addEventListener('change',()=>{data.times[index]=$(id).value;saveState();showToast('Reminder time saved');syncNative(false);});
});
$('previewButton').addEventListener('click',async()=>{
 try{audio.currentTime=0;await audio.play();}catch{showToast('Tap again to allow sound');}
});
$('enableButton').addEventListener('click',async()=>{
 if(isNative){await syncNative(true);return;}
 if(!('Notification'in window)){showToast('Notifications are not supported');return;}
 const result=await Notification.requestPermission();
 showToast(result==='granted'?'Notifications enabled':'Permission not granted');
});
async function syncNative(prompt){
 if(!LN)return;
 try{
  let perm=await LN.checkPermissions();
  if(perm.display!=='granted'&&prompt)perm=await LN.requestPermissions();
  if(perm.display!=='granted'){if(prompt)showToast('Allow notifications in phone settings');return;}
  await LN.createChannel({id:CHANNEL,name:'Saving reminders',description:'Daily saving reminders',importance:5,visibility:1,sound:'warning_tone.mp3',vibration:true});
  let exactOk=true;
  try{const ex=await LN.checkExactNotificationSetting();exactOk=ex.exact_alarm==='granted';
   if(!exactOk&&prompt){await LN.changeExactNotificationSetting();showToast('Allow "Alarms & reminders" for this app, then tap Enable again');return;}}catch{}
  await LN.cancel({notifications:[{id:1},{id:2},{id:3}]});
  if(data.done.length>=365)return;
  const notifications=data.times.slice(0,3).map((t,i)=>{const [h,m]=(t||'').split(':').map(Number);
   return {id:i+1,title:'बचत — Saving reminder',body:'Pick today\'s number and save it.',channelId:CHANNEL,sound:'warning_tone.mp3',schedule:{on:{hour:h,minute:m},allowWhileIdle:true}};
  }).filter(x=>Number.isInteger(x.schedule.on.hour)&&Number.isInteger(x.schedule.on.minute));
  await LN.schedule({notifications});
  data.alertsOn=true;saveState();
  if(prompt)showToast(exactOk?'Daily alarms set':'Alarms set (may be a few minutes late)');
 }catch(e){if(prompt)showToast('Could not set alarms');}
}
function checkReminders(){
 if(isNative||data.done.length>=365)return;
 const now=new Date(),time=now.toTimeString().slice(0,5);
 const day=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 Object.keys(data.alerts).forEach(k=>{if(!k.startsWith(day))delete data.alerts[k];});
 data.times.forEach((scheduled,index)=>{
  const key=day+'-'+index;
  if(time===scheduled&&!data.alerts[key]){
   data.alerts[key]=true;saveState();
   if('Notification'in window&&Notification.permission==='granted'){
    new Notification('बचत — Saving reminder',{body:data.done.length===365?'Challenge complete!':'Your savings challenge is waiting.'});
   }
   audio.currentTime=0;audio.play().catch(()=>{});
  }
 });
}
setInterval(checkReminders,10000);
if(!isNative&&'serviceWorker'in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
render();
syncNative(false);
