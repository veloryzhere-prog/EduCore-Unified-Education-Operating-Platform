'use server';

import {redirect} from 'next/navigation';
import {serverClient} from '@/lib/supabase/server';
import {normalizeIndianMobile,safeNextPath} from '@/lib/auth-redirect';

const origin=process.env.APP_ORIGIN||'https://educore-unified-education-operating-platform.aryanrajsingh12on.workers.dev';
const nextQuery=(value:string)=>encodeURIComponent(safeNextPath(value));

export async function passwordSignIn(form:FormData){
 const email=String(form.get('email')||'').trim();
 const password=String(form.get('password')||'');
 const next=safeNextPath(String(form.get('next')||'/home'));
 if(!email||email.length>254||!password||password.length>1024)redirect('/auth?error=credentials&next='+nextQuery(next));
 const supabase=await serverClient();
 const {error}=await supabase.auth.signInWithPassword({email,password});
 if(error)redirect('/auth?error=credentials&next='+nextQuery(next));
 redirect('/auth/continue?next='+nextQuery(next));
}

export async function signOut(){
 const supabase=await serverClient();
 const {error}=await supabase.auth.signOut({scope:'local'});
 if(error)redirect('/home?error=signout');
 redirect('/auth');
}

export async function registerAccount(form:FormData){
 const email=String(form.get('email')||'').trim();
 const password=String(form.get('password')||'');
 const confirmation=String(form.get('confirmation')||'');
 const mobile=normalizeIndianMobile(String(form.get('phone')||''));
 const next=safeNextPath(String(form.get('next')||'/home'));
 if(!email||email.length>254||password.length<10||password.length>128||password!==confirmation||!mobile)
  redirect('/auth?mode=register&error=register&next='+nextQuery(next));
 const s=await serverClient();
 const {data,error}=await s.auth.signUp({
  email,password,
  options:{
   data:{phone_number:mobile},
   emailRedirectTo:origin+'/auth/callback?next='+encodeURIComponent(next)
  }
 });
 if(error)redirect('/auth?mode=register&error=register&next='+nextQuery(next));
 if(data.session)redirect('/auth/complete-profile?next='+nextQuery(next));
 redirect('/auth?notice=confirm&next='+nextQuery(next));
}

export async function requestPhoneOtp(phoneInput:string){
 const phone=normalizeIndianMobile(phoneInput);
 if(!phone)return {ok:false,message:'Enter a valid 10-digit Indian mobile number.'};
 try{
  const s=await serverClient();
  const {error}=await s.auth.signInWithOtp({phone,options:{shouldCreateUser:false}});
  if(error){
   console.warn('EduCore phone OTP request rejected',{status:error.status,code:error.code});
   return {ok:false,message:'We could not send a code right now. Check the number or try again shortly.'};
  }
  return {ok:true,phone,message:'Verification code sent. Check your SMS.'};
 }catch(error){
  console.warn('EduCore phone OTP request failed',{name:error instanceof Error?error.name:'Unknown'});
  return {ok:false,message:'Phone sign-in is temporarily unavailable. Please use email or Google sign-in.'};
 }
}

export async function verifyPhoneLogin(form:FormData){
 const phone=normalizeIndianMobile(String(form.get('phone')||''));
 const token=String(form.get('token')||'').trim();
 const next=safeNextPath(String(form.get('next')||'/home'));
 if(!phone||!/^\\d{6}$/.test(token))redirect('/auth?mode=phone&error=otp&next='+nextQuery(next));
 const s=await serverClient();
 const {error}=await s.auth.verifyOtp({phone,token,type:'sms'});
 if(error)redirect('/auth?mode=phone&error=otp&phone='+encodeURIComponent(phone)+'&next='+nextQuery(next));
 redirect('/auth/continue?next='+nextQuery(next));
}

export async function sendPhoneLoginOtp(form:FormData){
 const phone=normalizeIndianMobile(String(form.get('phone')||''));
 const next=safeNextPath(String(form.get('next')||'/home'));
 if(!phone)redirect('/auth?mode=phone&error=phone&next='+nextQuery(next));
 const result=await requestPhoneOtp(phone);
 if(!result.ok)redirect('/auth?mode=phone&error=send&next='+nextQuery(next));
 redirect('/auth?mode=phone&sent=1&phone='+encodeURIComponent(phone)+'&next='+nextQuery(next));
}

export async function requestMobileVerification(form:FormData){
 const phone=normalizeIndianMobile(String(form.get('phone')||''));
 const next=safeNextPath(String(form.get('next')||'/home'));
 if(!phone)redirect('/auth/complete-profile?error=phone&next='+nextQuery(next));
 const s=await serverClient();
 const {data:{user},error:userError}=await s.auth.getUser();
 if(userError||!user)redirect('/auth?next='+nextQuery(next));
 if(user.phone===phone&&user.phone_confirmed_at)redirect('/auth/continue?next='+nextQuery(next));
 const {error}=await s.auth.updateUser({phone});
 if(error){
  console.warn('EduCore mobile verification request rejected',{status:error.status,code:error.code});
  redirect('/auth/complete-profile?error=send&phone='+encodeURIComponent(phone)+'&next='+nextQuery(next));
 }
 redirect('/auth/complete-profile?sent=1&phone='+encodeURIComponent(phone)+'&next='+nextQuery(next));
}

export async function verifyMobileVerification(form:FormData){
 const phone=normalizeIndianMobile(String(form.get('phone')||''));
 const token=String(form.get('token')||'').trim();
 const next=safeNextPath(String(form.get('next')||'/home'));
 if(!phone||!/^\\d{6}$/.test(token))redirect('/auth/complete-profile?error=otp&next='+nextQuery(next));
 const s=await serverClient();
 const {error}=await s.auth.verifyOtp({phone,token,type:'phone_change'});
 if(error)redirect('/auth/complete-profile?error=otp&phone='+encodeURIComponent(phone)+'&sent=1&next='+nextQuery(next));
 redirect('/auth/continue?next='+nextQuery(next));
}

export async function requestPasswordReset(form:FormData){
 const email=String(form.get('email')||'').trim();
 const next=safeNextPath(String(form.get('next')||'/home'));
 if(!email||email.length>254)redirect('/auth?mode=forgot&error=reset&next='+nextQuery(next));
 const s=await serverClient();
 const {error}=await s.auth.resetPasswordForEmail(email,{redirectTo:origin+'/auth/callback?flow=recovery'});
 if(error)redirect('/auth?mode=forgot&error=reset&next='+nextQuery(next));
 redirect('/auth?mode=forgot&notice=reset&next='+nextQuery(next));
}

export async function updatePassword(form:FormData){
 const password=String(form.get('password')||'');
 const confirmation=String(form.get('confirmation')||'');
 if(password.length<10||password.length>128||password!==confirmation)redirect('/auth/reset?error=1');
 const s=await serverClient();
 const {data:{user}}=await s.auth.getUser();
 if(!user)redirect('/auth');
 const {error}=await s.auth.updateUser({password});
 if(error)redirect('/auth/reset?error=1');
 redirect('/auth/continue?next=%2Fhome%3Fnotice%3Dpassword');
}
