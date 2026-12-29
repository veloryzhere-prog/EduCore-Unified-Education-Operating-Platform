import {StudyFrame} from '@/components/study/studio';
import {access} from '@/lib/access';
import {loadFreeResources,type FreeQuery} from '@/features/student/free-resources/data';
import {FreeResourcePage} from '@/features/student/free-resources/view';

export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<FreeQuery>}){
 const [workspace,q]=await Promise.all([access(),searchParams]);
 const data=await loadFreeResources(workspace.supabase,workspace.user.id,q);
 return <StudyFrame active="my-batches" email={workspace.user.email||workspace.user.phone}><FreeResourcePage data={data} notice={q.notice}/></StudyFrame>;
}
