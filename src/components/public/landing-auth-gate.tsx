'use client';

import {useState,type ReactNode} from 'react';
import {X,GraduationCap,ArrowRight,Smartphone,Mail,ShieldCheck} from 'lucide-react';
import {Password} from '@/components/bolt/password';
import {ActionButton} from '@/components/academic/action-button';
import {passwordSignIn,requestPhoneOtp,verifyPhoneLogin} from '@/app/auth/actions';

const protectedRoots=[
 'home','study','batches','courses','lectures','lecture','notes','pyqs','py','video-lectures',
 'mock-tests','tests','doubts','community','ai','library','my-batches','live','bookmarks','downloads',
 'profile','events','admissions','mentorship','announcements','notifications','achievements','settings',
 'store','cart','wishlist','orders','subscriptions','test-pass','performance','dpp','resources'
];
function protectedPath(path:string){return protectedRoots.some(root=>path==='/'+root||path.startsWith('/'+root+'/'))}

export function LandingAuthGate({children,signedIn,phoneVerified}:{children:ReactNode;signedIn:boolean;phoneVerified:boolean}){
 const [open,setOpen]=useState(false);
 const [next,setNext]=useState('/home');
 const [mode,setMode]=useState<'email'|'phone'>('email');
 const [mobile,setMobile]=useState('');
 const [code,setCode]=useState('');
 const [sent,setSent]=useState(false);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');

 function capture(event:React.MouseEvent<HTMLDivElement>){
  if(signedIn&&phoneVerified)return;
  const target=event.target as HTMLElement|null;
  const anchor=target?.closest('a[href]') as HTMLAnchorElement|null;
  if(!anchor||anchor.target==='_blank'||anchor.hasAttribute('download'))return;
  const url=new URL(anchor.href,window.location.origin);
  if(url.origin!==window.location.origin||!protectedPath(url.pathname))return;
  const destination=url.pathname+url.search+url.hash;
  event.preventDefault();
  event.stopPropagation();
  if(signedIn&&!phoneVerified){
   window.location.assign('/auth/complete-profile?next='+encodeURIComponent(destination));
   return;
  }
  setNext(destination);setMode('email');setSent(false);setMessage('');setOpen(true);
 }

 async function sendCode(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setMessage('');
  const digits=mobile.replace(/\\D/g,'');
  const phone=digits.length===10?'+91'+digits:mobile;
  const result=await requestPhoneOtp(phone);
  setBusy(false);
  if(result.ok){setMobile(result.phone||phone);setSent(true);setMessage(result.message)}
  else setMessage(result.message);
 }

 return <div className="ec-auth-gate-root" onClickCapture={capture}>
  {children}
  {open&&<div className="ec-auth-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setOpen(false)}}>
    <section className="ec-auth-modal" role="dialog" aria-modal="true" aria-labelledby="ec-auth-title">
     <button type="button" className="ec-auth-close" onClick={()=>setOpen(false)} aria-label="Close login"><X size={19}/></button>
     <div className="ec-auth-brand"><span><GraduationCap size={22}/></span><b>EduCore</b></div>
     <span className="ec-auth-eyebrow">YOUR LEARNING STARTS HERE</span>
     <h2 id="ec-auth-title">{mode==='phone'?'Login with your mobile': 'Welcome back'}</h2>
     <p className="ec-auth-subtitle">{mode==='phone'?'Enter the mobile number linked to your account.':'Sign in to continue to your selected course or learning space.'}</p>
     {mode==='email'?<form className="ec-auth-form" action={passwordSignIn}>
       <input type="hidden" name="next" value={next}/>
       <label>Email address<input type="email" name="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required/></label>
       <Password name="password" label="Password"/>
       <div className="ec-auth-form-links"><a href={'/auth?mode=forgot&next='+encodeURIComponent(next)}>Forgot password?</a></div>
       <ActionButton className="ec-auth-submit" pending="Signing in…">Login <ArrowRight size={16}/></ActionButton>
     </form>:!sent?<form className="ec-auth-form" onSubmit={sendCode}>
       <label>Mobile number <span className="ec-auth-input-hint">India · +91</span><input type="tel" inputMode="tel" autoComplete="tel-national" value={mobile} onChange={event=>setMobile(event.target.value)} placeholder="98765 43210" maxLength={16} required/></label>
       <button className="ec-auth-submit" type="submit" disabled={busy}>{busy?'Sending code…':<>Send verification code <ArrowRight size={16}/></>}</button>
     </form>:<form className="ec-auth-form" action={verifyPhoneLogin}>
       <input type="hidden" name="next" value={next}/><input type="hidden" name="phone" value={mobile}/>
       <label>6-digit SMS code<input type="text" name="token" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" minLength={6} maxLength={6} placeholder="Enter code" required/></label>
       <ActionButton className="ec-auth-submit" pending="Verifying…">Verify and continue <ShieldCheck size={16}/></ActionButton>
     </form>}
     {message&&<p className="ec-auth-status" role="status">{message}</p>}
     <div className="ec-auth-divider"><span>OR</span></div>
     <a className="ec-auth-google" href={'/auth/google?next='+encodeURIComponent(next)}>Continue with Google</a>
     <div className="ec-auth-footer">
      <button type="button" onClick={()=>{setMode(mode==='email'?'phone':'email');setSent(false);setMessage('')}}>{mode==='email'?<><Smartphone size={15}/> Use mobile number</>:<><Mail size={15}/> Use email and password</>}</button>
      <span>New to EduCore? <a href={'/auth?mode=register&next='+encodeURIComponent(next)}>Create account</a></span>
     </div>
     <p className="ec-auth-privacy">Your selected destination is kept until authentication is complete.</p>
    </section>
  </div>}
 </div>;
}
