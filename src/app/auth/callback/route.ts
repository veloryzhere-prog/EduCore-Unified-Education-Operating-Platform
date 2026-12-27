import {NextRequest} from 'next/server';
import {oauthClient,oauthOrigin,oauthRedirect} from '@/lib/supabase/oauth-route';
import {normalizeIndianMobile,safeNextPath} from '@/lib/auth-redirect';

export const dynamic='force-dynamic';
type EmailOtpType='signup'|'invite'|'magiclink'|'recovery'|'email_change'|'email';

function isEmailOtpType(value:string|null):value is EmailOtpType{
 return value==='signup'||value==='invite'||value==='magiclink'||value==='recovery'||value==='email_change'||value==='email';
}

export async function GET(request:NextRequest){
 const response=oauthRedirect('/auth?error=callback');
 const origin=oauthOrigin(request);
 if(!origin){response.headers.set('Location','/auth?error=origin');return response;}
 if(request.nextUrl.searchParams.has('error'))return response;
 const code=request.nextUrl.searchParams.get('code');
 const tokenHash=request.nextUrl.searchParams.get('token_hash');
 const emailType=request.nextUrl.searchParams.get('type');
 const flow=request.nextUrl.searchParams.get('flow');
 if(!code&&(!tokenHash||!isEmailOtpType(emailType)))return response;
 try{
  const supabase=oauthClient(request,response,origin);
  if(code){
   const {error}=await supabase.auth.exchangeCodeForSession(code);
   if(error){console.warn('EduCore auth code exchange rejected',{status:error.status,code:error.code});return response;}
  }else if(tokenHash&&isEmailOtpType(emailType)){
   const {error}=await supabase.auth.verifyOtp({token_hash:tokenHash,type:emailType});
   if(error){console.warn('EduCore email token verification rejected',{status:error.status,code:error.code,type:emailType});return response;}
  }
  if(flow==='recovery'||emailType==='recovery'){
   response.headers.set('Location','/auth/reset');
   return response;
  }
  const next=safeNextPath(request.nextUrl.searchParams.get('next'));
  const {data:{user},error:userError}=await supabase.auth.getUser();
  if(userError||!user){response.headers.set('Location','/auth?error=session');return response;}
  const metadataPhone=typeof user.user_metadata?.phone_number==='string'?normalizeIndianMobile(user.user_metadata.phone_number):null;
  const destination=user.phone_confirmed_at
   ?'/auth/continue?next='+encodeURIComponent(next)
   :'/?verifyMobile=1'+(metadataPhone?'&phone='+encodeURIComponent(metadataPhone):'')+'&next='+encodeURIComponent(next);
  response.headers.set('Location',destination);
  return response;
 }catch(error){
  console.warn('EduCore auth callback exception',{name:error instanceof Error?error.name:'Unknown'});
  response.headers.set('Location','/auth?error=config');
  return response;
 }
}
