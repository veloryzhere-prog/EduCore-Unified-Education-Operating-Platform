import {cache} from 'react';
import {redirect} from 'next/navigation';
import {serverClient} from '@/lib/supabase/server';

export const access=cache(async function access(){
 const supabase=await serverClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)redirect('/auth');
 if(!user.phone_confirmed_at)redirect('/auth/complete-profile');
 const [members,roles,assurance]=await Promise.all([
  supabase.from('ec_memberships').select('org_id,active').eq('user_id',user.id).eq('active',true),
  supabase.from('ec_roles').select('org_id,role').eq('user_id',user.id),
  supabase.auth.mfa.getAuthenticatorAssuranceLevel()
 ]);
 if(members.error||roles.error||assurance.error)throw new Error('Unable to verify workspace authorization');
 const organizations=(members.data||[]).map(m=>({id:m.org_id,roles:(roles.data||[]).filter(r=>r.org_id===m.org_id).map(r=>String(r.role))}));
 return {supabase,user,organizations,aal:assurance.data?.currentLevel};
});
