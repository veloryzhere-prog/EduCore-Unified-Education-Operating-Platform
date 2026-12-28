import {notFound} from 'next/navigation';
import {StudyFrame} from '@/components/study/studio';
import {StudentMoreHub} from '@/components/study/student-more-hub';
export const dynamic='force-dynamic';
export default function MorePreview(){
 if(process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1')notFound();
 return <StudyFrame preview active="more"><StudentMoreHub data={null}/></StudyFrame>;
}
