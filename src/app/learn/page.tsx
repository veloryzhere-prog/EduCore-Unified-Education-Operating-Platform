import {FreeResourceEntry} from '@/features/student/free-resources/view';
import {StudyFrame} from '@/components/study/studio';
import {StudentLearnHub} from '@/components/study/student-learn-hub';
import {studentHomeData} from '@/lib/student-home-data';
import {uiSession} from '@/lib/ui-session';
export const dynamic='force-dynamic';
export default async function Learn(){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 return <StudyFrame email={session.email||session.phone||undefined} active="learn"><StudentLearnHub data={data} freeResource={<FreeResourceEntry/>}/></StudyFrame>;
}
