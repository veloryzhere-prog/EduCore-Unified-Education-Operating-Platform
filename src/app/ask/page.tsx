import {StudyFrame} from '@/components/study/studio';
import {StudentAskHub} from '@/components/study/student-ask-hub';
import {studentHomeData} from '@/lib/student-home-data';
import {uiSession} from '@/lib/ui-session';
export const dynamic='force-dynamic';
export default async function AskPage(){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 return <StudyFrame email={session.email||session.phone||undefined} active="ask"><StudentAskHub data={data} signedIn={session.signedIn}/></StudyFrame>;
}
