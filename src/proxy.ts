import {createServerClient} from '@supabase/ssr';
import {NextRequest,NextResponse} from 'next/server';
import {publicConfig} from '@/lib/supabase/config';
import {requiresAuthentication,legacyDestination} from '@/lib/route-policy.mjs';

type RefreshedCookie={name:string;value:string;options?:any};
function locationFor(request:NextRequest,path:string,cookies:RefreshedCookie[]=[]){
 const destination=request.nextUrl.pathname+request.nextUrl.search;
 const target=new URL(path,request.url);
 target.searchParams.set('next',destination);
 const result=NextResponse.redirect(target);
 result.headers.set('Cache-Control','private, no-store');
 for(const cookie of cookies)result.cookies.set(cookie.name,cookie.value,cookie.options);
 return result;
}

export async function proxy(request:NextRequest){
 let response=NextResponse.next({request});
 const refreshed:RefreshedCookie[]=[];
 const pathname=request.nextUrl.pathname;
 // Only retired compatibility routes redirect; distinct learning pages remain reachable.
 const legacy=legacyDestination(pathname);
 if(legacy){
  const destination=new URL(legacy,request.url);
  destination.search=request.nextUrl.search;
  return NextResponse.redirect(destination);
 }
 // OAuth endpoints manage their own PKCE and redirect cookies.
 if(pathname==='/auth/google'||pathname==='/auth/callback')return response;
 const protectedRoute=requiresAuthentication(pathname);
 const hasAuth=request.cookies.getAll().some(cookie=>/^sb-.*-auth-token(?:\.\d+)?$/.test(cookie.name));
 if(!hasAuth){if(protectedRoute)return locationFor(request,'/auth');return response}
 if(!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||!process.env.NEXT_PUBLIC_SUPABASE_URL){if(protectedRoute)return locationFor(request,'/auth');return response}
 const {url,key}=publicConfig();
 const supabase=createServerClient(url,key,{
  cookies:{
   getAll(){return request.cookies.getAll()},
   setAll(values){
    values.forEach(({name,value,options})=>{
     request.cookies.set(name,value);
     refreshed.push({name,value,options});
     response.cookies.set(name,value,options);
    });
   }
  }
 });
 if(protectedRoute){
  const {data:{user},error}=await supabase.auth.getUser();
  if(error||!user)return locationFor(request,'/auth',refreshed);
  response.headers.set('Cache-Control','private, no-store');
  return response;
 }
 await supabase.auth.getClaims();
 response.headers.set('Cache-Control','private, no-store');
 return response;
}
export const config={matcher:['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)']};
