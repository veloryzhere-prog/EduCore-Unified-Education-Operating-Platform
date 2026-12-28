import {notFound} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {StudentAskHub} from '@/components/study/student-ask-hub';
export const dynamic='force-dynamic';
export default function AskPreview(){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 return <StudyFrame preview active="ask"><StudentAskHub data={null}/></StudyFrame>;
}
