'use server';
import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {serverClient} from '@/lib/supabase/server';
export async function passwordSignIn(form:FormData){
 const email=String(form.get('email')||'').trim();
 const password=String(form.get('password')||'');
 if(!email||email.length>254||!password||password.length>1024)redirect('/auth?error=credentials');
 const supabase=await serverClient();
 const {error}=await supabase.auth.signInWithPassword({email,password});
 if(error)redirect('/auth?error=credentials');
 redirect('/auth/continue');
}
export async function signOut(){
 const supabase=await serverClient();
 const {error}=await supabase.auth.signOut({scope:'local'});
 if(error)redirect('/home?error=signout');
 (await cookies()).delete('educore_ui_preview');
 redirect('/auth');
}

const origin='https://educore-unified-education-operating-platform.aryanrajsingh12on.workers.dev';
export async function registerAccount(form:FormData){
 const email=String(form.get('email')||'').trim(),password=String(form.get('password')||''),confirmation=String(form.get('confirmation')||'');
 if(!email||email.length>254||password.length<10||password.length>128||password!==confirmation)redirect('/auth?mode=register&error=register');
 const s=await serverClient();const {data,error}=await s.auth.signUp({email,password,options:{emailRedirectTo:origin+'/auth/callback'}});
 if(error)redirect('/auth?mode=register&error=register');
 if(data.session)redirect('/auth/continue');redirect('/auth?mode=login&notice=confirm');
}
export async function requestPasswordReset(form:FormData){
 const email=String(form.get('email')||'').trim();if(!email||email.length>254)redirect('/auth?mode=forgot&error=reset');
 const s=await serverClient();const {error}=await s.auth.resetPasswordForEmail(email,{redirectTo:origin+'/auth/callback?flow=recovery'});
 if(error)redirect('/auth?mode=forgot&error=reset');redirect('/auth?mode=forgot&notice=reset');
}
export async function updatePassword(form:FormData){
 const password=String(form.get('password')||''),confirmation=String(form.get('confirmation')||'');if(password.length<10||password.length>128||password!==confirmation)redirect('/auth/reset?error=1');
 const s=await serverClient();const {data:{user}}=await s.auth.getUser();if(!user)redirect('/auth');const {error}=await s.auth.updateUser({password});if(error)redirect('/auth/reset?error=1');redirect('/home?notice=password#settings');
}

