'use client';
import {useState} from 'react';
export function PushControl({publicKey}:{publicKey:string}){
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 async function change(enable:boolean){
  setBusy(true);setNotice('');
  try{
   if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window))throw Error('Browser push is not supported here.');
   if(enable&&await Notification.requestPermission()!=='granted')throw Error('Notification permission was not granted.');
   const reg=await navigator.serviceWorker.register('/educore-push.js');
   const ready=await navigator.serviceWorker.ready;
   let sub=await reg.pushManager.getSubscription();
   if(enable){
    const key=Uint8Array.from(atob(publicKey.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-publicKey.length%4)%4)),c=>c.charCodeAt(0));
    sub=sub||await ready.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
    const result=await fetch('/api/push/subscription',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'register',...sub.toJSON()})});
    if(!result.ok)throw Error('Subscription could not be saved. Disable and retry.');
    setNotice('Browser reminders enabled for this device.');
   }else{
    if(sub){
     const result=await fetch('/api/push/subscription',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'remove',endpoint:sub.endpoint})});
     await sub.unsubscribe();if(!result.ok)throw Error('Browser unsubscribed; server cleanup will be retried when delivery expires.');
    }
    setNotice('Browser reminders disabled on this device.');
   }
  }catch(e){setNotice(e instanceof Error?e.message:'Unable to update reminders.')}finally{setBusy(false)}
 }
 return <section className="ei-panel"><h2>Browser reminders</h2><p>Optional notifications on this device, without private class details. Disable before using a shared device.</p><button className="button" disabled={busy} onClick={()=>change(true)}>Enable on this device</button> <button className="button secondary" disabled={busy} onClick={()=>change(false)}>Disable on this device</button><p role="status">{notice}</p></section>;
}
