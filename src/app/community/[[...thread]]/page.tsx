import {DemoPage} from '@/components/study/demo-page';
import {Engagement} from '@/components/study/engagement';
import {StudyFrame} from '@/components/study/studio';
import {StudentCommunityHub} from '@/components/study/student-community-hub';
import {studentHomeData} from '@/lib/student-home-data';
import {uiSession} from '@/lib/ui-session';
export const dynamic='force-dynamic';
export default async function CommunityPage({params}:{params:Promise<{thread?:string[]}>}){
 const [{thread=[]},session]=await Promise.all([params,uiSession()]);
 const data=session.signedIn?await studentHomeData():null;
 if(data?.batches.length){
  return <StudyFrame email={session.email||undefined} active="community"><StudentCommunityHub data={data}/></StudyFrame>;
 }
 const id=thread[0];
 return <DemoPage active="community"><Engagement kind="community" id={id==='new'?undefined:id} compose={id==='new'}/></DemoPage>;
}
