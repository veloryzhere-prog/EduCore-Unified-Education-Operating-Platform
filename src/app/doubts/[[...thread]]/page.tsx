import {DemoPage} from '@/components/study/demo-page';
import {Engagement} from '@/components/study/engagement';
import {StudyFrame} from '@/components/study/studio';
import {StudentDoubtsHub} from '@/components/study/student-doubts-hub';
import {studentHomeData} from '@/lib/student-home-data';
import {uiSession} from '@/lib/ui-session';
export const dynamic='force-dynamic';
export default async function DoubtsPage({params}:{params:Promise<{thread?:string[]}>}){
 const [{thread=[]},session]=await Promise.all([params,uiSession()]);
 const data=session.signedIn?await studentHomeData():null;
 if(session.signedIn)return <StudyFrame email={session.email||undefined} active="doubts"><StudentDoubtsHub data={data}/></StudyFrame>;
 const id=thread[0];
 return <DemoPage active="doubts"><Engagement kind="doubts" id={id==='new'?undefined:id} compose={id==='new'}/></DemoPage>;
}
