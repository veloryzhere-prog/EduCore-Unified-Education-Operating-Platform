'use server';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {access} from '@/lib/access';
import {appOrigin} from '@/lib/supabase/config';
import {supabaseAdminClient} from '@/lib/supabase/admin';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function value(form:FormData,key:string){return String(form.get(key)||'').trim();}
async function adminContext(form:FormData){
 const ctx=await access(),org=value(form,'org');
 if(!uuid.test(org)||ctx.aal!=='aal2'||!ctx.organizations.some(o=>o.id===org&&o.roles.some(r=>r==='owner'||r==='admin')))redirect('/workspaces');
 return {...ctx,org};
}
function finish(org:string,error:boolean){revalidatePath('/admin');redirect('/admin?org='+encodeURIComponent(org)+(error?'&notice=failed':'&notice=saved'));}
function notice(org:string,status:string):never{revalidatePath('/admin');redirect('/admin?org='+encodeURIComponent(org)+'&notice='+encodeURIComponent(status));}
export async function createCourse(form:FormData){
 const {supabase,org}=await adminContext(form);const title=value(form,'title');
 if(!title||title.length>180)finish(org,true);
 const {error}=await supabase.from('ec_courses').insert({org_id:org,title});
 finish(org,!!error);
}
export async function createBatch(form:FormData){
 const {supabase,org}=await adminContext(form);const title=value(form,'title'),course=value(form,'course');
 if(!title||title.length>180||!uuid.test(course))finish(org,true);
 const {data,error:lookup}=await supabase.from('ec_courses').select('id').eq('org_id',org).eq('id',course).maybeSingle();
 if(lookup||!data)finish(org,true);
 const {error}=await supabase.from('ec_batches').insert({org_id:org,course_id:course,title});
 finish(org,!!error);
}
export async function updateAcademicStatus(form:FormData){
 const {supabase,org}=await adminContext(form);const id=value(form,'id'),kind=value(form,'kind'),status=value(form,'status');
 if(!uuid.test(id)||!((kind==='course'&&['draft','published','archived'].includes(status))||(kind==='batch'&&['draft','active','archived'].includes(status))))finish(org,true);
 const {data,error}=await supabase.from(kind==='course'?'ec_courses':'ec_batches').update({status}).eq('org_id',org).eq('id',id).select('id').maybeSingle();
 finish(org,!!error||!data);
}
const assignable=['admin','teacher','student','parent','finance','support','moderator'];
async function ownerContext(form:FormData){
 const ctx=await adminContext(form);
 if(!ctx.organizations.some(o=>o.id===ctx.org&&o.roles.includes('owner')))redirect('/workspaces');
 return ctx;
}
export async function inviteMember(form:FormData){
 const {org,user}=await ownerContext(form);
 const email=value(form,'email').toLowerCase();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||email===String(user.email||'').toLowerCase())notice(org,'invite-failed');
 const admin=supabaseAdminClient();
 if(!admin||!process.env.APP_ORIGIN)notice(org,'invite-not-configured');
 let redirectTo:string;
 try{redirectTo=new URL('/home?notice=invite-accepted',appOrigin()).toString()}catch{notice(org,'invite-not-configured')}
 // The invitation creates an Auth identity only. It never writes memberships,
 // roles or authorization metadata. An owner grants a role after the invited
 // person accepts and their verified Auth UUID can be checked.
 const {data,error}=await admin.auth.admin.inviteUserByEmail(email,{redirectTo});
 if(error||!data.user)notice(org,'invite-failed');
 notice(org,'invite-sent');
}
export async function grantMemberRole(form:FormData){
 const {supabase,org,user}=await ownerContext(form);
 const target=value(form,'target'),role=value(form,'role');
 if(!uuid.test(target)||target===user.id||!assignable.includes(role))finish(org,true);
 const {error}=await supabase.rpc('ec_grant_member_role',{p_org:org,p_user:target,p_role:role});
 finish(org,!!error);
}
export async function revokeMemberRole(form:FormData){
 const {supabase,org,user}=await ownerContext(form);
 const target=value(form,'target'),role=value(form,'role');
 if(!uuid.test(target)||target===user.id||!assignable.includes(role))finish(org,true);
 const {data,error}=await supabase.from('ec_roles').delete().eq('org_id',org).eq('user_id',target).eq('role',role).select('user_id').maybeSingle();
 finish(org,!!error||!data);
}
export async function setMembershipActive(form:FormData){
 const {supabase,org,user}=await ownerContext(form);
 const target=value(form,'target'),active=value(form,'active');
 if(!uuid.test(target)||target===user.id||!['true','false'].includes(active))finish(org,true);
 const {data,error}=await supabase.from('ec_memberships').update({active:active==='true'}).eq('org_id',org).eq('user_id',target).select('user_id').maybeSingle();
 finish(org,!!error||!data);
}
