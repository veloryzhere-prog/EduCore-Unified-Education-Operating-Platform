import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
import {requiresMfa} from '@/lib/workspaces.mjs';
import {academicOrganization,academicBatchScope,selectAcademicBatch,academicHome} from '@/lib/os-registry.mjs';

export async function academicContext(q:{org?:string;batch?:string}) {
 const ctx=await access();
 const org=academicOrganization(ctx.organizations,q.org);
 if(!org)redirect('/workspaces');
 if(requiresMfa(org.roles)&&ctx.aal!=='aal2')redirect('/security');
 const s=ctx.supabase,admin=org.roles.includes('owner')||org.roles.includes('admin'),now=new Date().toISOString();
 const [br,ar,er,nr]=await Promise.all([
  s.from('ec_batches').select('id,title,status').eq('org_id',org.id).order('title').limit(200),
  org.roles.includes('teacher')?s.from('ec_teacher_assignments').select('batch_id').eq('org_id',org.id).eq('user_id',ctx.user.id):null,
  org.roles.includes('student')?s.from('ec_enrollments').select('batch_id').eq('org_id',org.id).eq('user_id',ctx.user.id).eq('status','active').lte('starts_at',now).or('ends_at.is.null,ends_at.gt.'+now):null,
  s.from('ec_organizations').select('name').eq('id',org.id).single(),
 ]);
 if(br.error||ar?.error||er?.error||nr.error||!nr.data)throw Error('Unable to verify academic scope');
 const batches=academicBatchScope({roles:org.roles,batches:br.data||[],assigned:(ar?.data||[]).map(x=>x.batch_id),enrolled:(er?.data||[]).map(x=>x.batch_id)});
 const batch=selectAcademicBatch(batches,q.batch);
 const manage=!!batch?.canManage;
 return {...ctx,org,name:String(nr.data.name),admin,manage,batches,batch,home:academicHome(org.roles,manage,org.id)};
}
