'use client';

import {useState} from 'react';
import {ArrowRight,ShieldCheck} from 'lucide-react';
import {requestPhoneOtp,verifyPhoneLogin} from '@/app/auth/actions';
import {TurnstileField} from '@/components/auth/turnstile-field';

export function LandingPhoneLogin(){
 const [mobile,setMobile]=useState(''),[sent,setSent]=useState(false),[phone,setPhone]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[captchaToken,setCaptchaToken]=useState('');
 async function send(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setMessage('');
  const digits=mobile.replace(/\D/g,''),input=digits.length===10?'+91'+digits:mobile;
  const result=await requestPhoneOtp(input,captchaToken);
  setBusy(false);
  if(result.ok){setPhone(result.phone||input);setSent(true);setMessage(result.message);setCaptchaToken('')}
  else setMessage(result.message);
 }
 if(sent)return <div className="ec-pw-phone-login">
  <form className="ec-pw-phone-form ec-pw-phone-form-code" action={verifyPhoneLogin}>
   <input type="hidden" name="phone" value={phone}/><input type="hidden" name="next" value="/home"/>
   <input name="token" aria-label="SMS verification code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" minLength={6} maxLength={6} placeholder="Enter 6-digit code" required/>
   <button type="submit" aria-label="Verify mobile number"><ShieldCheck size={18}/></button>
  </form>
  <p role="status" className="ec-pw-phone-status">{message}</p>
  <button type="button" className="ec-pw-phone-resend" onClick={()=>{setSent(false);setMessage('');setCaptchaToken('')}}>Change mobile number</button>
 </div>;
 return <div className="ec-pw-phone-login">
  <form className="ec-pw-phone-form" onSubmit={send}>
   <span>+91</span>
   <input type="tel" inputMode="numeric" autoComplete="tel-national" value={mobile} onChange={event=>setMobile(event.target.value)} maxLength={10} pattern="[6-9][0-9]{9}" placeholder="Enter mobile number" aria-label="Enter mobile number" required/>
   <button type="submit" aria-label="Send mobile verification code" disabled={busy}>{busy?'…':<ArrowRight size={19}/>}</button>
  </form>
  <TurnstileField onToken={setCaptchaToken}/>
  {message&&<p className="ec-pw-phone-status" role="alert">{message}</p>}
 </div>;
}
