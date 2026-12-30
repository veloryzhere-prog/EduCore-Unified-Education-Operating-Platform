'use server';
import {redirect} from 'next/navigation';
import {headers} from 'next/headers';
import {EDUCORE_ORIGIN,resolveAuthOrigin} from '@/lib/auth-origin.mjs';
import {serverClient} from '@/lib/supabase/server';
import {normalizeIndianMobile,safeNextPath} from '@/lib/auth-redirect';
import {validRegistrationEmail} from '@/features/student/release/contracts.mjs';
const configuredOrigin=process.env.APP_ORIGIN;
async function requestAuthOrigin(){
 const requestHeaders=await headers();
 const local=process.env.NODE_ENV!=='production';
 return resolveAuthOrigin(requestHeaders.get('origin'),configuredOrigin,local)||EDUCORE_ORIGIN;
}
const nextQuery=(value:string)=>encodeURIComponent(safeNextPath(value));
const captchaEnabled=!!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
function readCaptcha(value:FormDataEntryValue|null){const token=typeof value==='string'?value.trim():'';return token.length>0&&token.length<=2048?token:''}
function captchaMissing(token:string){return captchaEnabled&&!token}
function authErrorPath(landing:boolean,mode:'login'|'register',error:string,next:string){return (landing?'/?authMode='+mode+'&authError=':'/auth?mode='+mode+'&error=')+error+'&next='+nextQuery(next)}
export async function passwordSignIn(form:FormData){
 const identifier=String(form.get('identifier')||form.get('email')||'').trim();
 const password=String(form.get('password')||''),captchaToken=readCaptcha(form.get('captchaToken'));
 const next=safeNextPath(String(form.get('next')||'/home')),landing=form.get('returnTo')==='landing';
 const fail=(error:string):never=>redirect(authErrorPath(landing,'login',error,next));
 if(!identifier||identifier.length>254||!password||password.length>1024)return fail('credentials');
 if(captchaMissing(captchaToken))return fail('captcha');
 const supabase=await serverClient(),options={captchaToken:captchaToken||undefined};
 const emailLogin=identifier.includes('@'),phone=emailLogin?null:normalizeIndianMobile(identifier);
 if(!emailLogin&&!phone)return fail('phone');
 const {error}=emailLogin
  ?await supabase.auth.signInWithPassword({email:identifier,password,options})
  :await supabase.auth.signInWithPassword({phone:phone!,password,options});
 if(error){
  if(error.message.toLowerCase().includes('captcha'))return fail('captcha');
  if(error.status===429)return fail('rate-limit');
  if(error.status&&error.status>=500)return fail('unavailable');
  return fail('credentials');
 }
 redirect('/auth/continue?next='+nextQuery(next));
}
export async function registerAccount(form:FormData){
 const fullName=String(form.get('full_name')||'').trim().slice(0,100);
 const password=String(form.get('password')||''),confirmation=String(form.get('confirmation')||'');
 const email=String(form.get('email')||'').trim(),captchaToken=readCaptcha(form.get('captchaToken'));
 const next=safeNextPath(String(form.get('next')||'/home')),landing=form.get('returnTo')==='landing';
 const fail=(error:string):never=>redirect(authErrorPath(landing,'register',error,next));
 if(!validRegistrationEmail(email)||fullName.length<2)return fail('register');
 if(password.length<10||password.length>128||password!==confirmation)return fail('register');
 if(captchaMissing(captchaToken))return fail('captcha');
 const supabase=await serverClient();
 const origin=await requestAuthOrigin();
 const {data,error}=await supabase.auth.signUp({
  email,password,
  options:{captchaToken:captchaToken||undefined,emailRedirectTo:origin+'/auth/callback?next='+nextQuery(next),data:{full_name:fullName}}
 });
 if(error)return fail(error.message.toLowerCase().includes('captcha')?'captcha':'register');
 // Never create a secondary phone identity without separate verification.
 if(!data.session)return redirect((landing?'/?authMode=register&authNotice=confirmation':'/auth?mode=register&notice=confirmation')+'&next='+nextQuery(next));
 if(!data.user?.email_confirmed_at){await supabase.auth.signOut({scope:'local'});return fail('confirmation');}
 redirect('/auth/continue?next='+nextQuery(next));
}
export async function signOut(form?:FormData){
 const supabase=await serverClient(),{error}=await supabase.auth.signOut({scope:'local'});
 if(error)redirect(form?.get('returnTo')==='/account/security'?'/account/security?error=signout':'/home?error=signout');redirect('/auth');
}
export async function signOutEverywhere(form?:FormData){
 const supabase=await serverClient(),{error}=await supabase.auth.signOut({scope:'global'});
 if(error)redirect(form?.get('returnTo')==='/account/security'?'/account/security?error=signout':'/profile?error=signout');redirect('/auth');
}
// Legacy email accounts can still request a reset link; mobile accounts do not use phone codes.
export async function requestPasswordReset(form:FormData){
 const email=String(form.get('email')||'').trim(),captchaToken=readCaptcha(form.get('captchaToken'));
 const next=safeNextPath(String(form.get('next')||'/home'));
 if(!email||email.length>254)redirect('/auth?mode=forgot&error=reset&next='+nextQuery(next));
 if(captchaMissing(captchaToken))redirect('/auth?mode=forgot&error=captcha&next='+nextQuery(next));
 const supabase=await serverClient();
 const origin=await requestAuthOrigin();
 const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:origin+'/auth/callback?flow=recovery',captchaToken:captchaToken||undefined});
 if(error)redirect('/auth?mode=forgot&error='+(error.message.toLowerCase().includes('captcha')?'captcha':'reset')+'&next='+nextQuery(next));
 redirect('/auth?mode=forgot&notice=reset&next='+nextQuery(next));
}
export async function updatePassword(form:FormData){
 const password=String(form.get('password')||''),confirmation=String(form.get('confirmation')||'');
 if(password.length<10||password.length>128||password!==confirmation)redirect('/auth/reset?error=1');
 const supabase=await serverClient(),{data:{user}}=await supabase.auth.getUser();
 if(!user)redirect('/auth');
 const {error}=await supabase.auth.updateUser({password});
 if(error)redirect('/auth/reset?error=1');
 redirect('/auth/continue?next=%2Fhome%3Fnotice%3Dpassword');
}

