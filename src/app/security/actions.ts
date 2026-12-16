'use server';
import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
export async function verifyFactor(form:FormData){
 const {supabase}=await access();
 const id=String(form.get('factor')||'');const code=String(form.get('code')||'');
 if(!/^[0-9]{6}$/.test(code))redirect('/security?error=1');
 const {data,error}=await supabase.auth.mfa.listFactors();
 if(error||!data.totp.some(f=>f.id===id&&f.status==='verified'))redirect('/security?error=1');
 const result=await supabase.auth.mfa.challengeAndVerify({factorId:id,code});
 if(result.error)redirect('/security?error=1');
 redirect('/workspaces');
}
