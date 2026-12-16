'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {createBrowserClient} from '@supabase/ssr';

export default function EnrollAuthenticator(){
 const router=useRouter();
 const [factor,setFactor]=useState<{id:string;qr:string;secret:string}|null>(null);
 const [code,setCode]=useState('');
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 function client(){
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if(!url||!key)throw new Error('Missing application configuration');
  return createBrowserClient(url,key);
 }
 async function start(){
  if(busy)return;
  setBusy(true);setMessage('');
  try{
   const supabase=client();
   const {data:{user},error:identityError}=await supabase.auth.getUser();
   if(identityError||!user)throw new Error('Sign in again');
   const {data:existing,error:listError}=await supabase.auth.mfa.listFactors();
   if(listError)throw listError;
   if(existing.totp.some(f=>f.status==='verified')){router.refresh();return;}
   // Clear only this account's unfinished TOTP setups, never verified factors.
   for(const item of existing.all.filter(f=>f.factor_type==='totp'&&f.status==='unverified')){
    const {error}=await supabase.auth.mfa.unenroll({factorId:item.id});
    if(error)throw error;
   }
   const {data,error}=await supabase.auth.mfa.enroll({factorType:'totp',friendlyName:'EduCore authenticator'});
   if(error)throw error;
   if(!data.totp.qr_code.startsWith('data:image/svg+xml')&&!data.totp.qr_code.startsWith('data:image/png'))throw new Error('Unexpected QR format');
   setFactor({id:data.id,qr:data.totp.qr_code,secret:data.totp.secret});
  }catch{setMessage('Unable to start authenticator setup. Please retry or sign in again.')}
  finally{setBusy(false)}
 }
 async function verify(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();if(!factor||busy||!/^\d{6}$/.test(code))return;
  setBusy(true);setMessage('');
  try{
   const supabase=client();const {error}=await supabase.auth.mfa.challengeAndVerify({factorId:factor.id,code});
   if(error)throw error;
   setFactor(null);setCode('');router.replace('/workspaces');router.refresh();
  }catch{setMessage('Verification failed. Check the current authenticator code and retry.')}
  finally{setBusy(false)}
 }
 return <section className="fields"><p>Set up a time-based one-time code using an authenticator app. Never share your setup key or verification code.</p>{message&&<p className="notice" role="alert">{message}</p>}{factor?<form className="fields" onSubmit={verify}><img src={factor.qr} alt="Scan this QR code in your authenticator app" width={200} height={200}/><details><summary>Enter setup key manually</summary><code style={{overflowWrap:'anywhere'}}>{factor.secret}</code></details><label>Six-digit code<input value={code} onChange={e=>setCode(e.target.value.replace(/[^0-9]/g,'').slice(0,6))} inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{6}" /></label><button className="button" disabled={busy||code.length!==6}>{busy?'Verifying…':'Verify and enable authenticator'}</button><button type="button" className="button secondary" disabled={busy} onClick={()=>{setFactor(null);setCode('')}}>Restart setup</button></form>:<button className="button" onClick={start} disabled={busy}>{busy?'Starting…':'Set up authenticator'}</button>}</section>
}
