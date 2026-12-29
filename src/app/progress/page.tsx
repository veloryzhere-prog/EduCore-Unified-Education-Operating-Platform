import {StudyFrame} from '@/components/study/studio';
import {studentHomeData} from '@/lib/student-home-data';
import {uiSession} from '@/lib/ui-session';
import {StudentProgressView} from '@/components/study/student-progress';
export const dynamic='force-dynamic';
export default async function ProgressPage(){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 return <StudyFrame email={session.email||session.phone||undefined} active="progress"><StudentProgressView data={data}/></StudyFrame>;
}
