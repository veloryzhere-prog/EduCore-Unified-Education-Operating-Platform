'use client';
import {useRef,useState} from 'react';
export function PushControl({publicKey}:{publicKey:string}){
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const locked=useRef(false);
 async function change(enable:boolean){
  if(locked.current)return;
  locked.current=true;setBusy(true);setNotice('');
  try{
   if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window))throw Error('Browser push is not supported here.');
   if(enable&&await Notification.requestPermission()!=='granted')throw Error('Notification permission was not granted.');
   const reg=await navigator.serviceWorker.register('/educore-push.js');
   const ready=await navigator.serviceWorker.ready;
   let sub=await reg.pushManager.getSubscription();
   if(enable){
    const key=Uint8Array.from(atob(publicKey.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-publicKey.length%4)%4)),c=>c.charCodeAt(0));
    const created=!sub;
    sub=sub||await ready.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
    try{
     const result=await fetch('/api/push/subscription',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'register',...sub.toJSON()})});
     if(!result.ok)throw Error('Subscription could not be saved.');
    }catch{if(created)await sub.unsubscribe().catch(()=>false);throw Error('Subscription could not be saved. Retry or use Disable to clear the device subscription.');}
    setNotice('Browser reminders enabled for this device.');
   }else{
    if(sub){
     const result=await fetch('/api/push/subscription',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'remove',endpoint:sub.endpoint})});
     const removed=await sub.unsubscribe();if(!removed&&await reg.pushManager.getSubscription())throw Error('Browser subscription could not be disabled. Retry.');if(!result.ok)throw Error('Browser unsubscribed; server cleanup will be retried when delivery expires.');
    }
    setNotice('Browser reminders disabled on this device.');
   }
  }catch(e){setNotice(e instanceof Error?e.message:'Unable to update reminders.')}finally{locked.current=false;setBusy(false)}
 }
 return <section className="ei-panel" aria-busy={busy}><h2>Browser reminders</h2><p>Optional notifications on this device, without private class details. Disable before using a shared device.</p><button className="button" disabled={busy} onClick={()=>change(true)}>Enable on this device</button> <button className="button secondary" disabled={busy} onClick={()=>change(false)}>Disable on this device</button><p role="status">{notice}</p></section>;
}
