'use server';
import {redirect} from 'next/navigation';
import {serverClient} from '@/lib/supabase/server';
export async function passwordSignIn(form:FormData){
 const email=String(form.get('email')||'').trim();
 const password=String(form.get('password')||'');
 if(!email||email.length>254||!password||password.length>1024)redirect('/auth?error=credentials');
 const supabase=await serverClient();
 const {error}=await supabase.auth.signInWithPassword({email,password});
 if(error)redirect('/auth?error=credentials');
 redirect('/workspaces');
}
export async function signOut(){
 const supabase=await serverClient();
 const {error}=await supabase.auth.signOut({scope:'local'});
 if(error)redirect('/workspaces?error=signout');
 redirect('/auth');
}
