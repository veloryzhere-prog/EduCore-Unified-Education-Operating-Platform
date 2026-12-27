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
function needsAuth(path:string){return protectedRoots.some(root=>path===root||path.startsWith(root+'/'))}

function legacyDestination(path:string){
 if(path==='/live/preview'||path.startsWith('/live/preview/'))return '/live';
 if(path==='/batch'||path.startsWith('/batch/'))return '/my-batches';
 if(path==='/lectures'||path==='/lecture'||path.startsWith('/lecture/'))return '/video-lectures';
 if(path==='/py')return '/pyqs';
 if(['/practice','/dpp'].some(root=>path===root||path.startsWith(root+'/')))return '/tests';
 if(['/library','/books','/question-bank','/formula-sheets','/flashcards','/ncert','/revision','/saved-questions','/mistakes','/bookmarks','/downloads'].some(root=>path===root||path.startsWith(root+'/')))return '/resources';
 return null;
}
function locationFor(request:NextRequest,path:string,cookies:RefreshedCookie[]=[]){
 const destination=request.nextUrl.pathname+request.nextUrl.search;
 const target=new URL(path,request.url);
 target.searchParams.set('next',destination);
 const result=NextResponse.redirect(target);
 for(const cookie of cookies)result.cookies.set(cookie.name,cookie.value,cookie.options);
 return result;
}

export async function proxy(request:NextRequest){
 let response=NextResponse.next({request});
 const refreshed:RefreshedCookie[]=[];
 const pathname=request.nextUrl.pathname;
 // Old sample-data routes now resolve to the real, published learning catalogues.
 const legacy=legacyDestination(pathname);
 if(legacy){
  const destination=new URL(legacy,request.url);
  destination.search=request.nextUrl.search;
  return NextResponse.redirect(destination);
 }
 // OAuth endpoints manage their own PKCE and redirect cookies.
 if(pathname==='/auth/google'||pathname==='/auth/callback')return response;
 const protectedRoute=needsAuth(pathname);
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
  if(!user.phone_confirmed_at)return locationFor(request,'/?verifyMobile=1',refreshed);
  response.headers.set('Cache-Control','private, no-store');
  return response;
 }
 await supabase.auth.getClaims();
 response.headers.set('Cache-Control','private, no-store');
 return response;
}
export const config={matcher:['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)']};
