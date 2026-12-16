import {createServerClient} from '@supabase/ssr';
import {NextRequest,NextResponse} from 'next/server';
import {resolveAuthOrigin} from '@/lib/auth-origin.mjs';
import {publicConfig} from './config';

export function oauthRedirect(location:string){
 return new NextResponse(null,{status:303,headers:{Location:location,'Cache-Control':'private, no-store, max-age=0','Referrer-Policy':'no-referrer'}});
}
export function oauthOrigin(request:NextRequest){
 return resolveAuthOrigin(request.nextUrl.origin,process.env.APP_ORIGIN,process.env.NODE_ENV!=='production');
}
export function oauthClient(request:NextRequest,response:NextResponse,origin:string){
 const {url,key}=publicConfig();
 return createServerClient(url,key,{
  auth:{flowType:'pkce'},
  cookieOptions:{path:'/',sameSite:'lax',secure:origin.startsWith('https:')},
  cookies:{
   getAll(){return request.cookies.getAll()},
   setAll(values){for(const {name,value,options} of values){request.cookies.set(name,value);response.cookies.set(name,value,options);}}
  }
 });
}
