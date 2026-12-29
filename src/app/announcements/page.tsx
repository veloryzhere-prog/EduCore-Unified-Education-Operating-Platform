import {StudyFrame} from '@/components/study/studio';
import {access} from '@/lib/access';
import {studentOrganizations} from '@/lib/study/account-state.mjs';
import {connectPage} from '@/features/student/connect/contracts.mjs';
import {AnnouncementsView,type Notice} from '@/features/student/connect/view';
export const dynamic='force-dynamic';
export default async function AnnouncementsPage({searchParams}:{searchParams:Promise<{page?:string}>}){
 const [{supabase,user,organizations,aal},q]=await Promise.all([access(),searchParams]);const permitted=studentOrganizations(organizations,aal).map(o=>o.id),page=connectPage(q.page),offset=(page-1)*20;
 const result=permitted.length?await supabase.from('ec_announcements').select('id,org_id,title,body,created_at').in('org_id',permitted).eq('published',true).order('created_at',{ascending:false}).order('id').range(offset,offset+20):{data:[],error:null};
 const rows=(result.data||[]).filter(item=>permitted.includes(item.org_id)) as Notice[];
 return <StudyFrame email={user.email||user.phone} active="announcements"><AnnouncementsView items={rows.slice(0,20)} error={!!result.error} page={page} hasNext={rows.length>20}/></StudyFrame>;
}
