import {NextRequest,NextResponse} from 'next/server';
import {serverClient} from '@/lib/supabase/server';
import {appOrigin} from '@/lib/supabase/config';
export async function GET(request:NextRequest){
 const code=request.nextUrl.searchParams.get('code');
 if(code){const supabase=await serverClient();const {error}=await supabase.auth.exchangeCodeForSession(code);if(!error)return NextResponse.redirect(appOrigin()+'/workspaces');}
 return NextResponse.redirect(appOrigin()+'/auth?error=callback');
}
