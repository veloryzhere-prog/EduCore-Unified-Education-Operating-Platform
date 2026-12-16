import {createServerClient} from '@supabase/ssr';
import {NextRequest,NextResponse} from 'next/server';
import {publicConfig} from '@/lib/supabase/config';
export async function proxy(request:NextRequest){
 let response=NextResponse.next({request});
 // OAuth endpoints own their redirect and PKCE cookies; avoid a competing refresh.
 if(request.nextUrl.pathname==='/auth/google'||request.nextUrl.pathname==='/auth/callback')return response;
 if(!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||!process.env.NEXT_PUBLIC_SUPABASE_URL)return response;
 if(!request.cookies.getAll().some(c=>/^sb-.*-auth-token(?:\.\d+)?$/.test(c.name)))return response;
 const {url,key}=publicConfig();
 const supabase=createServerClient(url,key,{cookies:{getAll(){return request.cookies.getAll()},setAll(values){values.forEach(({name,value})=>request.cookies.set(name,value));response=NextResponse.next({request});values.forEach(({name,value,options})=>response.cookies.set(name,value,options));}}});
 await supabase.auth.getClaims();
 response.headers.set('Cache-Control','private, no-store');
 return response;
}
export const config={matcher:['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)']};
