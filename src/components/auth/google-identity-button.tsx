'use client';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {prepareGoogleIdentity,completeGoogleIdentity} from '@/app/auth/google-identity-actions';
import {TurnstileField} from './turnstile-field';

// Public OAuth client ID from the existing EduCore Google provider, never a client secret.
const clientId=process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID||'922304213061-215a8uopr083jg0slo48uhc54kdj8hee.apps.googleusercontent.com';
const captchaEnabled=!!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
type Credential={credential?:string};
type GoogleIdentityApi={
 initialize:(options:{client_id:string;callback:(response:Credential)=>void;nonce:string;ux_mode:'popup';auto_select:boolean;use_fedcm_for_button:boolean;button_auto_select:boolean})=>void;
 renderButton:(element:HTMLElement,options:{type:'standard';theme:'outline';size:'large';shape:'pill';text:'continue_with';logo_alignment:'left';width:number})=>void;
};
declare global{interface Window{google?:{accounts:{id:GoogleIdentityApi}}}}
let googleScript:Promise<GoogleIdentityApi>|null=null;
function loadGoogle():Promise<GoogleIdentityApi>{
 if(window.google?.accounts.id)return Promise.resolve(window.google.accounts.id);
 if(googleScript)return googleScript;
 googleScript=new Promise<GoogleIdentityApi>((resolve,reject)=>{
  let script=document.querySelector<HTMLScriptElement>('script[data-educore-google-identity]');
  const created=!script;
  if(!script){script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.async=true;script.defer=true;script.dataset.educoreGoogleIdentity='true';}
  const element=script;
  const cleanup=()=>{window.clearTimeout(timer);element.removeEventListener('load',loaded);element.removeEventListener('error',failed)};
  const loaded=()=>{const api=window.google?.accounts.id;if(!api){failed();return}cleanup();resolve(api)};
  const failed=()=>{cleanup();element.remove();reject(new Error('Google identity unavailable'))};
  const timer=window.setTimeout(failed,10000);
  element.addEventListener('load',loaded);element.addEventListener('error',failed);
  if(created)document.head.appendChild(element);
 }).catch(error=>{googleScript=null;throw error});
 return googleScript;
}
const errors:Record<string,string>={
 expired:'This sign-in request expired. Start a new Google sign-in.',
 captcha:'Complete the security check again before retrying.',
 'rate-limit':'Too many sign-in attempts. Wait a moment and try again.',
 origin:'Google sign-in is not available from this address.',
 verification:'Google sign-in could not be verified. Try again or use the alternate sign-in method.',
 unavailable:'Google sign-in is temporarily unavailable.'
};
export function GoogleIdentityButton({next,fallback}:{next:string;fallback:ReactNode}){
 const mount=useRef<HTMLDivElement>(null),captchaRef=useRef(''),nextRef=useRef(next);
 const [captcha,setCaptcha]=useState(''),[attempt,setAttempt]=useState(0),[state,setState]=useState<'loading'|'ready'|'busy'|'error'>('loading'),[message,setMessage]=useState('');
 const canStart=!captchaEnabled||!!captcha;
 useEffect(()=>{nextRef.current=next},[next]);
 useEffect(()=>{
  if(!canStart)return;
  let active=true,submitted=false;
  const element=mount.current;
  setState('loading');setMessage('');
  async function setup(){
   try{
    const google=await loadGoogle();
    if(!active||!element)return;
    const challenge=await prepareGoogleIdentity();
    if(!active)return;
    if(!challenge.ok)throw new Error('Challenge unavailable');
    google.initialize({
     client_id:clientId,nonce:challenge.nonce,ux_mode:'popup',auto_select:false,use_fedcm_for_button:true,button_auto_select:false,
     callback:async response=>{
      if(!active||submitted||!response.credential)return;
      submitted=true;setState('busy');
      try{
       const result=await completeGoogleIdentity(response.credential,nextRef.current,captchaRef.current);
       if(!active)return;
       if(result.ok){window.location.assign(result.destination);return}
       setMessage(errors[result.error]||errors.verification);setState('error');
      }catch{if(active){setMessage(errors.unavailable);setState('error')}}
     }
    });
    element.replaceChildren();
    google.renderButton(element,{type:'standard',theme:'outline',size:'large',shape:'pill',text:'continue_with',logo_alignment:'left',width:Math.min(400,Math.max(180,Math.floor(element.clientWidth||320)))});
    setState('ready');
   }catch{if(active){setState('error');setMessage('Google sign-in could not load. You can use the alternate sign-in method.')}}
  }
  void setup();
  return()=>{active=false;element?.replaceChildren()};
 },[attempt,canStart]);
 function retry(){setMessage('');setState('loading');if(captchaEnabled){captchaRef.current='';setCaptcha('')}setAttempt(n=>n+1)}
 return <div className="ec-google-identity">
  {captchaEnabled&&<TurnstileField key={attempt} name="" onToken={value=>{captchaRef.current=value;setCaptcha(value)}}/>}
  <div className="ec-google-identity-mount" ref={mount} hidden={!canStart||state==='busy'||state==='error'}/>
  {state==='loading'&&canStart&&<p role="status">Preparing Google sign-in…</p>}
  {!canStart&&<p role="status">Complete the security check to continue with Google.</p>}
  {state==='busy'&&<p role="status" aria-live="polite">Signing in securely…</p>}
  {state==='error'&&<><p role="alert">{message}</p><button className="ec-google-identity-retry" type="button" onClick={retry}>Retry Google sign-in</button></>}
  {state==='ready'&&canStart&&<a className="ec-google-identity-alternate" href={'/auth/google?next='+encodeURIComponent(next)}>Use legacy Google redirect (Supabase)</a>}
  {state==='error'&&<details><summary className="ec-google-identity-alternate">Use legacy Google redirect (Supabase)</summary>{fallback}</details>}
 </div>;
}
