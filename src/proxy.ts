import {createServerClient} from '@supabase/ssr';
import {NextRequest,NextResponse} from 'next/server';
import {publicConfig} from '@/lib/supabase/config';

type RefreshedCookie={name:string;value:string;options?:any};
const protectedRoots=[
 '/home','/study','/batch','/batches','/courses','/lectures','/lecture','/notes','/pyqs','/py',
 '/video-lectures','/mock-tests','/tests','/books','/question-bank','/formula-sheets','/flashcards',
 '/ncert','/revision','/saved-questions','/mistakes','/practice','/doubts','/community','/ai',
 '/library','/my-batches','/live','/bookmarks','/downloads','/profile','/events','/admissions',
 '/mentorship','/announcements','/notifications','/achievements','/settings','/store','/cart',
 '/wishlist','/orders','/subscriptions','/test-pass','/performance','/dpp','/resources',
 '/certificates','/account','/teacher','/parent','/admin','/finance','/institution-workspaces',
 '/learning','/classes','/assessments','/discussions','/whiteboard','/calendar','/commerce','/security'
];
function needsAuth(path:string){
 return protectedRoots.some(root=>path===root||path.startsWith(root+'/'));
}
function locationFor(request:NextRequest,path:string,cookies:RefreshedCookie[]=[]){
 const destination=request.nextUrl.pathname+request.nextUrl.search;
 const result=NextResponse.redirect(new URL(path+'?next='+encodeURIComponent(destination),request.url));
 for(const cookie of cookies)result.cookies.set(cookie.name,cookie.value,cookie.options);
 return result;
}

export async function proxy(request:NextRequest){
 let response=NextResponse.next({request});
 const refreshed:RefreshedCookie[]=[];
 // OAuth endpoints manage their own PKCE and redirect cookies.
 if(request.nextUrl.pathname==='/auth/google'||request.nextUrl.pathname==='/auth/callback')return response;
 const protectedRoute=needsAuth(request.nextUrl.pathname);
 const hasAuth=request.cookies.getAll().some(c=>/^sb-.*-auth-token(?:\.\d+)?$/.test(c.name));
 if(!hasAuth){
  if(protectedRoute)return locationFor(request,'/auth');
  return response;
 }
 if(!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||!process.env.NEXT_PUBLIC_SUPABASE_URL){
  if(protectedRoute)return locationFor(request,'/auth');
  return response;
 }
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
  if(!user.phone_confirmed_at)return locationFor(request,'/auth/complete-profile',refreshed);
  response.headers.set('Cache-Control','private, no-store');
  return response;
 }
 await supabase.auth.getClaims();
 response.headers.set('Cache-Control','private, no-store');
 return response;
}
export const config={matcher:['/((?!_next/static|_next/image|favicon.ico|.*\.(?:svg|png|jpg|jpeg|gif|webp)$).*)']};
