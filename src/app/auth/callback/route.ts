import {NextRequest} from 'next/server';
import {oauthClient,oauthOrigin,oauthRedirect} from '@/lib/supabase/oauth-route';
import {safeNextPath} from '@/lib/auth-redirect';
export const dynamic='force-dynamic';
export async function GET(request:NextRequest){
 const response=oauthRedirect('/auth?error=callback');
 const origin=oauthOrigin(request);
 if(!origin){response.headers.set('Location','/auth?error=origin');return response;}
 const code=request.nextUrl.searchParams.get('code');
 if(!code||request.nextUrl.searchParams.has('error'))return response;
 try{
  const supabase=oauthClient(request,response,origin);
  const {error}=await supabase.auth.exchangeCodeForSession(code);
  if(error){console.warn('EduCore OAuth exchange rejected',{status:error.status,code:error.code});return response;}
  if(request.nextUrl.searchParams.get('flow')==='recovery'){response.headers.set('Location','/auth/reset');return response;}
  const next=safeNextPath(request.nextUrl.searchParams.get('next'));
  const {data:{user}}=await supabase.auth.getUser();
  const destination=user?.phone_confirmed_at
   ?'/auth/continue?next='+encodeURIComponent(next)
   :'/auth/complete-profile?next='+encodeURIComponent(next);
  response.headers.set('Location',destination);
  return response;
 }catch(error){console.warn('EduCore OAuth exchange exception',{name:error instanceof Error?error.name:'Unknown'});response.headers.set('Location','/auth?error=config');return response;}
}
