import {createServerClient} from '@supabase/ssr';
import {NextRequest,NextResponse} from 'next/server';
import {publicConfig} from '@/lib/supabase/config';

const studentOnlyRoots=[
 '/home','/study','/batches','/courses','/lectures','/lecture','/notes','/pyqs','/py',
 '/video-lectures','/mock-tests','/tests','/doubts','/community','/ai','/library','/my-batches',
 '/live','/bookmarks','/downloads','/profile','/events','/admissions','/mentorship',
 '/announcements','/notifications','/achievements','/settings','/store','/cart','/wishlist',
 '/orders','/subscriptions','/test-pass','/performance','/dpp','/resources'
];
function needsStudent(path:string){
 return studentOnlyRoots.some(root=>path===root||path.startsWith(root+'/'));
}
function locationFor(request:NextRequest,path:string){
 const destination=request.nextUrl.pathname+request.nextUrl.search;
 return NextResponse.redirect(new URL(path+'?next='+encodeURIComponent(destination),request.url));
}

export async function proxy(request:NextRequest){
 let response=NextResponse.next({request});
 // OAuth endpoints manage their own PKCE and redirect cookies.
 if(request.nextUrl.pathname==='/auth/google'||request.nextUrl.pathname==='/auth/callback')return response;
 const protectedRoute=needsStudent(request.nextUrl.pathname);
 const hasAuth=request.cookies.getAll().some(c=>/^sb-.*-auth-token(?:\\.\\d+)?$/.test(c.name));
 if(!hasAuth){
  if(protectedRoute)return locationFor(request,'/auth');
  return response;
 }
 if(!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||!process.env.NEXT_PUBLIC_SUPABASE_URL){
  if(protectedRoute)return locationFor(request,'/auth');
  return response;
 }
 const {url,key}=publicConfig();
 const refreshed:Array<{name:string;value:string;options?:Record<string,unknown>}>=[];
 const supabase=createServerClient(url,key,{
  cookies:{
   getAll(){return request.cookies.getAll()},
   setAll(values){
    values.forEach(({name,value,options})=>{
     request.cookies.set(name,value);
     refreshed.push({name,value,options:options as Record<string,unknown>|undefined});
     response.cookies.set(name,value,options);
    });
   }
  }
 });
 if(protectedRoute){
  const {data:{user},error}=await supabase.auth.getUser();
  if(error||!user)return locationFor(request,'/auth');
  if(!user.phone_confirmed_at)return locationFor(request,'/auth/complete-profile');
  response.headers.set('Cache-Control','private, no-store');
  return response;
 }
 await supabase.auth.getClaims();
 response.headers.set('Cache-Control','private, no-store');
 return response;
}
export const config={matcher:['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)']};
