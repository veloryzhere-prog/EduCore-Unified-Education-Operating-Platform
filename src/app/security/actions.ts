'use server';
import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
import {safeNextPath} from '@/lib/auth-redirect';

export async function verifyFactor(form:FormData){
 const next=safeNextPath(String(form.get('next')||'/workspaces'),'/workspaces');
 const failure='/security?error=1&next='+encodeURIComponent(next);
 const {supabase}=await access();
 const id=String(form.get('factor')||''),code=String(form.get('code')||'');
 if(!/^[0-9]{6}$/.test(code))redirect(failure);
 const {data,error}=await supabase.auth.mfa.listFactors();
 if(error||!data.totp.some(f=>f.id===id&&f.status==='verified'))redirect(failure);
 const result=await supabase.auth.mfa.challengeAndVerify({factorId:id,code});
 if(result.error)redirect(failure);
 redirect(next);
}
