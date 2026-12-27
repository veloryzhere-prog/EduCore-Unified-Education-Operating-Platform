import {NextRequest} from 'next/server';
import {oauthClient,oauthOrigin,oauthRedirect} from '@/lib/supabase/oauth-route';
import {publicConfig} from '@/lib/supabase/config';
import {safeNextPath} from '@/lib/auth-redirect';
export const dynamic='force-dynamic';
export async function GET(request:NextRequest){
 const response=oauthRedirect('/auth?error=oauth');
 if(request.headers.get('sec-fetch-site')==='cross-site')return response;
 const origin=oauthOrigin(request);
 if(!origin){response.headers.set('Location','/auth?error=origin');return response;}
 try{
  const supabase=oauthClient(request,response,origin);
  const {data,error}=await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:origin+'/auth/callback?next='+encodeURIComponent(safeNextPath(request.nextUrl.searchParams.get('next'))),skipBrowserRedirect:true}});
  if(error||!data.url){console.warn('EduCore OAuth start rejected',{status:error?.status,code:error?.code});return response;}
  const target=new URL(data.url);
  const base=new URL(publicConfig().url);
  if(target.origin!==base.origin||target.pathname!=='/auth/v1/authorize')return response;
  response.headers.set('Location',target.toString());
  return response;
 }catch(error){console.warn('EduCore OAuth start exception',{name:error instanceof Error?error.name:'Unknown'});response.headers.set('Location','/auth?error=config');return response;}
}
