'use server';
import {cookies,headers} from 'next/headers';
import {serverClient} from '@/lib/supabase/server';
import {resolveAuthOrigin} from '@/lib/auth-origin.mjs';
import {safeNextPath} from '@/lib/auth-redirect';
import {createGoogleNonce,hashGoogleNonce,readGoogleChallenge,hasGoogleNonce,GOOGLE_NONCE_TTL_SECONDS} from '@/lib/google-identity.mjs';

const production=process.env.NODE_ENV==='production';
const cookieName=production?'__Host-ec-google-challenge':'ec-google-challenge';
const captchaEnabled=!!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
async function trustedOrigin(){
 const h=await headers();
 return resolveAuthOrigin(h.get('origin'),process.env.APP_ORIGIN,!production);
}
export async function prepareGoogleIdentity():Promise<{ok:true;nonce:string}|{ok:false}>{
 if(!await trustedOrigin())return {ok:false};
 const raw=createGoogleNonce(),store=await cookies();
 store.set(cookieName,Date.now()+'.'+raw,{httpOnly:true,secure:production,sameSite:'lax',path:'/',maxAge:GOOGLE_NONCE_TTL_SECONDS});
 return {ok:true,nonce:await hashGoogleNonce(raw)};
}
export async function completeGoogleIdentity(token:unknown,next:unknown,captcha:unknown):Promise<{ok:true;destination:string}|{ok:false;error:string}>{
 if(!await trustedOrigin())return {ok:false,error:'origin'};
 const store=await cookies(),raw=readGoogleChallenge(store.get(cookieName)?.value);
 // Always consume the browser challenge before trying to exchange the token.
 store.delete(cookieName);
 if(!raw||!hasGoogleNonce(token,await hashGoogleNonce(raw)))return {ok:false,error:'expired'};
 const captchaToken=typeof captcha==='string'&&captcha.length<=2048?captcha:'';
 if(captchaEnabled&&!captchaToken)return {ok:false,error:'captcha'};
 try{
  const supabase=await serverClient();
  const {data,error}=await supabase.auth.signInWithIdToken({provider:'google',token:token as string,nonce:raw,options:{captchaToken:captchaToken||undefined}});
  if(error||!data.session){
   return {ok:false,error:error?.status===429?'rate-limit':error?.message.toLowerCase().includes('captcha')?'captcha':'verification'};
  }
  return {ok:true,destination:'/auth/continue?next='+encodeURIComponent(safeNextPath(typeof next==='string'?next:'/home'))};
 }catch{return {ok:false,error:'unavailable'};}
}
