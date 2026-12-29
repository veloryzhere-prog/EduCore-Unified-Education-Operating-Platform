import {StudyFrame} from '@/components/study/studio';
import {StudentMoreHub} from '@/components/study/student-more-hub';
import {studentHomeData} from '@/lib/student-home-data';
import {uiSession} from '@/lib/ui-session';
export const dynamic='force-dynamic';
export default async function MorePage(){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 return <StudyFrame email={session.email||session.phone||undefined} active="more"><StudentMoreHub data={data}/></StudyFrame>;
}
