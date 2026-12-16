import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
import {requiresMfa} from '@/lib/workspaces.mjs';
export const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function instituteAccess(role:'teacher'|'parent'|'admin'|'staff',id?:string){
 const ctx=await access();
 const allowed=role==='staff'?['owner','admin','teacher']:role==='admin'?['owner','admin']:[role];
 const candidates=ctx.organizations.filter(o=>o.roles.some(r=>allowed.includes(r)));
 const org=id?candidates.find(o=>o.id===id):candidates[0];
 if(!org)redirect('/institution-workspaces');
 if(requiresMfa(org.roles)&&ctx.aal!=='aal2')redirect('/security');
 const result=await ctx.supabase.from('ec_organizations').select('name').eq('id',org.id).single();
 if(result.error||!result.data)throw Error('Institution unavailable');
 return {...ctx,org,candidates,name:String(result.data.name)};
}
export function instituteUrl(path:string,org:string,batch?:string){const q=new URLSearchParams({org});if(batch)q.set('batch',batch);return path+'?'+q.toString()}
