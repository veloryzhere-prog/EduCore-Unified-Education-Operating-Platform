'use server';

import {redirect} from 'next/navigation';
import {serverClient} from '@/lib/supabase/server';
import {normalizeIndianMobile,safeNextPath} from '@/lib/auth-redirect';

const origin=process.env.APP_ORIGIN||'https://educore-unified-education-operating-platform.aryanrajsingh12on.workers.dev';
const nextQuery=(value:string)=>encodeURIComponent(safeNextPath(value));
const captchaEnabled=!!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
function readCaptcha(value:FormDataEntryValue|null){const token=typeof value==='string'?value.trim():'';return token.length>0&&token.length<=2048?token:''}
function captchaMissing(token:string){return captchaEnabled&&!token}
async function verifyTurnstileToken(token:string){
 const secret=process.env.TURNSTILE_SECRET_KEY||process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY;
 if(!captchaEnabled)return true;
 if(!secret||!token)return false;
 try{
  const response=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
   method:'POST',
   headers:{'content-type':'application/x-www-form-urlencoded'},
   body:new URLSearchParams({secret,response:token})
  });
  if(!response.ok)return false;
  const result=await response.json() as {success?:boolean};
  return result.success===true;
 }catch{return false}
}

export async function passwordSignIn(form:FormData){
 const email=String(form.get('email')||'').trim(),password=String(form.get('password')||''),captchaToken=readCaptcha(form.get('captchaToken')),next=safeNextPath(String(form.get('next')||'/home')),landing=form.get('returnTo')==='landing';
 const fail=(error:string)=>redirect((landing?'/?authMode=email&authError=':'/auth?error=')+error+'&next='+nextQuery(next));
 if(!email||email.length>254||!password||password.length>1024)fail('credentials');
 if(captchaMissing(captchaToken))fail('captcha');
 const supabase=await serverClient();
 const {error}=await supabase.auth.signInWithPassword({email,password,options:{captchaToken:captchaToken||undefined}});
 if(error)fail(error.message.toLowerCase().includes('captcha')?'captcha':'credentials');
 redirect('/auth/continue?next='+nextQuery(next));
}
export async function signOut(){
 const supabase=await serverClient();const {error}=await supabase.auth.signOut({scope:'local'});
 if(error)redirect('/home?error=signout');redirect('/auth');
}
export async function signOutEverywhere(){
 const supabase=await serverClient();const {error}=await supabase.auth.signOut({scope:'global'});
 if(error)redirect('/profile?error=signout');redirect('/auth');
}
export async function registerAccount(form:FormData){
 const email=String(form.get('email')||'').trim(),password=String(form.get('password')||''),confirmation=String(form.get('confirmation')||''),mobile=normalizeIndianMobile(String(form.get('phone')||'')),captchaToken=readCaptcha(form.get('captchaToken')),next=safeNextPath(String(form.get('next')||'/home')),landing=form.get('returnTo')==='landing';
 const fail=(error:string):never=>redirect((landing?'/?authMode=register&authError=':'/auth?mode=register&error=')+error+'&next='+nextQuery(next));
 if(!email||email.length>254||password.length<10||password.length>128||password!==confirmation||!mobile)return fail('register');
 if(captchaMissing(captchaToken))return fail('captcha');
 const s=await serverClient();
 const {data,error}=await s.auth.signUp({email,password,options:{captchaToken:captchaToken||undefined,data:{phone_number:mobile},emailRedirectTo:origin+'/auth/callback?next='+encodeURIComponent(next)}});
 if(error)fail(error.message.toLowerCase().includes('captcha')?'captcha':'register');
 if(data.session)redirect('/?verifyMobile=1&phone='+encodeURIComponent(mobile)+'&next='+nextQuery(next));
 redirect(landing?'/?authMode=register&authNotice=confirm&next='+nextQuery(next):'/auth?notice=confirm&next='+nextQuery(next));
}
export async function requestPhoneOtp(phoneInput:string,captchaInput=''){
 const phone=normalizeIndianMobile(phoneInput),captchaToken=captchaInput.trim().slice(0,8192);
 if(!phone)return {ok:false,message:'Enter a valid 10-digit Indian mobile number.'};
 if(captchaMissing(captchaToken))return {ok:false,message:'Complete the security check before requesting an SMS code.'};
 try{
  const s=await serverClient(),{error}=await s.auth.signInWithOtp({phone,options:{shouldCreateUser:false,captchaToken:captchaToken||undefined}});
  if(error){console.warn('EduCore phone OTP request rejected',{status:error.status,code:error.code});return {ok:false,message:error.message.toLowerCase().includes('captcha')?'Security verification failed. Please complete the check again.':'We could not send a code right now. Check the number or try again shortly.'}}
  return {ok:true,phone,message:'Verification code sent. Check your SMS.'};
 }catch(error){console.warn('EduCore phone OTP request failed',{name:error instanceof Error?error.name:'Unknown'});return {ok:false,message:'Phone sign-in is temporarily unavailable. Please use email or Google sign-in.'}}
}
export async function verifyPhoneLogin(form:FormData){
 const phone=normalizeIndianMobile(String(form.get('phone')||'')),token=String(form.get('token')||'').trim(),next=safeNextPath(String(form.get('next')||'/home'));
 if(!phone||!/^\d{6}$/.test(token))redirect('/auth?mode=phone&error=otp&next='+nextQuery(next));
 const s=await serverClient(),{error}=await s.auth.verifyOtp({phone,token,type:'sms'});
 if(error)redirect('/auth?mode=phone&error=otp&phone='+encodeURIComponent(phone)+'&next='+nextQuery(next));
 redirect('/auth/continue?next='+nextQuery(next));
}
export async function sendPhoneLoginOtp(form:FormData){
 const phone=normalizeIndianMobile(String(form.get('phone')||'')),captchaToken=readCaptcha(form.get('captchaToken')),next=safeNextPath(String(form.get('next')||'/home'));
 if(!phone)redirect('/auth?mode=phone&error=phone&next='+nextQuery(next));
 if(captchaMissing(captchaToken))redirect('/auth?mode=phone&error=captcha&next='+nextQuery(next));
 const result=await requestPhoneOtp(phone,captchaToken);
 if(!result.ok)redirect('/auth?mode=phone&error=send&next='+nextQuery(next));
 redirect('/auth?mode=phone&sent=1&phone='+encodeURIComponent(phone)+'&next='+nextQuery(next));
}
function mobileOnboardingUrl(landing:boolean,params:string){
 const base=landing?'/?verifyMobile=1':'/auth/complete-profile';
 return base+(base.includes('?')?'&':'?')+params;
}
export async function requestMobileVerification(form:FormData){
 const phone=normalizeIndianMobile(String(form.get('phone')||'')),captchaToken=readCaptcha(form.get('captchaToken')),next=safeNextPath(String(form.get('next')||'/home')),landing=form.get('returnTo')==='landing';
 const route=(params:string)=>mobileOnboardingUrl(landing,params+'&next='+nextQuery(next));
 if(!phone)redirect(route('error=phone'));
 if(captchaMissing(captchaToken))redirect(route('error=captcha'));
 if(captchaEnabled&&!await verifyTurnstileToken(captchaToken))redirect(route('error=captcha'));
 const s=await serverClient(),{data:{user},error:userError}=await s.auth.getUser();
 if(userError||!user)redirect('/auth?next='+nextQuery(next));
 if(user.phone===phone&&user.phone_confirmed_at)redirect('/auth/continue?next='+nextQuery(next));
 const {error}=await s.auth.updateUser({phone});
 if(error){console.warn('EduCore mobile verification request rejected',{status:error.status,code:error.code});redirect(route('error=send&phone='+encodeURIComponent(phone)))}
 redirect(route('sent=1&phone='+encodeURIComponent(phone)));
}
export async function verifyMobileVerification(form:FormData){
 const phone=normalizeIndianMobile(String(form.get('phone')||'')),token=String(form.get('token')||'').trim(),next=safeNextPath(String(form.get('next')||'/home')),landing=form.get('returnTo')==='landing';
 const route=(params:string)=>mobileOnboardingUrl(landing,params+'&next='+nextQuery(next));
 if(!phone||!/^\d{6}$/.test(token))redirect(route('error=otp&sent=1&phone='+encodeURIComponent(phone||'')));
 const s=await serverClient(),{error}=await s.auth.verifyOtp({phone,token,type:'phone_change'});
 if(error)redirect(route('error=otp&sent=1&phone='+encodeURIComponent(phone)));
 redirect('/auth/continue?next='+nextQuery(next));
}
export async function requestPasswordReset(form:FormData){
 const email=String(form.get('email')||'').trim(),captchaToken=readCaptcha(form.get('captchaToken')),next=safeNextPath(String(form.get('next')||'/home'));
 if(!email||email.length>254)redirect('/auth?mode=forgot&error=reset&next='+nextQuery(next));
 if(captchaMissing(captchaToken))redirect('/auth?mode=forgot&error=captcha&next='+nextQuery(next));
 const s=await serverClient(),{error}=await s.auth.resetPasswordForEmail(email,{redirectTo:origin+'/auth/callback?flow=recovery',captchaToken:captchaToken||undefined});
 if(error)redirect('/auth?mode=forgot&error='+(error.message.toLowerCase().includes('captcha')?'captcha':'reset')+'&next='+nextQuery(next));
 redirect('/auth?mode=forgot&notice=reset&next='+nextQuery(next));
}
export async function updatePassword(form:FormData){
 const password=String(form.get('password')||''),confirmation=String(form.get('confirmation')||'');
 if(password.length<10||password.length>128||password!==confirmation)redirect('/auth/reset?error=1');
 const s=await serverClient(),{data:{user}}=await s.auth.getUser();
 if(!user)redirect('/auth');
 const {error}=await s.auth.updateUser({password});
 if(error)redirect('/auth/reset?error=1');
 redirect('/auth/continue?next=%2Fhome%3Fnotice%3Dpassword');
}
